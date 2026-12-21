const CONFIG = {
  proposalUrl: "assets/proposal/sponsor-proposal.pdf",
  eventDate: null,
  instagramUrls: {
    gct: "https://instagram.com/gct_racing",
    sae: "https://instagram.com/sae_gct"
  }
};

const journey = [
  ["2012","Team Green Rhinos participated in the final round of EFFICYCLE Chandigarh.","EFFICYCLE"],
  ["2016","Team Esperanza secured 3rd place overall in EFFICYCLE at Lovely Professional University, Punjab, and won the Build Quality Award.","EFFICYCLE"],
  ["2018","Team Asphalters participated in TDC 2018, securing Overall 1st and Durability 3rd.","TDC"],
  ["2019","Team Asphalters participated in TDC 2019, securing Overall 1st and Best Design 2nd.","TDC"],
  ["2020","Team Asphalters participated in TDC 2020, achieving Overall 2nd, Best Design 2nd and Best Design Approach 5th.","TDC"],

];

const budget = [
  ["Engine",18.8],["Suspension",8.1],["Braking",3.8],["Chassis",8.7],["Intake",1.2],["Steering",1.6],["Differential",2.6],["Tires & rims",10.1],["Knuckle & hub",5.7],["Transport",10.1],["Accommodation",5.7],["Driver equipment",10.9],["Form",2.7],["Registration",7.0]
];

const tiers = [
  ["Title Sponsor",["Exclusive Title Sponsor recognition.","Largest logo placement on event banners, backdrops and promotional materials.","Company logo on team jerseys and T-shirts.","Dedicated company stall at college events.","Promotional video featuring the company.","Branding across social media promotions, posts and reels.","Opportunity to conduct technical workshops or guest lectures.","Priority access to student recruitment and internship opportunities.","Invitation to the Chief Guest or Special Dignitary."]],
  ["Platinum Sponsor",["Second-largest logo placement on event banners and backdrops.","Company logo on team jerseys and T-shirts.","Dedicated social media promotional posts.","Opportunity to conduct technical sessions or workshops.","Recruitment and internship interaction with students.","Logo placement on event website and digital promotions.","Opportunity to distribute company brochures and merchandise."]],
  ["Gold Sponsor",["Prominent logo placement on event banners.","Company logo on selected promotional materials.","Social media recognition posts.","Opportunity to distribute brochures and promotional materials.","Company stall or shared exhibition space at college events.","Logo placement on team vehicles and merchandise."]],
  ["Silver Sponsor",["Company logo on event banners.","Logo placement on selected digital posters.","Dedicated social media posts.","Logo placement on team vehicles and merchandise."]],
  ["Bronze Sponsor",["Logo placement on selected digital promotional posters.","Sponsor acknowledgement through social media.","Recognition as an official supporting partner."]],
  ["Powered By Partner",["Exclusive “Powered By” recognition in the associated event.","Brand acknowledgement across selected event promotional materials.","Recognition through relevant digital promotions."]]
];

const benefits = [
  ["Brand exposure","Prominent logo placement on vehicles, uniforms, promotional materials and event signage; inclusion in social media and recognition at motorsport events."],
  ["Talent acquisition","Access to motivated engineering students for internships and employment, and opportunities to build long-term relationships."],
  ["Networking","Connections with engineering professionals, students and motorsport enthusiasts, with invitations to events and networking sessions."],
  ["Corporate social responsibility","Support for student educational and developmental initiatives."],
  ["Custom collaboration","Host or sponsor specific events and competitions for branding and engagement."],
  ["Exclusive perks","Club merchandise, memorabilia, event invitations and potential VIP access."]
];

const partners = [
  ["01","T-Shirt / Jersey Sponsor","Official team apparel"],["02","Food & Hospitality Sponsor","Team food and hospitality"],["03","Travel Partner","Competition logistics"],["04","Technical Partner","Parts and engineering resources"],["05","Media Partner","Coverage and publicity"],["06","Printing Partner","Banners and brochures"],["07","Hydration Partner","Drinking water and hydration"],["08","Additional Partner","Financial or resource support"],["09","Photography Partner","Event documentation"],["10","Workshop Partner","Training and workshops"],["11","Accommodation Partner","Official team accommodation"]
];

const categories = [
  "Sponsorship funds","Raw materials","Components","Parts","Machinery","Tools","Design and simulation software licenses","Manufacturing services","Welding services","Safety equipment","Transportation services","Products or services supporting the project"
];

const companies = ["Tech Mahindra","Bosch","Titan Company","MG","Infoview","Citi","TAFE","Ashok Leyland","Tata Consultancy Services","ISGEC","Valeo","Cognizant"];

function renderData(){
  document.querySelector("#timeline").innerHTML = journey.map(([year,text,label]) => `<article class="timeline-item"><em>${label}</em><strong>${year}</strong><p>${text}</p></article>`).join("");
  const max = Math.max(...budget.map(([,value]) => value));
  document.querySelector("#budget-bars").innerHTML = budget.map(([label,value]) => `<div class="bar-row"><span>${label}</span><div class="bar-track"><i data-bar-width="${(value/max)*100}%"></i></div><strong data-stat="${value}">0.0%</strong></div>`).join("");
  document.querySelector("#tier-grid").innerHTML = tiers.map(([title,items],index) => `<article class="tier-card${index === 0 ? " open" : ""}"><button class="tier-button" type="button" aria-expanded="${index === 0}" aria-controls="tier-${index}"><strong>${title}</strong><span>VIEW BENEFITS +</span></button><div class="tier-benefits" id="tier-${index}"><ul>${items.map(item => `<li>${item}</li>`).join("")}</ul><div class="tier-actions"><a href="#contact">EXPLORE PARTNERSHIP</a><a href="#contact">CONTACT US</a></div></div></article>`).join("");
  document.querySelector("#benefit-grid").innerHTML = benefits.map(([title,text]) => `<article class="benefit-item"><strong>${title}</strong><p>${text}</p></article>`).join("");
  document.querySelector("#partner-cards").innerHTML = partners.map(([number,title,text]) => `<article class="partner-card"><span>${number} / ${text}</span><strong>${title}</strong></article>`).join("");
  document.querySelector("#category-list").innerHTML = categories.map(item => `<div class="category-item">${item}</div>`).join("");
  document.querySelector("#company-grid").innerHTML = companies.map(company => `<span>${company}</span>`).join("");
}

function setupMenu(){
  const panel = document.querySelector("#menu-panel");
  const backdrop = document.querySelector(".menu-backdrop");
  const openButton = document.querySelector(".menu-button");
  const closeButton = document.querySelector(".menu-close");
  const setOpen = open => {
    panel.classList.toggle("open",open);
    panel.style.transform = "none";
    panel.style.right = open ? "0" : "-440px";
    panel.setAttribute("aria-hidden",String(!open));
    openButton.setAttribute("aria-expanded",String(open));
    backdrop.hidden = !open;
    document.body.classList.toggle("menu-open",open);
    if(open) closeButton.focus();
  };
  openButton.addEventListener("click",() => setOpen(true));
  closeButton.addEventListener("click",() => setOpen(false));
  backdrop.addEventListener("click",() => setOpen(false));
  panel.querySelectorAll("a").forEach(link => link.addEventListener("click",() => setOpen(false)));
  document.addEventListener("keydown",event => {if(event.key === "Escape") setOpen(false)});
  setOpen(false);
}

function setupTiers(){
  document.querySelectorAll(".tier-button").forEach(button => button.addEventListener("click",() => {
    const card = button.closest(".tier-card");
    const open = card.classList.toggle("open");
    button.setAttribute("aria-expanded",String(open));
  }));
}

function setupProposal(){
  document.querySelectorAll(".proposal-link").forEach(link => {
    if(CONFIG.proposalUrl && CONFIG.proposalUrl !== "#"){
      link.href = CONFIG.proposalUrl;
    }else{
      link.addEventListener("click",event => {
        event.preventDefault();
        alert("Proposal PDF is not configured yet. Add the PDF path to CONFIG.proposalUrl in script.js.");
      });
    }
  });
}

function setupCountdown(){
  if(!CONFIG.eventDate) return;
  const countdown = document.querySelector("#countdown");
  const target = new Date(CONFIG.eventDate);
  if(Number.isNaN(target.getTime())) return;
  countdown.hidden = false;
  const update = () => {
    const distance = target - new Date();
    if(distance <= 0){countdown.textContent = "EVENT STARTED";return}
    const days = Math.floor(distance / 86400000);
    const hours = Math.floor((distance % 86400000) / 3600000);
    const minutes = Math.floor((distance % 3600000) / 60000);
    countdown.textContent = `${days}D : ${String(hours).padStart(2,"0")}H : ${String(minutes).padStart(2,"0")}M`;
  };
  update();
  setInterval(update,60000);
}

function setupReveal(){
  const items = document.querySelectorAll(".reveal");
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){items.forEach(item => item.classList.add("visible"));return}
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting){entry.target.classList.add("visible");if(entry.target.classList.contains("racing-divider")) entry.target.classList.add("revealed");observer.unobserve(entry.target)}
  }),{threshold:.12});
  items.forEach(item => {
    const rect = item.getBoundingClientRect();
    if(rect.top < window.innerHeight && rect.bottom > 0){
      item.classList.add("visible");
    }else{
      observer.observe(item);
    }
  });
}

function setupStaggerAndDividers(){
  const targets = document.querySelectorAll(".racing-divider,.tier-grid,.partner-card-grid,.category-list,.benefit-grid,.contact-grid,.company-grid");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      entry.target.classList.add("revealed","is-staggered","stagger-grid");
      observer.unobserve(entry.target);
    });
  },{threshold:.12});
  targets.forEach(target => observer.observe(target));
}

function setupScrollProgress(){
  const bar = document.querySelector(".scroll-progress span");
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${Math.min(1,Math.max(0,progress))})`;
  };
  window.addEventListener("scroll",update,{passive:true});
  update();
}

function setupBudgetAnimation(){
  const panel = document.querySelector(".budget-panel");
  if(!panel) return;
  let animated = false;
  const animate = () => {
    if(animated) return;
    animated = true;
    panel.classList.add("is-visible");
    panel.querySelectorAll(".bar-row").forEach((row,index) => {
      const bar = row.querySelector(".bar-track i");
      bar.style.setProperty("--bar-width",bar.dataset.barWidth);
      const stat = row.querySelector("[data-stat]");
      const target = Number(stat.dataset.stat);
      const start = Date.now();
      const duration = 900;
      setTimeout(() => {
        const timer = setInterval(() => {
          const progress = Math.min(1,(Date.now()-start)/duration);
          const eased = 1-Math.pow(1-progress,3);
          stat.textContent = `${(target*eased).toFixed(1)}%`;
          if(progress >= 1) clearInterval(timer);
        },16);
      },index*45);
    });
  };
  const rect = panel.getBoundingClientRect();
  if(rect.top < window.innerHeight && rect.bottom > 0) animate();
  const checkInView = () => {
    const current = panel.getBoundingClientRect();
    if(current.top < window.innerHeight*.9 && current.bottom > 80) animate();
  };
  window.addEventListener("scroll",checkInView,{passive:true});
  checkInView();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){animate();observer.unobserve(panel)}
    });
  },{threshold:.08,rootMargin:"0px 0px -5% 0px"});
  observer.observe(panel);
}

function setupTimelineAnimation(){
  const timeline = document.querySelector(".timeline");
  if(!timeline) return;
  let ticking = false;
  const update = () => {
    const rect = timeline.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = Math.min(1,Math.max(0,(viewport*.7-rect.top)/(rect.height+viewport*.35)));
    timeline.style.setProperty("--timeline-progress",progress);
    timeline.querySelectorAll(".timeline-item").forEach((item,index) => {
      const itemRect = item.getBoundingClientRect();
      if(itemRect.left < viewport*.82) item.classList.add("is-passed");
    });
    ticking = false;
  };
  window.addEventListener("scroll",() => {
    if(!ticking){requestAnimationFrame(update);ticking=true}
  },{passive:true});
  update();
}

function setupParallax(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer:fine)").matches) return;
  const photoSelectors = ".hero-media,.split-image,.benefit-image,.reach-visual,.cad-placeholder";
  let ticking = false;
  const update = () => {
    document.querySelectorAll(photoSelectors).forEach((element,index) => {
      const rect = element.getBoundingClientRect();
      if(rect.bottom < 0 || rect.top > window.innerHeight) return;
      const offset = (window.innerHeight/2-(rect.top+rect.height/2))*-.018;
      if(element.classList.contains("hero-media")){
        element.style.transform = `scale(1.03) translateY(${offset*.7}px)`;
      }else{
        element.style.backgroundPosition = `center calc(50% + ${offset}px)`;
      }
    });
    ticking=false;
  };
  window.addEventListener("scroll",() => {
    if(!ticking){requestAnimationFrame(update);ticking=true}
  },{passive:true});
  update();
}

function setupCursor(){
  const fine = window.matchMedia("(pointer:fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!fine || reduced) return;
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  const ringLabel = ring.querySelector("span");
  document.body.classList.add("custom-cursor");
  let mouseX = innerWidth/2,mouseY=innerHeight/2,ringX=mouseX,ringY=mouseY;
  document.addEventListener("mousemove",event => {
    mouseX=event.clientX;mouseY=event.clientY;
    dot.style.transform=`translate(${mouseX}px,${mouseY}px) translate(-50%,-50%)`;
  },{passive:true});
  const animate = () => {
    ringX+=(mouseX-ringX)*.16;ringY+=(mouseY-ringY)*.16;
    ring.style.transform=`translate(${ringX}px,${ringY}px) translate(-50%,-50%)`;
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  const interactive = "a, button, [role='button']";
  document.querySelectorAll(interactive).forEach(element => {
    element.addEventListener("mouseenter",() => {
      ring.classList.add("is-active");
      ringLabel.textContent="";
      const text=(element.textContent||"").toUpperCase();
      if(/PROPOSAL|OPEN/.test(text)) ringLabel.textContent="OPEN";
      else if(/EXPLORE|PARTNER/.test(text)) ringLabel.textContent="EXPLORE";
      else if(element.tagName==="A") ringLabel.textContent="VIEW";
      if(ringLabel.textContent) ring.classList.add("is-label");
    });
    element.addEventListener("mouseleave",() => {
      ring.classList.remove("is-active","is-label");ringLabel.textContent="";
    });
  });
  document.querySelectorAll(".button-red,.menu-button,.back-top").forEach(element => {
    element.addEventListener("mousemove",event => {
      const rect=element.getBoundingClientRect();
      const x=event.clientX-(rect.left+rect.width/2);
      const y=event.clientY-(rect.top+rect.height/2);
      element.style.transform=`translate(${x*.08}px,${y*.12}px)`;
    });
    element.addEventListener("mouseleave",() => {element.style.transform=""});
  });
  document.querySelectorAll(".tier-card").forEach(card => {
    card.addEventListener("mousemove",event => {
      if(innerWidth<1000) return;
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-(rect.left+rect.width/2))/rect.width;
      const y=(event.clientY-(rect.top+rect.height/2))/rect.height;
      card.style.transform=`perspective(900px) rotateY(${x*3}deg) rotateX(${y*-3}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave",() => {card.style.transform=""});
  });
}

renderData();
setupMenu();
setupTiers();
setupProposal();
setupCountdown();
setupReveal();
setupStaggerAndDividers();
setupScrollProgress();
setupBudgetAnimation();
setupTimelineAnimation();
setupParallax();
setupCursor();
