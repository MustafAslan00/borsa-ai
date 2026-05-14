  panel.style.display = 'block';
  const price = mkt.price;
  const cur   = mkt.currency || '₺';

  const rsiClass = t.rsi14 >= 70 ? 'rsi-ob' : t.rsi14 <= 30 ? 'rsi-os' : 'rsi-neut';
  const rsiLabel = t.rsi14 >= 70 ? 'Aşırı Alım' : t.rsi14 <= 30 ? 'Aşırı Satım' : 'Nötr';

  const macdClass = t.macdHist > 0 ? 'tech-bull' : t.macdHist < 0 ? 'tech-bear' : 'tech-neut';
  const trendClass = t.trendSignal === 'YUKARI' ? 'tech-bull' : t.trendSignal === 'AŞAĞI' ? 'tech-bear' : 'tech-neut';
  const scoreClass = t.signalScore >= 70 ? 'tech-bull' : t.signalScore >= 45 ? 'tech-neut' : 'tech-bear';
  const volClass = t.volRegime === 'Yüksek' ? 'tech-bull' : t.volRegime === 'Düşük' ? 'tech-bear' : 'tech-neut';
  const rrClass = t.rrRatio != null && t.rrRatio >= 1.5 ? 'tech-bull' : t.rrRatio != null && t.rrRatio < 1 ? 'tech-bear' : 'tech-neut';
  const adxClass = t.adx14 >= 25 ? 'tech-bull' : t.adx14 >= 18 ? 'tech-neut' : 'tech-bear';
  const vrClass = t.volatilityRegime === 'Sert' ? 'tech-bear' : t.volatilityRegime === 'Sakin' ? 'tech-bull' : 'tech-neut';

  const maPos = (val, label) => {
    if(!val) return `<div class="tech-item"><div class="tech-item-label">${label}</div><div class="tech-item-val tech-neut">N/A</div></div>`;
    const cls = price > val ? 'tech-bull' : 'tech-bear';
    const pct = (((price - val) / val) * 100).toFixed(1);
    const dir = price > val ? '▲' : '▼';
    return `<div class="tech-item">
      <div class="tech-item-label">${label}</div>
      <div class="tech-item-val ${cls}">${cur}${val}</div>
      <div class="tech-item-sub ${cls}">${dir} ${Math.abs(pct)}% ${price > val ? 'üzerinde':'altında'}</div>
    </div>`;
  };

  grid.innerHTML = `
    <!-- Trend -->
    <div class="tech-item" style="grid-column:span 2">
      <div class="tech-item-label">📊 Genel Trend Sinyali</div>
      <div class="tech-item-val ${trendClass}" style="font-size:15px">${t.trendSignal}</div>
      <div class="tech-item-sub">${t.dataPoints} günlük veri · MA20/50/200 + MACD + RSI bazlı</div>
    </div>
    <div class="tech-item" style="grid-column:span 2">
      <div class="tech-item-label">🏁 Birleşik Sinyal Skoru</div>
      <div class="tech-item-val ${scoreClass}" style="font-size:18px">${t.signalScore ?? 'N/A'}/100</div>
      <div class="tech-item-sub">Trend + momentum + hacim + volatilite birleşik puanı</div>
    </div>
    <!-- RSI -->
    <div class="tech-item">
      <div class="tech-item-label">RSI (14)</div>
      <div class="tech-item-val ${rsiClass}">${t.rsi14 ?? 'N/A'}</div>
      <div class="tech-item-sub ${rsiClass}">${rsiLabel}</div>
    </div>
    <!-- MACD -->
    <div class="tech-item">
      <div class="tech-item-label">MACD</div>
      <div class="tech-item-val ${macdClass}">${t.macdLine ?? 'N/A'}</div>
      <div class="tech-item-sub ${macdClass}">Sinyal: ${t.macdSignal ?? 'N/A'} · Hist: ${t.macdHist ?? 'N/A'}</div>
    </div>
    <!-- MA'lar -->
    ${maPos(t.ma20,  'MA 20')}
    ${maPos(t.ma50,  'MA 50')}
    ${maPos(t.ma200, 'MA 200')}
    <!-- Bollinger -->
    <div class="tech-item">
      <div class="tech-item-label">Bollinger Üst</div>
      <div class="tech-item-val ${price >= (t.bbUpper||Infinity) ? 'tech-bear':'tech-neut'}">${t.bbUpper ?? 'N/A'}</div>
      <div class="tech-item-sub">Genişlik: ${t.bbWidth ?? 'N/A'}%</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">Bollinger Alt</div>
      <div class="tech-item-val ${price <= (t.bbLower||0) ? 'tech-bull':'tech-neut'}">${t.bbLower ?? 'N/A'}</div>
      <div class="tech-item-sub">Alt bant ${price <= (t.bbLower||0) ? '⚡ dokunuyor':''}</div>
    </div>
    <!-- ATR -->
    <div class="tech-item">
      <div class="tech-item-label">ATR (14)</div>
      <div class="tech-item-val tech-neut">${t.atr14 ?? 'N/A'}</div>
      <div class="tech-item-sub">Günlük volatilite</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">ADX (14)</div>
      <div class="tech-item-val ${adxClass}">${t.adx14 ?? 'N/A'}</div>
      <div class="tech-item-sub">${t.adx14 >= 25 ? 'Trend güçlü' : t.adx14 >= 18 ? 'Trend orta' : 'Trend zayıf'}</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">Volatilite Rejimi</div>
      <div class="tech-item-val ${vrClass}">${t.volatilityRegime ?? 'N/A'}</div>
      <div class="tech-item-sub">ATR/Fiyat: %${t.volPct ?? 'N/A'}</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">Hacim Rejimi</div>
      <div class="tech-item-val ${volClass}">${t.volRegime ?? 'N/A'}</div>
      <div class="tech-item-sub">Oran: ${t.volRatio ?? 'N/A'}x · 20G ort: ${t.volAvg20 ? fmtNum(t.volAvg20) : 'N/A'}</div>
    </div>
    <!-- Destek/Direnç -->
    <div class="tech-item">
      <div class="tech-item-label">20G Direnç</div>
      <div class="tech-item-val tech-bear">${t.recentHigh ?? 'N/A'}</div>
      <div class="tech-item-sub">Son 20 gün zirvesi</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">20G Destek</div>
      <div class="tech-item-val tech-bull">${t.recentLow ?? 'N/A'}</div>
      <div class="tech-item-sub">Son 20 gün dibi</div>
    </div>
    <div class="tech-item">
      <div class="tech-item-label">Risk/Ödül (R:R)</div>
      <div class="tech-item-val ${rrClass}">${t.rrRatio ?? 'N/A'}</div>
      <div class="tech-item-sub">Stop: ${t.stopLoss ?? 'N/A'} · Hedef: ${t.target1 ?? 'N/A'}</div>
    </div>
  `;

  // ── Faz 2 göstergeleri ekle
  if(t.stochRsiK != null || t.williamsR != null || t.cci20 != null || t.mfi14 != null || t.obv != null || t.supertrendDir != null){
    const stochKCls = (t.stochRsiK??50) > 80 ? 'tech-bear' : (t.stochRsiK??50) < 20 ? 'tech-bull' : 'tech-neut';
    const stochLbl = (t.stochRsiK??50) > 80 ? 'Aşırı Alım' : (t.stochRsiK??50) < 20 ? 'Aşırı Satım' : 'Nötr';
    const wrCls   = (t.williamsR??-50) >= -20 ? 'tech-bear' : (t.williamsR??-50) <= -80 ? 'tech-bull' : 'tech-neut';
    const wrLbl   = (t.williamsR??-50) >= -20 ? 'Aşırı Alım' : (t.williamsR??-50) <= -80 ? 'Aşırı Satım' : 'Nötr';
    const cciCls  = (t.cci20??0) > 100 ? 'tech-bear' : (t.cci20??0) < -100 ? 'tech-bull' : 'tech-neut';
    const mfiCls  = (t.mfi14??50) > 70 ? 'tech-bear' : (t.mfi14??50) < 30 ? 'tech-bull' : 'tech-neut';
    const mfiLbl  = (t.mfi14??50) > 70 ? 'Aşırı Alım' : (t.mfi14??50) < 30 ? 'Aşırı Satım' : 'Nötr';
    const obvCls  = t.obvTrend === 'Yükselen' ? 'tech-bull' : t.obvTrend === 'Düşen' ? 'tech-bear' : 'tech-neut';
    const stCls   = t.supertrendDir === 'Yükseliş' ? 'tech-super-bull' : 'tech-super-bear';

    // Signal conflict banner
    const conflictBanner = t.signalConflict
      ? `<div class="tech-item" style="grid-column:1/-1">
          <div class="tech-item-label">⚡ Sinyal Çakışması</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px">
            <span class="sig-conflict">⚠️ ${t.conflictLevel} Çakışma — Güven düşürüldü</span>
            <span style="font-size:11px;color:var(--muted2)">${t.bullCount} Yükseliş · ${t.bearCount} Düşüş sinyali (${t.totalSig} toplam)</span>
          </div>
        </div>`
      : `<div class="tech-item" style="grid-column:1/-1">
          <div class="tech-item-label">✅ Sinyal Uyumu</div>
          <div style="font-size:11px;color:var(--green);margin-top:4px">${t.bullCount} Yükseliş · ${t.bearCount} Düşüş — Sinyaller görece uyumlu</div>
        </div>`;

    // Pivot Points
    const pivotHtml = t.pivotP != null ? `
      <div class="tech-item" style="grid-column:span 2">
        <div class="tech-item-label">🎯 Pivot Noktaları (Classic)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:11px;font-family:'JetBrains Mono',monospace">
          <span style="color:var(--red)">R2: ${t.pivotR2}</span>
          <span style="color:var(--red)">R1: ${t.pivotR1}</span>
          <span style="color:var(--text);font-weight:800">P: ${t.pivotP}</span>
          <span style="color:var(--green)">S1: ${t.pivotS1}</span>
          <span style="color:var(--green)">S2: ${t.pivotS2}</span>
        </div>
      </div>` : '';

    grid.innerHTML += `
      <div class="tech-item" style="grid-column:1/-1;border-top:1px solid var(--border);padding-top:12px;margin-top:4px">
        <div class="tech-item-label" style="font-size:10px;letter-spacing:.1em">📡 FAZ 2 — GENİŞLETİLMİŞ TEKNİK GÖSTERGELER</div>
      </div>
      ${conflictBanner}
      <div class="tech-item">
        <div class="tech-item-label">Stoch RSI %K</div>
        <div class="tech-item-val ${stochKCls}">${t.stochRsiK ?? 'N/A'}</div>
        <div class="tech-item-sub ${stochKCls}">%D: ${t.stochRsiD ?? 'N/A'} · ${stochLbl}</div>
      </div>
      <div class="tech-item">
        <div class="tech-item-label">Williams %R (14)</div>
        <div class="tech-item-val ${wrCls}">${t.williamsR ?? 'N/A'}</div>
        <div class="tech-item-sub ${wrCls}">${wrLbl}</div>
      </div>
      <div class="tech-item">
        <div class="tech-item-label">CCI (20)</div>
        <div class="tech-item-val ${cciCls}">${t.cci20 ?? 'N/A'}</div>
        <div class="tech-item-sub">${(t.cci20??0)>100?'Aşırı Alım':(t.cci20??0)<-100?'Aşırı Satım':'Nötr'}</div>
      </div>
      <div class="tech-item">
        <div class="tech-item-label">MFI (14)</div>
        <div class="tech-item-val ${mfiCls}">${t.mfi14 ?? 'N/A'}</div>
        <div class="tech-item-sub ${mfiCls}">${mfiLbl}</div>
      </div>
      <div class="tech-item">
        <div class="tech-item-label">OBV Trendi</div>
        <div class="tech-item-val ${obvCls}">${t.obvTrend ?? 'N/A'}</div>
        <div class="tech-item-sub">Para akışı yönü</div>
      </div>
      <div class="tech-item">
        <div class="tech-item-label">Supertrend (10,3)</div>
        <div class="tech-item-val ${stCls}">${t.supertrendDir ?? 'N/A'}</div>
        <div class="tech-item-sub">Seviye: ${t.supertrendVal ?? 'N/A'}</div>
      </div>
            ${pivotHtml}

      ${(()=>{
        const vw = t.vwap;
        const tn = t.tenkan, kj = t.kijun, sA = t.senkouA, sB = t.senkouB;
        if(vw == null && tn == null) return '';

        const vwapHtml = vw != null ? (() => {
          const vwCls = price > vw ? 'tech-bull' : 'tech-bear';
          const vwPct = price && vw ? (((price - vw) / vw) * 100).toFixed(1) : 'N/A';
          const vwDir = price > vw ? 'Üzerinde ▲' : 'Altında ▼';
          return `<div class="tech-item">
            <div class="tech-item-label">VWAP (20G)</div>
            <div class="tech-item-val ${vwCls}">${cur}${vw}</div>
            <div class="tech-item-sub ${vwCls}">Fiyat VWAP'ın ${vwDir} (%${Math.abs(vwPct)})</div>
          </div>`;
        })() : '';

        const ichiHtml = tn != null ? (() => {
          const sigCls = t.ichimokuSignal?.includes('Güçlü Yükseliş') ? 'tech-bull'
            : t.ichimokuSignal?.includes('Yükseliş') ? 'tech-bull'
            : t.ichimokuSignal?.includes('Güçlü Düşüş') ? 'tech-bear'
            : t.ichimokuSignal?.includes('Düşüş') ? 'tech-bear'
            : 'tech-neut';
          const tnCls = tn > kj ? 'tech-bull' : 'tech-bear';
          return `
            <div class="tech-item" style="grid-column:1/-1;border-top:1px solid var(--border);padding-top:10px;margin-top:2px">
              <div class="tech-item-label" style="font-size:10px;letter-spacing:.1em">☁️ FAZ 3 — VWAP & ICHİMOKU KINKO HYO</div>
            </div>
            <div class="tech-item" style="grid-column:span 2">
              <div class="tech-item-label">Ichimoku Sinyali</div>
              <div class="tech-item-val ${sigCls}" style="font-size:14px">${t.ichimokuSignal}</div>
              <div class="tech-item-sub">Bulut: ${t.ichimokuCloud}</div>
            </div>
            <div class="tech-item">
              <div class="tech-item-label">Tenkan-sen (9)</div>
              <div class="tech-item-val ${tnCls}">${cur}${tn}</div>
              <div class="tech-item-sub">${tn > kj ? 'Kijun Üstünde ▲' : 'Kijun Altında ▼'}</div>
            </div>
            <div class="tech-item">
              <div class="tech-item-label">Kijun-sen (26)</div>
              <div class="tech-item-val tech-neut">${cur}${kj}</div>
              <div class="tech-item-sub">Orta vadeli denge</div>
            </div>
            <div class="tech-item">
              <div class="tech-item-label">Senkou A (Bulut Üst)</div>
              <div class="tech-item-val ${sA >= sB ? 'tech-bull':'tech-bear'}">${cur}${sA}</div>
              <div class="tech-item-sub">Kumo üst sınırı</div>
            </div>
            <div class="tech-item">
              <div class="tech-item-label">Senkou B (Bulut Alt)</div>
              <div class="tech-item-val ${sA >= sB ? 'tech-bear':'tech-bull'}">${cur}${sB}</div>
              <div class="tech-item-sub">Kumo alt sınırı</div>
            </div>`;
        })() : '';

        return vwapHtml + ichiHtml;
      })()}
    `;
  }
}

// BIST hisseleri için şirket adı lookup
function getBistName(ticker){
  const t = POPULAR_TICKERS.find(p=>p.ticker===ticker.toUpperCase());
  return t?.name || null;
}

function getTickerMeta(ticker){
  return POPULAR_TICKERS.find(p=>p.ticker===ticker.toUpperCase()) || null;
}

const FUND_CONF_KEYS = ['pe','forwardPE','pb','ps','roe','roa','debtToEquity','currentRatio','profitMargin','revenueGrowth','earningsGrowth','dividendYield','beta','marketCap','eps'];
function calcFundConfidence(f){
  if(!f) return { score: 0, level: 'Düşük', count: 0, total: FUND_CONF_KEYS.length };
  const count = FUND_CONF_KEYS.reduce((s,k)=>s + (f[k] != null ? 1 : 0), 0);
  const score = Math.round((count / FUND_CONF_KEYS.length) * 100);
  const level = score >= 60 ? 'Yüksek' : score >= 35 ? 'Orta' : 'Düşük';
  return { score, level, count, total: FUND_CONF_KEYS.length };
}

const SECTOR_BENCHMARKS = {
  // BIST Sektörleri
  'Bankacılık':    { pe: 7.5,  pb: 0.95, roe: 18, debtEq: 8.5,  profMargin: 28 },
  'Havacılık':     { pe: 9.2,  pb: 1.45, roe: 16, debtEq: 1.8,  profMargin: 8  },
  'Holding':       { pe: 8.6,  pb: 1.10, roe: 14, debtEq: 0.9,  profMargin: 12 },
  'Enerji':        { pe: 10.4, pb: 1.30, roe: 13, debtEq: 1.4,  profMargin: 9  },
  'Perakende':     { pe: 12.8, pb: 2.10, roe: 19, debtEq: 0.7,  profMargin: 4  },
  'Savunma':       { pe: 14.5, pb: 2.70, roe: 22, debtEq: 0.5,  profMargin: 14 },
  'Otomotiv':      { pe: 10.1, pb: 1.60, roe: 20, debtEq: 0.8,  profMargin: 7  },
  'Teknoloji':     { pe: 16.0, pb: 3.10, roe: 17, debtEq: 0.3,  profMargin: 18 },
  'Kimya':         { pe: 11.2, pb: 1.55, roe: 15, debtEq: 1.0,  profMargin: 10 },
  'Metal':         { pe: 8.8,  pb: 1.20, roe: 16, debtEq: 0.9,  profMargin: 8  },
  'GYO':           { pe: 9.5,  pb: 0.80, roe: 11, debtEq: 1.6,  profMargin: 35 },
  'İnşaat':        { pe: 9.0,  pb: 1.05, roe: 12, debtEq: 1.2,  profMargin: 7  },
  'Gıda':          { pe: 13.5, pb: 2.20, roe: 18, debtEq: 0.6,  profMargin: 5  },
  'Telekom':       { pe: 11.8, pb: 2.50, roe: 20, debtEq: 1.3,  profMargin: 16 },
  'Cam':           { pe: 9.8,  pb: 1.35, roe: 14, debtEq: 0.8,  profMargin: 9  },
  'Tekstil':       { pe: 10.5, pb: 1.40, roe: 13, debtEq: 0.7,  profMargin: 6  },
  'Lojistik':      { pe: 11.0, pb: 1.80, roe: 16, debtEq: 0.9,  profMargin: 8  },
  'Sağlık':        { pe: 14.0, pb: 2.60, roe: 18, debtEq: 0.4,  profMargin: 12 },
  'Sigorta':       { pe: 10.2, pb: 1.50, roe: 15, debtEq: 3.0,  profMargin: 10 },
  'Çimento':       { pe: 9.2,  pb: 1.15, roe: 14, debtEq: 0.6,  profMargin: 11 },
  'Sanayi':        { pe: 10.8, pb: 1.60, roe: 15, debtEq: 0.8,  profMargin: 8  },
  'Dayanıklı Tük.':{ pe: 12.0, pb: 1.90, roe: 17, debtEq: 0.7,  profMargin: 6  },
  'Elektronik':    { pe: 13.5, pb: 2.40, roe: 16, debtEq: 0.5,  profMargin: 7  },
  'Madencilik':    { pe: 8.5,  pb: 1.30, roe: 15, debtEq: 0.5,  profMargin: 22 },
  'Turizm':        { pe: 11.5, pb: 1.70, roe: 14, debtEq: 1.0,  profMargin: 9  },
  // Global Sektörler
  'EV':            { pe: 45.0, pb: 8.00, roe: 12, debtEq: 0.2,  profMargin: 6  },
  'E-ticaret':     { pe: 60.0, pb: 9.00, roe: 8,  debtEq: 0.3,  profMargin: 3  },
  'Sosyal Medya':  { pe: 25.0, pb: 6.00, roe: 25, debtEq: 0.1,  profMargin: 28 },
  'Yarı İletken':  { pe: 30.0, pb: 7.50, roe: 22, debtEq: 0.2,  profMargin: 25 },
  'ETF':           { pe: 22.0, pb: 4.00, roe: 14, debtEq: 0.5,  profMargin: 14 },
};

function getSectorBenchmark(sector){
  if(!sector) return null;
  return SECTOR_BENCHMARKS[sector] || null;
}

/* ══════════════════════════════════════
   v7.3 — ADİL DEĞER PROXY + BORÇ SKORU
══════════════════════════════════════ */

/**
 * Adil Değer Proxy:
 *  1. Senaryo 1 — Sektör F/K × EPS: sektör F/K ortalamasına göre beklenen fiyat
 *  2. Senaryo 2 — Forward PE × EPS: ileriye dönük değerleme
 *  3. Graham Sayısı: sqrt(22.5 × EPS × (Price / PB))  ≈ sqrt(22.5 × EPS × BVPS)
 */
function calcFairValue(f, sectorBench, currentPrice) {
  if(!f || currentPrice <= 0) return null;
  const results = [];

  // Yöntem 1: Sektör F/K × EPS
  if(f.eps != null && sectorBench?.pe != null) {
    const fv = +(sectorBench.pe * f.eps).toFixed(2);
    if(fv > 0) results.push({ method: 'Sektör F/K × HBK', value: fv });
  }

  // Yöntem 2: Forward PE × EPS
  if(f.eps != null && f.forwardPE != null) {
    const fv = +(f.forwardPE * f.eps).toFixed(2);
    if(fv > 0) results.push({ method: 'İleriye Dönük F/K × HBK', value: fv });
  }

  // Yöntem 3: Graham Sayısı ≈ sqrt(22.5 × EPS × Price/PB)
  if(f.eps != null && f.pb != null && f.pb > 0 && f.eps > 0) {
    const bvps = currentPrice / f.pb;
    const graham = +Math.sqrt(22.5 * f.eps * bvps).toFixed(2);
    if(graham > 0) results.push({ method: 'Graham Sayısı', value: graham });
  }

  if(!results.length) return null;

  // Ağırlıklı ortalama
  const avg = +(results.reduce((s,r) => s + r.value, 0) / results.length).toFixed(2);
  const mos = +(((avg - currentPrice) / avg) * 100).toFixed(1);
  const mosLevel = mos >= 20 ? 'Ucuz' : mos >= 5 ? 'Makul' : mos >= -5 ? 'Nötr' : mos >= -20 ? 'Pahalı' : 'Çok Pahalı';
  return { fairValue: avg, mos, mosLevel, methods: results };
}

/**
 * Borç Sürdürülebilirlik Skoru (0-100):
 *  debtToEquity, currentRatio, profitMargin, earningsGrowth bazlı
 */
function calcDebtScore(f) {
  if(!f) return null;
  let score = 50;
  const breakdown = [];

  if(f.debtToEquity != null) {
    const d = f.debtToEquity;
    const pts = d < 0.5 ? 20 : d < 1.0 ? 12 : d < 1.5 ? 4 : d < 2.5 ? -6 : -16;
    score += pts;
    breakdown.push({ label: 'Borç/Özsermaye', val: d, pts });
  }
  if(f.currentRatio != null) {
    const cr = f.currentRatio;
    const pts = cr >= 2 ? 15 : cr >= 1.5 ? 8 : cr >= 1.0 ? 2 : -10;
    score += pts;
    breakdown.push({ label: 'Cari Oran', val: cr, pts });
  }
  if(f.profitMargin != null) {
    const pm = f.profitMargin;
    const pts = pm >= 15 ? 10 : pm >= 5 ? 5 : pm >= 0 ? 0 : -10;
    score += pts;
    breakdown.push({ label: 'Net Kar Marjı', val: pm + '%', pts });
  }
  if(f.earningsGrowth != null) {
    const eg = f.earningsGrowth;
    const pts = eg >= 20 ? 8 : eg >= 5 ? 4 : eg >= 0 ? 0 : eg >= -10 ? -4 : -10;
    score += pts;
    breakdown.push({ label: 'Kar Büyümesi', val: eg + '%', pts });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const level = score >= 70 ? 'Güçlü' : score >= 45 ? 'Orta' : 'Zayıf';
  const pillar = score >= 70 ? 'strong' : score >= 45 ? 'medium' : 'weak';
  return { score, level, pillar, breakdown };
}


/* ══════════════════════════════════════
   v7.3 — MAKRO DUYARLILIK ETİKETLERİ
══════════════════════════════════════ */
const MACRO_LABELS = {
  'Bankacılık':  [{ key:'faizHassas', label:'⚡ Faiz Hassas' }],
  'Havacılık':   [{ key:'kurHassas',  label:'💱 Kur Hassas'  }, { key:'emtiaHassas', label:'🛢️ Emtia Hassas' }],
  'Enerji':      [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'kurHassas',   label:'💱 Kur Hassas'  }],
  'Metal':       [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'ihracatci',   label:'🌍 İhracatçı'   }],
  'Holding':     [{ key:'duzenleyici',label:'⚖️ Çeşitlendirilmiş' }],
  'Perakende':   [{ key:'icTalep',    label:'🏠 İç Talep'    }, { key:'faizHassas',  label:'⚡ Faiz Hassas' }],
  'Savunma':     [{ key:'ihracatci',  label:'🌍 İhracatçı'   }, { key:'duzenleyici', label:'⚖️ Kamu Bağımlı' }],
  'GYO':         [{ key:'faizHassas', label:'⚡ Faiz Hassas' }, { key:'enflKorumal', label:'🔥 Enflasyon Korumalı' }],
  'İnşaat':      [{ key:'faizHassas', label:'⚡ Faiz Hassas' }, { key:'emtiaHassas', label:'🛢️ Emtia Hassas' }],
  'Gıda':        [{ key:'icTalep',    label:'🏠 İç Talep'    }, { key:'emtiaHassas', label:'🛢️ Emtia Hassas' }],
  'Telekom':     [{ key:'icTalep',    label:'🏠 İç Talep'    }, { key:'duzenleyici', label:'⚖️ Düzenleyici Risk' }],
  'Kimya':       [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'kurHassas',   label:'💱 Kur Hassas'  }],
  'Cam':         [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'ihracatci',   label:'🌍 İhracatçı'   }],
  'Tekstil':     [{ key:'ihracatci',  label:'🌍 İhracatçı'   }, { key:'kurHassas',   label:'💱 Kur Hassas'  }],
  'Lojistik':    [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'kurHassas',   label:'💱 Kur Hassas'  }],
  'Sigorta':     [{ key:'faizHassas', label:'⚡ Faiz Hassas' }, { key:'duzenleyici', label:'⚖️ Düzenleyici Risk' }],
  'Çimento':     [{ key:'emtiaHassas',label:'🛢️ Emtia Hassas'}, { key:'icTalep',     label:'🏠 İç Talep'    }],
  'Otomotiv':    [{ key:'kurHassas',  label:'💱 Kur Hassas'  }, { key:'emtiaHassas', label:'🛢️ Emtia Hassas' }],
  'Sağlık':      [{ key:'duzenleyici',label:'⚖️ Düzenleyici Risk' }, { key:'icTalep', label:'🏠 İç Talep'  }],
  'Teknoloji':   [{ key:'kurHassas',  label:'💱 Kur Hassas'  }, { key:'ihracatci',   label:'🌍 İhracatçı'   }],
};

function calcMacroLabels(sector) {
  if(!sector) return [];
  return MACRO_LABELS[sector] || [{ key:'duzenleyici', label:'⚖️ Genel' }];
}

/* ── XU100 veri çek (sadece BIST hisseleri için) ── */
async function fetchXU100() {
  const rawUrl = 'https://query1.finance.yahoo.com/v8/finance/chart/XU100.IS?interval=1d&range=2d';
  for(const fetchUrl of [`${CF_WORKER}/?url=${encodeURIComponent(rawUrl)}`, rawUrl]){
    try{
      const ctrl = new AbortController();
      const t = setTimeout(()=>ctrl.abort(), 8000);
      const r = await fetch(fetchUrl, { signal: ctrl.signal });
      clearTimeout(t);
      if(!r.ok) continue;
      const text = await r.text();
      if(!text || text.trim().startsWith('<')) continue;
      const d = JSON.parse(text);
      const meta = d.chart?.result?.[0]?.meta;
      if(!meta) continue;
      const price     = meta.regularMarketPrice ?? meta.previousClose ?? 0;
      const prev      = meta.previousClose ?? meta.chartPreviousClose ?? price;
      const changePct = prev ? ((price-prev)/prev*100) : 0;
      return { price: +price.toFixed(0), changePct: +changePct.toFixed(2) };
    }catch{ continue; }
  }
  return null;
}

function calcDataQuality(mkt, newsItems){
  const t = mkt?.technical || {};
  const f = mkt?.fundamentals || {};
  const fund = calcFundConfidence(f);
  let score = 0;
  if((mkt?.price || 0) > 0) score += 30;
  if((mkt?.vol || 0) > 0) score += 10;
  if(mkt?.h52 != null && mkt?.l52 != null) score += 10;
  if(t?.dataPoints >= 180) score += 20;
  else if(t?.dataPoints >= 60) score += 10;
  score += Math.round(fund.score * 0.2); // max 20
  if((newsItems || []).length > 0) score += 10;
  score = Math.max(0, Math.min(100, score));
  const level = score >= 75 ? 'Yüksek' : score >= 45 ? 'Orta' : 'Düşük';
  return { score, level };
}

function calcWeightedConsensus(done, modelQualityWeights=null){
  if(!done?.length) return { consensus: 'BEKLE', confidence: 0, qualityExplanation: '' };
  const roleW = { teknikci: 1.1, temelci: 1.2, makrocu: 1.0, genel: 1.0 };
  const recW = {};
  let confW = 0;
  let totalW = 0;
  let qualityNotes = [];
  done.forEach((r, idx)=>{
    let w = roleW[r.analystRole] || 1;
    // v7.3 — Model kalitesi ağırlığı
    if(modelQualityWeights && modelQualityWeights[r.modelId]){
      const qw = modelQualityWeights[r.modelId];
      w *= qw;
      qualityNotes.push(`${r.modelName}: ağırlık x${qw.toFixed(2)}`);
    } else {
      // Default: Thinking modelleri +1.5, Finans modelleri +1.3
      const m = allModels.find(m=>m.id===r.modelId);
      if(m){
        const tags = getModelTags(m);
        if(tags.thinking){ w *= 1.5; qualityNotes.push(`${r.modelName}: Thinking +1.5`); }
        else if(tags.finance){ w *= 1.3; qualityNotes.push(`${r.modelName}: Finans +1.3`); }
        else if(tags.science){ w *= 1.1; qualityNotes.push(`${r.modelName}: Science +1.1`); }
      }
    }
    recW[r.recommendation] = (recW[r.recommendation] || 0) + w;
