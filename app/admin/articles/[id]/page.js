import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { getCategories } from '@/lib/content';
import { updateArticleAction } from '../../actions';

export const dynamic = 'force-dynamic';

function Field({ label, name, defaultValue = '', required = false, type = 'text' }) {
  return <label>{label}<input name={name} type={type} defaultValue={defaultValue ?? ''} required={required} /></label>;
}

export default async function EditArticlePage({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: article, error }, categories] = await Promise.all([
    supabase.from('articles').select('id,title,slug,excerpt,content,cover_url,category_id,status').eq('id', id).maybeSingle(),
    getCategories('article').catch(() => [])
  ]);
  if (error || !article) notFound();
  const existingImages = [...(article.content || '').matchAll(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => ({ src: match[1], tag: match[0] }))
    .filter((image) => image.src.startsWith('https://') || image.src.startsWith('/'));
  const currentCover = article.cover_url || (article.slug === 'inal-36-ans-apres-massacre-28-militaires-mauritanie-28-novembre-2026' ? '/images/inal-28-militaires-afro-mauritaniens.webp' : null);

  return (
    <section className="admin-shell">
      <div className="admin-panel">
        <div className="admin-top">
          <div><p className="eyebrow">BAM TV SN · Administration</p><h1>Modifier un article</h1><p>{article.title}</p></div>
          <Link className="plain-button" href="/admin/articles">Retour aux articles</Link>
        </div>
        {query.saved === '1' && <div className="notice success">Modifications enregistrées. L’article public a été actualisé.</div>}
        {query.error === 'cover' && <div className="notice">La nouvelle bannière n’a pas pu être envoyée. Vérifiez le format et la taille (8 Mo maximum).</div>}
        {query.error === 'gallery' && <div className="notice">Une photo de la galerie n’a pas pu être envoyée. Vérifiez les fichiers (JPG, PNG ou WEBP, 8 Mo maximum chacun).</div>}
        {query.error === 'category' && <div className="notice">Choisissez une rubrique valide.</div>}
        {query.error === 'content' && <div className="notice">Le texte et les photos dépassent la taille autorisée.</div>}
        {query.error === 'save' && <div className="notice">L’enregistrement a échoué. Vos données précédentes sont conservées.</div>}
        <form action={updateArticleAction} className="admin-form">
          <input type="hidden" name="id" value={article.id} />
          <Field label="Titre de l’article" name="title" defaultValue={article.title} required />
          <Field label="Résumé" name="excerpt" defaultValue={article.excerpt} />
          <label>Texte de l’article
            <textarea name="content" defaultValue={article.content || ''} required style={{minHeight:300}} />
            <small>Vous pouvez corriger le texte ou le contenu HTML. Les photos déjà intégrées restent dans le texte tant que vous ne les supprimez pas.</small>
          </label>
          {currentCover && <div><strong>Bannière actuelle</strong><img src={currentCover} alt="Bannière actuelle de l’article" style={{display:'block',width:'100%',maxWidth:560,maxHeight:260,objectFit:'cover',borderRadius:10,marginTop:8}} /></div>}
          <div className="admin-grid">
            <label>Remplacer la photo de bannière
              <input name="cover_file" type="file" accept="image/jpeg,image/png,image/webp" />
              <small>JPG, PNG ou WEBP · 8 Mo maximum. Laissez vide pour conserver la photo actuelle.</small>
            </label>
            <label>Ou URL de la bannière
              <input name="cover_url" type="url" defaultValue={article.cover_url || ''} placeholder="https://…" />
            </label>
          </div>
          {existingImages.length > 0 && (
            <fieldset style={{border:'1px solid var(--line, #ddd)',borderRadius:10,padding:16}}>
              <legend>Photographies déjà intégrées ({existingImages.length})</legend>
              <div className="admin-grid">
                {existingImages.map((image, index) => {
                  const alt = image.tag.match(/alt=["']([^"']*)["']/i)?.[1] || \`Photo \${index + 1}\`;
                  return (
                    <label key={\`\${image.src}-\${index}\`} style={{display:'flex',gap:10,alignItems:'center'}}>
                      <input type="checkbox" name="remove_gallery_images" value={image.src} />
                      <img src={image.src} alt={alt} style={{width:96,height:72,objectFit:'cover',borderRadius:8}} />
                      <span>Supprimer cette photo</span>
                    </label>
                  );
                })}
              </div>
              <small>Cochez les photos à retirer de l’article. Les autres seront conservées.</small>
            </fieldset>
          )}
          <label>Ajouter plusieurs photos dans l’article
            <input name="gallery_files" type="file" accept="image/jpeg,image/png,image/webp" multiple />
            <small>Jusqu’à 8 photos par enregistrement. Elles seront ajoutées à la fin du texte avec une légende basée sur leur nom de fichier. Vous pourrez ensuite déplacer ou supprimer les blocs photo dans le texte.</small>
          </label>
          <label>Rubrique
            <select name="category_id" defaultValue={article.category_id} required>
              <option value="">Choisir une rubrique</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>État de l’article
            <select name="status" defaultValue={article.status}>
              <option value="draft">Brouillon</option><option value="published">Publié</option>
            </select>
          </label>
          <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
            <button className="button" type="submit">Enregistrer les modifications</button>
            <Link href={`/actualites/${article.slug}`} target="_blank">Prévisualiser l’article public ↗</Link>
          </div>
        </form>
      </div>
    </section>
  );
}
