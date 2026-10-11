/*!
 * The Chosen Scorecard - embeddable quiz widget for emnowland.com.au
 * Self-mounts into <div id="chosen-scorecard"></div>. Vanilla JS, no dependencies.
 * Source of truth for copy, scoring and flow: chosen-scorecard-prototype.html
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------------
  // CONFIG - fill in real values before release. See README.md.
  // ---------------------------------------------------------------------
  var RRSC_CONFIG = {
    kitApiKey: "-Kae07o3EddJW-dtaDeOCQ",
    kitFormId: "9689426",
    stageTags: { Raw: 21217041, Formed: 21217045, Refined: 21217051, Ignited: 21217052, Chosen: 21217056 }, // Kit tag IDs
    debug: false
  };

  // ---------------------------------------------------------------------
  // COPY + SCORING DATA - ported verbatim from the prototype.
  // Option order is top to bottom; scored 3, 2, 1, 0 in that order.
  // {, name} is replaced with ", <first name>" (or removed) at render time.
  // ---------------------------------------------------------------------
  var QS = [
    ["If a right-fit client landed on your website today, how quickly could they say who you're for and why you're different?",
     ["Within seconds. It's explicit on the first screen.", "They'd get there after some reading.", "They'd know what we do, but not why us.", "Honestly, they'd struggle."]],
    ["Where does most of your new work come from?",
     ["A healthy mix: referrals, content, inbound enquiry.", "Mostly referrals, with some inbound starting to build.", "Almost entirely referrals.", "It's slowed everywhere and I'm not sure why."]],
    ["Think about your last five enquiries{, name}. How many were the kind of client you actually want?",
     ["All or nearly all of them.", "About half.", "One or two.", "I can't remember the last right-fit enquiry."]],
    ["If we asked your best client why they chose you over the alternatives, what would they say?",
     ["They'd name something specific that only we do.", "They'd say we came recommended.", "They'd say we seemed professional and trustworthy.", "I genuinely don't know."]],
    ["Every client has a moment of doubt before they hire. Do you know what yours is?",
     ["Yes, and our messaging speaks to it directly.", "I have a rough sense of it.", "I've never thought about it that way.", "No idea."]],
    ["How do conversations about price usually go?",
     ["Smoothly. The value is framed before the number arrives.", "Some pushback, and we can usually justify it.", "We discount more often than we'd like.", "We win and lose mostly on price."]],
    ["When you lose work you wanted, why does it usually happen?",
     ["We rarely lose the work we actually want.", "A competitor was cheaper.", "The client 'went another way' and we never find out why.", "We usually don't even know we were being compared."]],
    ["Does your website say anything your three closest competitors couldn't also say?",
     ["Yes. Whole sections could only be us.", "A few lines here and there.", "It's mostly interchangeable, if I'm honest.", "I've never looked at it that way."]],
    ["How does your marketing content get made?",
     ["From a documented strategy built on how our clients decide.", "A loose plan we mostly stick to.", "In bursts, when someone has time.", "There's not much getting made."]],
    ["If you doubled your marketing spend tomorrow, what would happen?",
     ["More of the right clients. The message works, spend is fuel.", "More enquiries, probably the same mixed quality.", "Honestly, I'm not sure it would change much.", "We wouldn't know where to put it."]],
    ["What happens after a great client result?",
     ["It's captured as a case study or testimonial and put to work.", "We sometimes get a testimonial.", "It lives in our heads and nowhere else.", "Nothing, we move to the next job."]],
    ["Last one{, name}. Do the words on your website sound like you on your best day, or like a business trying to sound like a business?",
     ["Like us. Clients have said so.", "Close, but not quite.", "Generic but professional.", "I avoid sending people there."]]
  ];

  var STAGES = [
    { name: "Raw", band: [0, 8], sub: "Stage one of five on the Forge line",
      read: ["Nothing here says the work is bad. It almost never is at this stage. What it says is that everything around the work is undefined: who it's for, why you over the alternatives, and what a client should feel certain about before they call.", "Right now your growth depends entirely on people who already know you, because a stranger has nothing to hold onto."],
      week: "Write one sentence that names who you're for and the moment they need you. Not a tagline. A test. If you can't write it, that's the finding." },
    { name: "Formed", band: [9, 15], sub: "Stage two of five on the Forge line",
      read: ["The pieces exist: you can talk about what you do, there's a website, work comes in. What's missing is coherence. The website says what you do without saying why you, referrals arrive pre-sold while strangers bounce, and price conversations are harder than your work deserves.", "The gap isn't effort. It's that the pieces were built one at a time, each answering a different question."],
      week: "Ask three past clients one question, “what made you choose us?”, and write down their exact words. The distance between their answer and your homepage is your positioning gap, measured." },
    { name: "Refined", band: [16, 23], sub: "Stage three of five on the Forge line",
      read: ["The most frustrating stage on the line: you know exactly what makes you different, and your market doesn't. The thinking is clear on the inside and hasn't made it to the outside.", "The usual symptoms: enquiries that are close but not quite right, losing work to businesses you know you're better than, and a website that undersells what actually happens when someone hires you."],
      week: "Put your homepage's first screen next to the way your best client describes you. If the client's version is sharper, and at this stage it almost always is, that's the leak." },
    { name: "Ignited", band: [24, 30], sub: "Stage four of five on the Forge line",
      read: ["The positioning works: right-fit enquiries arrive, price conversations hold, you win the work you want. What's missing is compounding.", "Results leave with the client instead of being captured, referrals happen instead of being engineered, and the brand grows about as fast as your personal capacity and no faster."],
      week: "Capture one testimonial with a number in it. Fifteen minutes on a wrap call. That single asset works harder than a month of posting." },
    { name: "Chosen", band: [31, 36], sub: "Stage five of five. The one the methodology is named for",
      read: ["You're the brand people pick before price enters the conversation. Genuinely rare, and worth saying plainly.", "The job from here isn't fixing. It's protecting what makes you chosen while you scale, because dilution is quiet and it starts exactly when things are going well: a broader audience here, a hire who softens the voice there."],
      week: "Write down the three things a client would miss most if you disappeared. That list is what every future decision has to protect." }
  ];

  // ---------------------------------------------------------------------
  // CSS - every class prefixed rrsc-, every rule scoped under #chosen-scorecard.
  // Explicit values on box-sizing, line-height, font-family and margins so
  // the host page's global styles (Webflow's in particular) can't leak in.
  // ---------------------------------------------------------------------
  // Every declaration below carries !important. That is not normal practice,
  // but this stylesheet has to survive an arbitrary, unknown Webflow page
  // that may set its own global rules (including !important ones) on the
  // exact elements we use. Plain specificity can lose to a host !important;
  // matching it is the only reliable way to guarantee isolation.
  var CSS = [
    "#chosen-scorecard {",
    "  --rrsc-paper: #F4F5FA; --rrsc-tint: #E6E9FF; --rrsc-blue: #2B3BFF; --rrsc-orange: #FF6B1F;",
    "  --rrsc-ink: #0D1024; --rrsc-muted: #555B7A; --rrsc-line: rgba(13,16,36,.14);",
    "  --rrsc-display: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; --rrsc-body: 'Figtree', system-ui, sans-serif;",
    "  --rrsc-serif: 'Castoro', Georgia, serif; --rrsc-mono: 'JetBrains Mono', ui-monospace, monospace;",
    "  background: var(--rrsc-paper) !important; color: var(--rrsc-ink) !important;",
    "  font-family: var(--rrsc-body) !important; font-size: 17px !important; line-height: 1.6 !important;",
    "  text-align: left !important;",
    "}",
    "#chosen-scorecard, #chosen-scorecard * { margin: 0 !important; padding: 0 !important; box-sizing: border-box !important; text-decoration: none !important; text-shadow: none !important; float: none !important; list-style: none !important; }",
    "#chosen-scorecard p, #chosen-scorecard span, #chosen-scorecard div, #chosen-scorecard section, #chosen-scorecard label, #chosen-scorecard button, #chosen-scorecard input { line-height: 1.6 !important; font-family: var(--rrsc-body) !important; font-size: 17px !important; font-weight: 400 !important; text-transform: none !important; border-radius: 0 !important; letter-spacing: 0 !important; }",
    "#chosen-scorecard .rrsc-wrap { max-width: 640px !important; margin: 0 auto !important; padding: 28px 22px 80px !important; }",
    "#chosen-scorecard .rrsc-label { font-family: var(--rrsc-mono) !important; font-size: 11px !important; font-weight: 500 !important; letter-spacing: .16em !important; text-transform: uppercase !important; color: var(--rrsc-blue) !important; margin: 0 !important; padding: 0 !important; }",
    "#chosen-scorecard .rrsc-header { display: flex !important; justify-content: space-between !important; align-items: baseline !important; padding-bottom: 22px !important; margin: 0 !important; }",
    "#chosen-scorecard .rrsc-wordmark { font-family: var(--rrsc-display) !important; font-variation-settings: 'wdth' 84 !important; font-weight: 800 !important; font-size: 22px !important; color: var(--rrsc-ink) !important; letter-spacing: -.03em !important; line-height: 1 !important; }",
    "#chosen-scorecard .rrsc-wordmark .rrsc-accent { font-family: var(--rrsc-display) !important; font-weight: 800 !important; font-size: 22px !important; color: var(--rrsc-orange) !important; line-height: 1 !important; }",
    "#chosen-scorecard .rrsc-forge-line { margin: 6px 0 40px !important; }",
    "#chosen-scorecard .rrsc-forge-track { position: relative !important; height: 4px !important; background: var(--rrsc-tint) !important; border-radius: 999px !important; overflow: hidden !important; }",
    "#chosen-scorecard .rrsc-forge-fill { position: absolute !important; left: 0 !important; top: 0 !important; height: 4px !important; background: var(--rrsc-orange) !important; width: 0% !important; transition: width .5s cubic-bezier(.4,0,.2,1) !important; }",
    "#chosen-scorecard .rrsc-forge-stages { display: flex !important; justify-content: space-between !important; margin-top: 9px !important; }",
    "#chosen-scorecard .rrsc-forge-stages .rrsc-st { font-family: var(--rrsc-mono) !important; font-size: 9.5px !important; letter-spacing: .14em !important; text-transform: uppercase !important; color: var(--rrsc-muted) !important; opacity: .6 !important; transition: opacity .4s, color .4s !important; }",
    "#chosen-scorecard .rrsc-forge-stages .rrsc-st.rrsc-lit { opacity: 1 !important; color: var(--rrsc-blue) !important; }",
    "#chosen-scorecard .rrsc-screen { display: none !important; animation: rrsc-rise .45s cubic-bezier(.2,.7,.3,1) !important; }",
    "#chosen-scorecard .rrsc-screen.rrsc-on { display: block !important; }",
    "@keyframes rrsc-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }",
    "@media (prefers-reduced-motion: reduce) { #chosen-scorecard .rrsc-screen { animation: none !important; } #chosen-scorecard .rrsc-forge-fill { transition: none !important; } }",
    "#chosen-scorecard h1 { font-family: var(--rrsc-display) !important; font-variation-settings: 'wdth' 84 !important; font-weight: 700 !important; font-size: clamp(36px, 7vw, 52px) !important; line-height: 1.04 !important; letter-spacing: -.025em !important; color: var(--rrsc-ink) !important; margin: 14px 0 20px !important; }",
    "#chosen-scorecard h1 em { font-family: var(--rrsc-serif) !important; font-style: italic !important; font-weight: 400 !important; letter-spacing: 0 !important; color: var(--rrsc-ink) !important; background: linear-gradient(transparent 58%, var(--rrsc-orange) 58% 92%, transparent 92%) !important; padding: 0 .06em !important; }",
    "#chosen-scorecard h2 { font-family: var(--rrsc-display) !important; font-variation-settings: 'wdth' 84 !important; font-weight: 700 !important; font-size: clamp(28px, 5.4vw, 38px) !important; line-height: 1.08 !important; letter-spacing: -.02em !important; color: var(--rrsc-ink) !important; margin: 12px 0 16px !important; }",
    "#chosen-scorecard .rrsc-intro p { margin-bottom: 16px !important; max-width: 54ch !important; }",
    "#chosen-scorecard .rrsc-small { font-size: 14.5px !important; color: var(--rrsc-muted) !important; }",
    "#chosen-scorecard .rrsc-field-label { display: block !important; font-family: var(--rrsc-mono) !important; font-size: 11px !important; font-weight: 500 !important; letter-spacing: .14em !important; text-transform: uppercase !important; color: var(--rrsc-ink) !important; margin: 26px 0 8px !important; }",
    "#chosen-scorecard .rrsc-input { width: 100% !important; max-width: 380px !important; display: block !important; padding: 14px 16px !important; border: 1.5px solid var(--rrsc-line) !important; border-radius: 10px !important; background: #fff !important; font-family: var(--rrsc-body) !important; font-size: 17px !important; color: var(--rrsc-ink) !important; margin: 0 !important; }",
    "#chosen-scorecard .rrsc-input:focus { border-color: var(--rrsc-blue) !important; }",
    "#chosen-scorecard .rrsc-input:focus-visible { outline: 3px solid var(--rrsc-tint) !important; outline-offset: 1px !important; }",
    "#chosen-scorecard .rrsc-btn { display: inline-block !important; border: none !important; cursor: pointer !important; background: var(--rrsc-orange) !important; color: var(--rrsc-ink) !important; font-family: var(--rrsc-mono) !important; font-size: 13px !important; font-weight: 500 !important; letter-spacing: .12em !important; text-transform: uppercase !important; padding: 17px 28px !important; margin-top: 26px !important; transition: background .2s, color .2s, transform .15s !important; }",
    "#chosen-scorecard .rrsc-btn:hover { background: var(--rrsc-blue) !important; color: #fff !important; }",
    "#chosen-scorecard .rrsc-btn:focus-visible { outline: 3px solid var(--rrsc-blue) !important; outline-offset: 3px !important; }",
    "#chosen-scorecard .rrsc-btn:active { transform: translateY(1px) !important; }",
    "#chosen-scorecard .rrsc-btn:disabled { opacity: .55 !important; cursor: default !important; }",
    "#chosen-scorecard .rrsc-btn.rrsc-ghost { background: transparent !important; color: var(--rrsc-ink) !important; border: 1.5px solid var(--rrsc-ink) !important; }",
    "#chosen-scorecard .rrsc-btn.rrsc-ghost:hover { background: var(--rrsc-ink) !important; color: #fff !important; }",
    "#chosen-scorecard .rrsc-qcount { margin-bottom: 14px !important; display: block !important; }",
    "#chosen-scorecard .rrsc-qtext { font-family: var(--rrsc-display) !important; font-variation-settings: 'wdth' 84 !important; font-weight: 700 !important; font-size: clamp(25px, 5vw, 34px) !important; line-height: 1.12 !important; letter-spacing: -.02em !important; color: var(--rrsc-ink) !important; margin-bottom: 30px !important; min-height: 2.3em !important; }",
    "#chosen-scorecard .rrsc-opts { display: flex !important; flex-direction: column !important; gap: 12px !important; }",
    "#chosen-scorecard .rrsc-opt { text-align: left !important; cursor: pointer !important; background: #fff !important; border: 1.5px solid var(--rrsc-line) !important; border-radius: 12px !important; padding: 17px 19px !important; font-family: var(--rrsc-body) !important; font-size: 16.5px !important; font-weight: 500 !important; line-height: 1.45 !important; color: var(--rrsc-ink) !important; transition: border-color .15s, transform .12s, background .15s !important; width: 100% !important; margin: 0 !important; }",
    "#chosen-scorecard .rrsc-opt:hover { border-color: var(--rrsc-blue) !important; background: var(--rrsc-tint) !important; transform: translateX(4px) !important; }",
    "#chosen-scorecard .rrsc-opt:focus-visible { outline: 3px solid var(--rrsc-blue) !important; outline-offset: 2px !important; }",
    "#chosen-scorecard .rrsc-back { background: none !important; border: none !important; cursor: pointer !important; margin-top: 26px !important; font-family: var(--rrsc-mono) !important; font-size: 11px !important; letter-spacing: .12em !important; text-transform: uppercase !important; color: var(--rrsc-muted) !important; }",
    "#chosen-scorecard .rrsc-back:hover { color: var(--rrsc-blue) !important; }",
    "#chosen-scorecard .rrsc-back:focus-visible { outline: 3px solid var(--rrsc-blue) !important; outline-offset: 2px !important; }",
    "#chosen-scorecard .rrsc-stage-name { display: table !important; font-family: var(--rrsc-serif) !important; font-weight: 400 !important; font-style: italic !important; font-size: clamp(56px, 12vw, 88px) !important; line-height: 1.05 !important; color: var(--rrsc-ink) !important; background: linear-gradient(transparent 58%, var(--rrsc-orange) 58% 90%, transparent 90%) !important; padding: 0 .06em !important; margin: 8px 0 10px !important; }",
    "#chosen-scorecard .rrsc-stage-sub { font-size: 15px !important; color: var(--rrsc-muted) !important; margin-bottom: 28px !important; }",
    "#chosen-scorecard .rrsc-read p { margin-bottom: 16px !important; max-width: 56ch !important; }",
    "#chosen-scorecard .rrsc-thisweek { background: #fff !important; border-left: 4px solid var(--rrsc-orange) !important; border-radius: 0 12px 12px 0 !important; padding: 18px 20px !important; margin: 26px 0 !important; }",
    "#chosen-scorecard .rrsc-thisweek .rrsc-label { display: block !important; margin-bottom: 6px !important; }",
    "#chosen-scorecard .rrsc-confirm { background: var(--rrsc-tint) !important; color: var(--rrsc-ink) !important; border-radius: 16px !important; padding: 26px !important; margin-top: 38px !important; }",
    "#chosen-scorecard .rrsc-confirm p { color: var(--rrsc-ink) !important; font-size: 15.5px !important; margin-top: 10px !important; max-width: 50ch !important; }",
    "#chosen-scorecard .rrsc-confirm strong { font-weight: 700 !important; color: var(--rrsc-ink) !important; font-size: inherit !important; }",
    "#chosen-scorecard .rrsc-fineprint { font-size: 12.5px !important; color: var(--rrsc-muted) !important; margin-top: 12px !important; }"
  ].join("\n");

  // ---------------------------------------------------------------------
  // Font loading - skip if the host page already loads these families.
  // ---------------------------------------------------------------------
  function ensureFonts() {
    var links = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
    var combined = "";
    for (var i = 0; i < links.length; i++) combined += links[i].href;
    var hasAll = /Bricolage/i.test(combined) && /Castoro/i.test(combined) && /Figtree/i.test(combined) && /JetBrains/i.test(combined);
    if (hasAll) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Castoro:ital@0;1&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap";
    document.head.appendChild(link);
  }

  function injectStyles() {
    if (document.getElementById("rrsc-styles")) return;
    var style = document.createElement("style");
    style.id = "rrsc-styles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------
  // Analytics - push to window.dataLayer if the host page has one.
  // ---------------------------------------------------------------------
  function pushEvent(event, data) {
    if (!window.dataLayer) return;
    var payload = { event: event };
    for (var k in data) payload[k] = data[k];
    window.dataLayer.push(payload);
  }

  // ---------------------------------------------------------------------
  // Widget
  // ---------------------------------------------------------------------
  function mount(container) {
    var idx = 0;
    var answers = [];
    var firstName = "";
    var capturedEmail = "";
    var startedFired = false;
    var submitting = false;

    container.innerHTML =
      '<div class="rrsc-wrap">' +
        '<header class="rrsc-header">' +
          '<div class="rrsc-wordmark">em nowland<span class="rrsc-accent">.</span></div>' +
          '<div class="rrsc-label">The Chosen Scorecard</div>' +
        '</header>' +
        '<div class="rrsc-forge-line" aria-hidden="true">' +
          '<div class="rrsc-forge-track"><div class="rrsc-forge-fill" id="rrsc-fill"></div></div>' +
          '<div class="rrsc-forge-stages">' +
            '<span class="rrsc-st" data-st="0">Raw</span>' +
            '<span class="rrsc-st" data-st="1">Formed</span>' +
            '<span class="rrsc-st" data-st="2">Refined</span>' +
            '<span class="rrsc-st" data-st="3">Ignited</span>' +
            '<span class="rrsc-st" data-st="4">Chosen</span>' +
          '</div>' +
        '</div>' +
        '<section class="rrsc-screen rrsc-on rrsc-intro" id="rrsc-s-intro">' +
          '<span class="rrsc-label">Twelve questions · About three minutes</span>' +
          '<h1>Does your ideal client actually know <em>why</em> to choose you?</h1>' +
          "<p>Most service businesses aren't struggling to get seen. They're struggling to be understood. This scorecard finds where your positioning leaks, and places your brand at one of the five Forge stages.</p>" +
          '<p class="rrsc-small">Answer honestly. The result is only useful if the answers are true.</p>' +
          '<label class="rrsc-field-label" for="rrsc-fname">First, what should I call you?</label>' +
          '<input type="text" id="rrsc-fname" class="rrsc-input" placeholder="First name" autocomplete="given-name" aria-label="First name">' +
          '<button type="button" class="rrsc-btn" id="rrsc-start-btn">Start the scorecard</button>' +
        '</section>' +
        '<section class="rrsc-screen" id="rrsc-s-q">' +
          '<span class="rrsc-label rrsc-qcount" id="rrsc-qcount"></span>' +
          '<div class="rrsc-qtext" id="rrsc-qtext"></div>' +
          '<div class="rrsc-opts" id="rrsc-opts"></div>' +
          '<button type="button" class="rrsc-back" id="rrsc-backbtn">← Previous question</button>' +
        '</section>' +
        '<section class="rrsc-screen" id="rrsc-s-email">' +
          "<span class=\"rrsc-label\">That's all twelve</span>" +
          '<h2 id="rrsc-emailhead">Where should I send your result?</h2>' +
          "<p>Your stage shows on screen straight away. The email version is the full one-page read: where the leak is, what it's costing, and the order to fix it in. Yours to keep.</p>" +
          '<label class="rrsc-field-label" for="rrsc-email">Email</label>' +
          '<input type="email" id="rrsc-email" class="rrsc-input" placeholder="you@yourbusiness.com.au" autocomplete="email" aria-label="Email address">' +
          '<button type="button" class="rrsc-btn" id="rrsc-submit-btn">Show my result</button>' +
          '<p class="rrsc-small" style="margin-top:20px;">Insights when there\'s something worth saying. Unsubscribe anytime. No countdown timers, ever.</p>' +
        '</section>' +
        '<section class="rrsc-screen" id="rrsc-s-result">' +
          '<span class="rrsc-label" id="rrsc-resultlabel">Your brand is at</span>' +
          '<div class="rrsc-stage-name" id="rrsc-stagename"></div>' +
          '<div class="rrsc-stage-sub" id="rrsc-stagesub"></div>' +
          '<div class="rrsc-read" id="rrsc-read"></div>' +
          '<div class="rrsc-thisweek">' +
            '<span class="rrsc-label">This week</span>' +
            '<div id="rrsc-thisweek"></div>' +
          '</div>' +
          '<div class="rrsc-confirm" id="rrsc-confirm"></div>' +
          '<button type="button" class="rrsc-btn rrsc-ghost" id="rrsc-restart-btn" style="margin-top:28px;">Take it again</button>' +
        '</section>' +
      '</div>';

    var fillEl = container.querySelector("#rrsc-fill");
    var stEls = container.querySelectorAll(".rrsc-st");
    var fnameEl = container.querySelector("#rrsc-fname");
    var emailEl = container.querySelector("#rrsc-email");
    var qcountEl = container.querySelector("#rrsc-qcount");
    var qtextEl = container.querySelector("#rrsc-qtext");
    var optsEl = container.querySelector("#rrsc-opts");
    var backbtnEl = container.querySelector("#rrsc-backbtn");
    var emailheadEl = container.querySelector("#rrsc-emailhead");
    var submitBtnEl = container.querySelector("#rrsc-submit-btn");
    var resultlabelEl = container.querySelector("#rrsc-resultlabel");
    var stagenameEl = container.querySelector("#rrsc-stagename");
    var stagesubEl = container.querySelector("#rrsc-stagesub");
    var readEl = container.querySelector("#rrsc-read");
    var thisweekEl = container.querySelector("#rrsc-thisweek");
    var confirmEl = container.querySelector("#rrsc-confirm");

    function personalise(text) {
      return text.replace("{, name}", firstName ? ", " + firstName : "");
    }

    function show(id) {
      var screens = container.querySelectorAll(".rrsc-screen");
      for (var i = 0; i < screens.length; i++) screens[i].classList.remove("rrsc-on");
      var el = container.querySelector("#" + id);
      el.classList.remove("rrsc-on");
      void el.offsetWidth;
      el.classList.add("rrsc-on");
      if (container.scrollIntoView) container.scrollIntoView({ block: "start" });
    }

    function setFill(pct, litStage) {
      fillEl.style.width = pct + "%";
      for (var i = 0; i < stEls.length; i++) {
        var st = stEls[i];
        var isLit = litStage !== null && Number(st.dataset.st) <= litStage;
        st.classList.toggle("rrsc-lit", isLit);
      }
    }

    function computeResult() {
      var total = 0;
      for (var i = 0; i < answers.length; i++) total += answers[i];
      var stageIndex = 0;
      for (var s = 0; s < STAGES.length; s++) {
        if (total >= STAGES[s].band[0] && total <= STAGES[s].band[1]) { stageIndex = s; break; }
      }
      return { total: total, stageIndex: stageIndex, stage: STAGES[stageIndex] };
    }

    function renderQ() {
      qcountEl.textContent = "Question " + String(idx + 1).padStart(2, "0") + " / 12";
      qtextEl.textContent = personalise(QS[idx][0]);
      optsEl.innerHTML = "";
      QS[idx][1].forEach(function (t, oi) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rrsc-opt";
        btn.textContent = t;
        btn.addEventListener("click", function () { answer(3 - oi); });
        optsEl.appendChild(btn);
      });
      backbtnEl.style.visibility = idx === 0 ? "hidden" : "visible";
      setFill((idx / 12) * 100, null);
      if (idx === 0 && !startedFired) {
        startedFired = true;
        pushEvent("rrsc_started", {});
      }
    }

    function start() {
      firstName = fnameEl.value.trim().split(" ")[0] || "";
      idx = 0;
      answers = [];
      capturedEmail = "";
      startedFired = false;
      renderQ();
      show("rrsc-s-q");
    }

    function answer(score) {
      answers[idx] = score;
      idx++;
      if (idx < QS.length) {
        renderQ();
      } else {
        var res = computeResult();
        pushEvent("rrsc_completed", { score: res.total, stage: res.stage.name });
        emailScreen();
      }
    }

    function goBack() {
      if (idx > 0) { idx--; renderQ(); }
    }

    function emailScreen() {
      emailheadEl.textContent = firstName ? "Where should I send your result, " + firstName + "?" : "Where should I send your result?";
      setFill(100, null);
      submitBtnEl.disabled = false;
      submitBtnEl.textContent = "Show my result";
      show("rrsc-s-email");
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function submitEmail() {
      if (submitting) return;
      var em = emailEl.value.trim();
      if (!isValidEmail(em)) {
        emailEl.focus();
        return;
      }
      submitting = true;
      capturedEmail = em;
      submitBtnEl.disabled = true;
      submitBtnEl.textContent = "Sending…";
      var res = computeResult();
      sendToKit(em, res);
      renderResult(res);
      submitting = false;
    }

    function sendToKit(email, res) {
      var stageName = res.stage.name;
      var body = {
        api_key: RRSC_CONFIG.kitApiKey,
        email: email,
        first_name: firstName,
        fields: { forge_stage: stageName, forge_score: res.total },
        tags: [RRSC_CONFIG.stageTags[stageName]]
      };
      fetch("https://api.convertkit.com/v3/forms/" + RRSC_CONFIG.kitFormId + "/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })
        .then(function (r) {
          if (!r.ok) throw new Error("Kit subscribe responded with status " + r.status);
          return r.json();
        })
        .then(function () {
          pushEvent("rrsc_captured", { stage: stageName });
        })
        .catch(function (err) {
          if (RRSC_CONFIG.debug) console.error("[RRSC] Kit submission failed:", err);
        });
    }

    function renderResult(res) {
      var st = res.stage;
      var stageIndex = res.stageIndex;
      resultlabelEl.textContent = (firstName ? firstName + ", your" : "Your") + " brand is at";
      stagenameEl.textContent = st.name;
      stagesubEl.textContent = st.sub + " · score " + res.total + " of 36";
      readEl.innerHTML = st.read.map(function (t) { return "<p>" + t + "</p>"; }).join("");
      thisweekEl.textContent = st.week;
      confirmEl.innerHTML = '<span class="rrsc-label">On its way</span><p></p>';
      var confirmP = confirmEl.querySelector("p");
      var emailStrong = document.createElement("strong");
      emailStrong.textContent = capturedEmail;
      confirmP.appendChild(document.createTextNode("The full one-page read for " + st.name + " is heading to "));
      confirmP.appendChild(emailStrong);
      confirmP.appendChild(document.createTextNode(". If it’s not there in a few minutes, check the folder emails go to die in."));
      setFill(((stageIndex + 1) / 5) * 100, stageIndex);
      show("rrsc-s-result");
    }

    function restart() {
      setFill(0, null);
      show("rrsc-s-intro");
    }

    container.querySelector("#rrsc-start-btn").addEventListener("click", start);
    backbtnEl.addEventListener("click", goBack);
    submitBtnEl.addEventListener("click", submitEmail);
    container.querySelector("#rrsc-restart-btn").addEventListener("click", restart);
  }

  function init() {
    var container = document.getElementById("chosen-scorecard");
    if (!container) return;
    ensureFonts();
    injectStyles();
    mount(container);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
