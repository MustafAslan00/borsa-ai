        continue;
      }
      console.warn(`[BorsaAI][KAP] İstek istisnası ${nm}: ${msg}`);
      return kapItems;
    }
  }
  return kapItems;
}

async function scanNews(ticker, companyName){
  const isBIST = ticker.endsWith('.IS') || ticker.endsWith('.E');
  const newsItems = [];

  // KAP bildirimleri (sadece BIST hisseleri için)
  if(isBIST){
    const kapNews = await fetchKAPNews(ticker);
    newsItems.push(...kapNews);
  }

  const bistYahooWin = isBIST ? getBISTYahooNewsSessionWindow() : null;

  // Yahoo Finance haberleri
  try{
    const yUrl = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(ticker)}&newsCount=5&quotesCount=0`;
    const ctrl = new AbortController();
    const t = setTimeout(()=>ctrl.abort(), 6000);
    const r = await fetch(`${CF_WORKER}/?url=${encodeURIComponent(yUrl)}`, { signal: ctrl.signal });
    clearTimeout(t);
    if(r.ok){
      const text = await r.text();
      if(text && !text.trim().startsWith('<')){
        const d = JSON.parse(text);
        (d.news||[]).slice(0,5).forEach(n=>{
          const pubSec = n.providerPublishTime;
          if(isBIST){
            if(!pubSec) return;
            const pubMs = pubSec * 1000;
            if(pubMs < bistYahooWin.startMs || pubMs > bistYahooWin.endMs) return;
          } else {
            const agoSec = pubSec ? (Date.now()/1000 - pubSec) : 9999;
            if(agoSec > 7200) return;
          }
          const ago = pubSec ? (Date.now()/1000 - pubSec) : 9999;
          const isNeg = /(ceza|zarar|düşüş|satış|uyarı|risk|dava|kayıp|kriz|fine|penalty|loss|decline)/i.test(n.title);
          const isPos = /(kar|büyüme|artış|rekor|temettü|ihracat|anlaşma|profit|growth|dividend|deal|surge)/i.test(n.title);
          newsItems.push({
            title: n.title, publisher: n.publisher||'Yahoo Finance',
            ago: Math.round(ago/60),
            type: isNeg?'danger':isPos?'positive':'neutral',
            icon: isNeg?'⚠️':isPos?'📈':'📰',
          });
        });
      }
    }
  }catch{ /* haber opsiyonel */ }

  return newsItems;
}

function renderNewsPanel(ticker, newsItems, scanning, yahooSession){
  const wrap=document.getElementById('newsPanelWrap');
  if(!wrap) return;

  if(scanning){
    wrap.innerHTML=`
      <div class="news-panel news-panel-yf">
        <div class="news-header">
          <span class="news-header-icon">📡</span>
          <div style="flex:1;min-width:0">
            <div class="news-brand-row"><span class="news-brand">Yahoo Finance Haberleri</span></div>
            <div class="news-subline">Gündem taraması</div>
          </div>
          <span class="news-status scanning">⟳ Taranıyor...</span>
        </div>
        <div class="news-scanning">
          <span class="news-scan-spin">⟳</span>
          ${ticker} için İstanbul seans penceresi (10:00–18:00) içinde Yahoo Finance haberleri taranıyor...
        </div>
      </div>`;
    return;
  }

  const hasAlert=newsItems.some(n=>n.type==='danger');
  const hasPositive=newsItems.some(n=>n.type==='positive')&&!hasAlert;
  const statusClass=hasAlert?'alert':hasPositive?'clear':'clear';
  const statusText=hasAlert?'⚠️ Dikkat!':newsItems.length>0?'✓ Kontrol Edildi':'✓ Temiz';

  const nCount = newsItems.length;
  let sessionTitleHtml;
  if(yahooSession && yahooSession.headlinePrefix){
    const sub = yahooSession.headlinePrefix==='Bugün seans boyunca'
      ? `${yahooSession.headlinePrefix} — <strong>${nCount} haber</strong>`
      : `${yahooSession.headlinePrefix} (${yahooSession.sessionDateLabel}) — <strong>${nCount} haber</strong>`;
    sessionTitleHtml = `${sub} <span class="mono" style="opacity:.75;font-size:11px;font-weight:600">· ${ticker}</span>`;
  } else {
    sessionTitleHtml = `Özet — ${ticker}`;
  }

  wrap.innerHTML=`
    <div class="news-panel news-panel-yf">
      <div class="news-header">
        <span class="news-header-icon">📰</span>
        <div style="flex:1;min-width:0">
          <div class="news-brand-row"><span class="news-brand">Yahoo Finance Haberleri</span></div>
          <div class="news-subline">${sessionTitleHtml}</div>
        </div>
        <span class="news-status ${statusClass}">${statusText}</span>
      </div>
      <div class="news-items">
        ${newsItems.length===0
          ? `<div class="news-empty">✅ Bu seans penceresinde (İstanbul 10:00–18:00) önemli haber bulunamadı.</div>`
          : newsItems.map(n=>`
              <div class="news-item ${n.type}">
                <span class="news-item-icon">${n.icon}</span>
                <div class="news-item-body">
                  <div class="news-item-title">${n.title}</div>
                  <div class="news-item-meta">${n.publisher} · ${n.ago} dakika önce</div>
                </div>
              </div>
            `).join('')
        }
      </div>
    </div>`;
}

/* ══════════════════════════════════════
   TOKEN & COST LOG
══════════════════════════════════════ */
let tokenLog=[]; // {ticker,modelId,modelName,promptTokens,completionTokens,cost,date}
let sessionCost=0;
let budgetLimit=1.0; // default $1




/* ══════════════════════════════════════
   v7.3 — ALARM LOG + ÖNCELİK
══════════════════════════════════════ */
