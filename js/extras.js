/* ══════════════════════════════════════
   MARKET TOGGLE
══════════════════════════════════════ */
function setMarket(market){
  currentMarket = market;
  localStorage.setItem('bai_market', market);
  document.getElementById('mktGlobal').classList.toggle('active', market==='global');
  document.getElementById('mktBist').classList.toggle('active', market==='bist');
  const inp = document.getElementById('tickerInp');
  inp.placeholder = market==='global'
    ? 'Global hisse sembolü (AAPL, MSFT, NVDA...)'
    : 'BIST100 hissesi (THYAO.IS, GARAN.IS...)';
  renderQuickTickers();
  renderBistStatus(market);
}

/* BIST piyasa saati göstergesi (Pazartesi–Cuma 10:00–18:00 İstanbul) */
function renderBistStatus(market){
  const bar = document.getElementById('bistStatusBar');
  if(!bar) return;
  if(market !== 'bist'){
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'flex';
  const now = new Date();
  // İstanbul UTC+3
  const ist = new Date(now.toLocaleString('en-US', {timeZone:'Europe/Istanbul'}));
  const day = ist.getDay(); // 0=Pazar, 6=Cumartesi
  const h = ist.getHours();
  const m = ist.getMinutes();
  const totalMin = h*60+m;
  const isWeekday = day>=1 && day<=5;
  const isOpen = isWeekday && totalMin>=600 && totalMin<1080; // 10:00–18:00
  const timeStr = ist.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'});

  bar.className = `bist-status-bar ${isOpen?'open':'closed'}`;
  const statusText = document.getElementById('bistStatusText');
  const statusTime = document.getElementById('bistStatusTime');
  if(isOpen){
    statusText.textContent = '🟢 BIST Açık — Borsa İstanbul işlem görüyor';
    statusTime.textContent = `İstanbul ${timeStr} · 18:00'e kadar`;
  } else if(!isWeekday){
    statusText.textContent = '⏸️ BIST Kapalı — Hafta sonu';
    statusTime.textContent = `İstanbul ${timeStr}`;
  } else if(totalMin < 600){
    statusText.textContent = '⏸️ BIST Kapalı — Açılışa kalmış';
    const dk = 600 - totalMin;
    statusTime.textContent = `Açılışa ${Math.floor(dk/60)}s ${dk%60}dk · İstanbul ${timeStr}`;
  } else {
    statusText.textContent = '⏸️ BIST Kapalı — Seans sona erdi';
    statusTime.textContent = `İstanbul ${timeStr} · Yarın 10:00`;
  }
}

function renderQuickTickers(){
  const el = document.getElementById('quickTickers');
  if(!el) return;
  const market = currentMarket;
  const tickers = QUICK_TICKERS[market] || [];
  el.innerHTML = tickers.map(t=>`
    <span class="qticker ${market}" onclick="selectTicker('${t.t}')" title="${t.t}">
      ${t.s?`<span style="font-size:11px">${t.s}</span> `:''}${t.t.replace('.IS','').replace('.E','')} <span style="font-size:9px;opacity:.6;font-family:'Syne',sans-serif;font-weight:400">${t.l}</span>
    </span>
  `).join('');
  const gb = document.getElementById('mktGlobal');
  const bb = document.getElementById('mktBist');
  if(gb) gb.classList.toggle('active', market==='global');
  if(bb) bb.classList.toggle('active', market==='bist');
  renderBistStatus(market);
}

/* ══════════════════════════════════════
   CHANGELOG
══════════════════════════════════════ */
function renderChangelog(){
  const el = document.getElementById('changelogList');
  if(!el) return;
  el.innerHTML = CHANGELOG.map(v=>`
    <div class="cl-version-row ${v.current?'current':''}" onclick="showVersionDetail('${v.ver}')">
      <div class="cl-ver-num ${v.current?'current':''}">${v.ver}</div>
      <div class="cl-ver-date">${v.date}</div>
      <div class="cl-ver-tags">
        ${v.current?'<span class="cl-tag cl-tag-feat">Güncel</span>':''}
        ${v.tags.includes('feat')?'<span class="cl-tag cl-tag-feat">Yeni</span>':''}
        ${v.tags.includes('fix')?'<span class="cl-tag cl-tag-fix">Düzeltme</span>':''}
        ${v.tags.includes('perf')?'<span class="cl-tag cl-tag-perf">İyileştirme</span>':''}
      </div>
      <div class="cl-ver-summary">${v.summary}</div>
      <div class="cl-ver-arrow">›</div>
    </div>
  `).join('');
}

function showVersionDetail(ver){
  const v = CHANGELOG.find(c=>c.ver===ver);
  if(!v) return;
  const s = v.sections;
  const sectionHtml = (items, cls, icon, label) => {
    if(!items||!items.length) return '';
    return `<div class="cl-section">
      <div class="cl-section-title">
        <span>${icon}</span>
        <span style="color:${cls==='feat'?'var(--green)':cls==='fix'?'#8b9cf8':cls==='perf'?'var(--amber)':'var(--red)'}">${label}</span>
      </div>
      ${items.map(it=>`
        <div class="cl-item ${cls}">
          <span class="cl-item-icon">${cls==='feat'?'✨':cls==='fix'?'🔧':cls==='perf'?'⚡':'🗑️'}</span>
          <div class="cl-item-text">${it.text}</div>
        </div>
      `).join('')}
    </div>`;
  };

  const modal = document.createElement('div');
  modal.className = 'cl-modal-overlay';
  modal.id = 'clModal';
  modal.onclick = e=>{ if(e.target===modal) closeVersionDetail(); };
  modal.innerHTML = `
    <div class="cl-modal">
      <div class="cl-modal-head">
        <div>
          <div class="cl-modal-ver" style="color:${v.current?'var(--green)':'var(--text)'}">${v.ver}</div>
          <div class="cl-modal-date">${v.date}${v.current?' · Güncel Sürüm':''}</div>
        </div>
        <div style="flex:1"></div>
        <div class="cl-modal-close" onclick="closeVersionDetail()">✕</div>
      </div>
      <div class="cl-modal-body">
        <div style="font-size:13px;font-weight:700;color:var(--muted2);margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid var(--border)">${v.summary}</div>
        ${sectionHtml(s.features,'feat','✨','Yeni Özellikler')}
        ${sectionHtml(s.improvements,'perf','⚡','İyileştirmeler')}
        ${sectionHtml(s.fixes,'fix','🔧','Hata Düzeltmeleri')}
        ${sectionHtml(s.removals,'remove','🗑️','Kaldırılanlar')}
      </div>
    </div>`;
  document.body.appendChild(modal);
  // ESC to close
  const escHandler = e=>{ if(e.key==='Escape'){ closeVersionDetail(); document.removeEventListener('keydown',escHandler); } };
  document.addEventListener('keydown', escHandler);
}

function closeVersionDetail(){
  const m = document.getElementById('clModal');
  if(m) m.remove();
}

/* ══════════════════════════════════════
   EXTRA FEATURES TAB SWITCHER
══════════════════════════════════════ */
function switchExtraTab(name, el){
  document.querySelectorAll('.extra-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.extra-panel').forEach(p=>p.classList.remove('on'));
  el.classList.add('active');
  document.getElementById('extra-'+name).classList.add('on');
}

/* ══════════════════════════════════════
   HYBRID SCORE RENDERER
   Teknik %40 + Temel %40 + Makro %20
══════════════════════════════════════ */
function renderHybridScore(rec){
  const done = Object.values(rec.results).filter(r=>r.status==='ok');
  if(!done.length) return;

  const avgConf = rec.confidence;
  const consensus = rec.consensus;

  // Teknik skor: consensus gücüne ve güvene göre
  const recBonus = consensus==='AL'?85:consensus==='TUT'?60:consensus==='SAT'?30:50;
  const techScore = Math.round((recBonus*0.5)+(avgConf*0.5));

  // Temel skor: fundamentals içeren modellerin oranına göre
  const hasFund = done.filter(r=>r.fundamentals&&r.fundamentals!=='null').length;
  const fundRatio = done.length>0 ? hasFund/done.length : 0;
  const fundamentalScore = Math.round(45 + fundRatio*40 + (avgConf/100)*15);

  // Makro skor: haber sentiment ve genel trend
  const newsItems = rec.newsItems||[];
  const negCount = newsItems.filter(n=>n.type==='danger').length;
  const posCount = newsItems.filter(n=>n.type==='positive').length;
  const macroBase = 55 + posCount*8 - negCount*12;
  const macroScore = Math.min(95, Math.max(10, macroBase));

  // Genel toplam
  const total = Math.round(techScore*0.4 + fundamentalScore*0.4 + macroScore*0.2);

  const scoreColor = total>=70?'var(--green)':total>=45?'var(--amber)':'var(--red)';
  const scoreLabel = total>=75?'Güçlü':total>=60?'Olumlu':total>=45?'Nötr':total>=30?'Zayıf':'Riskli';

  // SVG ring
  const r=46; const circ=2*Math.PI*r;
  const dash = (total/100)*circ;

  document.getElementById('extra-hybrid').innerHTML=`
    <div class="hybrid-score-card">
      <div class="hs-title">🏆 Teknik + Temel Hibrit Puanlama</div>
      <div class="hs-ring-wrap">
        <div>
          <div class="hs-ring">
            <svg viewBox="0 0 110 110" width="110" height="110">
              <circle cx="55" cy="55" r="${r}" fill="none" stroke="var(--bg4)" stroke-width="10"/>
              <circle cx="55" cy="55" r="${r}" fill="none" stroke="${scoreColor}" stroke-width="10"
                stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"
                stroke-linecap="round" style="transition:stroke-dasharray .8s ease"/>
            </svg>
            <div class="hs-ring-center">
              <div class="hs-ring-score" style="color:${scoreColor}">${total}</div>
              <div class="hs-ring-label">/100</div>
            </div>
          </div>
          <div style="text-align:center;margin-top:6px;font-size:13px;font-weight:800;color:${scoreColor}">${scoreLabel}</div>
        </div>
        <div class="hs-bars">
          ${[
            {label:'Teknik Analiz',val:techScore,color:'var(--blue)',weight:'%40'},
            {label:'Temel Analiz',val:fundamentalScore,color:'var(--purple)',weight:'%40'},
            {label:'Makro / Gündem',val:macroScore,color:'var(--cyan)',weight:'%20'},
          ].map(b=>`
            <div class="hs-bar-item">
              <div class="hs-bar-label">
                <span class="hs-bar-name">${b.label} <span style="color:var(--muted);font-size:9px">(${b.weight})</span></span>
                <span class="hs-bar-val" style="color:${b.color}">${b.val}</span>
              </div>
              <div class="hs-bar-track">
                <div class="hs-bar-fill" style="width:${b.val}%;background:${b.color}"></div>
              </div>
            </div>
          `).join('')}
          <div style="margin-top:8px;font-size:11px;color:var(--muted2);line-height:1.6">
            ${total>=70?`✅ Güçlü alım sinyali. Teknik ve temel göstergeler genel olarak pozitif.`:
              total>=50?`⚠️ Karışık sinyaller. Pozisyon açmadan önce ek konfirmasyon bekleyin.`:
              `❌ Zayıf görünüm. Risk yönetimi ön planda tutulmalı.`}
          </div>
        </div>
      </div>
    </div>`;
}

/* ══════════════════════════════════════
   SECTOR COMPARISON
══════════════════════════════════════ */
function getSector(ticker){
  const t=ticker.toUpperCase();
  if(/(GARAN|AKBNK|ISCTR|YKBNK|HALKB|VAKBN)/.test(t)) return {name:'Bankacılık',peers:['GARAN.IS','AKBNK.IS','ISCTR.IS']};
  if(/(THYAO|PGSUS)/.test(t)) return {name:'Havacılık',peers:['THYAO.IS','PGSUS.IS']};
  if(/(TUPRS|AYGAZ|BRSA)/.test(t)) return {name:'Enerji & Petro',peers:['TUPRS.IS','AYGAZ.IS']};
  if(/(EREGL|KRDMD|ISGYO)/.test(t)) return {name:'Metal & Çelik',peers:['EREGL.IS','KRDMD.IS']};
  if(/(BIMAS|MIGROS|SOKM)/.test(t)) return {name:'Perakende',peers:['BIMAS.IS','MIGROS.IS']};
  if(/(ASELS|ROKET|HAVAS)/.test(t)) return {name:'Savunma & Havacılık',peers:['ASELS.IS']};
  if(/(AAPL|MSFT|GOOGL|META|NVDA|TSLA|AMZN)/.test(t)) return {name:'Teknoloji (US)',peers:['AAPL','MSFT','GOOGL','NVDA']};
  return {name:'Genel',peers:[]};
}

async function renderSectorComparison(rec){
  const sector = getSector(rec.ticker);
  const price = rec.market.price;
  const el = document.getElementById('extra-sector');
  el.innerHTML=`<div class="sector-card"><div class="sc2-title">📊 Sektörel Kıyaslama — AI ile Oluşturuldu <span style="margin-left:auto;font-size:10px;color:var(--muted)">⟳ Yükleniyor...</span></div></div>`;

  const key = getKeys().openrouter;
  if(!key){ el.innerHTML=`<div class="sector-card"><div class="sc2-title">📊 Sektörel Kıyas</div><div style="color:var(--muted2);font-size:13px;padding:10px 0">API Key gerekli.</div></div>`; return; }
  const selModel = [...selectedModelIds][0] || 'openai/gpt-3.5-turbo';

  try{
    const prompt = `Sen bir finans analistisin. ${rec.ticker} hissesi ${sector.name} sektöründe yer alıyor. Aşağıdaki metrikleri JSON formatında ver. Gerçek verileri kullan, bilmiyorsan makul tahmin ver.

Şirket: ${rec.market.name}, Güncel Fiyat: ${rec.market.currency} ${price}

SADECE bu JSON'u döndür:
{
  "sector": "${sector.name}",
  "metrics": [
    {"name": "F/K Oranı", "company": "<değer>", "sectorAvg": "<değer>", "status": "iyi|kötü|nötr"},
    {"name": "PD/DD", "company": "<değer>", "sectorAvg": "<değer>", "status": "iyi|kötü|nötr"},
    {"name": "Piyasa Değeri", "company": "<değer>", "sectorAvg": "<değer>", "status": "iyi|kötü|nötr"},
    {"name": "Borçluluk Oranı", "company": "<değer>", "sectorAvg": "<değer>", "status": "iyi|kötü|nötr"},
    {"name": "Büyüme Hızı (Y/Y)", "company": "<değer>", "sectorAvg": "<değer>", "status": "iyi|kötü|nötr"}
  ],
  "summary": "Tek cümle sektör konumu özeti Türkçe"
}`;

    const resp = await callOpenRouter(prompt, key, selModel);
    const m = resp.text.match(/\{[\s\S]*\}/);
    if(!m) throw new Error('parse');
    const d = JSON.parse(m[0]);

    el.innerHTML=`
      <div class="sector-card">
        <div class="sc2-title">📊 Sektörel Kıyaslama — ${d.sector}</div>
        <table class="sc2-table">
          <thead><tr>
            <th>Metrik</th>
            <th>${rec.ticker}</th>
            <th>Sektör Ort.</th>
            <th>Durum</th>
          </tr></thead>
          <tbody>
            ${(d.metrics||[]).map(m=>`
              <tr class="${m.status==='iyi'?'highlight-row':''}">
                <td class="sc2-metric-name">${m.name}</td>
                <td style="color:var(--text);font-weight:700">${m.company}</td>
                <td>${m.sectorAvg}</td>
                <td><span class="sc2-badge ${m.status==='iyi'?'sc2-good':m.status==='kötü'?'sc2-bad':'sc2-mid'}">${m.status==='iyi'?'✓ İyi':m.status==='kötü'?'✗ Zayıf':'~ Nötr'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="margin-top:12px;font-size:12px;color:var(--muted2);background:var(--bg3);border-radius:10px;padding:12px;border:1px solid var(--border)">💡 ${d.summary||''}</div>
      </div>`;
  }catch(e){
    el.innerHTML=`<div class="sector-card"><div class="sc2-title">📊 Sektörel Kıyas</div><div style="color:var(--red);font-size:12px;padding:10px 0">Veri alınamadı: ${e.message}</div></div>`;
  }
}

/* ══════════════════════════════════════
   FOMO METER
══════════════════════════════════════ */
async function renderFomoMeter(rec){
  const el=document.getElementById('extra-fomo');

  // v7.3 — Gerçek veriye dayalı FOMO skoru (RSI + volatilite + hacim + haber)
  const t = rec.market?.technical;
  const price = rec.market?.price;
  let fomoScore = 50;
  let signals = [];
  let verdict = 'Nötr — Normal piyasa aktivitesi';
  let level = 'Nötr';
  let description = 'Piyasa verilerine dayalı FOMO analizi.';

  if(t && price){
    // RSI bazlı aşırı alım/satım (30 puan)
    if(t.rsi14 != null){
      if(t.rsi14 >= 75){ fomoScore += 20; signals.push('RSI aşırı alım ('+t.rsi14+')'); }
      else if(t.rsi14 >= 65){ fomoScore += 10; signals.push('RSI yüksek ('+t.rsi14+')'); }
      else if(t.rsi14 <= 25){ fomoScore -= 20; signals.push('RSI aşırı satım ('+t.rsi14+')'); }
      else if(t.rsi14 <= 35){ fomoScore -= 10; signals.push('RSI düşük ('+t.rsi14+')'); }
    }
    // Volatilite (20 puan)
    if(t.volPct != null){
      if(t.volPct >= 4){ fomoScore += 15; signals.push('Yüksek volatilite (%'+t.volPct+')'); }
      else if(t.volPct >= 2.5){ fomoScore += 8; signals.push('Artan volatilite (%'+t.volPct+')'); }
      else if(t.volPct <= 1){ fomoScore -= 5; signals.push('Düşük volatilite (%'+t.volPct+')'); }
    }
    // Hacim (20 puan)
    if(t.volRatio != null){
      if(t.volRatio >= 2){ fomoScore += 15; signals.push('Aşırı hacim ('+t.volRatio+'x)'); }
      else if(t.volRatio >= 1.5){ fomoScore += 10; signals.push('Yüksek hacim ('+t.volRatio+'x)'); }
      else if(t.volRatio <= 0.5){ fomoScore -= 8; signals.push('Düşük hacim ('+t.volRatio+'x)'); }
    }
    // Haber momentum (20 puan)
    const newsCount = rec.newsItems?.length || 0;
    if(newsCount >= 5){ fomoScore += 10; signals.push('Yoğun haber akışı ('+newsCount+')'); }
    else if(newsCount >= 3){ fomoScore += 5; signals.push('Aktif haber ('+newsCount+')'); }

    // MACD histogram momentum (10 puan)
    if(t.macdHist != null){
      if(t.macdHist > 0 && t.macdHist > (t.macdSignal || 0) * 0.5){ fomoScore += 5; signals.push('MACD momentum güçlü'); }
      else if(t.macdHist < 0 && Math.abs(t.macdHist) > (t.macdSignal || 0) * 0.5){ fomoScore -= 5; signals.push('MACD momentum zayıf'); }
    }

    // Clamp 0-100
    fomoScore = Math.max(0, Math.min(100, Math.round(fomoScore)));

    // Level and verdict
    if(fomoScore >= 80){ level = 'Aşırı FOMO'; verdict = 'FOMO — Çok konuşuluyor, dikkat! Aşırı alım riski yüksek.'; }
    else if(fomoScore >= 60){ level = 'Yüksek FOMO'; verdict = 'Yüksek İlgi — Piyasa ilgisi artıyor, kârlar realiz edilmeli.'; }
    else if(fomoScore >= 40){ level = 'Nötr'; verdict = 'Nötr — Normal piyasa aktivitesi, bekleyin.'; }
    else if(fomoScore >= 20){ level = 'Sessiz Alım'; verdict = 'Sessiz Alım — Henüz popüler değil, fırsat olabilir.'; }
    else { level = 'Panik Satış'; verdict = 'Panik — Aşırı negatif sentiment, dip olabilir.'; }

    description = `RSI: ${t.rsi14 ?? 'N/A'}, Volatilite: ${t.volPct ?? 'N/A'}%, Hacim: ${t.volRatio ?? 'N/A'}x, Haber: ${newsCount} | ${level}`;
  } else {
    signals.push('Teknik veri yetersiz — temel FOMO skoru');
  }

  // Needle angle: -90 to +90 degrees
  const angle=-90+(fomoScore/100)*180;
  const scoreColor=fomoScore>=75?'var(--red)':fomoScore>=50?'var(--amber)':fomoScore>=25?'var(--blue)':'var(--green)';

  el.innerHTML=`
    <div class="fomo-card">
      <div class="fomo-header">
        <div class="fomo-title">🔥 FOMO Metresi — Gerçek Veriye Dayalı Piyasa Sentimenti</div>
      </div>
      <div class="fomo-gauge-wrap">
        <div>
          <div class="fomo-gauge">
            <svg viewBox="0 0 140 70" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style="stop-color:var(--green)"/>
                  <stop offset="50%" style="stop-color:var(--amber)"/>
                  <stop offset="100%" style="stop-color:var(--red)"/>
                </linearGradient>
              </defs>
              <path d="M 15 65 A 55 55 0 0 1 125 65" fill="none" stroke="var(--bg4)" stroke-width="12" stroke-linecap="round"/>
              <path d="M 15 65 A 55 55 0 0 1 125 65" fill="none" stroke="url(#gaugeGrad)" stroke-width="12" stroke-linecap="round" opacity="0.8"/>
              <text x="10" y="68" fill="var(--muted)" font-size="8" font-family="monospace">0</text>
              <text x="118" y="68" fill="var(--muted)" font-size="8" font-family="monospace">100</text>
              <line x1="70" y1="65" x2="${70+Math.cos((angle-90)*Math.PI/180)*48}" y2="${65+Math.sin((angle-90)*Math.PI/180)*48}"
                stroke="${scoreColor}" stroke-width="3" stroke-linecap="round"/>
              <circle cx="70" cy="65" r="5" fill="${scoreColor}"/>
            </svg>
            <div class="fomo-score-label" style="color:${scoreColor}">${fomoScore}</div>
            <div class="fomo-score-sub">0 = Panik Satış · 100 = Aşırı FOMO</div>
          </div>
        </div>
        <div class="fomo-info">
          <div class="fomo-status" style="color:${scoreColor}">${level}</div>
          <div class="fomo-verdict">${verdict}</div>
          <div class="fomo-desc">${description}</div>
          <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">
            ${signals.map(s=>`<span class="fomo-signal">${s}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

/* ══════════════════════════════════════
   SCENARIO ANALYSIS
══════════════════════════════════════ */
const PRESET_SCENARIOS=[
  {label:'📉 Dolar +20%',text:'Dolar kuru %20 artarsa (TL değer kaybı)'},
  {label:'🏦 Faiz -5%',text:'Merkez bankası faizi 5 puan düşürürse'},
  {label:'💼 Asgari Ücret +40%',text:'Asgari ücret %40 artarsa'},
  {label:'⚡ Enerji +30%',text:'Enerji fiyatları %30 yükselirse'},
  {label:'📊 Enflasyon %50',text:'Enflasyon %50\'ye çıkarsa'},
];
let activeScenarios=new Set();

async function renderScenarioUI(rec){
  const el=document.getElementById('extra-scenario');
  el.innerHTML=`
    <div class="scenario-card">
      <div class="scenario-title">🎯 Senaryo Analizi — "Ne Olursa Ne Olur?"</div>
      <div style="font-size:12px;color:var(--muted2);margin-bottom:12px">Hazır senaryolardan seç veya kendi senaryonu yaz:</div>
      <div class="scenario-inputs" id="scenarioChips">
        ${PRESET_SCENARIOS.map((s,i)=>`<div class="scenario-chip" onclick="toggleScenario(${i},this)">${s.label}</div>`).join('')}
      </div>
      <div class="scenario-custom">
        <input class="scenario-inp" id="customScenarioInp" placeholder="Kendi senaryonu yaz: örn. BDDK yeni düzenleme açıklarsa...">
        <button class="btn-scenario" onclick="runScenarios()">⚡ Analiz Et</button>
      </div>
      <div id="scenarioResults" class="scenario-results"></div>
    </div>`;
  window._scenarioRec = rec || currentRecord;
}

function toggleScenario(idx,el){
  if(activeScenarios.has(idx)){ activeScenarios.delete(idx); el.classList.remove('active'); }
  else { activeScenarios.add(idx); el.classList.add('active'); }
}

async function runScenarios(){
  const rec=window._scenarioRec || currentRecord; if(!rec){ toast('Önce bir hisse analiz et!','fail'); return; }
  const key=getKeys().openrouter;
  if(!key){ toast('API Key gerekli!','fail'); return; }
  const selModel=[...selectedModelIds][0]||'openai/gpt-3.5-turbo';

  const selected=[...activeScenarios].map(i=>PRESET_SCENARIOS[i].text);
  const custom=document.getElementById('customScenarioInp')?.value.trim();
  if(custom) selected.push(custom);
  if(!selected.length){ toast('En az 1 senaryo seç!','fail'); return; }

  const resEl=document.getElementById('scenarioResults');
  resEl.innerHTML=`<div style="padding:20px;text-align:center;color:var(--muted2);font-size:13px"><span class="spin" style="font-size:20px">⟳</span><br>Senaryolar analiz ediliyor...</div>`;

  try{
    const prompt=`${rec.ticker} (${rec.market.name}) hissesi için aşağıdaki senaryoların etkisini analiz et. Fiyat: ${rec.market.currency} ${rec.market.price}.

Senaryolar:
${selected.map((s,i)=>`${i+1}. ${s}`).join('\n')}

SADECE JSON döndür:
{
  "scenarios": [
    {"scenario": "senaryo adı kısa", "impact": "Türkçe 1-2 cümle etki açıklaması", "direction": "pozitif|negatif|nötr", "magnitude": "yüksek|orta|düşük"}
  ]
}`;

    const resp=await callOpenRouter(prompt,key,selModel);
    const m=resp.text.match(/\{[\s\S]*\}/);
    if(!m) throw 0;
    const d=JSON.parse(m[0]);

    resEl.innerHTML=(d.scenarios||[]).map(s=>{
      const icon=s.direction==='pozitif'?'📈':s.direction==='negatif'?'📉':'➡️';
      const cls=s.direction==='pozitif'?'sr-pos':s.direction==='negatif'?'sr-neg':'sr-neu';
      const magLabel=s.magnitude==='yüksek'?'Yüksek Etki':s.magnitude==='orta'?'Orta Etki':'Düşük Etki';
      return `
        <div class="scenario-result-item">
          <span class="sr-icon">${icon}</span>
          <div style="flex:1">
            <div class="sr-scenario">${s.scenario}</div>
            <div class="sr-impact">${s.impact}</div>
          </div>
          <span class="sr-badge ${cls}">${magLabel}</span>
        </div>`;
    }).join('');
  }catch(e){
    resEl.innerHTML=`<div style="color:var(--red);font-size:12px;padding:10px">Analiz başarısız: ${e.message||e}</div>`;
  }
}

/* ══════════════════════════════════════
   DIVIDEND & PASSIVE INCOME
══════════════════════════════════════ */
async function renderDividendAnalysis(rec){
  const el=document.getElementById('extra-dividend');
  el.innerHTML=`<div class="dividend-card"><div class="div-title">💰 Temettü & Pasif Gelir Analizi — Yükleniyor...</div></div>`;

  const key=getKeys().openrouter;
  if(!key){ el.innerHTML=`<div class="dividend-card"><div class="div-title">💰 Temettü Analizi</div><div style="color:var(--muted2);font-size:13px;padding:10px 0">API Key gerekli.</div></div>`; return; }
  const selModel=[...selectedModelIds][0]||'openai/gpt-3.5-turbo';

  try{
    const prompt=`${rec.ticker} (${rec.market.name}) şirketi için temettü ve pasif gelir analizi yap. Fiyat: ${rec.market.currency} ${rec.market.price}.

SADECE JSON döndür:
{
  "dividendYield": "örn. %4.5 veya N/A",
  "lastDividend": "son temettü miktarı veya N/A",
  "paymentFrequency": "Yıllık|Yarıyıllık|Çeyreklik|Yok",
  "dividendGrowth": "son 3 yıl büyüme trendi",
  "passiveIncome3y": "100.000₺ yatırım için 3 yıllık tahmini temettü geliri",
  "passiveIncome5y": "5 yıllık tahmini",
  "passiveIncome10y": "10 yıllık tahmini",
  "retirementPotential": "Türkçe 2 cümle emeklilik potansiyeli",
  "historicalYields": [
    {"year": "2022", "yield": "%X.X"},
    {"year": "2023", "yield": "%X.X"},
    {"year": "2024", "yield": "%X.X"}
  ]
}`;

    const resp=await callOpenRouter(prompt,key,selModel);
    const m=resp.text.match(/\{[\s\S]*\}/);
    if(!m) throw 0;
    const d=JSON.parse(m[0]);

    const yields=d.historicalYields||[];
    const maxYield=Math.max(...yields.map(y=>parseFloat(y.yield?.replace('%',''))||0),1);

    el.innerHTML=`
      <div class="dividend-card">
        <div class="div-title">💰 Temettü & Pasif Gelir Analizi</div>
        <div class="div-grid">
          <div class="div-metric">
            <div class="div-m-label">Temettü Verimi</div>
            <div class="div-m-val" style="color:var(--green)">${d.dividendYield||'N/A'}</div>
            <div class="div-m-sub">${d.paymentFrequency||''}</div>
          </div>
          <div class="div-metric">
            <div class="div-m-label">Son Temettü</div>
            <div class="div-m-val">${d.lastDividend||'N/A'}</div>
            <div class="div-m-sub">${d.dividendGrowth||''}</div>
          </div>
          <div class="div-metric">
            <div class="div-m-label">3 Yıl (100K Yatırım)</div>
            <div class="div-m-val" style="color:var(--amber)">${d.passiveIncome3y||'N/A'}</div>
            <div class="div-m-sub">Tahmini temettü</div>
          </div>
          <div class="div-metric">
            <div class="div-m-label">10 Yıl Tahmini</div>
            <div class="div-m-val" style="color:var(--purple)">${d.passiveIncome10y||'N/A'}</div>
            <div class="div-m-sub">Bileşik büyüme dahil</div>
          </div>
        </div>
        ${yields.length>0?`
          <div class="div-timeline">
            <div class="div-tl-title">📊 Temettü Geçmişi</div>
            <div class="div-tl-bars">
              ${yields.map(y=>{
                const pct=parseFloat(y.yield?.replace('%',''))||0;
                const h=Math.max(8,Math.round((pct/maxYield)*52));
                return `<div class="div-tl-bar-wrap">
                  <div class="div-tl-val">${y.yield}</div>
                  <div class="div-tl-bar" style="height:${h}px;margin-top:auto"></div>
                  <div class="div-tl-year">${y.year}</div>
                </div>`;
              }).join('')}
            </div>
          </div>`:''}
        <div style="margin-top:14px;font-size:12px;color:var(--muted2);background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:12px">
          🏦 <strong style="color:var(--amber)">Emeklilik Potansiyeli:</strong> ${d.retirementPotential||''}
        </div>
      </div>`;
  }catch(e){
    el.innerHTML=`<div class="dividend-card"><div class="div-title">💰 Temettü Analizi</div><div style="color:var(--red);font-size:12px;padding:10px 0">Analiz başarısız: ${e.message||e}</div></div>`;
  }
}

/* ══════════════════════════════════════
   STRESS TEST
══════════════════════════════════════ */
async function renderStressTest(rec){
  const el=document.getElementById('extra-stress');
  el.innerHTML=`<div class="stress-card"><div class="stress-title">🚨 Risk & Stres Testi — Yükleniyor...</div></div>`;

  const key=getKeys().openrouter;
  if(!key){ el.innerHTML=`<div class="stress-card"><div class="stress-title">🚨 Stres Testi</div><div style="color:var(--muted2);font-size:13px;padding:10px 0">API Key gerekli.</div></div>`; return; }
  const selModel=[...selectedModelIds][0]||'openai/gpt-3.5-turbo';

  try{
    const prompt=`${rec.ticker} (${rec.market.name}) hissesi için en kötü senaryo stres testi ve risk analizi yap. Mevcut fiyat: ${rec.market.currency} ${rec.market.price}.

SADECE JSON döndür:
{
  "scenarios": [
    {"severity":"kritik","icon":"💥","title":"Piyasa Çöküşü","detail":"Türkçe kısa açıklama","lossPercent":-35,"stopLoss":"fiyat seviyesi"},
    {"severity":"orta","icon":"⚠️","title":"Sektör Krizi","detail":"Türkçe kısa açıklama","lossPercent":-20,"stopLoss":"fiyat seviyesi"},
    {"severity":"hafif","icon":"📉","title":"Genel Düzeltme","detail":"Türkçe kısa açıklama","lossPercent":-10,"stopLoss":"fiyat seviyesi"}
  ],
  "recommendedStopLoss": "₺XXX veya $XXX",
  "stopLossPct": -12,
  "maxDrawdown": "tarihsel maksimum düşüş yüzdesi",
  "riskNote": "Türkçe 1 cümle genel risk notu"
}`;

    const resp=await callOpenRouter(prompt,key,selModel);
    const m=resp.text.match(/\{[\s\S]*\}/);
    if(!m) throw 0;
    const d=JSON.parse(m[0]);

    el.innerHTML=`
      <div class="stress-card">
        <div class="stress-title">🚨 Risk Senaryosu & Stres Testi</div>
        <div class="stress-grid">
          ${(d.scenarios||[]).map(s=>{
            const cls=s.severity==='kritik'?'critical':s.severity==='orta'?'moderate':'mild';
            const lossColor=s.severity==='kritik'?'var(--red)':s.severity==='orta'?'var(--amber)':'var(--blue)';
            return `
              <div class="stress-item ${cls}">
                <span class="si-icon">${s.icon||'📉'}</span>
                <div class="si-body">
                  <div class="si-scenario">${s.title}</div>
                  <div class="si-detail">${s.detail}</div>
                </div>
                <div class="si-loss">
                  <div class="si-loss-pct" style="color:${lossColor}">${s.lossPercent}%</div>
                  <div class="si-stop">Stop: ${s.stopLoss||'—'}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
        <div class="stop-loss-box" style="margin-top:14px">
          <div style="font-size:22px">🛑</div>
          <div style="flex:1">
            <div class="sl-label">Önerilen Stop-Loss</div>
            <div style="font-size:11px;color:var(--muted2)">${d.riskNote||''} · Maks. Drawdown: ${d.maxDrawdown||'N/A'}</div>
          </div>
          <div style="text-align:right">
            <div class="sl-val">${d.recommendedStopLoss||'—'}</div>
            <div class="sl-pct">${d.stopLossPct||''}%</div>
          </div>
        </div>
      </div>`;
  }catch(e){
    el.innerHTML=`<div class="stress-card"><div class="stress-title">🚨 Stres Testi</div><div style="color:var(--red);font-size:12px;padding:10px 0">Analiz başarısız: ${e.message||e}</div></div>`;
  }
}

/* ══════════════════════════════════════
   LAUNCH ALL EXTRA FEATURES
══════════════════════════════════════ */
/* ══════════════════════════════════════
   BACKTEST LITE — v7.0
   Kural: sinyal skoru + Supertrend + RSI kombinasyonu
   Gerçek OHLCV serisi üzerinde simüle edilir
══════════════════════════════════════ */
function runBacktestLite(ohlcv, strategyKey, holdDays){
  if(!ohlcv || ohlcv.close.length < 30) return null;
  const close = ohlcv.close;
  const high  = ohlcv.high;
  const low   = ohlcv.low;
  const n     = close.length;

  // v7.3 — Transaction cost + slippage (realistic simulation)
  const TRANSACTION_COST = 0.002; // %0.2 komisyon + spread
  const SLIPPAGE = 0.001; // %0.1 slippage
  const TOTAL_COST = TRANSACTION_COST + SLIPPAGE; // %0.3 per trade

  // Basit RSI serisi hesapla
  const calcRSISeries = (arr) => {
    const period = 14;
    if(arr.length < period+1) return arr.map(()=>50);
    const diffs = arr.slice(1).map((c,i)=>c-arr[i]);
    let g=0,l=0;
    for(let i=0;i<period;i++){ if(diffs[i]>0) g+=diffs[i]; else l-=diffs[i]; }
    let ag=g/period,al=l/period;
    const rsiArr = new Array(period+1).fill(50);
    rsiArr[period] = al===0?100:+(100-100/(1+ag/al));
    for(let i=period;i<diffs.length;i++){
      ag=(ag*(period-1)+Math.max(0,diffs[i]))/period;
      al=(al*(period-1)+Math.max(0,-diffs[i]))/period;
      rsiArr.push(al===0?100:+(100-100/(1+ag/al)));
    }
    return rsiArr;
  };

  // Basit SMA serisi
  const smaS = (arr, p) => arr.map((_, i) =>
    i < p-1 ? null : arr.slice(i-p+1,i+1).reduce((a,b)=>a+b,0)/p
  );

  const rsiSeries = calcRSISeries(close);
  const ma20s = smaS(close, 20);
  const ma50s = smaS(close, 50);

  const trades = [];
  let inTrade = false, entryIdx = 0, entryPrice = 0;

  const getSignal = (i) => {
    const rsi = rsiSeries[i] ?? 50;
    const m20 = ma20s[i], m50 = ma50s[i];
    if(strategyKey === 'rsi_oversold'){
      if(rsi < 35 && !inTrade) return 'AL';
      if(rsi > 65 && inTrade) return 'SAT';
    } else if(strategyKey === 'ma_cross'){
      if(m20 && m50 && m20 > m50 && !inTrade) return 'AL';
      if(m20 && m50 && m20 < m50 && inTrade) return 'SAT';
    } else if(strategyKey === 'combined'){
      if(rsi < 40 && m20 && close[i] > m20 && !inTrade) return 'AL';
      if(rsi > 60 && m20 && close[i] < m20 && inTrade) return 'SAT';
    }
    return null;
  };

  for(let i = 20; i < n; i++){
    const sig = getSignal(i);
    if(sig === 'AL'){
      inTrade = true; entryIdx = i; entryPrice = close[i] * (1 + SLIPPAGE); // slippage on entry
    } else if(sig === 'SAT' && inTrade){
      const exitPrice = close[i] * (1 - SLIPPAGE); // slippage on exit
      const grossRet = ((exitPrice - entryPrice) / entryPrice) * 100;
      const netRet = grossRet - (TOTAL_COST * 100); // subtract costs
      trades.push({
        entryDate: ohlcv.dates[entryIdx],
        exitDate:  ohlcv.dates[i],
        entryPrice: +entryPrice.toFixed(2),
        exitPrice:  +exitPrice.toFixed(2),
        grossReturn: +grossRet.toFixed(2),
        netReturn: +netRet.toFixed(2),
        days: i - entryIdx,
      });
      inTrade = false;
    }
  }

  // Handle open trade at end
  if(inTrade){
    const exitPrice = close[n-1] * (1 - SLIPPAGE);
    const grossRet = ((exitPrice - entryPrice) / entryPrice) * 100;
    const netRet = grossRet - (TOTAL_COST * 100);
    trades.push({
      entryDate: ohlcv.dates[entryIdx],
      exitDate: ohlcv.dates[n-1],
      entryPrice: +entryPrice.toFixed(2),
      exitPrice: +exitPrice.toFixed(2),
      grossReturn: +grossRet.toFixed(2),
      netReturn: +netRet.toFixed(2),
      days: n - 1 - entryIdx,
      open: true,
    });
  }

  if(trades.length === 0) return { trades: [], hitRate: 0, avgReturn: 0, totalNetReturn: 0, sharpe: 0, maxDrawdown: 0, equityCurve: [] };

  const wins = trades.filter(t=>t.netReturn>0);
  const losses = trades.filter(t=>t.netReturn<=0);
  const hitRate = Math.round((wins.length/trades.length)*100);
  const avgReturn = +(trades.reduce((s,t)=>s+t.netReturn,0)/trades.length).toFixed(2);
  const totalNetReturn = +trades.reduce((s,t)=>s+t.netReturn,0).toFixed(2);
  const avgWin = wins.length ? +(wins.reduce((s,t)=>s+t.netReturn,0)/wins.length).toFixed(2) : 0;
  const avgLoss = losses.length ? +(losses.reduce((s,t)=>s+t.netReturn,0)/losses.length).toFixed(2) : 0;
  const profitFactor = Math.abs(losses.reduce((s,t)=>s+t.netReturn,0)) > 0.01 
    ? +(Math.abs(wins.reduce((s,t)=>s+t.netReturn,0)) / Math.abs(losses.reduce((s,t)=>s+t.netReturn,0))).toFixed(2) 
    : (wins.length > 0 ? '∞' : 0);

  // Equity curve with costs
  let equity = 100;
  const equityCurve = [equity];
  for(const t of trades){
    equity *= (1 + t.netReturn/100);
    equityCurve.push(+equity.toFixed(2));
  }

  // Max drawdown
  let peak = equityCurve[0];
  let maxDD = 0;
  for(const v of equityCurve){
    if(v > peak) peak = v;
    const dd = ((peak - v) / peak) * 100;
    if(dd > maxDD) maxDD = dd;
  }

  // Sharpe ratio (simplified)
  const returns = trades.map(t=>t.netReturn);
  const avgR = returns.reduce((a,b)=>a+b,0)/returns.length;
  const variance = returns.reduce((s,r)=>s+Math.pow(r-avgR,2),0)/returns.length;
  const stdDev = Math.sqrt(variance);
  const sharpe = stdDev > 0 ? +((avgR / stdDev) * Math.sqrt(252/trades.reduce((s,t)=>s+t.days,0)/trades.length)).toFixed(2) : 0;

  return {
    trades, hitRate, avgReturn, totalNetReturn, avgWin, avgLoss, profitFactor, sharpe,
    maxDrawdown: +maxDD.toFixed(2), equityCurve, tradeCount: trades.length,
    costInfo: `Komisyon+Slippage: %${(TOTAL_COST*100).toFixed(1)} işlem başına`
  };
}

function renderBacktestPanel(rec){
  const el = document.getElementById('extra-backtest');
  if(!el) return;
  const ohlcv = rec.market?.ohlcv;

  if(!ohlcv || ohlcv.close.length < 30){
    el.innerHTML=`<div class="backtest-card"><div class="bt-title">📈 Backtest Lite</div>
      <div style="color:var(--muted2);font-size:13px;padding:10px 0">⚠️ Backtest için en az 30 günlük OHLCV verisi gerekli. Bu kayıtta veri bulunamadı.<br><span style="font-size:11px">Not: Geçmiş kayıtları yeniden analiz ettiğinde teknik veri yüklenmez. Yeni analiz başlat.</span></div></div>`;
    return;
  }

  el.innerHTML=`
    <div class="backtest-card">
      <div class="bt-title">📈 Backtest Lite <span style="font-size:9px;font-weight:400;color:var(--muted);margin-left:6px">Yerelde hesaplanır — geçmiş performans garanti değildir</span></div>
      <div class="bt-controls">
        <select class="bt-select" id="btStrategy">
          <option value="rsi_oversold">RSI Aşırı Satım/Alım (14)</option>
          <option value="ma_cross">MA Çapraz (20/50)</option>
          <option value="combined">Kombine (RSI + MA)</option>
        </select>
        <select class="bt-select" id="btHoldDays">
          <option value="5">Maks 5 gün tut</option>
          <option value="10" selected>Maks 10 gün tut</option>
          <option value="20">Maks 20 gün tut</option>
          <option value="999">Sinyal çıkana kadar tut</option>
        </select>
        <button class="btn-backtest" onclick="triggerBacktest()">▶ Çalıştır</button>
      </div>
      <div id="btResults" style="color:var(--muted2);font-size:12px">Strateji seç ve Çalıştır'a bas.</div>
    </div>`;
  window._backtestOhlcv = ohlcv;
}

function triggerBacktest(){
  const strategy = document.getElementById('btStrategy')?.value || 'rsi_oversold';
  const holdDays = parseInt(document.getElementById('btHoldDays')?.value || '10');
  const ohlcv = window._backtestOhlcv;
  const resEl = document.getElementById('btResults');
  if(!ohlcv || !resEl){ toast('OHLCV verisi yok','fail'); return; }

  const result = runBacktestLite(ohlcv, strategy, holdDays);
  if(!result || !result.trades.length){
    resEl.innerHTML='<div style="color:var(--amber);padding:10px">Bu strateji seçilen veri aralığında sinyal üretmedi. Farklı strateji dene.</div>';
    return;
  }

  const { trades, hitRate, avgReturn, maxDrawdown, totalNetReturn, sharpe } = result;
  const totalReturn = totalNetReturn;
  const maxDD = maxDrawdown;
  const trColor = totalReturn >= 0 ? 'var(--green)' : 'var(--red)';
  const hrColor = hitRate >= 55 ? 'var(--green)' : hitRate >= 40 ? 'var(--amber)' : 'var(--red)';

  // Mini equity curve SVG
  let equity = 100;
  const eqPoints = [100];
  trades.forEach(t=>{ equity *= (1+t.netReturn/100); eqPoints.push(+equity.toFixed(2)); });
  const eqMin = Math.min(...eqPoints), eqMax = Math.max(...eqPoints);
  const eqRange = eqMax - eqMin || 1;
  const svgW = 300, svgH = 60;
  const pts = eqPoints.map((e,i)=>{
    const x = (i/(eqPoints.length-1))*svgW;
    const y = svgH - ((e-eqMin)/eqRange)*svgH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const lastColor = eqPoints[eqPoints.length-1] >= 100 ? 'var(--green)' : 'var(--red)';

  resEl.innerHTML=`
    <div class="bt-stats-row">
      <div class="bt-stat">
        <div class="bt-stat-label">İsabet Oranı</div>
        <div class="bt-stat-val" style="color:${hrColor}">${hitRate}%</div>
      </div>
      <div class="bt-stat">
        <div class="bt-stat-label">Ort. Getiri</div>
        <div class="bt-stat-val" style="color:${avgReturn>=0?'var(--green)':'var(--red)'}">${avgReturn>=0?'+':''}${avgReturn}%</div>
      </div>
      <div class="bt-stat">
        <div class="bt-stat-label">Toplam Getiri</div>
        <div class="bt-stat-val" style="color:${trColor}">${totalReturn>=0?'+':''}${totalReturn}%</div>
      </div>
      <div class="bt-stat">
        <div class="bt-stat-label">Max Drawdown</div>
        <div class="bt-stat-val" style="color:var(--red)">-${maxDD}%</div>
      </div>
      <div class="bt-stat">
        <div class="bt-stat-label">Sharpe</div>
        <div class="bt-stat-val" style="color:${sharpe>=1?'var(--green)':sharpe>=0?'var(--amber)':'var(--red)'}">${sharpe}</div>
      </div>
      <div class="bt-stat">
        <div class="bt-stat-label">İşlem Sayısı</div>
        <div class="bt-stat-val">${trades.length}</div>
      </div>
    </div>
    <div class="bt-equity-wrap">
      <div class="bt-equity-title">Eşitlik Eğrisi (${eqPoints.length} nokta)</div>
      <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;max-width:${svgW}px;height:${svgH}px;display:block;background:var(--bg3);border-radius:8px;border:1px solid var(--border)">
        <polyline points="${pts}" fill="none" stroke="${lastColor}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="0" y1="${((100-eqMin)/eqRange*svgH<=svgH?(svgH-((100-eqMin)/eqRange*svgH)):svgH).toFixed(1)}" x2="${svgW}" y2="${(svgH-((100-eqMin)/eqRange*svgH)).toFixed(1)}" stroke="var(--border2)" stroke-width="1" stroke-dasharray="4"/>
      </svg>
    </div>
    <div style="margin-top:10px;font-size:11px;font-weight:800;color:var(--muted);letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px">İşlem Logu (son ${Math.min(trades.length,15)})</div>
    <div class="bt-trades">
      ${trades.slice(-15).reverse().map(t=>`
        <div class="bt-trade ${t.netReturn>=0?'win':'loss'}">
          <span class="bt-trade-date">${t.entryDate?.slice(0,10)||'—'}</span>
          <span class="bt-trade-sig" style="color:var(--green)">AL</span>
          <span class="bt-trade-date">${t.exitDate?.slice(0,10)||'—'}</span>
          <span class="bt-trade-sig" style="color:var(--red)">SAT${t.open?' ⏱':''}</span>
          <span style="color:var(--muted2);font-size:10px">${t.days}g</span>
          <span class="bt-trade-ret" style="color:${t.netReturn>=0?'var(--green)':'var(--red)'}">${t.netReturn>=0?'+':''}${t.netReturn}%</span>
        </div>
      `).join('')}
    </div>
    <div style="margin-top:10px;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:10px;font-size:11px;color:var(--muted2);line-height:1.6">
      ⚠️ <strong>Uyarı:</strong> Bu backtest geçmiş veri üzerinde kural bazlı simülasyondur. Gelecekteki getiriyi garanti etmez. İşlem başına %0.3 komisyon+kayma maliyeti dahildir. Yatırım tavsiyesi değildir.
    </div>`;
}

function launchExtraFeatures(rec){
  const wrap=document.getElementById('extraFeaturesWrap');
