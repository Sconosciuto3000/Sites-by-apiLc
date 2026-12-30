const siteBase = new URL('.', document.currentScript.src).pathname.replace(/\/$/, '');
const localPath = location.pathname.slice(siteBase.length).replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '');
const italian = localPath === 'it' || localPath.startsWith('it/');
const t = (en, it) => italian ? it : en;
const route = (name = '', it = italian) => siteBase + '/' + [it ? 'it' : '', name].filter(Boolean).join('/') + (it || name ? '/' : '');
const page = localPath.replace(/^it(?:\/|$)/, '');
const main = document.querySelector('#main');
const params = new URLSearchParams(location.search);
const aboId = params.get('abo_id') || '';
const pendingProjectKey = 'sites-pending-subscription-project';
let pendingProject = '';
if (aboId && !params.get('session_id')) {
  try { pendingProject = sessionStorage.getItem(pendingProjectKey) || ''; } catch {}
}
const sid = params.get('session_id') || pendingProject;
const api = 'https://api-sites.apilc.ch';
document.documentElement.lang = italian ? 'it' : 'en';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let noticeTimer;
function notice(message) {
  const el = document.querySelector('#notice');
  el.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.textContent = '', 5000);
}
async function post(endpoint, data) {
  const response = await fetch(api + '/' + endpoint, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return await response.json();
}
function webUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
const navName = t('Plans', 'Piani');
function chrome() {
  const other = route(page, !italian) + location.search;
  document.querySelector('#header').innerHTML = `<nav aria-label="${t('Main navigation','Navigazione principale')}">
    <a class="brand" href="${route()}">Sites <small>by apiLc</small></a>
    <div class="navlinks"><a href="${route('orders')}">${navName}</a><a href="${route()}#how">${t('How it works','Come funziona')}</a></div>
    <a class="lang" href="${esc(other)}" lang="${italian ? 'en' : 'it'}">${italian ? 'EN' : 'IT'}</a></nav>`;
  document.querySelector('#footer').innerHTML = `<span>© Sites by apiLc</span><a href="${route('privacy')}">${t('Privacy policy','Informativa privacy')}</a><a href="${route('terms')}">${t('Terms of use','Termini di utilizzo')}</a>`;
}
function home() {
  main.innerHTML = `<section class="hero"><div class="eyebrow">Sites by apiLc</div>
    <h1>${t('Your next website starts here.','Il tuo prossimo sito inizia qui.')}</h1>
    <p class="lead">${t('Tell us your vision. We build a website around it, with a plan that fits your needs.','Raccontaci la tua idea. Creiamo un sito su misura, con il piano più adatto alle tue esigenze.')}</p>
    <div class="actions"><a class="btn primary" href="${route('orders')}">${t('Explore plans','Scopri i piani')} →</a><a class="btn" href="#how">${t('How it works','Come funziona')}</a></div></section>
    <section class="section" id="how"><div class="eyebrow">${t('The process','Il processo')}</div><h2>${t('From idea to website','Dall’idea al sito')}</h2>
    <div class="grid">${[
      [t('01 · Choose','01 · Scegli'),t('Pick the plan that matches your update needs.','Scegli il piano in base alle modifiche di cui hai bisogno.')],
      [t('02 · Describe','02 · Descrivi'),t('After checkout, complete a detailed creative brief.','Dopo il pagamento, compila il questionario dettagliato.')],
      [t('03 · Collaborate','03 · Collabora'),t('Follow progress, see previews and send messages.','Segui il lavoro, guarda le anteprime e invia messaggi.')]
    ].map(([a,b]) => `<article class="card"><h3>${a}</h3><p class="muted">${b}</p></article>`).join('')}</div></section>`;
}
const plans = [
  ['Base','base',20,t('Launch a site with a stable direction.','Lancia un sito dalle esigenze stabili.')],
  ['Long Life','long_life',100,t('Refresh your site through the first six months.','Rinnova il sito nei primi sei mesi.')],
  ['Business','business',200,t('Keep up with new content and offers.','Resta al passo con contenuti e offerte.')],
  ['Enterprise','enterprise',1000,t('Request changes whenever new ideas arrive.','Richiedi modifiche ogni volta che arrivano nuove idee.')]
];
function orders() {
  const features = [
    [t('Custom website','Sito su misura'), [true,true,true,true]],
    [t('Project chat and preview','Chat e anteprima progetto'), [true,true,true,true]],
    [t('Small updates whenever you need them','Piccole modifiche quando vuoi'), [false,true,true,true]],
    [t('Monthly design requests','Richieste mensili di design'), [false,true,true,true]],
    [t('Design requests every two weeks','Richieste di design ogni due settimane'), [false,false,true,true]],
    [t('Design requests whenever needed','Richieste di design quando vuoi'), [false,false,false,true]]
  ];
  const frequency = [t('No changes after delivery','Nessuna modifica dopo la consegna'),t('1 design request per month, up to 6 months','1 richiesta di design al mese, fino a 6 mesi'),t('1 design request every two weeks, up to 6 months','1 richiesta di design ogni due settimane, fino a 6 mesi'),t('Design requests whenever needed, up to 1 year','Richieste di design quando vuoi, fino a 1 anno')];
  main.innerHTML = `<section class="section"><div class="eyebrow">${t('Pricing','Prezzi')}</div><h1 class="page-title">${t('Find your level of flexibility','Scegli la tua flessibilità')}</h1>
    <p class="lead">${t('Every plan starts with a custom website. Choose how much room you want for future changes.','Ogni piano parte da un sito su misura. Scegli quanto spazio vuoi dare alle modifiche future.')}</p>
    <p class="comparison-hint">${t('Compare the plans side by side.','Confronta i piani fianco a fianco.')}</p>
    <div class="table-wrap comparison-wrap" tabindex="0" role="region" aria-label="${t('Plan comparison','Confronto piani')}">
    <table class="comparison"><thead><tr><th scope="col" class="feature-heading">${t('Included features','Funzionalità incluse')}</th>
    ${plans.map(([name,type,price,desc]) => `<th scope="col" class="${type === 'business' ? 'featured' : ''}">
      <div class="plan-badge">${type === 'business' ? t('Recommended','Consigliato') : '&nbsp;'}</div>
      <div class="compare-name">${name}</div><div class="compare-price">${price} <small>CHF</small></div>
      <p class="compare-desc">${desc}</p>
    </th>`).join('')}</tr></thead><tbody>
    ${features.map(([label,values]) => `<tr><th scope="row">${label}</th>
      ${values.map((yes,i) => `<td class="${i === 2 ? 'featured' : ''}"><span class="mark ${yes ? 'yes' : 'no'}" aria-label="${yes ? t('Yes','Sì') : t('No','No')}">${yes ? '✓' : '—'}</span></td>`).join('')}</tr>`).join('')}
    <tr><th scope="row">${t('Change allowance','Frequenza modifiche')}</th>
      ${frequency.map((value,i) => `<td class="${i === 2 ? 'featured' : ''} compare-frequency">${value}</td>`).join('')}</tr>
    <tr class="compare-actions"><th scope="row">${t('Choose a plan','Scegli un piano')}</th>
      ${plans.map(([name,type]) => `<td class="${type === 'business' ? 'featured' : ''}"><button class="btn ${type === 'business' ? 'primary' : ''}" data-plan="${type}" aria-label="${t('Select','Seleziona')} ${name}">${t('Select','Seleziona')} →</button></td>`).join('')}</tr>
    </tbody></table></div>
    <p class="comparison-note"><strong>Business</strong> · ${t('Keep your look fresh with a design request every two weeks for up to six months. Small updates are available whenever you need them.','Rinnova lo stile con una richiesta di design ogni due settimane per un massimo di sei mesi. Le piccole modifiche sono disponibili quando vuoi.')}</p>
    <p class="comparison-note">${t('Design requests cover visual changes such as layouts and colors. Small updates include text corrections and link changes, available on Long Life, Business and Enterprise.','Le richieste di design riguardano modifiche visive come layout e colori. Le piccole modifiche comprendono correzioni di testo e aggiornamenti dei link, disponibili con Long Life, Business ed Enterprise.')}</p>
    <p class="status" id="order-status" role="status"></p></section>`;
  main.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', async () => {
    const buttons = [...main.querySelectorAll('[data-plan]')];
    buttons.forEach(b => b.disabled = true);
    const status = document.querySelector('#order-status');
    status.textContent = t('Opening checkout…','Apertura del pagamento…');
    try {
      const result = await post('checkout', {type:button.dataset.plan});
      const url = webUrl(result.url || result.checkout_url || result.checkout);
      if (!url) throw new Error('Missing checkout URL');
      location.assign(url);
    } catch {
      status.textContent = t('Checkout is unavailable. Please try again.','Pagamento non disponibile. Riprova.');
      buttons.forEach(b => b.disabled = false);
    }
  }));
}
const sections = [
  [t('Your details','I tuoi dati'), [
    ['name','text',t('Your name','Il tuo nome'),true],['email','email',t('Email address','Indirizzo email'),true],
    ['company','text',t('Company or project name','Nome azienda o progetto')],['role','text',t('Your role','Il tuo ruolo')],
    ['contact','text',t('Preferred contact method','Contatto preferito')],['language','select',t('Website language','Lingua del sito'),false,[['English','Inglese'],['Italian','Italiano'],['Both','Entrambe'],['Other','Altra']]],
    ['location','text',t('Location or market','Località o mercato')],['deadline','date',t('Desired launch date','Data di lancio desiderata')]
  ]],
  [t('Purpose and audience','Scopo e pubblico'), [
    ['purpose','area',t('What is the website for?','A cosa serve il sito?'),true],
    ['kind','select',t('Website type','Tipo di sito'),true,[['Business','Aziendale'],['Portfolio','Portfolio'],['Store','Negozio'],['Blog','Blog'],['Community','Comunità'],[' Other','Altro']]],
    ['audience','area',t('Who is your target audience?','Chi è il pubblico di riferimento?'),true],
    ['goal','area',t('What should visitors do first?','Cosa devono fare per prima cosa i visitatori?')],
    ['competitors','area',t('Competitor or inspiration links','Link di concorrenti o ispirazioni')],
    ['success','area',t('How will you measure success?','Come misurerai il successo?')]
  ]],
  [t('Visual identity','Identità visiva'), [
    ['theme','select',t('Visual style','Stile visivo'),true,[['Minimal','Minimalista'],['Modern','Moderno'],['Elegant','Elegante'],['Playful','Giocoso'],['Classic','Classico'],['Bold','Audace']]],
    ['mode','select',t('Color mode','Tema colori'),false,[['Dark','Scuro'],['Light','Chiaro'],['Both','Entrambi'],['No preference','Nessuna preferenza']]],
    ['colors','area',t('Preferred colors or palette codes','Colori o codici della palette')],
    ['avoid','text',t('Colors to avoid','Colori da evitare')],['font','text',t('Font preferences','Preferenze per i caratteri')],
    ['logo','select',t('Do you have a logo?','Hai un logo?'),false,[['Yes','Sì'],['No','No'],['In progress','In preparazione']]],
    ['assets','area',t('Links to logos, images or brand guidelines','Link a loghi, immagini o linee guida')],
    ['motion','yes',t('Would you like subtle animations?','Vuoi animazioni discrete?')]
  ]],
  [t('Pages and content','Pagine e contenuti'), [
    ['pages','area',t('List the pages you need','Elenca le pagine necessarie'),true],
    ['home','area',t('Describe your ideal homepage','Descrivi la homepage ideale'),true],
    ['copy','yes',t('Do you already have the text?','Hai già i testi?')],
    ['content','area',t('Paste text or links to content','Incolla testi o link ai contenuti')],
    ['images','select',t('Image preference','Preferenza immagini'),false,[['Photography','Fotografie'],['Illustrations','Illustrazioni'],['Graphics','Grafica'],['None','Nessuna']]],
    ['tone','text',t('Tone of voice','Tono di voce')],['cta','text',t('Main button wording','Testo del pulsante principale')],
    ['seo','area',t('Important search topics or keywords','Argomenti o parole chiave importanti')]
  ]],
  [t('Features','Funzionalità'), [
    ['contactform','yes',t('Contact form needed?','Serve un modulo di contatto?')],
    ['booking','yes',t('Online bookings needed?','Servono prenotazioni online?')],
    ['shop','yes',t('Online sales needed?','Servono vendite online?')],
    ['accounts','yes',t('Member accounts needed?','Servono account per i membri?')],
    ['search','yes',t('Site search needed?','Serve una ricerca interna?')],
    ['social','area',t('Social profiles to include','Profili social da includere')],
    ['integrations','area',t('Other services to connect','Altri servizi da collegare')],
    ['domain','text',t('Existing domain or desired name','Dominio esistente o desiderato')]
  ]],
  [t('Final details','Dettagli finali'), [
    ['mobile','area',t('Any mobile layout preferences?','Preferenze per la versione mobile?')],
    ['examples','area',t('Links to websites you like and why','Link a siti che ti piacciono e perché')],
    ['dislike','area',t('What should we avoid?','Cosa dobbiamo evitare?')],
    ['accessibility','area',t('Accessibility or readability needs','Esigenze di accessibilità o leggibilità')],
    ['legal','area',t('Any legal or industry requirements?','Requisiti legali o di settore?')],
    ['notes','area',t('Anything else we should know?','Cos’altro dovremmo sapere?')]
  ]]
];
const fieldHelp = {
  name: ['The name we should use when contacting you.', 'Il nome che useremo per contattarti.'],
  email: ['An email address for updates about your project.', 'Un indirizzo email per gli aggiornamenti sul progetto.'],
  company: ['The name of your business, organization or project.', 'Il nome della tua attività, organizzazione o progetto.'],
  role: ['Your position in the project, such as owner or designer.', 'Il tuo ruolo nel progetto, per esempio titolare o designer.'],
  contact: ['How you prefer to be contacted, for example by email.', 'Come preferisci essere contattato, per esempio via email.'],
  language: ['The language or languages visitors should see on the site.', 'La lingua o le lingue che i visitatori dovrebbero vedere sul sito.'],
  location: ['The city, region or country your site serves.', 'La città, regione o il paese a cui si rivolge il sito.'],
  deadline: ['When you would ideally like the website to go live.', 'Quando vorresti idealmente pubblicare il sito.'],
  purpose: ['Describe the main reason for creating the website.', 'Descrivi il motivo principale per cui vuoi creare il sito.'],
  kind: ['Choose the category that best fits your website.', 'Scegli la categoria che descrive meglio il sito.'],
  audience: ['Describe the people you want to reach, such as local customers.', 'Descrivi le persone che vuoi raggiungere, per esempio clienti locali.'],
  goal: ['For example, contact you, view your work or book a visit.', 'Per esempio contattarti, vedere il tuo lavoro o prenotare una visita.'],
  competitors: ['Add links to similar sites or sites that inspire you.', 'Aggiungi link a siti simili o che ti ispirano.'],
  success: ['Choose a result to track, such as the number of contact requests.', 'Indica un risultato da misurare, come il numero di richieste di contatto.'],
  theme: ['Choose the overall look and feel you want for the site.', 'Scegli lo stile visivo generale che desideri per il sito.'],
  mode: ['Choose a light background, a dark background or both.', 'Scegli uno sfondo chiaro, scuro o entrambe le modalità.'],
  colors: ['List preferred colors or hex codes, such as #6655AA.', 'Elenca i colori preferiti o codici come #6655AA.'],
  avoid: ['Name any colors you do not want us to use.', 'Indica i colori che preferisci evitare.'],
  font: ['Mention a font you like or a style such as sans serif.', 'Indica un carattere che ti piace o uno stile come sans serif.'],
  logo: ['Tell us whether your project already has a logo.', 'Indica se il progetto ha già un logo.'],
  assets: ['Share links to logos, images or brand guidelines we can use.', 'Condividi link a loghi, immagini o linee guida del marchio.'],
  motion: ['Decide whether you want gentle transitions and animated elements.', 'Indica se vuoi transizioni ed elementi animati discreti.'],
  pages: ['List the pages you need, such as Home, About and Contact.', 'Elenca le pagine necessarie, per esempio Home, Chi siamo e Contatti.'],
  home: ['Describe what visitors should see on the first page.', 'Descrivi cosa dovrebbero vedere i visitatori nella prima pagina.'],
  copy: ['Tell us if the text for your website is already written.', 'Indica se i testi del sito sono già pronti.'],
  content: ['Paste your text or share a link where we can find it.', 'Incolla i testi o condividi un link dove trovarli.'],
  images: ['Choose the type of visuals you would like to see.', 'Scegli il tipo di immagini che vorresti utilizzare.'],
  tone: ['Describe how the site should sound, for example friendly or professional.', 'Descrivi il tono dei testi, per esempio amichevole o professionale.'],
  cta: ['Write the main button text, such as “Contact us”.', 'Scrivi il testo del pulsante principale, per esempio «Contattaci».'],
  seo: ['List words people might search for to find your site.', 'Elenca le parole che le persone potrebbero cercare per trovare il sito.'],
  contactform: ['A form lets visitors send you an inquiry from the site.', 'Un modulo permette ai visitatori di inviarti una richiesta dal sito.'],
  booking: ['Visitors could choose an available date or time online.', 'I visitatori potrebbero scegliere online una data o un orario disponibile.'],
  shop: ['An online shop lets visitors browse and purchase products.', 'Un negozio online permette di vedere e acquistare prodotti.'],
  accounts: ['Members could have personal accounts on your site.', 'I membri potrebbero avere account personali sul sito.'],
  search: ['A search bar helps visitors find content within the site.', 'Una barra di ricerca aiuta a trovare contenuti nel sito.'],
  social: ['Add links to the social profiles you want to display.', 'Aggiungi i link ai profili social da mostrare.'],
  integrations: ['List other services the site should connect to.', 'Elenca gli altri servizi da collegare al sito.'],
  domain: ['Enter your current or desired web address, such as example.com.', 'Inserisci il dominio attuale o desiderato, per esempio example.com.'],
  mobile: ['Describe any preferences for how the site looks on phones.', 'Descrivi le preferenze per la visualizzazione su smartphone.'],
  examples: ['Share links and explain what you like about each site.', 'Condividi link e spiega cosa ti piace di ogni sito.'],
  dislike: ['Mention layouts or features you would prefer to avoid.', 'Indica layout o funzionalità che preferisci evitare.'],
  accessibility: ['Mention needs such as larger text or clear navigation.', 'Indica esigenze come testi più grandi o navigazione chiara.'],
  legal: ['List any specific legal or industry requirements you know of.', 'Indica eventuali requisiti legali o di settore di cui sei a conoscenza.'],
  notes: ['Add anything else that could help us understand your project.', 'Aggiungi qualsiasi altra informazione utile per capire il progetto.']
};
function fieldHTML([key,type,label,required,options]) {
  const req = required ? 'required' : '';
  let control;
  if (type === 'area') control = `<textarea id="f-${key}" name="${key}" ${req}></textarea>`;
  else if (type === 'select' || type === 'yes') {
    const opts = type === 'yes' ? [['Yes','Sì'],['No','No'],['Not sure','Non so']] : options;
    control = `<select id="f-${key}" name="${key}" ${req}><option value="">${t('Choose…','Scegli…')}</option>${opts.map(([en,it]) => `<option value="${esc(en)}">${esc(t(en,it))}</option>`).join('')}</select>`;
  } else control = `<input id="f-${key}" name="${key}" type="${type}" ${req}>`;
  const help = fieldHelp[key];
  if (help) control = control.replace(`id="f-${key}"`, `id="f-${key}" aria-describedby="help-${key}"`);
  return `<div class="field ${type === 'area' ? 'wide' : ''}"><label for="f-${key}">${esc(label)}${required ? ' *' : ''}</label>
    ${help ? `<small class="field-help" id="help-${key}">${esc(t(...help))}</small>` : ''}${control}</div>`;
}
function loading() {
  main.innerHTML = `<div class="loading-screen" role="status"><div class="spinner"></div><p>${t('Checking your session…','Verifica della sessione…')}</p></div>`;
}
function unavailable() {
  main.innerHTML = `<section class="section"><h1 class="page-title">${t('Session unavailable','Sessione non disponibile')}</h1><p class="muted">${t('A valid paid session is required to continue. Check your checkout link or try again.','Per continuare serve una sessione di pagamento valida. Controlla il link o riprova.')}</p><div class="actions"><a class="btn" href="${route('orders')}">${navName}</a><button class="btn" id="retry">${t('Retry','Riprova')}</button></div></section>`;
  document.querySelector('#retry').onclick = () => location.reload();
}
async function sessionPage() {
  // Keep the entire interface inert while the payment state is being checked.
  document.body.inert = true;
  loading();
  let valid = false;
  try {
    if (sid) {
      const result = await post('check', {session_id:sid});
      valid = result.valid === true || result.paid === true || ['ok','paid','valid','complete'].includes(result.status);
    }
  } catch {}
  chrome();
  if (aboId && !sid) {
    main.innerHTML = `<section class="section"><h1 class="page-title">${t('Project reference unavailable','Riferimento al progetto non disponibile')}</h1>
      <p class="muted">${t('Open your original project link or contact support to complete activation without paying again.','Riapri il link originale del progetto o contatta l’assistenza per completare l’attivazione senza pagare di nuovo.')}</p></section>`;
  }
  else if (!valid) unavailable();
  else if (page === 'developing' && aboId) {
    try {
      main.innerHTML = `<div class="loading-screen" role="status"><div class="spinner"></div>
        <p>${t('Activating your subscription…','Attivazione dell’abbonamento…')}</p></div>`;
      const result = await post('activate_abo', {session_id:sid, abo_id:aboId});
      if (result.status !== 'ok') throw new Error('Activation incomplete');
      const url = new URL(location.href);
      url.searchParams.delete('abo_id');
      url.searchParams.set('session_id', sid);
      window.history.replaceState(null, '', url);
      try { sessionStorage.removeItem(pendingProjectKey); } catch {}
      chrome();
      workspace();
      notice(t('Subscription activated.','Abbonamento attivato.'));
    } catch {
      main.innerHTML = `<section class="section"><h1 class="page-title">${t('Activation pending','Attivazione in attesa')}</h1>
        <p class="muted">${t('We could not confirm activation. Please try again.','Non è stato possibile confermare l’attivazione. Riprova.')}</p>
        <div class="actions"><button class="btn primary" id="retry-activation">${t('Retry activation','Riprova attivazione')}</button></div></section>`;
      document.querySelector('#retry-activation').onclick = () => location.reload();
    }
  }
  else {
    if (page === 'finish') questionnaire();
    else workspace();
  }
  document.body.inert = false;
}
function questionnaire() {
  let step = 0;
  const answers = {};
  function render() {
    main.innerHTML = `<section class="section"><div class="eyebrow">${t('Project brief','Scheda progetto')} · ${step+1}/${sections.length}</div>
      <h1 class="page-title">${sections[step][0]}</h1><p class="muted">${t('Fields marked * are required.','I campi con * sono obbligatori.')}</p>
      <div class="progress"><i style="width:${(step+1)/sections.length*100}%"></i></div>
      <form id="brief"><div class="form-grid">${sections[step][1].map(fieldHTML).join('')}</div>
      <div class="actions">${step ? `<button type="button" class="btn" id="back">${t('Back','Indietro')}</button>` : ''}
      <button class="btn primary" type="submit">${step === sections.length-1 ? t('Submit project','Invia progetto') : t('Continue','Continua')} →</button></div>
      <p id="brief-status" class="status" role="status"></p></form></section>`;
    const form = document.querySelector('#brief');
    for (const [key,value] of Object.entries(answers)) if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value;
    const save = () => Object.assign(answers, Object.fromEntries(new FormData(form)));
    if (step) document.querySelector('#back').onclick = () => {save(); step--; render(); window.scrollTo(0,0);};
    form.onsubmit = async event => {
      event.preventDefault(); save();
      if (step < sections.length-1) {step++; render(); window.scrollTo(0,0); return;}
      const button = form.querySelector('[type=submit]');
      button.disabled = true;
      document.querySelector('#brief-status').textContent = t('Sending…','Invio…');
      try {
        await post('create', {session_id:sid, answers});
        location.assign(route('developing') + '?session_id=' + encodeURIComponent(sid));
      } catch {
        button.disabled = false;
        document.querySelector('#brief-status').textContent = t('Could not submit. Please try again.','Invio non riuscito. Riprova.');
      }
    };
  }
  render();
}
function workspace() {
  const key = 'sites-chat-' + sid;
  let history = [];
  let chatBusy = false;
  let storageOK = true;
  try {
    history = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(history)) history = [];
    localStorage.setItem(key, JSON.stringify(history));
  } catch { storageOK = false; }
  let tab = 'chat';
  main.innerHTML = `<section class="section"><div class="eyebrow">${t('Client workspace','Area cliente')}</div>
    <h1 class="page-title">${t('Your project','Il tuo progetto')}</h1>
    <p class="muted">${t('Keep in touch and review your website as it takes shape.','Resta in contatto e consulta il sito mentre prende forma.')}</p>
    <div class="workspace"><aside class="side" aria-label="${t('Project sections','Sezioni progetto')}">
    <button class="btn active" data-tab="chat">${t('Chat','Chat')}</button>
    <button class="btn" data-tab="preview">${t('Preview','Anteprima')}</button>
    <button class="btn" data-tab="subscriptions">${t('Subscriptions','Abbonamenti')}</button></aside>
    <section class="panel" id="workspace-panel"></section></div></section>`;
  const panel = document.querySelector('#workspace-panel');
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(history)); return true; }
    catch { storageOK = false; notice(t('Chat storage is unavailable on this device.','La memoria della chat non è disponibile su questo dispositivo.')); return false; }
  }
  function drawMessages() {
    const box = document.querySelector('#messages');
    if (!box) return;
    const messageHTML = message => String(message).split(/(https?:\/\/[^\s<>]+)/g).map(part => {
      const url = /^https?:\/\//.test(part) ? webUrl(part) : '';
      return url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(part)}</a>` : esc(part);
    }).join('');
    box.innerHTML = history.length ? history.map(m => `<div class="bubble ${m.mine ? 'mine' : ''}">${messageHTML(m.message)}</div>`).join('') :
      `<p class="muted">${t('No messages yet. Start the conversation below.','Nessun messaggio. Inizia la conversazione qui sotto.')}</p>`;
    box.scrollTop = box.scrollHeight;
  }
  async function receive() {
    if (chatBusy || !storageOK || document.hidden) return;
    chatBusy = true;
    try {
      const result = await post('get_chat', {session_id:sid});
      const list = Array.isArray(result) ? result : result.messages || result.chat || [];
      if (Array.isArray(list) && list.length) {
        for (const item of list) {
          const message = typeof item === 'string' ? item : item.message || item.text;
          if (typeof message === 'string') history.push({message, mine:typeof item === 'object' && item.mine === true});
        }
        persist();
        drawMessages();
      }
    } catch { /* Keep the existing conversation when the service is unavailable. */ }
    finally { chatBusy = false; }
  }
  function showChat() {
    panel.innerHTML = `<h2>${t('Project chat','Chat del progetto')}</h2>
      <p class="muted">${t('Messages are saved in this browser.','I messaggi vengono salvati in questo browser.')}</p>
      <div class="messages" id="messages" role="log" aria-live="polite"></div>
      <form id="chat-form" class="chatbar"><input class="chat-input" name="message" aria-label="${t('Message','Messaggio')}" placeholder="${t('Write a message…','Scrivi un messaggio…')}" required maxlength="4000">
      <button class="btn primary" type="submit">${t('Send','Invia')}</button></form><p id="chat-status" class="status" role="status"></p>`;
    drawMessages();
    document.querySelector('#chat-form').onsubmit = async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const input = form.elements.message;
      const message = input.value.trim();
      if (!message) return;
      const button = form.querySelector('button');
      button.disabled = true;
      try {
        await post('chat', {session_id:sid, message});
        history.push({message, mine:true}); persist(); input.value = ''; drawMessages();
        document.querySelector('#chat-status').textContent = '';
      } catch {
        document.querySelector('#chat-status').textContent = t('Message could not be sent. Try again.','Invio non riuscito. Riprova.');
      } finally {button.disabled = false;}
    };
  }
  async function showPreview() {
    panel.innerHTML = `<h2>${t('Website preview','Anteprima del sito')}</h2><p class="status">${t('Checking preview…','Verifica dell’anteprima…')}</p>`;
    try {
      const result = await post('preview', {session_id:sid});
      if (tab !== 'preview') return;
      const url = webUrl(result.url);
      if (result.status === 'ok' && url) {
        panel.innerHTML = `<h2>${t('Website preview','Anteprima del sito')}</h2>
          <p class="status">${t('This is a preview. Some features may only work after the website is published.','Questa è un’anteprima. Alcune funzioni potrebbero funzionare solo dopo la pubblicazione.')}</p>
          <iframe class="preview" title="${t('Website preview','Anteprima del sito')}" src="${esc(url)}" sandbox="allow-scripts allow-forms"></iframe>
          <div class="actions"><a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t('Open preview','Apri anteprima')} ↗</a></div>`;
      } else if (result.status === 'wait') {
        panel.innerHTML = `<h2>${t('Website preview','Anteprima del sito')}</h2><p class="status">${t('Your preview is not ready yet.','L’anteprima non è ancora pronta.')}</p><button class="btn" id="refresh-preview">${t('Check again','Ricontrolla')}</button>`;
        document.querySelector('#refresh-preview').onclick = showPreview;
      } else throw new Error('Unexpected preview response');
    } catch {
      if (tab !== 'preview') return;
      panel.innerHTML = `<h2>${t('Website preview','Anteprima del sito')}</h2><p class="status">${t('Preview unavailable.','Anteprima non disponibile.')}</p><button class="btn" id="refresh-preview">${t('Try again','Riprova')}</button>`;
      document.querySelector('#refresh-preview').onclick = showPreview;
    }
  }
  async function showSubscriptions() {
    const subscriptionNotice = `<p class="subscription-notice" role="note">${t('After payment, activation may take some time. Keep an eye on the project chat and your email for updates.','Dopo il pagamento, l’attivazione può richiedere un po’ di tempo. Controlla la chat del progetto e la tua email per eventuali aggiornamenti.')}</p>`;
    const options = [
      ['maintenance',t('Maintenance','Manutenzione'),t('From 20 CHF/month','Da 20 CHF/mese'),
        t('Keep your site running smoothly with ongoing care.','Tieni il sito in forma con una cura continuativa.')],
      ['hosting',t('Hosting','Hosting'),t('10 CHF/month','10 CHF/mese'),
        t('Give your website a home online.','Dai al tuo sito una casa online.')]
    ];
    panel.innerHTML = `<h2>${t('Subscriptions','Abbonamenti')}</h2>
      ${subscriptionNotice}
      <p class="status" role="status">${t('Checking included services…','Verifica dei servizi inclusi…')}</p>`;
    try {
      const [account, stat] = await Promise.all([
        post('abo', {session_id:sid}),
        post('abo_stat', {session_id:sid})
      ]);
      if (tab !== 'subscriptions') return;
      if (!['expired','active'].includes(account.account) ||
          !stat || !options.every(([id]) => ['active','expired','none'].includes(stat[id]))) {
        throw new Error('Invalid response');
      }
      panel.innerHTML = `<h2>${t('Subscriptions','Abbonamenti')}</h2>
        <p class="muted">${t('Choose ongoing services for your website.','Scegli i servizi continuativi per il tuo sito.')}</p>
        ${subscriptionNotice}
        <div class="subscription-grid">${options.map(([id,name,price,desc]) => {
          const included = account.account !== 'expired' || stat[id] === 'active';
          return `<article class="card subscription-card"><h3>${name}</h3><p class="price">${price}</p>
            <p class="muted">${desc}</p><button class="btn ${included ? '' : 'primary'}" data-abo="${id}" ${included ? 'disabled' : ''}>
            ${included ? t('Already included','Già incluso') : t('Activate subscription','Attiva abbonamento')} </button></article>`;
        }).join('')}</div><p id="abo-status" class="status" role="status"></p>`;
      panel.querySelectorAll('[data-abo]:not(:disabled)').forEach(button => button.onclick = async () => {
        const buttons = [...panel.querySelectorAll('[data-abo]')];
        const available = buttons.filter(b => !b.disabled);
        buttons.forEach(b => b.disabled = true);
        const status = panel.querySelector('#abo-status');
        status.textContent = t('Opening Stripe checkout…','Apertura del pagamento Stripe…');
        try {
          const result = await post('get_abo', {abo:button.dataset.abo, session_id:sid});
          const url = webUrl(result.url);
          if (!url) throw new Error('Missing checkout URL');
          // Keep the project reference in this tab for the Stripe return.
          try {
            sessionStorage.setItem(pendingProjectKey, sid);
          } catch {
            status.textContent = t('This browser cannot retain the project for the checkout return.','Questo browser non può conservare il progetto per il ritorno dal pagamento.');
            available.forEach(b => b.disabled = false);
            return;
          }
          location.assign(url);
        } catch {
          status.textContent = t('Checkout is unavailable. Please try again.','Pagamento non disponibile. Riprova.');
          available.forEach(b => b.disabled = false);
        }
      });
    } catch {
      if (tab !== 'subscriptions') return;
      panel.innerHTML = `<h2>${t('Subscriptions','Abbonamenti')}</h2>
        ${subscriptionNotice}
        <p class="status">${t('Subscription status is unavailable.','Stato degli abbonamenti non disponibile.')}</p>
        <button class="btn" id="retry-abo">${t('Try again','Riprova')}</button>`;
      panel.querySelector('#retry-abo').onclick = showSubscriptions;
    }
  }
  document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => {
    tab = button.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === button));
    if (tab === 'chat') showChat();
    else if (tab === 'preview') showPreview();
    else showSubscriptions();
  });
  showChat();
  receive();
  setInterval(receive, 15000);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) receive();});
}
function legal() {
  const privacy = page === 'privacy';
  const content = privacy ? [
    [t('Information we receive','Dati che riceviamo'),t('When you submit a project, we receive your contact details, project brief and messages. Payment is handled through Stripe.','Quando invii un progetto riceviamo i tuoi dati di contatto, il questionario e i messaggi. Il pagamento è gestito tramite Stripe.')],
    [t('How information is used','Come usiamo i dati'),t('We use these details to process your order, build your website and communicate about the project.','Usiamo questi dati per gestire l’ordine, realizzare il sito e comunicare sul progetto.')],
    [t('Browser storage','Memoria del browser'),t('Chat history is stored in your browser on this device. Clearing site data may remove your local copy.','La cronologia della chat è salvata nel browser su questo dispositivo. Cancellando i dati del sito potresti perdere la copia locale.')],
    [t('Questions and requests','Domande e richieste'),t('For privacy questions or requests about your information, contact us through your project chat.','Per domande sulla privacy o richieste sui tuoi dati, contattaci tramite la chat del progetto.')]
  ] : [
    [t('Service','Servizio'),t('Sites by apiLc creates websites based on the brief you submit after payment. The plan selected determines the change requests included.','Sites by apiLc realizza siti sulla base del questionario inviato dopo il pagamento. Il piano scelto determina le richieste di modifica incluse.')],
    [t('Plans and changes','Piani e modifiche'),t('Base includes no changes after delivery. Long Life includes one design request per month for up to six months. Business allows one design request every two weeks for up to six months. Enterprise allows design requests whenever needed for up to one year. Long Life, Business and Enterprise also include small updates whenever needed.','Base non include modifiche dopo la consegna. Long Life include una richiesta di design al mese per un massimo di sei mesi. Business consente una richiesta di design ogni due settimane per un massimo di sei mesi. Enterprise consente richieste di design quando vuoi per un massimo di un anno. Long Life, Business ed Enterprise includono anche piccole modifiche quando vuoi.')],
    [t('Your content','I tuoi contenuti'),t('Provide content you have permission to use and describe your requirements accurately.','Fornisci contenuti che hai il diritto di utilizzare e descrivi accuratamente le tue esigenze.')],
    [t('Payments and communication','Pagamenti e comunicazioni'),t('Checkout is completed through Stripe. Use the project chat to discuss progress and request changes.','Il pagamento avviene tramite Stripe. Usa la chat del progetto per seguire il lavoro e richiedere modifiche.')]
  ];
  main.innerHTML = `<section class="section prose"><div class="eyebrow">Sites by apiLc</div>
    <h1 class="page-title">${privacy ? t('Privacy policy','Informativa privacy') : t('Terms of use','Termini di utilizzo')}</h1>
    ${content.map(([title,body]) => `<h2>${title}</h2><p>${body}</p>`).join('')}</section>`;
}
if (page === 'finish' || page === 'developing') {
  sessionPage();
} else {
  chrome();
  if (page === 'orders') orders();
  else if (page === 'privacy' || page === 'terms') legal();
  else home();
}
