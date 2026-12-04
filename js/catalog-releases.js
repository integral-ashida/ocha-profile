// 新しい更新を先頭に追加。リンクは { id, name } として文中に置けます。
const catalogReleases = [
  { date: '2026-12-04', text: ['一覧の配置と希少種のしおりを見直しました。'] },
  { date: '2026-12-03', text: [
    { id: 'hikosansesuji', name: 'ヒコサンセスジゲンゴロウ' }, 'と',
    { id: 'kuromame', name: 'クロマメゲンゴロウ' }, 'を追加しました。ひらがな検索に対応し、3種の解説を更新しました。'
  ] },
  { date: '2026-10-31', text: ['『日本の主なゲンゴロウ』を公開しました。'] }
];
(() => {
  function setDate(time, date) {
    time.dateTime = date;
    time.textContent = date.split('-').map(Number).join('/');
  }
  const latest = document.querySelector('.release-note time');
  if (latest) setDate(latest, catalogReleases[0].date);
  const list = document.querySelector('#releases');
  if (!list) return;
  for (const entry of catalogReleases) {
    const row = document.createElement('article');
    const heading = document.createElement('h2');
    const time = document.createElement('time');
    setDate(time, entry.date);
    heading.append(time);
    const detail = document.createElement('p');
    for (const part of entry.text) {
      if (typeof part === 'string') detail.append(part);
      else {
        const link = document.createElement('a');
        link.href = 'species-' + part.id + '.html';
        link.textContent = part.name;
        detail.append(link);
      }
    }
    row.append(heading, detail);
    list.append(row);
  }
})();
