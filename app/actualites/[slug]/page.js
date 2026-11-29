import { notFound } from 'next/navigation';
import { getArticle } from '@/lib/content';
import { sanitizeArticleHtml } from '@/lib/article-html';
import ArticleCover from '@/components/ArticleCover';

// Cache les pages d'articles côté serveur pour éviter une requête Supabase à chaque clic.
// Les nouvelles publications et modifications apparaissent au plus tard après 60 secondes.
export const revalidate = 60;

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug).catch(() => null);
  if (!article) notFound();

  const safeContent = sanitizeArticleHtml(article.content);

  return (
    <article className="article-layout">
      <div className="card-category">{article.category?.name || 'Actualité'}</div>
      <h1>{article.title}</h1>
      <p className="meta">BAM TV SN · {article.published_at ? new Date(article.published_at).toLocaleDateString('fr-FR') : ''}</p>
      {article.excerpt && <p style={{ fontSize: 19, lineHeight: 1.6, color: '#687386' }}>{article.excerpt}</p>}
      <ArticleCover article={article} className="article-cover" loading="eager" />
      <div className="article-body" dangerouslySetInnerHTML={{ __html: safeContent }} />
    </article>
  );
}
