import Link from 'next/link';
import { getArticles, getVideos, videoThumbnail } from '@/lib/content';
import ArticleCover from '@/components/ArticleCover';
import HomeHero from '@/components/HomeHero';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function dailyVideoSelection(items) {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 5);
  const eligible = items.filter(video => video.published_at && new Date(video.published_at) >= cutoff);
  const day = new Date().toISOString().slice(0, 10);
  const hash = (value) => [...value].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
  return [...eligible].sort((a, b) => hash(`${day}-${a.id}`) - hash(`${day}-${b.id}`)).slice(0, 3);
}

function dateLabel(value) {
  if (!value) return 'BAM TV SN';
  return new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
}

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const [articles, videos, advertisements] = await Promise.all([
    getArticles(20).catch(() => []),
    getVideos(100).catch(() => []),
    supabase.from('advertisements').select('id,title,media_url,media_type,duration_seconds,position,whatsapp_phone').eq('is_active', true).order('position', { ascending: true }).order('created_at', { ascending: true }).then(({ data }) => data || []).catch(() => []),
  ]);
  const lead = articles.find(article => article.featured) || articles[0];
  const secondary = articles.filter(article => article.id !== lead?.id).slice(0, 3);
  const latest = articles.filter(article => article.id !== lead?.id).slice(3, 9);
  const trends = [...articles].sort((a,b) => (b.views || 0) - (a.views || 0)).slice(0,3);
  const trendingVideos = dailyVideoSelection(videos);
  const sections = [
    { label: 'Actualité', slug: '' },
    { label: 'Lutte', slug: 'lutte' },
    { label: 'Sport', slug: 'sport' },
    { label: 'Économie', slug: 'economie' },
    { label: 'Société', slug: 'societe' },
  ];
  return (
    <div className="reference-home">
      <HomeHero headlines={articles.slice(0,8).map(article => ({ title: article.title, time: article.published_at ? new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit'}).format(new Date(article.published_at)) : '—' }))} ads={advertisements} />
      <nav className="media-category-strip" aria-label="Rubriques principales">
        {sections.map(section => <Link key={section.label} href={section.slug ? `/actualites?categorie=${section.slug}` : '/actualites'}>{section.label}</Link>)}
      </nav>
      <main className="reference-main">
        <div className="reference-content-grid">
          <section className="reference-news">
            <div className="reference-section-title"><h1>À LA UNE</h1><span /></div>
            {lead && <article className="media-lead">
              <Link href={`/actualites/${lead.slug}`} className="media-lead-image"><ArticleCover article={lead} variant="card" loading="eager" /></Link>
              <div className="media-lead-copy"><span className="reference-category">{lead.category?.name || 'ACTUALITÉ'}</span><h2><Link href={`/actualites/${lead.slug}`}>{lead.title}</Link></h2><small>{dateLabel(lead.published_at)}</small></div>
            </article>}
            {secondary.length > 0 && <div className="media-secondary-grid">
              {secondary.map(article => <article className="reference-article" key={article.id}>
                <Link href={`/actualites/${article.slug}`} className="reference-article-image"><ArticleCover article={article} variant="card" loading="lazy" /></Link>
                <div className="reference-article-body"><span className="reference-category">{article.category?.name || 'ACTUALITÉ'}</span><h2><Link href={`/actualites/${article.slug}`}>{article.title}</Link></h2><small>{dateLabel(article.published_at)}</small></div>
              </article>)}
            </div>}
            <div className="reference-section-title media-latest-heading"><h2>DERNIÈRES ACTUALITÉS</h2><span /></div>
            {latest.length ? <div className="reference-article-grid">
              {latest.map((article,i)=><article className="reference-article" key={article.id}>
                <Link href={`/actualites/${article.slug}`} className="reference-article-image"><ArticleCover article={article} variant="card" loading="lazy" /></Link>
                <div className="reference-article-body"><span className="reference-category">{article.category?.name || 'ACTUALITÉ'}</span><h2><Link href={`/actualites/${article.slug}`}>{article.title}</Link></h2><small>{dateLabel(article.published_at)}</small></div>
              </article>)}
            </div> : !lead && <p className="reference-empty">Les dernières actualités seront affichées ici.</p>}
          </section>
          <aside className="reference-sidebar">
            <section className="reference-trends">
              <h2>LES PLUS LUS</h2>
              {trends.map((article,i)=><Link href={`/actualites/${article.slug}`} className="reference-trend" key={article.id}>
                <span>{String(i+1).padStart(2,'0')}</span><div><strong>{article.title}</strong><small>{dateLabel(article.published_at)} · {article.views || 0} vues</small></div>
              </Link>)}
              <h3 className="reference-trends-articles-title">VIDÉOS TENDANCE</h3>
              {trendingVideos.length ? trendingVideos.map(video=><Link href={`/videos/${video.slug}`} className="reference-trend reference-trend-video" key={video.id}>
                <img src={videoThumbnail(video) || '/placeholder-video.svg'} alt={video.title} loading="lazy" /><div><strong>{video.title}</strong><small>{dateLabel(video.published_at)} · Vidéo</small></div>
              </Link>) : <p>Aucune vidéo tendance pour le moment.</p>}
            </section>
          </aside>
        </div>
        <section className="reference-videos">
          <div className="reference-video-heading"><h2>DERNIÈRES VIDÉOS YOUTUBE</h2><Link href="/direct"><span>▶</span> EN DIRECT</Link></div>
          {videos.length ? <div className="reference-video-row">
            {videos.slice(0,4).map(video=><article className="reference-video-card" key={video.id}>
              <Link href={`/videos/${video.slug}`} className="reference-video-thumb"><img src={videoThumbnail(video) || '/placeholder-video.svg'} alt={video.title} loading="lazy" /><span>▶</span></Link>
              <h3><Link href={`/videos/${video.slug}`}>{video.title}</Link></h3>
            </article>)}
          </div> : <p className="reference-empty">Les dernières vidéos seront affichées ici.</p>}
          <nav className="reference-video-footer" aria-label="Pages des vidéos">
            {[1,2,3,4].map(number=><Link key={number} href={`/videos?page=${number}`} aria-label={`Page ${number} des vidéos`} className={number===1?'is-current':''}>{number}</Link>)}
            <Link href="/videos?page=2" aria-label="Page suivante">›</Link><Link href="/videos">Voir tout →</Link>
          </nav>
        </section>
      </main>
    </div>
  );
}
