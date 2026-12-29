/* export.js — sanitaar_sketch */
function exportJSON(state){const b=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(state.meta.client||'sanitaar_sketch')+'-schema.json';a.click();URL.revokeObjectURL(a.href);}
function importJSON(file,onLoad){const r=new FileReader();r.onload=()=>{try{onLoad(JSON.parse(r.result));}catch(x){alert('Fichier JSON invalide');}};r.readAsText(file);}
function exportPNG(state){
  const svg=buildSVG(state,'print');
  const img=new Image();
  img.onload=()=>{const c=document.createElement('canvas');const sc=2;c.width=img.width*sc;c.height=img.height*sc;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(state.meta.client||'sanitaar_sketch')+'-schema.png';a.click();URL.revokeObjectURL(a.href);});};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function exportPDF(){window.print();}
