#!/usr/bin/env node
// Kiểm tra ngân hàng câu hỏi theo references/item-authoring.md.
// Dùng: node .claude/skills/asmo-learning-platform/scripts/check-bank.mjs [file.json]
// Mặc định kiểm tra src/bank.json. Thoát mã 1 nếu có lỗi, cảnh báo không làm thất bại.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../..');
const file = resolve(process.argv[2] || join(repo, 'src/bank.json'));
const taxonomyFile = existsSync(join(repo, 'src/skills.json'))
  ? join(repo, 'src/skills.json')
  : join(here, '../assets/skill-taxonomy.json');

const CATEGORIES = new Set(['vocab', 'grammar', 'cloze', 'reading', 'writing', 'listening']);
const STATUSES = new Set(['pending', 'approved', 'rejected']);
const NEEDS_PASSAGE = new Set(['reading']);

let bank, taxonomy;
try { bank = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error(`Không đọc được ${file}: ${e.message}`); process.exit(1); }
try { taxonomy = JSON.parse(readFileSync(taxonomyFile, 'utf8')); } catch (e) { console.error(`Không đọc được taxonomy ${taxonomyFile}: ${e.message}`); process.exit(1); }
const known = new Map(taxonomy.skills.map(s => [s.id, s.category]));

const errors = [], warnings = [];
if (!Array.isArray(bank)) { console.error('Bank phải là một mảng câu hỏi.'); process.exit(1); }
const ids = new Set();
const prompts = new Map();

bank.forEach((q, i) => {
  const at = `#${i} (${q?.id ?? 'không id'})`;
  const err = m => errors.push(`${at}: ${m}`);
  const warn = m => warnings.push(`${at}: ${m}`);
  if (!q || typeof q !== 'object') return err('không phải object');
  if (typeof q.id !== 'string' || !q.id) err('thiếu id');
  else if (ids.has(q.id)) err('id trùng'); else ids.add(q.id);
  if (!CATEGORIES.has(q.category)) err(`category lạ: ${q.category}`);
  if (typeof q.prompt !== 'string' || !q.prompt.trim()) err('thiếu prompt');
  if (!Array.isArray(q.choices) || q.choices.length !== 4) err('cần đúng 4 lựa chọn');
  else {
    if (q.choices.some(c => typeof c !== 'string' || !c.trim())) err('có lựa chọn rỗng');
    const norm = q.choices.map(c => String(c).trim().toLowerCase());
    if (new Set(norm).size !== 4) err('lựa chọn bị trùng');
  }
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) err('answer phải là số nguyên 0 đến 3');
  if (typeof q.explanation !== 'string' || !q.explanation.trim()) err('thiếu explanation');
  if (typeof q.passage !== 'string') err('passage phải là chuỗi (có thể rỗng)');
  else if (NEEDS_PASSAGE.has(q.category) && !q.passage.trim()) warn('câu reading không có passage, kiểm tra lại');
  if (typeof q.source !== 'string' || !q.source.trim()) err('thiếu source');
  else if (/chính thức|official/i.test(q.source)) warn('source ghi "chính thức", cần bằng chứng');
  if (!Number.isInteger(q.level) || q.level < 1 || q.level > 5) err('level phải là 1 đến 5');
  if (q.status !== undefined && !STATUSES.has(q.status)) err(`status lạ: ${q.status}`);
  if (q.skills === undefined) warn('chưa gắn skills, chỉ tính vào điểm nhóm');
  else if (!Array.isArray(q.skills) || q.skills.length < 1 || q.skills.length > 2) err('skills phải có 1 đến 2 tag');
  else for (const s of q.skills) {
    if (!known.has(s)) err(`tag không có trong taxonomy: ${s}`);
    else if (s === q.skills[0] && known.get(s) !== q.category && !(q.category === 'cloze' || q.category === 'reading'))
      warn(`tag chính ${s} thuộc nhóm ${known.get(s)}, khác category ${q.category}`);
  }
  if (typeof q.prompt === 'string') {
    const key = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
    if (prompts.has(key)) warn(`prompt giống hệt câu ${prompts.get(key)}`); else prompts.set(key, q.id);
  }
});

const tagged = bank.filter(q => Array.isArray(q?.skills)).length;
console.log(`Đã kiểm tra ${bank.length} câu trong ${file}`);
console.log(`Taxonomy: ${taxonomyFile} (${known.size} kỹ năng). Đã gắn tag: ${tagged}/${bank.length}`);
const untagged = warnings.filter(w => w.endsWith('chưa gắn skills, chỉ tính vào điểm nhóm')).length;
const other = warnings.filter(w => !w.endsWith('chưa gắn skills, chỉ tính vào điểm nhóm'));
if (untagged) console.log(`Cảnh báo: ${untagged} câu chưa gắn skills.`);
for (const w of other) console.log(`Cảnh báo ${w}`);
for (const e of errors) console.error(`Lỗi ${e}`);
console.log(errors.length ? `${errors.length} lỗi.` : 'Không có lỗi.');
process.exit(errors.length ? 1 : 0);
