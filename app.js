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
  function readVisited(){
    try{
      const saved=JSON.parse(localStorage.getItem(VISITED_KEY));
      return Array.isArray(saved)?saved:[];
    }catch{return []}
  }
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
  let musicOn=false,activeAudio=null,pendingAudio=null,outgoingAudio=null,audioFade=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

  function showToast(message){
    const node=$('toast');
    node.textContent=message;
    clearTimeout(toastTimeout);
    toastTimeout=setTimeout(()=>node.textContent='',3200);
  }
  const isUnlocked = () => PREVIEW || Date.now() >= UNLOCK_AT;
  function setScreen(id,moveFocus=true){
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
    if(id==='arcade' && !$('matchBoard').children.length) resetMatch();
    if(CORE_WORLDS.includes(id)){visitedWorlds.add(id);saveVisited();renderProgress()}
    if(moveFocus){
      const headingId=$(id).getAttribute('aria-labelledby');
      $(headingId).focus({preventScroll:true});
    }
    playSceneMusic();
    updateTrackLabel();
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
      el.setAttribute('aria-description',discovered?'Discovered':'Not yet discovered');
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
  let countdownTimer;
  function paintCountdown(){
    clearTimeout(countdownTimer);
    if(PREVIEW || currentScreen!=='gate') return;
    const delta=UNLOCK_AT-Date.now();
    if(delta<=0){
      const focused=document.activeElement;
      setScreen('welcome',focused===document.body || $('gate').contains(focused));
      return;
    }
    const seconds=Math.ceil(delta/1000);
    const days=Math.floor(seconds/86400);
    const hours=Math.floor(seconds%86400/3600);
    const minutes=Math.floor(seconds%3600/60);
    const secs=seconds%60;
    $('days').textContent=String(days).padStart(3,'0');
    $('hours').textContent=String(hours).padStart(2,'0');
    $('minutes').textContent=String(minutes).padStart(2,'0');
    $('seconds').textContent=String(secs).padStart(2,'0');
    countdownTimer=setTimeout(paintCountdown,delta%1000 || 1000);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintCountdown()});

  // Low-impact star canvas, behind every scene.
  function startStarfield(){
    const canvas=$('starfield'); const ctx=canvas.getContext('2d');
    if(!ctx) return;
    let width=0,height=0,stars=[],frameRequest=0,lastDraw=0;
    function resize(){
      width=innerWidth;height=innerHeight;
      const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      canvas.style.width=width+'px';canvas.style.height=height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const count=Math.min(165,Math.max(45,Math.floor((width*height)/10500)));
      stars=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.25+Math.random()*1.3,a:.13+Math.random()*.55,p:Math.random()*Math.PI*2,s:.002+Math.random()*.006}));
      refresh();
    }
    function draw(time){
      lastDraw=time;
      ctx.clearRect(0,0,width,height);
      for(const star of stars){
        const alpha=reducedMotion.matches?star.a:Math.max(.06,star.a+Math.sin(time*star.s+star.p)*.15);
        ctx.fillStyle=`rgba(236,228,208,${alpha})`;
        ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);ctx.fill();
      }
    }
    function frame(time){
      if(time-lastDraw>=32) draw(time);
      frameRequest=requestAnimationFrame(frame);
    }
    function refresh(){
      cancelAnimationFrame(frameRequest);
      if(document.hidden) return;
      draw(performance.now());
      if(!reducedMotion.matches) frameRequest=requestAnimationFrame(frame);
    }
    resize();addEventListener('resize',resize,{passive:true});
    reducedMotion.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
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
  renderMemory(0);

  // Game 1: Heart Catcher. Touch/mouse-friendly, with a real timer and score.
  let catchClock,heartSpawner,catchDeadline,catchScore=0,catchActive=false,keyboardCatch=false;
  function stopCatch(leaving=false){
    catchActive=false;
    clearTimeout(catchClock);
    clearInterval(heartSpawner);
    const field=$('catchField');
    const restoreFocus=!leaving && field.contains(document.activeElement);
    field.querySelectorAll('.falling-heart').forEach(heart=>{
      heart.getAnimations().forEach(animation=>animation.cancel());
      heart.remove();
    });
    $('catchIntro').hidden=false;
    if(leaving){
      $('catchIntro').querySelector('p').textContent='Ready for a little heart rush?';
      $('startCatch').firstElementChild.textContent='Start game';
      $('heartTime').textContent='20s';$('heartScore').textContent='0';
      $('catchStatus').textContent='Tap the hearts before they disappear.';
    }else{
      $('catchIntro').querySelector('p').textContent=catchScore>=20?'A whole sky full of hearts! ♡':`${catchScore} hearts caught. Beautifully done ♡`;
      $('startCatch').firstElementChild.textContent='Play again';
      $('catchStatus').textContent=`Finished! You caught ${catchScore} heart${catchScore===1?'':'s'}.`;
    }
    if(restoreFocus) $('startCatch').focus({preventScroll:true});
  }
  function paintCatchTime(){
    const remaining=catchDeadline-performance.now();
    $('heartTime').textContent=`${Math.max(0,Math.ceil(remaining/1000))}s`;
    if(remaining<=0) stopCatch();
    else catchClock=setTimeout(paintCatchTime,remaining%1000 || 1000);
  }
  function spawnHeart(){
    if(!catchActive || performance.now()>=catchDeadline)return;
    const field=$('catchField');
    const btn=document.createElement('button');
    btn.type='button';btn.className='falling-heart';btn.textContent=Math.random()<.2?'♥':'♡';
    btn.setAttribute('aria-label','Catch this heart');
    btn.style.left=`clamp(8px, ${5+Math.random()*82}%, calc(100% - 60px))`;
    btn.style.top='0px';
    field.appendChild(btn);
    const duration=1700+Math.random()*900;
    const stationary=keyboardCatch || reducedMotion.matches;
    const start=stationary?8+Math.random()*(field.clientHeight-68):-60;
    const end=stationary?start:field.clientHeight+30;
    const animation=btn.animate([{transform:`translateY(${start}px)`},{transform:`translateY(${end}px)`}],{duration,easing:'linear',fill:'both'});
    function removeHeart(){
      const wasFocused=document.activeElement===btn && (keyboardCatch || btn.matches(':focus-visible'));
      animation.cancel();
      btn.remove();
      if(wasFocused) (field.querySelector('.falling-heart') ?? field).focus({preventScroll:true});
    }
    animation.onfinish=removeHeart;
    if(document.activeElement===field) btn.focus({preventScroll:true});
    btn.addEventListener('click',()=>{
      if(!catchActive)return;
      if(performance.now()>=catchDeadline){paintCatchTime();return;}
      catchScore++;$('heartScore').textContent=String(catchScore);
      removeHeart();
    },{once:true});
  }
  function startCatch(event){
    stopCatch(true);
    keyboardCatch=event.detail===0;
    catchDeadline=performance.now()+20000;
    catchScore=0;catchActive=true;
    if(keyboardCatch) $('catchField').focus({preventScroll:true});
    $('catchIntro').hidden=true;
    $('catchStatus').textContent='Catch them! ♡';
    spawnHeart();
    heartSpawner=setInterval(spawnHeart,580);
    paintCatchTime();
  }
  $('startCatch').addEventListener('click',startCatch);

  // Game 2: six-pair memory game, with shuffle and guarded asynchronous turns.
  const symbols=[['☾','moon'],['✿','flower'],['♡','heart'],['✦','star'],['☕','cup'],['❀','blossom']];
  let deck=[],openCards=[],matched=0,moves=0,turnLocked=false,matchEpoch=0,flipBackTimer=null;
  function shuffle(arr){
    for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
    return arr;
  }
  function resetMatch(){
    matchEpoch++;clearTimeout(flipBackTimer);
    deck=shuffle(symbols.flatMap(([symbol,name])=>Array.from({length:2},()=>({symbol,name,matched:false,open:false}))));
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
    btn.setAttribute('aria-label',card.open||card.matched?`Card showing ${card.name}`:`Hidden card ${index+1}`);
  }
  function turnCard(index){
    if(turnLocked)return;
    const card=deck[index];if(!card || card.matched||card.open)return;
    card.open=true;openCards.push(index);paintCard(index);
    if(openCards.length===2){
      moves++;$('moveScore').textContent=String(moves);
      const [a,b]=openCards;
      if(deck[a].symbol===deck[b].symbol){
        const board=$('matchBoard');
        const focused=document.activeElement;
        deck[a].matched=deck[b].matched=true;
        matched++;$('pairScore').textContent=`${matched} / 6`;
        paintCard(a);paintCard(b);openCards=[];
        if(board.contains(focused) && focused.disabled){
          (board.querySelector('button:not(:disabled)') ?? $('resetMatch')).focus();
        }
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
  const letterRead=$('letterRead');
  const letterGreeting=letterRead.querySelector('h2');
  letterGreeting.textContent=CONTENT.letter.greeting;
  CONTENT.letter.paragraphs.forEach(line=>{
    const paragraph=document.createElement('p');
    if(typeof line==='string'){
      paragraph.textContent=line;
    }else{
      const emphasis=document.createElement('strong');
      emphasis.textContent=line.emphasis;
      paragraph.append(emphasis);
    }
    letterRead.append(paragraph);
  });
  let letterOpen=false;
  $('letterToggle').addEventListener('click',()=>{
    letterOpen=!letterOpen;
    $('letterRead').hidden=!letterOpen;
    $('sealedLetter').hidden=letterOpen;
    $('letterToggle').setAttribute('aria-expanded',String(letterOpen));
    const toggle=$('letterToggle');
    toggle.firstElementChild.textContent=letterOpen?'Close the letter':'Open your letter';
    toggle.lastElementChild.textContent=letterOpen?'↶':'↗';
    toggle.closest('.letter-stage').classList.toggle('open',letterOpen);
    if(letterOpen) letterGreeting.focus();
  });

  // Garden: grow little flowers and cycle through original wishes.
  const wishes=CONTENT.wishes;
  let planted=0;
  function plantAt(x,y){
    const stage=$('gardenStage');
    x=Math.min(94,Math.max(6,x));y=Math.min(91,Math.max(39,y));
    const flower=document.createElement('div');
    flower.className=`planted-flower variant-${planted%4}`;
    flower.setAttribute('aria-hidden','true');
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

  // A celebratory finale earned by visiting all four worlds.
  // The one shared photo stays concealed until all eighteen stars are lit.
  const photoSecret=$('onePhotoSecret');
  const photoToggle=$('onePhotoToggle');
  const photoCard=$('onePhotoCard');
  const photoImage=$('onePhotoImage');
  $('onePhotoCaption').textContent=CONTENT.photograph.caption;
  photoImage.alt=CONTENT.photograph.alt;
  let photoOpen=false;
  function closePhoto(restoreFocus=false){
    photoOpen=false;
    photoCard.hidden=true;
    photoToggle.setAttribute('aria-expanded','false');
    $('onePhotoToggleText').textContent='Open our photograph';
    if(restoreFocus)photoToggle.focus({preventScroll:true});
  }
  photoToggle.addEventListener('click',()=>{
    if(photoOpen){closePhoto(true);return}
    photoToggle.disabled=true;
    const reveal=()=>{
      photoToggle.disabled=false;
      photoOpen=true;
      photoCard.hidden=false;
      photoToggle.setAttribute('aria-expanded','true');
      $('onePhotoToggleText').textContent='Close our photograph';
      photoCard.focus({preventScroll:true});
    };
    const unavailable=()=>{
      photoToggle.disabled=false;
      showToast('Our little photograph is not available yet.');
    };
    photoImage.onload=reveal;
    photoImage.onerror=unavailable;
    if(photoImage.complete && photoImage.naturalWidth>0){reveal();return;}
    photoImage.src=CONTENT.photograph.src;
  });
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
    $('lightStars').setAttribute('aria-disabled','false');
    $('lightStars').querySelector('span').textContent='Watch the stars again';
    $('finaleMessage').textContent=CONTENT.finaleMessage;
    $('finaleInstruction').textContent='Eighteen little lights, one very special person.';
    $('finaleStage').classList.add('lit');
    photoSecret.hidden=false;
  }
  $('lightStars').addEventListener('click',()=>{
    if($('lightStars').getAttribute('aria-disabled')==='true') return;
    clearTimeout(finaleTimer);const run=++finaleRun;
    $('birthdayStars').replaceChildren();
    $('finaleMessage').textContent='';
    photoSecret.hidden=true;
    closePhoto();
    $('finaleStage').classList.remove('lit');
    $('finaleInstruction').textContent='One star for every year…';
    $('lightStars').setAttribute('aria-disabled','true');
    if(reducedMotion.matches){for(let i=0;i<18;i++)lightStar(i);finishFinale();return;}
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
    const playing=musicOn && activeAudio && !activeAudio.paused;
    const label=playing?`now playing · ${activeAudio.dataset.title}`:track.title;
    if($('trackName').textContent!==label) $('trackName').textContent=label;
    $('nowPlaying').classList.toggle('playing',Boolean(playing));
    $('audioToggle').title=musicOn?`Pause ${track.title}`:`Play ${track.title}`;
  }
  function updateAudioButton(){
    $('audioToggle').classList.toggle('is-on',musicOn);
    $('audioToggle').setAttribute('aria-pressed',String(musicOn));
    $('audioToggle').setAttribute('aria-label',musicOn?'Sound on':'Sound off');
    $('audioToggle').querySelector('.audio-label').textContent=musicOn?'sound on':'sound off';
    updateTrackLabel();
  }
  function releaseAudio(audio){
    if(!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  function cancelPendingAudio(){
    const request=pendingAudio;
    pendingAudio=null;
    if(!request) return;
    if(request.audio===activeAudio) activeAudio.pause();
    else releaseAudio(request.audio);
  }
  function fadeAudio(next,target,duration){
    cancelAnimationFrame(audioFade);
    const playing=[activeAudio,outgoingAudio].filter(audio=>audio && audio!==next);
    playing.sort((a,b)=>b.volume-a.volume);
    const [previous=null,quieter]=playing;
    releaseAudio(quieter);
    activeAudio=next;
    outgoingAudio=previous;
    const nextVolume=next?.volume ?? 0;
    const previousVolume=previous?.volume ?? 0;
    const start=performance.now();
    function frame(time){
      const progress=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
      if(next) next.volume=nextVolume+(target-nextVolume)*progress;
      if(previous) previous.volume=previousVolume*(1-progress);
      if(progress<1){
        audioFade=requestAnimationFrame(frame);
      }else{
        releaseAudio(previous);
        outgoingAudio=null;
        if(target===0){releaseAudio(next);activeAudio=null;}
      }
    }
    frame(start);
  }
  function audioFailed(){
    musicOn=false;
    cancelPendingAudio();
    fadeAudio(null,0,0);
    updateAudioButton();
    showToast('Music couldn’t play. Tap sound to try again.');
  }
  function playSceneMusic(){
    if(!musicOn || document.hidden) return;
    const track=tracks[currentScreen];
    if(pendingAudio?.audio.dataset.track===track.file) return;
    cancelPendingAudio();
    const current=activeAudio?.dataset.track===track.file?activeAudio:null;
    if(current && !current.paused){
      fadeAudio(current,.62,800);
      return;
    }
    const next=current ?? new Audio(`assets/audio/${track.file}.mp3`);
    if(!current){
      next.dataset.track=track.file;
      next.dataset.title=track.title;
      next.loop=true;
      next.volume=0;
      next.addEventListener('error',()=>{
        if(musicOn && next===activeAudio) audioFailed();
      });
      // Some mobile browsers only allow hardware volume controls.
      if(next.volume!==0) fadeAudio(null,0,0);
    }
    const request={audio:next};
    pendingAudio=request;
    // Start inside the user gesture when available, and keep the old track
    // audible until the next one can play.
    next.play().then(()=>{
      if(pendingAudio!==request) return;
      pendingAudio=null;
      fadeAudio(next,.62,800);
      updateTrackLabel();
    }).catch(()=>{
      if(pendingAudio===request) audioFailed();
    });
  }
  $('audioToggle').addEventListener('click',()=>{
    musicOn=!musicOn;
    if(musicOn)playSceneMusic();
    else{
      cancelPendingAudio();
      fadeAudio(activeAudio,0,350);
    }
    updateAudioButton();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelPendingAudio();
      cancelAnimationFrame(audioFade);
      releaseAudio(outgoingAudio);
      outgoingAudio=null;
      if(musicOn) activeAudio?.pause();
      else{releaseAudio(activeAudio);activeAudio=null;}
    }else{
      playSceneMusic();
    }
    updateTrackLabel();
  });
  setScreen(isUnlocked()?'welcome':'gate',false);
  paintCountdown();
  updateAudioButton();
})();
