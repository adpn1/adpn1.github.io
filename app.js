'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const data = window.SITE_DATA;
const seconds = {mg9:30.1, mg10:110, mg3:32.6, desert:15.7, mg0:33.7, mg4:38.8,
  mg6:7.3, mg1:8, snow:19.9, mg8:8.6, mg7:23.8, mg2:8, fossil:17.8, mg5:8.1};
// RMS levels from 100 equally spaced intervals in each sound project.
const waveforms = {
  desert: [10,9,10,10,19,20,21,21,20,22,19,18,19,18,16,18,14,14,11,13,12,14,12,12,9,8,7,8,8,8,18,18,14,17,14,17,13,20,20,21,22,20,17,18,17,15,17,17,14,12,12,11,11,12,11,14,12,11,12,10,11,10,10,7,9,10,15,14,15,12,22,23,23,19,17,18,16,18,16,17,15,13,15,14,15,14,12,11,24,16,11,12,8,7,7,5,4,3,2,1],
  snow: [9,8,7,6,7,9,9,8,8,7,9,17,18,24,16,15,17,14,12,13,11,13,10,12,11,12,11,10,8,8,5,5,7,7,19,19,17,15,13,14,17,14,15,12,11,14,14,13,10,11,21,18,16,14,11,12,8,7,8,6,6,6,10,9,9,11,11,9,8,7,19,12,10,14,11,10,9,8,10,12,17,13,12,10,11,9,9,10,8,9,8,7,6,7,5,5,4,4,4,2],
  fossil: [14,22,22,22,23,21,22,20,21,17,16,16,17,15,12,10,10,8,7,7,8,6,7,7,5,5,4,7,5,4,5,4,5,4,5,4,6,11,8,7,6,5,8,23,23,23,24,22,19,18,18,20,17,18,18,15,15,15,13,12,13,9,10,11,16,14,10,15,12,10,9,10,14,12,9,12,10,9,9,11,10,9,11,9,11,9,7,8,6,6,5,4,4,3,3,2,2,2,1,1]
};
const projects = [...data.VIDEO_DATA, ...data.AUDIO_DATA].map(item => ({
  ...item,
  sound: data.AUDIO_DATA.includes(item),
  duration: seconds[item.id] || 0,
  poster: seconds[item.id] ? 'media/'+item.id+'.webp' : item.src.replace('/upload/', '/upload/so_2,q_auto,w_960/').replace('.mp4','.jpg'),
  local: seconds[item.id] ? 'media/'+item.id+'.mp4' : null
}));
const order = new Map(Object.keys(seconds).map((id, index) => [id, index]));
projects.sort((a,b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));

function icon(id) {
  return '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
}
function changeIcon(button, id, label) {
  button.querySelector('use').setAttribute('href','#'+id);
  button.setAttribute('aria-label', label);
  button.title = label;
}
function time(value) {
  const s = Math.round(value || 0);
  return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
}
function pad(value) { return String(value).padStart(2,'0'); }

const video = $('#video'), player = $('#player'), seek = $('#seek'), level = $('#level');
const pageSize = 5;
const pages = Math.ceil(projects.length / pageSize);
let playingIndex = 0, page = 0, sources = [], resumeAt = 0;
const current = () => projects[playingIndex];
let previewRequest, objectURL, pendingPlay = false;
const localPreview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);

function projectButton(item, library) {
  const button = document.createElement('button');
  const active = item === current();
  button.type = 'button';
  button.className = library ? 'tile' : 'track';
  button.addEventListener('pointerenter',hoverTick);
  button.innerHTML = '<img alt=""><span class="track-info"><b></b><span></span></span>'+
    '<time>'+time(item.duration)+'</time>';
  button.querySelector('img').src = item.poster;
  button.querySelector('b').textContent = item.title;
  button.querySelector('.track-info span').textContent = item.subtitle;
  if (active) button.setAttribute('aria-current','true');
  button.title = item.title+' — '+item.subtitle+' / '+(item.kind || 'Sound design');
  button.onclick = () => {
    if (library) hideDialog();
    if (library || $('#player').getBoundingClientRect().top < -20) {
      player.focus({preventScroll:true});
      $('.console').scrollIntoView({block:'nearest'});
    }
    if (!library && active) toggle();
    else selectProject(projects.indexOf(item),true);
  };
  return button;
}
function renderPlaylist() {
  const list = $('#playlist');
  const start = page * pageSize;
  const slice = projects.slice(start,start+pageSize);
  $('#position').textContent = pad(page+1)+' / '+pad(pages);
  list.replaceChildren(...slice.map(item=>projectButton(item,false)));
  list.style.gridTemplateRows = 'repeat('+pageSize+',1fr)';
}
function turnPage(dir) {
  page = (page + dir + pages) % pages;
  renderPlaylist();
}
$('#back').onclick = () => turnPage(-1);
$('#forward').onclick = () => turnPage(1);

function showWaveform(id) {
  const levels = waveforms[id];
  const wave = $('#wave');
  wave.replaceChildren();
  wave.hidden = !levels;
  if (!levels) return;
  for (const level of levels) {
    const bar = document.createElement('i');
    bar.style.height = level+'px';
    wave.append(bar);
  }
}
function drawSeek() {
  const percent = 100 * seek.value / seek.max;
  seek.style.setProperty('--p',percent+'%');
  $('#wave').style.setProperty('--p',percent+'%');
  $('#elapsed').textContent = time(Number(seek.value));
}
function progress() {
  const duration = Number.isFinite(video.duration) ? video.duration : current().duration;
  seek.max = duration || 1;
  seek.value = video.currentTime;
  drawSeek();
  $('#duration').textContent = time(duration);
  seek.setAttribute('aria-valuetext',time(video.currentTime)+' of '+time(duration));
}
function playbackState() {
  const playing = !video.paused && !video.ended;
  $('.deck').classList.toggle('playing',playing);
  player.classList.toggle('ended',video.ended);
  changeIcon($('#toggle'),playing?'pause':'play',playing?'Pause':'Play');
  $('#cover').setAttribute('aria-label',(playing?'Pause ':'Play ')+current().title);
}
function play() {
  if (previewRequest) {
    pendingPlay = true;
    return;
  }
  video.play().catch(error => {
    if (error.name === 'AbortError' || error.name === 'NotSupportedError') return;
    playbackState();
    if (error.name !== 'NotAllowedError') $('#media-error').hidden = false;
  });
}
// The project's Python preview server doesn't handle byte ranges. Local blob
// URLs let the browser seek without changing the server or the public site.
async function loadPreview(url) {
  const request = new AbortController();
  previewRequest = request;
  try {
    const response = await fetch(url,{signal:request.signal});
    if (!response.ok) throw new Error();
    const blob = await response.blob();
    if (request.signal.aborted) return;
    objectURL = URL.createObjectURL(blob);
    video.src = objectURL;
  } catch {
    if (request.signal.aborted) return;
    video.src = url;
  }
  previewRequest = null;
  if (pendingPlay) play();
}
function selectProject(index, autoplay = false) {
  const focusList = $('#playlist').contains(document.activeElement);
  video.pause();
  previewRequest?.abort();
  previewRequest = null;
  pendingPlay = false;
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = null;
  playingIndex = (index+projects.length)%projects.length;
  page = Math.floor(playingIndex/pageSize);
  const item = current();
  player.classList.remove('started','ended');
  $('#media-error').hidden = true;
  $('#media-error a').href = item.src;
  $('.console .bar h2 span').textContent = 'Featured Work';
  showWaveform(item.id);
  $('#title').textContent = item.title;
  $('#artist').textContent = item.subtitle;
  $('#kind').textContent = item.kind || 'Sound design';
  $('#listen').hidden = !item.spotify;
  if (item.spotify) $('#listen').href = item.spotify;
  video.setAttribute('aria-label',item.title+' by '+item.subtitle);
  video.poster = item.poster;
  // Local previews work offline. The hosted site uses the original masters first.
  const local = localPreview || !location.hostname || !navigator.onLine;
  sources = (local ? [item.local,item.src] : [item.src,item.local]).filter(Boolean);
  resumeAt = 0;
  video.removeAttribute('src');
  video.load();
  if (localPreview && item.local) loadPreview(sources.shift());
  else video.src = sources.shift();
  renderPlaylist();
  if (focusList) $('.track[aria-current]').focus({preventScroll:true});
  progress();
  playbackState();
  if (autoplay) play();
}
function toggle() {
  if (!$('#media-error').hidden) return selectProject(playingIndex,true);
  if (video.paused) play();
  else video.pause();
}
video.addEventListener('loadedmetadata',()=>{
  if (resumeAt) video.currentTime = resumeAt;
  resumeAt = 0;
  progress();
});
video.addEventListener('playing',()=>{
  player.classList.add('started');
  const item = current();
  $('.console .bar h2 span').textContent = item.title + ' — ' + item.subtitle;
});
video.addEventListener('error',()=>{
  if (!video.error) return;
  if (sources.length) {
    resumeAt = video.currentTime;
    video.src = sources.shift();
    play();
  } else {
    $('#media-error').hidden = false;
    playbackState();
  }
});
for (const event of ['play','pause','ended']) video.addEventListener(event,playbackState);
video.addEventListener('timeupdate',progress);
$('#cover').onclick = $('#toggle').onclick = toggle;
$('#prev').onclick = () => selectProject(playingIndex-1,true);
$('#next-btn').onclick = () => selectProject(playingIndex+1,true);
seek.oninput = () => {
  const t = Number(seek.value);
  if (video.readyState < 1) {
    resumeAt = t;
    play();
  } else {
    video.currentTime = t;
    player.classList.add('started');
  }
  drawSeek();
};
function updateVolume() {
  const volume = video.muted ? 0 : video.volume;
  level.value = volume;
  level.style.setProperty('--p',volume*100+'%');
  changeIcon($('#mute'),volume?'volume':'muted',volume?'Mute':'Unmute');
}
level.oninput = () => {
  video.volume = Number(level.value);
  video.muted = !video.volume;
};
video.addEventListener('volumechange',updateVolume);
$('#mute').onclick = () => {
  if (!video.volume) { video.volume = .75; video.muted = false; }
  else video.muted = !video.muted;
};
async function expand() {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (player.requestFullscreen) {
    try { await player.requestFullscreen(); return; } catch {}
  }
  if (video.webkitEnterFullscreen) {
    if (!video.readyState) {
      video.addEventListener('loadedmetadata',()=>video.webkitEnterFullscreen(),{once:true});
      play();
    } else video.webkitEnterFullscreen();
  } else window.open(current().src,'_blank','noopener');
}
$('#fullscreen').onclick = expand;
document.addEventListener('fullscreenchange',()=>{
  changeIcon($('#fullscreen'),'full',document.fullscreenElement?'Exit fullscreen':'Fullscreen');
});
player.onkeydown = e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
  if ((e.key===' ' && e.target === player) || e.key==='k') toggle();
  else if (e.key==='f') expand();
  else if (e.key==='m') $('#mute').click();
  else if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    seek.value = Number(seek.value)+(e.key==='ArrowRight'?5:-5);
    seek.oninput();
  } else return;
  e.preventDefault();
};
selectProject(0);

const library = $('#library'), inquiry = $('#inquiry');
const filters = $$('.filters a');
function hideDialog() {
  $('dialog[open]')?.close();
  history.replaceState(null,'',location.pathname + location.search);
}
function route() {
  const hash = location.hash;
  const gallery = filters.some(link=>link.hash===hash);
  const dialog = gallery ? library : hash==='#contact' ? inquiry : null;
  const active = $('dialog[open]');
  if (active && active!==dialog) active.close();
  if (!dialog) {
    if (hash==='#home') window.scrollTo(0,0);
    return;
  }
  pendingPlay = false;
  video.pause();
  if (gallery) {
    const repos = hash==='#other-projects';
    $('#library-title span').textContent = repos ? 'Other Projects' : 'All Projects';
    filters.forEach(a=>{
      if(a.hash === hash) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    const catalog = $('#catalog');
    if (repos) {
      catalog.replaceChildren(...window.GITHUB_PROJECTS.map(repositoryTile));
    } else {
      const items = hash==='#all-work' ? projects
        : hash==='#sound-design' ? [...projects.filter(item=>item.sound), ...projects.filter(item=>item.alsoSound)]
        : projects.filter(item=>!item.sound);
      catalog.replaceChildren(...items.map(item=>projectButton(item,true)));
    }
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
for (const modal of [library,inquiry]) {
  modal.querySelector('.close').onclick = hideDialog;
  modal.oncancel = e => { e.preventDefault(); hideDialog(); };
  modal.onclick = e => {
    const r = modal.getBoundingClientRect();
    if (e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) hideDialog();
  };
}
window.addEventListener('hashchange',route);
$('.brand').onclick = e => {
  e.preventDefault();
  history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo(0,0);
};

function repositoryTile(project) {
  const link = document.createElement('a');
  link.className = 'tile repository';
  link.href = 'https://github.com/'+project.repo;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const badge = document.createElement('span');
  badge.className = 'repo-preview';
  badge.dataset.icon = project.icon || 'gh';
  badge.setAttribute('aria-hidden','true');
  badge.innerHTML = project.icon==='ptpilot' ? '<img src="media/ptpilot.png" alt="">' :
    icon(project.icon==='motion' ? 'motion' : 'gh');
  const info = document.createElement('span');
  info.className = 'track-info';
  const label = document.createElement('b'), text = document.createElement('span');
  label.textContent = project.name+' »';
  text.textContent = project.description;
  info.append(label,text);
  link.append(badge,info);
  link.addEventListener('pointerenter',hoverTick);
  return link;
}

const [intro,name,rest] = data.INTRO_TEXT.split(/(Aidan "Roonie" Polanco)/);
$('#intro').append(intro);
if (name) {
  const credit = document.createElement('strong');
  credit.textContent = name;
  $('#intro').append(credit,rest);
}
const names = $('#names');
for (const name of data.COLLABORATORS) {
  const item = document.createElement('span');
  item.textContent = name;
  names.append(item);
}
// Two identical strips meet at the loop point. Only the original is read aloud.
const repeat = names.cloneNode(true);
repeat.removeAttribute('id');
repeat.setAttribute('aria-hidden','true');
names.after(repeat);

// My Music: an iPod. The covers and wheel are ours, the sound is Spotify's player. It only loads on the first play,
// then sits where the playlist card was.
let songs = [], covers = [];
let song = -1, songPlaying = false, songRequest = 0, spotify, spotifyScript;
$('.mix h3').textContent = data.MUSIC_DATA.title;
for (const link of $$('.music a')) link.href = data.MUSIC_DATA.href;

// The covers turn like an iPod's Cover Flow. `spot` is the song in the middle right now and `goal` is where it's heading.
// Both keep counting past the last song, so the row loops and never rewinds.
const flow = $('#songs'), wheel = $('#wheel'), lessMotion = matchMedia('(prefers-reduced-motion:reduce)');
const [skipBack, skipOn, wheelPlay] = wheel.children;
let spot = 0, goal = 0, front = -1, glideFrame = 0, glideTime = 0;
const loop = (value, size = songs.length) => (value % size + size) % size;
const shortWay = (value, size = songs.length) => loop(value+size/2,size)-size/2;
const picked = () => loop(Math.round(goal));
function drawFlow() {
  covers.forEach((cover,index)=>{
    const offset = shortWay(index-spot), far = Math.abs(offset), near = Math.min(far,1);
    cover.hidden = far > 7;
    cover.style.transform = 'translateX('+Math.sign(offset)*(near*66+(far-near)*48)+'px) translateZ('+near*-50+'px) rotateY('+Math.sign(offset)*near*-58+'deg)';
    cover.style.zIndex = 99-Math.round(far*9);
    cover.style.setProperty('--front',1-near);
    // Covers fade where the loop joins, so none jumps from one side to the other.
    cover.style.opacity = songs.length<3 ? 1 : Math.min(1,(songs.length/2-far)*2);
  });
  wheel.style.setProperty('--turn',spot*36+'deg');
  if (front === loop(Math.round(spot))) return;
  front = loop(Math.round(spot));
  covers.forEach((cover,index)=>{ cover.tabIndex = index===front ? 0 : -1; });
  showSongState();
}
function glide(now) {
  const left = goal-spot, was = front;
  spot = lessMotion.matches || Math.abs(left)<.002 ? goal : spot+left*(1-Math.exp(Math.min(0,glideTime-now)/110));
  glideTime = now;
  drawFlow();
  if (front !== was) wheelTick();
  glideFrame = spot===goal ? 0 : requestAnimationFrame(glide);
}
function spinTo(value) {
  goal = value;
  if (glideFrame) return;
  glideTime = performance.now();
  glideFrame = requestAnimationFrame(glide);
}
// Drag to spin, flick to keep going. `turned` says how many songs a move was worth.
function dragToSpin(box, turned) {
  let start, last, speed, dragged = false;
  box.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button) return;
    start = last = event;
    speed = 0;
    dragged = false;
  });
  box.addEventListener('pointermove',event=>{
    if (!last || !event.isPrimary) return;
    if (!event.buttons) { last = null; return; } // let go outside the row
    if (!dragged && Math.hypot(event.clientX-start.clientX,event.clientY-start.clientY)<6) return;
    if (!dragged) box.setPointerCapture(event.pointerId);
    dragged = true;
    const turn = turned(last,event);
    speed += (turn/Math.max(1,event.timeStamp-last.timeStamp)-speed)*.4;
    last = event;
    spinTo(goal+turn);
  });
  for (const end of ['pointerup','pointercancel']) box.addEventListener(end,event=>{
    if (last && dragged) spinTo(Math.round(goal+(event.timeStamp-last.timeStamp<80 ? Math.max(-6,Math.min(6,speed*150)) : 0)));
    last = null;
  });
  // The click at the end of a drag isn't a press. Keyboard presses have detail 0.
  box.addEventListener('click',event=>{ if (dragged && event.detail) event.stopPropagation(); },true);
}
dragToSpin(flow,(from,to)=>(from.clientX-to.clientX)/50);
const wheelAngle = event => {
  const box = wheel.getBoundingClientRect();
  return Math.atan2(event.clientY-box.top-box.height/2,event.clientX-box.left-box.width/2);
};
dragToSpin(wheel,(from,to)=>shortWay(wheelAngle(to)-wheelAngle(from),Math.PI*2)/(Math.PI/5));
flow.onkeydown = event => {
  const step = {ArrowLeft:-1,ArrowRight:1}[event.key];
  if (!step) return;
  event.preventDefault();
  spinTo(Math.round(goal)+step);
  covers[picked()].focus({preventScroll:true});
};

const pressSong = index => index===song && spotify ? spotify.togglePlay() : playSong(index);
const skipSong = step => song<0 ? spinTo(Math.round(goal)+step) : playSong(loop(song+step));
$('#play-songs').onclick = wheelPlay.onclick = () => pressSong(picked());
skipBack.onclick = () => skipSong(-1);
skipOn.onclick = () => skipSong(1);
function showSongState() {
  const on = songPlaying && front===song;
  changeIcon(wheelPlay,on ? 'pause' : 'play',(on ? 'Pause ' : 'Play ')+songs[front].title);
}
function showSongs(list) {
  songs = list;
  covers = songs.map((item,index)=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',item.title+' — '+item.subtitle);
    button.innerHTML = '<img alt="" loading="lazy"><span><b></b><i></i></span>';
    button.querySelector('img').src = item.poster;
    button.querySelector('b').textContent = item.title;
    button.querySelector('i').textContent = item.subtitle;
    button.onclick = () => pressSong(index);
    return button;
  });
  flow.replaceChildren(...covers);
  $('.mix p').textContent = songs.length+(songs.length===1 ? ' song' : ' songs');
  front = -1;
  drawFlow();
}
showSongs(data.MUSIC_DATA.songs);
// The live list follows the Spotify playlist (content/.github). Without it, the songs in site-data.js stay.
fetch(data.MUSIC_DATA.live).then(r=>r.ok ? r.json() : []).then(list=>{ if (list.length && song<0) showSongs(list); }).catch(()=>{});
// One full turn the first time the row is seen, so people notice it spins.
const firstLook = new IntersectionObserver(([row])=>{
  if (!row.isIntersecting) return;
  firstLook.disconnect();
  if (song>=0) return;
  spot = goal-songs.length;
  spinTo(goal);
},{threshold:.6});

function loadSpotify() {
  return spotifyScript ??= new Promise((resolve,reject)=>{
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.onerror = () => { spotifyScript = null; reject(); };
    document.head.append(script);
  });
}
function markSong(index) {
  song = index;
  songPlaying = false;
  covers.forEach((cover,i)=>{
    if (i===song) cover.setAttribute('aria-current','true');
    else cover.removeAttribute('aria-current');
  });
  if (song>=0) spinTo(Math.round(goal)+shortWay(song-Math.round(goal)));
  showSongState();
}
function closeDeck() {
  songRequest++;
  spotify?.destroy();
  spotify = null;
  markSong(-1);
  $('#deck').hidden = true;
  $('.mix').hidden = false;
}
async function playSong(index) {
  const request = ++songRequest;
  markSong(index);
  $('#deck-error').hidden = true;
  let api;
  try { api = await loadSpotify(); }
  catch { closeDeck(); $('#deck-error').hidden = false; return; }
  if (request !== songRequest) return;
  // A new player per song: Spotify's own loadUri() adds a Back button step every time.
  spotify?.destroy();
  spotify = null;
  const slot = document.createElement('div');
  $('#deck').replaceChildren(slot);
  $('#deck').hidden = false;
  if (document.activeElement === $('#play-songs')) covers[index].focus({preventScroll:true});
  $('.mix').hidden = true;
  api.createController(slot,{uri:'spotify:track:'+songs[index].id,height:80,theme:'dark'},controller=>{
    spotify = controller;
    controller.addListener('playback_update',({data:state})=>{
      if (request !== songRequest) return;
      // Spotify reports the end as position = duration (twice), still marked as playing.
      if (state.duration && state.position >= state.duration) {
        if (index+1 < songs.length) playSong(index+1);
        else closeDeck();
        return;
      }
      // Only when a song starts, so a late update can't stop a video that was just played.
      if (!state.isPaused && !songPlaying) { pendingPlay = false; video.pause(); }
      songPlaying = !state.isPaused;
      showSongState();
    });
    controller.play();
  });
  const frame = $('#deck iframe');
  frame.title = 'Spotify player';
  frame.loading = 'eager'; // Spotify sets lazy, so the next song wouldn't start while scrolled away or in another tab
}
video.addEventListener('play',()=>spotify?.pause());

for(const box of $$('.socials')) {
  for(const item of data.SOCIALS_DATA.filter(i=>!i.hidden)) {
    const link = document.createElement('a');
    link.href = item.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = icon(item.id)+'<span></span>'+icon('external');
    link.querySelector('span').textContent = item.cta || item.platform;
    link.title = item.handle;
    link.setAttribute('aria-label',(item.cta ? item.cta+' on ' : '')+item.platform+' — '+item.handle);
    box.append(link);
  }
}
for(const a of $$('.email')) {
  a.textContent = data.INQUIRE_EMAIL;
  a.href = 'mailto:'+data.INQUIRE_EMAIL;
}
for(const button of $$('.copy')) button.onclick = async () => {
  try {
    await navigator.clipboard.writeText(data.INQUIRE_EMAIL);
    button.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(button.previousElementSibling);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = 'Selected';
  }
  setTimeout(()=>button.textContent='Copy',2000);
};

const form = $('#inquiry form'), statusLine = $('#status');
const send = $('button[type="submit"]');
const checks = {
  name: v => !v && 'Add your name so I know who’s writing.',
  email: v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && 'Enter a complete email address.',
  budget: v => (form.elements.budget.validity.badInput || (v && Number(v)<70)) && 'Budgets start at $70. Leave it blank if you’re not sure yet.',
  message: v => v.length<10 && 'Tell me a bit more about your project (at least 10 characters).'
};
form.oninput = e => {
  if (e.target.hasAttribute('aria-invalid')) {
    e.target.removeAttribute('aria-invalid');
    e.target.removeAttribute('aria-describedby');
    statusLine.textContent='';
  }
};
form.onsubmit = async event => {
  event.preventDefault();
  if (send.disabled) return;
  const values = Object.fromEntries(new FormData(form));
  for(const [key,check] of Object.entries(checks)) {
    const error = check(values[key].trim());
    if (error) {
      statusLine.textContent = error;
      const field = form.elements[key];
      field.setAttribute('aria-invalid','true');
      field.setAttribute('aria-describedby','status');
      field.focus();
      return;
    }
  }
  send.disabled = true;
  send.querySelector('span').textContent='Sending…';
  statusLine.textContent='';
  try {
    const response = await fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({
        ...values, access_key:data.CONTACT_FORM_KEY, from_name:'heyroonie.com',
        subject:'New inquiry from '+values.name+' ('+values.service+')',
        budget:values.budget?'$'+values.budget:'Not given',
        studio:values.studio || 'Not given', deadline:values.deadline || 'Not given',
        botcheck:values.botcheck?true:''
      }),
      signal:AbortSignal.timeout(20000)
    });
    if (!response.ok || !(await response.json()).success) throw new Error();
    form.hidden = true;
    $('#success').hidden = false;
    $('#success p').textContent = 'Thanks, '+values.name+'. I’ll reply to '+values.email+' soon.';
    $('#success').focus();
  } catch {
    statusLine.textContent='Couldn’t send. Try again or use the email below.';
  } finally {
    send.disabled = false;
    send.querySelector('span').textContent='Send message';
  }
};
$('#success button').onclick = () => {
  form.reset();
  form.hidden = false;
  $('#success').hidden = true;
  form.elements.name.focus();
};
// Only interactive targets make sound. Keep the mix clean during playback.
let hoverAudio, splatSound, lastTick = -Infinity, lastSplat = -Infinity;
// Download the bird sound with the page; decoding waits for the AudioContext (first click or key).
const loadSplat = () => fetch('sounds/bird-hover.wav').then(r=>r.arrayBuffer());
let splatBytes = loadSplat();
const splatBuffer = ctx => splatSound ??= splatBytes.then(b=>ctx.decodeAudioData(b.slice(0)));
function audioForHover() {
  if (!window.AudioContext || !video.paused || songPlaying || document.body.classList.contains('arrange')) return;
  try {
    hoverAudio ??= new AudioContext();
    return hoverAudio;
  } catch { return; }
}
function enableHoverAudio() {
  const ctx = audioForHover();
  if (ctx?.state === 'suspended') ctx.resume().catch(()=>{});
  if (ctx) splatBuffer(ctx).catch(()=>{});
}
document.addEventListener('pointerdown',enableHoverAudio);
document.addEventListener('keydown',enableHoverAudio);
function drop(ctx,t,start,end,peak,length) {
  const tone = ctx.createOscillator(), volume = ctx.createGain();
  tone.frequency.setValueAtTime(start,t);
  tone.frequency.exponentialRampToValueAtTime(end,t+length*.8);
  volume.gain.setValueAtTime(0,t);
  volume.gain.linearRampToValueAtTime(peak,t+.004);
  volume.gain.exponentialRampToValueAtTime(.0001,t+length);
  tone.connect(volume).connect(ctx.destination);
  tone.start(t);
  tone.stop(t+length);
}
function hoverTick(event) {
  if (event.pointerType==='touch' || performance.now()-lastTick<65) return;
  const ctx = audioForHover();
  if (ctx?.state !== 'running') return;
  lastTick = performance.now();
  drop(ctx,ctx.currentTime,760,410,.055,.075);
}
// The iPod's click, one per song. It waits for a first press anywhere, so the opening turn is silent.
function wheelTick() {
  if (hoverAudio?.state === 'running' && audioForHover()) snap(hoverAudio,hoverAudio.currentTime,2700,1.3,.012,.13);
}
function birdSplat(event) {
  if (event.pointerType==='touch' || performance.now()-lastSplat<210) return;
  const ctx = audioForHover();
  if (ctx?.state !== 'running') return;
  lastSplat = performance.now();
  splatBuffer(ctx).then(buffer=>{
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = .5;
    source.connect(gain).connect(ctx.destination);
    source.start();
  }).catch(()=>{ splatSound = null; splatBytes = loadSplat(); });
}
for (const link of $$('header nav a')) link.addEventListener('pointerenter',hoverTick);
$('.brand img').addEventListener('pointerenter',birdSplat);

// The two subtitles by the bird lean toward the pointer (their low-gravity drift is CSS: byline-float in style.css).
// Each has its own reach and lag so they read as two layers at different depths, not one locked unit.
const bylines = $$('.byline');
if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
  const depth = [{reach:4.5, rise:1.8, ease:.075}, {reach:3.2, rise:2.4, ease:.045}];
  const lean = bylines.map((_, i) => ({x:0, y:0, tx:0, ty:0, ...depth[i % depth.length]}));
  const clamp = v => Math.max(-1, Math.min(1, v));
  let frame = 0;
  const step = () => {
    let moving = false;
    bylines.forEach((el, i) => {
      const p = lean[i];
      p.x += (p.tx - p.x) * p.ease;
      p.y += (p.ty - p.y) * p.ease;
      moving ||= Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > .01;
      el.style.translate = `${p.x.toFixed(3)}px ${p.y.toFixed(3)}px`;
    });
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  document.addEventListener('pointermove', e => {
    bylines.forEach((el, i) => {
      const r = el.getBoundingClientRect(), p = lean[i];
      // Measure from where the subtitle rests, not where it has leaned to.
      p.tx = clamp((e.clientX - (r.left + r.width / 2 - p.x)) / innerWidth * 2) * p.reach;
      p.ty = clamp((e.clientY - (r.top + r.height / 2 - p.y)) / innerHeight * 2) * p.rise;
    });
    frame ||= requestAnimationFrame(step);
  });
  document.documentElement.addEventListener('pointerleave', () => {
    lean.forEach(p => { p.tx = p.ty = 0; });
    frame ||= requestAnimationFrame(step);
  });
}

// Keep a deep-linked dialog from opening on top of the opening title.
const splash = $('.splash');
function finishIntro() {
  if (!splash.isConnected) return;
  splash.remove();
  document.removeEventListener('keydown', finishIntro);
  firstLook.observe($('.music'));
  route();
}
if (splash.getAnimations?.().length) {
  splash.onanimationend = splash.onanimationcancel = splash.onclick = finishIntro;
  document.addEventListener('keydown', finishIntro);
} else finishIntro();

// Keyboard click, synthesized: a filtered noise snap plus a low thock, then a quieter key-up click.
// Five key voices, picked at random (never the same twice running) and nudged in pitch and level each press.
const KEY_VOICES = [
  {snap:3200, q:1.2, len:.018, thock:180},
  {snap:2400, q:.9,  len:.026, thock:140},
  {snap:4100, q:1.6, len:.012, thock:225},
  {snap:2800, q:1.1, len:.021, thock:160},
  {snap:3600, q:1.4, len:.015, thock:200},
];
let keyNoise, lastVoice = -1;
const jitter = (v, amount) => v * (1 + (Math.random() * 2 - 1) * amount);
function snap(ctx, t, freq, q, len, peak) {
  keyNoise ??= (() => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * .25, ctx.sampleRate), d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buffer;
  })();
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = keyNoise;
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = q;
  gain.gain.setValueAtTime(peak, t);
  gain.gain.exponentialRampToValueAtTime(.0001, t + len);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(t, Math.random() * .2, len + .01);
}
function keyClick() {
  const ctx = audioForHover();
  if (!ctx) return;
  const play = () => {
    let i;
    do i = Math.floor(Math.random() * KEY_VOICES.length); while (i === lastVoice && KEY_VOICES.length > 1);
    lastVoice = i;
    const v = KEY_VOICES[i], t = ctx.currentTime, level = jitter(1, .15);
    snap(ctx, t, jitter(v.snap, .08), v.q, jitter(v.len, .2), .16 * level);
    drop(ctx, t, jitter(v.thock, .1), v.thock * .55, .05 * level, .035);
    snap(ctx, t + jitter(.07, .3), jitter(v.snap * 1.3, .08), v.q, v.len * .6, .05 * level);
  };
  if (ctx.state === 'running') play();
  else ctx.resume().then(play, () => {});   // the first key press is also what unlocks audio
}

// Joke search: any key types the next letter of PHRASE; one key past the end clears it.
const PHRASE = 'I<3Roonie', search = $('#q');
let typed = 0;
search.addEventListener('input', () => {
  const length = search.value.length;
  typed = length > typed ? (typed >= PHRASE.length ? 0 : typed + 1) : Math.min(length, PHRASE.length);
  search.value = PHRASE.slice(0, typed);
  keyClick();
});

