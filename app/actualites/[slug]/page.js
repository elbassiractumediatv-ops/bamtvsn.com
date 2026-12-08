import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticle } from '@/lib/content';
import { sanitizeArticleHtml } from '@/lib/article-html';
import { articleMetaDescription, articleSeoTitle } from '@/lib/seo';
import ArticleCover from '@/components/ArticleCover';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug).catch(() => null);
  if (!article) return { title: 'Article introuvable' };
  const title = articleSeoTitle(article);
  const description = articleMetaDescription(article);
  const url = `https://bamtvsn.com/actualites/${encodeURIComponent(article.slug)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: title + ' | BAM TV SN', description, url, siteName: 'BAM TV SN', locale: 'fr_SN', publishedTime: article.published_at || undefined },
    twitter: { card: 'summary_large_image', title: title + ' | BAM TV SN', description },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug).catch(() => null);
  if (!article) notFound();
  const safeContent = sanitizeArticleHtml(article.content);
  const shareUrl = `https://bamtvsn.com/actualites/${encodeURIComponent(article.slug)}`;
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(`${article.title} ${shareUrl}`)}`;
  const facebookShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const xShare = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(article.title)}`;

  return (
    <article className="article-layout">
      <div className="card-category">{article.category?.name || 'Actualité'}</div>
      <h1>{article.title}</h1>
      <p className="meta">BAM TV SN · {article.published_at ? new Date(article.published_at).toLocaleDateString('fr-FR') : ''}</p>
      {article.excerpt && <p style={{ fontSize: 19, lineHeight: 1.6, color: '#687386' }}>{article.excerpt}</p>}
      <ArticleCover article={article} className="article-cover" loading="eager" />
      <div className="article-body" dangerouslySetInnerHTML={{ __html: safeContent }} />
      <section className="article-share" aria-label="Partager cet article">
        <h2>Suivez et partagez BAM TV SN</h2>
        <p>Faites circuler cette information auprès de votre communauté.</p>
        <div className="article-share-links">
          <Link href={whatsappShare} target="_blank" rel="noopener noreferrer">Partager sur WhatsApp</Link>
          <Link href={facebookShare} target="_blank" rel="noopener noreferrer">Partager sur Facebook</Link>
          <Link href={xShare} target="_blank" rel="noopener noreferrer">Partager sur X</Link>
        </div>
      </section>
    </article>
  );
}
