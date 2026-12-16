// Cambridge Global English Stage 7 (Learner's Book): the units Moon studies at school, in book order.
// Titles, pages and "Use of English" points follow the book's contents page; Vietnamese lines are our own summaries.
export const UNITS = [
  { n: 1, title: 'Making connections', vi: 'Kết nối: chào hỏi, gia đình, tổ tiên', pages: '19–40', grammar: ['Past simple (regular, irregular)', 'should / shouldn\'t', 'Apostrophes \'s và s\'', 'which / that, who, whose', 'Present perfect simple'], vocab: ['Chào hỏi', 'Thành viên gia đình'] },
  { n: 2, title: 'Time to celebrate', vi: 'Lễ hội và các mốc trưởng thành', pages: '41–62', grammar: ['Giới từ trong cụm thời gian', 'Tính từ ghép', 'Mệnh đề quan hệ không xác định', 'Tính từ -ed / -ing'], vocab: ['Lễ hội', 'Lứa tuổi'] },
  { n: 3, title: 'What we wear, what we waste', vi: 'Quần áo, tái chế, bảo vệ môi trường', pages: '63–84', grammar: ['Phrasal verbs', 'Present passive', 'have (got) to, ought to, need to', 'Bị động với modal', 'made from / made of'], vocab: ['Quần áo', 'Chất liệu', 'Môi trường'] },
  { n: 4, title: 'From A to B', vi: 'Giao thông và các thành phố', pages: '85–106', grammar: ['Past simple passive', 'not as ... as, much more ... than', 'So sánh trạng từ'], vocab: ['Giao thông', 'Tính từ tả thành phố'] },
  { n: 5, title: 'The great outdoors', vi: 'Thiên nhiên và hoạt động ngoài trời', pages: '107–128', grammar: ['-ing forms', 'Present simple / continuous', 'So sánh nhất', 'Diễn đạt tương lai'], vocab: ['Đồ dùng dã ngoại', 'Thể thao mạo hiểm'] },
  { n: 6, title: 'Sports and games', vi: 'Thể thao và tinh thần đồng đội', pages: '129–150', grammar: ['Danh từ ghép', 'Danh từ trừu tượng', 'everyone, anyone, no one...', 'So sánh trạng từ'], vocab: ['Thể thao', 'Bóng đá'] },
  { n: 7, title: 'Success', vi: 'Nghề nghiệp, hình mẫu và tính cách', pages: '151–172', grammar: ['Tính từ + giới từ', 'Tính từ + to-infinitive', 'Động từ + -ing / to-infinitive', 'verb + object + to-infinitive'], vocab: ['Nghề nghiệp', 'Tính cách'] },
  { n: 8, title: 'In the news', vi: 'Tin tức, tin giả, mạng xã hội', pages: '173–194', grammar: ['Present perfect', 'Linking words: because, so, although, however', 'both, each, either, neither', 'Past continuous'], vocab: ['Báo chí', 'Mạng xã hội'] },
  { n: 9, title: 'The digital world', vi: 'Thiết bị số, robot, tương lai', pages: '195–216', grammar: ['Reported statements', 'Reported questions và requests', 'Multi-word verbs', 'if / unless, câu điều kiện 0 và 1'], vocab: ['Công nghệ số'] },
];
export const unitOf = n => UNITS.find(u => u.n === n) || UNITS[0];
// Progress inside one unit: questions met, first-try correct, and mistakes still waiting for review.
export function unitStats(bank, state, n) {
  const qs = bank.filter(q => q.unit === n), seen = qs.filter(q => state.answers[q.id]);
  const right = seen.filter(q => state.answers[q.id].firstCorrect).length;
  return { total: qs.length, seen: seen.length, correct: right, percent: seen.length ? Math.round(right / seen.length * 100) : null, pending: seen.filter(q => !state.answers[q.id].mastered).length };
}
