// 旧URLは既存のブックマーク用。静的ページではファイルの種を優先。
const params=new URLSearchParams(location.search);
const selected=SPECIES.find(s=>s.id===(document.documentElement.dataset.speciesId || params.get('id')));
if(!selected) {
  location.replace('db.html');
} else if (!document.documentElement.dataset.speciesId) {
  location.replace('species-'+selected.id+'.html'+location.hash);
} else {
const title=document.querySelector('#species-name'),latin=document.querySelector('#species-latin'),hero=document.querySelector('#species-hero'),description=document.querySelector('#species-description'),gallery=document.querySelector('#species-gallery'),indexList=document.querySelector('#species-index-list'),indexSearch=document.querySelector('#species-index-search');title.textContent=selected.name;latin.textContent=selected.latin;latin.hidden=!selected.latin;if(selected.image && hero){
  if(hero.getAttribute('src')!==selected.image)hero.src=selected.image;
  hero.alt=selected.name;hero.hidden=false;
} else {
  if(hero) {hero.removeAttribute('src');hero.hidden=true;}
}
document.querySelector('.species-hero').classList.toggle('text-record', !selected.image);
document.querySelector('.species-hero').hidden=!selected.image&&!selected.imageLocation&&!selected.imageDate;
description.textContent=selected.description||'';renderSpeciesPhotos(selected);function renderIndex(q=''){const term=normalizeSpeciesSearch(q);indexList.innerHTML=SPECIES.filter(s => matchesSpeciesSearch(s, term)).map(s=>`<a href="species-${s.id}.html" class="${s.id===selected.id?'current':''}">${s.name}</a>`).join('')||'<p>該当する種はありません</p>'}indexSearch.addEventListener('input',e=>renderIndex(e.target.value));renderIndex();


// 基本情報：すべて textContent で表示するため、HTMLを書く必要はありません。
function renderSpeciesFacts(species) {
  const heading = document.querySelector('.species-hero');
  if (!heading) return;
  document.querySelector('#species-facts')?.remove();
  const fields = [
    ['大きさ', species.bodyLength],
    ['生息地', species.habitat],
    ['環境省カテゴリー', species.redList]
  ].filter(([, value]) => typeof value === 'string' && value.trim());
  if (!fields.length) return;

  const section = document.createElement('section');
  section.id = 'species-facts';
  section.className = 'species-facts';
  section.setAttribute('aria-label', '基本情報');
  const list = document.createElement('dl');
  for (const [label, value] of fields) {
    const row = document.createElement('div');
    row.className = 'species-facts-row';
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value.trim();
    row.append(term, detail);
    list.append(row);
  }
  section.append(list);
  heading.insertAdjacentElement('afterend', section);
}
renderSpeciesFacts(selected);

// 一覧ページと同じ検索対象・消去操作。
const indexClear = document.querySelector('#species-index-clear');
function updateIndexClear() {
  if (indexClear) indexClear.hidden = !indexSearch.value.length;
}
indexSearch.addEventListener('input', updateIndexClear);
indexClear?.addEventListener('click', () => {
  indexSearch.value = '';
  renderIndex();
  updateIndexClear();
  indexSearch.focus();
});
updateIndexClear();

// 写真のラベル・タイトルはテキストとして表示（HTML入力不要）。
function renderSpeciesPhotos(species) {
  const clean = value => typeof value === 'string' ? value.trim() : '';
  const location = clean(species.imageLocation);
  const date = clean(species.imageDate);
  document.querySelector('#species-photo-label')?.remove();
  if (location || date) {
    const label = document.createElement('figcaption');
    label.id = 'species-photo-label';
    label.className = 'species-photo-label';
    for (const value of [location, date].filter(Boolean)) {
      const line = document.createElement('span');
      line.textContent = value;
      label.append(line);
    }
    document.querySelector('.species-hero').append(label);
  }
  gallery.replaceChildren();
  const pictures=(species.gallery || []).filter(src => clean(src));
  gallery.hidden = !pictures.length;
  document.querySelector('.gallery-title').hidden = !pictures.length;
  pictures.forEach((src, i) => {
    const photoTitle = clean(species.galleryTitles?.[src]);
    const figure = document.createElement('figure');
    figure.className = 'species-photo';
    const image = document.createElement('img');
    image.src = src;
    image.alt = photoTitle || `${species.name}の写真 ${i + 1}`;
    image.loading = 'lazy';
    figure.append(image);
    if (photoTitle) {
      const caption = document.createElement('figcaption');
      caption.textContent = photoTitle;
      figure.append(caption);
    }
    gallery.append(figure);
  });
}

// iPhoneで入力欄からフォーカスが外れても、リンクのタップが完了するまで候補を保つ。
const searchPanel = indexList.closest('.species-index');
searchPanel.addEventListener('focusin', () => searchPanel.classList.add('search-open'));
document.addEventListener('pointerdown', event => {
  if (!searchPanel.contains(event.target)) searchPanel.classList.remove('search-open');
});
searchPanel.addEventListener('focusout', event => {
  if (event.relatedTarget && !searchPanel.contains(event.relatedTarget)) {
    searchPanel.classList.remove('search-open');
  }
});

// コメント内のURLを自動的にリンクにする
if (description) {
  const parts = description.textContent.split(
    /(https?:\/\/[^\s。、）「」『』<>]+)/g
  );

  description.replaceChildren();

  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      const link = document.createElement('a');
      link.href = part;
      link.textContent = selected.linkTitles?.[part] || part;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.color = '#24645c';
      link.style.textDecoration = 'underline';
      link.style.textUnderlineOffset = '3px';
      link.style.overflowWrap = 'anywhere';
      description.append(link);
    } else {
      description.append(part);
    }
  });
}

}
