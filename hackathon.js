// KazKids app (vanilla JS)
(function(){
  // Helpers
  const $ = sel => document.querySelector(sel);
  const qs = sel => Array.from(document.querySelectorAll(sel));

  // Theme
  const darkToggle = $('#darkToggle');
  const savedTheme = localStorage.getItem('kazkids_theme');
  if(savedTheme === 'dark') document.body.classList.add('dark'), darkToggle.checked = true;
  darkToggle.addEventListener('change', ()=>{
    document.body.classList.toggle('dark', darkToggle.checked);
    localStorage.setItem('kazkids_theme', darkToggle.checked ? 'dark' : 'light');
  });

  // Tabs
  qs('.tab').forEach(btn=>btn.addEventListener('click', ()=>{
    qs('.tab').forEach(t=>t.classList.remove('active'));
    qs('.panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  }));

  /* ------------------ QUIZ ------------------ */
  const QUIZ_KEY = 'kazkids_quiz';
  const quizData = [
    {q:'What is the national instrument of Kazakhstan often used in epic songs?', a:['Dombra','Guitar','Sitar','Balalaika'], correct:0, info:'The dombra is a long-necked lute central to Kazakh music.'},
    {q:'What is "Nauryz" celebrated for?', a:['New Year spring festival','Harvest time','Wedding season','Sport event'], correct:0, info:'Nauryz marks spring and the new year in many Central Asian cultures.'},
    {q:'Which animal is central to traditional Kazakh nomadic life?', a:['Camel','Cow','Horse','Elephant'], correct:2, info:'Horses are vital in nomadic culture for transport, sport, and pride.'},
    {q:'What does "yurt" refer to?', a:['A traditional tent','A feast dish','A dance move','A mountain'], correct:0, info:'A yurt is a portable round tent used by nomads.'},
    {q:'Kumis is a fermented drink made from?', a:['Milk','Horse milk','Wheat','Tea'], correct:1, info:'Kumis is fermented mare (horse) milk.'},
    {q:'Who were the Golden Horde and why are they important?', a:['A medieval empire influencing Eurasia','A sports team','A sea fleet','A festival'], correct:0, info:'The Golden Horde was a powerful Mongol-Turkic state affecting the region.'},
    {q:'What is the traditional Kazakh carpet called?', a:['Shyrdak','Kilim','Tapestry','Sumak'], correct:0, info:'Shyrdak are felt carpets with colorful patterns.'},
    {q:'Which legendary hero is famous in Kazakh epics?', a:['Korkyt Ata','Robin Hood','Hercules','Gilgamesh'], correct:0, info:'Korkyt is a figure in Turkic mythology and stories.'},
    {q:'What is a popular Kazakh meat dish?', a:['Beshbarmak','Sushi','Tacos','Paella'], correct:0, info:'Beshbarmak is a dish with boiled meat and noodles.'},
    {q:'Which sea borders Kazakhstan to the west?', a:['Caspian Sea','Black Sea','Aral Sea','Baltic Sea'], correct:0, info:'Kazakhstan borders the Caspian Sea to the west.'},
    {q:'What language family does Kazakh belong to?', a:['Turkic','Slavic','Romance','Germanic'], correct:0, info:'Kazakh is a Turkic language.'},
    {q:'What is the capital city of Kazakhstan since 1997?', a:['Astana (Nur-Sultan)','Almaty','Shymkent','Karagandy'], correct:0, info:'Astana (renamed Nur-Sultan for a period) became the capital in 1997.'},
    {q:'What traditional game uses a goat carcass? (traditional mounted game)', a:['Kokpar','Chess','Checkers','Buzkashi'], correct:0, info:'Kokpar (buzkashi-like) is a game where riders grab a carcass to score.'},
    {q:'Which craft is famous for golden embroidery and ornamentation?', a:['Takiya','Embroidery','Featherwork','Pottery'], correct:1, info:'Kazakh textiles include rich embroidery and ornamented items.'},
    {q:'What is the typical pattern inspiration in Kazakh ornaments?', a:['Nature, animals and geometric shapes','Space travel','Modern skyscrapers','Pop art'], correct:0, info:'Ornaments often draw from nature and animal motifs.'},
    {q:'Which poet is a key cultural figure for Kazakh people?', a:['Abai Qunanbaiuly','Pushkin','Shakespeare','Goethe'], correct:0, info:'Abai inspired Kazakh literature and thought.'},
    {q:'What do eagle hunters in Kazakhstan use?', a:['Golden eagles','Dolphins','Parrots','Dogs'], correct:0, info:'Eagle hunting is a notable traditional sport using golden eagles.'},
    {q:'What is a typical material for nomad felt carpets?', a:['Sheep wool','Silk','Cotton','Synthetic'], correct:0, info:'Felt carpets are made from sheep wool.'},
    {q:'Which region is richest in steppe traditions?', a:['Central Asia steppes','Tropical islands','Tundra','Deserts elsewhere'], correct:0, info:'The Central Asian steppes hold steppe traditions.'},
    {q:'What is the main theme of many Kazakh folk songs?', a:['Honor, nature, horses and family','Space exploration','Modern politics','Car racing'], correct:0, info:'Folk songs celebrate honor, nature, and nomadic life.'}
  ];

  // state
  let quizState = JSON.parse(localStorage.getItem(QUIZ_KEY) || 'null') || {index:0,score:0,answers:[]};
  const qnumEl = $('#qnum'), questionEl = $('#question'), answersEl = $('#answers'), nextBtn = $('#nextBtn'), feedbackEl = $('#feedback');
  const progressBar = $('#progressBar');
  const resultsEl = $('#quizResults'), scoreText = $('#scoreText'), celebrateEl = $('#celebrate'), retryQuiz = $('#retryQuiz');

  function renderQuiz(){
    if(quizState.index >= quizData.length){
      // show results
      $('#quizArea').classList.add('hidden');
      resultsEl.classList.remove('hidden');
      scoreText.textContent = `You scored ${quizState.score} of ${quizData.length} — ${Math.round(quizState.score/quizData.length*100)}%`;
      localStorage.setItem(QUIZ_KEY, JSON.stringify(quizState));
      // celebration
      launchConfetti();
      return;
    }
    $('#quizArea').classList.remove('hidden');
    resultsEl.classList.add('hidden');
    const cur = quizData[quizState.index];
    qnumEl.textContent = `Question ${quizState.index+1} / ${quizData.length}`;
    progressBar.style.width = `${(quizState.index/quizData.length)*100}%`;
    questionEl.textContent = cur.q;
    answersEl.innerHTML = '';
    cur.a.forEach((choice,i)=>{
      const b = document.createElement('button');
      b.className = 'choice'; b.textContent = `${['A','B','C','D'][i]} — ${choice}`;
      b.addEventListener('click',()=>selectAnswer(i,b,cur));
      answersEl.appendChild(b);
    });
    feedbackEl.textContent = '';
    nextBtn.disabled = true;
  }

  function selectAnswer(i,btn,cur){
    // disable further
    qs('.choice').forEach(c=>c.disabled=true);
    if(i === cur.correct){
      btn.classList.add('correct');
      feedbackEl.textContent = '✅ Correct! ' + (cur.info || '');
      quizState.score += 1;
      quizState.answers.push({q:cur.q,correct:true});
    } else {
      btn.classList.add('wrong');
      // reveal correct
      const correctBtn = qs('.choice')[cur.correct];
      if(correctBtn) correctBtn.classList.add('correct');
      feedbackEl.textContent = '❌ Not quite. ' + (cur.info || '');
      quizState.answers.push({q:cur.q,correct:false});
    }
    nextBtn.disabled = false;
    localStorage.setItem(QUIZ_KEY, JSON.stringify(quizState));
  }

  nextBtn.addEventListener('click', ()=>{
    quizState.index += 1; renderQuiz();
  });
  retryQuiz.addEventListener('click', ()=>{
    quizState = {index:0,score:0,answers:[]}; localStorage.removeItem(QUIZ_KEY); renderQuiz();
  });
  renderQuiz();

  /* ------------------ FINANCE ------------------ */
  const FIN_KEY = 'kazkids_finance';
  const defaultFinance = {balance:10000,history:[10000],pos:0,achievements:[]};
  let finState = JSON.parse(localStorage.getItem(FIN_KEY) || 'null') || defaultFinance;

  const scenarios = [
    {t:'Buy a warm winter hat for 1,200₸?', choices:[{text:'Buy it',delta:-1200,smart:true,info:'Staying warm is important.'},{text:'Skip it',delta:0,smart:false,info:'But risks being cold.'}]},
    {t:'Save 2,000₸ this month into a piggy bank?', choices:[{text:'Save',delta:-2000,smart:true,info:'Good habit: saving helps future plans.'},{text:'Spend on games',delta:-2000,smart:false,info:'Short-term fun reduces savings.'}]},
    {t:'Help family by contributing 1,500₸?', choices:[{text:'Help',delta:-1500,smart:true,info:'Support builds trust and values.'},{text:'Refuse',delta:0,smart:false,info:'Sometimes necessary, but consider trade-offs.'}]},
    {t:'Sell old schoolbooks for 800₸?', choices:[{text:'Sell',delta:+800,smart:true,info:'Recycling items is smart.'},{text:'Keep',delta:0,smart:false,info:'You might need them later.'}]},
    {t:'Invest in a small project (pretend) with 3,000₸?', choices:[{text:'Invest',delta:+600,smart:true,info:'Small investments can grow (simulated).'}, {text:'Not now',delta:0,smart:false,info:'Conservative choice.'}]},
    {t:'Buy sweets at 400₸ daily for a week?', choices:[{text:'Buy',delta:-2800,smart:false,info:'Small costs add up quickly.'},{text:'Limit to weekend',delta:-400,smart:true,info:'Moderation keeps balance.'}]},
    {t:'Borrow 1,000₸ with quick promise to return?', choices:[{text:'Borrow',delta:+1000,smart:false,info:'Borrowing helps short-term but creates obligations.'},{text:'Decline',delta:0,smart:true,info:'Avoiding unnecessary debt is wise.'}]},
    {t:'Choose walking to school (save bus fare 100₸)?', choices:[{text:'Walk',delta:+100,smart:true,info:'Healthy and saves money.'},{text:'Bus',delta:-100,smart:false,info:'Convenient but costs money.'}]},
    {t:'Spend on an educational book 900₸?', choices:[{text:'Buy',delta:-900,smart:true,info:'Education is an investment.'},{text:'Skip',delta:0,smart:false,info:'You might miss learning.'}]},
    {t:'Help start a student club with 2,500₸?', choices:[{text:'Support',delta:-2500,smart:true,info:'Community projects teach leadership.'},{text:'Not now',delta:0,smart:false,info:'Maybe later.'}]},
    {t:'Buy a cheap toy 600₸ or save?', choices:[{text:'Buy',delta:-600,smart:false,info:'Short-term joy.'},{text:'Save',delta:+0,smart:true,info:'Saving builds discipline.'}]},
    {t:'Donate 500₸ to charity?', choices:[{text:'Donate',delta:-500,smart:true,info:'Kindness is valuable.'},{text:'Keep',delta:0,smart:false,info:'Personal choice.'}]}
  ];

  const balanceEl = $('#balance'), achListEl = $('#achList'), scenarioText = $('#scenarioText'), scenarioChoices = $('#scenarioChoices'), scenarioFeedback = $('#scenarioFeedback'), prevScenario = $('#prevScenario'), nextScenario = $('#nextScenario'), resetFinance = $('#resetFinance');
  const chart = document.getElementById('balanceChart');

  function saveFin(){ localStorage.setItem(FIN_KEY, JSON.stringify(finState)); }

  function renderFinance(){
    balanceEl.textContent = `${finState.balance.toLocaleString()}₸`;
    achListEl.innerHTML = '';
    finState.achievements.forEach(a=>{ const d=document.createElement('div'); d.className='ach'; d.textContent=a; achListEl.appendChild(d); });
    drawChart();
    renderScenario();
  }

  function drawChart(){
    const ctx = chart.getContext('2d');
    const w = chart.width = chart.clientWidth; const h = chart.height = 160;
    ctx.clearRect(0,0,w,h);
    const hist = finState.history;
    if(hist.length<2) return;
    const max = Math.max(...hist) * 1.08; const min = Math.min(...hist) * 0.96;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,212,255,0.95)';
    ctx.beginPath();
    // smooth curve using quadratic curves
    const points = hist.map((v,i)=>{
      const x = (i/(hist.length-1))*(w-40)+20;
      const y = h - ((v-min)/(max-min))*(h-40) -20;
      return {x,y};
    });
    ctx.moveTo(points[0].x, points[0].y);
    for(let i=1;i<points.length;i++){
      const prev = points[i-1]; const cur = points[i];
      const cx = (prev.x + cur.x)/2; const cy = (prev.y + cur.y)/2;
      ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
    }
    ctx.stroke();
    // dots
    points.forEach(p=>{ ctx.fillStyle = 'rgba(245,197,66,0.95)'; ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fill(); });
    // label current
    ctx.fillStyle = '#fff'; ctx.font='12px Rubik'; ctx.fillText(`Now: ${finState.balance.toLocaleString()}₸`, 14,16);
  }

  /* lightweight confetti */
  function launchConfetti(){
    const cvs = document.createElement('canvas');
    cvs.style.position='fixed'; cvs.style.left=0; cvs.style.top=0; cvs.style.width='100%'; cvs.style.height='100%'; cvs.style.pointerEvents='none'; cvs.style.zIndex=9999;
    document.body.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    const DPR = window.devicePixelRatio || 1; cvs.width = window.innerWidth * DPR; cvs.height = window.innerHeight * DPR; ctx.scale(DPR,DPR);
    const colors = ['#ff2d95','#00d4ff','#f5c542','#2fe6d6','#ffffff'];
    const pieces = [];
    for(let i=0;i<100;i++){
      pieces.push({x:Math.random()*window.innerWidth, y: -20 - Math.random()*200, vx:(Math.random()-0.5)*6, vy:Math.random()*4+2, r:Math.random()*6+4, c:colors[Math.floor(Math.random()*colors.length)], rot:Math.random()*360});
    }
    let t=0; const dur=2200; function frame(){
      t+=16; ctx.clearRect(0,0,window.innerWidth, window.innerHeight);
      pieces.forEach(p=>{
        p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.rot += p.vx*0.5;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
        ctx.fillStyle = p.c; ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*0.6);
        ctx.restore();
      });
      if(t < dur){ requestAnimationFrame(frame); } else { document.body.removeChild(cvs); }
    }
    requestAnimationFrame(frame);
  }

  let scenPos = finState.pos || 0;
  function renderScenario(){
    const s = scenarios[scenPos];
    scenarioText.textContent = `${scenPos+1}. ${s.t}`;
    scenarioChoices.innerHTML = '';
    s.choices.forEach((c,idx)=>{
      const b = document.createElement('button'); b.className='choice'; b.textContent = `${c.text} ${c.delta>0?'+':''}${c.delta}₸`;
      b.addEventListener('click', ()=>applyChoice(c));
      scenarioChoices.appendChild(b);
    });
    scenarioFeedback.textContent = '';
  }

  function applyChoice(choice){
    finState.balance += choice.delta;
    finState.history.push(finState.balance);
    // achievements
    if(choice.smart){
      if(!finState.achievements.includes('Smart Saver')) finState.achievements.push('Smart Saver');
    }
    // small feedback
    scenarioFeedback.textContent = (choice.smart? '✅ Smart decision. ' : '⚠️ Consider opportunities. ') + (choice.info || '');
    saveFin(); renderFinance();
  }

  prevScenario.addEventListener('click', ()=>{ scenPos = Math.max(0,scenPos-1); finState.pos = scenPos; saveFin(); renderScenario(); });
  nextScenario.addEventListener('click', ()=>{ scenPos = Math.min(scenarios.length-1,scenPos+1); finState.pos = scenPos; saveFin(); renderScenario(); });
  resetFinance.addEventListener('click', ()=>{ if(confirm('Reset finance simulation?')){ finState = JSON.parse(JSON.stringify(defaultFinance)); scenPos=0; saveFin(); renderFinance(); }});
  renderFinance();

  /* ------------------ CINEMA CLUB ------------------ */
  const MOV_KEY = 'kazkids_reviews';
  const movies = [
    {id:1,emoji:'🦅',title:'Eagle Rider',year:2019,rating:5},
    {id:2,emoji:'🐴',title:'Steppe Horse',year:2017,rating:4},
    {id:3,emoji:'🏔️',title:'Mountain Song',year:2018,rating:4},
    {id:4,emoji:'🌾',title:'Nomad Child',year:2016,rating:5},
    {id:5,emoji:'🎭',title:'Folk Beat',year:2020,rating:4},
    {id:6,emoji:'🪆',title:'Little Yurt',year:2021,rating:5},
    {id:7,emoji:'🐐',title:'Herder Tales',year:2015,rating:3},
    {id:8,emoji:'🌌',title:'Star Riders',year:2022,rating:5},
    {id:9,emoji:'🎨',title:'Carpet Patterns',year:2014,rating:4},
    {id:10,emoji:'🎶',title:'Dombra Beats',year:2013,rating:4},
    {id:11,emoji:'🧭',title:'Silk Road Kid',year:2012,rating:3},
    {id:12,emoji:'🍯',title:'Village Honey',year:2018,rating:4},
    {id:13,emoji:'🚣',title:'River Game',year:2019,rating:3},
    {id:14,emoji:'🌿',title:'Steppe Garden',year:2020,rating:4},
    {id:15,emoji:'🛶',title:'Bridge to Home',year:2021,rating:5}
  ];

  let reviews = JSON.parse(localStorage.getItem(MOV_KEY) || '{}');
  const movieGrid = $('#movieGrid');
  const searchMovie = $('#searchMovie'), filterRating = $('#filterRating');
  const reviewModal = $('#reviewModal'), revName = $('#revName'), revRating = $('#revRating'), revText = $('#revText'), submitReview = $('#submitReview'), closeRev = $('#closeRev');
  let activeMovieId = null;

  function renderMovies(){
    const q = (searchMovie.value || '').toLowerCase(); const fr = filterRating.value;
    movieGrid.innerHTML='';
    movies.filter(m=>{
      if(fr!=='all' && m.rating < Number(fr)) return false;
      if(q && !(m.title.toLowerCase().includes(q) || String(m.year).includes(q))) return false;
      return true;
    }).forEach(m=>{
      const card = document.createElement('div'); card.className='movie-card';
      card.innerHTML = `<div class="movie-emoji">${m.emoji}</div><div class="movie-meta"><div class="movie-title">${m.title} <span class="movie-year">(${m.year})</span></div><div>Rating: ${'★'.repeat(m.rating)}</div><div class="review-list" id="rv-${m.id}"></div><div style="margin-top:8px"><button class="btn small" data-id="${m.id}">Write Review ✍️</button></div></div>`;
      movieGrid.appendChild(card);
    });
    // attach review button events and show reviews
    qs('.btn.small').forEach(b=>b.addEventListener('click',e=>{ activeMovieId = Number(b.dataset.id); openReviewModal(); }));
    movies.forEach(m=>{
      const el = document.getElementById(`rv-${m.id}`);
      if(!el) return;
      const list = reviews[m.id] || [];
      el.innerHTML = list.map(r=>`<div style="margin-top:6px"><strong>${escapeHtml(r.name)}</strong> (${r.rating}★) — <div style='font-size:13px;color:var(--muted)'>${escapeHtml(r.text)}</div></div>`).join('') || '<div style="color:var(--muted)">No reviews yet</div>';
    });
  }

  function openReviewModal(){ reviewModal.classList.remove('hidden'); revName.value=''; revText.value=''; revRating.value='5'; }
  function closeReviewModal(){ reviewModal.classList.add('hidden'); activeMovieId=null; }

  submitReview.addEventListener('click', ()=>{
    const userName = (revName.value || 'Anonymous').trim(); const rating = Number(revRating.value); const text = (revText.value || '').trim();
    if(!activeMovieId) return; if(!text){ alert('Please write a short review.'); return; }
    reviews[activeMovieId] = reviews[activeMovieId] || [];
    reviews[activeMovieId].push({name: userName, rating, text, ts:Date.now()});
    localStorage.setItem(MOV_KEY, JSON.stringify(reviews));
    closeReviewModal(); renderMovies();
  });
  closeRev.addEventListener('click', closeReviewModal);
  searchMovie.addEventListener('input', renderMovies); filterRating.addEventListener('change', renderMovies);

  // simple escape
  function escapeHtml(s){ return s.replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]); }

  renderMovies();

  // quick UI improvements
  // enable keyboard nav for quiz next
  document.addEventListener('keydown',(e)=>{ if(e.key==='Enter'){ const active = document.activeElement; if(active && active.classList.contains('choice')) active.click(); else if(document.activeElement===document.body){} }});

})();