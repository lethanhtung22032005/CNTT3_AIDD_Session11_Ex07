import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

// Tiêu chí N1–N9: docs/specs/one-room-per-person.md
const SEN = 1;
const TRUC = 2;
const ROOM_TAKEN = 'Phòng đã có người đặt trong giờ này';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const withTitle = async (title) => (await app.listBookings()).filter((booking) => booking.title === title);
const datesOf = async (title) => (await withTitle(title)).map((booking) => booking.date);
const holdSen = async (date, title = `Giữ Sen ${date}`) => {
  assert.equal((await app.book({roomId: SEN, title, date})).status, 201);
  return (await withTitle(title))[0];
};
const assertOwnerBusyMessage = (message) => {
  assert.notEqual(message, ROOM_TAKEN);
  assert.match(message, /Nam/);
  assert.match(message, /Phòng Sen/);
  assert.match(message, /09:00–10:00/);
};

test('N1: đang giữ Phòng Sen thì không đặt được Phòng Trúc chồng giờ, báo rõ lý do', async () => {
  const held = await holdSen('2099-03-02');

  const response = await app.book({roomId: TRUC, title: 'N1 mới', date: '2099-03-02', startTime: '09:30', endTime: '10:30'});

  assert.equal(response.status, 409);
  assertOwnerBusyMessage(response.body.error);
  assert.deepEqual(await withTitle('N1 mới'), []);
  assert.deepEqual(await withTitle(held.title), [held]);
});

for (const [name, startTime, endTime] of [
  ['trùng khít', '09:00', '10:00'],
  ['bao trùm', '08:00', '11:00'],
  ['nằm trong', '09:15', '09:45'],
  ['lấn 1 phút ở đầu', '08:00', '09:01'],
  ['lấn 1 phút ở cuối', '09:59', '11:00'],
]) {
  test(`N2: chồng giờ kiểu ${name} bị từ chối`, async () => {
    const owner = `Nam ${name}`;
    const date = '2099-03-03';
    // Hủy lịch sau mỗi kiểu để các kiểu dùng chung phòng và ngày mà không vướng nhau.
    assert.equal((await app.book({roomId: SEN, owner, title: `N2 giữ ${name}`, date})).status, 201);
    const [held] = await withTitle(`N2 giữ ${name}`);

    const response = await app.book({roomId: TRUC, owner, title: `N2 mới ${name}`, date, startTime, endTime});
    const saved = await withTitle(`N2 mới ${name}`);
    for (const booking of [held, ...saved]) await app.api(`/api/bookings/${booking.id}/cancel`, 'PATCH');

    assert.equal(response.status, 409);
    assert.deepEqual(saved, []);
  });
}

test('N3: lịch liền kề ở phòng khác vẫn đặt được', async () => {
  await holdSen('2099-03-04');
  const earlier = await app.book({roomId: TRUC, title: 'N3 trước', date: '2099-03-04', startTime: '08:00', endTime: '09:00'});
  const later = await app.book({roomId: TRUC, title: 'N3 sau', date: '2099-03-04', startTime: '10:00', endTime: '11:00'});
  assert.equal(earlier.status, 201);
  assert.equal(later.status, 201);
});

test('N4: lịch đã hủy không tính', async () => {
  const held = await holdSen('2099-03-05');
  assert.equal((await app.api(`/api/bookings/${held.id}/cancel`, 'PATCH')).status, 200);
  const response = await app.book({roomId: TRUC, title: 'N4 mới', date: '2099-03-05'});
  assert.equal(response.status, 201);
});

test('N5: người khác vẫn đặt được phòng khác cùng giờ', async () => {
  await holdSen('2099-03-06');
  const response = await app.book({roomId: TRUC, owner: 'Hà', title: 'N5 mới', date: '2099-03-06'});
  assert.equal(response.status, 201);
});

test('N6: phòng đã có người đặt thì giữ nguyên câu báo cũ', async () => {
  await holdSen('2099-03-09');
  const response = await app.book({roomId: SEN, owner: 'Hà', title: 'N6 mới', date: '2099-03-09', startTime: '09:30', endTime: '10:30'});
  assert.equal(response.status, 409);
  assert.equal(response.body.error, ROOM_TAKEN);
});

test('N7: đặt lặp vướng một tuần thì báo ngày và lý do, chưa lưu gì', async () => {
  await holdSen('2099-04-13');
  const response = await app.book({roomId: TRUC, title: 'N7 chuỗi', date: '2099-04-06', startTime: '09:30', endTime: '10:30', repeatWeekly: true, weeks: 3});
  assert.equal(response.status, 409);
  assert.equal(response.body.partialConflict, true);
  assert.deepEqual(response.body.conflictDates, ['2099-04-13']);
  assert.deepEqual(response.body.availableDates, ['2099-04-06', '2099-04-20']);
  assert.deepEqual(response.body.ownerConflicts, [{date: '2099-04-13', roomName: 'Phòng Sen', startTime: '09:00', endTime: '10:00'}]);
  assert.deepEqual(await withTitle('N7 chuỗi'), []);
});

test('N8: chọn đặt các tuần còn trống thì bỏ tuần người đặt đang bận', async () => {
  await holdSen('2099-05-11');
  const response = await app.book({roomId: TRUC, title: 'N8 chuỗi', date: '2099-05-04', startTime: '09:30', endTime: '10:30', repeatWeekly: true, weeks: 3, skipConflicts: true});
  assert.equal(response.status, 201);
  assert.deepEqual(await datesOf('N8 chuỗi'), ['2099-05-04', '2099-05-18']);
});

test('N9: đặt lặp vướng mọi tuần thì từ chối và nêu lý do', async () => {
  await holdSen('2099-06-01');
  await holdSen('2099-06-08');
  const response = await app.book({roomId: TRUC, title: 'N9 chuỗi', date: '2099-06-01', startTime: '09:30', endTime: '10:30', repeatWeekly: true, weeks: 2});
  assert.equal(response.status, 409);
  assert.equal(response.body.partialConflict, undefined);
  assertOwnerBusyMessage(response.body.error);
  assert.deepEqual(await withTitle('N9 chuỗi'), []);
});

test('N10: đặt lặp vướng mọi tuần vì cả hai lý do thì nêu đủ hai lý do', async () => {
  await holdSen('2099-07-06');
  assert.equal((await app.book({roomId: TRUC, owner: 'Hà', title: 'N10 Hà giữ Trúc', date: '2099-07-13'})).status, 201);
  const response = await app.book({roomId: TRUC, title: 'N10 chuỗi', date: '2099-07-06', startTime: '09:30', endTime: '10:30', repeatWeekly: true, weeks: 2});
  assert.equal(response.status, 409);
  assert.equal(response.body.partialConflict, undefined);
  assertOwnerBusyMessage(response.body.error);
  assert.match(response.body.error, /phòng đã có người đặt/);
  assert.deepEqual(await withTitle('N10 chuỗi'), []);
});
