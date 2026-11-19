/**
 * Birthday Universe · Version 7
 * A static, dependency-free website designed for GitHub Pages.
 * Unlock: 21 March 2027, 00:00 India Standard Time.
 * Preview for the creator before that date: append ?preview=1 to the URL.
 * WARNING: this is a visual countdown, not a secure access-control system.
 */
(() => {
  'use strict';
  const UNLOCK_AT = new Date('2027-03-21T00:00:00+05:30').getTime();
  const PREVIEW = new URLSearchParams(location.search).get('preview') === '1';
  const SCREENS = ['gate','welcome','universe','constellation','arcade','letter','garden','finale'];
  const CORE_WORLDS = ['constellation','arcade','letter','garden'];
  const CONTENT = window.BIRTHDAY_CONTENT;
  const VISITED_KEY = 'little-universe-visited-v4';
  function readVisited(){try{return JSON.parse(localStorage.getItem(VISITED_KEY) || '[]')}catch{return []}}
  const visitedWorlds = new Set(readVisited().filter(id=>CORE_WORLDS.includes(id)));
  function saveVisited(){try{localStorage.setItem(VISITED_KEY,JSON.stringify([...visitedWorlds]))}catch{}}
  const $ = (id) => document.getElementById(id);
  let currentScreen = 'gate';
  let toastTimeout = null;
  // Original studio-free audio files, synthesized from our own melodies.
  // No Minecraft soundtrack or other copyrighted game audio is embedded.
  const tracks={
    gate:{file:'countdown',title:'waiting for starlight'},
    welcome:{file:'welcome',title:'a new little morning'},
    universe:{file:'welcome',title:'a new little morning'},
    constellation:{file:'constellation',title:'paper constellations'},
    arcade:{file:'arcade',title:'tiny pixel parade'},
    letter:{file:'letter',title:'the words we keep'},
    garden:{file:'garden',title:'lanterns in the garden'},
    finale:{file:'welcome',title:'a new little morning'}
  };
  let musicOn=false,activeAudio=null,audioFade=null,audioEpoch=0;


  function showToast(message){
    const node=$('toast');
    node.textContent=message; node.hidden=false;
    clearTimeout(toastTimeout);
    toastTimeout=setTimeout(()=>node.hidden=true,3200);
  }
  const isUnlocked = () => PREVIEW || Date.now() >= UNLOCK_AT;
  function setScreen(id){
    if (!SCREENS.includes(id)) return;
    if (!isUnlocked() && id!=='gate') return;
    if (id==='finale' && visitedWorlds.size<4) return;
    if(currentScreen==='arcade' && id!=='arcade') stopCatch(true);
    SCREENS.forEach(name=>{
      const node=$(name), selected=name===id;
      node.hidden=!selected;
      node.classList.toggle('active',selected);
    });
    currentScreen=id;
    window.scrollTo({top:0,behavior:'instant'});
    document.title=(id==='gate'?'For Laiba · Something magical is coming':id==='welcome'?'Happy Birthday, Laiba':({universe:'Your Little Universe',constellation:'Our Constellation',arcade:'The Little Arcade',letter:'Letters To You',garden:'The Wish Garden',finale:'The Last Star'}[id]))+' ✦';
    if(musicOn) playSceneMusic();
    updateTrackLabel();
    if(id==='arcade' && !$('matchBoard').children.length) resetMatch();
    if(CORE_WORLDS.includes(id)){visitedWorlds.add(id);saveVisited();renderProgress()}
  }
  function home(){setScreen(isUnlocked()?'universe':'gate')}
  function renderProgress(){
    const n=visitedWorlds.size;
    $('visitedCount').textContent=`${n} / 4 discovered`;
    $('journeyMeter').setAttribute('aria-valuenow',String(n));
    $('journeyMeterFill').style.width=`${n*25}%`;
    const ready=n===4;
    const portal=$('finalePortal');portal.disabled=!ready;portal.classList.toggle('unlocked',ready);
    $('finaleHint').textContent=ready?'The secret is ready. There is one more sky to see.':`Explore ${4-n} more world${4-n===1?'':'s'} to unlock this final surprise.`;
    document.querySelectorAll('.world-card[data-go]').forEach(el=>{
      const discovered=visitedWorlds.has(el.dataset.go);
      el.classList.toggle('discovered',discovered);
      const number=el.querySelector('.card-number');
      if(number)number.setAttribute('aria-label',discovered?'Discovered':'Not yet discovered');
    });
  }
  $('finalePortal').addEventListener('click',()=>setScreen('finale'));
  renderProgress();
  $('brandHome').addEventListener('click',home);
  document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>setScreen(btn.dataset.go)));
  if(PREVIEW) $('previewFlag').hidden=false;

  // A tiny nickname Easter egg: tapping the ornament three times reveals it.
  let secretTaps=0;
  $('tinySecret').addEventListener('click',()=>{
    secretTaps++;
    if(secretTaps>=3){
      showToast('Found you, LibiChibi ✧');
      secretTaps=0;
    }else{
      showToast(secretTaps===1?'A little secret is hiding here ✧':'Just one more sparkle ✦');
    }
  });

  // Gate: the countdown is based on an absolute timestamp, not a visitor's timezone.
  function paintCountdown(){
    const delta=Math.max(0,UNLOCK_AT-Date.now());
    const seconds=Math.floor(delta/1000);
    const days=Math.floor(seconds/86400);
    const hours=Math.floor(seconds%86400/3600);
    const minutes=Math.floor(seconds%3600/60);
    const secs=seconds%60;
    $('days').textContent=String(days).padStart(3,'0');
    $('hours').textContent=String(hours).padStart(2,'0');
    $('minutes').textContent=String(minutes).padStart(2,'0');
    $('seconds').textContent=String(secs).padStart(2,'0');
    if(!PREVIEW && delta===0 && currentScreen==='gate') setScreen('welcome');
  }
  paintCountdown();
  setScreen(isUnlocked()?'welcome':'gate');
  const countdownInterval=setInterval(paintCountdown,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintCountdown()});

  // Low-impact star canvas, behind every scene.
  function startStarfield(){
    const canvas=$('starfield'); const ctx=canvas.getContext('2d');
    if(!ctx) return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width=0,height=0,stars=[];
    function resize(){
      width=innerWidth;height=innerHeight;
      const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      canvas.style.width=width+'px';canvas.style.height=height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count=Math.min(165,Math.max(45,Math.floor((width*height)/10500)));
      stars=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.25+Math.random()*1.3,a:.13+Math.random()*.55,p:Math.random()*Math.PI*2,s:.002+Math.random()*.006}));
    }
    function frame(time){
      if(!document.hidden){
        ctx.clearRect(0,0,width,height);
        for(const star of stars){
          const alpha=reduced?star.a:Math.max(.06,star.a+Math.sin(time*star.s+star.p)*.15);
          ctx.fillStyle=`rgba(236,228,208,${alpha})`;
          ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);ctx.fill();
        }
      }
      if(!reduced)requestAnimationFrame(frame);
    }
    resize();addEventListener('resize',resize,{passive:true});
    if(reduced) frame(0); else requestAnimationFrame(frame);
  }
  startStarfield();

  // Placeholder content is deliberately labeled. Real stories and photos come later.
  const memories=CONTENT.memories;
  let selectedMemory=0;
  function renderMemory(i){
    selectedMemory=(i+memories.length)%memories.length;
    const memory=memories[selectedMemory];
    $('memoryNumber').textContent=`STAR ${String(selectedMemory+1).padStart(2,'0')} / 06`;
    $('memoryTitle').textContent=memory.title;
    $('memoryBody').textContent=memory.body;
    $('memoryDate').textContent=memory.date||'';
    $('memoryDate').hidden=!memory.date;
    const isTextMemory=memory.format==='text';
    $('oldMessage').hidden=!isTextMemory;
    renderVignette(memory);
    $('messageReveal').hidden=true;
    $('messageOpen').setAttribute('aria-expanded','false');
    $('messageOpen').innerHTML='Tap to remember <span aria-hidden="true">✧</span>';
    const hasPhoto=typeof memory.photo==='string' && memory.photo.trim().length>0;
    $('memoryPhotoBlock').hidden=!hasPhoto;
    if(hasPhoto){
      $('memoryPhoto').src=memory.photo;
      $('memoryPhoto').alt=memory.alt||`A memory with Laiba: ${memory.title}`;
      $('memoryPhotoCaption').textContent=memory.caption||'';
      $('memoryPhotoCaption').hidden=!memory.caption;
    }else{
      $('memoryPhoto').removeAttribute('src');
    }
    const isLabdi=selectedMemory===0;
    $('labdiEasterEgg').hidden=!isLabdi;
    $('memoryPlaceholderTag').textContent=isLabdi?'THE LABDI DAYS · A LITTLE ORIGIN STORY':
      memory.format==='future'?'A WISH FOR WHAT COMES NEXT':
      memory.format==='personality'?'ALL THE LITTLE THINGS THAT MAKE YOU YOU':
      memory.real?'A REAL MOMENT FROM OUR STORY':'PERSONALIZE LATER · PHOTO OR MESSAGE';
    $('labdiNote').hidden=true;
    $('labdiReveal').setAttribute('aria-expanded','false');
    $('memoryPosition').textContent=`${String(selectedMemory+1).padStart(2,'0')} — 06`;
    document.querySelectorAll('.memory-star').forEach((node,index)=>{
      node.classList.toggle('active',selectedMemory===index);
      node.setAttribute('aria-pressed',String(selectedMemory===index));
    });
  }
  // Each of the four new stars gets a small interactive vignette.
  // All illustrations are decorative; we don't recreate private photos or screenshots.
  const vignettes = {
    walk: {
      art: '<span class="walk-sun">☼</span><span class="walk-path"></span><span class="walk-bag bag-one">▣</span><span class="walk-bag bag-two">▣</span><span class="walk-treat">♧</span>',
      caption: 'An ordinary school day. One unforgettable walk.',
      action: 'Remember the little things ✧',
      reveal: 'School uniforms, ice cream, holding hands — and a birthday that became a favorite memory.',
      theme: 'walk-vignette'
    },
    study: {
      art: '<span class="study-moon">☾</span><span class="study-stars">✧ &nbsp; ✦ &nbsp; ✧</span><span class="study-laptop">▣<small>STUDY CALL</small></span><span class="study-book">▱</span>',
      caption: 'A little midnight light, a long call, and pages to study.',
      action: 'Turn on the night light ✧',
      reveal: 'Even when we were busy studying, being on that call made those late hours special.',
      theme: 'study-vignette'
    },
    personality: {
      art: '<span class="chibi-symbol">✿</span><span class="chibi-sparkles">✦ &nbsp; ♡ &nbsp; ✧</span><span class="chibi-label">libichibi</span>',
      caption: 'Clumsy. Stubborn. Sweet. Unmistakably Laiba.',
      action: 'A tiny LibiChibi surprise ✧',
      reveal: 'One little person, a thousand adorable little quirks. That is the LibiChibi effect.',
      theme: 'personality-vignette'
    },
    future: {
      art: '<span class="campus-moon">✧</span><span class="campus-building">▥</span><span class="future-star star-you">✦<small>YOU</small></span><span class="future-star star-laiba">✦<small>LAIBA</small></span><span class="future-link">················</span>',
      caption: 'Two little stars, one hope for the next chapter.',
      action: 'Bring our stars together ✧',
      reveal: 'Here’s to the chance that our next chapter begins on the same campus.',
      theme: 'future-vignette'
    }
  };
  function renderVignette(memory){
    const container=$('memoryVignette');
    const data=vignettes[memory.format];
    container.hidden=!data;
    container.className='memory-vignette'+(data?' '+data.theme:'');
    container.classList.remove('revealed');
    $('vignetteReveal').hidden=true;
    $('vignetteAction').setAttribute('aria-expanded','false');
    if(!data)return;
    $('vignetteArt').innerHTML=data.art; // constant artwork strings defined in this script
    $('vignetteCaption').textContent=data.caption;
    $('vignetteAction').textContent=data.action;
    $('vignetteReveal').textContent=data.reveal;
  }
  $('vignetteAction').addEventListener('click',()=>{
    const container=$('memoryVignette');
    const show=$('vignetteReveal').hidden;
    $('vignetteReveal').hidden=!show;
    $('vignetteAction').setAttribute('aria-expanded',String(show));
    container.classList.toggle('revealed',show);
  });
  document.querySelectorAll('.memory-star').forEach((button,index)=>{
    button.setAttribute('aria-label',`Memory ${index+1}: ${memories[index].title}`);
  });
  $('messageOpen').addEventListener('click',()=>{
    const note=$('messageReveal');
    note.hidden=!note.hidden;
    const opened=!note.hidden;
    $('messageOpen').setAttribute('aria-expanded',String(opened));
    $('messageOpen').innerHTML=opened?'Close the memory <span aria-hidden="true">✧</span>':'Tap to remember <span aria-hidden="true">✧</span>';
  });
  $('labdiReveal').addEventListener('click',()=>{
    const note=$('labdiNote');
    note.hidden=!note.hidden;
    $('labdiReveal').setAttribute('aria-expanded',String(!note.hidden));
  });
  document.querySelectorAll('.memory-star').forEach(btn=>btn.addEventListener('click',()=>renderMemory(Number(btn.dataset.memory))));
  $('memoryPrevious').addEventListener('click',()=>renderMemory(selectedMemory-1));
  $('memoryNext').addEventListener('click',()=>renderMemory(selectedMemory+1));

  // Game 1: Heart Catcher. Touch/mouse-friendly, with a real timer and score.
  let catchClock=null,heartSpawner=null,catchTime=20,catchScore=0,catchActive=false;
  function removeHearts(){document.querySelectorAll('.falling-heart').forEach(el=>el.remove())}
  function stopCatch(leaving=false){
    catchActive=false;
    if(catchClock!==null)clearInterval(catchClock);
    if(heartSpawner!==null)clearInterval(heartSpawner);
    catchClock=null;heartSpawner=null;removeHearts();
    if(leaving){
      $('catchIntro').hidden=false;
      $('catchIntro').querySelector('p').textContent='Ready for a little heart rush?';
      $('startCatch').textContent='Start game ↗';
      $('heartTime').textContent='20s';$('heartScore').textContent='0';
      $('catchStatus').textContent='Tap the hearts before they disappear.';
    }else{
      $('catchIntro').hidden=false;
      $('catchIntro').querySelector('p').textContent=catchScore>=20?'A whole sky full of hearts! ♡':`${catchScore} hearts caught. Beautifully done ♡`;
      $('startCatch').textContent='Play again ↗';
      $('catchStatus').textContent=`Finished! You caught ${catchScore} heart${catchScore===1?'':'s'}.`;
    }
  }
  function spawnHeart(){
    if(!catchActive)return;
    const field=$('catchField');
    const btn=document.createElement('button');
    btn.type='button';btn.className='falling-heart';btn.textContent=Math.random()<.2?'♥':'♡';
    btn.setAttribute('aria-label','Catch this heart');
    btn.style.left=`${5+Math.random()*82}%`;
    btn.style.top='0px';
    field.appendChild(btn);
    const duration=1700+Math.random()*900;
    const animation=btn.animate([{transform:'translateY(-60px)'},{transform:`translateY(${field.clientHeight+30}px)`}],{duration,easing:'linear',fill:'forwards'});
    animation.onfinish=()=>btn.remove();
    btn.addEventListener('click',()=>{
      if(!catchActive)return;
      catchScore++;$('heartScore').textContent=String(catchScore);
      animation.cancel();btn.remove();
    },{once:true});
  }
  function startCatch(){
    stopCatch(true);
    catchTime=20;catchScore=0;catchActive=true;
    $('catchIntro').hidden=true;
    $('heartScore').textContent='0';$('heartTime').textContent='20s';
    $('catchStatus').textContent='Catch them! ♡';
    spawnHeart();
    heartSpawner=setInterval(spawnHeart,580);
    catchClock=setInterval(()=>{
      catchTime--; $('heartTime').textContent=`${Math.max(catchTime,0)}s`;
      if(catchTime<=0)stopCatch(false);
    },1000);
  }
  $('startCatch').addEventListener('click',startCatch);

  // Game 2: six-pair memory game, with shuffle and guarded asynchronous turns.
  const symbols=['☾','✿','♡','✦','☕','❀'];
  let deck=[],openCards=[],matched=0,moves=0,turnLocked=false,matchEpoch=0,flipBackTimer=null;
  function shuffle(arr){
    for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
    return arr;
  }
  function resetMatch(){
    matchEpoch++;clearTimeout(flipBackTimer);
    deck=shuffle(symbols.flatMap((symbol,index)=>[{symbol,id:`${index}a`,matched:false,open:false},{symbol,id:`${index}b`,matched:false,open:false}]));
    openCards=[];matched=0;moves=0;turnLocked=false;
    $('pairScore').textContent='0 / 6';$('moveScore').textContent='0';
    $('matchStatus').textContent='Turn over any two cards to begin.';
    const board=$('matchBoard');board.replaceChildren();
    deck.forEach((card,index)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='match-card';btn.textContent='✧';
      btn.setAttribute('aria-label',`Hidden card ${index+1}`);
      btn.addEventListener('click',()=>turnCard(index));
      board.appendChild(btn);
    });
  }
  function paintCard(index){
    const card=deck[index],btn=$('matchBoard').children[index];
    btn.textContent=card.open||card.matched?card.symbol:'✧';
    btn.classList.toggle('flipped',card.open&&!card.matched);
    btn.classList.toggle('matched',card.matched);
    btn.disabled=card.matched;
    btn.setAttribute('aria-label',card.open||card.matched?`Card showing ${card.symbol}`:`Hidden card ${index+1}`);
  }
  function turnCard(index){
    if(turnLocked)return;
    const card=deck[index];if(!card || card.matched||card.open)return;
    card.open=true;openCards.push(index);paintCard(index);
    if(openCards.length===2){
      moves++;$('moveScore').textContent=String(moves);
      const [a,b]=openCards;
      if(deck[a].symbol===deck[b].symbol){
        deck[a].matched=deck[b].matched=true;
        matched++;$('pairScore').textContent=`${matched} / 6`;
        paintCard(a);paintCard(b);openCards=[];
        $('matchStatus').textContent=matched===6?`All six pairs found in ${moves} moves! ✨`:'A perfect match!';
        if(matched===6)showToast('Every little thing found its match ✦');
      }else{
        turnLocked=true;$('matchStatus').textContent='Try another pair…';
        const epoch=matchEpoch;
        flipBackTimer=setTimeout(()=>{
          if(epoch!==matchEpoch)return;
          deck[a].open=deck[b].open=false;paintCard(a);paintCard(b);
          openCards=[];turnLocked=false;
        },760);
      }
    }
  }
  $('resetMatch').addEventListener('click',resetMatch);

  // Letter envelope: easy to personalize in content.js.
  $('letterRead').querySelector('h2').textContent=CONTENT.letter.greeting;
  const letterParagraphs=$('letterRead').querySelectorAll('p');
  letterParagraphs.forEach(p=>p.remove());
  const signoff=$('letterRead').querySelector('.letter-signoff');
  CONTENT.letter.paragraphs.forEach(line=>{
    const p=document.createElement('p');p.textContent=line;
    signoff.before(p);
  });
  signoff.textContent=CONTENT.letter.signoff;
  let letterOpen=false;
  $('letterToggle').addEventListener('click',()=>{
    letterOpen=!letterOpen;
    $('letterRead').hidden=!letterOpen;
    $('sealedLetter').hidden=letterOpen;
    $('letterToggle').textContent=letterOpen?'Close the letter ↶':'Open your letter ↗';
    $('letterToggle').closest('.letter-stage').classList.toggle('open',letterOpen);
  });

  // Garden: grow little flowers and cycle through original wishes.
  const wishes=CONTENT.wishes;
  let planted=0;
  function plantAt(x,y){
    const stage=$('gardenStage');
    x=Math.min(94,Math.max(6,x));y=Math.min(91,Math.max(39,y));
    const flower=document.createElement('div');
    flower.className=`planted-flower variant-${planted%4}`;
    flower.style.left=x+'%';flower.style.top=y+'%';
    const stem=document.createElement('span');stem.className='stem';
    const petal=document.createElement('span');petal.className='petal';petal.textContent=['✿','❀','✳','✾'][planted%4];
    flower.append(stem,petal);stage.appendChild(flower);
    $('gardenMessage').textContent=wishes[planted%wishes.length];
    planted++;$('gardenCounter').textContent=`${planted} wish${planted===1?'':'es'} planted`;
    if(planted>32){const old=stage.querySelector('.planted-flower');if(old)old.remove()}
  }
  $('plantWish').addEventListener('click',()=>plantAt(9+Math.random()*82,58+Math.random()*31));
  $('gardenStage').addEventListener('click',(event)=>{
    if(event.target.closest('button'))return;
    const rect=$('gardenStage').getBoundingClientRect();
    plantAt((event.clientX-rect.left)/rect.width*100,(event.clientY-rect.top)/rect.height*100);
  });
  $('clearGarden').addEventListener('click',()=>{
    $('gardenStage').querySelectorAll('.planted-flower').forEach(el=>el.remove());
    planted=0;$('gardenCounter').textContent='0 wishes planted';
    $('gardenMessage').textContent='A little garden of good things to come.';
  });

  // A celebratory finale earned by visiting the four worlds. No photo/story
  // placeholders are invented for the actual surprise.
  let finaleTimer=null,finaleRun=0;
  const points=Array.from({length:18},(_,i)=>{
    const angle=i*2.399963229728653;
    const r=Math.sqrt((i+0.75)/19)*41;
    return {x:50+Math.cos(angle)*r,y:49+Math.sin(angle)*r};
  });
  function lightStar(i){
    const el=document.createElement('span');el.className='birthday-light';
    el.textContent=i%3===0?'✦':'✧';
    el.style.left=`${points[i].x}%`;el.style.top=`${points[i].y}%`;
    el.style.fontSize=`${i%4===0?30:i%3===0?23:18}px`;
    $('birthdayStars').appendChild(el);
  }
  function finishFinale(){
    $('lightStars').disabled=false;
    $('lightStars').querySelector('span').textContent='Watch the stars again';
    $('finaleMessage').textContent=CONTENT.finaleMessage;
    $('finaleMessage').hidden=false;
    $('finaleInstruction').textContent='Eighteen little lights, one very special person.';
    $('finaleStage').classList.add('lit');
  }
  $('lightStars').addEventListener('click',()=>{
    clearTimeout(finaleTimer);const run=++finaleRun;
    $('birthdayStars').replaceChildren();
    $('finaleMessage').hidden=true;
    $('finaleStage').classList.remove('lit');
    $('finaleInstruction').textContent='One star for every year…';
    $('lightStars').disabled=true;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){for(let i=0;i<18;i++)lightStar(i);finishFinale();return;}
    let i=0;
    function next(){
      if(run!==finaleRun)return;
      lightStar(i++);
      if(i<18)finaleTimer=setTimeout(next,105);
      else finaleTimer=setTimeout(finishFinale,420);
    }
    next();
  });

  // Cozy, original instrumental soundtrack. The actual MP3 files are generated
  // from scratch by tools/generate_music.py. Play requires an explicit user click.
  function updateTrackLabel(){
    const track=tracks[currentScreen];
    $('trackName').textContent=musicOn?`now playing · ${track.title}`:track.title;
    $('nowPlaying').classList.toggle('playing',musicOn);
    $('audioToggle').title=musicOn?`Pause ${track.title}`:`Play ${track.title}`;
  }
  function updateAudioButton(){
    $('audioToggle').classList.toggle('is-on',musicOn);
    $('audioToggle').setAttribute('aria-pressed',String(musicOn));
    $('audioToggle').setAttribute('aria-label',musicOn?'Turn music off':'Turn music on');
    $('audioToggle').querySelector('.audio-label').textContent=musicOn?'sound on':'sound off';
    updateTrackLabel();
  }
  function fadeVolume(audio, from, to, duration, onComplete){
    clearInterval(audioFade);
    const start=performance.now();
    audio.volume=from;
    audioFade=setInterval(()=>{
      const progress=Math.min(1,(performance.now()-start)/duration);
      audio.volume=Math.max(0,Math.min(1,from+(to-from)*progress));
      if(progress>=1){
        clearInterval(audioFade);audioFade=null;
        if(onComplete)onComplete();
      }
    },30);
  }
  function playSceneMusic(){
    if(!musicOn)return;
    const track=tracks[currentScreen];
    if(activeAudio?.dataset.track===track.file){
      if(activeAudio.paused)activeAudio.play().catch(()=>showToast('Tap sound to resume the music.'));
      updateTrackLabel();
      return;
    }
    const previous=activeAudio;
    const previousVolume=previous?.volume??0;
    // Calling play() immediately inside the click handler is important on iOS.
    const next=new Audio(`assets/audio/${track.file}.mp3`);
    next.dataset.track=track.file;
    next.loop=true;next.volume=0;next.preload='auto';
    activeAudio=next;
    const thisEpoch=++audioEpoch;
    // Keep the previous sound until the next can start; avoid a silent gap.
    next.play().then(()=>{
      if(thisEpoch!==audioEpoch){next.pause();return;}
      if(previous){previous.pause();previous.currentTime=0;}
      fadeVolume(next,0,.62,800);
    }).catch(()=>{
      if(thisEpoch!==audioEpoch)return;
      next.pause();activeAudio=previous;
      if(previous){previous.volume=previousVolume;previous.play().catch(()=>{});}
      musicOn=false;
      updateAudioButton();
      showToast('Music needs a tap to play on this browser.');
    });
  }
  $('audioToggle').addEventListener('click',()=>{
    musicOn=!musicOn;
    if(musicOn)playSceneMusic();
    else{
      audioEpoch++;
      if(activeAudio){
        const old=activeAudio;activeAudio=null;
        fadeVolume(old,old.volume,0,350,()=>{old.pause();old.currentTime=0;});
      }
    }
    updateAudioButton();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&activeAudio&&!activeAudio.paused)activeAudio.pause();
    else if(!document.hidden&&musicOn&&activeAudio){
      activeAudio.play().catch(()=>showToast('Tap sound to resume the music.'));
    }
  });
  updateAudioButton();
})();
