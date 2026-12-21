const catalogReleases = [
  { date: '2026-12-12', text: ['東京都港区で初記録となる',{ id: 'usuiroshima', name: 'ウスイロシマゲンゴロウ' }, 'についての論文が掲載されました。'] },
  { date: '2026-12-09', text: [{ id: 'gomadarachibi', name: 'ゴマダラチビゲンゴロウ' }, 'のコメントを更新しました。'] },
  { date: '2026-12-07', text: [{ id: 'kayahashikurohime', name: 'カヤハシクロヒメゲンゴロウ' }, 'を追加しました。'] },
  { date: '2026-12-03', text: [{ id: 'usuiroshima', name: 'ウスイロシマゲンゴロウ' }, 'のコメントを更新しました。'] },
  { date: '2026-11-21', text: ['『日本の主なゲンゴロウ』を公開しました。'] }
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
  list.replaceChildren();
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
