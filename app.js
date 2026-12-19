/* K&C Serials v9 — Supabase-backed production foundation */
const SUPABASE_URL = 'https://qjbzoucjymwaeferegdm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_0Uy4NnpBDRAWkffXIYUhQw_LVRzMP-t';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);
const esc = (s='') => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fromDb = d => ({id:d.id,name:d.name,poster:d.poster_url,date:d.upload_date,category:d.category,country:d.country,episodeLabel:d.episode_label,episodes:d.episodes,audio:d.audio,duration:d.duration,quality:d.quality,size:d.size,rating:d.imdb_rating,views:d.views||0,synopsis:d.synopsis,finalWords:d.final_words,download:d.download_url,trending:d.is_trending,published:d.is_published});
const toDb = d => ({name:d.name,poster_url:d.poster,upload_date:d.date,category:d.category,country:d.country,episode_label:d.episodeLabel,episodes:d.episodes,audio:d.audio,duration:d.duration,quality:d.quality,size:d.size,imdb_rating:d.rating===''?null:Number(d.rating),synopsis:d.synopsis,final_words:d.finalWords,download_url:d.download||null,is_trending:d.trending,is_published:d.published});
async function getDramas(admin=false){
  let q=db.from('dramas').select('*').order('upload_date',{ascending:false});
  if(!admin) q=q.eq('is_published',true);
  const {data,error}=await q;
  if(error){console.error(error);return []}
  return (data||[]).map(fromDb);
}
function posterCard(d){
  return '<article class="poster-card" data-id="'+esc(d.id)+'" tabindex="0"><img class="poster-img" src="'+esc(d.poster||'')+'" alt="'+esc(d.name)+' poster" loading="lazy"><div class="poster-info"><div class="poster-title">'+esc(d.name)+'</div><div class="labels"><span class="tag">'+esc(d.country)+'</span><span class="tag episode">'+esc(d.episodeLabel||'')+'</span></div><div class="meta">★ '+esc(d.rating||'—')+' &nbsp; · &nbsp; '+esc(d.views||0)+' views</div></div></article>';
}
function bindCards(){
  document.querySelectorAll('.poster-card').forEach(el=>{
    const go=()=>window.open('detail.html?id='+encodeURIComponent(el.dataset.id),'_blank','noopener');
    el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter')go()};
  });
}
function renderAdCode(target,code){
  target.replaceChildren();
  if(!code)return;
  const parsed=new DOMParser().parseFromString(code,'text/html');
  const appendNode=node=>{
    if(node.nodeType===Node.ELEMENT_NODE && node.tagName==='SCRIPT'){
      const s=document.createElement('script');
      for(const a of node.attributes)s.setAttribute(a.name,a.value);
      s.text=node.textContent||'';
      target.appendChild(s);
      return;
    }
    if(node.nodeType===Node.ELEMENT_NODE){
      const clone=node.cloneNode(false);
      target.appendChild(clone);
      Array.from(node.childNodes).forEach(child=>appendTo(clone,child));
    }else target.appendChild(document.importNode(node,true));
  };
  const appendTo=(parent,node)=>{
    if(node.nodeType===Node.ELEMENT_NODE && node.tagName==='SCRIPT'){
      const s=document.createElement('script');
      for(const a of node.attributes)s.setAttribute(a.name,a.value);
      s.text=node.textContent||'';
      parent.appendChild(s);
    }else if(node.nodeType===Node.ELEMENT_NODE){
      const clone=node.cloneNode(false);parent.appendChild(clone);
      Array.from(node.childNodes).forEach(child=>appendTo(clone,child));
    }else parent.appendChild(document.importNode(node,true));
  };
  Array.from(parsed.body.childNodes).forEach(appendNode);
}
async function loadAd(placement,slotId,contentId){
  const {data,error}=await db.from('ad_banners').select('ad_code').eq('placement',placement).eq('is_enabled',true).maybeSingle();
  if(error){console.warn('Ad placement:',error.message);return}
  if(!data||!data.ad_code)return;
  const slot=$(slotId),content=$(contentId);if(!slot||!content)return;
  slot.hidden=false;renderAdCode(content,data.ad_code);
}
function initHeroPosters(dramas){
  const layer=$('heroPosters');if(!layer)return;
  const posters=dramas.map(d=>d.poster).filter(Boolean);
  if(!posters.length){layer.innerHTML='';return}
  let previous='';
  const render=()=>{
    const pool=posters.slice();
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    const chosen=pool.slice(0,Math.min(3,pool.length));
    const sig=chosen.slice().sort().join('|');
    if(sig===previous&&chosen.length>1)chosen.push(chosen.shift());
    previous=sig;
    layer.innerHTML=chosen.map((src,i)=>'<img class="hero-poster hero-poster-'+(i+1)+'" src="'+esc(src)+'" alt="" aria-hidden="true">').join('');
  };
  render();if(posters.length>1)window.setInterval(render,9000);
}
async function initHome(){
  const tg=$('trendingGrid');if(!tg)return;
  const all=await getDramas();
  initHeroPosters(all);
  const trending=all.filter(d=>d.trending).slice(0,5);
  tg.innerHTML=trending.map(posterCard).join('')||'<p class="empty-state muted">No trending dramas yet. Add dramas from the Admin Dashboard.</p>';
  const more=$('seeMore');
  if(trending.length===5){more.hidden=false;more.onclick=()=>{const on=tg.classList.toggle('expanded');more.textContent=on?'See Less':'See More...'};}
  let page=1,filter='';
  const search=$('search'),latest=$('latestGrid');
  const render=()=>{
    const q=(search.value||'').toLowerCase();
    const rows=all.filter(d=>(!filter||d.category===filter||(filter==='AI Dubbed'&&(d.audio||'').toLowerCase().includes('dubbed')))&&d.name.toLowerCase().includes(q)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    const pages=Math.max(1,Math.ceil(rows.length/10));page=Math.min(page,pages);
    latest.innerHTML=rows.slice((page-1)*10,page*10).map(posterCard).join('')||'<p class="empty-state muted">No dramas added yet.</p>';
    $('resultCount').textContent=rows.length+' dramas';
    $('pagination').innerHTML=pages>1?Array.from({length:pages},(_,i)=>'<button class="'+(page===i+1?'active':'')+'" data-page="'+(i+1)+'">'+(i+1)+'</button>').join(''):'';
    document.querySelectorAll('#pagination button').forEach(b=>b.onclick=()=>{page=Number(b.dataset.page);render()});
    bindCards();
  };
  search.addEventListener('input',()=>{page=1;render()});
  document.querySelectorAll('nav a[data-filter]').forEach(a=>a.addEventListener('click',()=>{filter=a.dataset.filter;page=1;render()}));
  render();bindCards();
  loadAd('homepage_between_trending_latest','homeAd','homeAdContent');
  $('year').textContent=new Date().getFullYear();
}
async function initDetail(){
  const root=$('detail');if(!root)return;
  const id=new URLSearchParams(location.search).get('id');
  const {data,error}=await db.from('dramas').select('*').eq('id',id).eq('is_published',true).maybeSingle();
  if(error||!data){root.innerHTML='<section class="detail-block"><h2>Drama not found</h2><a href="index.html">Back to home</a></section>';return}
  const d=fromDb(data);
  root.innerHTML='<div class="detail-top"><img class="detail-poster" src="'+esc(d.poster)+'" alt="'+esc(d.name)+' poster"><div><h1 class="detail-title">'+esc(d.name)+'</h1><div class="detail-date">'+esc(d.date||'')+'</div><div class="labels"><span class="tag">'+esc(d.country)+'</span><span class="tag episode">'+esc(d.episodeLabel||'')+'</span></div><section class="detail-block"><h2>Synopsis</h2><p>'+esc(d.synopsis||'')+'</p></section></div></div><section class="detail-block"><h2>Drama Information</h2><div class="info-grid">'+[['Country',d.country],['Category',d.category],['Audio',d.audio],['Episodes',d.episodes||d.episodeLabel],['Duration',d.duration],['Quality',d.quality],['Size',d.size],['IMDb Rating',d.rating]].map(([k,v])=>'<div class="info-item"><small>'+k+'</small><b>'+esc(v||'—')+'</b></div>').join('')+'</div>'+(d.download?'<a class="primary download" href="'+esc(d.download)+'" target="_blank" rel="noopener">Download</a>':'')+'</section><section class="detail-block"><h2>Final Words</h2><p>'+esc(d.finalWords||'')+'</p></section>';
  loadAd('detail_page','detailAd','detailAdContent');
  db.rpc('increment_drama_views',{drama_id_input:id}).then(({error:e})=>{if(e)console.warn('View count migration may not be installed yet:',e.message)});
  let rating=10;const stars=$('stars');
  const draw=()=>{stars.innerHTML=Array.from({length:10},(_,i)=>'<button type="button" class="'+(i<rating?'selected':'')+'" data-v="'+(i+1)+'" aria-label="'+(i+1)+' stars">★</button>').join('');stars.querySelectorAll('button').forEach(b=>b.onclick=()=>{rating=Number(b.dataset.v);draw()})};
  draw();
  async function renderReviews(){
    const {data:rows,error:e}=await db.from('reviews').select('reviewer_name,review_text,rating,created_at').eq('drama_id',id).eq('status','approved').order('created_at',{ascending:false});
    $('reviews').innerHTML=e?'<p class="muted">Reviews could not be loaded.</p>':(rows||[]).map(r=>'<div class="review"><strong>'+esc(r.reviewer_name)+' · <span style="color:#d79b36">'+('★'.repeat(r.rating))+'</span></strong><p>'+esc(r.review_text)+'</p></div>').join('')||'<p class="muted">No approved reviews yet.</p>';
  }
  await renderReviews();
  $('reviewForm').onsubmit=async e=>{
    e.preventDefault();
    const name=$('reviewName').value.trim(),text=$('reviewText').value.trim();
    const btn=e.submitter;btn.disabled=true;btn.textContent='Submitting...';
    const {error:e2}=await db.from('reviews').insert({drama_id:id,reviewer_name:name,review_text:text,rating,status:'pending'});
    btn.disabled=false;btn.textContent='Submit Review';
    if(e2){alert('Review submit nahi ho saka: '+e2.message);return}
    e.target.reset();rating=10;draw();alert('Shukriya! Your review will appear after admin approval.');
  };
  $('year').textContent=new Date().getFullYear();
}
async function isAdmin(){
  const {data:{user}}=await db.auth.getUser();if(!user)return false;
  const {data,error}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
  return !error&&!!data;
}
async function initAdmin(){
  const login=$('loginPanel');if(!login)return;
  const dash=$('dashboard');
  const message=(id,s)=>{if($(id))$(id).textContent=s||''};
  async function showDashboard(){
    const ok=await isAdmin();
    if(!ok){await db.auth.signOut();login.hidden=false;dash.hidden=true;message('loginMessage','This account is not registered as a K&C Serials admin.');return}
    login.hidden=true;dash.hidden=false;await renderAdmin();await loadAdsAdmin();await renderReviewAdmin();
  }
  $('loginForm').onsubmit=async e=>{
    e.preventDefault();message('loginMessage','Signing in...');
    const {error}=await db.auth.signInWithPassword({email:$('adminEmail').value.trim(),password:$('adminPassword').value});
    if(error){message('loginMessage',error.message);return}
    await showDashboard();
  };
  $('logoutBtn').onclick=async()=>{await db.auth.signOut();dash.hidden=true;login.hidden=false};
  const {data:{session}}=await db.auth.getSession();if(session)await showDashboard();
  const clear=()=>{
    ['dramaId','name','posterUrl','date','episodeLabel','episodes','audio','duration','quality','size','rating','synopsis','finalWords','download'].forEach(id=>$(id).value='');
    $('posterFile').value='';$('category').value='K-Drama';$('country').value='Korean';$('trending').checked=false;$('published').checked=true;$('formHeading').textContent='Add Drama';message('dramaMessage','');
  };
  $('clearForm').onclick=clear;
  $('dramaForm').onsubmit=async e=>{
    e.preventDefault();message('dramaMessage','Saving drama...');
    const id=$('dramaId').value||null;
    const {data:existing}=id?await db.from('dramas').select('poster_url').eq('id',id).maybeSingle():{data:null};
    let poster=$('posterUrl').value.trim()||((existing||{}).poster_url)||'';
    const file=$('posterFile').files[0];
    if(file){
      const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
      const path=(id||crypto.randomUUID())+'/'+Date.now()+'.'+ext;
      const {error:upErr}=await db.storage.from('drama-posters').upload(path,file,{upsert:true,contentType:file.type||'image/jpeg'});
      if(upErr){message('dramaMessage','Poster upload failed: '+upErr.message);return}
      poster=db.storage.from('drama-posters').getPublicUrl(path).data.publicUrl;
    }
    if(!poster){message('dramaMessage','Please upload a poster or enter a poster URL.');return}
    const obj={name:$('name').value.trim(),poster,date:$('date').value,category:$('category').value,country:$('country').value,episodeLabel:$('episodeLabel').value.trim(),episodes:$('episodes').value.trim(),audio:$('audio').value.trim(),duration:$('duration').value.trim(),quality:$('quality').value.trim(),size:$('size').value.trim(),rating:$('rating').value,synopsis:$('synopsis').value.trim(),finalWords:$('finalWords').value.trim(),download:$('download').value.trim(),trending:$('trending').checked,published:$('published').checked};
    if(obj.trending){const {count,error:countErr}=await db.from('dramas').select('id',{count:'exact',head:true}).eq('is_trending',true).neq('id',id||'00000000-0000-0000-0000-000000000000');if(countErr){message('dramaMessage',countErr.message);return}if(count>=5){message('dramaMessage','Trending can contain a maximum of 5 dramas. Remove one first.');return}}
    const payload=toDb(obj);
    const result=id?await db.from('dramas').update(payload).eq('id',id):await db.from('dramas').insert(payload);
    if(result.error){message('dramaMessage','Save failed: '+result.error.message);return}
    clear();message('dramaMessage','Drama saved successfully.');await renderAdmin();
  };
  async function renderAdmin(){
    const {data,error}=await db.from('dramas').select('*').order('upload_date',{ascending:false});
    if(error){$('adminList').textContent=error.message;return}
    $('adminList').innerHTML=(data||[]).map(d=>'<div class="admin-row"><div><b>'+esc(d.name)+'</b><small>'+esc(d.country)+' · '+esc(d.episode_label)+' '+(d.is_trending?'· 🔥 Trending':'')+' · '+(d.is_published?'Published':'Draft')+'</small></div><div><button class="secondary" data-edit="'+d.id+'">Edit</button><button class="secondary" data-del="'+d.id+'">Delete</button></div></div>').join('')||'<p class="muted">No dramas have been added yet.</p>';
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=async()=>{
      const {data:d}=await db.from('dramas').select('*').eq('id',b.dataset.edit).single();if(!d)return;
      const values={dramaId:d.id,name:d.name,posterUrl:d.poster_url||'',date:d.upload_date||'',category:d.category,country:d.country,episodeLabel:d.episode_label,episodes:d.episodes,audio:d.audio,duration:d.duration,quality:d.quality,size:d.size,rating:d.imdb_rating,synopsis:d.synopsis,finalWords:d.final_words,download:d.download_url};
      Object.entries(values).forEach(([k,v])=>$(k).value=v||'');
      $('trending').checked=!!d.is_trending;$('published').checked=!!d.is_published;$('formHeading').textContent='Edit Drama';window.scrollTo({top:0,behavior:'smooth'});
    });
    document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Delete this drama?'))return;
      const {error:e}=await db.from('dramas').delete().eq('id',b.dataset.del);
      if(e)alert(e.message);else await renderAdmin();
    });
  }
  async function loadAdsAdmin(){
    const {data,error}=await db.from('ad_banners').select('*');
    if(error){message('adsMessage',error.message);return}
    const home=(data||[]).find(x=>x.placement==='homepage_between_trending_latest');
    const detail=(data||[]).find(x=>x.placement==='detail_page');
    $('homeAdEnabled').checked=!!(home&&home.is_enabled);$('homeAdCode').value=(home&&home.ad_code)||'';
    $('detailAdEnabled').checked=!!(detail&&detail.is_enabled);$('detailAdCode').value=(detail&&detail.ad_code)||'';
  }
  $('saveAds').onclick=async()=>{
    message('adsMessage','Saving ad settings...');
    const rows=[
      {placement:'homepage_between_trending_latest',is_enabled:$('homeAdEnabled').checked,ad_code:$('homeAdCode').value.trim()},
      {placement:'detail_page',is_enabled:$('detailAdEnabled').checked,ad_code:$('detailAdCode').value.trim()}
    ];
    for(const row of rows){const {error}=await db.from('ad_banners').upsert(row,{onConflict:'placement'});if(error){message('adsMessage','Could not save: '+error.message);return}}
    message('adsMessage','Ad settings saved. Visitors will see enabled placements.');
  };
  async function renderReviewAdmin(){
    const {data,error}=await db.from('reviews').select('id,drama_id,reviewer_name,review_text,rating,status,created_at,dramas(name)').order('created_at',{ascending:false}).limit(100);
    if(error){$('reviewAdminList').textContent=error.message;return}
    $('reviewAdminList').innerHTML=(data||[]).map(r=>'<div class="review-admin-row"><b>'+esc(r.reviewer_name)+'</b> · '+('★'.repeat(r.rating))+' <span class="status">'+esc(r.status)+'</span><small class="muted"> — '+esc(r.dramas&&r.dramas.name||'Drama')+'</small><p>'+esc(r.review_text)+'</p>'+(r.status==='pending'?'<div class="review-admin-actions"><button class="primary" data-approve="'+r.id+'">Approve</button><button class="secondary" data-reject="'+r.id+'">Reject</button></div>':'')+'</div>').join('')||'<p class="muted">No reviews yet.</p>';
    document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=async()=>{const {error:e}=await db.from('reviews').update({status:'approved'}).eq('id',b.dataset.approve);if(e)alert(e.message);else await renderReviewAdmin()});
    document.querySelectorAll('[data-reject]').forEach(b=>b.onclick=async()=>{const {error:e}=await db.from('reviews').update({status:'rejected'}).eq('id',b.dataset.reject);if(e)alert(e.message);else await renderReviewAdmin()});
  }
}
initHome();
initDetail();
initAdmin();