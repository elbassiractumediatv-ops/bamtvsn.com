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
  const source = article?.content || article?.excerpt || '';
  return decodeEntities(source
    .replace(/<script[\\s\\S]*?<\\/script>/gi, ' ')
    .replace(/<style[\\s\\S]*?<\\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\s+/g, ' ')
    .trim());
}

export function articleMetaDescription(article) {
  const text = articlePlainText(article);
  if (!text) return `Lire ${article?.title || 'les dernières actualités'} sur BAM TV SN.`.slice(0, 155);
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const firstTwo = sentences.slice(0, 2).join(' ').trim();
  const chosen = firstTwo || text;
  return (chosen.length > 155 ? `${chosen.slice(0, 152).trimEnd()}…` : chosen);
}

export function articleSeoTitle(article) {
  const title = String(article?.title || 'Actualité').replace(/\\s+/g, ' ').trim();
  return title.endsWith('BAM TV SN') ? title : `${title} | BAM TV SN`;
}
