// 新版は先頭に追加します。先頭の版・日付は一覧にも表示されます。
const catalogReleases = [
  {
    version: '1.1', date: '2026-12-03',
    title: '2種を追加しました。',
    changes: [
      { text: 'ヒコサンセスジゲンゴロウ', species: 'hikosansesuji' },
      { text: 'クロマメゲンゴロウ', species: 'kuromame' },
      { text: 'ウスイロシマ、ナチセスジ、ホソクロマメの解説を更新しました。' },
      { text: '一覧の写真を小さくし、ひらがなでも種を探せるようにしました。' }
    ]
  },
  { version: '1.0', title: '『日本の主なゲンゴロウ』を公開しました。', changes: [] }
];
(() => {
  const latest = catalogReleases[0];
  const dateLabel = iso => iso.split('-').map(Number).join('/');
  const note = document.querySelector('.release-note');
  if (note) {
    const date = note.querySelector('time');
    date.dateTime = latest.date;
    date.textContent = dateLabel(latest.date);
    note.querySelector('a').textContent = 'ver ' + latest.version;
  }
  const entries = document.querySelector('#releases');
  if (!entries) return;
  const element = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const speciesLink = (id, text) => {
    const link = element('a', text);
    link.href = 'species-' + id + '.html';
    return link;
  };
  for (const release of catalogReleases) {
    const article = element('article');
    const edition = element('header');
    const version = element('span', 'ver ');
    version.append(element('b', release.version));
    edition.append(version);
    if (release.date) {
      const date = element('time', dateLabel(release.date));
      date.dateTime = release.date;
      edition.append(date);
    }
    const content = element('div');
    const heading = element('h2');
    heading.append(release.species ? speciesLink(release.species, release.title) : release.title);
    content.append(heading);
    if (release.changes.length) {
      const list = element('ul');
      for (const item of release.changes) {
        const li = element('li');
        li.append(item.species ? speciesLink(item.species, item.text) : item.text);
        list.append(li);
      }
      content.append(list);
    }
    article.append(edition, content);
    entries.append(article);
  }
})();
