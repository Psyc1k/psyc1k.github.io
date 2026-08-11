
const D=window.LIBRARY_DATA, audio=document.getElementById('audio'), list=document.getElementById('trackList');
const search=document.getElementById('search'), resultCount=document.getElementById('resultCount'), progress=document.getElementById('progress');
let filter='all', current=null, previewCache=new Map();

document.getElementById('songCount').textContent=D.songs.length;
document.getElementById('setCount').textContent=D.sets.length;
document.getElementById('idCount').textContent='4';

function esc(s){return s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function isXIvy(a){return /x\s*&\s*ivy/i.test(a)}
function render(){
  const q=search.value.toLowerCase().trim();
  const rows=D.songs.map((s,i)=>({...s,i})).filter(s=>{
    const hay=(s.title+' '+s.artist).toLowerCase();
    return (!q||hay.includes(q)) && (filter==='all'||(filter==='xivy'&&isXIvy(s.artist))||(filter==='other'&&!isXIvy(s.artist)));
  });
  resultCount.textContent=rows.length+' TRACKS';
  list.innerHTML=rows.map((s,n)=>`<div class="track">
    <div class="track-num">${String(n+1).padStart(2,'0')}</div>
    <div><div class="track-title">${esc(s.title)} ${isXIvy(s.artist)?'<span class="tag">X & IVY</span>':''}</div><div class="track-artist">${esc(s.artist)}</div></div>
    <div></div>
    <button class="preview" data-id="${s.i}" title="Find official preview">▶</button>
  </div>`).join('')||'<div style="padding:40px;color:#777">No tracks found.</div>';
  list.querySelectorAll('.preview').forEach(b=>b.onclick=()=>playPreview(+b.dataset.id));
}
function renderSets(){
 document.getElementById('setList').innerHTML=D.sets.map(set=>{
  const names=set.tracks.map(i=>D.songs[i]?.title).filter(Boolean);
  return `<a class="set-card" href="${set.url}" target="_blank" rel="noreferrer">
   <div><span class="eyebrow">${esc(set.source)}</span><h3>${esc(set.name)}</h3><div class="set-meta">${esc(set.date)} · ${names.length} identified tracks</div></div>
   <div class="set-tracks">${names.slice(0,5).map(esc).join(' · ')}${names.length>5?' · …':''}</div>
  </a>`;
 }).join('');
}
async function findPreview(song){
 if(previewCache.has(song.id)) return previewCache.get(song.id);
 const term=encodeURIComponent(song.title+' '+song.artist);
 try{
   const r=await fetch(`https://itunes.apple.com/search?term=${term}&entity=song&limit=8`);
   const j=await r.json();
   const hit=j.results.find(x=>x.previewUrl && /x\s*&\s*ivy/i.test(x.artistName+' '+x.trackName)) ||
             j.results.find(x=>x.previewUrl && x.trackName.toLowerCase().includes(song.title.split('(')[0].trim().toLowerCase())) ||
             j.results.find(x=>x.previewUrl);
   const url=hit?.previewUrl||null; previewCache.set(song.id,url); return url;
 }catch(e){return null}
}
async function playPreview(id){
 const s=D.songs[id], btn=[...document.querySelectorAll('.preview')].find(b=>+b.dataset.id===id);
 if(btn)btn.textContent='…';
 document.getElementById('nowTitle').textContent=s.title;
 document.getElementById('nowArtist').textContent=s.artist+' · official preview';
 const url=await findPreview(s);
 if(!url){document.getElementById('nowArtist').textContent='No official preview found'; if(btn)btn.textContent='▶'; return;}
 audio.src=url; current=id; await audio.play(); document.getElementById('playPause').textContent='Ⅱ';
 if(btn)btn.textContent='Ⅱ';
}
document.getElementById('playPause').onclick=()=>{if(!audio.src)return; audio.paused?(audio.play(),document.getElementById('playPause').textContent='Ⅱ'):(audio.pause(),document.getElementById('playPause').textContent='▶')};
audio.addEventListener('timeupdate',()=>{progress.style.width=(audio.duration?audio.currentTime/audio.duration*100:0)+'%';document.getElementById('time').textContent=Math.floor(audio.currentTime/60)+':'+String(Math.floor(audio.currentTime%60)).padStart(2,'0')});
audio.addEventListener('ended',()=>{document.getElementById('playPause').textContent='▶';progress.style.width='0%'});
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;render()});
search.oninput=render; render(); renderSets();
