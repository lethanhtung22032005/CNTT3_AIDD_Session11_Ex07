// Cách dùng: node lam-yeu.mjs <thư mục app> <thư mục ghi kết quả> <tiền tố> [mã, mã...]
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {exec} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
const [,, app, outDir, phase, only] = process.argv;
const S = 'server/index.js';
const OVERLAP = 'b.start_time < ? AND b.end_time > ?';
const muts = {
  Y1: ['Chỉ so giờ bắt đầu', S, OVERLAP, "? <> '' AND b.start_time = ?"],
  Y2: ['Tính cả lịch liền kề phía trước', S, OVERLAP, 'b.start_time < ? AND b.end_time >= ?'],
  Y3: ['Tính cả lịch liền kề phía sau', S, OVERLAP, 'b.start_time <= ? AND b.end_time > ?'],
  Y4: ['Tính cả lịch đã hủy', S, "b.date = ? AND b.status = 'booked' AND", 'b.date = ? AND'],
  Y5: ['Không phân biệt người đặt', S, 'WHERE b.owner = ? AND', "WHERE ? <> '' AND"],
  Y6: ['Bỏ quy tắc khi đặt lặp', S, 'const held = ownerClashStmt.get(owner, candidateDate, endTime, startTime);', 'const held = null;'],
  Y7: ['Dùng lại câu báo phòng đã có người đặt', S, '`${owner} đang giữ ${describeHeld(held)} cùng ngày. Một người không giữ hai phòng chồng giờ.`', "'Phòng đã có người đặt trong giờ này'"],
  Y8: ['Vướng cả hai lý do ở mọi tuần nhưng giấu lý do trùng phòng', S, 'ownerConflicts.length < conflictDates.length', 'false'],
};
// Mỗi lần làm hỏng chạy trên một bản clone tạm riêng, tối đa 4 lần cùng lúc.
const run = promisify(exec);
const one = async (id) => {
  const [name, rel, from, to] = muts[id];
  const tmp = mkdtempSync(join(tmpdir(), 'lam-hong-'));
  try {
    const repo = join(tmp, 'app');
    await run(`git clone -q "${app}" "${repo}"`);
    const sh = async (c) => (await run(c, {cwd: repo})).stdout;
    const file = join(repo, rel);
    const orig = readFileSync(file, 'utf8');
    if (orig.split(from).length !== 2) throw new Error('không tìm thấy đúng một chỗ: ' + id);
    writeFileSync(file, orig.replace(from, () => to));
    const diff = await sh('git diff -U0');
    const r = await run('npm test', {cwd: repo}).then((x) => ({...x, code: 0}), (e) => e);
    const out = r.stdout + r.stderr + `\nexit code: ${r.code}\n`;
    await sh(`git checkout -- ${rel}`);
    const st = (await sh('git status --porcelain')).trim();
    writeFileSync(`${outDir}/${phase}-${id}.txt`, `# ${id}: ${name}\n${diff}\n$ npm test\n${out}\n$ git checkout -- ${rel}\n$ git status --porcelain\n${st || '(sạch)'}\n`);
    return [id, name, '|', out.match(/^. (tests|pass|fail) \d+/gm).join(' '), '|', [...new Set((out.match(/^✖ .*(?= \()/gm) || []))].join('; ') || 'xanh hết', '|', st || 'sạch'].join(' ');
  } finally { rmSync(tmp, {recursive: true, force: true}); }
};
const ids = only.split(',');
const lines = [];
await Promise.all([0, 1, 2, 3].map(async (w) => { for (let i = w; i < ids.length; i += 4) lines[i] = await one(ids[i]); }));
console.log(lines.join('\n'));
