import Link from 'next/link';
import {getVideos,getCategories} from '@/lib/content';
import VideoCard from '@/components/VideoCard';
import EmptyState from '@/components/EmptyState';

export const dynamic='force-dynamic';
export const metadata={title:'Vidéos'};
const PAGE_SIZE = 12;

export default async function VideosPage({searchParams}) {
 const params=await searchParams;
 const active=params.categorie||'';
 const requestedPage=Math.max(1,Number.parseInt(params.page||'1',10)||1);
 const [all,categories]=await Promise.all([getVideos(500).catch(()=>[]),getCategories('video').catch(()=>[])]);
 const items=active?all.filter(v=>v.category?.slug===active):all;
 const totalPages=Math.max(1,Math.ceil(items.length/PAGE_SIZE));
 const page=Math.min(requestedPage,totalPages);
 const visible=items.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 const current=categories.find(c=>c.slug===active);
 const pageHref=(number)=>'/videos?'+new URLSearchParams({... (active?{categorie:active}:{}),page:String(number)}).toString();
 return <section className="section"><div className="wrap"><div className="section-head"><div><p className="eyebrow">Reportages, débats et magazines</p><h1>{current?.name||'Vidéos'}</h1></div></div>
 <nav className="category-filters" aria-label="Catégories vidéo"><Link className={!active?'active':''} href="/videos">Toutes</Link>{categories.map(c=><Link key={c.id} className={active===c.slug?'active':''} href={`/videos?categorie=${c.slug}`}>{c.name}</Link>)}</nav>
 {visible.length?<div className="video-grid">{visible.map(x=><VideoCard key={x.id} video={x}/>)}</div>:<EmptyState title="Aucune vidéo dans cette rubrique">Les vidéos publiées dans cette catégorie apparaîtront ici.</EmptyState>}
 {totalPages>1&&<nav className="category-filters video-pagination" aria-label="Pagination des vidéos">
  {page>1&&<Link href={pageHref(page-1)}>‹ Précédent</Link>}
  {Array.from({length:totalPages},(_,i)=>i+1).slice(Math.max(0,page-3),Math.min(totalPages,page+2)).map(number=><Link key={number} aria-current={number===page?'page':undefined} className={number===page?'active':''} href={pageHref(number)}>{number}</Link>)}
  {page<totalPages&&<Link href={pageHref(page+1)}>Suivant ›</Link>}
 </nav>}
 </div></section>;
}
