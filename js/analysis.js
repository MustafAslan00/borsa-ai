async function startAnalysis(){
  const ticker=document.getElementById('tickerInp').value.trim().toUpperCase();
  if(!ticker){ toast('Hisse sembolü gir!','fail'); return; }
  if(selectedModelIds.size===0){ toast('En az 1 model seç!','fail'); return; }

  const key=getKeys().openrouter;
  if(!key && !demoMode){ toast('Ayarlardan OpenRouter API Key ekle!','fail'); return; }
  if(demoMode && !['THYAO.IS','THYAO','GARAN.IS','GARAN','EREGL.IS','EREGL','AKBNK.IS','AKBNK','ISCTR.IS','ISCTR','ASELS.IS','ASELS','BIMAS.IS','BIMAS','TUPRS.IS','TUPRS','KCHOL.IS','KCHOL','SAHOL.IS','SAHOL'].includes(ticker)){
    toast('Demo modunda yalnızca THYAO, GARAN, EREGL analiz edilebilir','fail'); return;
  }

  const models=[...selectedModelIds];

  // ── Önceki analizi iptal et (AbortController)
  if(_currentAbortCtrl){ _currentAbortCtrl.abort(); }
  _currentAbortCtrl = new AbortController();
  const _signal = _currentAbortCtrl.signal;

  document.getElementById('resultsWrap').style.display='none';
  document.getElementById('progCard').style.display='block';
  document.getElementById('startBtn').disabled=true;
  document.getElementById('startIcon').textContent='⏳';

  const progList=document.getElementById('progList');
  progList.innerHTML='';
  const pstats={};

  models.forEach(mid=>{
    const model=allModels.find(m=>m.id===mid);
    const meta=getProviderMeta(mid);
    const displayName=model?.name||mid.split('/').pop();
    const row=document.createElement('div');
    row.className='prog-item';
    row.innerHTML=`
      <span class="pi-icon">${meta.icon}</span>
      <span class="pi-name">${displayName}</span>
      <span class="pi-mode">${mid}</span>
      <span class="pi-status s-wait" id="ps-${mid.replace(/[^a-z0-9]/gi,'_')}">Bekliyor...</span>
    `;
    progList.appendChild(row);
    pstats[mid]=document.getElementById('ps-'+mid.replace(/[^a-z0-9]/gi,'_'));
  });

  // Fetch market data
  let mkt;
  try{ mkt=await fetchMarket(ticker); }
  catch{ mkt={ticker,price:0,change:0,changePct:0,currency:'',name:ticker,mock:true}; }

  // ── STEP 1: News scan + XU100 (parallel)
  document.getElementById('resultsWrap').style.display='block';
  renderNewsPanel(ticker,null,true);
  const isBIST_ticker = ticker.endsWith('.IS') || ticker.endsWith('.E');
  let newsItems=[], kapItems=[], xu100Data=null, yahooSession=null;
  const [_newsResult, _xu100, _macro] = await Promise.allSettled([
    scanNewsBIST(ticker, mkt.name),
    isBIST_ticker ? fetchXU100() : Promise.resolve(null),
    fetchMacroBundle(),
  ]);
  if(_newsResult.status==='fulfilled'){
    newsItems = _newsResult.value?.newsItems || [];
    kapItems  = _newsResult.value?.kapItems  || [];
    yahooSession = _newsResult.value?.yahooSession || null;
  }
  xu100Data = _xu100.status==='fulfilled' ? _xu100.value : null;
  const macroBundle = _macro.status==='fulfilled' ? _macro.value : null;
  if(macroBundle) mkt = { ...mkt, macro: macroBundle };
  renderNewsPanel(ticker,newsItems,false,yahooSession);
  renderKAPPanel(ticker, kapItems);

  // Build news context for AI prompt
  let newsContext='';
  if(newsItems.length>0){
    newsContext=newsItems.map(n=>`[${n.type.toUpperCase()}] ${n.title} (${n.ago} dk önce)`).join('\n');
  }

  // ── STEP 2: Run AI analyses in parallel
  const results={};
  await Promise.all(models.map(async (mid, idx)=>{
    const model=allModels.find(m=>m.id===mid);
    const displayName=model?.name||mid.split('/').pop();
    const roleCycle = ['teknikci','temelci','makrocu'];
    const analystRole = roleCycle[idx % roleCycle.length];
    const tickerMeta = getTickerMeta(ticker);
    const sectorBench = getSectorBenchmark(tickerMeta?.sector);
    const sectorContext = sectorBench ? { sector: tickerMeta?.sector || 'Bilinmiyor', ...sectorBench } : null;
    const prompt=buildPrompt(ticker,mkt,displayName,userMode,newsContext,analystRole,sectorContext);
    const ps=pstats[mid];
    if(ps){ ps.className='pi-status s-run'; ps.innerHTML='<span class="spin">⟳</span> Analiz yapıyor...'; }
    try{
      const resp=await callOpenRouter(prompt,key,mid,_signal);
      const res=parseAI(resp.text);
      // Log tokens
      const modelPricing=model?.pricing||{};
      logToken(ticker,mid,displayName,resp.promptTokens,resp.completionTokens,modelPricing);
      results[mid]={...res,status:'ok',modelName:displayName,modelId:mid,analystRole,
        tokens:{prompt:resp.promptTokens,completion:resp.completionTokens,total:resp.totalTokens}};
      if(ps){ ps.className='pi-status s-ok'; ps.textContent=`✓ ${res.recommendation} (${res.confidence}%)  •  ${resp.totalTokens}tok`; }
    }catch(e){
      if(e.isAbort){
        // Kullanıcı yeni analiz başlattı — sessizce iptal
        if(ps){ ps.className='pi-status s-wait'; ps.textContent='↩ İptal edildi'; }
        return; // Promise.all içinde bu model atlanır
      }
      results[mid]={status:'err',error:e.isHandled?e.message.split(':').slice(1).join(':').trim():e.message,analystRole,
        recommendation:'BEKLE',confidence:0,reasoning:'',thinking:null,keyPoints:[],modelName:displayName,modelId:mid};
      if(ps){ ps.className='pi-status s-err'; ps.textContent='✗ Hata'; }
      if(!e.isHandled) pushNotif('err',`${displayName} Hatası`,e.message.slice(0,200));
    }
  }));

  const done=Object.values(results).filter(r=>r.status==='ok');
  const modelQW = {}; done.forEach(r=>{ const m=allModels.find(m=>m.id===r.modelId); if(m){ const t=getModelTags(m); modelQW[r.modelId]=t.thinking?1.5:t.finance?1.3:t.science?1.1:1.0; } }); const weighted = calcWeightedConsensus(done, modelQW);
  const consensus = weighted.consensus;
  const avgConf = weighted.confidence;
  const dataQuality = calcDataQuality(mkt, newsItems);

  const record={
    id:Date.now(),ticker,name:mkt.name,price:mkt.price,currency:mkt.currency,
    consensus,confidence:avgConf,results,market:mkt,
    date:new Date().toISOString(),
    selectedModels:[...models],
    mode:userMode,
    newsItems,
    kapItems,
    yahooSession,
    dataQuality,
    xu100: xu100Data,
  };
  currentRecord=record;
  saveHist(record);
  updateStats();
  renderResults(record);
  updateFavButton();

  document.getElementById('startBtn').disabled=false;
  document.getElementById('startIcon').textContent='⚡';
  document.getElementById('progCard').style.display='none';
}

/* ══════════════════════════════════════
   RENDER RESULTS
══════════════════════════════════════ */
function renderResultsCore(rec){
  document.getElementById('resultsWrap').style.display='block';
  const m=rec.market;
  const chVal = m.change || 0;
  const chPctVal = m.changePct || 0;
  const chCls = chVal >= 0 ? 'pos' : 'neg';
  const chStr = (chVal >= 0 ? '+' : '') + chVal;
  const chPct = (chPctVal >= 0 ? '+' : '') + chPctVal + '%';

  // News panel + KAP panel
  renderNewsPanel(rec.ticker, rec.newsItems||[], false, rec.yahooSession || null);
  renderKAPPanel(rec.ticker, rec.kapItems||[]);

  // Quick Summary
  renderQuickSummary(rec);

  const fConf = calcFundConfidence(m.fundamentals || {});
  const tMeta = getTickerMeta(rec.ticker);
  const sBench = getSectorBenchmark(tMeta?.sector);
  const dq = rec.dataQuality || calcDataQuality(m, rec.newsItems || []);

  // Market bar
  document.getElementById('marketBar').innerHTML=`
    <div class="mb-item"><div class="mb-label">Fiyat</div><div class="mb-val">${m.currency||'₺'} ${m.price||'—'}</div></div>
    <div class="mb-item"><div class="mb-label">Değişim</div><div class="mb-val ${chCls}">${chStr} (${chPct})</div></div>
    <div class="mb-item"><div class="mb-label">52H Yüksek</div><div class="mb-val">${m.h52||'—'}</div></div>
    <div class="mb-item"><div class="mb-label">52H Düşük</div><div class="mb-val">${m.l52||'—'}</div></div>
    <div class="mb-item"><div class="mb-label">Hacim</div><div class="mb-val">${m.vol?fmtNum(m.vol):'—'}</div></div>
    ${m.fundamentals?.pe    != null ? `<div class="mb-item"><div class="mb-label">F/K</div><div class="mb-val">${m.fundamentals.pe}</div></div>` : ''}
    ${m.fundamentals?.pb    != null ? `<div class="mb-item"><div class="mb-label">PD/DD</div><div class="mb-val">${m.fundamentals.pb}</div></div>` : ''}
    ${m.fundamentals?.roe   != null ? `<div class="mb-item"><div class="mb-label">ROE</div><div class="mb-val">%${m.fundamentals.roe}</div></div>` : ''}
    ${m.fundamentals?.dividendYield != null ? `<div class="mb-item"><div class="mb-label">Temettü</div><div class="mb-val">%${m.fundamentals.dividendYield}</div></div>` : ''}
    ${m.fundamentals?.beta  != null ? `<div class="mb-item"><div class="mb-label">Beta</div><div class="mb-val">${m.fundamentals.beta}</div></div>` : ''}
    <div class="mb-item"><div class="mb-label">Veri Kalitesi</div><div class="mb-val">${dq.score}/100 (${dq.level})</div></div>
    ${sBench ? `<div class="mb-item"><div class="mb-label">Sektör</div><div class="mb-val">${tMeta?.sector||'—'}</div></div>` : ''}
    <div class="mb-item"><div class="mb-label">Kaynak</div><div class="mb-val">${new Date(rec.date).toLocaleString('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}<span class="data-source-badge">${m.source||'yahoo'}</span></div></div>
    ${(()=>{
      const xu=rec.xu100;
      if(!xu) return '';
      const stockPct = rec.market?.changePct ?? 0;
      const diff = +(stockPct - xu.changePct).toFixed(2);
      const relCls = diff > 0.3 ? 'outperf' : diff < -0.3 ? 'underperf' : 'neutral';
      const relLabel = diff > 0.3 ? '▲ Endeks Üstü' : diff < -0.3 ? '▼ Endeks Altı' : '≈ Endekse Paralel';
      return `<div class="mb-item"><div class="mb-label">XU100 Rel.</div><div class="mb-val"><span class="xu100-rel ${relCls}">${relLabel} (${diff>0?'+':''}${diff}%)</span></div></div>`;
    })()}
  `;

  // Teknik göstergeler paneli (sadece advanced modda)
  renderTechPanel(m);

  // Model cards
  const grid=document.getElementById('mrGrid');
  grid.innerHTML='';

  const done=Object.values(rec.results).filter(r=>r.status==='ok');

  // ── BASİT MOD: Sade kart
  if(rec.mode === 'simple' || userMode === 'simple'){
    done.forEach((r)=>{
      const meta=getProviderMeta(r.modelId);
      const recCls = r.recommendation==='AL'?'cb-AL':r.recommendation==='SAT'?'cb-SAT':r.recommendation==='TUT'?'cb-TUT':'cb-BEKLE';
      const card=document.createElement('div');
      card.className='simple-result-card';
      card.innerHTML=`
        <div class="src-header">
          <span style="font-size:22px">${meta.icon}</span>
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--muted2)">${r.modelName}</div>
          </div>
          <span class="src-badge ${recCls}">${r.recommendation}</span>
          <span class="src-conf">%${r.confidence}</span>
        </div>
        <div class="src-body">${r.reasoning}</div>
        ${(r.whyBuy || r.mainRisks || r.consensusTip) ? `
          <div class="src-boxes">
            ${r.whyBuy  ? `<div class="src-box green"><div class="src-box-label">✅ Neden Al?</div><div class="src-box-val">${r.whyBuy}</div></div>` : ''}
            ${r.mainRisks?`<div class="src-box red"><div class="src-box-label">⚠️ Risk</div><div class="src-box-val">${r.mainRisks}</div></div>` : ''}
            ${r.consensusTip?`<div class="src-box blue" style="grid-column:span 2"><div class="src-box-label">🎯 Tavsiye</div><div class="src-box-val">${r.consensusTip}</div></div>`:''}
          </div>` : ''}
        ${r.priceTarget ? `<div class="src-target">🎯 Hedef Fiyat: <strong>${r.priceTarget}</strong></div>` : ''}
        ${r.thinking ? `<details class="mr-thinking" style="margin-top:12px"><summary>🧠 AI'ın düşünce süreci</summary><div class="mr-thinking-body">${typeof escHtml==='function'?escHtml(r.thinking):String(r.thinking).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</div></details>` : ''}
      `;
      grid.appendChild(card);
    });
    // Error cards
    Object.values(rec.results).filter(r=>r.status==='err').forEach((res)=>{
      const meta=getProviderMeta(res.modelId);
      const card=document.createElement('div');
      card.className='simple-result-card';
      card.innerHTML=`<div class="src-header"><span>${meta.icon}</span><span style="font-size:12px;font-weight:700;color:var(--muted2)">${res.modelName}</span><span class="src-badge cb-BEKLE">HATA</span></div><div style="font-size:12px;color:var(--red)">${res.error?.slice(0,200)}</div>`;
      grid.appendChild(card);
    });
    document.getElementById('resultsWrap').scrollIntoView({behavior:'smooth',block:'start'});
    document.getElementById('extraFeaturesWrap').style.display='none';
    return;
  }

  // ── GELİŞMİŞ MOD: Detaylı kart
  Object.entries(rec.results).forEach(([mid,res])=>{
    const meta=getProviderMeta(mid);
    const confColor=res.confidence>=70?'var(--green)':res.confidence>=45?'var(--amber)':'var(--red)';
    const card=document.createElement('div');
    card.className='mr-card';
    if(res.status==='err'){
      card.innerHTML=`
        <div class="mr-head">
          <span class="mr-icon">${meta.icon}</span>
          <span class="mr-model-name">${res.modelName||mid}</span>
          <span class="mr-badge cb-BEKLE">HATA</span>
        </div>
        <div class="mr-error">❌ ${res.error?.slice(0,250)}</div>
      `;
    }else{
      const tok=res.tokens;
      const tokHtml=tok?`<div style="margin-top:8px;font-size:10px;color:var(--muted);font-family:'JetBrains Mono',monospace;display:flex;gap:12px;flex-wrap:wrap">
        <span>📥 ${fmtNum(tok.prompt)} giriş</span>
        <span>📤 ${fmtNum(tok.completion)} çıkış</span>
        <span style="color:var(--green)">∑ ${fmtNum(tok.total)} token</span>
      </div>`:'';
      const newsImpactHtml=res.newsImpact?`<div style="margin-top:8px;font-size:11px;color:var(--cyan);background:rgba(34,211,238,0.06);border:1px solid rgba(34,211,238,0.15);border-radius:8px;padding:8px 10px">
        📡 ${res.newsImpact}
      </div>`:'';
      const fundHtml=res.fundamentals&&res.fundamentals!=='null'?`<div style="margin-top:8px;font-size:11px;color:var(--amber);background:var(--amber-dim);border:1px solid var(--amber-border);border-radius:8px;padding:8px 10px">
        📊 ${res.fundamentals}
      </div>`:'';
      const kurHtml=res.kurRiski?`<div style="margin-top:8px;font-size:11px;color:#f472b6;background:rgba(244,114,182,0.07);border:1px solid rgba(244,114,182,0.2);border-radius:8px;padding:8px 10px">
        💱 <strong>Kur Riski:</strong> ${res.kurRiski}
      </div>`:'';
      const techSumHtml=res.technicalSummary?`<div style="margin-top:8px;font-size:11px;color:#a78bfa;background:rgba(167,139,250,0.07);border:1px solid rgba(167,139,250,0.2);border-radius:8px;padding:8px 10px">
        📐 <strong>Teknik Özet:</strong> ${res.technicalSummary}
      </div>`:'';
      const roleLabel = res.analystRole==='teknikci'?'Teknikçi':res.analystRole==='temelci'?'Temelci':res.analystRole==='makrocu'?'Makrocu':'Dengeli';
      const thinkingHtml=(res.thinking&&String(res.thinking).trim())
        ? `<details class="mr-thinking"><summary>🧠 AI'ın düşünce süreci</summary><div class="mr-thinking-body">${typeof escHtml==='function'?escHtml(res.thinking):String(res.thinking).replace(/&/g,'&amp;').replace(/</g,'&lt;')}</div></details>`
        : '';
      card.innerHTML=`
        <div class="mr-head">
          <span class="mr-icon">${meta.icon}</span>
          <div style="flex:1">
            <div class="mr-model-name">${res.modelName||mid}</div>
            <div class="mr-mode-tag">${mid} · ${roleLabel}</div>
          </div>
          <span class="mr-badge ${res.recommendation?'cb-'+res.recommendation:'cb-BEKLE'}">${res.recommendation}</span>
        </div>
        <div class="conf-wrap">
          <div class="conf-lbl"><span>Güven</span><span class="conf-pct" style="color:${confColor}">${res.confidence}%</span></div>
          <div class="conf-bar"><div class="conf-fill" style="width:${res.confidence}%;background:${confColor}"></div></div>
        </div>
        <div class="mr-reason">${res.reasoning}</div>
        ${thinkingHtml}
        ${fundHtml}
        ${techSumHtml}
        ${newsImpactHtml}
        ${kurHtml}
        ${res.keyPoints.length?`<div class="mr-points">${res.keyPoints.map(p=>`<div class="mr-pt">${p}</div>`).join('')}</div>`:''}
        ${res.priceTarget?`<div class="mr-target">🎯 Hedef Fiyat: <strong>${res.priceTarget}</strong></div>`:''}
        ${tokHtml}
      `;
    }
    grid.appendChild(card);
  });

  document.getElementById('resultsWrap').scrollIntoView({behavior:'smooth',block:'start'});
  launchExtraFeatures(rec);
}
function renderQuickSummary(rec){
  const done=Object.values(rec.results).filter(r=>r.status==='ok');
  const avgConf=rec.confidence;
  const consensus=rec.consensus;

  // Risk meter
  let riskLevel='yellow',riskLabel='Nötr',riskSub='Daha fazla analiz gerekli';
  if(consensus==='AL'&&avgConf>=70){riskLevel='green';riskLabel='Düşük Risk';riskSub='Güçlü AL sinyali';}
  else if(consensus==='AL'){riskLevel='yellow';riskLabel='Orta Risk';riskSub='AL eğilimi var';}
  else if(consensus==='SAT'){riskLevel='red';riskLabel='Yüksek Risk';riskSub='Güçlü SAT sinyali';}
  else if(consensus==='TUT'){riskLevel='yellow';riskLabel='Orta Risk';riskSub='Pozisyon koruma önerilir';}

  const pts=Object.values(rec.results).filter(r=>r.priceTarget).map(r=>parseFloat(r.priceTarget?.replace(/[^0-9.]/g,''))).filter(n=>n>0&&!isNaN(n));
  const avgPt=pts.length>0?(pts.reduce((a,b)=>a+b,0)/pts.length).toFixed(2):null;

  // Consensus text
  const modelCount=done.length;
  const recCnt={};
  done.forEach(r=>{recCnt[r.recommendation]=(recCnt[r.recommendation]||0)+1;});
  const conText=`Yapay zekaların <span class="highlight">${rec.ticker}</span> için role-ağırlıklı ortak güven skoru <span class="highlight">%${avgConf}</span>. ${modelCount} modelden <span class="highlight">${recCnt[consensus]||0}</span> tanesi <span class="highlight">${consensus}</span> diyor.`;

  // AI Breakdown
  let aiBreakdown='';
  done.forEach(r=>{
    const meta=getProviderMeta(r.modelId);
    const confClass=r.confidence>=70?'high':r.confidence>=45?'med':'low';
    aiBreakdown+=`
      <div class="ab-card">
        <span class="ab-icon">${meta.icon}</span>
        <div class="ab-info">
          <div class="ab-name">${r.modelName}</div>
          <div class="ab-rec">${r.recommendation}</div>
        </div>
        <div class="ab-conf ${confClass}">%${r.confidence}</div>
      </div>
    `;
  });

  const quickSimple = userMode==='simple'
    ? `<div style="margin-top:10px;background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:10px 12px;font-size:12px">
         ⚡ <strong>Hızlı Özet:</strong> ${rec.ticker} için genel karar <strong>${consensus}</strong>, ortalama güven <strong>%${avgConf}</strong>. İlk izlenim: <strong>${riskLabel}</strong>.
       </div>`
    : '';

  document.getElementById('quickSummary').innerHTML=`
    <div class="qs-top">
      <div class="qs-left">
        <div class="qs-ticker">${rec.ticker}</div>
        <div class="qs-name">${rec.market.name} · ${modelCount} AI Modeli Analizi</div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px">
          <div class="qs-consensus-badge ${consensus}">${consensus}</div>
          ${avgPt ? `<div style="display:inline-flex;align-items:center;gap:6px;background:var(--green-dim);border:1px solid var(--green-border);border-radius:10px;padding:8px 14px;font-size:14px;font-weight:800;color:var(--green)">🎯 Ort. Hedef: <strong>${rec.market.currency||''}${avgPt}</strong></div>` : ''}
        </div>
      </div>
      <div class="risk-meter">
        <div class="rm-title">📊 Risk Göstergesi</div>
        <div class="rm-lights">
          <div class="rm-light green ${riskLevel==='green'?'active':''}">🟢</div>
          <div class="rm-light yellow ${riskLevel==='yellow'?'active':''}">🟡</div>
          <div class="rm-light red ${riskLevel==='red'?'active':''}">🔴</div>
        </div>
        <div class="rm-label">${riskLabel}</div>
        <div class="rm-sublabel">${riskSub}</div>
      </div>
    </div>
    <div class="consensus-text">
      <div class="ct-title">🤖 Ortak Karar</div>
      <div class="ct-main">${conText}</div>
      ${quickSimple}
    </div>
    <div class="ai-breakdown">
      <div class="ab-title">🧠 Modellerin Görüşleri</div>
      <div class="ab-grid">${aiBreakdown}</div>
    </div>
  `;
}

/* ══════════════════════════════════════
   COPY REPORT
══════════════════════════════════════ */
function copyReport(){
  if(!currentRecord) return;
  const rec=currentRecord;
  const m=rec.market;
  const done=Object.values(rec.results).filter(r=>r.status==='ok');

  let report=`📊 AI BORSA ANALİZİ RAPORU
═══════════════════════════

Hisse: ${rec.ticker} — ${m.name}
Tarih: ${new Date(rec.date).toLocaleString('tr-TR')}

PİYASA VERİLERİ:
• Fiyat: ${m.currency} ${m.price}
• Değişim: ${m.change>=0?'+':''}${m.change} (${m.changePct>=0?'+':''}${m.changePct}%)
• 52 Hafta Yüksek/Düşük: ${m.h52||'—'} / ${m.l52||'—'}
• Hacim: ${m.vol?fmtNum(m.vol):'—'}

KONSENSÜS KARAR: ${rec.consensus}
Ortalama Güven: %${rec.confidence}

═══════════════════════════
AI MODELLERİ (${done.length}/${Object.keys(rec.results).length} başarılı):
\n`;

  done.forEach(r=>{
    report+=`\n🤖 ${r.modelName}
   Tavsiye: ${r.recommendation} (%${r.confidence} güven)
   Gerekçe: ${r.reasoning}
`;
    if(r.priceTarget) report+=`   Hedef Fiyat: ${r.priceTarget}\n`;
    if(r.keyPoints.length){
      report+=`   Önemli Noktalar:\n`;
      r.keyPoints.forEach(p=>report+=`   • ${p}\n`);
    }
  });

  report+=`\n═══════════════════════════
⚠️ Bu rapor yatırım tavsiyesi değildir.
AI analizleri yalnızca bilgilendirme amaçlıdır.
`;

  navigator.clipboard.writeText(report).then(()=>{
    toast('Rapor panoya kopyalandı! ✓','ok');
  }).catch(()=>{
    toast('Kopyalama hatası!','fail');
  });
}

/* ══════════════════════════════════════
   FAVORITES
══════════════════════════════════════ */
