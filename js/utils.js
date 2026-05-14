const DEFAULT_INDICATOR_CONFIG = {
  rsiPeriod: 14, macdFast: 12, macdSlow: 26, macdSignal: 9,
  bbPeriod: 20, bbStd: 2, atrPeriod: 14, supertrendMult: 3.0,
};
let indicatorConfig = { ...DEFAULT_INDICATOR_CONFIG };

function loadIndicatorConfig(){
  const saved = localStorage.getItem('bai_indicator_config');
  if(saved){ try{ indicatorConfig = { ...DEFAULT_INDICATOR_CONFIG, ...JSON.parse(saved) }; }catch{} }
  applyConfigToInputs();
}

function applyConfigToInputs(){
  const map = {
    'cfg-rsi': 'rsiPeriod', 'cfg-macd-fast': 'macdFast', 'cfg-macd-slow': 'macdSlow',
    'cfg-macd-sig': 'macdSignal', 'cfg-bb-period': 'bbPeriod', 'cfg-bb-std': 'bbStd',
    'cfg-atr': 'atrPeriod', 'cfg-st-mult': 'supertrendMult',
  };
  Object.entries(map).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if(el) el.value = indicatorConfig[key];
  });
}

function applyIndicatorConfig(){
  const newCfg = {
    rsiPeriod:       parseInt(document.getElementById('cfg-rsi')?.value) || 14,
    macdFast:        parseInt(document.getElementById('cfg-macd-fast')?.value) || 12,
    macdSlow:        parseInt(document.getElementById('cfg-macd-slow')?.value) || 26,
    macdSignal:      parseInt(document.getElementById('cfg-macd-sig')?.value) || 9,
    bbPeriod:        parseInt(document.getElementById('cfg-bb-period')?.value) || 20,
    bbStd:           parseFloat(document.getElementById('cfg-bb-std')?.value) || 2,
    atrPeriod:       parseInt(document.getElementById('cfg-atr')?.value) || 14,
    supertrendMult:  parseFloat(document.getElementById('cfg-st-mult')?.value) || 3.0,
  };
  indicatorConfig = newCfg;
  localStorage.setItem('bai_indicator_config', JSON.stringify(newCfg));
  const msg = document.getElementById('cfgMsg');
  if(msg){ msg.textContent = '✓ Kaydedildi! Bir sonraki analizde uygulanacak.'; setTimeout(()=>msg.textContent='',3000); }
  toast('İndikatör parametreleri kaydedildi ✓','ok');
}

function resetIndicatorConfig(){
  indicatorConfig = { ...DEFAULT_INDICATOR_CONFIG };
  localStorage.removeItem('bai_indicator_config');
  applyConfigToInputs();
  toast('Varsayılan parametreler geri yüklendi','ok');
}

/* ══════════════════════════════════════
   v7.3 — COMPACT / COMFORTABLE MOD
══════════════════════════════════════ */
let cardDensity = 'comfortable';

function initDensity(){
  const saved = localStorage.getItem('bai_density') || 'comfortable';
  setDensity(saved, true);
}

function setDensity(mode, skipSave){
  cardDensity = mode;
  if(!skipSave) localStorage.setItem('bai_density', mode);
  document.body.classList.toggle('compact', mode === 'compact');
  const comfBtn = document.getElementById('densityComf');
  const compBtn = document.getElementById('densityComp');
  if(comfBtn) comfBtn.classList.toggle('active', mode === 'comfortable');
  if(compBtn) compBtn.classList.toggle('active', mode === 'compact');
}

/* ══════════════════════════════════════
   v7.3 — STALE DATA & ANOMALİ TESPİTİ
══════════════════════════════════════ */
function checkDataStaleness(mkt){
  const anomalies = [];
  if(!mkt) return anomalies;

  // Fiyat sıfır veya negatif
  if(!mkt.price || mkt.price <= 0) anomalies.push('Fiyat verisi alınamadı veya sıfır.');

  // OHLCV seri kopukluğu: close'larda null oranı yüksek
  if(mkt.ohlcv){
    const nullRatio = mkt.ohlcv.close.filter(c=>c==null).length / Math.max(1,mkt.ohlcv.close.length);
    if(nullRatio > 0.05) anomalies.push(`OHLCV serisinde %${(nullRatio*100).toFixed(0)} eksik veri tespit edildi.`);
  }

  // Teknik: son kapanış ile MA200 arasında >80% sapma (muhtemel split)
  if(mkt.technical?.ma200 && mkt.price){
    const dev = Math.abs(mkt.price - mkt.technical.ma200) / mkt.technical.ma200;
    if(dev > 0.8) anomalies.push(`Fiyat ile MA200 arasında %${(dev*100).toFixed(0)} sapma — olası kurumsal aksiyon (split/temettü).`);
  }

  // Hacim anomalisi: son gün hacmi 0
  if(mkt.technical?.volNow === 0 || mkt.technical?.volNow == null){
    // sadece not ekle, hata sayma
  }

  return anomalies;
}

function renderAnomalyBanner(anomalies){
  const existing = document.getElementById('anomalyBanner');
  if(existing) existing.remove();
  if(!anomalies?.length) return;
  const banner = document.createElement('div');
  banner.className = 'anomaly-banner';
  banner.id = 'anomalyBanner';
  banner.innerHTML = `<span class="anomaly-icon">⚠️</span>
    <span class="anomaly-text"><strong>Veri Uyarısı:</strong> ${anomalies.join(' | ')}</span>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:16px;padding:0;margin-left:8px">✕</button>`;
  const marketBar = document.getElementById('marketBar');
  if(marketBar) marketBar.insertAdjacentElement('beforebegin', banner);
}

/* ══════════════════════════════════════
   v7.3 — PDF EXPORT
══════════════════════════════════════ */
async function exportPDF(){
  if(!currentRecord){ toast('Önce bir hisse analiz et!','fail'); return; }
  const rec = currentRecord;
  const { jsPDF } = window.jspdf || {};
  if(!jsPDF){ toast('PDF kütüphanesi yüklenemedi, lütfen sayfayı yenile.','fail'); return; }

  toast('PDF oluşturuluyor...','ok');
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = 20;

  const line = (h=0.4) => { doc.setLineWidth(h); doc.setDrawColor(30,40,60); doc.line(margin, y, pageW-margin, y); y += 4; };
  const text = (str, x, size=10, style='normal', color=[200,210,230]) => {
    doc.setFontSize(size); doc.setFont('helvetica', style); doc.setTextColor(...color);
    doc.text(str, x, y); y += size * 0.45 + 2;
  };
  const newPage = () => { doc.addPage(); y = 20; };

  // Header
  doc.setFillColor(7, 8, 14);
  doc.rect(0, 0, pageW, 297, 'F');
  doc.setFillColor(20, 25, 45);
  doc.roundedRect(margin-2, y-4, pageW-margin*2+4, 36, 4, 4, 'F');
  text('AI BORSA ANALİZİ RAPORU', margin+2, 16, 'bold', [15,219,128]);
  text(`${rec.ticker} — ${rec.market?.name || rec.ticker}`, margin+2, 11, 'normal', [180,190,210]);
  y -= 2;
  text(`Tarih: ${new Date(rec.date).toLocaleString('tr-TR')} | Sürüm: v7.7`, margin+2, 8, 'normal', [90,97,117]);
  y += 8;
  line();

  // Konsensüs & Piyasa
  const done = Object.values(rec.results||{}).filter(r=>r.status==='ok');
  doc.setFillColor(12, 14, 24);
  doc.roundedRect(margin-2, y-2, pageW-margin*2+4, 26, 3, 3, 'F');
  doc.setFontSize(11); doc.setFont('helvetica','bold');
  const cColor = rec.consensus==='AL'?[15,219,128]:rec.consensus==='SAT'?[244,64,101]:[245,166,35];
  doc.setTextColor(...cColor);
  doc.text(`KONSENSÜS: ${rec.consensus}`, margin+2, y+6);
  doc.setTextColor(180,190,210); doc.setFontSize(9); doc.setFont('helvetica','normal');
  doc.text(`Güven: %${rec.confidence} | ${done.length} model | Mod: ${rec.mode==='advanced'?'Gelişmiş':'Basit'}`, margin+2, y+13);
  const m = rec.market || {};
  doc.text(`Fiyat: ${m.currency||'₺'} ${m.price || '-'} | Değişim: ${m.changePct>=0?'+':''}${m.changePct||0}% | Hacim: ${m.vol?fmtNum(m.vol):'-'}`, margin+2, y+19);
  y += 32;

  // Fundamentals
  const f = m.fundamentals || {};
  const fundFields = [
    ['F/K',f.pe], ['PD/DD',f.pb], ['ROE',f.roe!=null?`%${f.roe}`:null],
    ['Beta',f.beta], ['Temettü',f.dividendYield!=null?`%${f.dividendYield}`:null], ['EPS',f.eps],
  ].filter(([,v])=>v!=null);
  if(fundFields.length){
    text('TEMEL VERİLER', margin, 9, 'bold', [91,108,240]);
    y -= 1;
    const cols = 3, cellW = (pageW-margin*2)/cols;
    fundFields.forEach(([lbl,val],i)=>{
      const col = i % cols;
      const row = Math.floor(i/cols);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(90,97,117);
      doc.text(lbl, margin+col*cellW, y+row*8);
      doc.setFontSize(9); doc.setFont('helvetica','bold'); doc.setTextColor(221,226,240);
      doc.text(String(val), margin+col*cellW+18, y+row*8);
    });
    y += Math.ceil(fundFields.length/cols)*8 + 4;
    line();
  }

  // Technical snapshot
  const t = m.technical || {};
  if(t.rsi14 != null){
    text('TEKNİK GÖSTERGELER', margin, 9, 'bold', [91,108,240]);
    y -= 1;
    const techFields = [
      `RSI(14): ${t.rsi14}`, `MACD: ${t.macdLine??'-'}`, `Sinyal Skoru: ${t.signalScore??'-'}/100`,
      `MA20: ${t.ma20??'-'}`, `MA50: ${t.ma50??'-'}`, `MA200: ${t.ma200??'-'}`,
      `Trend: ${t.trendSignal??'-'}`, `ATR: ${t.atr14??'-'}`, `Hacim Rejimi: ${t.volRegime??'-'}`,
      `Supertrend: ${t.supertrendDir??'-'}`, `ADX: ${t.adx14??'-'}`, `R:R: ${t.rrRatio??'-'}`,
    ];
    const cols2=3, cellW2=(pageW-margin*2)/cols2;
    techFields.forEach((str,i)=>{
      const col=i%cols2, row=Math.floor(i/cols2);
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(180,190,210);
      doc.text(str, margin+col*cellW2, y+row*7);
    });
    y += Math.ceil(techFields.length/cols2)*7 + 4;
    line();
  }

  // Model analizleri
  text('AI MODEL ANALİZLERİ', margin, 9, 'bold', [91,108,240]);
  y += 1;
  done.forEach((r,idx) => {
    if(y > 255) newPage();
    doc.setFillColor(17, 19, 32);
    doc.roundedRect(margin-2, y-1, pageW-margin*2+4, 28, 2, 2, 'F');
    const rc = r.recommendation==='AL'?[15,219,128]:r.recommendation==='SAT'?[244,64,101]:[245,166,35];
    doc.setFontSize(9); doc.setFont('helvetica','bold'); doc.setTextColor(...rc);
    doc.text(`${r.recommendation} (${r.confidence}%)`, margin+2, y+6);
    doc.setTextColor(180,190,210); doc.setFontSize(8); doc.setFont('helvetica','bold');
    doc.text(r.modelName||'—', margin+30, y+6);
    doc.setFont('helvetica','normal'); doc.setTextColor(140,150,165);
    const lines = doc.splitTextToSize(r.reasoning||'', pageW-margin*2-10);
    lines.slice(0,3).forEach((ln,li) => doc.text(ln, margin+2, y+12+li*5));
    if(r.priceTarget){ doc.setTextColor(15,219,128); doc.text(`Hedef: ${r.priceTarget}`, pageW-margin-30, y+6); }
    y += 33;
  });
  line();

  // Footer
  y = 280;
  doc.setFontSize(7); doc.setFont('helvetica','normal'); doc.setTextColor(60,70,90);
  doc.text('AI Borsa Analizi v7.7 | Sadece bilgilendirme amaçlıdır, yatırım tavsiyesi değildir.', margin, y);
  doc.text(`Oluşturulma: ${new Date().toLocaleString('tr-TR')}`, pageW-margin-48, y);

  doc.save(`borsa-analiz-${rec.ticker}-${new Date().toISOString().slice(0,10)}.pdf`);
  toast(`${rec.ticker} PDF raporu indirildi ✓`,'ok');
}

/* ══════════════════════════════════════
   v7.3 — JSON EXPORT
══════════════════════════════════════ */
function exportJSON(){
  if(!currentRecord){ toast('Önce bir hisse analiz et!','fail'); return; }
  const rec = currentRecord;
  // OHLCV'yi dışarıda bırak (çok büyük)
  const exportData = {
    ...rec,
    market: rec.market ? { ...rec.market, ohlcv: undefined } : rec.market,
    exportedAt: new Date().toISOString(),
    version: 'v7.7',
  };
  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `borsa-analiz-${rec.ticker}-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast(`${rec.ticker} JSON olarak indirildi ✓`,'ok');
}

/* ══════════════════════════════════════
   v7.3 — PORTFÖY CSV EXPORT
══════════════════════════════════════ */
function exportPortfolioCSV(){
  if(!portfolio.length){ toast('Portföy boş!','fail'); return; }
  const rows = [['Hisse','Lot','Ort.Maliyet','Anlık Fiyat','P/L','Eklenme Tarihi']];
  portfolio.forEach(p=>{
    const px = getLatestPriceForTicker(p.ticker);
    const pl = px!=null ? (p.lots*(px-p.avgCost)).toFixed(2) : '-';
    rows.push([p.ticker, p.lots, p.avgCost, px??'-', pl, new Date(p.createdAt).toLocaleDateString('tr-TR')]);
  });
  const csv = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `portfoy-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('Portföy CSV indirildi ✓','ok');
}

/* ══════════════════════════════════════
   v7.3 — PORTFÖY RİSK PANELİ
   Beta tahmini, sektör yoğunlaşma, drawdown
══════════════════════════════════════ */
function renderPortfolioRiskPanel(){
  const el = document.getElementById('portfolioRiskPanel');
  if(!el || !portfolio.length){ if(el) el.innerHTML=''; return; }

  // Sektör yoğunlaşması
  const sectorMap = {};
  let totalCost = 0;
  portfolio.forEach(p=>{
    const meta = getTickerMeta(p.ticker);
    const sec = meta?.sector || 'Bilinmiyor';
    const cost = p.lots * p.avgCost;
    sectorMap[sec] = (sectorMap[sec]||0) + cost;
    totalCost += cost;
  });
  const sectorPcts = Object.entries(sectorMap)
    .map(([s,v])=>({sector:s, pct:+(v/totalCost*100).toFixed(1), cost:v}))
    .sort((a,b)=>b.pct-a.pct);

  // Maks yoğunlaşma uyarısı
  const maxConc = sectorPcts[0]?.pct || 0;
  const concWarning = maxConc > 50 ? `⚠️ ${sectorPcts[0].sector} sektöründe aşırı yoğunlaşma (%${maxConc})` : null;

  // Beta proxy: portföy içindeki hisselerin bilinen beta değerlerinin ağırlıklı ortalaması
  let betaSum = 0, betaWeight = 0;
  portfolio.forEach(p=>{
    const h = getHist();
    const rec = h.find(x=>x.ticker===p.ticker&&x.market?.fundamentals?.beta);
    const beta = rec?.market?.fundamentals?.beta;
    const cost = p.lots * p.avgCost;
    if(beta){ betaSum += beta*cost; betaWeight += cost; }
  });
  const portfolioBeta = betaWeight > 0 ? +(betaSum/betaWeight).toFixed(2) : null;

  // Toplam P/L ve drawdown tahmini
  let totalCurrentValue = 0, totalCostAll = 0;
  portfolio.forEach(p=>{
    const px = getLatestPriceForTicker(p.ticker);
    totalCostAll += p.lots * p.avgCost;
    if(px) totalCurrentValue += p.lots * px;
  });
  const totalPL = totalCurrentValue - totalCostAll;
  const plPct = totalCostAll>0 ? +((totalPL/totalCostAll)*100).toFixed(2) : 0;

  el.innerHTML=`
    <div class="pf-risk-card">
      <div class="pf-risk-title">📊 Portföy Risk Analizi</div>
      ${concWarning?`<div class="anomaly-banner"><span class="anomaly-icon">⚠️</span><span class="anomaly-text">${concWarning}</span></div>`:''}
      <div class="pf-risk-grid">
        <div class="pf-risk-metric">
          <div class="pf-rm-label">Toplam Maliyet</div>
          <div class="pf-rm-val">${totalCostAll.toFixed(2)}</div>
          <div class="pf-rm-sub">${portfolio.length} pozisyon</div>
        </div>
        <div class="pf-risk-metric">
          <div class="pf-rm-label">Güncel Değer</div>
          <div class="pf-rm-val" style="color:${totalPL>=0?'var(--green)':'var(--red)'}">${totalCurrentValue.toFixed(2)}</div>
          <div class="pf-rm-sub">P/L: ${totalPL>=0?'+':''}${totalPL.toFixed(2)} (%${plPct})</div>
        </div>
        <div class="pf-risk-metric">
          <div class="pf-rm-label">Portföy Beta (Est.)</div>
          <div class="pf-rm-val" style="color:${portfolioBeta==null?'var(--muted2)':portfolioBeta>1.2?'var(--red)':portfolioBeta<0.8?'var(--green)':'var(--amber)'}">${portfolioBeta??'N/A'}</div>
          <div class="pf-rm-sub">${portfolioBeta==null?'Beta verisi yetersiz':portfolioBeta>1.2?'Piyasadan volatil':portfolioBeta<0.8?'Piyasadan stabil':'Piyasa ile paralel'}</div>
        </div>
        <div class="pf-risk-metric">
          <div class="pf-rm-label">Sektör Çeşitlilik</div>
          <div class="pf-rm-val" style="color:${Object.keys(sectorMap).length>=4?'var(--green)':Object.keys(sectorMap).length>=2?'var(--amber)':'var(--red)'}">${Object.keys(sectorMap).length} sektör</div>
          <div class="pf-rm-sub">${maxConc}% en yüksek yoğunlaşma</div>
        </div>
      </div>
      <div style="margin-top:10px">
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:8px">Sektör Dağılımı</div>
        <div class="sector-conc-bar">
          ${sectorPcts.map(s=>`
            <div class="sc-bar-item">
              <span class="sc-bar-label">${s.sector}</span>
              <div class="sc-bar-track">
                <div class="sc-bar-fill" style="width:${s.pct}%;background:${s.pct>50?'var(--red)':s.pct>35?'var(--amber)':'var(--blue)'}"></div>
              </div>
              <span class="sc-bar-pct">${s.pct}%</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>`;
}

/* ══════════════════════════════════════
   v7.3 — KOMUT PALETİ (Ctrl+K)
══════════════════════════════════════ */
const CMD_ITEMS = [
  { icon:'🏠', label:'Ana Sayfa', desc:'Dashboard ve analiz', action:()=>gv('home') },
  { icon:'⭐', label:'Favoriler', desc:'Favori hisseler', action:()=>gv('favorites') },
  { icon:'📋', label:'Geçmiş', desc:'Analiz geçmişi', action:()=>gv('history') },
  { icon:'💰', label:'Maliyet Takibi', desc:'Token ve API maliyeti', action:()=>gv('cost') },
  { icon:'⚔️', label:'Hisse Düellosu', desc:'İki hisse karşılaştır', action:()=>gv('duel') },
  { icon:'⚙️', label:'Ayarlar', desc:'API key, profil, config', action:()=>gv('settings') },
  { icon:'📄', label:'PDF Raporu İndir', desc:'Güncel analizi PDF olarak kaydet', action:()=>{ closeCmdPalette(); exportPDF(); } },
  { icon:'{ }', label:'JSON Export', desc:'Analizi JSON olarak indir', action:()=>{ closeCmdPalette(); exportJSON(); } },
  { icon:'🌍', label:'Global Piyasaya Geç', desc:'Amerikan hisseleri modu', action:()=>{ closeCmdPalette(); setMarket('global'); } },
  { icon:'🇹🇷', label:'BIST100 Moduna Geç', desc:'Borsa İstanbul hisseleri', action:()=>{ closeCmdPalette(); setMarket('bist'); } },
  { icon:'☰', label:'Comfortable Mod', desc:'Geniş kart görünümü', action:()=>{ closeCmdPalette(); setDensity('comfortable'); } },
  { icon:'≡', label:'Compact Mod', desc:'Sıkışık kart görünümü', action:()=>{ closeCmdPalette(); setDensity('compact'); } },
  { icon:'🔄', label:'Modelleri Yenile', desc:'OpenRouter model listesini güncelle', action:()=>{ closeCmdPalette(); fetchModelsFromAPI(); } },
  { icon:'🗑️', label:'Geçmişi Temizle', desc:'Tüm analiz geçmişini sil', action:()=>{ closeCmdPalette(); clearHist(); } },
  { icon:'💾', label:'Portföy CSV İndir', desc:'Portföy verilerini CSV olarak kaydet', action:()=>{ closeCmdPalette(); exportPortfolioCSV(); } },
];

let cmdIdx = -1;

function openCmdPalette(){
  const p = document.getElementById('cmdPalette');
  if(!p) return;
  p.classList.add('show');
  const inp = document.getElementById('cmdInp');
  if(inp){ inp.value=''; inp.focus(); }
  cmdSearch();
}

function closeCmdPalette(){
  document.getElementById('cmdPalette')?.classList.remove('show');
  cmdIdx = -1;
}

function cmdSearch(){
  const q = (document.getElementById('cmdInp')?.value||'').toLowerCase().trim();
  const el = document.getElementById('cmdResults');
  if(!el) return;
  cmdIdx = -1;

  // Commands
  const filtered = CMD_ITEMS.filter(c =>
    !q || c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
  );

  // Popular tickers match
  const tickerMatches = q.length>=2 ? POPULAR_TICKERS.filter(t=>
    t.ticker.toLowerCase().includes(q)||t.name.toLowerCase().includes(q)
  ).slice(0,4) : [];

  let html = '';
  if(filtered.length){
    html += `<div class="cmd-section-title">Komutlar</div>`;
    html += filtered.map((c,i)=>`
      <div class="cmd-item" data-idx="${i}" onclick="execCmd(${i})">
        <span class="cmd-item-icon">${c.icon}</span>
        <span class="cmd-item-label">${c.label}</span>
        <span class="cmd-item-desc">${c.desc}</span>
      </div>`).join('');
  }
  if(tickerMatches.length){
    html += `<div class="cmd-section-title">Hisse Analiz Et</div>`;
    html += tickerMatches.map(t=>`
      <div class="cmd-item" onclick="cmdAnalyzeTicker('${t.ticker}')">
        <span class="cmd-item-icon">📊</span>
        <span class="cmd-item-label">${t.ticker}</span>
        <span class="cmd-item-desc">${t.name} · ${t.exch}</span>
      </div>`).join('');
  }
  if(!html) html = '<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px">Sonuç bulunamadı</div>';
  el.innerHTML = html;
}

function execCmd(idx){
  const item = CMD_ITEMS[idx];
  if(item) item.action();
  closeCmdPalette();
}

function cmdAnalyzeTicker(ticker){
  closeCmdPalette();
  gv('home');
  document.getElementById('tickerInp').value = ticker;
  startAnalysis();
}

function cmdKeyNav(e){
  const items = document.querySelectorAll('#cmdResults .cmd-item');
  if(!items.length) return;
  if(e.key==='ArrowDown'){
    e.preventDefault();
    cmdIdx = (cmdIdx+1)%items.length;
    items.forEach((it,i)=>it.classList.toggle('cmd-sel',i===cmdIdx));
  } else if(e.key==='ArrowUp'){
    e.preventDefault();
    cmdIdx = cmdIdx<=0?items.length-1:cmdIdx-1;
    items.forEach((it,i)=>it.classList.toggle('cmd-sel',i===cmdIdx));
  } else if(e.key==='Enter'){
    e.preventDefault();
    if(cmdIdx>=0) items[cmdIdx]?.click();
    else if(items[0]) items[0].click();
  } else if(e.key==='Escape'){
    closeCmdPalette();
  }
}

/* ══════════════════════════════════════
   v7.3 — YENİLİKLER POPUP
══════════════════════════════════════ */
function checkWhatsNew(){
  const lastSeen = localStorage.getItem('bai_whats_new_seen');
  if(lastSeen === 'v7.7') return;
  const modal = document.getElementById('whatsNewModal');
  if(modal) modal.classList.add('show');
}

function closeWhatsNew(markSeen){
  const modal = document.getElementById('whatsNewModal');
  if(modal) modal.classList.remove('show');
  if(markSeen) localStorage.setItem('bai_whats_new_seen','v7.7');
}

/* ══════════════════════════════════════
   v7.3 — KLAVYE KISAYOLLARI
══════════════════════════════════════ */
function initKeyboardShortcuts(){
  document.addEventListener('keydown', e => {
    // Ctrl+K veya Cmd+K — Komut Paleti
    if((e.ctrlKey||e.metaKey) && e.key==='k'){
      e.preventDefault();
      const p = document.getElementById('cmdPalette');
      if(p?.classList.contains('show')) closeCmdPalette();
      else openCmdPalette();
    }
    // ESC — aktif modal kapat
    if(e.key==='Escape'){
      const p = document.getElementById('cmdPalette');
      if(p?.classList.contains('show')){ closeCmdPalette(); return; }
      const wn = document.getElementById('whatsNewModal');
      if(wn?.classList.contains('show')){ closeWhatsNew(false); return; }
    }
    // Ctrl+/ veya ? — kısayol ipucu
    if((e.ctrlKey||e.metaKey) && e.key=='/'){
      e.preventDefault();
      toast('Ctrl+K → Komut Paleti | Ctrl+Enter → Analiz Et','ok');
    }
    // Ctrl+Enter — ticker analiz et (ana ekranda)
    if((e.ctrlKey||e.metaKey) && e.key==='Enter'){
      const ticker = document.getElementById('tickerInp')?.value?.trim();
      if(ticker) startAnalysis();
    }
  });
}

/* ══════════════════════════════════════
   v7.3 — renderResults OVERRIDE
   Stale data kontrolü + anomali banner ekle
══════════════════════════════════════ */
function renderResults(rec){
  renderResultsCore(rec);
  // Anomali tespiti
  const anomalies = checkDataStaleness(rec?.market);
  renderAnomalyBanner(anomalies);
  // Portföy risk panelini de güncelle
  renderPortfolioRiskPanel();
}

/* ══════════════════════════════════════
   v7.3 — INIT (Ana giriş noktası)
══════════════════════════════════════ */
function init(){
  initCore();
  loadIndicatorConfig();
  initDensity();
  initKeyboardShortcuts();
  // Yenilikler popup: küçük gecikme ile göster
  setTimeout(checkWhatsNew, 1200);
  // Sidebar'a komut paleti butonu ekle (bottom)
  const sBottom = document.querySelector('.s-bottom');
  if(sBottom){
    const cmdBtn = document.createElement('button');
    cmdBtn.className = 'nav-btn';
    cmdBtn.title = 'Komut Paleti (Ctrl+K)';
    cmdBtn.innerHTML = '⌘<span class="tip">Komut Paleti (Ctrl+K)</span>';
    cmdBtn.onclick = openCmdPalette;
    sBottom.insertAdjacentElement('afterbegin', cmdBtn);
  }
}
/* ══════════════════════════════════════
   v7.7 — AÇIK/KOYU MOD
══════════════════════════════════════ */
function loadTheme(){
  lightMode = localStorage.getItem('bai_theme') === 'light';
  applyTheme();
}
function applyTheme(){
  document.body.classList.toggle('light-mode', lightMode);
  const btn = document.getElementById('themeToggle');
  if(btn) btn.textContent = lightMode ? '🌙' : '☀️';
}
function toggleTheme(){
  lightMode = !lightMode;
  localStorage.setItem('bai_theme', lightMode ? 'light' : 'dark');
  applyTheme();
}

/* ══════════════════════════════════════
   v7.7 — MODEL SEÇİCİ KATLANABILIR
══════════════════════════════════════ */
function loadModelSelectorState(){
  modelSelectorCollapsed = localStorage.getItem('bai_ms_collapsed') === '1';
  applyModelSelectorState();
}
function applyModelSelectorState(){
  const col = document.getElementById('msCollapsible');
  const btn = document.getElementById('msCollapseBtn');
  const info = document.getElementById('msCollapseInfo');
  if(!col || !btn) return;
  if(modelSelectorCollapsed){
    col.style.maxHeight = '0';
    col.classList.add('collapsed');
    btn.classList.add('collapsed');
  } else {
    col.style.maxHeight = '2000px';
    col.classList.remove('collapsed');
    btn.classList.remove('collapsed');
  }
  if(info){
    info.textContent = selectedModelIds.size > 0
      ? `${selectedModelIds.size} model seçili`
      : 'Model seçilmedi';
  }
}
function toggleModelSelector(){
  modelSelectorCollapsed = !modelSelectorCollapsed;
  localStorage.setItem('bai_ms_collapsed', modelSelectorCollapsed ? '1' : '0');
  applyModelSelectorState();
}

/* ══════════════════════════════════════
   v7.7 — FAVORİLERE DİREKT EKLEME
══════════════════════════════════════ */
function addFavDirect(){
  const inp = document.getElementById('favDirectInp');
  const noteInp = document.getElementById('favDirectNote');
  const ticker = (inp?.value||'').trim().toUpperCase();
  const note = noteInp?.value.trim() || '';
  if(!ticker){ toast('Sembol gir!','fail'); return; }
  if(favorites.some(f=>f.ticker===ticker)){ toast(`${ticker} zaten favorilerde`,'fail'); return; }
  favorites.push({ ticker, name: getBistName(ticker)||ticker, consensus:'—', date: new Date().toISOString(), note });
  localStorage.setItem('bai_favorites', JSON.stringify(favorites));
  if(inp) inp.value='';
  if(noteInp) noteInp.value='';
  updateStats();
  renderFavorites();
  toast(`${ticker} favorilere eklendi ⭐`,'ok');
}

/* ══════════════════════════════════════
   v7.7 — KAP: 5 kategori + panel + filtreler
══════════════════════════════════════ */
function classifyKAPItem(title, discType){
  const t = (' ' + String(title||'') + ' ' + String(discType||'') + ' ').toLowerCase();
  if(/(spk\s*ceza|spk\s*idari|bddk\s*ceza|bddk\s*uyar|bddk\s*karar|yaptırım|yaptirim|mahkeme|temyiz|fezleke|dava\s+aç|davaya|idari\s+para\s+cezası|soruşturma\s+izni|para\s+cezası)/i.test(t)) return 'penalty';
  if(/(özel\s+durum|iflas|konkordato|birleşme|birlesme|devralma|satın\s+alma|satin\s+alma|hukuki\s+birleşme|sermaye\s+arttırım|sermaye\s+artırım)/i.test(t)) return 'critical';
  if(/(geri\s*alım|geri\s*alim|hisse\s+geri|bedelsiz|bölünme|bolunme|pay\s+satış|pay\s+satis|hisse\s+satış|brüt\s+takas|sermaye\s+azaltım|sermaye\s+azaltim)/i.test(t)) return 'corporate';
  if(/(bilanço|bilanco|mali\s+tablo|finansal\s+sonuç|finansal\s+sonuc|temettü|temettu|kar\s+payı|kar\s+payi|yönetim\s+değiş|yonetim\s+degis|genel\s+kurul|sözleşme|sozlesme|ceo|genel\s+müdür|genel\s+mudur)/i.test(t)) return 'important';
  if(/(faaliyet\s+raporu|rutin\s+açıklama|faaliyet\s+bildirim)/i.test(t)) return 'info';
  return 'info';
}

function normalizeKapCat(k){
  const c = k.kapCat;
  if(c==='critical'||c==='penalty'||c==='important'||c==='corporate'||c==='info') return c;
  if(k.level==='critical') return 'critical';
  if(k.level==='important') return 'important';
  if(k.level==='info') return 'info';
  return 'info';
}

function kapCatLabel(cat){
  return ({ critical:'KRİTİK', penalty:'CEZA / YAPTIRIM', important:'ÖNEMLİ', corporate:'HİSSE HAREKETİ', info:'BİLGİ' })[cat] || 'BİLGİ';
}

function kapCatIcon(cat){
  return ({ critical:'🔴', penalty:'🟠', important:'🟡', corporate:'🟣', info:'🔵' })[cat] || '🔵';
}

function escHtml(s){
  return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function setKapFilter(f){
  const s = window.__bai_lastKap;
  if(!s || !s.allItems || !s.ticker) return;
  renderKAPPanel(s.ticker, s.allItems, { filter: f });
}

function renderKAPPanel(ticker, kapItems, opts){
  opts = opts || {};
  const wrap = document.getElementById('kapPanelWrap');
  if(!wrap) return;
  const isBIST = ticker.endsWith('.IS') || ticker.endsWith('.E');
  if(!isBIST || !kapItems || !kapItems.length){ wrap.innerHTML=''; window.__bai_lastKap=null; return; }

  const prev = window.__bai_lastKap;
  let filter = opts.filter;
  if(filter === undefined){
    filter = (opts.keepFilter && prev && prev.ticker === ticker) ? (prev.filter || 'all') : 'all';
  }
  window.__bai_lastKap = { ticker, allItems: kapItems, filter };

  const withCat = kapItems.map(k=>({ ...k, _cat: normalizeKapCat(k) }));
  const filtered = withCat.filter(k=>{
    if(filter==='all') return true;
    if(filter==='critical') return k._cat==='critical';
    if(filter==='penalty') return k._cat==='penalty';
    if(filter==='important') return k._cat==='important' || k._cat==='corporate';
    return true;
  });

  const cnt = c => withCat.filter(k=>k._cat===c).length;
  const nCrit = cnt('critical'), nPen = cnt('penalty'), nImp = cnt('important'), nCorp = cnt('corporate'), nInfo = cnt('info');
  const totalCount = withCat.length;
  const hasAlert = nCrit > 0 || nPen > 0;
  const statusColor = hasAlert ? 'var(--red)' : (nImp+nCorp)>0 ? 'var(--amber)' : 'var(--blue)';
  const statusText = hasAlert ? '⚠️ Kritik / Ceza sinyali' : (nImp+nCorp)>0 ? '📌 Önemli bildirimler' : 'ℹ️ Genelde bilgilendirme';

  const mem = ticker.replace(/\.(IS|E)$/i,'').toUpperCase();
  const defaultKapLink = `https://www.kap.org.tr/tr/sirket-bilgileri/overview/${mem}`;

  const btn = (id, label)=>`<button type="button" class="kap-filter-btn ${filter===id?'on':''}" onclick="setKapFilter('${id}')">${label}</button>`;

  wrap.innerHTML=`
    <div class="kap-panel-v77">
      <div class="kap-panel-inner">
        <div class="kap-panel-head-row">
          <span style="font-size:22px">📋</span>
          <div class="kap-panel-title-block">
            <div class="kap-panel-eyebrow">Kamuoyu Aydınlatma Platformu</div>
            <div class="kap-panel-title">
              KAP bildirimleri
              <span style="font-size:12px;font-weight:800;color:var(--muted2)">${escHtml(ticker)}</span>
            </div>
            <div class="kap-panel-filters">
              ${btn('all','Tümü')}
              ${btn('critical','Kritik')}
              ${btn('penalty','Ceza')}
              ${btn('important','Önemli')}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
            <span style="font-size:10px;font-weight:800;padding:4px 10px;border-radius:8px;background:${hasAlert?'var(--red-dim)':(nImp+nCorp)>0?'var(--amber-dim)':'var(--blue-dim)'};color:${statusColor};border:1px solid ${statusColor}">${statusText}</span>
            <span style="font-size:11px;color:var(--muted2)">${totalCount} kayıt · K:${nCrit} C:${nPen} Ö:${nImp} H:${nCorp} B:${nInfo}</span>
          </div>
        </div>
        <div class="kap-items-v77">
          ${filtered.length===0 ? '<div style="font-size:12px;color:var(--muted);padding:10px 4px">Bu filtrede gösterilecek bildirim yok.</div>' : filtered.map(k=>{
            const cat = k._cat;
            const link = k.kapLink || defaultKapLink;
            return `
          <div class="kap-item-v77 cat-${cat}">
            <span class="kap-item-icon">${kapCatIcon(cat)}</span>
            <div class="kap-item-body">
              <div class="kap-item-title">${escHtml(k.title)}</div>
              ${k.summary ? `<div class="kap-item-summary">${escHtml(k.summary)}</div>` : ''}
              <div class="kap-item-meta">
                <span>${escHtml(k.publisher||'KAP')} · ${k.ago} dk önce</span>
                <a class="kap-link" href="${String(link).replace(/"/g,'')}" target="_blank" rel="noopener noreferrer">kap.org.tr ↗</a>
              </div>
            </div>
            <span class="kap-item-badge cat-${cat}">${kapCatLabel(cat)}</span>
          </div>`;
          }).join('')}
        </div>
      </div>
      <div class="kap-footnote">
        Sınıflandırma başlık anahtar kelimeleriyle otomatik yapılır; yatırım tavsiyesi değildir. Resmî metin ve tam bildirim için KAP sitesini kullanın.
      </div>
    </div>`;
}

/* ══════════════════════════════════════
   v7.7 — BIST HABERLERİ FİLTRELE
   BIST modunda sadece BIST hisselerine ait haberler
   1A: Yahoo haberleri — son 2 saat değil, BIST seans penceresi (TR 10:00–18:00)
══════════════════════════════════════ */
function istanbulDateParts(ms){
  const d = new Date(ms);
  const parts = new Intl.DateTimeFormat('en-GB',{ timeZone:'Europe/Istanbul', weekday:'short', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false }).formatToParts(d);
  const o = {};
  for(const p of parts){ if(p.type!=='literal') o[p.type]=p.value; }
  return {
    wd:o.weekday,
    y:+o.year, m:+o.month, d:+o.day, h:+o.hour, min:+o.minute,
  };
}
function istanbulLocalToUtcMs(y,m,d,h,mi,s){
  const pad=n=>String(n).padStart(2,'0');
  return new Date(`${y}-${pad(m)}-${pad(d)}T${pad(h)}:${pad(mi)}:${pad(s)}+03:00`).getTime();
}
function formatTrDate(y,m,d){
  const pad=n=>String(n).padStart(2,'0');
  return `${pad(d)}.${pad(m)}.${y}`;
}
/** Son tamamlanan iş günü (Cmt-Paz hariç) — Pazartesi seans öncesi Cuma döner */
function istanbulPreviousTradingYmd(fromMs){
  let t = fromMs - 12*3600000;
  for(let i=0;i<14;i++){
    const p = istanbulDateParts(t);
    if(p.wd!=='Sat' && p.wd!=='Sun') return { y:p.y, m:p.m, d:p.d };
    t -= 86400000;
  }
  const p = istanbulDateParts(fromMs);
  return { y:p.y, m:p.m, d:p.d };
}
/** Son Cuma (hafta sonu seans özeti için) */
function istanbulLastFridayYmd(fromMs){
  let t = fromMs;
  for(let i=0;i<8;i++){
    const p = istanbulDateParts(t);
    if(p.wd==='Fri') return { y:p.y, m:p.m, d:p.d };
    t -= 86400000;
  }
  return istanbulPreviousTradingYmd(fromMs);
}
/**
 * Yahoo BIST haberleri için zaman penceresi (yayın zamanı providerPublishTime ile).
 * @returns {{ startMs:number, endMs:number, headlinePrefix:string, sessionDateLabel:string }}
 */
function getBISTYahooNewsSessionWindow(){
  const now = Date.now();
  const p = istanbulDateParts(now);
  const minOfDay = p.h*60+p.min;
  const isWeekend = p.wd==='Sat' || p.wd==='Sun';
  let sy, sm, sd, startMs, endMs, headlinePrefix;

  if(isWeekend){
    const f = istanbulLastFridayYmd(now);
    sy=f.y; sm=f.m; sd=f.d;
    startMs = istanbulLocalToUtcMs(sy,sm,sd,10,0,0);
    endMs = istanbulLocalToUtcMs(sy,sm,sd,18,0,0);
    headlinePrefix = 'Son seans';
  } else if(minOfDay < 10*60){
    const prev = istanbulPreviousTradingYmd(now);
    sy=prev.y; sm=prev.m; sd=prev.d;
    startMs = istanbulLocalToUtcMs(sy,sm,sd,10,0,0);
    endMs = istanbulLocalToUtcMs(sy,sm,sd,18,0,0);
    headlinePrefix = 'Son seans';
  } else if(minOfDay < 18*60){
    sy=p.y; sm=p.m; sd=p.d;
    startMs = istanbulLocalToUtcMs(sy,sm,sd,10,0,0);
    endMs = now;
    headlinePrefix = 'Bugün seans boyunca';
  } else {
    sy=p.y; sm=p.m; sd=p.d;
    startMs = istanbulLocalToUtcMs(sy,sm,sd,10,0,0);
    endMs = istanbulLocalToUtcMs(sy,sm,sd,18,0,0);
    headlinePrefix = 'Son seans';
  }

  const sessionDateLabel = formatTrDate(sy,sm,sd);
  return { startMs, endMs, headlinePrefix, sessionDateLabel };
}

async function scanNewsBIST(ticker, companyName){
  const isBIST = ticker.endsWith('.IS') || ticker.endsWith('.E');
  const newsItems = [];
  const kapItems = [];
  const sessionWin = getBISTYahooNewsSessionWindow();

  const kapNorm = s => (s||'').toLowerCase().replace(/\s+/g,' ').trim().slice(0,120);

  const kapApiPromise = isBIST ? fetchKAPNews(ticker) : Promise.resolve([]);

  // Yahoo Finance haberleri
  try{
    const yUrl = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(ticker)}&newsCount=8&quotesCount=0`;
    const ctrl = new AbortController();
    const t = setTimeout(()=>ctrl.abort(), 6000);
    const r = await fetch(`${CF_WORKER}/?url=${encodeURIComponent(yUrl)}`, { signal: ctrl.signal });
    clearTimeout(t);
    if(r.ok){
      const text = await r.text();
      if(text && !text.trim().startsWith('<')){
        const d = JSON.parse(text);
        (d.news||[]).forEach(n=>{
          const pubSec = n.providerPublishTime;
          if(!pubSec) return;
          const pubMs = pubSec * 1000;
          if(pubMs < sessionWin.startMs || pubMs > sessionWin.endMs) return;
          const ago = Date.now()/1000 - pubSec;

          // BIST modunda: sadece bu hisseye ait veya Türkiye/şirket adına ait haberler
          if(isBIST){
            const tickerBase = ticker.replace('.IS','').replace('.E','').toLowerCase();
            const compLow = (companyName||'').toLowerCase();
            const titleLow = (n.title||'').toLowerCase();
            // Haber bu hisseden bahsetmiyor mu? Atla
            const relevant = titleLow.includes(tickerBase) || titleLow.includes(compLow.split(' ')[0]) || titleLow.includes('türkiye') || titleLow.includes('turkey') || titleLow.includes('bist') || titleLow.includes('borsa istanbul') || titleLow.includes('kap') || titleLow.includes('spk');
            if(!relevant) return;
          }

          const isNeg = /(ceza|zarar|düşüş|satış|uyarı|risk|dava|kayıp|kriz|fine|penalty|loss|decline)/i.test(n.title);
          const isPos = /(kar|büyüme|artış|rekor|temettü|ihracat|anlaşma|profit|growth|dividend|deal|surge)/i.test(n.title);
          const isKAP = /(kap|spk|bddk|özel durum|kamuoyu|bildirim|açıklama|genel kurul|temettü|bedelsiz)/i.test(n.title);

          if(isKAP && isBIST){
            const mem = ticker.replace(/\.(IS|E)$/i,'').toUpperCase();
            const kapCat = classifyKAPItem(n.title, '');
            kapItems.push({
              title: n.title, publisher: n.publisher||'Yahoo Finance',
              ago: Math.round(ago/60), kapCat,
              kapLink: `https://www.kap.org.tr/tr/sirket-bilgileri/overview/${mem}`,
              summary: null,
              sourceYahoo: true,
            });
          } else {
            newsItems.push({
              title: n.title, publisher: n.publisher||'Yahoo Finance',
              ago: Math.round(ago/60),
              type: isNeg?'danger':isPos?'positive':'neutral',
              icon: isNeg?'⚠️':isPos?'📈':'📰',
            });
          }
        });
      }
    }
  }catch{ /* opsiyonel */ }

  const kapApiRows = await kapApiPromise;
  if(isBIST && kapApiRows && kapApiRows.length){
    const fromApi = [];
    kapApiRows.forEach(row=>{
      const tit = row.title || '';
      const kn = kapNorm(tit);
      if(!kn) return;
      const plainTit = tit.replace(/^\[KAP\]\s*/, '');
      const kapCat = row.kapCat || classifyKAPItem(plainTit, '');
      fromApi.push({
        title: tit,
        publisher: row.publisher || 'KAP',
        ago: row.ago,
        kapCat,
        kapLink: row.kapLink || 'https://www.kap.org.tr/',
        summary: null,
        sourceKapApi: true,
      });
    });
    const merged = [];
    fromApi.forEach(k=>{
      if(merged.some(x=> kapNorm(x.title)===kapNorm(k.title))) return;
      merged.push(k);
    });
    kapItems.forEach(k=>{
      if(merged.some(x=> kapNorm(x.title)===kapNorm(k.title))) return;
      merged.push(k);
    });
    kapItems.length = 0;
    merged.forEach(k=> kapItems.push(k));
  }

  return { newsItems, kapItems, yahooSession: sessionWin };
}

/* ══════════════════════════════════════
   v7.7 — AI TRACK RECORD
   Geçmiş analizlerde AI tahminlerini gerçek
   fiyatla karşılaştırır
══════════════════════════════════════ */
function calcAITrackRecord(){
  const hist = getHist();
  const modelStats = {}; // modelId -> {total, correct, predictions}
  hist.forEach(rec=>{
    if(!rec.results || !rec.market?.price) return;
    const recDate = new Date(rec.date);
    const daysSince = (Date.now() - recDate.getTime()) / (1000*60*60*24);
    if(daysSince < 3) return; // En az 3 gün geçmeli
    // Sonraki fiyatı bul (aynı hissenin sonraki analizi)
    const laterRec = hist.find(h=>
      h.ticker===rec.ticker &&
      new Date(h.date) > recDate &&
      h.market?.price > 0
    );
    if(!laterRec) return;
    const laterPrice = laterRec.market.price;
    const actualChange = ((laterPrice - rec.market.price) / rec.market.price) * 100;
    Object.entries(rec.results).forEach(([modelId, res])=>{
      if(res.status !== 'ok') return;
      if(!modelStats[modelId]) modelStats[modelId] = {
        name: res.modelName||modelId.split('/').pop(),
        total: 0, correct: 0, avgError: 0, errors: []
      };
      const predicted = res.recommendation;
      const actualDir = actualChange > 2 ? 'AL' : actualChange < -2 ? 'SAT' : 'TUT';
      const isCorrect = predicted === actualDir || (predicted==='AL'&&actualChange>0) || (predicted==='SAT'&&actualChange<0);
      modelStats[modelId].total++;
      if(isCorrect) modelStats[modelId].correct++;
      modelStats[modelId].errors.push(Math.abs(actualChange));
    });
  });
  return modelStats;
}

function renderTrackRecord(){
  const el = document.getElementById('extra-backtest');
  if(!el) return;
  const stats = calcAITrackRecord();
  const entries = Object.entries(stats).filter(([,s])=>s.total>=2);
  if(!entries.length) return;
  const trackHtml = `
    <div class="track-record-card" style="margin-top:16px">
      <div class="tr-title">🎯 AI Tahmin İsabeti — Geçmiş Analizler</div>
      <div style="font-size:11px;color:var(--muted2);margin-bottom:12px">AL/SAT tahminlerini gerçek fiyat hareketleriyle karşılaştırır. En az 2 analiz gerekli.</div>
      <div class="tr-grid">
        ${entries.sort((a,b)=>(b[1].correct/b[1].total)-(a[1].correct/a[1].total)).map(([id,s])=>{
          const acc = Math.round((s.correct/s.total)*100);
          const col = acc>=60?'var(--green)':acc>=45?'var(--amber)':'var(--red)';
          const meta = getProviderMeta(id);
          return `<div class="tr-model-card">
            <div class="tr-model-name">${meta.icon} ${s.name}</div>
            <div class="tr-accuracy" style="color:${col}">${acc}%</div>
            <div class="tr-stat">${s.correct}/${s.total} doğru tahmin</div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  el.insertAdjacentHTML('beforeend', trackHtml);
}

init();
</script>
</body>
</html>
