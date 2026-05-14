    confW += r.confidence * w;
    totalW += w;
  });
  const consensus = Object.entries(recW).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'BEKLE';
  const confidence = totalW > 0 ? Math.round(confW / totalW) : 0;
  const qualityExplanation = qualityNotes.length ? 'Kalite ağırlığı: ' + qualityNotes.join(' · ') : '';
  return { consensus, confidence, qualityExplanation };
}

/* ══════════════════════════════════════
   PROMPT — Gerçek veri enjeksiyonu
══════════════════════════════════════ */
function buildPrompt(ticker, mkt, modelName, mode, newsContext, role='genel', sectorBench=null){
  const isBIST = ticker.endsWith('.IS') || ticker.endsWith('.E');
  const cur    = mkt.currency || '₺';
  const f      = mkt.fundamentals || {};
  const t      = mkt.technical    || {};
  const fundConf = calcFundConfidence(f);
  const todayStr = new Date().toLocaleDateString('tr-TR', {year:'numeric', month:'long', day:'numeric'});

  const roleGuide = role === 'teknikci'
    ? 'Rolün: Teknik analist. Öncelik: trend, momentum, volatilite, risk/ödül. Teknik göstergeleri detaylı yorumla.'
    : role === 'temelci'
      ? 'Rolün: Temel analist. Öncelik: çarpanlar, karlılık, büyüme, bilanço sağlığı. Finansal oranları sektörle kıyasla.'
      : role === 'makrocu'
        ? 'Rolün: Makro analist. Öncelik: faiz, kur, enflasyon, sektör döngüsü ve haber akışı. Makro bağlamı vurgula.'
        : 'Rolün: Dengeli analist. Teknik + temel + makro birlikte değerlendir.';

  const macro = mkt.macro;
  const macroSection = macro ? `
CANLI MAKRO (bu analiz için paralel çekildi — ${new Date(macro.fetchedAt).toLocaleString('tr-TR')}):
• USD/TRY: ${macro.usdTry?.ok && macro.usdTry.price != null ? macro.usdTry.price : '—'}
• EUR/TRY: ${macro.eurTry?.ok && macro.eurTry.price != null ? macro.eurTry.price : '—'}
• TCMB politika faizi (EVDS serisi TP.APPOLYTCFAIZ, son değer): ${macro.tcmb?.ok && macro.tcmb.pct != null ? '%' + macro.tcmb.pct + (macro.tcmb.date ? ' (EVDS tarihi: ' + macro.tcmb.date + ')' : '') : '— (EVDS erişilemedi veya Worker’da evds2.tcmb.gov.tr izni yok)'}
` : `
CANLI MAKRO:
• USD/TRY / EUR/TRY / TCMB faizi bu oturumda yüklenemedi. Makro yorumunda bu değerleri uydurma; genel çerçevede kal veya “veri yok” de.
`;


  // ── Temel finansal veriler bölümü
  const hasFund = Object.values(f).some(v => v !== null && v !== undefined);
  const fundSection = hasFund ? `
TEMEL FİNANSAL VERİLER (Yahoo Finance — Gerçek):
${f.pe            != null ? `• F/K (P/E): ${f.pe}${f.forwardPE ? ` | İleriye dönük F/K: ${f.forwardPE}` : ''}` : ''}
${f.pb            != null ? `• PD/DD (P/B): ${f.pb}` : ''}
${f.ps            != null ? `• F/S (P/S): ${f.ps}` : ''}
${f.roe           != null ? `• ROE: %${f.roe}` : ''}
${f.roa           != null ? `• ROA: %${f.roa}` : ''}
${f.debtToEquity  != null ? `• Borç/Özsermaye: ${f.debtToEquity}` : ''}
${f.currentRatio  != null ? `• Cari Oran: ${f.currentRatio}` : ''}
${f.profitMargin  != null ? `• Net Kar Marjı: %${f.profitMargin}` : ''}
${f.revenueGrowth != null ? `• Gelir Büyümesi: %${f.revenueGrowth}` : ''}
${f.earningsGrowth!= null ? `• Kar Büyümesi: %${f.earningsGrowth}` : ''}
${f.dividendYield != null ? `• Temettü Verimi: %${f.dividendYield}${f.exDivDate ? ` (Ex-Div: ${f.exDivDate})` : ''}` : ''}
${f.beta          != null ? `• Beta: ${f.beta}` : ''}
${f.eps           != null ? `• HBK (EPS): ${cur}${f.eps}` : ''}
${f.marketCap     != null ? `• Piyasa Değeri: ${cur}${fmtNum(f.marketCap)}` : ''}
• Temel Veri Güven Skoru: ${fundConf.score}/100 (${fundConf.level}, ${fundConf.count}/${fundConf.total} alan)
${(() => {
  const fv = calcFairValue(f, sectorBench, mkt.price);
  const ds = calcDebtScore(f);
  let out = '';
  if(fv) out += `• Tahmini Adil Değer: ${mkt.currency||'₺'}${fv.fairValue} (Güvenlik Marjı: ${fv.mos > 0 ? '+' : ''}${fv.mos}% — ${fv.mosLevel})\n`;
  if(ds) out += `• Borç/Mali Sağlık Skoru: ${ds.score}/100 (${ds.level})`;
  return out;
})()}
`.replace(/\n{2,}/g, '\n').trim() : '⚠️ Temel finansal veri alınamadı — bu alanda yorum yapma.';

  const sectorSection = sectorBench ? `
SEKTÖR BENCHMARK (yaklaşık referans):
• Sektör: ${sectorBench.sector}
• Sektör F/K: ${sectorBench.pe ?? 'N/A'} | Sektör PD/DD: ${sectorBench.pb ?? 'N/A'} | Sektör ROE: %${sectorBench.roe ?? 'N/A'}
• Şirket değerlerini sektör referansıyla kıyasla; veri yoksa tahmin üretme.
`.trim() : '';

  // ── Teknik göstergeler bölümü
  const hasTech = t && t.rsi14 !== undefined;
  const techSection = hasTech ? `
TEKNİK GÖSTERGELER (Yerelde Hesaplandı — ${t.dataPoints} günlük gerçek veri):
• RSI(14): ${t.rsi14 ?? 'N/A'}${t.rsi14 >= 70 ? ' ⚠️ Aşırı alım' : t.rsi14 <= 30 ? ' ✅ Aşırı satım' : ''}
• MACD Hattı: ${t.macdLine ?? 'N/A'} | Sinyal: ${t.macdSignal ?? 'N/A'} | Histogram: ${t.macdHist ?? 'N/A'}${t.macdHist > 0 ? ' (Yükseliş)' : t.macdHist < 0 ? ' (Düşüş)' : ''}
• MA20: ${t.ma20 ?? 'N/A'} | MA50: ${t.ma50 ?? 'N/A'} | MA200: ${t.ma200 ?? 'N/A'}
• Fiyat MA konumu: ${t.ma20 ? (mkt.price > t.ma20 ? 'MA20 ÜZERİNDE' : 'MA20 ALTINDA') : 'N/A'}${t.ma50 ? (mkt.price > t.ma50 ? ' · MA50 ÜZERİNDE' : ' · MA50 ALTINDA') : ''}
• Bollinger: Üst ${t.bbUpper ?? 'N/A'} | Alt ${t.bbLower ?? 'N/A'} | Genişlik: %${t.bbWidth ?? 'N/A'}
• ATR(14): ${t.atr14 ?? 'N/A'} (günlük volatilite tahmini)
• ADX(14): ${t.adx14 ?? 'N/A'} ${t.adx14 >= 25 ? '(trend güçlü)' : t.adx14 >= 18 ? '(trend orta)' : '(trend zayıf)'}
• Volatilite Rejimi: ${t.volatilityRegime ?? 'N/A'} | ATR/Fiyat: %${t.volPct ?? 'N/A'}
• Hacim Rejimi: ${t.volRegime ?? 'N/A'} | Hacim Oranı: ${t.volRatio ?? 'N/A'}x (20G ortalamaya göre)
• Risk/Ödül: R:R ${t.rrRatio ?? 'N/A'} | Stop: ${t.stopLoss ?? 'N/A'} | Hedef: ${t.target1 ?? 'N/A'}
${t.vwap != null ? `• VWAP (20G Proxy): ${t.vwap} | Fiyat VWAP ${mkt.price > t.vwap ? 'ÜZERİNDE (güç)' : 'ALTINDA (zayıf)'}` : ''}
${t.ichimokuSignal ? `• Ichimoku: ${t.ichimokuSignal} | Bulut: ${t.ichimokuCloud} | Tenkan: ${t.tenkan ?? 'N/A'} | Kijun: ${t.kijun ?? 'N/A'}` : ''}
${t.stochRsiK != null ? `• Stoch RSI K/D: ${t.stochRsiK}/${t.stochRsiD ?? 'N/A'}${t.stochRsiK > 80?' (Aşırı Alım)':t.stochRsiK < 20?' (Aşırı Satım)':''}` : ''}
${t.williamsR != null ? `• Williams %R: ${t.williamsR}${t.williamsR >= -20?' (Aşırı Alım)':t.williamsR <= -80?' (Aşırı Satım)':''}` : ''}
${t.mfi14 != null ? `• MFI(14): ${t.mfi14}${t.mfi14 > 70?' (Para Çıkışı)':t.mfi14 < 30?' (Para Girişi)':''}` : ''}
${t.obvTrend !== 'N/A' ? `• OBV Trendi: ${t.obvTrend} (para akışı yönü)` : ''}
${t.supertrendDir ? `• Supertrend: ${t.supertrendDir} (Seviye: ${t.supertrendVal})` : ''}
${t.pivotP != null ? `• Pivot: P=${t.pivotP} R1=${t.pivotR1} S1=${t.pivotS1}` : ''}
${t.fib618 != null ? `• Fibonacci Retracement: %38.2=${t.fib382} %50=${t.fib500} %61.8=${t.fib618}` : ''}
${t.divergenceRsi ? `• RSI Divergence: ${t.divergenceRsi}` : ''}
${t.divergenceMacd ? `• MACD Divergence: ${t.divergenceMacd}` : ''}
${t.candlePattern ? `• Mum Formasyonu: ${t.candlePattern}` : ''}
${t.volumeProfilePOC != null ? `• Volume Profile POC: ${t.volumeProfilePOC} | Value Area: ${t.volumeProfileVAH}-${t.volumeProfileVAL}` : ''}
• Birleşik Sinyal Skoru: ${t.signalScore ?? 'N/A'}/100
• 20G Direnç: ${t.recentHigh ?? 'N/A'} | 20G Destek: ${t.recentLow ?? 'N/A'}
• Hesaplanan Trend Sinyali: ${t.trendSignal ?? 'N/A'}
${t.signalConflict ? `• ⚠️ SİNYAL ÇAKIŞMASI: ${t.conflictLevel} — Güven düşürülmeli, net yön belirsiz.` : '• ✅ Sinyal Uyumu: Göstergeler genel olarak aynı yönü işaret ediyor.'}
`.trim() : '⚠️ Teknik veri alınamadı — teknik analiz yapma.';

  // ── BIST bağlamı
  const bistContext = isBIST ? `
TÜRK PİYASASI BAĞLAMI — MUTLAKA dikkate al:
• Para birimi: Türk Lirası (₺) — enflasyon ortamında reel getiriyi değerlendir
• TCMB politika faizi ve faiz ortamının hisse değerlemesine etkisi
• TL/USD ve TL/EUR kur riski (sektöre göre ithalat/ihracat hassasiyeti)
• Enflasyon muhasebesi (UFRS) ve bilanço yeniden düzenleme etkileri
• Sektör: ${getBistSector(ticker)} — Türkiye ekonomisindeki konumu
• Borsa İstanbul endeks performansına göre relatif değerlendirme
` : '';

  // v7.3 — Chain-of-Thought template
  const cotGuide = `\n🧠 AKIL YÜRÜTME YAPISI (CoT):
Önce JSON içindeki "thinking" alanına adım adım kısa iç düşünceni yaz (Türkçe, maks. ~900 karakter): teknik → temel → makro/kur → risk/ödül.
Sonra aynı JSON nesnesinde "recommendation", "confidence", "reasoning" vb. alanları doldur — karar thinking ile tutarlı olsun.
Adım özeti (thinking dışında tekrar etme):
Adım 1: Teknik göstergeleri değerlendir (RSI, MACD, MA, hacim, trend).
Adım 2: Temel verileri analiz et (F/K, PD/DD, ROE, büyüme, borç).
Adım 3: Makro ve haber bağlamını değerlendir (CANLI MAKRO satırlarını kullan).
Adım 4: Risk/ödül oranını değerlendir.
Adım 5: Net karar (AL/SAT/TUT/BEKLE) ve güven skorunu kesinleştir.\n`;

  // v7.3 — Few-shot examples (Plan 2B: thinking alanı)
  const fewShotExamples = `\n📚 ÖRNEK ÇIKTI FORMATI:
{"thinking":"1) RSI nötr, MACD pozitif. 2) F/K sektör altı. 3) USD/TRY ve faiz ortamı baskı yaratabilir. 4) R:R kabul edilebilir. 5) AL, güven orta-yüksek.","recommendation":"AL","confidence":78,"reasoning":"RSI 45 (nötr), MACD pozitif, F/K sektör ortalamasının %15 altında, haber akışı olumlu.","priceTarget":"${cur}45.20","keyPoints":["F/K düşük","MACD yükseliş","Hacim artıyor"]}`;

  return `Sen deneyimli bir borsa analistisin. ${ticker} hissesini analiz et. [Model: ${modelName}]
${roleGuide}
\n📅 ANALİZ TARİHİ: ${todayStr}
⚠️ KRİTİK KURAL: Aşağıdaki GERÇEK verileri kullan. Veri yoksa o konuda yorum yapma. "Hayal edilen" F/K, MACD veya fiyat hedefi yazma — sadece verilen sayılara dayan.
${cotGuide}
${fewShotExamples}
\nANLIK PİYASA VERİSİ (Yahoo Finance):
• Hisse: ${ticker} | Şirket: ${mkt.name}
• Fiyat: ${cur}${mkt.price} | Değişim: ${mkt.change >= 0 ? '+' : ''}${mkt.change} (%${mkt.changePct >= 0 ? '+' : ''}${mkt.changePct})
• 52H Yüksek: ${mkt.h52 ?? 'N/A'} | 52H Düşük: ${mkt.l52 ?? 'N/A'}
• Günlük Hacim: ${mkt.vol ? fmtNum(mkt.vol) : 'N/A'}
${macroSection}
${isBIST ? bistContext : ''}
${isBIST && mkt.xu100 ? `
BIST 100 GÖRELİ PERFORMANS:
• XU100 Günlük: %${mkt.xu100.changePct >= 0 ? '+' : ''}${mkt.xu100.changePct}
• Hisse Günlük: %${mkt.changePct >= 0 ? '+' : ''}${mkt.changePct}
• Fark: %${(mkt.changePct - mkt.xu100.changePct).toFixed(2)} (${mkt.changePct > mkt.xu100.changePct ? 'Endeks üstünde' : mkt.changePct < mkt.xu100.changePct ? 'Endeks altında' : 'Endekse paralel'})
` : ''}
${fundSection}
${sectorSection ? `\n${sectorSection}\n` : ''}
${techSection}
${newsSection}
SADECE geçerli JSON döndür, açıklama ekleme:
{
  "thinking": "Önce adım adım iç düşünce (Türkçe, kısa; yukarıdaki CoT ile uyumlu). Sonra kararını diğer alanlara yansıt.",
  "recommendation": "AL" | "SAT" | "TUT" | "BEKLE",
  "confidence": 0-100,
  "reasoning": "${mode === 'simple' ? 'Türkçe 2 cümle — sadece gerçek verilere dayan' : 'Türkçe 3-4 cümle — temel + teknik birlikte değerlendir, sadece gerçek verilere dayan'}",
  "whyBuy": "${mode === 'simple' ? 'En güçlü alım gerekçesi — 1 cümle, gerçek veriden' : 'null'}",
  "mainRisks": "${mode === 'simple' ? 'En önemli risk — 1 cümle, gerçek veriden' : 'null'}",
  "consensusTip": "${mode === 'simple' ? 'Net aksiyon — 1 cümle' : 'null'}",
  "fundamentals": "${mode === 'advanced' ? 'Verilen F/K, PD/DD, ROE değerlerini yorumla. Veri yoksa null.' : 'null'}",
  "technicalSummary": "${mode === 'advanced' ? 'RSI, MACD, MA konumunu yorumla. Veri yoksa null.' : 'null'}",
  "priceTarget": "Gerçek verilere dayalıysa ${cur}XXX.XX, değilse null",
  "keyPoints": ["Gerçek veriden güçlü nokta", "Gerçek veriden risk", "İzlenecek seviye veya katalizör"]${isBIST ? `,\n  "kurRiski": "${mode === 'advanced' ? 'TL kur riskini 1 cümle yorumla — yoksa null' : 'null'}"` : ''},
  "newsImpact": "Haber varsa etkisini 1 cümle yaz, yoksa null"
}

AL=Güçlü fırsat · SAT=Güçlü satış · TUT=Pozisyon koru · BEKLE=Veri yetersiz`;
}

// BIST hissesi için sektör lookup
function getBistSector(ticker){
  const t = POPULAR_TICKERS.find(p=>p.ticker===ticker.toUpperCase());
  return t?.sector || 'Bilinmiyor';
}

function parseAI(text){
  try{
    // Strip markdown code fences if present
    let cleaned = text.replace(/```json\s*/gi,'').replace(/```\s*/g,'').trim();
    const m = cleaned.match(/\{[\s\S]*\}/);
    if(!m) throw 0;
    // Remove trailing commas before } or ] (common LLM mistake)
    const jsonStr = m[0].replace(/,\s*([}\]])/g,'$1');
    const p=JSON.parse(jsonStr);
    const recs=['AL','SAT','TUT','BEKLE'];
    const clean = v => (v && v !== 'null') ? v : null;
    const cleanStr = v => (typeof v === 'string' && v.trim()) ? v.trim() : null;
    return{
      thinking:       cleanStr(p.thinking),
      recommendation: recs.includes(p.recommendation) ? p.recommendation : 'BEKLE',
      confidence:     Math.min(100, Math.max(0, +p.confidence || 50)),
      reasoning:      p.reasoning || 'Analiz tamamlandı.',
      whyBuy:         clean(p.whyBuy),
      mainRisks:      clean(p.mainRisks),
      consensusTip:   clean(p.consensusTip),
      fundamentals:   clean(p.fundamentals),
      technicalSummary: clean(p.technicalSummary),
      priceTarget:    clean(p.priceTarget),
      keyPoints:      Array.isArray(p.keyPoints) ? p.keyPoints : [],
      newsImpact:     clean(p.newsImpact),
      kurRiski:       clean(p.kurRiski),
      kapRiski:       clean(p.kapRiski),
    };

}catch{
    const t=(text||'').toUpperCase();
    const rec=t.includes('SAT')?'SAT':t.includes(' AL')||t.startsWith('AL')?'AL':t.includes('TUT')?'TUT':'BEKLE';
    return{thinking:null,recommendation:rec,confidence:50,reasoning:(text||'').slice(0,400),
      fundamentals:null,technicalSummary:null,priceTarget:null,keyPoints:[],
      newsImpact:null,kurRiski:null,kapRiski:null,whyBuy:null,mainRisks:null,consensusTip:null};
  }
}

/* ══════════════════════════════════════
   OPENROUTER CALLER — with token tracking
══════════════════════════════════════ */
/* ── Exponential backoff yardımcısı ── */
function _sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }

const DEMO_RESPONSES = {
  'THYAO.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":78,"reasoning":"RSI 42 (nortr), MACD pozitif kesisim, F/K 5.2 sektor ortalamasinin altinda. Kur riski var ama operasyonel buyume guclu.","whyBuy":"Dusuk F/K + pozitif MACD momentumu","mainRisks":"Kur riski ve yakit maliyetleri","consensusTip":"Dususlerde alim firsati degerlendir","fundamentals":"F/K 5.2 (Havacilik sektoru: 9.2) -- oldukca iskontolu. PD/DD 1.1, ROE %18.5. Temel veriler guclu.","technicalSummary":"RSI 42 (nortr bolege), MACD pozitif, fiyat MA20 uzerinde MA50 altinda -- kisa vadeli yukselis potansiyeli.","priceTarget":"198.50","keyPoints":["Dusuk F/K orani","Pozitif MACD kesisimi","Kur riski yonetimi kritik","Yolcu trafigi buyumesi"],"kurRiski":"TL/USD kuru %5+ artarsa maliyetler yukselir -- hedge orani takip edilmeli.","newsImpact":"Son haberler operasyonel buyumeyi destekliyor"}',
  'GARAN.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":82,"reasoning":"Bankacilik sektorunde en guclu bilanco. F/K 4.8, PD/DD 0.85 -- tarihi iskonto. Kar payi dagitim orani yuksek.","whyBuy":"En dusuk PD/DD + en yuksek ROE","mainRisks":"Enflasyon muhasebesi etkileri ve takipteki kredi orani","consensusTip":"Uzun vadeli portfoy icin ideal","fundamentals":"F/K 4.8 (Bankacilik: 7.5), PD/DD 0.85, ROE %22.3. Tum carpaniar sektor ortalamasinin altinda.","technicalSummary":"RSI 38 (asiri satim sinirinda), MACD histogram daraliyor -- donus sinyali. Fiyat MA200 uzerinde.","priceTarget":"125.00","keyPoints":["Tarihi dusuk PD/DD","Guclu ROE performansi","Yuksek kar payi verimi","Enflasyon muhasebesi riski"],"kurRiski":"Doviz pozisyonu net uzun -- kur yukselisinden kismen faydali.","newsImpact":"Kar payi dagitim haberleri olumlu"}',
  'EREGL.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"TUT","confidence":65,"reasoning":"Metal sektorunde dalgali performans. F/K 3.2 cok dusuk ama celik fiyatlari baskili. Teknik olarak yatay bantta.","whyBuy":"Cok dusuk F/K degeri","mainRisks":"Celik fiyatlarindaki dusus ve Cin ithalati baskisi","consensusTip":"Mevcut pozisyonu koru, yeni alim icin bekle","fundamentals":"F/K 3.2 (Metal: 8.8), PD/DD 0.6. Cok dusuk carpaniar ama karlilik baskisi var.","technicalSummary":"RSI 48 (nortr), MACD sifir cizgisi etrafinda -- yon belirsizligi. Bollinger daralmis.","priceTarget":"52.30","keyPoints":["Celik fiyatlari onemli risk","Cin ithalat politikasi izlenmeli","F/K tarihi dips","Bollinger sikismasi yakin"],"kurRiski":"Ihracat gelirleri dovize endeksli -- kur yukselisinden pozitif etkilenir.","newsImpact":"Celik sektoru haberleri notr-baskili"}',
  'AKBNK.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":75,"reasoning":"Akbank guclu dijital bankacilik altyapisiyla maliyet avantaji sagliyor. F/K 5.1, PD/DD 0.72.","whyBuy":"Dijital donusum + dusuk PD/DD","mainRisks":"Takipteki kredi orani ve enflasyon muhasebesi","consensusTip":"Dususlerde biriktir","fundamentals":"F/K 5.1, PD/DD 0.72, ROE %19.2. Dijital kanal kullanimi %85+.","technicalSummary":"RSI 40 (nortr-alti), MACD pozitif kesisim yakin -- erken donus sinyali.","priceTarget":"62.80","keyPoints":["Dijital bankacilik lideri","Dusuk PD/DD degeri","Takip kredisi orani kritik","Swap maliyetleri izlenmeli"],"kurRiski":"Net doviz pozisyonu dengeli.","newsImpact":"Dijital bankacilik yatirimlari olumlu"}',
  'ISCTR.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"TUT","confidence":60,"reasoning":"Is Bankasi buyuk ve stabil ama buyume momentumu dusuk. F/K 6.2 sektor ortalamasina yakin.","whyBuy":"Stabil bilanco ve dusuk beta","mainRisks":"Buyume hizi sektor ortalamasinin altinda","consensusTip":"Dengeli portfoy icin uygun","fundamentals":"F/K 6.2, PD/DD 0.95, ROE %16.8. Ortalama degerleme.","technicalSummary":"RSI 50 (nortr), fiyat MA20 ve MA50 arasinda -- yon arayisi.","priceTarget":"48.90","keyPoints":["Stabil bilanco yapisi","Ortalama buyume performansi","Dusuk volatilite","Dividend yield %4.2"],"kurRiski":"Net doviz pozisyonu dengeli.","newsImpact":"Son donem haberler notr"}',
  'ASELS.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":80,"reasoning":"Savunma sektoru guclu siparis kitlesi. F/K 12.5 sektor ortalamasinin altinda, PD/DD 2.4.","whyBuy":"Siparis kitlesi 15+ milyar TL","mainRisks":"Doviz kuru hassasiyeti (ithal girdi)","consensusTip":"Uzun vadeli core holding","fundamentals":"F/K 12.5 (Savunma: 14.5), PD/DD 2.4, ROE %24. Siparis kitlesi guclu.","technicalSummary":"RSI 55 (nortr-ustu), MACD pozitif, Supertrend yukselis -- teknik gorunum guclu.","priceTarget":"85.40","keyPoints":["15+ milyar TL siparis kitlesi","Doviz kuru riski","Savunma butcesi buyumesi","Ihracat potansiyeli"],"kurRiski":"Ithal girdi orani yuksek -- kur yukselisinden negatif etkilenir.","newsImpact":"Yeni siparis haberleri olumlu"}',
  'BIMAS.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":73,"reasoning":"Perakende sektorunde defansif hisse. Enflasyon ortaminda fiyat gucu avantaji. F/K 18.2 yuksek ama buyume premiumu.","whyBuy":"Enflasyona karsi korunma + fiyat gucu","mainRisks":"Tuketici harcamalarinda dusus riski","consensusTip":"Defansif portfoy icin ideal","fundamentals":"F/K 18.2 (Perakende: 12.8), PD/DD 4.1. Yuksek carpaniar ama buyume hizi yuksek.","technicalSummary":"RSI 58 (nortr-ustu), fiyat MA50 uzerinde -- yukselis trendi devam ediyor.","priceTarget":"420.00","keyPoints":["Fiyat gucu ve margin avantaji","Magaza buyumesi devam","Tuketici talebi riski","Premium degerleme"],"kurRiski":"Ithal urun payi dusuk -- kur riski sinirli.","newsImpact":"Magaza acilislari ve satis verileri olumlu"}',
  'TUPRS.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"TUT","confidence":68,"reasoning":"Enerji sektorunde rafineri marjlari volatil. F/K 6.8 makul ama ham petrol fiyatlari baskili.","whyBuy":"Rafineri kapasite kullanimi yuksek","mainRisks":"Ham petrol fiyatlari ve rafineri marjlari","consensusTip":"Dongu hissi olarak degerlendir","fundamentals":"F/K 6.8 (Enerji: 10.4), PD/DD 1.2. Ortalama alti degerleme.","technicalSummary":"RSI 45 (nortr), MACD sifir cizgisi etrafinda -- yon belirsiz.","priceTarget":"185.00","keyPoints":["Rafineri marj volatilitesi","Ham petrol fiyat trendi","Kapasite kullanim orani","Doviz pozisyonu kritik"],"kurRiski":"Ham petrol dovizle aliniyor -- kur ve petrol cifti etkisi.","newsImpact":"Rafineri marjlari haberleri karisik"}',
  'KCHOL.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"AL","confidence":76,"reasoning":"Koç Holding iskontolu holding sirketi. F/K 5.4, PD/DD 0.85 -- NET aktif degeri altinda.","whyBuy":"NET aktif degerinin %25 altinda","mainRisks":"Bagli ortaklik performanslari ve kur riski","consensusTip":"Uzun vadeli birikim icin ideal","fundamentals":"F/K 5.4 (Holding: 8.6), PD/DD 0.85, ROE %15.5. NET aktif degeri altinda iskonto.","technicalSummary":"RSI 44 (nortr), fiyat MA50 desteginde -- teknik olarak kritik seviyede.","priceTarget":"310.00","keyPoints":["NET aktif degeri altinda","Bagli ortaklik portfoyu guclu","Kur riski varligina gore yonetilmeli","Temettu verimi yuksek"],"kurRiski":"Cesitli sektorlerde faaliyet -- kur riski dengeli.","newsImpact":"Bagli ortaklik haberleri olumlu"}',
  'SAHOL.IS': '{"thinking":"(Demo) Kısa iç düşünce: teknik ve temel özetlendi.","recommendation":"TUT","confidence":62,"reasoning":"Sabanci Holding stabil ama buyume momentumu dusuk. F/K 7.8 sektor ortalamasina yakin.","whyBuy":"Diversifiye is kollari ve stabil nakit akisi","mainRisks":"Buyume hizi ve sektor rotasyonu","consensusTip":"Dengeli tut","fundamentals":"F/K 7.8 (Holding: 8.6), PD/DD 1.1. Sektore yakin degerleme.","technicalSummary":"RSI 49 (nortr), fiyat hareketli ortalamalar arasinda -- yonsuz.","priceTarget":"95.50","keyPoints":["Diversifiye is kollari","Enerji ve finans agirlikli","Stabil temettu politikasi","Ortalama degerleme"],"kurRiski":"Finans ve enerji agirlikli -- kur riski dengeli.","newsImpact":"Genel haberler notr"}',
};

async function callOpenRouter(prompt, key, modelId, signal){
  // v7.3 — Demo modu bypass
  if(demoMode){
    const base = (prompt.match(/Hisse:\s*(\S+)/)?.[1] || 'THYAO.IS');
    const normalized = base.endsWith('.IS') ? base : base + '.IS';
    const demoResp = DEMO_RESPONSES[normalized] || DEMO_RESPONSES['THYAO.IS'];
    await new Promise(r=>setTimeout(r,800)); // gerçekci gecikme
    return { text:demoResp, promptTokens:0, completionTokens:0, totalTokens:0 };
  }
  const MAX_RETRIES = 3;
  const RETRY_DELAYS = [1000, 2000, 4000]; // ms — katlanarak artar

  for(let attempt = 0; attempt < MAX_RETRIES; attempt++){
    // İptal edildi mi?
    if(signal?.aborted){
      const e = new Error('Analiz iptal edildi'); e.isAbort = true; throw e;
    }

    let res;
    try{
      res = await fetch('https://openrouter.ai/api/v1/chat/completions',{
        method:'POST',
        signal: signal || undefined,
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Bearer ${key}`,
          'HTTP-Referer':'https://borsa-ai.app',
          'X-Title':'AI Borsa Analizi v7.7',
        },
        body:JSON.stringify({
          model:modelId,
          messages:[
            {role:'system',content:'Sen profesyonel borsa analistisin. Yanıtın SADECE tek bir JSON nesnesi olsun (önce "thinking" iç düşüncesi, sonra karar alanları); Markdown veya JSON dışı metin ekleme.'},
            {role:'user',content:prompt},
          ],
          temperature:0.2,
          max_tokens:2400,
          usage: { include: true },
        }),
      });
    }catch(fetchErr){
      // AbortError → sessizce fırlat
      if(fetchErr.name === 'AbortError'){ const e=new Error('Analiz iptal edildi'); e.isAbort=true; throw e; }
      // Ağ hatası → retry (son denemede fırlat)
      if(attempt < MAX_RETRIES - 1){
        const wait = RETRY_DELAYS[attempt];
        pushNotif('warn',`🔄 Ağ Hatası (${attempt+1}/${MAX_RETRIES})`,`${fetchErr.message} — ${wait/1000}s sonra tekrar deneniyor...`);
        await _sleep(wait);
        continue;
      }
      throw fetchErr;
    }

    // Rate limit veya sunucu hatası → retry
    const shouldRetry = res.status === 429 || (res.status >= 500 && res.status < 600);
    if(shouldRetry && attempt < MAX_RETRIES - 1){
      const wait = RETRY_DELAYS[attempt];
      const label = res.status === 429 ? 'Rate Limit' : `Sunucu Hatası ${res.status}`;
      pushNotif('warn',`⏳ ${label} (${attempt+1}/${MAX_RETRIES})`,`${wait/1000}s sonra tekrar deneniyor...`);
      await _sleep(wait);
      continue;
    }

    if(!res.ok){
      const body=await res.clone().text().catch(()=>'');
      let title='',msg='',type='err';
      if(res.status===429){type='warn';title='⚠️ Rate Limit!';msg='Tüm denemeler tükendi. Biraz bekle ve tekrar dene.';}
      else if(res.status===402||body.includes('credit')||body.includes('insufficient')){type='err';title='💳 Kredi Bitti!';msg='OpenRouter kredini kontrol et.';}
      else if(res.status===401||body.includes('invalid')||body.includes('auth')){type='err';title='🔑 API Key Hatalı!';msg='Ayarlardan OpenRouter anahtarını kontrol et.';}
      else{type='err';title=`❌ Hata`;msg=`HTTP ${res.status}: ${body.slice(0,120)}`;}
      pushNotif(type,title,msg);
      const e=new Error(`${title}: ${msg}`); e.isHandled=true; throw e;
    }

    const d=await res.json();
    const usage=d.usage||{};
    return {
      text: d.choices?.[0]?.message?.content||'',
      promptTokens: usage.prompt_tokens||0,
      completionTokens: usage.completion_tokens||0,
      totalTokens: usage.total_tokens||0,
    };
  }
  // Tüm denemeler bitti — buraya ulaşılmamalı ama güvenlik için
  throw new Error('Maksimum yeniden deneme sayısı aşıldı');
}

/* ══════════════════════════════════════
   NEWS SCANNER — Yahoo Finance search/news
══════════════════════════════════════ */
/* ══════════════════════════════════════
   KAP BİLDİRİM TARAYICI
   kap.org.tr ücretsiz API üzerinden
   gerçek KAP/SPK bildirimlerini çeker
══════════════════════════════════════ */
async function fetchKAPNews(ticker){
  const kapTicker = ticker.replace('.IS','').replace('.E','').toUpperCase();
  const kapItems = [];
  const year = new Date().getFullYear();
  const kapUrl = `https://www.kap.org.tr/tr/api/disclosures?memberCode=${encodeURIComponent(kapTicker)}&year=${year}`;
  const proxiedUrl = `${CF_WORKER}/?url=${encodeURIComponent(kapUrl)}`;
  const maxAttempts = 3;
  const retryable = s => s === 502 || s === 503 || s === 504;

  for(let attempt = 1; attempt <= maxAttempts; attempt++){
    try{
      if(attempt > 1){
        console.log(`[BorsaAI][KAP] ${attempt}. deneme (${kapTicker})…`);
        await new Promise(res => setTimeout(res, 700 * attempt));
      } else {
        console.log(`[BorsaAI][KAP] İstek başlıyor member=${kapTicker} year=${year} → worker proxy`);
      }

      const ctrl = new AbortController();
      const t = setTimeout(()=>ctrl.abort(), 12000);
      const r = await fetch(proxiedUrl, { signal: ctrl.signal });
      clearTimeout(t);

      const contentType = (r.headers.get('content-type') || '').split(';')[0].trim();
      const text = await r.text();

      if(!r.ok){
        const snippet = (text||'').replace(/\s+/g,' ').trim().slice(0, 280);
        if(retryable(r.status) && attempt < maxAttempts){
          console.warn(`[BorsaAI][KAP] Geçici hata status=${r.status}, tekrar denenecek…`, snippet || '');
          continue;
        }
        console.warn(`[BorsaAI][KAP] HTTP başarısız status=${r.status} statusText=${r.statusText||''} content-type=${contentType||'(yok)'}`, snippet || '(gövde yok)');
        if(r.status === 503){
          console.warn('[BorsaAI][KAP] İpucu: Worker KAP’a ulaşamıyor olabilir (timeout, IP engeli, hostname izni, boş yanıt). Cloudflare’da worker loglarına ve fetch timeout / User-Agent ayarına bak.');
        }
        return kapItems;
      }

      if(!text || !text.trim()){
        if(attempt < maxAttempts){
          console.warn('[BorsaAI][KAP] Boş gövde — yeniden deneniyor…');
          continue;
        }
        console.warn('[BorsaAI][KAP] Başarılı HTTP ama gövde boş — worker veya KAP tarafını kontrol edin.');
        return kapItems;
      }
      if(text.trim().startsWith('<')){
        console.warn(
          '[BorsaAI][KAP] HTML yanıt (JSON bekleniyordu). Worker büyük ihtimalle bu host’a izin vermiyor veya hata sayfası dönüyor.',
          'Cloudflare Worker’da hedef URL için kap.org.tr / www.kap.org.tr ekleyin. Önizleme:',
          text.trim().slice(0, 160)
        );
        return kapItems;
      }

      let d;
      try{
        d = JSON.parse(text);
      }catch(parseErr){
        console.warn('[BorsaAI][KAP] JSON parse hatası:', parseErr?.message || parseErr, 'snippet:', text.slice(0, 160));
        return kapItems;
      }

      if(d && typeof d.error === 'string' && !Array.isArray(d) && !d.data && !d.disclosures && !d.content){
        if(attempt < maxAttempts && /yanit|yanıt|yok|timeout|failed|empty/i.test(d.error)){
          console.warn(`[BorsaAI][KAP] Worker JSON hatası: ${d.error} — tekrar denenecek…`);
          continue;
        }
        console.warn('[BorsaAI][KAP] Worker JSON hatası (KAP verisi yok):', d.error);
        return kapItems;
      }

      const items = Array.isArray(d) ? d : (d.data || d.disclosures || d.content || []);
      console.log(`[BorsaAI][KAP] JSON alındı — ham kayıt: ${items.length} (member=${kapTicker})`);

      const now = Date.now();
      items.slice(0, 10).forEach(item=>{
        const title = item.disclosureSummary || item.title || item.subject || item.baslik || '';
        const dateStr = item.publishedAt || item.disclosureDate || item.date || item.tarih || '';
        const discType = item.disclosureClass || item.type || item.tur || '';
        if(!title) return;
        const itemDate = dateStr ? new Date(dateStr).getTime() : now;
        const ago = Math.round((now - itemDate) / 60000);
        if(ago > 48*60) return;
        const fullTitle = `[KAP] ${discType ? discType+': ' : ''}${title}`.slice(0,120);
        const kapCat = classifyKAPItem(fullTitle, discType);
        const discId = item.disclosureId ?? item.disclosureIndex ?? item.disclosureGuid ?? item.id ?? item.stockIndex ?? item.index ?? '';
        const kapLink = discId
          ? `https://www.kap.org.tr/tr/Bildirim/${discId}`
          : `https://www.kap.org.tr/tr/sirket-bilgileri/overview/${kapTicker}`;
        const isCritical = kapCat === 'critical' || kapCat === 'penalty';
        kapItems.push({
          title: fullTitle,
          publisher: 'KAP — Kamuoyu Aydınlatma Platformu',
          ago,
          kapCat,
          kapLink,
          type: isCritical ? 'danger' : 'neutral',
          icon: isCritical ? '🔴' : '📋',
          isKap: true,
        });
      });

      if(kapItems.length){
        console.log(`[BorsaAI][KAP] Başarılı — panelde gösterilecek: ${kapItems.length} bildirim (son 48 saat filtresi sonrası)`);
      }else{
        console.log('[BorsaAI][KAP] Başarılı API cevabı ancak son 48 saat / başlık filtresi sonrası listelenecek kayıt yok.');
      }
      return kapItems;
    }catch(e){
      const nm = e?.name || 'Error';
      const msg = e?.message || String(e);
      if((nm === 'AbortError' || /abort|timeout|network/i.test(msg)) && attempt < maxAttempts){
        console.warn(`[BorsaAI][KAP] ${nm}: ${msg} — tekrar denenecek…`);
