import { movies, genres, sourcePage } from './data.js';
import './requests.js';

const $ = s => document.querySelector(s);
const icons = {
  request:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5M18 2v8M14 6h8"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  search:'<circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 4.5 4.5"/>',
  sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v6M16 9v6M10 15v6"/>',
  heart:'<path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/>',
  film:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M16 3v18M4 8h4M4 16h4M16 8h4M16 16h4"/>',
  camera:'<path d="M8 6 10 3h4l2 3h4a1 1 0 0 1 1 1v12H3V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="12" r="4"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
  history:'<path d="M3 10a9 9 0 1 1 1.8 8M3 3v7h7M12 7v5l3 2"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  play:'<path d="m8 4 12 8-12 8Z" fill="currentColor" stroke="none"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6-4M9 13.5l6 4"/>',
  check:'<path d="m5 12 4 4L20 5"/>',
  link:'<path d="m10 13 4-4M8 15l-2 2a3 3 0 0 1-4-4l5-5a3 3 0 0 1 4 0M16 9l2-2a3 3 0 0 1 4 4l-5 5a3 3 0 0 1-4 0"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.film}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const escape = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function persist(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); } catch { toast('Trình duyệt chưa cho phép lưu trên thiết bị này.'); } }
const validIds = new Set(movies.map(m=>m.id));
const saved = new Set((Array.isArray(read('hh-saved',[])) ? read('hh-saved',[]) : []).filter(id=>validIds.has(id)));
const history = new Set((Array.isArray(read('hh-history',[])) ? read('hh-history',[]) : []).filter(id=>validIds.has(id)));
let profile = read('hh-profile','');
if (typeof profile !== 'string') profile = '';
let state = { genre:'Tất cả', type:'Tất cả phim', query:'', sort:'newest', section:'home' };
let currentMovie = null;
let lastFocus = null;
let toastTimer;
const movieDialog = $('#movie-dialog');
const utility = $('#utility-dialog');
function toast(message) { $('#toast').textContent=message; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000); }
function normalize(str) { return str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase(); }
function filtered() {
  const query=normalize(state.query.trim());
  return movies.filter(m=>(state.genre==='Tất cả'||m.tags.includes(state.genre)) &&
    (state.type==='Tất cả phim'||state.type==='Đã lưu'||m.type===state.type) &&
    (state.type!=='Đã lưu'||saved.has(m.id)) &&
    (state.section!=='history'||history.has(m.id)) &&
    (!query||normalize(`${m.title} ${m.episode} ${m.tags.join(' ')} ${m.description}`).includes(query)))
    .sort((a,b)=>state.sort==='popular'?b.viewCount-a.viewCount:state.sort==='oldest'?b.order-a.order:state.sort==='name'?a.title.localeCompare(b.title,'vi'):a.order-b.order);
}
function render() {
  $('#genres').innerHTML=genres.map(g=>`<button class="genre-button ${g===state.genre?'active':''}" data-genre="${escape(g)}" aria-pressed="${g===state.genre}">${escape(g)}</button>`).join('');
  $('#type-tabs').innerHTML=['Tất cả phim','Phim 2D','Phim 3D','Siêu thực','Đã lưu'].map(t=>`<button class="type-tab ${t===state.type?'active':''}" data-type="${t}" aria-pressed="${t===state.type}">${t==='Đã lưu'?icon('heart')+' ':''}${t}${t==='Đã lưu'&&saved.size?`<span class="tab-count">${saved.size}</span>`:''}</button>`).join('');
  const list=filtered();
  $('#movie-grid').innerHTML=list.map(m=>`<article class="movie-card">
    <button class="card-open" data-open="${m.id}" aria-label="${escape(m.title)} — ${m.episode}">
      <div class="thumbnail"><img src="${m.image}" alt="${escape(m.title)} — ${m.episode}" loading="${m.order<4?'eager':'lazy'}" width="960" height="540"><span class="play-overlay"><span>${icon('play')}</span></span><span class="views">${icon('eye')}${m.views} lượt xem</span></div>
      <h3 title="${escape(m.title)}">${escape(m.title)}</h3><div class="card-meta"><span class="episode-label">${m.episode}</span><span class="source-label">${history.has(m.id)?'ĐÃ MỞ XEM':'FACEBOOK'}</span></div>
    </button><button class="card-save ${saved.has(m.id)?'saved':''}" data-save="${m.id}" aria-label="${saved.has(m.id)?'Bỏ lưu':'Lưu'} ${escape(m.title)} — ${m.episode}" aria-pressed="${saved.has(m.id)}" title="${saved.has(m.id)?'Bỏ lưu phim':'Lưu phim yêu thích'}">${icon('heart')}</button>
  </article>`).join('');
  $('#empty').hidden=!!list.length;
  $('#empty-text').textContent=state.type==='Đã lưu'&&!saved.size?'Bấm vào trái tim trên thẻ phim để lưu những tập bạn yêu thích.':state.section==='history'&&!history.size?'Những tập bạn mở bằng nút xem Facebook sẽ xuất hiện tại đây.':'Thử tìm một tên phim khác hoặc thay đổi bộ lọc.';
  $('#result-count').textContent=`${list.length} tập phim`;
  const activeFilters=[state.section==='history'?'Lịch sử xem':'',state.genre!=='Tất cả'?state.genre:'',state.query?`“${state.query}”`:''].filter(Boolean);
  $('#filter-status').hidden=!activeFilters.length;
  $('#filter-status').innerHTML=`<span>${escape(activeFilters.join(' · '))} · ${list.length} kết quả</span><button id="clear-filters">Xóa bộ lọc ${icon('x')}</button>`;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===(state.type==='Đã lưu'?'saved':state.section)));
}
function reset() { state={...state,genre:'Tất cả',type:'Tất cả phim',query:'',section:'home'};$('#search').value='';render(); }
function setSection(section) { state={...state,section:section==='saved'?'home':section,type:section==='saved'?'Đã lưu':'Tất cả phim',query:'',genre:'Tất cả'};$('#search').value='';render();window.scrollTo({top:0,behavior:'smooth'}); }
function save(id) { if(saved.has(id)){saved.delete(id);toast('Đã bỏ lưu phim.');}else{saved.add(id);toast('Đã thêm vào phim yêu thích.');}persist('hh-saved',[...saved]);render();if(movieDialog.open&&currentMovie)renderMovie(currentMovie); }
function markViewed(id) { history.delete(id);history.add(id);persist('hh-history',[...history]);render();if(movieDialog.open&&currentMovie)renderMovie(currentMovie); }
function renderMovie(m) {
  const episodes=movies.filter(e=>e.seriesId===m.seriesId);
  movieDialog.innerHTML=`<div class="modal-hero"><img src="${m.image}" alt="${escape(m.title)}"><button class="close-dialog" data-close aria-label="Đóng chi tiết phim">${icon('x')}</button><div class="modal-heading"><div class="tags"><span class="tag">${m.type}</span>${m.tags.map(t=>`<span class="tag">${escape(t)}</span>`).join('')}</div><h2 id="movie-title">${escape(m.title)}</h2><p>${m.episode} &nbsp; · &nbsp; ${icon('eye')} <strong>${m.views} lượt xem</strong></p></div></div>
  <div class="modal-content"><div class="detail-tabs"><span>${icon('film')}Thông tin & Link</span><a data-view="${m.id}" href="${m.url}" target="_blank" rel="noopener noreferrer">${icon('play')}Xem trên Facebook</a></div><h3>GIỚI THIỆU PHIM</h3><p class="description">${escape(m.description)}</p>
  <div class="modal-actions"><button class="small-btn" data-save="${m.id}" aria-pressed="${saved.has(m.id)}">${icon('heart')}${saved.has(m.id)?'Đã lưu phim':'Lưu phim'}</button><button class="small-btn" id="share-movie">${icon('share')}Chia sẻ</button><a class="small-btn facebook-link" href="${sourcePage}" target="_blank" rel="noopener noreferrer"><span class="facebook-icon">f</span>Fanpage</a></div>
  <h3>DANH SÁCH TẬP PHIM (${episodes.length})</h3><div class="episode-grid">${episodes.map(e=>`<article class="episode-card ${e.id===m.id?'current':''}"><div class="episode-top"><span>${icon('film')}</span><strong>${e.episode}</strong></div><p>${e.views} lượt xem trên Facebook ${history.has(e.id)?'<span class="watched">Đã mở xem</span>':''}</p><a class="small-btn" data-view="${e.id}" href="${e.url}" target="_blank" rel="noopener noreferrer"><span class="facebook-icon">f</span>Xem trên Facebook</a></article>`).join('')}</div></div>`;
}
function openMovie(id) { const m=movies.find(m=>m.id===id);if(!m)return;lastFocus=document.activeElement;currentMovie=m;renderMovie(m);if(!movieDialog.open)movieDialog.showModal();movieDialog.scrollTop=0;const url=new URL(location.href);url.searchParams.set('phim',id);window.history.replaceState(null,'',url); }
function closeMovie() { movieDialog.close(); }
movieDialog.addEventListener('close',()=>{currentMovie=null;const url=new URL(location.href);url.searchParams.delete('phim');window.history.replaceState(null,'',url);const opener=lastFocus?.dataset?.open;const target=opener?document.querySelector(`[data-open="${opener}"]`):lastFocus;target?.focus();});
for(const dialog of [movieDialog,utility])dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
document.addEventListener('click',async event=>{
  const b=event.target.closest('button,a');if(!b)return;
  if(b.hasAttribute('data-open'))openMovie(b.dataset.open);
  else if(b.hasAttribute('data-save'))save(b.dataset.save);
  else if(b.hasAttribute('data-view'))markViewed(b.dataset.view);
  else if(b.hasAttribute('data-close'))b.closest('dialog').close();
  else if(b.hasAttribute('data-genre')){state.genre=b.dataset.genre;render();$('#sidebar').classList.remove('open');$('#filter-toggle').setAttribute('aria-expanded','false');}
  else if(b.hasAttribute('data-type')){state.type=b.dataset.type;state.section='home';render();}
  else if(b.hasAttribute('data-nav'))setSection(b.dataset.nav);
  else if(b.id==='reset'||b.id==='clear-filters')reset();
  else if(b.id==='share-movie'&&currentMovie){const shareUrl=new URL(location.href);shareUrl.searchParams.set('phim',currentMovie.id);try{await navigator.clipboard.writeText(shareUrl.href);toast('Đã sao chép liên kết phim.');}catch{utility.innerHTML=`<button class="close-dialog" data-close aria-label="Đóng">${icon('x')}</button><h2 id="utility-title">Liên kết phim</h2><p>Sao chép liên kết để chia sẻ:</p><input type="text" readonly value="${escape(shareUrl.href)}" aria-label="Liên kết chia sẻ">`;utility.showModal();utility.querySelector('input').select();}}
});
$('#search').addEventListener('input',e=>{state.query=e.target.value;render();});
$('#sort').addEventListener('change',e=>{state.sort=e.target.value;render();});
$('#history-button').addEventListener('click',()=>setSection('history'));
$('#filter-toggle').addEventListener('click',()=>{$('#sidebar').classList.toggle('open');$('#filter-toggle').setAttribute('aria-expanded',String($('#sidebar').classList.contains('open')));});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('#search').focus();}if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#filter-toggle').setAttribute('aria-expanded','false');}});
function updateProfile(){ $('#profile-label').textContent=profile||'Tài khoản'; }
$('#profile-button').addEventListener('click',()=>{
  utility.innerHTML=`<button class="close-dialog" data-close aria-label="Đóng hồ sơ">${icon('x')}</button><h2 id="utility-title">${icon('user')} Góc của bạn</h2><p>Đặt một biệt danh cho góc xem phim của bạn trên thiết bị này.</p><form id="profile-form"><label for="nickname">Biệt danh</label><input type="text" id="nickname" maxlength="24" placeholder="Đạo hữu ẩn danh" value="${escape(profile)}" autocomplete="nickname"><button class="small-btn primary" type="submit">Lưu hồ sơ</button></form><p>${saved.size} tập đã lưu · ${history.size} tập đã mở xem</p>`;
  utility.showModal();$('#profile-form').addEventListener('submit',e=>{e.preventDefault();profile=$('#nickname').value.trim();persist('hh-profile',profile);updateProfile();utility.close();toast('Đã lưu hồ sơ của bạn.');});
});

// Xuất ảnh từ chính ảnh bìa local, không tải hay nhúng video.
function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
function wrapText(ctx,text,x,y,maxWidth,maxLines,lineHeight){const words=text.split(' ');let line='',lines=0;for(let i=0;i<words.length;i++){const next=line+words[i]+' ';if(ctx.measureText(next).width>maxWidth&&line){ctx.fillText(line.trim(),x,y);y+=lineHeight;lines++;line='';if(lines===maxLines-1){let rest=words.slice(i).join(' ');while(ctx.measureText(rest+'…').width>maxWidth&&rest.length)rest=rest.slice(0,-1);ctx.fillText(rest+'…',x,y);return;}}line+=words[i]+' ';}ctx.fillText(line.trim(),x,y);}
async function downloadGrid(list,button){
  if(!list.length){toast('Chưa có phim để chụp.');return;}
  if(button)button.disabled=true;
  try{
    await document.fonts.ready;
    const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1480;const ctx=canvas.getContext('2d');ctx.fillStyle='#0b0b0e';ctx.fillRect(0,0,1800,1480);
    const logo=await loadImage('assets/logo.png');ctx.drawImage(logo,55,32,98,98);ctx.fillStyle='#f5f5f6';ctx.font='800 42px "Be Vietnam Pro",Arial';ctx.fillText('HẮC HOÁ STUDIO',177,89);ctx.fillStyle='#f5a20b';ctx.font='500 23px "Be Vietnam Pro",Arial';ctx.fillText('Mỗi thước phim, một thế giới.',177,122);
    const imgs=await Promise.all(list.slice(0,9).map(m=>loadImage(m.image)));
    list.slice(0,9).forEach((m,i)=>{const x=55+(i%3)*575,y=170+Math.floor(i/3)*420,w=540,h=304;const img=imgs[i];const ratio=Math.max(w/img.width,h/img.height),sw=w/ratio,sh=h/ratio;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.clip();ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);ctx.restore();ctx.fillStyle='#eeeef3';ctx.font='700 23px "Be Vietnam Pro",Arial';wrapText(ctx,m.title,x+2,y+h+34,w-8,2,31);ctx.fillStyle='#f5a20b';ctx.font='600 21px "Be Vietnam Pro",Arial';ctx.fillText(m.episode,x+2,y+h+103);});
    ctx.fillStyle='#72727c';ctx.font='500 20px "Be Vietnam Pro",Arial';ctx.fillText('facebook.com/hachoastudio',55,1460);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Export failed');const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='hac-hoa-studio-3x3.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('Đã xuất ảnh danh sách phim.');
  }catch{toast('Chưa xuất được ảnh. Bạn thử lại nhé.');}finally{if(button)button.disabled=false;}
}
$('#capture').addEventListener('click',e=>downloadGrid(filtered(),e.currentTarget));
$('#capture-options').addEventListener('click',()=>{
  utility.innerHTML=`<button class="close-dialog" data-close aria-label="Đóng tùy chọn">${icon('x')}</button><h2 id="utility-title">Chọn phim để chụp 3×3</h2><p>Chọn tối đa 9 tập phim cho ảnh tổng hợp của bạn.</p><div class="capture-list">${movies.map((m,i)=>`<label><img src="${m.image}" alt=""><input type="checkbox" value="${m.id}" ${i<9?'checked':''} aria-label="Chọn ${escape(m.title)} ${m.episode}"><span>${escape(m.title)}<br>${m.episode}</span></label>`).join('')}</div><button class="small-btn primary" id="download-selected">Tải ảnh tổng hợp</button>`;
  utility.showModal();utility.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{if(utility.querySelectorAll('input:checked').length>9){input.checked=false;toast('Bạn chỉ chọn được tối đa 9 tập phim.');}}));
  $('#download-selected').addEventListener('click',e=>{const ids=[...utility.querySelectorAll('input:checked')].map(el=>el.value);downloadGrid(movies.filter(m=>ids.includes(m.id)),e.currentTarget);});
});
render();updateProfile();
const initialId=new URL(location.href).searchParams.get('phim');if(initialId&&validIds.has(initialId))openMovie(initialId);
