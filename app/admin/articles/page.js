import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function AdminArticlesPage({ searchParams }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const { data: articles, error } = await supabase.from('articles')
    .select('id,title,slug,status,cover_url,published_at,created_at')
    .order('created_at', { ascending: false }).limit(100);

  return (
    <section className="admin-shell">
      <div className="admin-panel">
        <div className="admin-top">
          <div><p className="eyebrow">BAM TV SN · Administration</p><h1>Gérer les articles</h1><p>Modifiez les articles publiés ou les brouillons sans créer de doublons.</p></div>
          <Link className="plain-button" href="/admin">Retour au tableau de bord</Link>
        </div>
        {params.saved === '1' && <div className="notice success">Article mis à jour avec succès.</div>}
        {params.error && <div className="notice">Impossible de charger ou modifier cet article. Vérifiez les champs puis réessayez.</div>}
        {error && <div className="notice">La liste des articles est momentanément indisponible.</div>}
        <div className="admin-form">
          <h2>Articles existants ({articles?.length || 0})</h2>
          {(articles || []).map((article) => (
            <article key={article.id} className="admin-review-item">
              <div style={{minWidth:0,flex:1}}>
                <strong>{article.title}</strong>
                <small>{article.status === 'published' ? 'Publié' : 'Brouillon'} · {article.published_at ? new Date(article.published_at).toLocaleDateString('fr-FR') : 'Non publié'}</small>
                <small><Link href={`/actualites/${article.slug}`} target="_blank">Voir l’article public</Link></small>
              </div>
              <Link className="button" href={`/admin/articles/${article.id}`}>Modifier</Link>
            </article>
          ))}
          {!error && (!articles || articles.length === 0) && <p>Aucun article enregistré.</p>}
        </div>
      </div>
    </section>
  );
}
