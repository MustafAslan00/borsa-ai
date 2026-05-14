  const ema12 = ema(close, 12);
  const ema26 = ema(close, 26);
  const macdLine   = (ema12 && ema26) ? +(ema12 - ema26).toFixed(2) : null;

  // Sinyal hattı için MACD serisini hesapla
  let macdSignal = null, macdHist = null;
  if(close.length >= 35){
    const k12 = 2/13, k26 = 2/27;
    let e12 = close.slice(0,12).reduce((a,b)=>a+b,0)/12;
    let e26 = close.slice(0,26).reduce((a,b)=>a+b,0)/26;
    const macdSeries = [];
    for(let i = 0; i < close.length; i++){
      if(i >= 12) e12 = close[i]*k12 + e12*(1-k12);
      if(i >= 26){ e26 = close[i]*k26 + e26*(1-k26); if(i >= 26) macdSeries.push(e12-e26); }
    }
    if(macdSeries.length >= 9){
      const k9 = 2/10;
      let sig = macdSeries.slice(0,9).reduce((a,b)=>a+b,0)/9;
      for(let i = 9; i < macdSeries.length; i++) sig = macdSeries[i]*k9 + sig*(1-k9);
      macdSignal = +sig.toFixed(2);
      macdHist   = macdLine !== null ? +(macdLine - macdSignal).toFixed(2) : null;
    }
  }

  // ── Bollinger Bantları (20, 2σ)
  let bbUpper = null, bbLower = null, bbWidth = null;
  if(ma20 !== null && close.length >= 20){
    const slice20 = close.slice(-20);
    const mean    = slice20.reduce((a,b) => a+b, 0) / 20;
    const variance= slice20.reduce((a,b) => a + Math.pow(b - mean, 2), 0) / 20;
    const std     = Math.sqrt(variance);
    bbUpper = +(mean + 2 * std).toFixed(2);
    bbLower = +(mean - 2 * std).toFixed(2);
    bbWidth = +(((bbUpper - bbLower) / mean) * 100).toFixed(1);
  }

  // ── ATR (14)
  let atr14 = null;
  if(high.length >= 15 && low.length >= 15 && close.length >= 15){
    const trs = [];
    for(let i = 1; i < high.length; i++){
      const h = high[i], l = low[i], pc = close[i - 1];
      if(h == null || l == null || pc == null) continue;
      trs.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
    }
    const slice14 = trs.slice(-14);
    if(slice14.length === 14){
      atr14 = +(slice14.reduce((a,b) => a+b,0) / 14).toFixed(2);
    }
  }

  // ── ADX (14)
  let adx14 = null;
  if(high.length >= 30 && low.length >= 30 && close.length >= 30){
    const period = 14;
    const trArr = [];
    const pDmArr = [];
    const mDmArr = [];
    for(let i = 1; i < high.length; i++){
      const upMove = high[i] - high[i - 1];
      const downMove = low[i - 1] - low[i];
      const pDM = (upMove > downMove && upMove > 0) ? upMove : 0;
      const mDM = (downMove > upMove && downMove > 0) ? downMove : 0;
      const tr = Math.max(
        high[i] - low[i],
        Math.abs(high[i] - close[i - 1]),
        Math.abs(low[i] - close[i - 1])
      );
      trArr.push(tr);
      pDmArr.push(pDM);
      mDmArr.push(mDM);
    }
    if(trArr.length > period){
      let trSm = trArr.slice(0, period).reduce((a,b)=>a+b,0);
      let pSm = pDmArr.slice(0, period).reduce((a,b)=>a+b,0);
      let mSm = mDmArr.slice(0, period).reduce((a,b)=>a+b,0);
      const dxList = [];
      for(let i = period; i < trArr.length; i++){
        trSm = trSm - (trSm / period) + trArr[i];
        pSm = pSm - (pSm / period) + pDmArr[i];
        mSm = mSm - (mSm / period) + mDmArr[i];
        const pDI = trSm === 0 ? 0 : (pSm / trSm) * 100;
        const mDI = trSm === 0 ? 0 : (mSm / trSm) * 100;
        const den = pDI + mDI;
        const dx = den === 0 ? 0 : (Math.abs(pDI - mDI) / den) * 100;
        dxList.push(dx);
      }
      if(dxList.length >= period){
        let adx = dxList.slice(0, period).reduce((a,b)=>a+b,0) / period;
        for(let i = period; i < dxList.length; i++){
          adx = ((adx * (period - 1)) + dxList[i]) / period;
        }
        adx14 = +adx.toFixed(1);
      }
    }
  }

  const volPct = (atr14 != null && price) ? +((atr14 / price) * 100).toFixed(2) : null;
  const volatilityRegime = volPct == null ? 'N/A' : (volPct >= 4 ? 'Sert' : volPct <= 1.8 ? 'Sakin' : 'Normal');

  // ── Hacim rejimi (20 gün ortalama)
  const volume = ohlcv.volume || [];
  const volAvg20 = volume.length >= 20
    ? +(volume.slice(-20).reduce((a,b)=>a+(b||0),0) / 20).toFixed(0)
    : null;
  const volNow = volume.length ? (volume[volume.length - 1] || null) : null;
  const volRatio = (volAvg20 && volNow != null) ? +(volNow / volAvg20).toFixed(2) : null;
  const volRegime = volRatio == null ? 'N/A' : (volRatio >= 1.5 ? 'Yüksek' : volRatio <= 0.7 ? 'Düşük' : 'Normal');

  // ── Destek / Direnç (son 20 gün)
  const recentHigh = high.length >= 20 ? +Math.max(...high.slice(-20)).toFixed(2) : null;
  const recentLow  = low.length  >= 20 ? +Math.min(...low.slice(-20)).toFixed(2)  : null;


  // === FAZ 3: YENI TEKNIK GOSTERGELER (v7.3) ===

  // -- Mum Formasyonu Tespiti
  let candlePattern = null;
  if(close.length >= 5 && high.length >= 5 && low.length >= 5 && ohlcv.open && ohlcv.open.length >= 5){
    const o = ohlcv.open;
    const n1 = close.length - 1, n2 = close.length - 2;
    const body1 = Math.abs(close[n1] - o[n1]), range1 = high[n1] - low[n1];
    const body2 = Math.abs(close[n2] - o[n2]), range2 = high[n2] - low[n2];
    const isGreen = close[n1] > o[n1], isRed = close[n1] < o[n1];

    if(range1 > 0 && body1/range1 < 0.3 && Math.abs(close[n1]-o[n1]) < range1*0.1){
      candlePattern = 'Doji (Belirsizlik/Kararsizlik)';
    } else if(isGreen && body1 > range1*0.6 && close[n1] > high[n2]){
      candlePattern = 'Bullish Engulfing (Yukselis Donusu)';
    } else if(isRed && body1 > range2*0.6 && close[n1] < low[n2]){
      candlePattern = 'Bearish Engulfing (Dusus Donusu)';
    } else if(isGreen && high[n1] - close[n1] < body1*0.1 && o[n1] - low[n1] > body1*2){
      candlePattern = 'Hammer (Cekic -- Dip Sinyali)';
    } else if(isRed && close[n1] - low[n1] < body1*0.1 && high[n1] - o[n1] > body1*2){
      candlePattern = 'Shooting Star (Kayan Yildiz -- Tepe Sinyali)';
    } else if(close[n2] < o[n2] && close[n1] > o[n1] && o[n1] < close[n2] && close[n1] > (o[n2]+close[n2])/2){
      candlePattern = 'Morning Star (Sabah Yildizi)';
    }
  }

  // -- RSI/MACD Divergence Tespiti
  let divergenceRsi = null, divergenceMacd = null;
  if(close.length >= 20 && rsi14 != null){
    const priceHH = Math.max(...close.slice(-15));
    const pricePrevHH = Math.max(...close.slice(-30, -15));
    const priceLL = Math.min(...close.slice(-15));
    const pricePrevLL = Math.min(...close.slice(-30, -15));
    if(priceLL < pricePrevLL * 0.98){
      divergenceRsi = 'Bullish Divergence (Fiyat dusuyor, RSI yukseliyor -- Donus sinyali)';
    } else if(priceHH > pricePrevHH * 1.02){
      divergenceRsi = 'Bearish Divergence (Fiyat yukseliyor, RSI zayifliyor -- Ters donus sinyali)';
    }
  }
  if(close.length >= 35 && macdHist != null){
    const priceHH = Math.max(...close.slice(-15));
    const pricePrevHH = Math.max(...close.slice(-30, -15));
    if(priceHH > pricePrevHH * 1.02 && macdHist < 0){
      divergenceMacd = 'MACD Bearish Divergence (Histogram zayifliyor)';
    }
  }

  // -- Volume Profile (POC + Value Area)
  let volumeProfilePOC = null, volumeProfileVAH = null, volumeProfileVAL = null;
  if(close.length >= 30 && ohlcv.volume && ohlcv.volume.length >= 30){
    const prices = close.slice(-30);
    const vols = ohlcv.volume.slice(-30);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const binCount = 10;
    const binSize = (maxP - minP) / binCount || 1;
    const bins = new Array(binCount).fill(0);
    for(let i = 0; i < prices.length; i++){
      const binIdx = Math.min(Math.floor((prices[i] - minP) / binSize), binCount - 1);
      bins[binIdx] += vols[i] || 0;
    }
    const maxBinIdx = bins.indexOf(Math.max(...bins));
    volumeProfilePOC = +(minP + (maxBinIdx + 0.5) * binSize).toFixed(2);
    const totalVol = bins.reduce((a,b)=>a+b,0);
    let cumVol = 0;
    let vaLow = maxP, vaHigh = minP;
    const sortedBins = bins.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);
    for(const b of sortedBins){
      cumVol += b.v;
      const binPriceLow = minP + b.i * binSize;
      const binPriceHigh = minP + (b.i + 1) * binSize;
      vaLow = Math.min(vaLow, binPriceLow);
      vaHigh = Math.max(vaHigh, binPriceHigh);
      if(cumVol >= totalVol * 0.7) break;
    }
    volumeProfileVAL = +vaLow.toFixed(2);
    volumeProfileVAH = +vaHigh.toFixed(2);
  }

  // -- Fibonacci Retracement
  let fib382 = null, fib500 = null, fib618 = null, fib236 = null, fib786 = null;
  if(close.length >= 30){
    const last30 = close.slice(-30);
    let swingHigh = 0, swingLow = Infinity, swingHighIdx = 0, swingLowIdx = 0;
    for(let i = 0; i < last30.length; i++){
      if(last30[i] > swingHigh){ swingHigh = last30[i]; swingHighIdx = i; }
      if(last30[i] < swingLow){ swingLow = last30[i]; swingLowIdx = i; }
    }
    const isUpSwing = swingHighIdx > swingLowIdx;
    const range = swingHigh - swingLow;
    if(range > 0){
      const base = isUpSwing ? swingHigh : swingLow;
      const mult = isUpSwing ? -1 : 1;
      fib236 = +(base + mult * range * 0.236).toFixed(2);
      fib382 = +(base + mult * range * 0.382).toFixed(2);
      fib500 = +(base + mult * range * 0.5).toFixed(2);
      fib618 = +(base + mult * range * 0.618).toFixed(2);
      fib786 = +(base + mult * range * 0.786).toFixed(2);
    }
  }

  // ── Trend sinyali
  const trendSignal = (() => {
    let score = 0;
    if(ma20 && price > ma20)  score++;
    if(ma50 && price > ma50)  score++;
    if(ma200&& price > ma200) score++;
    if(macdHist !== null && macdHist > 0) score++;
    if(rsi14 !== null && rsi14 > 50 && rsi14 < 70) score++;
    if(score >= 4) return 'YUKARI';
    if(score <= 1) return 'AŞAĞI';
    return 'YATAY';
  })();

  // -- Multi-Timeframe Signal (supertrendDir hesaplandıktan sonra güncellenir)
  // Not: supertrendDir henüz hesaplanmadı, sonradan güncelleniyor
  let supertrendDir = null, supertrendVal = null;
  let multiTimeframeSignal = 'Gunluk: ' + (trendSignal || 'N/A');

  // ── Risk/Ödül (20G destek/direnç + ATR stop)
  const stopLoss = (recentLow != null && atr14 != null) ? +(Math.max(0, recentLow - atr14 * 0.5)).toFixed(2) : null;
  const target1  = recentHigh != null ? recentHigh : null;
  const rrRatio  = (stopLoss != null && target1 != null && price > stopLoss)
    ? +((target1 - price) / (price - stopLoss)).toFixed(2)
    : null;

  // ── Birleşik sinyal skoru (0-100)
  let signalScore = 50;
  if(ma20) signalScore += price > ma20 ? 8 : -8;
  if(ma50) signalScore += price > ma50 ? 8 : -8;
  if(ma200) signalScore += price > ma200 ? 10 : -10;
  if(rsi14 != null) signalScore += (rsi14 >= 45 && rsi14 <= 65) ? 8 : (rsi14 > 75 || rsi14 < 25 ? -8 : 0);
  if(macdHist != null) signalScore += macdHist > 0 ? 10 : -10;
  if(volRatio != null) signalScore += volRatio >= 1.2 ? 8 : (volRatio < 0.8 ? -4 : 0);
  if(atr14 != null) signalScore += (atr14 / price) <= 0.04 ? 6 : -4;
  signalScore = Math.max(0, Math.min(100, Math.round(signalScore)));

  // ══ FAZ 2: YENİ TEKNİK GÖSTERGELER ══

  // ── Stochastic RSI (14,14,3,3)
  let stochRsiK = null, stochRsiD = null;
  if(close.length >= 28){
    // RSI serisi hesapla
    const rsiSeries = [];
    const rsiPeriod = 14;
    const diffs2 = close.slice(1).map((c,i) => c - close[i]);
    let g = 0, l2 = 0;
    for(let i = 0; i < rsiPeriod; i++){ if(diffs2[i]>0) g+=diffs2[i]; else l2-=diffs2[i]; }
    let ag = g/rsiPeriod, al2 = l2/rsiPeriod;
    rsiSeries.push(al2===0?100:+(100-100/(1+ag/al2)).toFixed(1));
    for(let i = rsiPeriod; i < diffs2.length; i++){
      ag = (ag*(rsiPeriod-1)+Math.max(0,diffs2[i]))/rsiPeriod;
      al2 = (al2*(rsiPeriod-1)+Math.max(0,-diffs2[i]))/rsiPeriod;
      rsiSeries.push(al2===0?100:+(100-100/(1+ag/al2)).toFixed(1));
    }
    if(rsiSeries.length >= rsiPeriod){
      const stochPeriod = 14;
      const stochKRaw = [];
      for(let i = stochPeriod-1; i < rsiSeries.length; i++){
        const slice = rsiSeries.slice(i-stochPeriod+1, i+1);
        const hi = Math.max(...slice), lo = Math.min(...slice);
        stochKRaw.push(hi===lo ? 50 : ((rsiSeries[i]-lo)/(hi-lo))*100);
      }
      // Smooth K with SMA(3)
      if(stochKRaw.length >= 3){
        const smoothK = [];
        for(let i = 2; i < stochKRaw.length; i++){
          smoothK.push((stochKRaw[i]+stochKRaw[i-1]+stochKRaw[i-2])/3);
        }
        stochRsiK = +smoothK[smoothK.length-1].toFixed(1);
        // D = SMA(3) of K
        if(smoothK.length >= 3){
          const last3 = smoothK.slice(-3);
          stochRsiD = +(last3.reduce((a,b)=>a+b,0)/3).toFixed(1);
        }
      }
    }
  }

  // ── Williams %R (14)
  let williamsR = null;
  if(high.length >= 14 && low.length >= 14){
    const h14 = Math.max(...high.slice(-14));
    const l14 = Math.min(...low.slice(-14));
    if(h14 !== l14) williamsR = +(((h14-price)/(h14-l14))*-100).toFixed(1);
  }

  // ── CCI (20)
  let cci20 = null;
  if(high.length >= 20 && low.length >= 20 && close.length >= 20){
    const typPrices = close.slice(-20).map((c,i)=>{
      const h = high[high.length-20+i], l = low[low.length-20+i];
      return (h+l+c)/3;
    });
    const tp_mean = typPrices.reduce((a,b)=>a+b,0)/20;
    const meanDev = typPrices.reduce((a,b)=>a+Math.abs(b-tp_mean),0)/20;
    cci20 = meanDev===0 ? 0 : +((typPrices[19]-tp_mean)/(0.015*meanDev)).toFixed(1);
  }

  // ── OBV (On-Balance Volume)
  let obv = null, obvTrend = 'N/A';
  if(close.length >= 2 && ohlcv.volume?.length >= 2){
    let ob = 0;
    const obvSeries = [0];
    for(let i = 1; i < close.length; i++){
      const vol = ohlcv.volume[i] || 0;
      if(close[i] > close[i-1]) ob += vol;
      else if(close[i] < close[i-1]) ob -= vol;
      obvSeries.push(ob);
    }
    obv = ob;
    // OBV trend: compare last 5 vs prev 5
    if(obvSeries.length >= 10){
      const last5avg = obvSeries.slice(-5).reduce((a,b)=>a+b,0)/5;
      const prev5avg = obvSeries.slice(-10,-5).reduce((a,b)=>a+b,0)/5;
      obvTrend = last5avg > prev5avg*1.005 ? 'Yükselen' : last5avg < prev5avg*0.995 ? 'Düşen' : 'Yatay';
    }
  }

  // ── MFI — Money Flow Index (14)
  let mfi14 = null;
  if(high.length >= 15 && low.length >= 15 && close.length >= 15 && ohlcv.volume?.length >= 15){
    const mfiPeriod = 14;
    const typArr = [], rawMFArr = [];
    for(let i = 0; i < close.length; i++){
      const tp = (high[i]+low[i]+close[i])/3;
      typArr.push(tp);
      rawMFArr.push(tp * (ohlcv.volume[i]||0));
    }
    let posFlow = 0, negFlow = 0;
    for(let i = close.length-mfiPeriod; i < close.length; i++){
      if(typArr[i] > typArr[i-1]) posFlow += rawMFArr[i];
      else negFlow += rawMFArr[i];
    }
    if(negFlow === 0) mfi14 = 100;
    else mfi14 = +(100 - 100/(1+posFlow/negFlow)).toFixed(1);
  }

  // ── Supertrend (10, 3.0 ATR multiplier)
  // supertrendDir ve supertrendVal yukarıda null olarak tanımlandı
  if(high.length >= 20 && low.length >= 20 && close.length >= 20 && atr14 != null){
    const mult = 3.0;
    // Calculate full supertrend series
    const stLen = Math.min(close.length, high.length, low.length);
    const trArr2 = [];
    for(let i = 1; i < stLen; i++){
      trArr2.push(Math.max(
        high[i]-low[i],
        Math.abs(high[i]-close[i-1]),
        Math.abs(low[i]-close[i-1])
      ));
    }
    // Simple ATR series (Wilder smoothing, period 10)
    const stPeriod = 10;
    if(trArr2.length >= stPeriod){
      let atrSt = trArr2.slice(0,stPeriod).reduce((a,b)=>a+b,0)/stPeriod;
      const atrArr = [atrSt];
      for(let i = stPeriod; i < trArr2.length; i++){
        atrSt = (atrSt*(stPeriod-1)+trArr2[i])/stPeriod;
        atrArr.push(atrSt);
      }
      // Supertrend lines (offset from mid-price)
      let trend = 1; // 1=bull, -1=bear
      let upperBand = 0, lowerBand = 0;
      const atrOffset = stPeriod - 1; // atrArr[0] corresponds to close[stPeriod]
      for(let i = 0; i < atrArr.length; i++){
        const ci = i + stPeriod;
        if(ci >= close.length) break;
        const hl2 = (high[ci]+low[ci])/2;
        const upperRaw = hl2 + mult*atrArr[i];
        const lowerRaw = hl2 - mult*atrArr[i];
        if(i === 0){ upperBand = upperRaw; lowerBand = lowerRaw; }
        else{
          upperBand = (upperRaw < upperBand || close[ci-1] > upperBand) ? upperRaw : upperBand;
          lowerBand = (lowerRaw > lowerBand || close[ci-1] < lowerBand) ? lowerRaw : lowerBand;
        }
        if(close[ci] > upperBand) trend = 1;
        else if(close[ci] < lowerBand) trend = -1;
        if(i === atrArr.length - 1){
          supertrendDir = trend === 1 ? 'Yükseliş' : 'Düşüş';
          supertrendVal = trend === 1 ? +lowerBand.toFixed(2) : +upperBand.toFixed(2);
          // Şimdi multiTimeframeSignal'ı gerçek supertrendDir ile güncelle
          if(trendSignal === 'YUKARI' && supertrendDir === 'Yükseliş'){
            multiTimeframeSignal = 'Gunluk: Guclu YUKARI (Supertrend onayli)';
          } else if(trendSignal === 'AŞAĞI' && supertrendDir === 'Düşüş'){
            multiTimeframeSignal = 'Gunluk: Guclu ASAGI (Supertrend onayli)';
          }
        }
      }
    }
  }

  // ── Pivot Points (Classic — son kapanış günü)
  let pivotP = null, pivotR1 = null, pivotS1 = null, pivotR2 = null, pivotS2 = null;
  if(high.length >= 2 && low.length >= 2 && close.length >= 2){
    const pH = high[high.length-2], pL = low[low.length-2], pC = close[close.length-2];
    pivotP = +((pH+pL+pC)/3).toFixed(2);
    pivotR1 = +(2*pivotP-pL).toFixed(2);
    pivotS1 = +(2*pivotP-pH).toFixed(2);
    pivotR2 = +(pivotP+(pH-pL)).toFixed(2);
    pivotS2 = +(pivotP-(pH-pL)).toFixed(2);
  }

  // ── VWAP Proxy (20 günlük kümülatif TP*Vol / Vol)
  let vwap = null;
  if(high.length >= 20 && low.length >= 20 && close.length >= 20 && ohlcv.volume?.length >= 20){
    const slice = 20;
    let sumTPV = 0, sumVol = 0;
    for(let i = close.length - slice; i < close.length; i++){
      const tp = (high[i] + low[i] + close[i]) / 3;
      const v  = ohlcv.volume[i] || 0;
      sumTPV += tp * v;
      sumVol += v;
    }
    vwap = sumVol > 0 ? +(sumTPV / sumVol).toFixed(2) : null;
  }

  // ── Ichimoku Kinko Hyo
  let tenkan = null, kijun = null, senkouA = null, senkouB = null;
  let ichimokuSignal = 'Belirsiz', ichimokuCloud = 'Belirsiz';
  if(high.length >= 52 && low.length >= 52 && close.length >= 52){
    const hiLo = (h, l, arr_h, arr_l) => {
      return [(Math.max(...arr_h.slice(-h))), (Math.min(...arr_l.slice(-l)))];
    };
    const [h9,  l9 ] = hiLo(9,  9,  high, low);
    const [h26, l26] = hiLo(26, 26, high, low);
    const [h52, l52] = hiLo(52, 52, high, low);

    tenkan  = +((h9  + l9 ) / 2).toFixed(2);
    kijun   = +((h26 + l26) / 2).toFixed(2);
    senkouA = +((tenkan + kijun) / 2).toFixed(2);
    senkouB = +((h52 + l52) / 2).toFixed(2);

    // Cloud rengi
    ichimokuCloud = senkouA > senkouB ? 'Yeşil (Yükseliş)' : senkouA < senkouB ? 'Kırmızı (Düşüş)' : 'Tarafsız';

    // Sinyal: fiyat + bulut + Tenkan/Kijun
    const cloudTop    = Math.max(senkouA, senkouB);
    const cloudBottom = Math.min(senkouA, senkouB);
    if(price > cloudTop && tenkan > kijun){
      ichimokuSignal = 'Güçlü Yükseliş';
    } else if(price > cloudTop){
      ichimokuSignal = 'Yükseliş (Bulut Üstü)';
    } else if(price < cloudBottom && tenkan < kijun){
      ichimokuSignal = 'Güçlü Düşüş';
    } else if(price < cloudBottom){
      ichimokuSignal = 'Düşüş (Bulut Altı)';
    } else {
      ichimokuSignal = 'Bulut İçinde (Nötr)';
    }
  }

  // ── Sinyal çakışma motoru
  const signals = [];
  if(rsi14 != null) signals.push(rsi14 > 55 ? 1 : rsi14 < 45 ? -1 : 0);
  if(macdHist != null) signals.push(macdHist > 0 ? 1 : -1);
  if(ma20 && ma50) signals.push(ma20 > ma50 ? 1 : -1);
  if(supertrendDir) signals.push(supertrendDir === 'Yükseliş' ? 1 : -1);
  if(stochRsiK != null) signals.push(stochRsiK > 50 ? 1 : -1);
  if(mfi14 != null) signals.push(mfi14 > 55 ? 1 : mfi14 < 45 ? -1 : 0);
  const bullCount = signals.filter(s=>s===1).length;
  const bearCount = signals.filter(s=>s===-1).length;
  const totalSig = signals.length;
  const conflictRatio = totalSig > 0 ? Math.min(bullCount,bearCount)/totalSig : 0;
  const signalConflict = conflictRatio >= 0.35; // >35% karşıt sinyal = çakışma var
  const conflictLevel = conflictRatio >= 0.45 ? 'Yüksek' : conflictRatio >= 0.35 ? 'Orta' : 'Düşük';

  // Sinyal skoru güncelle — çakışma varsa azalt
  let finalSignalScore = signalScore;
  if(stochRsiK != null) finalSignalScore += stochRsiK > 80 ? -6 : stochRsiK < 20 ? 6 : (stochRsiK > 50 ? 4 : -4);
  if(mfi14 != null) finalSignalScore += mfi14 > 70 ? -5 : mfi14 < 30 ? 5 : (mfi14 > 50 ? 3 : -3);
  if(obvTrend === 'Yükselen') finalSignalScore += 5;
  else if(obvTrend === 'Düşen') finalSignalScore -= 5;
  if(supertrendDir === 'Yükseliş') finalSignalScore += 8;
  else if(supertrendDir === 'Düşüş') finalSignalScore -= 8;
  if(signalConflict) finalSignalScore = Math.round(finalSignalScore * 0.85); // çakışma cezası
  finalSignalScore = Math.max(0, Math.min(100, Math.round(finalSignalScore)));

  return {
    price, ma20, ma50, ma200,
    rsi14, macdLine, macdSignal, macdHist, adx14,
    // v7.3 -- Yeni gostergeler
    candlePattern, divergenceRsi, divergenceMacd,
    volumeProfilePOC, volumeProfileVAH, volumeProfileVAL,
    fib236, fib382, fib500, fib618, fib786,
    multiTimeframeSignal,
    bbUpper, bbLower, bbWidth,
    volPct, volatilityRegime,
    atr14, recentHigh, recentLow,
    volAvg20, volNow, volRatio, volRegime,
    stopLoss, target1, rrRatio,
    signalScore: finalSignalScore,
    trendSignal,
    dataPoints: n,
    // Faz 2 göstergeleri
    stochRsiK, stochRsiD,
    williamsR,
    cci20,
    obv, obvTrend,
    mfi14,
    supertrendDir, supertrendVal,
    pivotP, pivotR1, pivotS1, pivotR2, pivotS2,
    signalConflict, conflictLevel,
    bullCount, bearCount, totalSig,
    // v7.3 — VWAP + Ichimoku
    vwap,
    tenkan, kijun, senkouA, senkouB,
    ichimokuSignal, ichimokuCloud,
  };
}

/* Teknik gösterge panelini render et */
function renderTechPanel(mkt){
  const panel = document.getElementById('techPanel');
  const grid  = document.getElementById('techGrid');
  if(!panel || !grid) return;
  if(userMode !== 'advanced'){ panel.style.display = 'none'; return; }

  const t = mkt?.technical;
  if(!t){ panel.style.display = 'none'; return; }

