const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const labels = all('.labels button');
const actors = all('.actor');
const topics = all('.topics button');
const languages = all('nav button');
const voice = new Audio();
voice.volume=.8;
voice.preload="auto";
const motion = matchMedia('(prefers-reduced-motion:reduce)');

const copy = {
  en: {
    nav:['The guests','The debate'], subscribe:'Subscribe on YouTube',
    title:'Empty<br>Chair', tagline:'The people are generated.<br>The questions are real.',
    heading:'Different guests every episode.',
    intro:'They can come from anywhere. Whoever sits down has to think it through and defend it.',
    categories:['Real life','Novels','History','Fantasy'],
    descriptions:['Based on real people and the way they think.','Characters who step off the page and defend what they believe.','Figures from the past, reasoning about a world they never saw.','Beings who never existed, held to the same standard of argument.'],
    debate:'One big question,<br>from both sides.',
    questions:["What is AI missing that humans possess?","What might AI discover that humans can't easily uncover?"],
    roles:['Scientist','Engineer','Biologist','Creative','Artist'], sources:['from history','from real life','from a novel','from real life','from fantasy'],
    lines:[
      ['A sensor gives you a reading. Nothing happens to you when it drops.',
       "That's a gap in the data. Add sensors and it closes.",
       'A body. Everything I know about hunger, I know from people who were hungry.',
       "So give us every fact there is, and we'd still have nothing to lose.",
       'People know what matters because they can lose it.'],
      ['You could test that. Play the call back and see who answers.',
       'If it were just the tide, every whale would change its call at once.',
       'An AI picked out a call that only comes before a calf dives.',
       'Or the sound of the tide. How would we know?',
       'Imagine hearing a hundred years of whale song in a single afternoon.']
    ],
    close:"Sit down.<br>They've started.", buttons:['Pause','Play','Turn sound on','Mute','Speakers'], error:'Audio unavailable. Select the speaker icon to retry.'
  },
  'zh-CN':{
    nav:['本期嘉宾','圆桌辩论'], subscribe:'在 YouTube 上订阅',
    title:'空椅子', tagline:'人物是生成的。<br>问题是真实的。',
    heading:'每一期，都是新面孔。',intro:'嘉宾可以来自任何地方。谁坐上这把椅子，谁就得想清楚自己的立场，并为它辩护。',
    categories:['现实','小说','历史','幻想'],
    descriptions:['以真实人物为原型，延续他们思考问题的方式。','书中人物走出故事，为自己的信念辩护。','历史人物如何理解一个他们从未见过的世界？','从未存在过的生灵，也要拿出站得住脚的论据。'],
    debate:'一个大问题，<br>从两面看。',questions:['人类拥有而 AI 缺少的是什么？','AI 可能发现哪些人类不易察觉的事？'],
    roles:['科学家','工程师','生物学家','创意人','艺术家'],sources:['来自历史','来自现实','来自小说','来自现实','来自幻想'],
    lines:[
      ['传感器能给你一个读数。读数下降时，你自己却毫发无损。','那是数据的缺口。加上传感器就补上了。','身体。我对饥饿的一切了解，都来自真正挨过饿的人。','所以，就算把所有事实都告诉我们，我们还是没有什么可以失去。','人知道什么重要，因为人会失去它。'],
      ['这可以验证。把叫声放给它们听，看看谁会回应。','如果只是潮汐，所有鲸鱼都会同时改变叫声。','AI 听出了一种叫声，只出现在幼鲸下潜之前。','也可能只是潮水的声音。我们怎么知道？','想象一下，在一个下午听完一百年的鲸歌。']
    ],
    close:'请坐。<br>他们已经开始了。', buttons:['暂停','播放','打开声音','静音','发言人'],error:'音频无法播放。请点击声音图标重试。'
  }
};

let lang='en', topic=0, active=4, audible=false, paused=motion.matches, visible=true;
let elapsed=0, duration=5000, serial=0, track="";
let lastTime=performance.now(), time=0;
const running=()=>(visible || audible) && !paused && !document.hidden;
const line=()=>copy[lang].lines[topic][active];

function controls(){
  const b=copy[lang].buttons;
  $('#toggle').classList.toggle('paused',paused);
  $('#sound').setAttribute('aria-pressed',String(audible));
  for(const [selector,title] of [['#toggle',b[+paused]],['#sound',b[2+Number(audible)]]]){
    $(selector).title=title;
    $(selector).setAttribute('aria-label',title);
  }
  $('.labels').setAttribute('aria-label',b[4]);
}
function startAudio(){
  if(!audible || !running())return;
  const token=++serial;
  voice.play().catch(()=>{
    if(token!==serial)return;
    audible=false;
    controls();
    $('.caption small').textContent=copy[lang].error;
  });
}
function select(i){
  serial++;
  voice.pause();
  active=i;
  elapsed=0;
  const c=copy[lang], id=lang+'-'+topic+'-'+i;
  track=tracks[id];
  duration=track.length*40+680;
  voice.src='assets/voices/'+id+'.mp3';
  labels.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  $('.caption b').textContent=c.roles[i];
  $('.caption span').textContent=c.sources[i];
  $('blockquote').textContent=line();
  startAudio();
}
function render(){
  const c=copy[lang];
  document.documentElement.lang=lang;
  languages.forEach(b=>b.setAttribute('aria-pressed',String(b.lang===lang)));
  all('nav a').forEach((a,i)=>a.textContent=c.nav[i]);
  $('#title').innerHTML=c.title;
  $('#tagline').innerHTML=c.tagline;
  all('.youtube span').forEach(s=>s.textContent=c.subscribe);
  labels.forEach((b,i)=>b.textContent=c.roles[i]);
  $('#guests-title').textContent=c.heading;
  $('#guests-text').textContent=c.intro;
  all('article').forEach((a,i)=>{
    a.querySelector('h3').textContent=c.categories[i];
    a.querySelector('p').textContent=c.descriptions[i];
  });
  $('#debate-title').innerHTML=c.debate;
  topics.forEach((b,i)=>{
    b.textContent=c.questions[i];
    b.setAttribute('aria-pressed',String(i===topic));
  });
  $('#lines').replaceChildren(...[2,1,0,4,3].map(i=>{
    const row=document.createElement('div');
    const role=document.createElement('dt'), statement=document.createElement('dd');
    role.textContent=c.roles[i];
    statement.textContent=c.lines[topic][i];
    row.append(role,statement);
    return row;
  }));
  $('#subscribe h2').innerHTML=c.close;
  $('.caption small').textContent='';
  controls();
  select(active);
}
languages.forEach(b=>b.onclick=()=>{if(lang!==b.lang){lang=b.lang;render()}});
topics.forEach((b,i)=>b.onclick=()=>{topic=i;active=4;render()});
labels.forEach((b,i)=>b.onclick=()=>{
  paused=false;
  $('.caption small').textContent='';
  controls();
  select(i);
});
$('#sound').onclick=()=>{
  audible=!audible;
  $('.caption small').textContent='';
  if(audible){paused=false;select(active)}
  else {serial++;voice.pause()}
  controls();
};
$('#toggle').onclick=()=>{
  paused=!paused;
  if(paused){serial++;voice.pause()}
  else if(audible && !voice.ended)startAudio();
  controls();
};
function visibility(){
  if(!running()){serial++;voice.pause()}
  else if(audible && voice.paused && !voice.ended)startAudio();
  lastTime=performance.now();
}
document.addEventListener('visibilitychange',visibility);
new IntersectionObserver(([entry])=>{
  if(visible!==entry.isIntersecting){visible=entry.isIntersecting;visibility()}
}).observe($('#top'));

// Rotate the figures around their feet, neck, jaw, elbow and wrist joints.
const joints=actors.map(actor=>['body','head','jaw','arm','hand'].map(s=>actor.querySelector('.'+s)));
const energy=[0,0,0,0,0];
const sin=Math.sin;
function pose(dt){
  joints.forEach(([body,head,jaw,arm,hand],i)=>{
    const talking=i===active && elapsed<duration-680;
    energy[i]+=(Number(talking)-energy[i])*(1-Math.exp(-dt/230));
    const a=energy[i], side=i<2?1:-1, t=time/1000, phase=t+i*1.74;
    const beat=sin(phase*3.8)+.38*sin(t*7.7+.2*i);
    const gesture=sin(phase*2.3)+.42*sin(t*4.5);
    const syllable=parseInt(track[Math.floor(elapsed/40)] || "0",16)/15;
    body.style.transform='rotate('+(sin(phase*1.17)*.65+a*(side*1.35+.72*gesture))+'deg)';
    head.style.transform='rotate('+(2.1*sin(phase*1.51)+a*(4.6*beat-2*side))+'deg)';
    jaw.style.transform='translateY('+(a*syllable*6)+'px) rotate('+(side*a*syllable*11)+'deg)';
    if(arm)arm.style.transform='rotate('+(sin(phase*1.8)*1.6+a*(i===1?(-31+15*gesture):i===4?7*gesture:side*(12*gesture-5)))+'deg)';
    if(hand)hand.style.transform='rotate('+(sin(t*2+i)*2+a*14*beat)+'deg)';
  });
}
function tick(now){
  const dt=Math.min(now-lastTime,150);
  if(dt>=30){
    lastTime=now;
    if(running()){
      if(audible && !voice.ended)elapsed=voice.currentTime*1000;
      else elapsed+=dt;
      time+=dt;
      if(elapsed>=duration)select((active+4)%5);
      if(!motion.matches)pose(dt);
    }
  }
  requestAnimationFrame(tick);
}

// Seeded paper grain at several scales keeps the projection surface stationary.
function paper(){
  const n=880, canvas=document.createElement('canvas');
  canvas.width=canvas.height=n;
  const g=canvas.getContext('2d'), pixels=g.createImageData(n,n);
  let seed=911;
  function random(){seed=Math.imul(seed,1664525)+1013904223|0;return seed/4294967296}
  const layers=[1,2,5,11,44,88].map(size=>{
    const w=n/size, cells=Float32Array.from({length:w*w},random);
    return (x,y)=>{
      let a=x/size,b=y/size,u=Math.floor(a),v=Math.floor(b),f=a-u,h=b-v;
      const l=(i,j)=>cells[(i%w)+(j%w)*w];
      return (1-h)*((1-f)*l(u,v)+f*l(u+1,v))+h*((1-f)*l(u,v+1)+f*l(u+1,v+1));
    };
  });
  const levels=[50,55,32,18,17,13];
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
    let value=127;
    for(let i=0;i<layers.length;i++)value+=levels[i]*layers[i](x,y);
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=value;
    pixels.data[k+3]=255;
  }
  g.putImageData(pixels,0,0);
  $('.paper').style.backgroundImage='url('+canvas.toDataURL()+')';
}
render();
paper();
requestAnimationFrame(tick);
