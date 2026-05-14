  wrap.style.display='block';
  renderHybridScore(rec);
  renderSectorComparison(rec);
  renderFomoMeter(rec);
  renderScenarioUI(rec);
  renderDividendAnalysis(rec);
  renderStressTest(rec);
  renderBacktestPanel(rec);
}

/* ══════════════════════════════════════
   HISSE DÜELLOSU
══════════════════════════════════════ */
async function startDuel(){
  const t1=document.getElementById('duelTicker1').value.trim().toUpperCase();
  const t2=document.getElementById('duelTicker2').value.trim().toUpperCase();
  if(!t1||!t2){ toast('İki hisse sembolü gir!','fail'); return; }
  if(t1===t2){ toast('Farklı iki hisse gir!','fail'); return; }
  if(selectedModelIds.size===0){ toast('En az 1 model seç (Ana Sayfa)!','fail'); return; }
  const key=getKeys().openrouter;
  if(!key){ toast('Ayarlardan API Key ekle!','fail'); return; }

  const btn=document.getElementById('duelBtn');
  btn.disabled=true; btn.textContent='⏳ Analiz...';
  const resEl=document.getElementById('duelResult');
  resEl.innerHTML=`<div class="duel-loading"><span class="spin" style="font-size:28px">⟳</span><span>${t1} ve ${t2} karşılaştırılıyor...</span></div>`;

  try{
    const [mkt1,mkt2]=await Promise.all([fetchMarket(t1),fetchMarket(t2)]);
    const selModel=[...selectedModelIds][0];
    const model=allModels.find(m=>m.id===selModel);
    const modelName=model?.name||selModel.split('/').pop();

    const prompt=`Sen deneyimli bir borsa analistisin. Şu anda piyasa koşullarında ${t1} ve ${t2} hisselerini kafa kafaya karşılaştır.

${t1} — ${mkt1.name}: Fiyat ${mkt1.currency} ${mkt1.price}, Değişim: ${mkt1.changePct}%, 52H Yüksek: ${mkt1.h52||'N/A'}
${t2} — ${mkt2.name}: Fiyat ${mkt2.currency} ${mkt2.price}, Değişim: ${mkt2.changePct}%, 52H Yüksek: ${mkt2.h52||'N/A'}

Her iki hisseyi teknik, temel ve makro açıdan değerlendir. Net bir kazanan ilan et.

SADECE JSON döndür:
{
  "winner": "${t1} veya ${t2}",
  "loser": "diğeri",
  "winnerRec": "AL|TUT|SAT",
  "loserRec": "AL|TUT|SAT",
  "winnerConf": 0-100,
  "loserConf": 0-100,
  "winnerAnalysis": "Türkçe 3 cümle güçlü yönler ve neden kazandığı",
  "loserAnalysis": "Türkçe 2 cümle zayıf yönler",
  "verdict": "Türkçe net karar cümlesi — şu anki koşullarda hangisi daha mantıklı ve neden",
  "winnerScore": 0-100,
  "loserScore": 0-100
}`;

    const resp=await callOpenRouter(prompt,key,selModel);
    const m=resp.text.match(/\{[\s\S]*\}/);
    if(!m) throw new Error('JSON parse hatası');
    const d=JSON.parse(m[0]);

    const winColor=d.winnerRec==='AL'?'var(--green)':d.winnerRec==='SAT'?'var(--red)':'var(--amber)';
    const losColor=d.loserRec==='AL'?'var(--green)':d.loserRec==='SAT'?'var(--red)':'var(--amber)';

    const w=d.winner===t1?{ticker:t1,mkt:mkt1,rec:d.winnerRec,conf:d.winnerConf,text:d.winnerAnalysis,score:d.winnerScore}:{ticker:t2,mkt:mkt2,rec:d.winnerRec,conf:d.winnerConf,text:d.winnerAnalysis,score:d.winnerScore};
    const l=d.loser===t1?{ticker:t1,mkt:mkt1,rec:d.loserRec,conf:d.loserConf,text:d.loserAnalysis,score:d.loserScore}:{ticker:t2,mkt:mkt2,rec:d.loserRec,conf:d.loserConf,text:d.loserAnalysis,score:d.loserScore};

    resEl.innerHTML=`
      <div style="background:var(--green-dim);border:1px solid var(--green-border);border-radius:14px;padding:16px 20px;margin-bottom:14px;font-size:13px;font-weight:700;color:var(--green)">
        🏆 Kazanan: <strong>${w.ticker}</strong> — ${d.verdict}
      </div>
      <div class="duel-result-grid">
        <div class="duel-col winner">
          <div style="font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--green);margin-bottom:6px">🏆 KAZANAN</div>
          <div class="duel-col-ticker">${w.ticker}</div>
          <div style="font-size:12px;color:var(--muted2);margin-bottom:10px">${w.mkt.name}</div>
          <div class="duel-col-rec" style="color:${winColor}">${w.rec} · %${w.conf} Güven</div>
          <div style="font-size:11px;color:var(--muted2);margin-bottom:8px">${w.mkt.currency} ${w.mkt.price} (${w.mkt.changePct>=0?'+':''}${w.mkt.changePct}%)</div>
          <div class="duel-col-text">${w.text}</div>
          <div style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:900;color:var(--green)">${w.score}/100</div>
        </div>
        <div class="duel-middle">
          <div class="duel-crown">🏆</div>
          <div style="font-size:24px;color:var(--muted)">VS</div>
          <div class="duel-verdict">AI SKORU</div>
        </div>
        <div class="duel-col">
          <div style="font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--muted2);margin-bottom:6px">📉 KAYBEDEN</div>
          <div class="duel-col-ticker">${l.ticker}</div>
          <div style="font-size:12px;color:var(--muted2);margin-bottom:10px">${l.mkt.name}</div>
          <div class="duel-col-rec" style="color:${losColor}">${l.rec} · %${l.conf} Güven</div>
          <div style="font-size:11px;color:var(--muted2);margin-bottom:8px">${l.mkt.currency} ${l.mkt.price} (${l.mkt.changePct>=0?'+':''}${l.mkt.changePct}%)</div>
          <div class="duel-col-text">${l.text}</div>
          <div style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:900;color:var(--muted2)">${l.score}/100</div>
        </div>
      </div>
      <div style="margin-top:12px;font-size:10px;color:var(--muted);text-align:center">Model: ${modelName} · ${new Date().toLocaleString('tr-TR')}</div>`;
  }catch(e){
    resEl.innerHTML=`<div style="color:var(--red);font-size:13px;padding:16px;text-align:center">❌ Düello başarısız: ${e.message}</div>`;
  }finally{
    btn.disabled=false; btn.textContent='⚡ Düello Başlat';
  }
}

/* v7.3 — renderResults + mobil uyum */

/* ══════════════════════════════════════
   v7.3 — İNDİKATÖR CONFIG SİSTEMİ
══════════════════════════════════════ */
