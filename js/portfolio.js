function loadAlarmLog(){
  try{ alarmLog = JSON.parse(localStorage.getItem('bai_alarm_log')||'[]'); }catch{ alarmLog=[]; }
  renderAlarmLog();
}
function saveAlarmLog(){
  localStorage.setItem('bai_alarm_log', JSON.stringify(alarmLog));
}
function clearAlarmLog(){
  alarmLog = [];
  saveAlarmLog();
  renderAlarmLog();
  toast('Alarm logu temizlendi','ok');
}
function renderAlarmLog(){
  const el = document.getElementById('alarmLogEl');
  if(!el) return;
  if(!alarmLog.length){
    el.innerHTML = '<div style="color:var(--muted2);padding:6px 0">Henüz tetiklenen alarm yok.</div>';
    return;
  }
  el.innerHTML = alarmLog.slice(0,20).map(entry => {
    const d = new Date(entry.ts);
    const timeStr = d.toLocaleDateString('tr-TR') + ' ' + d.toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'});
    const prioColor = entry.priority==='kritik' ? 'var(--red)' : entry.priority==='bilgi' ? 'var(--muted)' : '#60a5fa';
    return `<div style="display:flex;gap:10px;align-items:center;padding:5px 8px;background:var(--bg3);border-radius:7px;margin-bottom:4px;border-left:3px solid ${prioColor}">
      <div style="font-weight:800;font-size:11px;min-width:72px;font-family:'JetBrains Mono',monospace">${entry.ticker}</div>
      <div style="flex:1;font-size:10px;color:var(--muted2)">${entry.op} ${entry.target} → Fiyat: <strong>${entry.price}</strong></div>
      <div style="font-size:9px;color:var(--muted);white-space:nowrap">${timeStr}</div>
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   v7.3 — DEMO MODU
══════════════════════════════════════ */
function toggleDemoMode(enabled){
  demoMode = enabled;
  localStorage.setItem('bai_demo', enabled ? '1' : '0');
  const badge = document.getElementById('demoModeBadge');
  if(badge) badge.style.display = enabled ? 'inline-block' : 'none';
  toast(enabled ? '🧪 Demo modu etkin — Yalnızca THYAO/GARAN/EREGL analiz edilebilir' : 'Demo modu kapatıldı', enabled ? 'warn' : 'ok');
  // Topbar'da demo rozetini göster
  const tb = document.getElementById('demoTopBadge');
  if(tb) tb.style.display = enabled ? 'inline-block' : 'none';
}
function loadDemoMode(){
  demoMode = localStorage.getItem('bai_demo') === '1';
  const chk = document.getElementById('demoModeChk');
  if(chk) chk.checked = demoMode;
  const badge = document.getElementById('demoModeBadge');
  if(badge) badge.style.display = demoMode ? 'inline-block' : 'none';
  const tb = document.getElementById('demoTopBadge');
  if(tb) tb.style.display = demoMode ? 'inline-block' : 'none';
}

/* ══════════════════════════════════════
   v7.3 — İZLEME LİSTESİ (WATCHLIST)
══════════════════════════════════════ */
function loadWatchlist(){
  try{ watchlist = JSON.parse(localStorage.getItem('bai_watchlist')||'[]'); }catch{ watchlist=[]; }
}
function saveWatchlist(){
  localStorage.setItem('bai_watchlist', JSON.stringify(watchlist));
}
function addToWatchlist(ticker, note){
  ticker = ticker || (document.getElementById('wlTicker')?.value.trim().toUpperCase());
  note   = note   || (document.getElementById('wlNote')?.value.trim() || '');
  if(!ticker){ toast('Sembol gir!','fail'); return; }
  if(watchlist.find(w=>w.ticker===ticker)){ toast(`${ticker} zaten listede`,'fail'); return; }
  watchlist.push({ ticker, note, addedAt: new Date().toISOString() });
  saveWatchlist();
  renderWatchlist();
  if(document.getElementById('wlTicker')) document.getElementById('wlTicker').value='';
  if(document.getElementById('wlNote'))   document.getElementById('wlNote').value='';
  toast(`${ticker} izleme listesine eklendi`,'ok');
}
function removeFromWatchlist(ticker){
  watchlist = watchlist.filter(w=>w.ticker!==ticker);
  saveWatchlist();
  renderWatchlist();
}
function addCurrentToWatchlist(){
  if(!currentRecord){ toast('Önce analiz yap!','fail'); return; }
  addToWatchlist(currentRecord.ticker, '');
}
function renderWatchlist(){
  const el = document.getElementById('watchlistEl');
  if(!el) return;
  if(!watchlist.length){
    el.innerHTML = '<div style="font-size:13px;color:var(--muted2);text-align:center;padding:40px 0"><div style="font-size:32px;margin-bottom:8px">👁️</div>Henüz izleme listesi boş.</div>';
    return;
  }
  el.innerHTML = watchlist.map(w=>`
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:14px;padding:14px 16px;margin-bottom:8px;display:flex;align-items:center;gap:12px">
      <div style="flex:1">
        <div style="font-weight:800;font-size:14px;font-family:'JetBrains Mono',monospace">${w.ticker}</div>
        ${w.note ? `<div style="font-size:11px;color:var(--muted2);margin-top:2px">${w.note}</div>` : ''}
        <div style="font-size:10px;color:var(--muted);margin-top:3px">${new Date(w.addedAt).toLocaleDateString('tr-TR')}</div>
      </div>
      <button class="btn-start" style="padding:8px 14px;font-size:11px;min-width:unset" onclick="analyzeFromWatchlist('${w.ticker}')">⚡ Analiz Et</button>
      <button class="btn-save" style="padding:8px 10px;background:var(--bg3);color:var(--red);border:1px solid var(--red-border)" onclick="removeFromWatchlist('${w.ticker}')">✕</button>
    </div>
  `).join('');
}

// v7.3 -- Watchlist real-time price fetch
async function fetchWatchlistPrices(){
  if(!watchlist || watchlist.length === 0) return;
  for(const item of watchlist){
    try{
      const mkt = await fetchMarket(item.ticker);
      if(mkt && mkt.price > 0){
        item.lastPrice = mkt.price;
        item.lastChange = mkt.changePct;
        item.lastUpdate = new Date().toISOString();
      }
    }catch(e){ /* silent fail */ }
  }
  renderWatchlist();
}

function refreshWatchlist(){
  fetchWatchlistPrices();
  toast('Fiyatlar guncellendi','ok');
}

function analyzeFromWatchlist(ticker){
  document.getElementById('tickerInp').value = ticker;
  gv('home');
  setTimeout(startAnalysis, 200);
}
function initCostTracker(){
  const saved=localStorage.getItem('bai_token_log');
  if(saved){ try{ tokenLog=JSON.parse(saved); }catch{} }
  const savedBudget=localStorage.getItem('bai_budget');
  if(savedBudget) budgetLimit=parseFloat(savedBudget)||1.0;
  // session cost = sum of today's entries
  const today=new Date().toDateString();
  sessionCost=tokenLog.filter(l=>new Date(l.date).toDateString()===today).reduce((s,l)=>s+l.cost,0);
}

function logToken(ticker,modelId,modelName,promptTokens,completionTokens,modelPricing){
  const pIn=parseFloat(modelPricing?.prompt||'0');
  const pOut=parseFloat(modelPricing?.completion||'0');
  const cost=(promptTokens*pIn)+(completionTokens*pOut);
  const entry={ticker,modelId,modelName,promptTokens,completionTokens,totalTokens:promptTokens+completionTokens,cost,date:new Date().toISOString()};
  tokenLog.unshift(entry);
  if(tokenLog.length>500) tokenLog.pop();
  sessionCost+=cost;
  localStorage.setItem('bai_token_log',JSON.stringify(tokenLog));
  renderCostBadge();
  // Budget alert
  if(budgetLimit>0&&sessionCost>=budgetLimit*0.9&&sessionCost<budgetLimit){
    pushNotif('warn','💸 Bütçe Limitine Yaklaşıyorsun!',`Günlük harcaman $${sessionCost.toFixed(4)} — limitin $${budgetLimit.toFixed(2)}`);
  }
  if(budgetLimit>0&&sessionCost>=budgetLimit){
    pushNotif('err','🛑 Bütçe Limitini Aştın!',`Günlük harcaman $${sessionCost.toFixed(4)} limitini aştı!`);
  }
}

function renderCostBadge(){
  updateStats();
}

function renderCostTracker(){
  const el=document.getElementById('costTrackerView');
  if(!el) return;
  const today=new Date().toDateString();
  const todayLog=tokenLog.filter(l=>new Date(l.date).toDateString()===today);
  const totalTodayCost=todayLog.reduce((s,l)=>s+l.cost,0);
  const totalTokensToday=todayLog.reduce((s,l)=>s+l.totalTokens,0);
  const allTimeCost=tokenLog.reduce((s,l)=>s+l.cost,0);
  const budgetPct=budgetLimit>0?Math.min(100,(totalTodayCost/budgetLimit)*100):0;
  const barClass=budgetPct<60?'low':budgetPct<85?'med':'high';
  const remaining=Math.max(0,budgetLimit-totalTodayCost);

  el.innerHTML=`
    <div class="cost-tracker">
      <div class="ct-header">
        <div class="ct-header-left">
          <span style="font-size:20px">💳</span>
          <span class="ct-header-title">Oturum Harcaması</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:4px">
          <span class="ct-total-cost">$${totalTodayCost.toFixed(4)}</span>
          <span class="ct-session-label">bugün</span>
        </div>
        <button class="ct-reset-btn" onclick="resetCostLog()">Sıfırla</button>
      </div>

      <div class="cost-chips">
        <div class="cost-chip">
          <div class="cc-label">Bugünkü Token</div>
          <div class="cc-val">${fmtNum(totalTokensToday)}</div>
          <div class="cc-sub">${todayLog.length} API çağrısı</div>
        </div>
        <div class="cost-chip">
          <div class="cc-label">Tüm Zamanlar</div>
          <div class="cc-val">$${allTimeCost.toFixed(4)}</div>
          <div class="cc-sub">${tokenLog.length} toplam çağrı</div>
        </div>
        <div class="cost-chip">
          <div class="cc-label">Kalan Bütçe</div>
          <div class="cc-val" style="color:${budgetPct>85?'var(--red)':budgetPct>60?'var(--amber)':'var(--green)'}">$${remaining.toFixed(4)}</div>
          <div class="cc-sub">/ $${budgetLimit.toFixed(2)} limit</div>
        </div>
      </div>

      <div class="budget-section">
        <div class="budget-label">
          <span>Günlük Bütçe Kullanımı</span>
          <span>${budgetPct.toFixed(1)}%</span>
        </div>
        <div class="budget-bar-wrap">
          <div class="budget-bar-fill ${barClass}" style="width:${budgetPct}%"></div>
        </div>
        <div class="budget-remaining">${remaining<0.001?'⚠️ Bütçe tükendi!':'✓ '+remaining.toFixed(4)+' $ harcama hakkı kaldı'}</div>
        <div class="budget-set">
          <span style="font-size:12px;color:var(--muted2)">Günlük Limit:</span>
          <input class="budget-inp" id="budgetInp" type="number" step="0.1" min="0.1" value="${budgetLimit}" placeholder="1.00">
          <button class="budget-set-btn" onclick="saveBudget()">Kaydet</button>
        </div>
      </div>
    </div>

    <div class="cost-tracker" style="margin-top:0">
      <div class="ct-header">
        <div class="ct-header-left">
          <span style="font-size:16px">📊</span>
          <span class="ct-header-title">Token Log</span>
        </div>
        <span style="font-size:11px;color:var(--muted2)">Son ${Math.min(tokenLog.length,50)} kayıt</span>
      </div>
      ${tokenLog.length===0
        ? '<div class="tl-empty">Henüz token kullanımı yok.<br>Analiz yap ve burada takip et!</div>'
        : `<div class="tl-header">
            <span>Model</span>
            <span style="text-align:right">Girdi</span>
            <span style="text-align:right">Çıktı</span>
            <span style="text-align:right">Toplam</span>
            <span style="text-align:right">Maliyet</span>
          </div>
          <div class="token-log">
            ${tokenLog.slice(0,50).map(l=>{
              const meta=getProviderMeta(l.modelId);
              return `<div class="tl-row">
                <div class="tl-model">
                  <span class="tl-model-icon">${meta.icon}</span>
                  <div>
                    <div style="font-size:11px;font-weight:700;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.modelName}</div>
                    <div class="tl-ticker">${l.ticker} · ${new Date(l.date).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</div>
                  </div>
                </div>
                <span class="tl-num">${fmtNum(l.promptTokens)}</span>
                <span class="tl-num">${fmtNum(l.completionTokens)}</span>
                <span class="tl-num">${fmtNum(l.totalTokens)}</span>
                <span class="tl-cost">${l.cost<0.0001?'<$0.0001':'$'+l.cost.toFixed(4)}</span>
              </div>`;
            }).join('')}
          </div>`
      }
    </div>
  `;
}

function saveBudget(){
  const v=parseFloat(document.getElementById('budgetInp')?.value||'1');
  budgetLimit=isNaN(v)?1:Math.max(0.01,v);
  localStorage.setItem('bai_budget',budgetLimit.toString());
  renderCostTracker();
  toast(`Günlük bütçe $${budgetLimit.toFixed(2)} olarak ayarlandı ✓`,'ok');
}

function resetCostLog(){
  if(!confirm('Token logunu sıfırlamak istediğine emin misin?')) return;
  tokenLog=[];sessionCost=0;
  localStorage.removeItem('bai_token_log');
  renderCostTracker();
  toast('Maliyet logu sıfırlandı','ok');
}

/* ══════════════════════════════════════
   MAIN ANALYSIS
══════════════════════════════════════ */
function toggleFavorite(){
  if(!currentRecord) return;
  const ticker=currentRecord.ticker;
  const idx=favorites.findIndex(f=>f.ticker===ticker);
  if(idx>=0){
    favorites.splice(idx,1);
    toast(`${ticker} favorilerden çıkarıldı`,'ok');
  } else {
    favorites.push({
      ticker,
      name:currentRecord.market.name,
      consensus:currentRecord.consensus,
      date:currentRecord.date,
    });
    toast(`${ticker} favorilere eklendi ✓`,'ok');
  }
  localStorage.setItem('bai_favorites',JSON.stringify(favorites));
  updateFavButton();
  updateStats();
  renderFavorites();
}

function updateFavButton(){
  const btn=document.getElementById('btnFav');
  if(!currentRecord){ btn.classList.remove('active'); return; }
  const isFav=favorites.some(f=>f.ticker===currentRecord.ticker);
  btn.classList.toggle('active',isFav);
  btn.innerHTML=isFav?'⭐ Favorilerden Çıkar':'⭐ Favorilere Ekle';
}

function removeFavorite(ticker){
  favorites=favorites.filter(f=>f.ticker!==ticker);
  localStorage.setItem('bai_favorites',JSON.stringify(favorites));
  updateStats();
  renderFavorites();
  toast(`${ticker} favorilerden çıkarıldı`,'ok');
}

function renderFavorites(){
  const el=document.getElementById('favGrid');
  if(!el) return;
  if(favorites.length===0){
    el.innerHTML='<div class="empty"><div class="empty-ico">⭐</div><div>Henüz favori hisse yok.<br>Yukarıdaki alandan ekleyebilirsin!</div></div>';
    el.style.display='block';
    return;
  }
  el.className='fav-grid';
  el.innerHTML=favorites.map(f=>`
    <div class="fav-card" onclick="analyzeFavorite('${f.ticker}')">
      <div class="fav-ticker">${f.ticker}</div>
      <div class="fav-name">${f.name||f.ticker}</div>
      ${f.note ? `<div style="font-size:11px;color:var(--muted2);margin-bottom:6px;font-style:italic">${f.note}</div>` : ''}
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        ${f.consensus&&f.consensus!=='—'?`<span class="hi-cbadge cb-${f.consensus}" style="font-size:10px;padding:2px 8px">${f.consensus}</span>`:''}
        <div class="fav-last">${new Date(f.date).toLocaleDateString('tr-TR',{day:'2-digit',month:'short'})}</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn-start" style="flex:1;padding:7px 10px;font-size:11px;min-width:unset" onclick="event.stopPropagation();analyzeFavorite('${f.ticker}')">⚡ Analiz Et</button>
        <div class="fav-remove" onclick="event.stopPropagation();removeFavorite('${f.ticker}')" style="position:static;opacity:1;padding:7px 10px">✕</div>
      </div>
    </div>
  `).join('');
}

function analyzeFavorite(ticker){
  gv('home');
  document.getElementById('tickerInp').value=ticker;
  startAnalysis();
}

/* ══════════════════════════════════════
   HISTORY
══════════════════════════════════════ */
function getHist(){ try{ return JSON.parse(localStorage.getItem('bai_hist')||'[]'); }catch{ return []; } }
function saveHist(r){
  const h=getHist();
  const sanitized = {
    ...r,
    market: r?.market ? { ...r.market, ohlcv: undefined } : r.market,
  };
  h.unshift(sanitized);
  if(h.length>200) h.pop();
  localStorage.setItem('bai_hist',JSON.stringify(h));
}
function clearHist(){ if(!confirm('Geçmişi silmek istediğine emin misin?')) return; localStorage.removeItem('bai_hist'); renderHist(); updateStats(); toast('Geçmiş temizlendi','ok'); }
function renderHist(){
  const h=getHist(),el=document.getElementById('histList');
  if(!h.length){
    el.innerHTML='<div class="empty"><div class="empty-ico">📭</div><div>Henüz analiz yok.<br>Ana sayfadan bir hisse analiz et!</div></div>';
    return;
  }
  el.innerHTML=h.map(r=>`
    <div class="hist-item" onclick="showHistDetail(${r.id})">
      <div class="hi-ticker">${r.ticker}</div>
      <div>
        <div style="font-size:13px;font-weight:700">${r.name||r.ticker}</div>
        <div class="hi-meta">${(r.selectedModels||Object.keys(r.results||{})).map(id=>getProviderMeta(id).icon).join(' ')}</div>
      </div>
      <div style="flex:1"></div>
      <div class="hi-meta">${new Date(r.date).toLocaleDateString('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
      <span class="hi-cbadge cb-${r.consensus}">${r.consensus}</span>
    </div>
  `).join('');
}
function showHistDetail(id){
  const r=getHist().find(x=>x.id===id); if(!r) return;
  currentRecord=r;
  gv('home');
  document.getElementById('resultsWrap').style.display='block';
  document.getElementById('progCard').style.display='none';
  renderResults(r);
  updateFavButton();
}

/* ══════════════════════════════════════
   NOTIFICATIONS
══════════════════════════════════════ */
function pushNotif(type,title,msg){
  const area=document.getElementById('notifArea');
  const id=++notifId;
  const div=document.createElement('div');
  div.className=`notif ${type}`;
  div.id='notif-'+id;
  div.innerHTML=`
    <span class="notif-icon">${type==='warn'?'⚠️':'❌'}</span>
    <div class="notif-body">
      <div class="notif-title">${title}</div>
      <div class="notif-msg">${msg.replace(/\n/g,'<br>')}</div>
      <button style="margin-top:6px;font-size:11px;color:var(--blue);background:none;border:none;cursor:pointer;font-family:inherit;font-weight:700;padding:0" onclick="gv('settings')">⚙️ Ayarlara Git</button>
    </div>
    <button class="notif-close" onclick="closeNotif(${id})">✕</button>
  `;
  area.appendChild(div);
  setTimeout(()=>closeNotif(id),12000);
}
function closeNotif(id){ const el=document.getElementById('notif-'+id); if(el) el.remove(); }

/* ══════════════════════════════════════
   PORTFOLIO MINI TRACKER
══════════════════════════════════════ */
function savePortfolio(){ localStorage.setItem('bai_portfolio', JSON.stringify(portfolio)); }

function getLatestPriceForTicker(ticker){
  if(currentRecord?.ticker === ticker && currentRecord?.market?.price) return currentRecord.market.price;
  const h = getHist();
  const rec = h.find(x => x.ticker === ticker && x.market?.price != null);
  return rec?.market?.price ?? null;
}

function addPortfolioItem(){
  const ticker = (document.getElementById('pfTicker')?.value || '').trim().toUpperCase();
  const lots = parseFloat(document.getElementById('pfLots')?.value || '0');
  const avgCost = parseFloat(document.getElementById('pfAvg')?.value || '0');
  if(!ticker || !(lots > 0) || !(avgCost > 0)){ toast('Portföy için geçerli değerler gir', 'fail'); return; }
  portfolio.push({ id: Date.now(), ticker, lots, avgCost, createdAt: new Date().toISOString() });
  savePortfolio();
  renderPortfolio();
  toast(`${ticker} portföye eklendi`, 'ok');
}

function quickAddCurrentToPortfolio(){
  if(!currentRecord){ toast('Önce bir hisse analiz et', 'fail'); return; }
  const ticker = currentRecord.ticker;
  const price = currentRecord.market?.price || 0;
  if(!(price > 0)){ toast('Fiyat verisi bulunamadı', 'fail'); return; }
  portfolio.push({ id: Date.now(), ticker, lots: 1, avgCost: price, createdAt: new Date().toISOString() });
  savePortfolio();
  renderPortfolio();
  toast(`${ticker} 1 lot olarak eklendi`, 'ok');
}

function removePortfolioItem(id){
  portfolio = portfolio.filter(p => p.id !== id);
  savePortfolio();
  renderPortfolio();
}

function clearPortfolio(){
  if(!confirm('Portföyü temizlemek istediğine emin misin?')) return;
  portfolio = [];
  savePortfolio();
  renderPortfolio();
}

function renderPortfolio(){
  const listEl = document.getElementById('portfolioList');
  const sumEl = document.getElementById('portfolioSummary');
  if(!listEl || !sumEl) return;
  if(!portfolio.length){
    sumEl.innerHTML = '<span style="color:var(--muted2)">Portföy boş.</span>';
    listEl.innerHTML = '';
    return;
  }
  let totalCost = 0, totalValue = 0;
  listEl.innerHTML = portfolio.map(p=>{
    const px = getLatestPriceForTicker(p.ticker);
    const cost = p.lots * p.avgCost;
    const val = px != null ? p.lots * px : null;
    const pl = val != null ? (val - cost) : null;
    totalCost += cost;
    if(val != null) totalValue += val;
    const plCls = pl == null ? 'tech-neut' : pl >= 0 ? 'tech-bull' : 'tech-bear';
    return `<div style="background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-top:8px;display:flex;gap:10px;align-items:center">
      <div style="min-width:96px;font-family:'JetBrains Mono',monospace;font-weight:800">${p.ticker}</div>
      <div style="font-size:11px;color:var(--muted2);flex:1">${p.lots} lot · Ort ${p.avgCost}</div>
      <div style="font-size:11px;color:var(--muted2)">Anlık: ${px != null ? px : 'N/A'}</div>
      <div class="${plCls}" style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:800;min-width:110px;text-align:right">${pl != null ? (pl>=0?'+':'') + pl.toFixed(2) : 'N/A'}</div>
      <button class="btn-save" style="padding:6px 10px" onclick="removePortfolioItem(${p.id})">Sil</button>
    </div>`;
  }).join('');
  const totalPl = totalValue - totalCost;
  const totalCls = totalPl >= 0 ? 'var(--green)' : 'var(--red)';
  sumEl.innerHTML = `Toplam Maliyet: <strong>${totalCost.toFixed(2)}</strong> · Güncel Değer: <strong>${totalValue.toFixed(2)}</strong> · P/L: <strong style="color:${totalCls}">${totalPl>=0?'+':''}${totalPl.toFixed(2)}</strong>`;
}

/* ══════════════════════════════════════
   PRICE ALERTS
══════════════════════════════════════ */
function savePriceAlerts(){ localStorage.setItem('bai_price_alerts', JSON.stringify(priceAlerts)); }

function requestNotificationPermission(){
  if(!('Notification' in window)){ toast('Tarayıcı bildirim desteği yok', 'fail'); return; }
  Notification.requestPermission().then(p=>{
    toast(p === 'granted' ? 'Bildirim izni verildi' : 'Bildirim izni reddedildi', p === 'granted' ? 'ok' : 'fail');
  });
}

function addPriceAlert(){
  const ticker = (document.getElementById('alTicker')?.value || '').trim().toUpperCase();
  const op = document.getElementById('alOp')?.value || '>=';
  const target = parseFloat(document.getElementById('alPrice')?.value || '0');
  const rsiMode = document.getElementById('alRsiMode')?.value || 'any';
  const volMode = document.getElementById('alVolMode')?.value || 'any';
  const priority = document.getElementById('alPriority')?.value || 'normal';
  if(!ticker || !(target > 0)){ toast('Geçerli alarm değeri gir', 'fail'); return; }
  priceAlerts.push({ id: Date.now(), ticker, op, target, rsiMode, volMode, priority, enabled: true, lastTriggered: 0 });
  savePriceAlerts();
  renderPriceAlerts();
  toast(`${ticker} alarmı eklendi`, 'ok');
}

function togglePriceAlert(id){
  priceAlerts = priceAlerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
  savePriceAlerts();
  renderPriceAlerts();
}

function removePriceAlert(id){
  priceAlerts = priceAlerts.filter(a => a.id !== id);
  savePriceAlerts();
  renderPriceAlerts();
}

function clearPriceAlerts(){
  if(!confirm('Tüm alarmlar silinsin mi?')) return;
  priceAlerts = [];
  savePriceAlerts();
  renderPriceAlerts();
}

function renderPriceAlerts(){
  const el = document.getElementById('alertsList');
  if(!el) return;
  if(!priceAlerts.length){
    el.innerHTML = '<div style="font-size:12px;color:var(--muted2)">Kayıtlı alarm yok.</div>';
    return;
  }
  el.innerHTML = priceAlerts.map(a=>`
    <div style="background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-top:8px;display:flex;gap:10px;align-items:center">
      <div style="min-width:96px;font-family:'JetBrains Mono',monospace;font-weight:800">${a.ticker}</div>
      <div style="font-size:12px;color:var(--muted2);flex:1">
        Koşul: Fiyat ${a.op} ${a.target} · RSI ${a.rsiMode || 'any'} · Hacim ${a.volMode || 'any'}
        <span style="margin-left:6px;padding:1px 7px;border-radius:5px;font-size:10px;font-weight:800;${a.priority==='kritik'?'background:rgba(239,68,68,0.12);color:var(--red);border:1px solid rgba(239,68,68,0.25)':a.priority==='bilgi'?'background:rgba(148,163,184,0.12);color:var(--muted);border:1px solid rgba(148,163,184,0.25)':'background:rgba(59,130,246,0.12);color:#60a5fa;border:1px solid rgba(59,130,246,0.25)'}">
          ${a.priority==='kritik'?'🔴 KRİTİK':a.priority==='bilgi'?'⚪ BİLGİ':'🔵 NORMAL'}
        </span>
      </div>
      <button class="btn-save" style="padding:6px 10px;background:${a.enabled?'var(--green)':'var(--bg4)'};color:${a.enabled?'#000':'var(--text)'}" onclick="togglePriceAlert(${a.id})">${a.enabled?'Açık':'Kapalı'}</button>
      <button class="btn-save" style="padding:6px 10px" onclick="removePriceAlert(${a.id})">Sil</button>
    </div>
  `).join('');
}

let _alertCheckRunning = false;
let alarmLog = []; // v7.3 — Tetiklenmiş alarm logu (max 50)
async function checkPriceAlerts(){
  if(_alertCheckRunning) return;
  const enabled = priceAlerts.filter(a => a.enabled);
  if(!enabled.length) return;
  _alertCheckRunning = true;
  for(const alert of enabled){
    try{
      const m = await fetchMarket(alert.ticker);
      const px = m?.price;
      if(!(px > 0)) continue;
      const hit = alert.op === '>=' ? px >= alert.target : px <= alert.target;
      const t = m?.technical || {};
      const rsi = t.rsi14;
      const volRegime = t.volRegime;
      const rsiOk = alert.rsiMode === 'any'
        || (alert.rsiMode === 'oversold' && rsi != null && rsi <= 30)
        || (alert.rsiMode === 'overbought' && rsi != null && rsi >= 70);
      const volOk = alert.volMode === 'any'
        || (alert.volMode === 'high' && volRegime === 'Yüksek')
        || (alert.volMode === 'normal_or_high' && (volRegime === 'Yüksek' || volRegime === 'Normal'));
      const now = Date.now();
      const cooldownMs = 30 * 60 * 1000;
      if(hit && rsiOk && volOk && (now - (alert.lastTriggered || 0) > cooldownMs)){
        const msg = `${alert.ticker} fiyatı ${px} oldu (koşul ${alert.op} ${alert.target} | RSI:${rsi ?? 'N/A'} | Hacim:${volRegime ?? 'N/A'})`;
        pushNotif('warn','🔔 Fiyat Alarmı', msg);
        toast(`Alarm: ${alert.ticker} ${px}`, 'ok');
        if('Notification' in window && Notification.permission === 'granted'){
          new Notification('AI Borsa Alarm', { body: msg });
        }
        priceAlerts = priceAlerts.map(a => a.id === alert.id ? { ...a, lastTriggered: now } : a);
        savePriceAlerts();
        renderPriceAlerts();
        // v7.3 — Log kaydı
        alarmLog.unshift({ ticker: alert.ticker, price: px, target: alert.target, op: alert.op,
          priority: alert.priority || 'normal', ts: now });
        if(alarmLog.length > 50) alarmLog.splice(50);
        saveAlarmLog();
        renderAlarmLog();
      }
    }catch(e){}
  }
  _alertCheckRunning = false;
}

/* ══════════════════════════════════════
   UTILS
══════════════════════════════════════ */
function fmtNum(n){ if(n==null||n===undefined||isNaN(n)) return '—'; n=+n; if(n>=1e9) return (n/1e9).toFixed(1)+'B'; if(n>=1e6) return (n/1e6).toFixed(1)+'M'; if(n>=1e3) return (n/1e3).toFixed(1)+'K'; return n.toString(); }
function toast(msg,type=''){
  const el=document.getElementById('toast');
  el.textContent=msg; el.className='on '+type;
  clearTimeout(toastTmr); toastTmr=setTimeout(()=>el.className='',3000);
}

