/* ══════════════════════════════════════
   BOOT
══════════════════════════════════════ */
function initCore(){
  userName = localStorage.getItem('bai_name')||'';
  const savedSel = localStorage.getItem('bai_selected_models');
  if(savedSel){ try{ selectedModelIds = new Set(JSON.parse(savedSel)); }catch{} }
  const savedModels = localStorage.getItem('bai_cached_models');
  if(savedModels){ try{ allModels = JSON.parse(savedModels); }catch{} }
  const savedMode = localStorage.getItem('bai_mode');
  if(savedMode) userMode = savedMode;
  const savedFav = localStorage.getItem('bai_favorites');
  if(savedFav){ try{ favorites = JSON.parse(savedFav); }catch{} }
  const savedPf = localStorage.getItem('bai_portfolio');
  if(savedPf){ try{ portfolio = JSON.parse(savedPf); }catch{} }
  const savedAlerts = localStorage.getItem('bai_price_alerts');
  if(savedAlerts){ try{ priceAlerts = JSON.parse(savedAlerts); }catch{} }
  // v7.3
  loadWatchlist();
  loadAlarmLog();
  loadDemoMode();
  loadTheme();
  loadModelSelectorState();
  const savedMarket = localStorage.getItem('bai_market');
  if(savedMarket) currentMarket = savedMarket;

  if(userName) showMain();
  else {
    document.getElementById('nameScreen').style.display='flex';
    // nameInp Enter is handled inline in HTML
  }

  const tickerEl = document.getElementById('tickerInp');
  if(tickerEl) tickerEl.addEventListener('keydown',e=>{ if(e.key==='Enter') startAnalysis(); });
  setInterval(tickClock,1000); tickClock();
  initCostTracker();
  renderQuickTickers();
  checkPriceAlerts();
  if(alertCheckTimer) clearInterval(alertCheckTimer);
  alertCheckTimer = setInterval(checkPriceAlerts, 120000);

  // Click outside to close autocomplete
  document.addEventListener('click',e=>{
    const ac=document.getElementById('acDropdown');
    const inp=document.getElementById('tickerInp');
    if(ac && inp && !ac.contains(e.target)&&e.target!==inp) ac.classList.remove('show');
  });
}

function saveName(){
  const inp = document.getElementById('nameInp');
  const v = (inp?.value||'').trim();
  if(!v){ if(inp) inp.focus(); return; }
  userName = v;
  localStorage.setItem('bai_name', userName);
  showMain();
}
function resetName(){
  document.getElementById('nameScreen').style.display='flex';
  document.getElementById('mainApp').style.display='none';
  document.getElementById('nameInp').value=userName;
}
function showMain(){
  document.getElementById('nameScreen').style.display='none';
  document.getElementById('mainApp').style.display='block';
  document.getElementById('welcomeEl').innerHTML=`Hoş geldin, <em>${userName}</em> 👋`;
  loadKeysForm();
  document.getElementById('profName').value=userName;
  setMode(userMode,true);
  applyTheme();
  renderHist();
  renderFavorites();
  renderPortfolio();
  renderPriceAlerts();
  updateStats();
  renderQuickTickers();
  applyModelSelectorState();
  if(allModels.length>0){
    renderModelList();
    buildProviderFilters();
  } else {
    const key = getKeys()['openrouter'];
    if(key) fetchModelsFromAPI();
    else renderModelListEmpty();
  }
}
function tickClock(){
  document.getElementById('clockEl').textContent=
    new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}

/* ══════════════════════════════════════
   MODE TOGGLE
══════════════════════════════════════ */
function setMode(mode,skipSave){
  userMode = mode;
  if(!skipSave) localStorage.setItem('bai_mode',mode);
  document.getElementById('modeSimple').classList.toggle('active',mode==='simple');
  document.getElementById('modeAdvanced').classList.toggle('active',mode==='advanced');
}

/* ══════════════════════════════════════
   NAV
══════════════════════════════════════ */
function gv(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));
  document.getElementById('view-'+name).classList.add('on');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  const nb=document.getElementById('nav-'+name);
  if(nb) nb.classList.add('active');
  if(name==='history') renderHist();
  if(name==='favorites') renderFavorites();
  if(name==='cost') renderCostTracker();
  if(name==='duel'){
    const k=getKeys().openrouter;
    if(!k) toast('Ayarlardan OpenRouter API Key ekle!','fail');
  }
  if(name==='settings'){ loadKeysForm(); document.getElementById('profName').value=userName; renderChangelog(); }
}

/* ══════════════════════════════════════
   KEYS
══════════════════════════════════════ */
function getKeys(){ try{ return JSON.parse(localStorage.getItem('bai_keys')||'{}'); }catch{ return {}; } }
function loadKeysForm(){
  const k=getKeys();
  const el=document.getElementById('k-openrouter');
  if(el&&k.openrouter) el.value=k.openrouter;
  loadDemoMode(); // v7.3 — sync checkbox
}
function saveKeys(){
  const v=document.getElementById('k-openrouter')?.value.trim();
  const k={};
  if(v) k.openrouter=v;
  localStorage.setItem('bai_keys',JSON.stringify(k));
  document.getElementById('saveMsg').innerHTML='<div class="save-msg">✓ Kaydedildi!</div>';
  setTimeout(()=>document.getElementById('saveMsg').innerHTML='',3000);
  if(v){ fetchModelsFromAPI(); }
}
function saveProf(){
  const v=document.getElementById('profName').value.trim();
  if(!v) return;
  userName=v;
  localStorage.setItem('bai_name',userName);
  document.getElementById('welcomeEl').innerHTML=`Hoş geldin, <em>${userName}</em> 👋`;
  toast('İsim güncellendi ✓','ok');
}

/* ══════════════════════════════════════
   TICKER AUTOCOMPLETE
══════════════════════════════════════ */
function handleTickerInput(){
  const val = document.getElementById('tickerInp').value.trim().toUpperCase();
  const dd = document.getElementById('acDropdown');
  if(!val){ dd.classList.remove('show'); return; }
  
  // Önce mevcut piyasadan, sonra diğerinden ara
  const isBistMode = currentMarket === 'bist';
  let matches = POPULAR_TICKERS.filter(t=>{
    const inBist = t.exch==='BIST';
    if(isBistMode && !inBist) return false; // BIST modunda sadece BIST
    return t.ticker.includes(val) || t.name.toUpperCase().includes(val) || (t.sector||'').toUpperCase().includes(val);
  }).slice(0,8);
  
  // Eğer hiç sonuç yoksa diğer piyasadan da ara
  if(matches.length===0){
    matches = POPULAR_TICKERS.filter(t=>
      t.ticker.includes(val)||t.name.toUpperCase().includes(val)
    ).slice(0,6);
  }
  
  if(matches.length===0){ dd.classList.remove('show'); return; }
  dd.innerHTML = matches.map(t=>`
    <div class="ac-item" onclick="selectTicker('${t.ticker}')">
      <span class="ac-ticker">${t.ticker}</span>
      <span class="ac-name">${t.name}</span>
      <span class="ac-exch">${t.exch}${t.sector?` · ${t.sector}`:''}</span>
    </div>
  `).join('');
  dd.classList.add('show');
  acHighlightIdx = -1;
}
function handleTickerKey(e){
  const dd = document.getElementById('acDropdown');
  const items = dd.querySelectorAll('.ac-item');
  if(!dd.classList.contains('show')||items.length===0) return;
  if(e.key==='ArrowDown'){
    e.preventDefault();
    acHighlightIdx = (acHighlightIdx+1)%items.length;
    items.forEach((it,i)=>it.classList.toggle('highlight',i===acHighlightIdx));
  } else if(e.key==='ArrowUp'){
    e.preventDefault();
    acHighlightIdx = acHighlightIdx<=0 ? items.length-1 : acHighlightIdx-1;
    items.forEach((it,i)=>it.classList.toggle('highlight',i===acHighlightIdx));
  } else if(e.key==='Enter'&&acHighlightIdx>=0){
    e.preventDefault();
    items[acHighlightIdx].click();
  } else if(e.key==='Escape'){
    dd.classList.remove('show');
  }
}
function selectTicker(ticker){
  document.getElementById('tickerInp').value = ticker;
  document.getElementById('acDropdown').classList.remove('show');
}

/* ══════════════════════════════════════
   FETCH MODELS
══════════════════════════════════════ */
async function fetchModelsFromAPI(){
  const key=getKeys().openrouter;
  document.getElementById('msList').innerHTML=`
    <div class="ms-loading">
      <div class="ms-spin">⟳</div>
      <div style="margin-top:10px;font-size:13px">OpenRouter'dan modeller çekiliyor...</div>
    </div>`;
  try{
    const headers={'Content-Type':'application/json'};
    if(key) headers['Authorization']=`Bearer ${key}`;
    const res = await fetch('https://openrouter.ai/api/v1/models',{headers});
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allModels = (data.data||[]).filter(m=>m.id&&m.name).sort((a,b)=>{
      const af=a.id.endsWith(':free'),bf=b.id.endsWith(':free');
      if(af&&!bf) return -1; if(!af&&bf) return 1;
      return (a.name||'').localeCompare(b.name||'');
    });
    localStorage.setItem('bai_cached_models',JSON.stringify(allModels));
    buildProviderFilters();
    renderModelList();
    updateStats();
    toast(`${allModels.length} model yüklendi ✓`,'ok');
  } catch(e){
    document.getElementById('msList').innerHTML=`<div class="ms-empty">❌ Modeller yüklenemedi: ${e.message}<br><br>Ayarlardan OpenRouter API Key ekleyin.</div>`;
    toast('Model yüklenemedi!','fail');
  }
}

function renderModelListEmpty(){
  document.getElementById('msList').innerHTML=`
    <div class="ms-empty">
      🔑 OpenRouter API Key'i Ayarlar'dan girin<br><br>
      <span style="font-size:11px;color:var(--muted)">openrouter.ai → ücretsiz hesap açabilirsiniz</span>
    </div>`;
}

/* ══════════════════════════════════════
   PROVIDER FILTER
