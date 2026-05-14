
async function _yahooChart(ticker){
  // range=1y ideal ama Yahoo bazı durumlarda reddediyor
  // Kısa aralıklar sırasıyla deneniyor
  const ranges = ['1y','6mo','3mo'];

  for(const range of ranges){
    const urls = [
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=${range}`,
      `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=${range}`,
    ];
    for(const rawUrl of urls){
      for(const fetchUrl of [
        `${CF_WORKER}/?url=${encodeURIComponent(rawUrl)}`,
        rawUrl,
      ]){
        try{
          const ctrl = new AbortController();
          const t = setTimeout(()=>ctrl.abort(), 12000);
          const r = await fetch(fetchUrl, { signal: ctrl.signal });
          clearTimeout(t);
          if(!r.ok) continue;
          const text = await r.text();
          if(!text || text.trim().startsWith('<')) continue;
          const d = JSON.parse(text);
          const res = d.chart?.result?.[0];
          if(!res || !res.meta?.regularMarketPrice) continue;
          console.log(`[BorsaAI] Veri geldi: ${ticker} ${range} kaynak:${fetchUrl.includes(CF_WORKER)?'worker':'direct'}`);
          return { data: d, source: fetchUrl.includes(CF_WORKER) ? 'worker' : 'direct', range };
        }catch(e){
          console.warn(`[BorsaAI] Hata: ${fetchUrl.slice(0,60)}`, e?.message);
          continue;
        }
      }
    }
  }
  console.error(`[BorsaAI] Tüm kaynaklar başarısız: ${ticker}`);
  return null;
}

/* ══════════════════════════════════════
   MAKRO (Plan 2A) — USD/TRY, EUR/TRY, TCMB (EVDS)
══════════════════════════════════════ */
async function fetchYahooFxSpot(symbol){
  const sym = encodeURIComponent(symbol);
  const ranges = ['5d','1mo'];
  for(const range of ranges){
    const rawUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=1d&range=${range}`;
    for(const fetchUrl of [`${CF_WORKER}/?url=${encodeURIComponent(rawUrl)}`, rawUrl]){
      try{
        const ctrl = new AbortController();
        const t = setTimeout(()=>ctrl.abort(), 10000);
        const r = await fetch(fetchUrl, { signal: ctrl.signal });
        clearTimeout(t);
        if(!r.ok) continue;
        const text = await r.text();
        if(!text || text.trim().startsWith('<')) continue;
        const d = JSON.parse(text);
        const res = d.chart?.result?.[0];
        const m = res?.meta;
        if(!m) continue;
        const p = m.regularMarketPrice ?? m.chartPreviousClose ?? m.previousClose;
        if(p == null || !isFinite(+p)) continue;
        return {
          ok: true,
          symbol,
          price: +(+p).toFixed(4),
          source: fetchUrl.includes(CF_WORKER) ? 'worker' : 'direct',
        };
      }catch{ /* devam */ }
    }
  }
  return { ok: false, symbol, price: null, source: null };
}

async function fetchUSDTRY(){
  return fetchYahooFxSpot('USDTRY=X');
}

async function fetchEURTRY(){
  return fetchYahooFxSpot('EURTRY=X');
}

/** TCMB bir hafta vadeli repo — EVDS (worker proxy; anahtar gerekebilir) */
async function fetchTCMBRate(){
  const end = new Date();
  const start = new Date(end.getTime() - 120*86400000);
  const pad = n=>String(n).padStart(2,'0');
  const fmt = d=>`${pad(d.getDate())}-${pad(d.getMonth()+1)}-${d.getFullYear()}`;
  const evdsUrl = `https://evds2.tcmb.gov.tr/service/evds/?series=TP.APPOLYTCFAIZ&startDate=${fmt(start)}&endDate=${fmt(end)}&type=json`;
  try{
    const ctrl = new AbortController();
    const to = setTimeout(()=>ctrl.abort(), 12000);
    const r = await fetch(`${CF_WORKER}/?url=${encodeURIComponent(evdsUrl)}`, { signal: ctrl.signal });
    clearTimeout(to);
    if(!r.ok) return { ok: false, pct: null, date: null };
    const text = await r.text();
    if(!text || text.trim().startsWith('<')) return { ok: false, pct: null, date: null };
    const j = JSON.parse(text);
    const items = j.items || j?.data?.items;
    if(!Array.isArray(items) || !items.length) return { ok: false, pct: null, date: null };
    const last = items[items.length - 1];
    const raw = last.TP_APPOLYTCFAIZ ?? last['TP.APPOLYTCFAIZ'] ?? last.VALUE;
    if(raw == null) return { ok: false, pct: null, date: null };
    const s = String(raw).trim();
    const pct = s.includes(',')
      ? parseFloat(s.replace(/\./g,'').replace(',','.'))
      : parseFloat(s);
    if(!isFinite(pct)) return { ok: false, pct: null, date: null };
    return { ok: true, pct: +pct.toFixed(2), date: last.Tarih || last.DATE || null };
  }catch{
    return { ok: false, pct: null, date: null };
  }
}

async function fetchMacroBundle(){
  const fetchedAt = new Date().toISOString();
  const [u, e, tc] = await Promise.allSettled([fetchUSDTRY(), fetchEURTRY(), fetchTCMBRate()]);
  return {
    fetchedAt,
    usdTry: u.status === 'fulfilled' ? u.value : { ok: false, symbol: 'USDTRY=X', price: null },
    eurTry: e.status === 'fulfilled' ? e.value : { ok: false, symbol: 'EURTRY=X', price: null },
    tcmb: tc.status === 'fulfilled' ? tc.value : { ok: false, pct: null, date: null },
  };
}

async function fetchMarket(ticker){
  const isBIST = ticker.endsWith('.IS') || ticker.endsWith('.E');
  const currency = isBIST ? '₺' : '';

  const result = await _yahooChart(ticker);

  if(!result){
    return {
      ticker: ticker.toUpperCase(), price:0, change:0, changePct:0,
      currency, name: getBistName(ticker)||ticker.toUpperCase(),
      mock:true, source:'mock', fundamentals:null, technical:null, ohlcv:null,
    };
  }

  const res = result.data.chart.result[0];
  const m   = res.meta;
  const price   = m.regularMarketPrice ?? m.previousClose ?? 0;
  const prev    = m.previousClose ?? m.chartPreviousClose ?? price;

  const baseMkt = {
    ticker:    ticker.toUpperCase(),
    price:     +price.toFixed(2),
    change:    +(price - prev).toFixed(2),
    changePct: +(prev ? ((price-prev)/prev*100) : 0).toFixed(2),
    currency:  m.currency || currency,
    name:      m.shortName || m.longName || getBistName(ticker) || ticker.toUpperCase(),
    h52:       m.fiftyTwoWeekHigh  ? +m.fiftyTwoWeekHigh.toFixed(2)  : null,
    l52:       m.fiftyTwoWeekLow   ? +m.fiftyTwoWeekLow.toFixed(2)   : null,
    vol:       m.regularMarketVolume || null,
    open:      m.regularMarketOpen  || null,
    source:    `yahoo/${result.source}`,
  };

  // OHLCV parse
  let ohlcv = null;
  const quotes = res.indicators?.quote?.[0];
  const ts     = res.timestamp;
  if(quotes && ts && quotes.close?.length > 0){
    const raw = {
      dates:  ts.map(t => new Date(t*1000).toISOString().slice(0,10)),
      open:   quotes.open   || [],
      high:   quotes.high   || [],
      low:    quotes.low    || [],
      close:  quotes.close  || [],
      volume: quotes.volume || [],
    };
    const valid = raw.close.reduce((a,c,i) => c!=null ? [...a,i] : a, []);
    ohlcv = {
      dates:  valid.map(i=>raw.dates[i]),
      open:   valid.map(i=>raw.open[i]),
      high:   valid.map(i=>raw.high[i]),
      low:    valid.map(i=>raw.low[i]),
      close:  valid.map(i=>raw.close[i]),
      volume: valid.map(i=>raw.volume[i]),
    };
  }

  const technical = (ohlcv && ohlcv.close.length >= 20) ? calcTechnicals(ohlcv) : null;

  // fundamentals null — quoteSummary Yahoo tarafından 401 ile engelliyor
  return { ...baseMkt, fundamentals: null, technical, ohlcv };
}

/* ══════════════════════════════════════
   TEKNİK GÖSTERGELER — Yerelde Hesaplama
══════════════════════════════════════ */
function calcTechnicals(ohlcv){
  const close  = ohlcv.close;
  const high   = ohlcv.high;
  const low    = ohlcv.low;
  const n      = close.length;

  // ── Hareketli Ortalamalar (SMA)
  const sma = (arr, period) => {
    if(arr.length < period) return null;
    const slice = arr.slice(-period);
    return +(slice.reduce((a,b) => a + b, 0) / period).toFixed(2);
  };
  const ma20  = sma(close, 20);
  const ma50  = sma(close, 50);
  const ma200 = sma(close, 200);
  const price = close[n - 1];

  // ── EMA hesabı
  const ema = (arr, period) => {
    if(arr.length < period) return null;
    const k = 2 / (period + 1);
    let val = arr.slice(0, period).reduce((a,b) => a+b, 0) / period;
    for(let i = period; i < arr.length; i++){
      val = arr[i] * k + val * (1 - k);
    }
    return +val.toFixed(2);
  };

  // ── RSI (14)
  const rsi14 = (() => {
    const period = 14;
    if(close.length < period + 1) return null;
    const diffs = close.slice(1).map((c,i) => c - close[i]);
    let gains = 0, losses = 0;
    for(let i = 0; i < period; i++){
      if(diffs[i] > 0) gains  += diffs[i];
      else             losses -= diffs[i];
    }
    let avgGain = gains  / period;
    let avgLoss = losses / period;
    for(let i = period; i < diffs.length; i++){
      avgGain = (avgGain * (period - 1) + Math.max(0, diffs[i])) / period;
      avgLoss = (avgLoss * (period - 1) + Math.max(0, -diffs[i])) / period;
    }
    if(avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return +(100 - 100 / (1 + rs)).toFixed(1);
  })();

  // ── MACD (12,26,9)
