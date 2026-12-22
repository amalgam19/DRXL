/* DRXL MGMT — shared site script: menu, reveal animations, forms, assistant */
function toggleMenu(){
  document.getElementById('mobileMenu').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}
(function(){
  var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){var el=entry.target;var siblings=[].slice.call(el.parentElement.querySelectorAll('.reveal'));var idx=siblings.indexOf(el);setTimeout(function(){el.classList.add('visible')},idx*80);observer.unobserve(el)}})},{threshold:0.1});
  document.querySelectorAll('.reveal').forEach(function(el){observer.observe(el)});

  /* Any form with class js-form posts to Formspree and swaps in its success block */
  document.querySelectorAll('form.js-form').forEach(function(form){
    var btn=form.querySelector('button[type=submit]');
    var success=document.getElementById(form.getAttribute('data-success'));
    form.addEventListener('submit',async function(e){
      e.preventDefault();var label=btn.textContent;btn.textContent='Sending...';btn.disabled=true;
      try{
        var r=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}});
        if(r.ok){form.style.display='none';if(success)success.style.display='block';}
        else{btn.textContent='Something went wrong — try again';btn.disabled=false;}
      }catch(err){btn.textContent='Something went wrong — try again';btn.disabled=false;}
    });
  });

  /* Pre-select a request type from the URL, e.g. /request-center/?type=estoppel */
  var q=new URLSearchParams(location.search).get('type');
  var sel=document.querySelector('select[name=request_type]');
  if(q&&sel){[].forEach.call(sel.options,function(o){if(o.getAttribute('data-key')===q)sel.value=o.value;});}
})();

/* DRXL Assistant (conversational lead bot, self-contained) */
(function(){
  var shell=document.createElement('div');
  shell.innerHTML='<button id="dxc-launcher" aria-label="Chat with DRXL MGMT"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 20l1.4-4.2A8.38 8.38 0 0 1 3.5 11.5 8.5 8.5 0 0 1 12 3a8.38 8.38 0 0 1 8.5 8.5z"/></svg><span>Chat</span></button>'+
    '<div id="dxc-panel" role="dialog" aria-label="DRXL MGMT Assistant"><div id="dxc-head"><div><div class="dxc-title">DRXL MGMT</div><div class="dxc-sub" id="dxc-subtitle">Virtual Assistant</div></div><div id="dxc-head-right"><button id="dxc-lang">ES</button><button id="dxc-close" aria-label="Close">&times;</button></div></div><div id="dxc-body"></div><div id="dxc-chips"></div><div id="dxc-inputrow"><input id="dxc-input" type="text" autocomplete="off" /><button id="dxc-send">Send</button></div></div>';
  while(shell.firstChild)document.body.appendChild(shell.firstChild);

  var WHATSAPP = ""; /* set to "17865551234" (country code + number, no +) once the work line is ready */
  var FORM = "https://formspree.io/f/xojzawdz";
  var lang = "en", step = null, data = {};
  var T = {
    en:{
      sub:"Virtual Assistant", input:"Type your message…", send:"Send", langbtn:"ES",
      greet:"Hi — I'm the DRXL MGMT assistant. Are you a commercial association Board looking for management, or do you have a building project that needs an owner's representative? Tap an option below or just tell me what's going on.",
      chips:[["mgmt","Association management"],["what","Owner's representation"],["requests","Estoppels & forms"],["compliance","Compliance & recert"],["start","Start a conversation"],["wa","WhatsApp"]],
      mgmt:"We manage commercial condominium associations — office, warehouse and industrial parks — with a digital-first model: flat published fees, no vendor kickbacks, a live Board portal, and same-business-day responses.\n\nIs your Board looking to change managers, or self-managing today?",
      requests:"Estoppel certificates, lender questionnaires, sale and lease applications, alteration requests and insurance certificates all go through our Request Center at drxlmgmt.com/request-center — online, tracked, and delivered within Florida's statutory deadlines.",
      what:"As your owner's representative, we run your capital project on the Board's behalf and keep the contractors accountable, from planning through closeout. For residential condominiums we work fully independently — we don't manage your building and aren't affiliated with your management company.\n\nIs there a specific project on the table?",
      services:"Owner's representation comes in three tiers:\n\n• Bid Shield — we vet and level contractor bids before you commit a dollar.\n• Project Advisory — monthly oversight of a project that's already moving.\n• Full Representation — we run the whole thing, start to finish.\n\nWant me to set up a quick follow-up from DRXL MGMT?",
      compliance:"That's right in our wheelhouse — 40- and 50-year recertifications, structural integrity reserve studies, milestone inspections, envelope, roofing, drainage, elevators. We line up the engineers, inspections and contractors and keep it all moving.\n\nWhat's the building dealing with?",
      areas:"We cover Miami-Dade and Broward County. Where's your property?",
      contractor:"Good thing to clarify — we're the owner's representative, not the contractor. We manage the project on your behalf and hold the construction team accountable; we don't perform the construction ourselves. That's what keeps us entirely on your side.",
      engineer:"We're not engineers, but we bring in a licensed engineering partner when a project needs it — so it's handled without you having to coordinate it.",
      price:"Our fees are published on our About page at drxlmgmt.com/about/#transparency. For a quote on your building, I can set up a quick follow-up — want me to?",
      fallback:"Good question — the best move is a quick follow-up. Want me to grab a couple of details so DRXL MGMT can help?",
      startack:"Happy to help — let's get you set up.",
      q_type:"What kind of property is it — commercial condominium, residential condominium, HOA, or something else?",
      q_need:"Got it. And what do you need? (e.g. association management, a recertification, roof, elevator — or just say \"not sure\")",
      q_name:"Makes sense. And your name?",
      q_email:"Thanks, {name}. What's the best email to reach you?",
      q_phone:"Great. A phone number too, in case email bounces? (optional — type \"skip\" to leave it out)",
      bademail:"Hmm, that doesn't look like an email — mind trying again?",
      done:"Perfect, {name} — you're all set. DRXL MGMT will get back to you within one business day.",
      err:"Something went wrong sending that — please email info@drxlmgmt.com directly.",
      wa_link:"Here's our WhatsApp — tap to message us:",
      ack:["Got it.","Perfect.","Understood.","Great."]
    },
    es:{
      sub:"Asistente Virtual", input:"Escriba su mensaje…", send:"Enviar", langbtn:"EN",
      greet:"Hola — soy el asistente de DRXL MGMT. ¿Es usted una Junta de una asociación comercial buscando administración, o tiene un proyecto que necesita un representante del propietario? Toque una opción o cuénteme qué necesita.",
      chips:[["mgmt","Administración"],["what","Representación"],["requests","Estoppels y formularios"],["compliance","Cumplimiento y recert."],["start","Iniciar conversación"],["wa","WhatsApp"]],
      mgmt:"Administramos asociaciones de condominios comerciales — oficinas, almacenes y parques industriales — con un modelo digital: tarifas fijas publicadas, sin comisiones de proveedores, portal en vivo para la Junta y respuesta el mismo día hábil.\n\n¿Su Junta busca cambiar de administrador o se autoadministra hoy?",
      requests:"Certificados de estoppel, cuestionarios de prestamistas, solicitudes de venta y alquiler, solicitudes de modificación y certificados de seguro se tramitan en nuestro Centro de Solicitudes en drxlmgmt.com/request-center — en línea, con seguimiento y dentro de los plazos de la ley de Florida.",
      what:"Como representante del propietario, dirigimos su proyecto en nombre de la Junta y responsabilizamos a los contratistas, desde la planificación hasta el cierre. En condominios residenciales trabajamos de forma totalmente independiente — no administramos su edificio ni estamos afiliados a su compañía administradora.\n\n¿Tiene un proyecto en específico?",
      services:"La representación tiene tres niveles:\n\n• Bid Shield — evaluamos y nivelamos las ofertas antes de que comprometa un dólar.\n• Project Advisory — supervisión mensual de un proyecto en marcha.\n• Full Representation — dirigimos todo, de principio a fin.\n\n¿Quiere que programe un seguimiento?",
      compliance:"Eso es justo lo nuestro — recertificaciones de 40 y 50 años, estudios de reservas de integridad estructural, inspecciones de hito, fachada, techos, drenaje, ascensores.\n\n¿Qué situación tiene el edificio?",
      areas:"Cubrimos Miami-Dade y Broward. ¿Dónde está su propiedad?",
      contractor:"Buena aclaración — somos el representante del propietario, no el contratista. Gestionamos el proyecto en su nombre y responsabilizamos al equipo de construcción; no realizamos la obra. Eso nos mantiene totalmente de su lado.",
      engineer:"No somos ingenieros, pero traemos a un socio de ingeniería licenciado cuando el proyecto lo requiere.",
      price:"Nuestras tarifas están publicadas en drxlmgmt.com/about/#transparency. Para una cotización de su edificio, puedo programar un seguimiento — ¿le parece?",
      fallback:"Buena pregunta — lo mejor es un seguimiento rápido. ¿Quiere que tome un par de datos?",
      startack:"Con gusto — vamos a registrarlo.",
      q_type:"¿Qué tipo de propiedad es — condominio comercial, condominio residencial, HOA u otra?",
      q_need:"Entendido. ¿Y qué necesita? (ej. administración, recertificación, techo, ascensor — o diga \"no estoy seguro\")",
      q_name:"Perfecto. ¿Y su nombre?",
      q_email:"Gracias, {name}. ¿Cuál es el mejor correo para contactarle?",
      q_phone:"Excelente. ¿Un teléfono también? (opcional — escriba \"omitir\")",
      bademail:"Mmm, eso no parece un correo — ¿lo intenta de nuevo?",
      done:"Perfecto, {name} — está todo listo. DRXL MGMT le responderá dentro de un día hábil.",
      err:"Algo salió mal al enviar — escriba directamente a info@drxlmgmt.com.",
      wa_link:"Aquí está nuestro WhatsApp — toque para escribirnos:",
      ack:["Entendido.","Perfecto.","Muy bien.","Excelente."]
    }
  };
  var P=document.getElementById('dxc-panel'),L=document.getElementById('dxc-launcher'),B=document.getElementById('dxc-body'),
      C=document.getElementById('dxc-chips'),I=document.getElementById('dxc-input'),S=document.getElementById('dxc-send'),
      X=document.getElementById('dxc-close'),LG=document.getElementById('dxc-lang'),SUB=document.getElementById('dxc-subtitle'),started=false;
  function t(){return T[lang];}
  function scroll(){B.scrollTop=B.scrollHeight;}
  function addUser(x){var d=document.createElement('div');d.className='dxc-msg dxc-user';d.textContent=x;B.appendChild(d);scroll();}
  function rawBot(x){var d=document.createElement('div');d.className='dxc-msg dxc-bot';d.textContent=x;B.appendChild(d);scroll();}
  function botSay(x,cb){var tp=document.createElement('div');tp.className='dxc-typing';tp.innerHTML='<span></span><span></span><span></span>';B.appendChild(tp);scroll();
    var delay=Math.min(1100,500+x.length*7);
    setTimeout(function(){tp.remove();rawBot(x);if(cb)cb();},delay);}
  function chipsOn(on){C.style.display=on?'flex':'none';}
  function renderChips(){C.innerHTML='';t().chips.forEach(function(c){if(c[0]==='wa'&&!WHATSAPP)return;var b=document.createElement('button');b.className='dxc-chip';b.textContent=c[1];b.onclick=function(){route(c[0],c[1]);};C.appendChild(b);});}
  function setStatic(){SUB.textContent=t().sub;I.placeholder=t().input;S.textContent=t().send;LG.textContent=t().langbtn;}
  function ack(){var a=t().ack;return a[Math.floor(Math.random()*a.length)];}
  function beginCapture(){step='type';data={};chipsOn(false);botSay(t().startack,function(){botSay(t().q_type);});}
  function submitLead(){
    var msg="Property type: "+(data.type||"-")+"\nNeed: "+(data.need||"-")+"\nVia: DRXL MGMT website assistant ("+lang.toUpperCase()+") on "+location.pathname;
    var fd=new FormData();fd.append('name',data.name||'');fd.append('email',data.email||'');fd.append('phone',data.phone||'');
    fd.append('property',data.type||'');fd.append('project',data.need||'');fd.append('message',msg);fd.append('_subject','New website lead — '+(data.name||'')+' ('+(data.type||'')+')');
    fetch(FORM,{method:'POST',body:fd,headers:{'Accept':'application/json'}}).then(function(r){
      botSay(r.ok?t().done.replace('{name}',data.name||''):t().err,function(){step=null;chipsOn(true);});
    }).catch(function(){botSay(t().err,function(){step=null;chipsOn(true);});});
  }
  function captureInput(v){
    if(step==='type'){data.type=v;step='need';botSay(ack(),function(){botSay(t().q_need);});}
    else if(step==='need'){data.need=v;step='name';botSay(t().q_name);}
    else if(step==='name'){data.name=v.replace(/[^A-Za-zÀ-ÿ'´ .-]/g,'').trim()||v;step='email';botSay(t().q_email.replace('{name}',data.name));}
    else if(step==='email'){ if(!/\S+@\S+\.\S+/.test(v)){botSay(t().bademail);return;} data.email=v;step='phone';botSay(t().q_phone);}
    else if(step==='phone'){ var low=v.toLowerCase(); data.phone=(low==='skip'||low==='omitir'||low==='n/a')?'':v; step=null; submitLead();}
  }
  function route(key,label){
    if(label)addUser(label);
    var x=t();
    if(x[key]&&['mgmt','requests','what','services','compliance','areas','contractor','engineer'].indexOf(key)>-1)botSay(x[key]);
    else if(key==='price')botSay(x.price,beginCapture);
    else if(key==='start')beginCapture();
    else if(key==='wa'){ if(WHATSAPP){var d=document.createElement('div');d.className='dxc-msg dxc-bot';d.textContent=x.wa_link+' ';var a=document.createElement('a');a.className='dxc-wa';a.href='https://wa.me/'+WHATSAPP;a.target='_blank';a.rel='noopener';a.textContent='WhatsApp';d.appendChild(a);B.appendChild(d);scroll();} else beginCapture(); }
    else botSay(x.fallback,beginCapture);
  }
  function freeText(v){
    addUser(v);
    if(step){captureInput(v);return;}
    var low=v.toLowerCase();
    if(/estoppel|questionnaire|application|alteration|architectural|certificate of insurance|cuestionario|solicitud/.test(low))route('requests');
    else if(/price|pricing|cost|fee|rate|charge|quote|precio|costo|tarifa|cu[aá]nto/.test(low))route('price');
    else if(/manage|management|manager|administra/.test(low))route('mgmt');
    else if(/contractor|general contractor|do you build|builder|contratista/.test(low))route('contractor');
    else if(/engineer|engineering|ingenier/.test(low))route('engineer');
    else if(/recert|sirs|milestone|40.?year|50.?year|envelope|roof|elevator|drainage|ascensor|techo|fachada|recertific/.test(low))route('compliance');
    else if(/service|tier|offer|what do you|qu[eé] hacen|qu[eé] ofrecen|servic/.test(low))route('services');
    else if(/area|serve|location|where|zona|[aá]rea|ubica|d[oó]nde/.test(low))route('areas');
    else if(/start|hire|help|project|contact|interested|iniciar|contratar|ayuda|proyecto|interesa/.test(low))beginCapture();
    else route('fallback');
  }
  function openPanel(){P.classList.add('dxc-open');L.style.display='none';if(!started){started=true;botSay(t().greet,function(){renderChips();});}}
  function closePanel(){P.classList.remove('dxc-open');L.style.display='flex';}
  L.onclick=openPanel;X.onclick=closePanel;
  S.onclick=function(){var v=I.value.trim();if(v){I.value='';freeText(v);}};
  I.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();S.click();}});
  LG.onclick=function(){lang=(lang==='en')?'es':'en';step=null;chipsOn(true);setStatic();renderChips();botSay(t().greet);};
  setStatic();
})();
