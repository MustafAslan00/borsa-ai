══════════════════════════════════════ */
function buildProviderFilters(){
  const providerCounts={};
  allModels.forEach(m=>{
    const pk=getProviderKey(m.id);
    providerCounts[pk]=(providerCounts[pk]||0)+1;
  });
  const top = Object.entries(providerCounts).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const row = document.getElementById('providerFilterRow');
  row.innerHTML='<span class="fchip provider active" data-prov="all" onclick="setProviderFilter(this,\'all\')">Tüm Sağlayıcılar</span>';
  top.forEach(([pk,cnt])=>{
    const meta=PROVIDER_META[pk]||{icon:'🤖',label:pk};
    const chip=document.createElement('span');
    chip.className='fchip provider';
    chip.dataset.prov=pk;
    chip.onclick=function(){ setProviderFilter(this,pk); };
    chip.textContent=`${meta.icon} ${meta.label} (${cnt})`;
    row.appendChild(chip);
  });
}

function setProviderFilter(el,prov){
  document.querySelectorAll('#providerFilterRow .fchip').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  currentProvider=prov;
  renderModelList();
}

/* ══════════════════════════════════════
   FILTER & RENDER MODEL LIST
══════════════════════════════════════ */
let currentCategoryFilter='all';
let currentSortFilter=null;

function setFilter(el,f){
  if(f==='sort-price'){
    document.querySelectorAll('#filterChips .fchip[data-filter="sort-price"]').forEach(c=>c.classList.toggle('active'));
    currentSortFilter = currentSortFilter==='sort-price'?null:'sort-price';
    renderModelList();
    return;
  }
  document.querySelectorAll('#filterChips .fchip:not([data-filter="sort-price"])').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  currentCategoryFilter=f;
  renderModelList();
}

function filterModels(){
  renderModelList();
}

function getFilteredModels(){
  const search=(document.getElementById('msSearch')?.value||'').toLowerCase().trim();
  let list=allModels;

  if(currentProvider!=='all'){
    list=list.filter(m=>getProviderKey(m.id)===currentProvider);
  }

  if(currentCategoryFilter!=='all'){
    list=list.filter(m=>{
      const tags=getModelTags(m);
      return tags[currentCategoryFilter]===true;
    });
  }

  if(search){
    list=list.filter(m=>{
      const str=(m.id+' '+(m.name||'')).toLowerCase();
      return str.includes(search);
    });
  }

  if(currentSortFilter==='sort-price'){
    list=[...list].sort((a,b)=>{
      const ap=parseFloat(a.pricing?.prompt||'999');
      const bp=parseFloat(b.pricing?.prompt||'999');
      return ap-bp;
    });
  }

  return list;
}

function renderModelList(){
  const list=getFilteredModels();
  const msList=document.getElementById('msList');
  document.getElementById('msFooterCount').innerHTML=`<span class="ms-count">${list.length}</span> model listeleniyor · <span class="ms-count">${selectedModelIds.size}</span> seçili`;

  if(list.length===0){
    msList.innerHTML='<div class="ms-empty">Filtreye uyan model bulunamadı 🔍</div>';
    return;
  }

  const groups={};
  list.forEach(m=>{
    const pk=getProviderKey(m.id);
    if(!groups[pk]) groups[pk]=[];
    groups[pk].push(m);
  });

  let html='';
  Object.entries(groups).forEach(([pk,models])=>{
    const meta=PROVIDER_META[pk]||{icon:'🤖',label:pk};
    html+=`<div class="ms-group-header">${meta.icon} ${meta.label} <span style="color:var(--muted);font-weight:400">(${models.length})</span></div>`;
    models.forEach(m=>{
      html+=renderModelSlot(m);
    });
  });

  msList.innerHTML=html;
  updateActiveModelBar();
  updateStats();
}

function renderModelSlot(model){
  const sel=selectedModelIds.has(model.id);
  const tags=getModelTags(model);
  const meta=getProviderMeta(model.id);
  const ipr=model.pricing?.prompt;
  const opr=model.pricing?.completion;
  const tagHtml=[
    tags.free    ?'<span class="mtag mtag-free">Ücretsiz</span>'  :'',
    tags.finance ?'<span class="mtag mtag-finance">📊 Finans</span>':'',
    tags.thinking?'<span class="mtag mtag-think">🧠 Thinking</span>':'',
    tags.science ?'<span class="mtag mtag-science">🔬 Science</span>':'',
    tags.legal   ?'<span class="mtag mtag-legal">⚖️ Legal</span>'   :'',
  ].filter(Boolean).join('');

  return `
    <div class="ms-slot ${sel?'selected':''}" id="slot-${CSS.escape(model.id)}" onclick="toggleModelSel('${model.id.replace(/'/g,"\\'")}')">
      <div class="ms-chk">${sel?'✓':''}</div>
      <span class="ms-icon">${meta.icon}</span>
      <div class="ms-info">
        <div class="ms-name">${model.name||model.id}</div>
        <div class="ms-model-id">${model.id}</div>
        <div class="ms-tags">${tagHtml}</div>
      </div>
      <div class="ms-price">
        <div>IN: ${fmtPrice(ipr)}</div>
        <div>OUT: ${fmtPrice(opr)}</div>
        <div style="font-size:8px;color:var(--muted)">per 1M tok</div>
      </div>
    </div>
  `;
}

function toggleModelSel(id){
  if(selectedModelIds.has(id)){
    selectedModelIds.delete(id);
  } else {
    if(selectedModelIds.size>=8){ toast('En fazla 8 model seçilebilir!','fail'); return; }
    selectedModelIds.add(id);
  }
  localStorage.setItem('bai_selected_models',JSON.stringify([...selectedModelIds]));
  const slot=document.getElementById('slot-'+CSS.escape(id));
  if(slot){
    const sel=selectedModelIds.has(id);
    slot.classList.toggle('selected',sel);
    const chk=slot.querySelector('.ms-chk');
    if(chk) chk.textContent=sel?'✓':'';
  }
  updateActiveModelBar();
  updateStats();
}

function updateActiveModelBar(){
  const el=document.getElementById('ambModels');
  if(selectedModelIds.size===0){
    el.innerHTML='<span style="font-size:12px;color:var(--muted)">Model seçilmedi — listeden model seçin</span>';
  } else {
    let html='';
    selectedModelIds.forEach(id=>{
      const model=allModels.find(m=>m.id===id);
      const meta=getProviderMeta(id);
      const name=model?.name||id.split('/').pop();
      html+=`
        <div class="amb-chip">
          <span class="amb-icon">${meta.icon}</span>
          <div>
            <div class="amb-name">${name}</div>
            <div class="amb-model">${id}</div>
          </div>
        </div>
      `;
    });
    el.innerHTML=html;
  }
  // Update collapse button info
  const info = document.getElementById('msCollapseInfo');
  if(info) info.textContent = selectedModelIds.size > 0 ? `${selectedModelIds.size} model seçili` : 'Model seçilmedi';
}

/* ══════════════════════════════════════
   STATS
══════════════════════════════════════ */
function updateStats(){
  document.getElementById('sc-models').textContent=selectedModelIds.size;
  document.getElementById('sc-fav').textContent=favorites.length;
  const h=getHist();
  document.getElementById('sc-total').textContent=h.length;
  // Cost
  const today=new Date().toDateString();
  const todayLog=tokenLog.filter(l=>new Date(l.date).toDateString()===today);
  const todayCost=todayLog.reduce((s,l)=>s+l.cost,0);
  const todayTokens=todayLog.reduce((s,l)=>s+l.totalTokens,0);
  const costEl=document.getElementById('sc-cost');
  const costSubEl=document.getElementById('sc-cost-sub');
  if(costEl) costEl.textContent='$'+todayCost.toFixed(4);
  if(costSubEl) costSubEl.textContent=fmtNum(todayTokens)+' token';
}

/* ══════════════════════════════════════
   MARKET DATA ENGINE v7.0
   Katman 1: Yahoo Finance v8/chart — OHLCV + fiyat + 52H (1 yıllık seri)
   Katman 2: Yahoo Finance quoteSummary — F/K, PD/DD, piyasa değeri, ROE
   Teknik göstergeler: RSI(14), MA20/50/200, MACD(12,26,9), Bollinger(20), ADX(14)
   Tümü yerelde hesaplanır — dışa bağımlılık yok
══════════════════════════════════════ */

/* ══════════════════════════════════════
   VERİ ÇEKME YARDIMCILARI — v7.4
   CORS proxy zinciri: doğrudan → allorigins → corsproxy.io → thingproxy
══════════════════════════════════════ */
/* ══════════════════════════════════════
   VERİ MOTORU v7.5
   Katman 1: Cloudflare Worker (yahoo-proxy)
   Katman 2: Direkt (VPN / CORS açıksa)
   NOT: quoteSummary kaldırıldı — Yahoo artık
   401 döndürüyor. Sadece chart endpoint çalışıyor.
   Teknik göstergeler tamamen yerelde hesaplanır.
══════════════════════════════════════ */
/** Yahoo + KAP + EVDS istekleri bu worker üzerinden.
 *  Worker’da hedef host kontrolü varsa şunları ekleyin: www.kap.org.tr, kap.org.tr, evds2.tcmb.gov.tr
 *  Örnek (fetch öncesi): const h = new URL(targetUrl).hostname;
 *    const allow = ['query1.finance.yahoo.com','query2.finance.yahoo.com','finance.yahoo.com','www.kap.org.tr','kap.org.tr','evds2.tcmb.gov.tr'];
 *    if(!allow.includes(h)) return new Response('Blocked',{status:403});
 */
const CF_WORKER = 'https://yahoo-proxy.aslan787aslan.workers.dev';
