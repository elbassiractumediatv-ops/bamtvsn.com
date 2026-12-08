function decodeEntities(value = '') {
  return value
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

export function articlePlainText(article) {
  let text = decodeEntities((article?.content || article?.excerpt || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim());
  const headline = String(article?.title || '').trim();
  if (headline && text.toLocaleLowerCase('fr').startsWith(headline.toLocaleLowerCase('fr'))) {
    text = text.slice(headline.length).trim();
  }
  return text;
}

export function articleMetaDescription(article) {
  const text = articlePlainText(article);
  if (!text) return ('Lire ' + (article?.title || 'les dernières actualités') + ' sur BAM TV SN.').slice(0, 155);
  const normalized = text.replace(/\b(janv|févr|fevr|avr|juil|sept|oct|nov|déc|dec)\./gi, '$1');
  const sentences = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('fr', { granularity: 'sentence' }).segment(normalized), part => part.segment)
    : (normalized.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [normalized]);
  const chosen = sentences.slice(0, 2).join(' ').trim() || normalized;
  return chosen.length > 155 ? chosen.slice(0, 152).trimEnd() + '…' : chosen;
}

export function articleSeoTitle(article) {
  const title = String(article?.title || 'Actualité').replace(/\s+/g, ' ').trim();
  const excerpt = String(article?.excerpt || '').replace(/\s+/g, ' ').trim();
  return excerpt && title.toLocaleLowerCase('fr').startsWith(excerpt.toLocaleLowerCase('fr'))
    ? excerpt
    : title;
}
