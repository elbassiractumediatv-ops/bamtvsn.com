export const metadata = {
  title: 'À propos de BAM TV SN',
  description: 'Découvrez BAM TV SN, média sénégalais basé à Dakar : actualité, information de proximité, culture, société et événements.',
};

export default function AboutPage() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head"><div><p className="eyebrow">Qui sommes-nous ?</p><h1>À propos de BAM TV SN</h1></div></div>
        <div className="article-layout">
          <p><strong>BAM TV SN</strong> est un média sénégalais qui informe sur l’actualité et les événements qui concernent les communautés.</p>
          <h2>Notre ancrage</h2>
          <p>BAM TV SN est basé à Dakar, au Sénégal, et s’intéresse à l’actualité du Sénégal et de ses territoires.</p>
          <h2>Notre objectif</h2>
          <p>Informer, éduquer, divertir et rassembler à travers des actualités, des reportages, des vidéos et la couverture d’événements.</p>
          <p>Notre engagement éditorial est de rendre l’information accessible et de donner de la visibilité aux sujets qui comptent pour les communautés.</p>
          <p><Link href="/contact">Contacter la rédaction</Link></p>
        </div>
      </div>
    </section>
  );
}
