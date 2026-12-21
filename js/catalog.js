// 一覧の初期表示と検索結果は同じHTMLを使う。seo/generate.cjs からも呼ばれる。
function catalogGroups(list) {
  const esc = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const groups = new Map();
  for (const item of list) {
    if (!groups.has(item.genus)) groups.set(item.genus, []);
    groups.get(item.genus).push(item);
  }
  return [...groups].map(([genus,records]) => {
    const cards = records.map(row => {
      const id = esc(row.id), name = esc(row.name);
      const media = row.image
        ? `<figure><img src="${esc(row.cardImage || row.image)}" alt="${name}" loading="lazy"></figure>`
        : `<div class="field-record"><span>採集記録</span><span>${esc([row.imageLocation,row.imageDate].filter(Boolean).join('　'))}</span></div>`;
      return `<a class="species-card" data-species-id="${id}" href="species-${id}.html">${media}<h3>${name}</h3>${row.latin?`<p class="latin">${esc(row.latin)}</p>`:''}</a>`;
    });
    return `<section class="genus"><header class="genus-head"><h2>${esc(genus)}</h2><span>${records.length}種</span></header><div class="species-grid">${cards.join('')}</div></section>`;
  }).join('\n');
}
if (typeof document !== 'undefined') {
  const grid=document.querySelector('#catalog-groups'), search=document.querySelector('#species-search');
  const clear=document.querySelector('.clear-search'), count=document.querySelector('.result-count'), empty=document.querySelector('.empty-state');
  function renderCatalog(query='') {
    const q=normalizeSpeciesSearch(query), matches=SPECIES.filter(s => matchesSpeciesSearch(s,q));
    grid.innerHTML=catalogGroups(matches);
    count.textContent=q ? `${matches.length}種が該当 / 全${SPECIES.length}種` : `全${SPECIES.length}種`;
    empty.hidden=!!matches.length;
    empty.style.display=matches.length?'none':'block';
    clear.hidden=!query.length;
  }
  search.addEventListener('input',e=>renderCatalog(e.target.value));
  clear.addEventListener('click',()=>{search.value='';renderCatalog();search.focus()});
  renderCatalog(search.value);
}
