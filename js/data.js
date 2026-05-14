/* ══════════════════════════════════════
   TICKER AUTOCOMPLETE DATA
══════════════════════════════════════ */
const POPULAR_TICKERS = [
  /* ── BIST 100 (Tamamı) ── */
  {ticker:'THYAO.IS',name:'Türk Hava Yolları',exch:'BIST',sector:'Havacılık'},
  {ticker:'GARAN.IS',name:'Garanti BBVA',exch:'BIST',sector:'Bankacılık'},
  {ticker:'AKBNK.IS',name:'Akbank',exch:'BIST',sector:'Bankacılık'},
  {ticker:'ISCTR.IS',name:'İş Bankası (C)',exch:'BIST',sector:'Bankacılık'},
  {ticker:'YKBNK.IS',name:'Yapı Kredi Bankası',exch:'BIST',sector:'Bankacılık'},
  {ticker:'HALKB.IS',name:'Halkbank',exch:'BIST',sector:'Bankacılık'},
  {ticker:'VAKBN.IS',name:'VakıfBank',exch:'BIST',sector:'Bankacılık'},
  {ticker:'QNBFB.IS',name:'QNB Finansbank',exch:'BIST',sector:'Bankacılık'},
  {ticker:'ALBRK.IS',name:'Albaraka Türk',exch:'BIST',sector:'Bankacılık'},
  {ticker:'KTFIN.IS',name:'Kuveyt Türk',exch:'BIST',sector:'Bankacılık'},
  {ticker:'TUPRS.IS',name:'Tüpraş',exch:'BIST',sector:'Enerji'},
  {ticker:'EREGL.IS',name:'Ereğli Demir Çelik',exch:'BIST',sector:'Metal'},
  {ticker:'SAHOL.IS',name:'Sabancı Holding',exch:'BIST',sector:'Holding'},
  {ticker:'KCHOL.IS',name:'Koç Holding',exch:'BIST',sector:'Holding'},
  {ticker:'SISE.IS',name:'Şişe Cam',exch:'BIST',sector:'Cam'},
  {ticker:'ASELS.IS',name:'Aselsan',exch:'BIST',sector:'Savunma'},
  {ticker:'BIMAS.IS',name:'BİM Mağazalar',exch:'BIST',sector:'Perakende'},
  {ticker:'PGSUS.IS',name:'Pegasus Hava Taşımacılığı',exch:'BIST',sector:'Havacılık'},
  {ticker:'FROTO.IS',name:'Ford Otosan',exch:'BIST',sector:'Otomotiv'},
  {ticker:'TOASO.IS',name:'Tofaş Otomobil',exch:'BIST',sector:'Otomotiv'},
  {ticker:'ARCLK.IS',name:'Arçelik',exch:'BIST',sector:'Dayanıklı Tük.'},
  {ticker:'VESTL.IS',name:'Vestel Elektronik',exch:'BIST',sector:'Elektronik'},
  {ticker:'KOZAL.IS',name:'Koza Altın',exch:'BIST',sector:'Madencilik'},
  {ticker:'KOZAA.IS',name:'Koza Anadolu Metal',exch:'BIST',sector:'Madencilik'},
  {ticker:'ENKAI.IS',name:'Enka İnşaat',exch:'BIST',sector:'İnşaat'},
  {ticker:'TCELL.IS',name:'Turkcell',exch:'BIST',sector:'Telekom'},
  {ticker:'TTKOM.IS',name:'Türk Telekom',exch:'BIST',sector:'Telekom'},
  {ticker:'DOHOL.IS',name:'Doğan Holding',exch:'BIST',sector:'Holding'},
  {ticker:'EKGYO.IS',name:'Emlak Konut GYO',exch:'BIST',sector:'GYO'},
  {ticker:'IKTLL.IS',name:'İş GYO',exch:'BIST',sector:'GYO'},
  {ticker:'AKSEN.IS',name:'Aksa Enerji',exch:'BIST',sector:'Enerji'},
  {ticker:'AKENR.IS',name:'Akenerji',exch:'BIST',sector:'Enerji'},
  {ticker:'ZOREN.IS',name:'Zorlu Enerji',exch:'BIST',sector:'Enerji'},
  {ticker:'ODAS.IS',name:'Odaş Elektrik',exch:'BIST',sector:'Enerji'},
  {ticker:'PETKM.IS',name:'Petkim',exch:'BIST',sector:'Kimya'},
  {ticker:'GUBRF.IS',name:'Gübre Fabrikaları',exch:'BIST',sector:'Kimya'},
  {ticker:'HEKTS.IS',name:'Hektaş',exch:'BIST',sector:'Kimya'},
  {ticker:'LOGO.IS',name:'Logo Yazılım',exch:'BIST',sector:'Teknoloji'},
  {ticker:'INTEM.IS',name:'İntema İnşaat',exch:'BIST',sector:'İnşaat'},
  {ticker:'AGHOL.IS',name:'AG Anadolu Grubu Holding',exch:'BIST',sector:'Holding'},
  {ticker:'SOKM.IS',name:'Şok Marketler',exch:'BIST',sector:'Perakende'},
  {ticker:'MGROS.IS',name:'Migros Ticaret',exch:'BIST',sector:'Perakende'},
  {ticker:'CRFSA.IS',name:'CarrefourSA',exch:'BIST',sector:'Perakende'},
  {ticker:'MAVI.IS',name:'Mavi Giyim',exch:'BIST',sector:'Tekstil'},
  {ticker:'LCAER.IS',name:'LC Waikiki',exch:'BIST',sector:'Tekstil'},
  {ticker:'INDES.IS',name:'İndeks Bilgisayar',exch:'BIST',sector:'Teknoloji'},
  {ticker:'NETAS.IS',name:'Netaş Telekomünikasyon',exch:'BIST',sector:'Teknoloji'},
  {ticker:'KARSN.IS',name:'Karsan Otomotiv',exch:'BIST',sector:'Otomotiv'},
  {ticker:'OTKAR.IS',name:'Otokar',exch:'BIST',sector:'Otomotiv'},
  {ticker:'DOAS.IS',name:'Doğuş Otomotiv',exch:'BIST',sector:'Otomotiv'},
  {ticker:'BMEKS.IS',name:'Bimeks Bilgi İşlem',exch:'BIST',sector:'Teknoloji'},
  {ticker:'ENJSA.IS',name:'Enerjisa Enerji',exch:'BIST',sector:'Enerji'},
  {ticker:'TAVHL.IS',name:'TAV Havalimanları',exch:'BIST',sector:'Havacılık'},
  {ticker:'ULKER.IS',name:'Ülker Bisküvi',exch:'BIST',sector:'Gıda'},
  {ticker:'TATGD.IS',name:'Tat Gıda',exch:'BIST',sector:'Gıda'},
  {ticker:'AEFES.IS',name:'Anadolu Efes',exch:'BIST',sector:'Gıda'},
  {ticker:'CCOLA.IS',name:'Coca-Cola İçecek',exch:'BIST',sector:'Gıda'},
  {ticker:'PRKAB.IS',name:'Türk Prysmian Kablo',exch:'BIST',sector:'Sanayi'},
  {ticker:'SASA.IS',name:'Sasa Polyester',exch:'BIST',sector:'Kimya'},
  {ticker:'BRSAN.IS',name:'Borçelik Çelik Sanayi',exch:'BIST',sector:'Metal'},
  {ticker:'ISDMR.IS',name:'İskenderun Demir Çelik',exch:'BIST',sector:'Metal'},
  {ticker:'KARDEM.IS',name:'Kardemir (D)',exch:'BIST',sector:'Metal'},
  {ticker:'CIMSA.IS',name:'Çimsa Çimento',exch:'BIST',sector:'Çimento'},
  {ticker:'AKCNS.IS',name:'Akçansa Çimento',exch:'BIST',sector:'Çimento'},
  {ticker:'ADANA.IS',name:'Adana Çimento (A)',exch:'BIST',sector:'Çimento'},
  {ticker:'GOLTS.IS',name:'Göltaş Çimento',exch:'BIST',sector:'Çimento'},
  {ticker:'NUHCM.IS',name:'Nuh Çimento',exch:'BIST',sector:'Çimento'},
  {ticker:'KRDMD.IS',name:'Kardemir (D)',exch:'BIST',sector:'Metal'},
  {ticker:'ALKIM.IS',name:'Alkim Kimya',exch:'BIST',sector:'Kimya'},
  {ticker:'BRKSN.IS',name:'Birleşik Oksijen Sanayi',exch:'BIST',sector:'Sanayi'},
  {ticker:'IPEKE.IS',name:'İpek Doğal Enerji',exch:'BIST',sector:'Enerji'},
  {ticker:'TRKCM.IS',name:'Trakya Cam',exch:'BIST',sector:'Cam'},
  {ticker:'ANACM.IS',name:'Anadolu Cam',exch:'BIST',sector:'Cam'},
  {ticker:'EGEEN.IS',name:'Ege Endüstri',exch:'BIST',sector:'Sanayi'},
  {ticker:'ASUZU.IS',name:'Anadolu Isuzu',exch:'BIST',sector:'Otomotiv'},
  {ticker:'TRGYO.IS',name:'Torunlar GYO',exch:'BIST',sector:'GYO'},
  {ticker:'ISGYO.IS',name:'İş GYO',exch:'BIST',sector:'GYO'},
  {ticker:'HLGYO.IS',name:'Halk GYO',exch:'BIST',sector:'GYO'},
  {ticker:'RGYAS.IS',name:'Reysaş GYO',exch:'BIST',sector:'GYO'},
  {ticker:'MERIT.IS',name:'Merit Turizm',exch:'BIST',sector:'Turizm'},
  {ticker:'MPARK.IS',name:'MLP Sağlık',exch:'BIST',sector:'Sağlık'},
  {ticker:'BIOEN.IS',name:'Biotrend Çevre',exch:'BIST',sector:'Sağlık'},
  {ticker:'MEDTR.IS',name:'Meditera Tıbbi Malzeme',exch:'BIST',sector:'Sağlık'},
  {ticker:'BVSAN.IS',name:'Burçelik Vana Sanayi',exch:'BIST',sector:'Sanayi'},
  {ticker:'CELHA.IS',name:'Çelik Halat',exch:'BIST',sector:'Metal'},
  {ticker:'DGGYO.IS',name:'Doğan GYO',exch:'BIST',sector:'GYO'},
  {ticker:'SKBNK.IS',name:'Şekerbank',exch:'BIST',sector:'Bankacılık'},
  {ticker:'TSKB.IS',name:'Türkiye Sınai Kalkınma Bankası',exch:'BIST',sector:'Bankacılık'},
  {ticker:'FINBN.IS',name:'Fibabanka',exch:'BIST',sector:'Bankacılık'},
  {ticker:'BNTAS.IS',name:'Bantas Ambalaj',exch:'BIST',sector:'Sanayi'},
  {ticker:'PENTA.IS',name:'Penta Teknoloji',exch:'BIST',sector:'Teknoloji'},
  {ticker:'KERVT.IS',name:'Kerevitaş Gıda',exch:'BIST',sector:'Gıda'},
  {ticker:'KLRHO.IS',name:'Alarko Holding',exch:'BIST',sector:'Holding'},
  {ticker:'ALCTL.IS',name:'Alcatel Lucent Teletaş',exch:'BIST',sector:'Telekom'},
  {ticker:'TURSG.IS',name:'Türkiye Sigorta',exch:'BIST',sector:'Sigorta'},
  {ticker:'RAYSG.IS',name:'Ray Sigorta',exch:'BIST',sector:'Sigorta'},
  {ticker:'ANHYT.IS',name:'Anadolu Hayat Emeklilik',exch:'BIST',sector:'Sigorta'},
  {ticker:'AGESA.IS',name:'AgeSA Hayat ve Emeklilik',exch:'BIST',sector:'Sigorta'},
  {ticker:'PAPIL.IS',name:'Paperwork',exch:'BIST',sector:'Teknoloji'},
  {ticker:'ETILR.IS',name:'Etiler Gıda',exch:'BIST',sector:'Gıda'},
  {ticker:'RYSAS.IS',name:'Reysaş Taşımacılık',exch:'BIST',sector:'Lojistik'},
  {ticker:'MRSHL.IS',name:'Marshall Boya',exch:'BIST',sector:'Kimya'},
  /* ── Global ── */
  {ticker:'AAPL',name:'Apple Inc.',exch:'NASDAQ',sector:'Teknoloji'},
  {ticker:'MSFT',name:'Microsoft Corporation',exch:'NASDAQ',sector:'Teknoloji'},
  {ticker:'GOOGL',name:'Alphabet Inc.',exch:'NASDAQ',sector:'Teknoloji'},
  {ticker:'AMZN',name:'Amazon.com Inc.',exch:'NASDAQ',sector:'E-ticaret'},
  {ticker:'NVDA',name:'NVIDIA Corporation',exch:'NASDAQ',sector:'Yarı İletken'},
  {ticker:'TSLA',name:'Tesla Inc.',exch:'NASDAQ',sector:'EV'},
  {ticker:'META',name:'Meta Platforms Inc.',exch:'NASDAQ',sector:'Sosyal Medya'},
  {ticker:'BTC-USD',name:'Bitcoin',exch:'CRYPTO',sector:'Kripto'},
  {ticker:'SPY',name:'S&P 500 ETF',exch:'NYSE',sector:'ETF'},
];

/* ══════════════════════════════════════
   PROVIDER META
══════════════════════════════════════ */
const PROVIDER_META = {
  'anthropic':   { icon:'🧠', label:'Anthropic',  finance:true,  thinking:false, science:true,  legal:true  },
  'openai':      { icon:'🤖', label:'OpenAI',     finance:true,  thinking:true,  science:true,  legal:true  },
  'google':      { icon:'💎', label:'Google',     finance:true,  thinking:true,  science:true,  legal:false },
  'meta-llama':  { icon:'🦙', label:'Meta Llama', finance:false, thinking:false, science:true,  legal:false },
  'mistralai':   { icon:'⚡', label:'Mistral',    finance:false, thinking:false, science:true,  legal:false },
  'deepseek':    { icon:'🐋', label:'DeepSeek',   finance:true,  thinking:true,  science:true,  legal:false },
  'x-ai':        { icon:'🚀', label:'xAI Grok',   finance:true,  thinking:true,  science:false, legal:false },
  'moonshot':    { icon:'✨', label:'Moonshot',   finance:true,  thinking:true,  science:false, legal:false },
  'qwen':        { icon:'🌸', label:'Qwen',       finance:false, thinking:true,  science:true,  legal:false },
  'cohere':      { icon:'🔷', label:'Cohere',     finance:true,  thinking:false, science:false, legal:false },
  'nvidia':      { icon:'🟢', label:'NVIDIA',     finance:false, thinking:false, science:true,  legal:false },
  'microsoft':   { icon:'🪟', label:'Microsoft',  finance:true,  thinking:false, science:true,  legal:true  },
  'amazon':      { icon:'📦', label:'Amazon',     finance:false, thinking:false, science:true,  legal:false },
  'perplexity':  { icon:'🔍', label:'Perplexity', finance:true,  thinking:false, science:false, legal:false },
  'nousresearch':{ icon:'🏛️', label:'Nous',       finance:false, thinking:false, science:false, legal:true  },
};

const FINANCE_KEYWORDS  = ['finance','financial','trading','market','economy','analyst','gpt-4','claude','gemini-pro','grok','sonnet','opus','command','mistral-large','qwen-72','deepseek'];
const THINKING_KEYWORDS = ['thinking','think','reasoning','o1','o3','r1','reflect','preview-thinking','extended'];
const SCIENCE_KEYWORDS  = ['science','research','math','code','coder','llama-3','wizard','mixtral','nvidia'];
const LEGAL_KEYWORDS    = ['legal','law','claude','gpt-4','command'];

function getProviderKey(modelId){
  const parts = modelId.split('/');
  return parts.length>1 ? parts[0] : 'unknown';
}
function getProviderMeta(modelId){
  const key = getProviderKey(modelId);
  return PROVIDER_META[key] || { icon:'🤖', label: key, finance:false, thinking:false, science:false, legal:false };
}
function getModelTags(model){
  const id  = (model.id||'').toLowerCase();
  const nm  = (model.name||'').toLowerCase();
  const str = id+' '+nm;
  const isFree   = id.endsWith(':free') || (model.pricing?.prompt === '0' && model.pricing?.completion === '0');
  const isThink  = THINKING_KEYWORDS.some(k=>str.includes(k));
  const isFinance = FINANCE_KEYWORDS.some(k=>str.includes(k));
  const isScience = SCIENCE_KEYWORDS.some(k=>str.includes(k));
  const isLegal   = LEGAL_KEYWORDS.some(k=>str.includes(k));
  const pmeta = getProviderMeta(model.id);
  return {
    free:    isFree,
    thinking:isThink || pmeta.thinking,
    finance: isFinance || pmeta.finance,
    science: isScience || pmeta.science,
    legal:   isLegal   || pmeta.legal,
  };
}

function fmtPrice(val){
  if(val===undefined||val===null) return '—';
  const n = parseFloat(val);
  if(isNaN(n)||n===0) return '<span class="price-free">FREE</span>';
  const pm = n * 1_000_000;
  if(pm < 0.01) return '<span class="price-free">~FREE</span>';
  return '$'+pm.toFixed(pm<1?3:2);
}

/* ══════════════════════════════════════
   STATE
══════════════════════════════════════ */
let userName = '';
let allModels = [];
let selectedModelIds = new Set();
let currentFilter = 'all';
let currentProvider = 'all';
let toastTmr;
let notifId = 0;
let userMode = 'simple'; // simple | advanced
let favorites = [];
let currentRecord = null;
let acHighlightIdx = -1;
let currentMarket = 'global'; // global | bist
let portfolio = [];
let priceAlerts = [];
let alertCheckTimer = null;
let _currentAbortCtrl = null;
let watchlist = []; // kept for compatibility
let demoMode = false;
let modelSelectorCollapsed = false;
let lightMode = false;

/* ══════════════════════════════════════
   QUICK TICKERS DATA
══════════════════════════════════════ */
const QUICK_TICKERS = {
  global: [
    {t:'AAPL',l:'Apple'},{t:'MSFT',l:'Microsoft'},{t:'NVDA',l:'NVIDIA'},
    {t:'GOOGL',l:'Google'},{t:'TSLA',l:'Tesla'},{t:'META',l:'Meta'},
    {t:'AMZN',l:'Amazon'},{t:'BTC-USD',l:'Bitcoin'},{t:'SPY',l:'S&P500 ETF'},
  ],
  bist: [
    /* Bankacılık */
    {t:'GARAN.IS',l:'Garanti',s:'🏦'},{t:'AKBNK.IS',l:'Akbank',s:'🏦'},{t:'ISCTR.IS',l:'İş Bankası',s:'🏦'},
    {t:'YKBNK.IS',l:'Yapı Kredi',s:'🏦'},{t:'HALKB.IS',l:'Halkbank',s:'🏦'},{t:'VAKBN.IS',l:'VakıfBank',s:'🏦'},
    /* Havacılık */
    {t:'THYAO.IS',l:'THY',s:'✈️'},{t:'PGSUS.IS',l:'Pegasus',s:'✈️'},{t:'TAVHL.IS',l:'TAV',s:'✈️'},
    /* Holding */
    {t:'KCHOL.IS',l:'Koç Holding',s:'🏛️'},{t:'SAHOL.IS',l:'Sabancı',s:'🏛️'},{t:'DOHOL.IS',l:'Doğan',s:'🏛️'},
    /* Sanayi & Metal */
    {t:'EREGL.IS',l:'Ereğli',s:'⚙️'},{t:'TUPRS.IS',l:'Tüpraş',s:'⚙️'},{t:'PETKM.IS',l:'Petkim',s:'⚙️'},
    /* Savunma & Teknoloji */
    {t:'ASELS.IS',l:'Aselsan',s:'🛡️'},{t:'LOGO.IS',l:'Logo',s:'💻'},{t:'PENTA.IS',l:'Penta',s:'💻'},
    /* Perakende & Gıda */
    {t:'BIMAS.IS',l:'BİM',s:'🛒'},{t:'SOKM.IS',l:'Şok',s:'🛒'},{t:'MGROS.IS',l:'Migros',s:'🛒'},
    /* Enerji */
    {t:'AKSEN.IS',l:'Aksa Enerji',s:'⚡'},{t:'ENJSA.IS',l:'Enerjisa',s:'⚡'},{t:'ZOREN.IS',l:'Zorlu',s:'⚡'},
    /* Cam */
    {t:'SISE.IS',l:'Şişe Cam',s:'🔵'},{t:'TRKCM.IS',l:'Trakya Cam',s:'🔵'},
    /* Otomotiv */
    {t:'FROTO.IS',l:'Ford Otosan',s:'🚗'},{t:'TOASO.IS',l:'Tofaş',s:'🚗'},
  ],
};

/* ══════════════════════════════════════
   CHANGELOG DATA
══════════════════════════════════════ */
const CHANGELOG = [
  {
    ver: 'v7.7',
    date: '13 Mayıs 2026',
    current: true,
    summary: 'Plan 1 — KAP & haber: seans haberleri (1A), KAP worker logları (1B), 5 kategori (1C), ayrı Yahoo/KAP panelleri + filtreler + kap.org.tr linkleri (1D)',
    tags: ['feat','fix'],
    sections: {
      features: [
        { text: '<strong>1A — BIST haber zamanı:</strong> Yahoo Finance haberleri artık “son 2 saat” değil; İstanbul seans penceresi (iş günü 10:00–18:00, hafta sonu / seans dışı son iş günü). Panel başlığında “Bugün seans boyunca — X haber” veya “Son seans (tarih) — X haber” özeti.' },
        { text: '<strong>1B — KAP isteği şeffaflığı:</strong> <code>[BorsaAI][KAP]</code> konsol logları (HTTP durumu, HTML/JSON, parse, yeniden deneme). Analiz akışında <code>fetchKAPNews</code> BIST taramasına bağlandı. Worker tarafı kullanıcıda ayrıca iyileştirilir.' },
        { text: '<strong>1C — KAP kategori motoru:</strong> Beş seviye — KRİTİK (kırmızı), CEZA/YAPTIRIM (turuncu), ÖNEMLİ (sarı), HİSSE HAREKETİ (mor), BİLGİ (mavi); başlık + bildirim türü metnine göre otomatik.' },
        { text: '<strong>1D — Paneller ayrıldı:</strong> Haber kartı “Yahoo Finance Haberleri” markalı ayrı görünüm; KAP kartı koyu degrade + sol renk şeridi + ceza satırlarında kırmızı–turuncu gradient. KAP’da filtre çipleri: Tümü / Kritik / Ceza / Önemli (Önemli filtresi sarı “Önemli” + mor “Hisse hareketi” kayıtlarını gösterir). Her satırda kap.org.tr linki (mümkünse doğrudan bildirim URL’si).' },
      ],
      fixes: [],
      improvements: [
        { text: '<strong>Geçmiş analiz:</strong> Kayıtlı <code>yahooSession</code> ile haber başlığı özeti geri yüklenir.' },
      ],
    },
  },
  {
    ver: 'v7.6',
    date: '12 Mayıs 2026',
    current: false,
    summary: 'Açık/Koyu mod · Gerçek basit mod · KAP paneli · Favoriler yenilendi (direkt ekle) · Model seçici katlanabilir · AI hedef fiyatı · AI Track Record',
    tags: ['feat','fix','perf'],
    sections: {
      features: [
        { text: '<strong>Açık/Koyu Mod:</strong> Sağ üstteki 🌙/☀️ butonuyla istediğin zaman geç. Tercih kaydedilir.' },
        { text: '<strong>Favorilere Direkt Ekleme:</strong> İzleme listesi kaldırıldı. Favoriler sayfasında analiz yapmadan sembol yazıp ekleyebilirsin. Not da eklenebilir.' },
        { text: '<strong>KAP Bildirim Paneli:</strong> BIST hisselerinde KAP/SPK sinyalleri 🔴 Kritik / 🟡 Önemli / 🔵 Bilgi renkleriyle ayrı panelde gösteriliyor.' },
        { text: '<strong>Gerçek Basit Mod:</strong> Teknik panel, extra özellikler ve karmaşık metrikler gizlendi. Sadece karar + gerekçe + neden al/risk + hedef fiyat.' },
        { text: '<strong>Model Seçici Katlanabilir:</strong> "Model Seçimi" başlığına tıklayarak panel açılıp kapanır. Kaç model seçildiği başlıkta gösterilir.' },
        { text: '<strong>AI Hedef Fiyatı Ön Plana Çıkarıldı:</strong> Ortalama hedef fiyat Quick Summary\'de büyük badge olarak, model kartlarında da belirgin şekilde gösteriliyor.' },
        { text: '<strong>BIST Haber Filtresi:</strong> BIST modunda sadece o hisseye ilgili haberler gösteriliyor, alakasız global haberler eleniyor.' },
        { text: '<strong>AI Track Record:</strong> Backtest sekmesinde modellerin geçmiş tahmin isabet oranı (en az 2 analiz gerekli).' },
      ],
      fixes: [
        { text: '<strong>Ad giriş ekranı:</strong> Enter tuşu ve buton tıklaması birden fazla event tetiklemiyordu — düzeltildi.' },
        { text: '<strong>İzleme Listesi kaldırıldı:</strong> Favoriler ile çakışan bu sayfa tamamen silindi, tek "Favoriler" listesi kaldı.' },
      ],
      improvements: [
        { text: '<strong>İndikatör Config Açıklaması:</strong> Ayarlar sayfasında her parametrenin ne işe yaradığı artık açıkça yazıyor.' },
        { text: '<strong>Favori kartları:</strong> Not alanı eklendi, analiz et butonu her kartta görünür oldu.' },
      ],
    },
  },
  {
    ver: 'v7.5',
    date: '9 Mayıs 2026',
    current: false,
    summary: 'Veri motoru yeniden yazıldı — quoteSummary kaldırıldı, sadece chart endpoint, Worker + Direct 2 katman, tüm çöp proxy\'ler temizlendi',
    tags: ['fix','perf'],
    sections: {
      features: [],
      fixes: [
        { text: '<strong>quoteSummary tamamen kaldırıldı:</strong> Yahoo Finance bu endpoint\'e artık 401 döndürüyor. Kaldırıldı, fundamentals = null olarak bırakıldı.' },
        { text: '<strong>allorigins / corsproxy / thingproxy temizlendi:</strong> Tüm güvenilmez proxy\'ler silindi. Sadece Cloudflare Worker + Direkt bağlantı kaldı.' },
        { text: '<strong>Temiz 2 katman:</strong> CF Worker (birincil) → Direkt (VPN/CORS açıksa). Basit, güvenilir, hızlı.' },
        { text: '<strong>Boş yanıt / HTML tespiti:</strong> Yahoo bazen HTML döndürür. Şimdi bu durum yakalanıp sonraki katmana geçiliyor.' },
        { text: '<strong>10 saniyelik timeout:</strong> Her istek için AbortController ile timeout — sonsuz bekleme sorunu yok.' },
      ],
      improvements: [
        { text: '<strong>Kod sadeleştirildi:</strong> ~150 satır gereksiz proxy kodu silindi. fetchMarket, fetchXU100, scanNews hepsi aynı temiz CF_WORKER sabitiyle çalışıyor.' },
        { text: '<strong>Teknik göstergeler korundu:</strong> RSI, MACD, MA, Bollinger vb. hepsi yerelde hesaplandığı için etkilenmedi.' },
      ],
    },
  },
  {
    ver: 'v7.4',
    date: '8 Mayıs 2026',
    current: false,
    summary: 'CORS Proxy Zinciri — 4 katmanlı fallback, Cloudflare Worker entegrasyonu',
    tags: ['fix','perf'],
    sections: {
      features: [
        { text: '<strong>4 Katmanlı CORS Proxy Zinciri:</strong> Yeni <code>_fetchWithFallback()</code> fonksiyonu her Yahoo Finance isteğini sırasıyla deniyor: Doğrudan → allorigins.win → corsproxy.io → thingproxy.freeboard.io.' },
        { text: '<strong>8 Saniye Timeout:</strong> Her proxy denemesi için AbortController ile timeout eklendi — sonsuz bekleme sorunu giderildi.' },
        { text: '<strong>Evrensel Fallback Kapsama:</strong> fetchMarket, fetchXU100 ve scanNews fonksiyonlarının tümü yeni proxy zincirine bağlandı.' },
      ],
      fixes: [
        { text: '<strong>"Fiyat verisi alınamadı" Hatası Giderildi:</strong> Türkiye IP\'siyle Yahoo Finance\'a doğrudan erişim engellendiğinde proxy otomatik devreye giriyor.' },
        { text: '<strong>OHLCV Verisi Artık Geliyor:</strong> Teknik göstergeler (RSI, MACD, MA, Bollinger vb.) hesaplanabilmek için gereken 1 yıllık seri artık hatasız çekiliyor.' },
        { text: '<strong>Temel Finansal Oranlar:</strong> F/K, PD/DD, ROE gibi quoteSummary verileri de proxy üzerinden sorunsuz geliyor.' },
      ],
      improvements: [
        { text: '<strong>Veri Kaynağı Şeffaflığı:</strong> Market bar\'da hangi proxy kullandığı gösteriliyor (yahoo/allorigins, yahoo/corsproxy vb.).' },
        { text: '<strong>AI Analiz Kalitesi:</strong> Gerçek fiyat + tam teknik veri ile modeller çok daha isabetli analiz üretiyor.' },
      ],
    },
  },
  {
    ver: 'v7.3',
    date: '7 Mayis 2026',
    current: false,
    summary: 'Faz 4 tamamlandi -- FOMO Metresi gercek veriye, CoT akil yurutme, model kalite agirligi, genisletilmis teknik gostergeler, transaction cost+slippage',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>FOMO Metresi (Gercek Veri):</strong> Math.random() kaldirildi. RSI + volatilite + hacim orani + haber sayisina dayali gercek FOMO skoru. Panik Satis/Sessiz Alim/Nortr/Yuksek FOMO/Aşiri FOMO seviyeleri.' },
        { text: '<strong>Chain-of-Thought (CoT):</strong> AI promptuna adim adim akil yurutme rehberi eklendi. Teknik -> Temel -> Makro -> Risk/odul -> Karar siralamasi.' },
        { text: '<strong>Few-Shot Ornekler:</strong> Prompta ornek cikti formati eklendi. AIin tutarli ve beklenen formatta yanit vermesi saglandi.' },
        { text: '<strong>Model Kalitesi Agirligi:</strong> Thinking modelleri (+1.5), Finans modelleri (+1.3), Science modelleri (+1.1) agirlikli oylama. Konsensus hesabinda model kalitesi farki dikkate aliniyor.' },
        { text: '<strong>Yeni Teknik Gostergeler:</strong> Mum formasyonu tespiti (Hammer, Engulfing, Doji, Morning Star, Shooting Star), RSI/MACD Divergence, Volume Profile (POC + Value Area), Fibonacci Retracement (%23.6, %38.2, %50, %61.8, %78.6).' },
        { text: '<strong>Backtest Lite Stabilizasyonu:</strong> Transaction cost (%0.2) + slippage (%0.1) eklendi. Sharpe orani, profit factor, net getiri hesabi. Gercekci simulasyon.' },
        { text: '<strong>Demo Modu Genisletildi:</strong> 3 hisseden 10 BIST hissesine cikarildi. THYAO, GARAN, EREGL, AKBNK, ISCTR, ASELS, BIMAS, TUPRS, KCHOL, SAHOL.' },
        { text: '<strong>Guardrails & Tarih Bilinci:</strong> Sistem promptuna 7 Mayis 2026 tarih bilgisi, yatirim tavsiyesi degildir uyarisi, guven skoru kriterleri eklendi.' },
        { text: '<strong>Yasal Uyari Guclendirildi:</strong> Kirmizi borderli, gradient arka planli, cok daha belirgin yasal uyari banneri. Veri dogrulugu, gecikme ve sorumluluk reddi aciklamalari.' },
        { text: '<strong>Stale Data Kontrolu Guclendirildi:</strong> Fiyat tutarsizligi, tekrar eden deger tespiti, veri yasliligi kontrolu, %3+ bos deger uyari esigi eklendi.' },
        { text: '<strong>Izleme Listesi Fiyat Guncelleme:</strong> Anlik fiyat cekme butonu eklendi. Her hisse icin guncel fiyat ve degisim orani gosterimi.' },
        { text: '<strong>Multi-Timeframe Sinyal:</strong> Gunluk trend + Supertrend birlesik degerlendirmesi. Guclu Yukari/Guclu Asagi onayi.' },
      ],
      fixes: [
        { text: '<strong>Ad Giris Hatasi:</strong> Enter tusu ve buton tiklamasi ile giris yapilamama sorunu giderildi. Event handling guclendirildi.' },
        { text: '<strong>FOMO Metresi Fake Data:</strong> Math.random() tabanli sahte FOMO skoru tamamen kaldirildi. Butun FOMO gostergeleri gercek piyasa verisine dayaniyor.' },
        { text: '<strong>Backtest Gercekci Simulasyon:</strong> Komisyon ve slippage maliyetleri dahil edildi. Grosstan net getiriye gecis.' },
      ],
      improvements: [
        { text: '<strong>Prompt Kalitesi:</strong> Tarih bilinci, CoT yapi, few-shot ornekler, guardrails ile prompt muhendisligi derinlestirildi.' },
        { text: '<strong>Konsensus Seffafligi:</strong> Model kalite agirliklarinin hangi modele ne kadar agirlik verildigi aciklamasi eklendi.' },
        { text: '<strong>Demo Kapsami:</strong> 10 hisse, 5 sektor, gercekci demo verileri ile kapsam 3x genisletildi.' },
        { text: '<strong>Veri Kalite Kontrolu:</strong> 5 farkli anomali tespiti ile veri guvenilirligi artirildi.' },
      ],
    },
  },
  {
    ver: 'v7.2',
    date: '7 Mayıs 2026',
    current: false,
    summary: 'Kapsamlı mobil uyum — alt navigasyon, touch-friendly butonlar, iOS zoom düzeltmesi, tablet breakpoint',
    tags: ['feat','perf','fix'],
    sections: {
      features: [
        { text: '<strong>Kapsamlı Mobil Uyum:</strong> Sidebar, telefonda ekranın altına alındı (alt navigasyon çubuğu). Tüm paneller, kartlar ve tablolar mobil ekran genişliğine göre yeniden düzenlendi.' },
        { text: '<strong>Touch-Friendly Butonlar:</strong> Tüm etkileşim alanları minimum 44×44px olacak şekilde büyütüldü. Parmakla basış hataları minimize edildi.' },
        { text: '<strong>iOS Zoom Önleme:</strong> Ticker input ve arama alanlarında font-size 16px olarak ayarlandı — iOS\'ta otomatik zoom artık gerçekleşmez.' },
        { text: '<strong>Yatay Kaydırmalı Paneller:</strong> Extra özellik sekmeleri ve teknik panel yatay olarak kaydırılabilir, taşma olmaz.' },
        { text: '<strong>Tablet Desteği:</strong> 900px altı ekranlar için ara breakpoint eklendi, sonuç kartları tek sütuna geçiyor.' },
      ],
      fixes: [
        { text: '<strong>renderResults sonsuz döngü düzeltildi:</strong> v7.1\'de _originalRenderResults hoisting hatası giderildi. Analiz sonuçları ve trafik ışığı artık doğru gösteriliyor.' },
        { text: '<strong>Küçük ekranda taşan bileşenler:</strong> action-bar, market-bar, duel-grid, backtest kontrolleri mobil için yeniden düzenlendi.' },
      ],
      improvements: [
        { text: '<strong>400px altı ekran desteği:</strong> Stats kartları ve action butonları çok küçük ekranlarda tam genişliğe geçiyor.' },
        { text: '<strong>Kaydırma momentumu:</strong> Mobilde yatay kaydırmalı alanlara -webkit-overflow-scrolling:touch eklendi.' },
      ],
    },
  },
  {
    ver: 'v7.1',
    date: '7 Mayıs 2026',
    current: false,
    summary: 'Faz 3 tamamlandı — PDF/JSON export, Komut Paleti (Ctrl+K), Portföy Risk Paneli, İndikatör Config, Compact Mod, Stale Data uyarıları',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>PDF Rapor Export (📄):</strong> Analiz sonuçlarını profesyonel A4 PDF formatında indir. Konsensüs, temel veriler, teknik göstergeler ve tüm model analizleri düzenli layout ile sunuluyor.' },
        { text: '<strong>JSON Export ({ }):</strong> Ham analiz verisini JSON dosyası olarak dışa aktar. OHLCV serisi hariç tüm alan ve sonuçlar dahil edilir.' },
        { text: '<strong>Komut Paleti (Ctrl+K):</strong> Tüm sayfalara, komutlara ve hisse analizine klavye kısayoluyla eriş. Fuzzy arama, ok tuşu navigasyonu, Enter ile çalıştırma desteklenir.' },
        { text: '<strong>Portföy Risk Paneli:</strong> Portföy bölümünde sektör yoğunlaşma çubuğu, ağırlıklı beta tahmini, toplam P/L ve drawdown görünümü eklendi. 50%+ tek sektör yoğunlaşmasında otomatik uyarı.' },
        { text: '<strong>İndikatör Config Paneli:</strong> RSI, MACD (hızlı/yavaş/sinyal), Bollinger (periyot/stddev), ATR ve Supertrend çarpanı ayarlanabilir. Ayarlar localStorage\'a kaydedilir.' },
        { text: '<strong>Compact / Comfortable Mod:</strong> Sağ üstteki density toggle ile kart yoğunluğunu değiştir. Compact modda daha fazla kart aynı anda görünür.' },
        { text: '<strong>Portföy CSV Export:</strong> Portföy verilerini Excel uyumlu CSV dosyası olarak tek tıkla indir. UTF-8 BOM ile Türkçe karakter desteği.' },
        { text: '<strong>Stale Data & Anomali Uyarısı:</strong> Fiyat verisi sıfır, OHLCV serisinde >5% boş değer veya fiyat/MA200 arası >80% sapma (split tespiti) durumunda sarı uyarı banner otomatik gösteriliyor.' },
        { text: '<strong>Yenilikler Popup (v7.1):</strong> İlk açılışta yeni özellikler listesi tam ekran overlay olarak gösteriliyor. "Sonra Hatırlat" seçeneği mevcuttur.' },
        { text: '<strong>Klavye Kısayolları:</strong> Ctrl+K komut paleti, Ctrl+Enter anlık analiz, ESC modal kapat, Ctrl+/ kısayol ipucu toast.' },
        { text: '<strong>jsPDF entegrasyonu:</strong> PDF oluşturma tamamen tarayıcı tarafında, backend gerektirmez. cdnjs.cloudflare.com üzerinden yükleniyor.' },
        { text: '<strong>Kaspersky script temizlendi:</strong> Sayfaya gömülü Kaspersky Labs scripti kaldırıldı.' },
      ],
      fixes: [
        { text: '<strong>renderResults hook:</strong> Anomali kontrolü ve portföy risk güncellemesi analiz sonrası otomatik tetikleniyor.' },
        { text: '<strong>Config değerleri init sırasında yükleniyor:</strong> Sayfa yenilemede kaydedilmiş parametreler otomatik restore ediliyor.' },
      ],
      improvements: [
        { text: '<strong>Sidebar komut paleti butonu:</strong> Sol alt köşeye ⌘ ikonu eklendi, hover tooltip gösteriyor.' },
        { text: '<strong>Action bar genişletildi:</strong> 📋 Kopyala, 📄 PDF, { } JSON ve ⭐ Favori butonları yan yana.' },
        { text: '<strong>Density toggle:</strong> Topbar\'da sürüm rozetinin yanına eklendi, oturum boyunca hatırlanıyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v7.0',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Faz 2 tamamlandı — Stoch RSI, Williams %R, CCI, MFI, OBV, Supertrend, Pivot Points, Backtest Lite, genişletilmiş sektör benchmark',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>Stochastic RSI (14,14,3,3):</strong> RSI serisi üzerinden K/D çizgileriyle aşırı alım/satım tespiti. Aşırı bölge etiketleri ile panelde gösteriliyor.' },
        { text: '<strong>Williams %R (14):</strong> Tersine çevrilmiş momentum göstergesi. -20 üstü aşırı alım, -80 altı aşırı satım olarak işaretleniyor.' },
        { text: '<strong>CCI (20) — Commodity Channel Index:</strong> Tipik fiyatın ortalamadan sapması. ±100 eşiği ile trend dışı hareketler belirleniyor.' },
        { text: '<strong>MFI (14) — Money Flow Index:</strong> Hacim ağırlıklı RSI. Para girişi/çıkışı akışını ölçer. 70+ aşırı alım, 30- aşırı satım.' },
        { text: '<strong>OBV — On-Balance Volume:</strong> Kümülatif hacim akışı ve 5 günlük trend yönü (Yükselen/Düşen/Yatay) hesaplanıyor.' },
        { text: '<strong>Supertrend (10, 3.0):</strong> ATR tabanlı trend takip göstergesi. Yükseliş/Düşüş teyidi ve destek/direnç seviyesi.' },
        { text: '<strong>Pivot Points (Classic):</strong> Bir önceki gün H/L/C verisiyle P, R1, R2, S1, S2 seviyeleri hesaplanıyor.' },
        { text: '<strong>Sinyal Çakışma Motoru:</strong> 6 göstergenin oy sayısı kıyaslanıyor. %35+ karşıt sinyal varsa "Yüksek/Orta Çakışma" uyarısı ve sinyal skoru %15 cezalandırılıyor.' },
        { text: '<strong>Backtest Lite (📈 sekmesi):</strong> 3 strateji (RSI, MA Çapraz, Kombine) gerçek OHLCV serisi üzerinde simüle edilir. İsabet oranı, ortalama getiri, Sharpe, max drawdown, işlem logu ve eşitlik eğrisi SVG gösterimi.' },
        { text: '<strong>Genişletilmiş Sektör Benchmark:</strong> 9 sektörden 28 sektöre çıkarıldı. GYO, Gıda, Telekom, Cam, Tekstil, Sağlık, Sigorta, Çimento, Madencilik, Turizm ve global sektörler eklendi.' },
      ],
      fixes: [
        { text: '<strong>Backtest OHLCV erişimi:</strong> Geçmiş kayıtlarda OHLCV bulunmadığında düzgün uyarı gösteriliyor.' },
        { text: '<strong>Sinyal skoru güncellendi:</strong> Yeni göstergeler (Stoch RSI, MFI, OBV, Supertrend) skora katkı sağlıyor; çakışma varsa ceza uygulanıyor.' },
      ],
      improvements: [
        { text: '<strong>Prompt zenginleştirme:</strong> Stoch RSI, Williams %R, MFI, OBV, Supertrend ve sinyal çakışması durumu AI\'a iletiliyor.' },
        { text: '<strong>Teknik panel Faz 2 bölümü:</strong> Yeni göstergeler "Faz 2 — Genişletilmiş" başlığıyla ayrı bölümde görünüyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.9',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Faz 1 tamamlandı — veri kalite skoru, role-based ağırlıklı konsensüs ve çok koşullu alarm sistemi eklendi',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>Veri Kalite Skoru:</strong> Fiyat, teknik, temel ve haber kapsamasına göre 0-100 kalite puanı üretimi eklendi.' },
        { text: '<strong>Role-Based Ağırlıklı Konsensüs:</strong> Teknikçi/Temelci/Makrocu rollerin oyları farklı ağırlıklarla birleşerek nihai konsensüs hesaplanıyor.' },
        { text: '<strong>Çok Koşullu Alarm:</strong> Fiyat şartına ek olarak RSI ve hacim rejimi filtreleri ile alarm tetikleme desteği eklendi.' },
      ],
      fixes: [
        { text: '<strong>Alarm Gürültü Azaltma:</strong> Cooldown ve koşul filtresi sayesinde yanlış/erken alarm olasılığı düşürüldü.' },
      ],
      improvements: [
        { text: '<strong>Şeffaflık:</strong> Market barda veri kalite ve role-ağırlıklı konsensüs güveni görünür hale getirildi.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.8',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Model persona ayrımı, sektör benchmark referansı ve temel veri güven skoru eklendi',
    tags: ['feat','feat','fix'],
    sections: {
      features: [
        { text: '<strong>Model Persona Ayrımı:</strong> Çoklu model analizlerinde teknikçi/temelci/makrocu bakış açıları otomatik atanıyor.' },
        { text: '<strong>Sektör Benchmark Katmanı:</strong> Sektör bazlı F/K, PD/DD, ROE referansları prompt ve market barda kıyas için ekleniyor.' },
        { text: '<strong>Temel Veri Güven Skoru:</strong> quoteSummary doluluk oranına göre 0-100 güven puanı ve seviye (Düşük/Orta/Yüksek) hesaplanıyor.' },
      ],
      fixes: [
        { text: '<strong>Model Kartı Rol Etiketi:</strong> Her model sonucunda kullanılan analiz rolü görünür hale getirildi.' },
      ],
      improvements: [
        { text: '<strong>Prompt Kalitesi:</strong> BIST analizlerinde veri yoksa yorum üretmeme disiplini sektör ve güven bağlamıyla güçlendirildi.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.7',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'P1+P2 paketi eklendi — ADX/volatilite rejimi, basit mod hızlı özet, portföy mini takip ve fiyat alarmı',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>ADX(14) Trend Gücü:</strong> Teknik panelde trendin gücünü ölçen ADX eklendi (zayıf/orta/güçlü).' },
        { text: '<strong>Volatilite Rejimi:</strong> ATR/Fiyat oranıyla "Sakin/Normal/Sert" piyasa rejimi etiketi eklendi.' },
        { text: '<strong>Portföy Mini Takip:</strong> Ayarlarda lot ve maliyet bazlı yerel P/L takibi eklendi.' },
        { text: '<strong>Fiyat Alarmı:</strong> Hedef fiyat üstü/altı için browser bildirimi + toast alarm sistemi eklendi.' },
      ],
      fixes: [
        { text: '<strong>Basit Mod Hızlı Özet:</strong> Karar + güven + risk tek satır mini özet formatı iyileştirildi.' },
        { text: '<strong>History Optimizasyonu:</strong> Geçmişe kaydederken ham OHLCV serisi atılarak localStorage şişmesi azaltıldı.' },
      ],
      improvements: [
        { text: '<strong>Teknik Prompt Zenginleştirme:</strong> ADX, volatilite rejimi ve hacim/risk metrikleri AI prompt’una eklendi.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.6',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Yeni teknik katmanlar eklendi — Hacim Rejimi, Risk/Ödül ve 0-100 Sinyal Skoru',
    tags: ['feat','perf','fix'],
    sections: {
      features: [
        { text: '<strong>Hacim Rejimi:</strong> Son 20 gün ortalamasına göre anlık hacim oranı ve "Yüksek/Normal/Düşük" etiketi eklendi.' },
        { text: '<strong>Risk/Ödül Kutusu:</strong> Son 20 gün destek/direnç ve ATR tabanlı stop/target + R:R oranı teknik panelde gösteriliyor.' },
        { text: '<strong>Sinyal Skoru (0-100):</strong> MA, RSI, MACD, hacim ve volatilite birleşik skoruna dayalı tek satır karar metriği eklendi.' },
      ],
      fixes: [
        { text: '<strong>MACD Sinyal Döngüsü:</strong> EMA serisi i=0 başlangıcıyla hesaplanarak ilk veri atlama sapması giderildi.' },
        { text: '<strong>ATR Hesabı:</strong> True Range hesaplaması gün-bazlı indeksleme ile netleştirildi.' },
      ],
      improvements: [
        { text: '<strong>1Y Veri Penceresi:</strong> Teknik hesapların güvenilirliği için OHLCV penceresi 3 aydan 1 yıla çıkarıldı.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.5',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'P0 teknik düzeltmeleri tamamlandı — 1 yıllık OHLCV, ATR/MACD hesap iyileştirmeleri, history optimizasyonu ve mod davranışı netleştirmesi',
    tags: ['fix','perf'],
    sections: {
      features: [
        { text: '<strong>1 Yıllık OHLCV (range=1y):</strong> Teknik göstergeler artık 1 yıllık günlük seriyle hesaplanıyor; MA200 verisi erişilebilir hale geldi.' },
        { text: '<strong>Temel Veri Durum Mesajı:</strong> quoteSummary alanları boş dönerse market barda "Bu hissede mevcut değil" bilgisi gösteriliyor.' },
      ],
      fixes: [
        { text: '<strong>ATR(14) Hesabı Düzenlendi:</strong> True Range hesabı gün indeksleriyle netleştirildi ve null güvenlik kontrolleri eklendi.' },
        { text: '<strong>MACD Sinyal Serisi Başlangıcı:</strong> EMA serisi döngüsü i=0 başlangıcına çekildi, ilk veri atlama sapması giderildi.' },
      ],
      improvements: [
        { text: '<strong>History Boyutu Azaltıldı:</strong> localStorage geçmişine ham OHLCV yazılmıyor, yalnızca gerekli özet veri saklanıyor.' },
        { text: '<strong>Mod UX Düzeltmesi:</strong> Teknik panel sadece gelişmiş modda gösteriliyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.4',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Gerçekçi veri kapsamı düzeltildi — quoteSummary alanları opsiyonel, KAP haberleri "sinyal" olarak etiketlendi, metinler netleştirildi',
    tags: ['fix','perf'],
    sections: {
      features: [
        { text: '<strong>quoteSummary Güvenli Kullanım:</strong> F/K, PD/DD, ROE gibi metrikler yalnızca Yahoo döndürürse kullanılıyor; dönmeyen alanlar "N/A/null" olarak bırakılıyor.' },
        { text: '<strong>Teknik Göstergelerde Değişiklik Yok:</strong> RSI, MACD, MA, Bollinger hesapları tamamen yerelde ve gerçek OHLCV serisiyle çalışmaya devam ediyor.' },
      ],
      fixes: [
        { text: '<strong>KAP İfadesi Netleştirildi:</strong> "KAP bildirimi" yerine Yahoo haberlerinde anahtar kelimeye dayalı "KAP/SPK sinyali" etiketlemesi yapıldığı açık hale getirildi.' },
        { text: '<strong>Haber Tarama Metinleri Düzeltildi:</strong> Tarayıcı tarafında doğrudan KAP API/scraping varmış izlenimi veren ifadeler temizlendi.' },
      ],
      improvements: [
        { text: '<strong>Dokümantasyon Tutarlılığı:</strong> Veri motoru sürüm etiketi ve üst bar/changelog sürüm rozeti v6.4 ile senkronlandı.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.3',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'Gerçek veri motoru — Yahoo Finance quoteSummary (F/K, PD/DD, ROE), 3 aylık OHLCV, yerelde hesaplanan RSI/MACD/MA/Bollinger, Stooq kaldırıldı',
    tags: ['feat','fix','perf'],
    sections: {
      features: [
        { text: '<strong>Yahoo Finance quoteSummary Entegrasyonu:</strong> F/K (P/E), PD/DD (P/B), F/S (P/S), ROE, ROA, Borç/Özsermaye, Cari Oran, Net Kar Marjı, Gelir Büyümesi, Kar Büyümesi, Temettü Verimi, Beta, EPS, Piyasa Değeri gibi metrikler desteklenen sembollerde gerçek veri olarak çekiliyor; eksik alanlar boş bırakılıyor.' },
        { text: '<strong>3 Aylık OHLCV Serisi:</strong> Yahoo Finance\'dan 3 aylık günlük OHLCV verisi çekiliyor. Teknik göstergeler bu gerçek veri serisinden hesaplanıyor — AI hayal etmiyor.' },
        { text: '<strong>RSI(14) — Yerelde Hesaplanıyor:</strong> 14 günlük Wilder RSI hesabı. Aşırı alım (>70) / Aşırı satım (<30) zonu gösterimi. Gerçek kapanış fiyatlarından hesaplanıyor.' },
        { text: '<strong>MACD(12,26,9) — Yerelde Hesaplanıyor:</strong> EMA12, EMA26, MACD hattı, sinyal hattı ve histogram. Yükseliş/düşüş sinyali otomatik tespit.' },
        { text: '<strong>Hareketli Ortalamalar MA20/50/200 — Yerelde:</strong> SMA hesabı. Fiyatın MA üstünde/altında olduğu yüzde sapmayla gösteriliyor.' },
        { text: '<strong>Bollinger Bantları(20,2σ) — Yerelde:</strong> Üst/alt bant ve genişlik yüzdesi. Bant dokunuşu tespit ediliyor.' },
        { text: '<strong>ATR(14), Destek/Direnç — Yerelde:</strong> Günlük volatilite tahmini ve son 20 günün pivot seviyeleri.' },
        { text: '<strong>Teknik Göstergeler Paneli:</strong> Analiz sonrası "📐 Teknik Göstergeler" paneli otomatik açılıyor. Tüm göstergeler renkli (yeşil/kırmızı/sarı) gösterimle sunuluyor.' },
        { text: '<strong>Gelişmiş modda AI Teknik Özeti:</strong> AI artık gerçek RSI, MACD, MA değerlerini yorumluyor. "📐 Teknik Özet" alanı model kartına eklendi.' },
        { text: '<strong>Market Bar\'a Temel Veriler Eklendi:</strong> F/K, PD/DD, ROE, Temettü Verimi, Beta — Yahoo\'dan geliyorsa market bar\'da gösteriliyor. 52H yüksek/düşük düzeltildi.' },
      ],
      fixes: [
        { text: '<strong>Stooq.com tamamen kaldırıldı:</strong> BIST verisi desteklemediği teyit edildi. Tüm kod temizlendi.' },
        { text: '<strong>"AI hayal ediyor" sorunu çözüldü:</strong> Prompt\'a "veri yoksa yorum yapma" kuralı eklendi. Gerçek veri varsa o kullanılıyor, yoksa o alan atlanıyor.' },
        { text: '<strong>52H etiket düzeltmesi:</strong> v6.2\'de yanlışlıkla "Günlük Yüksek/Düşük" yazıyordu, gerçek 52 haftalık veri olduğu için "52H Yüksek/Düşük" olarak düzeltildi.' },
      ],
      improvements: [
        { text: '<strong>Çift kaynak fallback:</strong> query1 → query2 Yahoo Finance zinciri hem chart hem quoteSummary için ayrı ayrı çalışıyor.' },
        { text: '<strong>Trend sinyali algoritması:</strong> MA20/50/200 üstü, MACD histogramı ve RSI 50+ kombinasyonundan 0-5 puan hesaplanıyor. 4+ = YUKARI, 1- = AŞAĞI, arası = YATAY.' },
      ],
      removals: [
        { text: '<strong>Stooq kodu kaldırıldı</strong> — fetch52WBist, getDateStr, fetchMarketBIST, fetchMarketGlobal, fetchMarketYahoo fonksiyonları birleştirildi ve temizlendi.' },
      ],
    },
  },
  {
    ver: 'v6.2',
    date: '6 Mayıs 2026',
    current: false,
    summary: 'BIST100 veri kalitesi yükseltmesi — Stooq.com entegrasyonu (sonradan kaldırıldı), tam BIST100 listesi, BIST-özel AI prompt, piyasa saati göstergesi',
    tags: ['feat','perf'],
    sections: {
      features: [
        { text: '<strong>Stooq.com Entegrasyonu (BIST):</strong> Yahoo Finance yerine stooq.com birincil veri kaynağı olarak eklendi. CORS sorunu yok, BIST verileri çok daha güvenilir şekilde çekiliyor.' },
        { text: '<strong>Çok Katmanlı Veri Stratejisi:</strong> BIST için Stooq → Yahoo Finance sıralamasıyla fallback mekanizması. Veri kaynağı market bar\'da "stooq" veya "yahoo" rozeti olarak gösteriliyor.' },
        { text: '<strong>Tam BIST100 Listesi:</strong> Autocomplete ve quick ticker\'larda 100+ BIST hissesi eklendi. Bankacılık, enerji, savunma, perakende, otomotiv, GYO ve daha fazla sektör.' },
        { text: '<strong>BIST-Özel AI Prompt:</strong> BIST hisselerinde AI\'a otomatik olarak TL bazlı analiz, TCMB faizi etkisi, kur riski, KAP/SPK bağlamı ve enflasyon muhasebesi talimatı veriliyor.' },
        { text: '<strong>Kur Riski & KAP Alanları:</strong> Gelişmiş modda model kartlarına "💱 Kur Riski" ve "🔴 KAP/SPK Riski" özel alanları eklendi.' },
        { text: '<strong>BIST Piyasa Saati Göstergesi:</strong> BIST modu seçildiğinde piyasanın açık/kapalı olduğunu gösteren çubuk beliriyor. İstanbul saatiyle 10:00-18:00 arası yeşil "Açık", dışında gri "Kapalı".' },
        { text: '<strong>Sektör Bazlı Quick Ticker\'lar:</strong> BIST hızlı seçim chipsleri artık sektör emojisiyle gruplandırılmış — 🏦 Bankacılık, ✈️ Havacılık, 🛡️ Savunma, 🛒 Perakende vb.' },
        { text: '<strong>Akıllı Autocomplete:</strong> BIST modunda dropdown sadece BIST hisselerini gösteriyor. Her hissede şirket adı + sektör birlikte görüntüleniyor.' },
      ],
      fixes: [
        { text: '<strong>TL para birimi:</strong> Yahoo Finance\'den gelen TRY kodu yerine her yerde ₺ sembolü standardize edildi.' },
        { text: '<strong>"52H" yerine günlük Yüksek/Düşük:</strong> Stooq kaynağında gerçek 52H verisi API çağrısı gerektirdiğinden market bar\'daki label "Günlük Yüksek/Düşük" olarak düzeltildi.' },
      ],
      improvements: [
        { text: '<strong>Veri kaynağı şeffaflığı:</strong> Market bar\'da hangi kaynaktan veri çekildiği (stooq/yahoo) küçük rozetle gösteriliyor.' },
        { text: '<strong>Sektör bilgisi prompt\'a eklendi:</strong> BIST hisselerinde sektör bilgisi AI\'a otomatik iletiliyor, sektörel kıyas daha isabetli oluyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v6.1',
    date: '5 Mayıs 2026',
    current: false,
    summary: 'Global/BIST100 piyasa filtresi + Changelog sistemi + Giriş ekranı düzeltmesi',
    tags: ['feat','fix'],
    sections: {
      features: [
        { text: '<strong>Global / BIST100 Piyasa Seçimi:</strong> Ana sayfada hisseleri global piyasalar ve Borsa İstanbul (BIST100) olarak ayıran toggle eklendi.' },
        { text: '<strong>Hızlı Hisse Chipsleri:</strong> Seçilen piyasaya göre en popüler hisseler tek tıkla otomatik seçilebiliyor (AAPL, NVDA, THYAO.IS, GARAN.IS vb.).' },
        { text: '<strong>Changelog Sistemi:</strong> Ayarlar sayfasına tüm sürüm geçmişi eklendi. Her versiyona tıklayarak detaylı değişiklik notlarına ulaşılabiliyor.' },
        { text: '<strong>Topbar Sürüm Rozeti:</strong> Sağ üstte hangi sürümün kullanıldığı artık her zaman görünür.' },
        { text: '<strong>Semantik Versiyonlama:</strong> Artık v6.1, v6.2 şeklinde numaralandırma uygulanıyor. v6.9\'dan sonra v7.0\'a geçilecek.' },
      ],
      fixes: [
        { text: '<strong>Kritik: Giriş ekranı butonu çalışmıyordu.</strong> acDropdown null guard eksikliği tüm click olaylarını susturuyordu — düzeltildi.' },
        { text: '<strong>Toast fonksiyonu duplikasyonu:</strong> Kod ekleme sırasında toast() fonksiyonu iki kez tanımlanmış ve gövdesi kopmuştu — temizlendi.' },
        { text: '<strong>Ticker placeholder metni</strong> güncellendi — her iki piyasa için örnek semboller gösteriliyor.' },
      ],
      improvements: [],
      removals: [],
    },
  },
  {
    ver: 'v6.0',
    date: '20 Nisan 2026',
    current: false,
    summary: 'Hisse Düellosu, FOMO Metresi, Stres Testi, Senaryo Analizi, Hibrit Puanlama, Sektörel Kıyas, Temettü Analizi',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>Hisse Düellosu (⚔️):</strong> Yeni sayfa — iki hisseyi kafa kafaya karşılaştır, AI kazanan/kaybeden ilan eder ve 0-100 skor verir.' },
        { text: '<strong>FOMO Metresi (🔥):</strong> Sosyal medya ve piyasa vibe\'ını ölçen yarı daire göstergesi. 0-100 arası FOMO skoru + sinyal etiketleri.' },
        { text: '<strong>Senaryo Analizi (🎯):</strong> "Dolar +20% olursa ne olur?" gibi 5 hazır + sınırsız özel senaryo ile hisse üzerindeki etki analizi.' },
        { text: '<strong>Temettü & Pasif Gelir (💰):</strong> Temettü verimi, tarihsel ödeme geçmişi ve 100.000₺ yatırım için 3/5/10 yıllık tahmini pasif gelir hesabı.' },
        { text: '<strong>Stres Testi (🚨):</strong> Kritik/orta/hafif senaryo bazında tahmini kayıp yüzdesi ve önerilen stop-loss seviyesi.' },
        { text: '<strong>Hibrit Puanlama (🏆):</strong> Teknik (%40) + Temel (%40) + Makro (%20) ağırlıklı birleşik skor. SVG animasyonlu halka göstergesi.' },
        { text: '<strong>Sektörel Kıyas (📊):</strong> F/K, PD/DD, borçluluk, büyüme hızı gibi metrikleri sektör ortalamasıyla karşılaştıran AI destekli tablo.' },
        { text: '<strong>Token & Maliyet Takibi (💰):</strong> Her API çağrısının giriş/çıkış token sayısı, maliyeti, günlük bütçe kullanımı ve limit uyarısı.' },
        { text: '<strong>Gündem Taraması (📡):</strong> Yahoo Finance üzerinden son 1-2 saatteki haberleri tarayan ve BIST hisselerinde KAP bildirimi algılayan sistem. Haberler AI prompt\'una da ekleniyor.' },
      ],
      fixes: [
        { text: '<strong>Rate limit bildirimleri</strong> artık kullanıcı dostu toast/notif olarak gösteriliyor.' },
        { text: '<strong>JSON parse hataları</strong> için fallback — modeller bazen markdown kod bloğu (```json) ile cevap verebiliyor, artık temizleniyor.' },
        { text: '<strong>Yahoo Finance çift URL denemesi</strong> (query1 + query2) ile veri çekme güvenilirliği artırıldı.' },
      ],
      improvements: [
        { text: '<strong>Model seçici</strong> artık sağlayıcıya göre gruplandırılmış ve sağlayıcı filtresi (chip) eklendi.' },
        { text: '<strong>Maliyet hesaplama</strong> artık OpenRouter\'ın gerçek token usage alanını kullanıyor — tahmini değil, gerçek sayı.' },
        { text: '<strong>Maksimum 8 model</strong> seçimi ile istem dışı yüksek API maliyeti önleniyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v5.0',
    date: '5 Nisan 2026',
    current: false,
    summary: 'Token & maliyet takibi, gündem/haber tarama, KAP bildirimi algılama, gelişmiş analiz kartları',
    tags: ['feat','feat'],
    sections: {
      features: [
        { text: '<strong>Token & Maliyet Takibi:</strong> Her API çağrısının token sayısı ve tahmini maliyeti kaydediliyor. Günlük bütçe limiti ayarlanabiliyor.' },
        { text: '<strong>Gündem & Haber Tarama (📡):</strong> Yahoo Finance RSS üzerinden son 2 saatteki haberleri tarayan panel eklendi.' },
        { text: '<strong>KAP Bildirimi Algılama:</strong> BIST hisselerinde (.IS) KAP/SPK bildirimi içeren haberler kırmızı uyarı ile öne çıkarılıyor.' },
        { text: '<strong>Haber Bağlamı AI Prompt\'una Ekleniyor:</strong> Taranan haberler AI\'a da iletiliyor, analizde güncel gelişmeler dikkate alınıyor.' },
        { text: '<strong>Maliyet Takip Sayfası:</strong> Token log tablosu, oturum maliyeti, bütçe çubukları ve sıfırlama butonu.' },
      ],
      fixes: [
        { text: '<strong>Model listesi</strong> önbellekleme iyileştirildi — sayfa her yenilendiğinde API çağrısı yapılmıyor.' },
      ],
      improvements: [
        { text: '<strong>Analiz kartları</strong> basit modda "Neden alayım?", "Ana Risk" ve "Tavsiye" kutuları gösteriyor.' },
        { text: '<strong>Token bilgisi</strong> her model kartının altında giriş/çıkış/toplam olarak gösteriliyor.' },
        { text: '<strong>Haber etkisi (newsImpact)</strong> gelişmiş modda model kartında ayrıca belirtiliyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v4.0',
    date: '20 Mart 2026',
    current: false,
    summary: 'Ticker otomatik tamamlama, favoriler, Quick Summary kartı, risk trafik lambası, Basit/Gelişmiş mod',
    tags: ['feat','feat','perf'],
    sections: {
      features: [
        { text: '<strong>Ticker Otomatik Tamamlama:</strong> Hisse sembolü girilirken açılan dropdown ile AAPL, THYAO.IS gibi popüler hisseler klavye/fare ile seçilebiliyor.' },
        { text: '<strong>Favori Hisseler (⭐):</strong> Analiz sonrası hisseyi favorilere ekleme. Favoriler sayfasından tek tıkla yeniden analiz.' },
        { text: '<strong>Quick Summary Kartı:</strong> Tüm modellerin konsensüs kararını, ortalama güvenini ve her modelin görüşünü gösteren özet kart.' },
        { text: '<strong>Risk Trafik Lambası:</strong> Yeşil/Sarı/Kırmızı ışıklı risk göstergesi — analizin genel tehlike seviyesini tek bakışta gösteriyor.' },
        { text: '<strong>Konsensüs Rozeti (AL/SAT/TUT/BEKLE):</strong> En çok oy alan karar büyük rozetle gösteriliyor.' },
        { text: '<strong>Basit / Gelişmiş Mod Toggleı:</strong> Basit modda kısa özetler, Gelişmiş modda F/K, PD/DD, keyPoints, hedef fiyat ve detaylı gerekçe.' },
        { text: '<strong>Raporu Kopyala (📋):</strong> Tüm AI analizlerini tek seferде formatlanmış metin olarak panoya kopyalama.' },
      ],
      fixes: [
        { text: '<strong>Analiz sırasında buton tekrar tıklanamıyor</strong> sorunu — buton analiz süresince disabled olarak kilitleniyor.' },
      ],
      improvements: [
        { text: '<strong>Model kartları</strong> güven yüzdesi çubuğu ile görsel olarak daha okunaklı hale getirildi.' },
        { text: '<strong>İstatistik satırı</strong> (toplam analiz, seçili model, favori, bugünkü maliyet) ana sayfaya eklendi.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v3.0',
    date: '5 Mart 2026',
    current: false,
    summary: 'OpenRouter entegrasyonu — tek API key ile 200+ model, model filtreleme ve etiketleme sistemi',
    tags: ['feat','feat'],
    sections: {
      features: [
        { text: '<strong>OpenRouter Entegrasyonu:</strong> Tek bir API key ile Anthropic, OpenAI, Google, Meta, Mistral ve daha fazla sağlayıcının 200\'den fazla modeline erişim.' },
        { text: '<strong>Canlı Model Listesi:</strong> openrouter.ai/api/v1/models endpoint\'inden anlık model listesi çekiliyor. Fiyatlar da gösteriliyor.' },
        { text: '<strong>Model Etiketleme Sistemi:</strong> Her model Ücretsiz / Finans / Thinking / Science / Legal etiketleriyle işaretleniyor.' },
        { text: '<strong>Gelişmiş Model Filtreleme:</strong> Kategori filtresi + sağlayıcı filtresi (Anthropic, OpenAI, Google vb.) + metin arama + fiyata göre sıralama.' },
        { text: '<strong>Sağlayıcı Gruplandırması:</strong> Model listesi sağlayıcıya göre gruplandırılmış şekilde gösteriliyor.' },
        { text: '<strong>Maksimum 8 Model Limiti:</strong> Aynı anda en fazla 8 model seçilebiliyor — istem dışı yüksek maliyetin önüne geçiliyor.' },
      ],
      fixes: [
        { text: '<strong>Ayrı API key sorunu çözüldü:</strong> Önceki versiyonlarda Claude, ChatGPT, Gemini için ayrı ayrı key girilmesi gerekiyordu — artık sadece 1 OpenRouter key yeterli.' },
      ],
      improvements: [
        { text: '<strong>Model önbellekleme:</strong> Bir kez çekilen model listesi localStorage\'a kaydediliyor, sayfa yenilemede tekrar API çağrısı yapılmıyor.' },
        { text: '<strong>Aktif model bar:</strong> Seçili modeller arama kutusunun üstünde chip olarak gösteriliyor.' },
      ],
      removals: [
        { text: '<strong>Ayrı API key alanları kaldırıldı:</strong> Claude, ChatGPT, Gemini, Grok, Kimi için ayrı key alanları yerine tek OpenRouter key alanı var.' },
      ],
    },
  },
  {
    ver: 'v2.0',
    date: '18 Şubat 2026',
    current: false,
    summary: 'Çoklu AI desteği (Claude + ChatGPT + Gemini + Grok + Kimi), bildirim sistemi, canlı saat',
    tags: ['feat','feat'],
    sections: {
      features: [
        { text: '<strong>Çoklu AI Desteği:</strong> Anthropic Claude, OpenAI ChatGPT, Google Gemini, xAI Grok ve Moonshot Kimi — 5 farklı AI aynı anda analiz yapabiliyor.' },
        { text: '<strong>Ayrı API Key Alanları:</strong> Her AI sağlayıcısı için ayrı API key girişi (Claude, ChatGPT, Gemini, Grok, Kimi).' },
        { text: '<strong>Bildirim Sistemi (pushNotif):</strong> Sağ üstten kayan bildirimler — API hataları, rate limit uyarıları ve kredi bitmesi için.' },
        { text: '<strong>Canlı Saat:</strong> Sağ üstte sürekli güncellenen saat göstergesi eklendi.' },
        { text: '<strong>Paralel Analiz:</strong> Seçili tüm AI\'lar aynı anda çalıştırılıyor, Promise.all ile hız optimize edildi.' },
        { text: '<strong>Model Seçimi:</strong> Her sağlayıcı için hangi model versiyonu kullanılacağı seçilebiliyor.' },
      ],
      fixes: [
        { text: '<strong>Tek AI başarısız olursa diğerleri duruyordu</strong> — artık her model bağımsız hata yakalıyor, biri fail olsa diğerleri çalışmaya devam ediyor.' },
      ],
      improvements: [
        { text: '<strong>Analiz ilerleme göstergesi</strong> her model için ayrı durum satırı gösteriyor (Bekliyor / Analiz yapıyor / Tamamlandı / Hata).' },
        { text: '<strong>Hata mesajları</strong> daha açıklayıcı hale getirildi — 401 (key hatalı), 429 (rate limit), 402 (kredi bitti) ayrı ayrı işleniyor.' },
      ],
      removals: [],
    },
  },
  {
    ver: 'v1.0',
    date: '1 Şubat 2026',
    current: false,
    summary: 'İlk sürüm — Claude + Grok ile temel hisse analizi, Yahoo Finance entegrasyonu',
    tags: ['feat'],
    sections: {
      features: [
        { text: '<strong>İlk Sürüm:</strong> AI Borsa Analizi uygulamasının temeli atıldı.' },
        { text: '<strong>AI Desteği — Claude & Grok:</strong> Anthropic Claude ve xAI Grok ile hisse analizi. Gemini de entegre edildi (Google Generative Language API).' },
        { text: '<strong>Giriş Ekranı:</strong> Kullanıcı adı alınan karşılama ekranı — uygulama kişiselleştirmesi.' },
        { text: '<strong>Yahoo Finance Entegrasyonu:</strong> Anlık fiyat, günlük değişim, 52 haftalık yüksek/düşük ve hacim verisi çekiliyor.' },
        { text: '<strong>Sol Kenar Çubuğu (Sidebar):</strong> Ana sayfa, Geçmiş, Ayarlar navigasyonu.' },
        { text: '<strong>Analiz Geçmişi:</strong> Yapılan analizler localStorage\'a kaydediliyor, geçmiş sayfasında listeleniyor.' },
        { text: '<strong>İlerleme Göstergesi:</strong> Her model için analiz durumu (bekleme/çalışıyor/tamamlandı) gösteriliyor.' },
        { text: '<strong>Piyasa Veri Kartı:</strong> Fiyat, değişim yüzdesi, 52H yüksek/düşük, hacim bilgileri analiz sonrası gösteriliyor.' },
      ],
      fixes: [],
      improvements: [],
      removals: [],
    },
  },
];


