// 和名・属名はかなの種類を、学名は大文字・小文字を区別せず照合する。
function normalizeSpeciesSearch(value) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/[ァ-ヶ]/g,
    kana => String.fromCharCode(kana.charCodeAt(0) - 0x60));
}

function matchesSpeciesSearch(species, term) {
  return [species.name, species.latin, species.genus].some(value =>
    normalizeSpeciesSearch(value || '').includes(term));
}
