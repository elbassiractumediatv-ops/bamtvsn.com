export default function ArticleLoading() {
  return (
    <main className="article-layout" aria-busy="true" aria-label="Chargement de l’article">
      <div style={{height:14,width:110,background:"#e8eee9",borderRadius:4,marginBottom:22}} />
      <div style={{height:42,maxWidth:760,background:"#e8eee9",borderRadius:6,marginBottom:12}} />
      <div style={{height:18,width:180,background:"#eef2ef",borderRadius:4,marginBottom:28}} />
      <div style={{width:"100%",aspectRatio:"16/9",background:"#e8eee9",borderRadius:8,marginBottom:28}} />
      {[1,2,3,4,5].map((line)=><div key={line} style={{height:15,width:line%2?"100%":"86%",background:"#eef2ef",borderRadius:4,marginBottom:14}} />)}
      <span style={{position:"absolute",left:"-10000px"}}>Chargement de l’article…</span>
    </main>
  );
}
