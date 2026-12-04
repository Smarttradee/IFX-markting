/* =================== SETTINGS: fill these in =================== */
    const CONFIG = {
      BRAND: 'MT5 Registered Broker',
      SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfycbyaeVDO9LDtbH6PVZfFHBBZj62T286Z3AQuUE7sI0MzyV_CBGU78ZHc_5-qb-dFZJpy/exec',   // Google Apps Script web app URL (Deploy → Web app). Empty = nothing is sent to the sheets.
      POPUP_DELAY_MS: 100,     // popup opens after 0.1 second
      YOUTUBE_EMBED: '',       // paste your YouTube embed code (<iframe ...>) or the video link here. Same video for everyone.

      // Calendar settings (all times are India time, Asia/Kolkata)
      SLOT_START: '10:00',     // first slot
      SLOT_END: '19:00',       // last slot must finish by this time
      SLOT_MINUTES: 30,        // gap between slots
      DAYS_AHEAD: 14,          // how many days ahead people can book
      OFF_DAYS: [0],           // 0 = Sunday, 6 = Saturday. [] = open every day
      MIN_NOTICE_MIN: 60       // today's slots must be at least this many minutes from now
    };
    /* =============================================================== */

    const B = CONFIG.BRAND;
    const TYPES = [
      {
        v: 'algo', main: true, label: 'I run an algo-trading business', name: 'Algo-trading business', script: 'E', def: 'rs', head: 'Here is how algo businesses earn with ' + B,
        q2: ['Which platform does your algo run on?', ['MT4', 'MT5', 'cTrader', 'Other']],
        q3: ['How many users run your algo?', ['Under 20', '20–100', '100–500', '500+']],
        earn: ['How do you charge for your algo?', [['One-time cost', 'algo_once'], ['Monthly subscription', 'algo_monthly'], ['Profit sharing', 'algo_ps'], ['Free, I earn from the broker', 'algo_free'], ['Other', 'other']], 'Price in USD, and profit share % if any']
      },
      {
        v: 'advisory', main: true, label: 'I run an advisory or signal business', name: 'Advisory / signal business', script: 'D', def: 'rs', head: 'Here is how advisory businesses earn with ' + B,
        q2: ['How do your clients follow your calls?', ['They trade themselves', 'Copy trading', 'Managed accounts']],
        q3: ['Which markets do you cover?', ['Forex', 'Gold', 'Indices', 'Crypto', 'Stocks']],
        earn: ['How do you charge your clients?', [['Profit sharing', 'adv_ps'], ['Fixed monthly fee', 'adv_fee'], ['One-time fee', 'adv_fee'], ['Free calls, I earn elsewhere', 'other'], ['Other', 'other']], 'Profit share % (e.g. 30%) or fee amount']
      },
      {
        v: 'franchise', main: true, label: 'I run a franchise (advisory, algo, brokerage or education)', name: 'Franchise owner', script: 'F', def: 'ib', head: 'Here is how franchise owners earn with ' + B,
        q2: ['What kind of franchise?', ['Advisory', 'Algo', 'Brokerage', 'Education']],
        q3: ['Do you have sub-franchises or partners under you?', ['Yes', 'No', 'Planning to']],
        earn: ['How does your franchise earn?', [['Franchise fee from branches', 'fr'], ['Share of branch revenue', 'fr'], ['Both', 'fr'], ['Other', 'other']], 'Fee amount and/or revenue share %']
      },
      {
        v: 'ib', label: 'I am an existing IB / introducer', name: 'Existing IB', script: 'A', def: 'ib', head: 'Here is what your volume is worth with ' + B,
        q2: ['How do you earn from your broker today?', ['Per-lot rebate', 'Revenue share', 'Nothing fixed yet']],
        q3: ['How many clients trade each month?', ['Under 20', '20–100', '100–500', '500+']],
        earn: ['What rebate do you get per lot today?', [['Under $3', 'ib_low'], ['$3–$6', 'ib_low'], ['$6–$10', 'ib_high'], ['$10+', 'ib_high'], ['Revenue share instead', 'other'], ['Other', 'other']], 'Exact rebate per standard lot (e.g. $7)']
      },
      {
        v: 'community', label: 'I run a trading community', name: 'Trading community', script: 'B', def: 'size', head: 'Here is how trading communities earn with ' + B,
        q2: ['Where is most of your community?', ['Telegram', 'WhatsApp', 'Discord', 'Other']],
        q3: ['How often do you share trade ideas?', ['Daily', 'Weekly', 'Rarely']],
        earn: ['How do you earn from your community today?', [['Paid membership', 'other'], ['Course fees', 'other'], ['Sponsors or affiliates', 'other'], ['Not earning yet', 'other'], ['Other', 'other']], 'Approximate amount per month']
      },
      {
        v: 'influencer', label: 'I am a finance YouTuber or influencer', name: 'Finance creator', script: 'B', def: 'ib', head: 'Here is how finance creators earn with ' + B,
        q2: ['Your main platform?', ['YouTube', 'Instagram', 'X', 'Telegram']],
        q3: ['How many followers?', ['Under 10k', '10k–100k', '100k–1M', '1M+']],
        earn: ['How do you earn from your audience today?', [['Sponsors or affiliates', 'other'], ['Paid membership', 'other'], ['Not earning yet', 'other'], ['Other', 'other']], 'Approximate amount per month']
      },
      {
        v: 'coaching', label: 'I run a trading coaching centre or academy', name: 'Coaching centre', script: 'C', def: 'ib', head: 'Here is how coaching centres earn with ' + B,
        q2: ['Students per batch?', ['Under 20', '20–50', '50–200', '200+']],
        q3: ['Do your students trade live after the course?', ['Most do', 'Some do', 'Not yet']],
        earn: ['How do you earn today?', [['Course fees', 'other'], ['Paid membership', 'other'], ['Other', 'other']], 'Approximate amount per month']
      },
      {
        v: 'stock', label: 'I run a stock market business', name: 'Stock market business', script: 'G', def: 'ib', head: 'Here is how stock market businesses earn with ' + B,
        q2: ['What do you run?', ['Sub-broker or authorised person', 'Research or advisory', 'Equity coaching', 'Other']],
        q3: ['Do your clients also ask for forex, gold or global indices?', ['Yes', 'Some', 'No']],
        earn: ['How do you earn today?', [['Brokerage share', 'other'], ['Advisory fee', 'other'], ['Course fee', 'other'], ['Other', 'other']], 'Typical amount or %']
      },
      {
        v: 'fund', label: 'I manage funds or accounts (PAMM, MAM)', name: 'Fund / account manager', script: 'H', def: 'rs', head: 'Here is how fund managers earn with ' + B,
        q2: ['Your setup?', ['PAMM', 'MAM', 'Copy trading', 'Other']],
        q3: ['Assets you manage?', ['Under $100k', '$100k–$1M', '$1M–$10M', '$10M+']],
        earn: ['What is your fee structure?', [['Performance fee only', 'other'], ['Management + performance fee', 'other'], ['Other', 'other']], 'Performance fee % and management fee %']
      },
      {
        v: 'prop', label: 'I run a prop firm, trading app or fintech tool', name: 'Prop firm / fintech', script: 'I', def: 'rs', head: 'Here is how trading products earn with ' + B,
        q2: ['What do you offer?', ['Prop challenges', 'Trading app', 'Analytics tool', 'Other']],
        q3: ['Do you need broker tech integration (API, MT5 bridge)?', ['Yes', 'No', 'Not sure']],
        earn: ['How do you earn today?', [['Subscriptions', 'other'], ['Challenge fees', 'other'], ['Other', 'other']], 'Approximate amount per month']
      },
      {
        v: 'other', label: 'Other business in the trading industry', name: 'Trading-industry business', script: 'GEN', def: 'ib', head: 'Here is how partners earn with ' + B,
        q2: ['Do you serve traders today?', ['Yes', 'No']],
        q3: ['How long has your business been running?', ['Under 1 year', '1–3 years', '3+ years']],
        earn: ['How do you earn today?', [['Fees from clients', 'other'], ['Not earning yet', 'other'], ['Other', 'other']], 'Tell us in one line']
      }
    ];
    const OPEN = {
      adv_ps: 'You take a share of your clients’ profits. But you only earn when they win… What about the months they don’t?',
      adv_fee: 'Your clients pay you a fee. But every trade they place earns money for someone else.',
      algo_once: 'You sell your algo once. Then it trades for months… and you never earn from it again.',
      algo_monthly: 'Your users pay you every month. Their algo trades every day. Why earn from only one of those?',
      algo_free: 'You give your algo for free. Let’s make sure the volume it creates pays you.',
      algo_ps: 'You earn when your algo makes profit. Now earn on every trade it places too.',
      ib_low: 'You already earn a rebate on every lot. Let’s see what your volume is really worth.',
      ib_high: 'You already have a strong rebate. Now let’s talk about support, payouts and growth.',
      fr: 'Your branches already pay you. What if every client they close paid you again… every month?'
    };
    const MODELS = {
      rs: ['Revenue Share', 'Earn [X]% of the net revenue your clients generate, paid every month for as long as they trade.'],
      ib: ['IB (Introducing Broker)', 'Earn $[X] for every standard lot your clients trade, paid [weekly / monthly].']
    };

    const S = {step: 0, ans: {}, w: {}, done: false, lm: {name: '', phone: '', consent: false, done: false}};
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
    const norm = (list) => list.map((o) => Array.isArray(o) ? {label: o[0], value: o[1]} : {label: o, value: o});

    /* ---------- lead id, tracking, Google Sheet ---------- */
    function leadId() {
      let id = '';
      try {id = localStorage.getItem('bp_lead_id') || '';} catch (e) { }
      if (!id) id = 'L-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      try {localStorage.setItem('bp_lead_id', id);} catch (e) { }
      return id;
    }
    function meta() {
      const q = new URLSearchParams(location.search);
      return {'Page URL': location.href, 'UTM source': q.get('utm_source') || '', 'UTM medium': q.get('utm_medium') || '', 'UTM campaign': q.get('utm_campaign') || '', 'Device': /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'};
    }
    function send(event, fields) {
      if (!CONFIG.SHEET_WEBHOOK_URL) return;
      try {
        fetch(CONFIG.SHEET_WEBHOOK_URL, {
          method: 'POST', mode: 'no-cors', keepalive: true, headers: {'Content-Type': 'text/plain;charset=utf-8'},
          body: JSON.stringify({leadId: leadId(), event, at: new Date().toISOString(), fields: Object.assign(meta(), fields)})
        }).catch(() => { });
      } catch (e) { }
    }

    /* ---------- form logic ---------- */
    function getType() {return TYPES.find((t) => t.v === S.ans.type);}
    function val(k) {return (S.ans[k] || {}).value;}
    function lab(k) {return (S.ans[k] || {}).label || '';}

    function buildSteps() {
      const t = getType();
      const steps = [{key: 'type', title: 'Which best describes you?', help: 'Pick the one closest to your business.', options: TYPES.map((x) => ({label: x.label, value: x.v, tag: x.main ? 'Most popular' : ''}))}];
      if (t && t.main) {
        steps.push({key: 'p1', title: 'Do you have a sales or telecalling team?', help: 'This helps us match you with the right partner manager.', options: norm([['No', 't0'], ['1–5 callers', 't1'], ['6–20 callers', 't2'], ['20+ callers', 't3']])});
        steps.push({key: 'p2', title: 'How long has your business been running?', help: '', options: norm([['Under 1 year', 'y0'], ['1–3 years', 'y1'], ['3+ years', 'y2']])});
        steps.push({key: 'p3', title: 'How many new clients do you add each month?', help: '', options: norm([['Under 10', 'c0'], ['10–50', 'c1'], ['50–200', 'c2'], ['200+', 'c3']])});
      }
      if (t) {
        steps.push({key: 'q2', title: t.q2[0], help: '', options: norm(t.q2[1])});
        steps.push({key: 'q3', title: t.q3[0], help: '', options: norm(t.q3[1])});
        steps.push({key: 'earn', title: t.earn[0], help: 'This helps us start from your real numbers.', options: norm(t.earn[1]), write: t.earn[2]});
      }
      steps.push({key: 'size', title: 'How many active traders are in your network?', help: 'Clients, members, students or users.', options: norm([['Under 100', 's1'], ['100–500', 's2'], ['500–2,000', 's3'], ['2,000+', 's4']])});
      steps.push({key: 'model', title: 'What matters most to you?', help: '', options: norm([['Steady monthly income', 'rs'], ['Earning on every trade', 'ib'], ['Not sure, show me both', 'unsure']])});
      steps.push({key: 'usp', text: true, title: 'Tell us about your business (optional)', help: 'Tell us what you do and what your USP is. The better we understand your business, the better plan we can suggest for you.'});
      return steps;
    }

    function result() {
      const t = getType();
      if (!t) return null;
      const priority = !!(t.main && ['t2', 't3'].includes(val('p1')) && ['y1', 'y2'].includes(val('p2')) && ['c1', 'c2', 'c3'].includes(val('p3')));
      let model = val('model');
      if (!model || model === 'unsure') model = t.def === 'size' ? (['s3', 's4'].includes(val('size')) ? 'rs' : 'ib') : t.def;
      const rec = MODELS[model], alt = MODELS[model === 'rs' ? 'ib' : 'rs'];
      const chips = [S.lm.name.trim(), t.name, lab('size') ? lab('size') + ' active traders' : '', 'Interested in ' + rec[0]].filter(Boolean);
      return {
        t, priority, rec, alt, chips,
        headline: priority ? 'Your team already sells. Let it earn twice.' : t.head,
        opening: OPEN[val('earn')] || ''
      };
    }

    function fields(status, cur) {
      const t = getType(), r = result();
      return {
        'Status': status, 'Name': S.lm.name.trim(), 'WhatsApp': S.lm.phone.trim(), 'WhatsApp consent': S.lm.consent ? 'Yes' : '',
        'Partner type': t ? t.name : '', 'Priority lead': t && t.main ? (r.priority ? 'Yes' : 'No') : '',
        'Sales team': lab('p1'), 'Years in business': lab('p2'), 'New clients per month': lab('p3'),
        'Q2 question': t && S.ans.q2 ? t.q2[0] : '', 'Q2 answer': lab('q2'),
        'Q3 question': t && S.ans.q3 ? t.q3[0] : '', 'Q3 answer': lab('q3'),
        'Earning question': t && S.ans.earn ? t.earn[0] : '', 'Earning answer': lab('earn'), 'Exact figure': S.w.earn || '',
        'Network size': lab('size'), 'Model chosen': lab('model'),
        'Recommended model': status === 'Form completed' && r ? r.rec[0] : '',
        'Business and USP': S.w.usp || '', 'Last step reached': cur ? cur.title : ''
      };
    }

    function renderForm() {
      const card = $('formCard');
      if (S.done) {
        const r = result();
        card.innerHTML =
          '<div class="kicker">YOUR PARTNER PLAN IS READY</div>' +
          '<h2 style="font-size:25px;line-height:1.25;margin:8px 0 12px">' + esc(r.headline) + '</h2>' +
          (r.priority ? '<div class="prio">Priority partner: you\'ll speak with a senior partner manager.</div>' : '') +
          '<div class="chips">' + r.chips.map((c) => '<span class="chip">' + esc(c) + '</span>').join('') + '</div>' +
          '<p style="font-size:15px;color:#374151;line-height:1.55;margin:0 0 18px">Watch your video below, then book a call. We\'ll walk you through the numbers for your business.</p>' +
          '<a class="btn" href="#plan" style="width:100%">See my plan and book a call</a>' +
          '<button type="button" class="linkbtn" data-act="restart">Change my answers</button>';
        renderPlan(r);
        return;
      }
      const steps = buildSteps();
      const idx = Math.min(S.step, steps.length - 1);
      const cur = steps[idx];
      const answered = cur.text || !!S.ans[cur.key];
      let h = '<div class="meta"><span>Step ' + (idx + 1) + ' of ' + steps.length + '</span><span>About 1 minute</span></div>' +
        '<div class="bar"><i style="width:' + Math.round((idx + 1) / steps.length * 100) + '%"></i></div>' +
        '<h2>' + esc(cur.title) + '</h2>' + (cur.help ? '<p class="help">' + esc(cur.help) + '</p>' : '<div style="height:12px"></div>');
      if (!cur.text) {
        h += '<div class="opts">' + cur.options.map((o, i) => {
          const on = cur.key === 'type' ? S.ans.type === o.value : lab(cur.key) === o.label;
          return '<button type="button" class="opt' + (o.tag ? ' main' : '') + (on ? ' on' : '') + '" data-opt="' + i + '" aria-pressed="' + on + '"><span>' + esc(o.label) + '</span>' + (o.tag ? '<span class="tag">' + esc(o.tag) + '</span>' : '') + '</button>';
        }).join('') + '</div>';
        if (cur.write && S.ans[cur.key]) {
          h += '<label class="f" for="writein">Exact figure (optional)</label><input class="inp" id="writein" type="text" placeholder="' + esc(cur.write) + '" value="' + esc(S.w[cur.key] || '') + '">';
        }
      } else {
        h += '<label class="f" for="usp" style="margin-top:0">What do you do, and what makes you different?</label>' +
          '<textarea class="inp" id="usp" rows="5" maxlength="500" placeholder="e.g. We run a gold signal service with 1,200 members and a 15-person telecalling team. Our results are tracked publicly.">' + esc(S.w.usp || '') + '</textarea>';
      }
      h += '<div class="navbtns">' + (idx > 0 ? '<button type="button" class="btn btn-ghost" data-act="back">Back</button>' : '') +
        '<button type="button" class="btn" data-act="next"' + (answered ? '' : ' disabled') + '>' + (idx === steps.length - 1 ? 'Show my plan' : 'Next') + '</button></div>';
      card.innerHTML = h;
      card._steps = steps; card._idx = idx;
    }

    function renderPlan(r) {
      $('plan').classList.remove('hide');
      if (BK.booked) return;                       // already booked: keep the video and confirmation as they are
      $('planHead').textContent = r.headline;
      renderVideo(r);
      $('figure').innerHTML = S.w.earn ? '<strong>Your current pricing:</strong> ' + esc(S.w.earn) : '';
      $('recName').textContent = r.rec[0]; $('recText').textContent = r.rec[1];
      $('altName').textContent = r.alt[0]; $('altText').textContent = r.alt[1];
      $('callText').textContent = r.priority ? 'A 30-minute call with a senior partner manager.' : 'A 20-minute call with a partner manager.';
      $('prefill').innerHTML = r.chips.map((c) => '<div style="font-size:15px;padding:4px 0">✓ ' + esc(c) + '</div>').join('');
      renderBooking(r);
    }

    /* ---------- video: one YouTube video, starts automatically after the meeting is booked ---------- */
    function youtubeSrc() {
      let v = (CONFIG.YOUTUBE_EMBED || '<iframe width="560" height="315" src="https://www.youtube.com/embed/cWKDDkWBWSo?si=rUKjDTKlrUz4cET8" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>').trim();
      if (!v) return '';
      const m = v.match(/src\s*=\s*["']([^"']+)["']/i);
      if (m) v = m[1];
      const p = v.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:[^#]*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
      return p ? 'https://www.youtube.com/embed/' + p[1] + '?autoplay=1&rel=0&playsinline=1&modestbranding=1' : '';
    }
    function renderVideo(r) {
      $('video').style.padding = '';
      $('video').innerHTML = '<div class="play"><svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></div>' +
        '<div class="vlabel">YOUR VIDEO IS READY</div>' +
        '<div class="vquote">' + (r && r.opening ? '“' + esc(r.opening) + '”<br><br>' : '') + 'Book your call below. The video starts playing here automatically.</div>';
    }
    function playVideo() {
      const src = youtubeSrc();
      if (!src) return;
      $('video').style.padding = '0';
      $('video').innerHTML = '<iframe src="' + esc(src) + '" title="Partner video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }

    /* ---------- booking: normal calendar (India time) ---------- */
    const BK = {month: '', day: '', slot: '', taken: {}, booked: null, r: null};
    const IST_MS = 330 * 60000;
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const pad = (n) => String(n).padStart(2, '0');
    const istNow = () => new Date(Date.now() + IST_MS);            // read with getUTC* to get India time
    const istKey = (d) => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
    const dayDate = (k) => {const a = k.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2]));};
    const todayKey = () => istKey(istNow());
    const lastKey = () => {const d = dayDate(todayKey()); d.setUTCDate(d.getUTCDate() + CONFIG.DAYS_AHEAD); return istKey(d);};
    const dayOpen = (k) => k >= todayKey() && k <= lastKey() && CONFIG.OFF_DAYS.indexOf(dayDate(k).getUTCDay()) === -1;
    const fmt12 = (t) => {const a = t.split(':').map(Number); return (a[0] % 12 || 12) + ':' + pad(a[1]) + ' ' + (a[0] < 12 ? 'AM' : 'PM');};
    const fmtDay = (k) => {const d = dayDate(k); return DOW[d.getUTCDay()] + ', ' + pad(d.getUTCDate()) + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear();};
    function bkMsg(t) {const m = $('bkMsg'); if (m) {m.textContent = t; m.classList.toggle('hide', !t);} }

    function slotsFor(k) {
      const a = CONFIG.SLOT_START.split(':').map(Number), b = CONFIG.SLOT_END.split(':').map(Number);
      const now = istNow(), minNow = k === todayKey() ? now.getUTCHours() * 60 + now.getUTCMinutes() + CONFIG.MIN_NOTICE_MIN : -1;
      const out = [];
      for (let m = a[0] * 60 + a[1]; m + CONFIG.SLOT_MINUTES <= b[0] * 60 + b[1]; m += CONFIG.SLOT_MINUTES) {
        if (m >= minNow) out.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60));
      }
      return out;
    }

    function loadTaken() {
      if (!CONFIG.SHEET_WEBHOOK_URL) return;
      fetch(CONFIG.SHEET_WEBHOOK_URL + '?action=taken&t=' + Date.now())
        .then((x) => x.json())
        .then((j) => {if (j && j.ok) {BK.taken = {}; (j.taken || []).forEach((k) => {BK.taken[k] = true;}); if (!BK.booked) drawBooking();} })
        .catch(() => { });
    }

    function drawBooking() {
      const y = +BK.month.slice(0, 4), m = +BK.month.slice(5, 7);
      const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), count = new Date(Date.UTC(y, m, 0)).getUTCDate();
      let cells = DOW.map((d) => '<div class="mc-dow">' + d + '</div>').join('');
      for (let i = 0; i < first; i++) cells += '<div></div>';
      for (let d = 1; d <= count; d++) {
        const k = y + '-' + pad(m) + '-' + pad(d);
        cells += '<button type="button" class="mc-d' + (k === BK.day ? ' on' : '') + (k === todayKey() ? ' today' : '') + '" data-day="' + k + '"' + (dayOpen(k) ? '' : ' disabled') + '>' + d + '</button>';
      }
      let times = '';
      if (BK.day) {
        const list = slotsFor(BK.day);
        times = list.length ? '<div class="bk-times">' + list.map((t) => {
          const key = BK.day + ' ' + t;
          return '<button type="button" class="bk-t' + (t === BK.slot ? ' on' : '') + '" data-slot="' + t + '"' + (BK.taken[key] ? ' disabled' : '') + '>' + fmt12(t) + '</button>';
        }).join('') + '</div>' : '<div class="bk-note" style="margin-bottom:14px">No times left on this day. Please pick another date.</div>';
      }
      $('cal').innerHTML = '<div class="bk">' +
        '<h4>1. Select a date</h4>' +
        '<div class="mc-head"><button type="button" class="mc-nav" data-mn="-1" aria-label="Previous month"' + (BK.month <= todayKey().slice(0, 7) ? ' disabled' : '') + '>‹</button>' +
        '<div class="mc-title">' + MONTHS[m - 1] + ' ' + y + '</div>' +
        '<button type="button" class="mc-nav" data-mn="1" aria-label="Next month"' + (BK.month >= lastKey().slice(0, 7) ? ' disabled' : '') + '>›</button></div>' +
        '<div class="mc-grid">' + cells + '</div>' +
        (BK.day ? '<h4>2. Select a time</h4>' + times : '<div class="bk-note" style="margin-bottom:14px">Pick a date to see the available times.</div>') +
        '<div class="bk-note" style="margin:-4px 0 14px">All times are India time (IST, Kolkata).</div>' +
        (BK.day && BK.slot ? '<div class="bk-pick">Selected: ' + esc(fmtDay(BK.day)) + ' · ' + esc(fmt12(BK.slot)) + ' IST</div>' : '') +
        '<div class="bk-err hide" id="bkMsg" role="alert"></div>' +
        '<button class="btn" type="button" data-bk="confirm" id="bkBtn" style="margin-top:6px;width:100%;min-height:52px">Confirm my meeting</button>' +
        '</div>';
    }

    function confirmBooking() {
      if (!BK.day || !BK.slot) return bkMsg('Please select a date and a time.');
      bkMsg('');
      const r = BK.r, slotKey = BK.day + ' ' + BK.slot, mins = r.priority ? 30 : 20;
      const btn = $('bkBtn'); btn.disabled = true; btn.textContent = 'Booking your meeting…';
      const payload = {
        event: 'meeting_booked', leadId: leadId(), at: new Date().toISOString(), fields: Object.assign(meta(), {
          'Status': 'Meeting booked', 'Name': S.lm.name.trim(), 'WhatsApp': S.lm.phone.trim(), 'Partner type': r.t.name, 'Model': r.rec[0],
          'Priority lead': r.priority ? 'Yes' : 'No', 'Network size': lab('size'),
          'Meeting date': fmtDay(BK.day), 'Meeting time (IST)': fmt12(BK.slot), 'Duration (min)': mins, 'Slot key': slotKey
        })
      };
      const done = () => {BK.booked = {day: BK.day, slot: BK.slot}; showBooked(); playVideo(); $('video').scrollIntoView({behavior: 'smooth', block: 'center'});};
      if (!CONFIG.SHEET_WEBHOOK_URL) {done(); return;}
      fetch(CONFIG.SHEET_WEBHOOK_URL, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(payload)})
        .then((x) => x.json())
        .then((j) => {
          if (j.ok) {done(); return;}
          if (j.error === 'slot_taken') {BK.taken[slotKey] = true; BK.slot = ''; drawBooking(); bkMsg('Sorry, that time was just taken. Please pick another one.'); return;}
          throw new Error(j.error || 'fail');
        })
        .catch(() => {const b = $('bkBtn'); if (b) {b.disabled = false; b.textContent = 'Confirm my meeting';} bkMsg('Something went wrong. Please try again.');});
    }

    function showBooked() {
      $('cal').className = 'cal live';
      $('cal').innerHTML = '<div class="bk" style="text-align:center">' +
        '<div style="font-size:40px">✅</div><h3 style="margin:6px 0 4px">Your meeting is booked</h3>' +
        '<p style="margin:0 0 4px;font-size:17px;font-weight:700">' + esc(fmtDay(BK.booked.day)) + '</p>' +
        '<p style="margin:0 0 14px;font-size:17px">' + esc(fmt12(BK.booked.slot)) + ' IST (India time)</p>' +
        '<p class="bk-note">We will confirm your call on WhatsApp (' + esc(S.lm.phone.trim()) + '). Your video is playing above.</p></div>';
    }

    $('cal').addEventListener('click', (e) => {
      const d = e.target.closest('[data-day]'), t = e.target.closest('[data-slot]'), n = e.target.closest('[data-mn]'), a = e.target.closest('[data-bk]');
      if (d && !d.disabled) {BK.day = d.dataset.day; BK.slot = ''; drawBooking();}
      else if (t && !t.disabled) {BK.slot = t.dataset.slot; drawBooking();}
      else if (n && !n.disabled) {const y = +BK.month.slice(0, 4), m = +BK.month.slice(5, 7) - 1 + (+n.dataset.mn); const dt = new Date(Date.UTC(y, m, 1)); BK.month = dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1); drawBooking();}
      else if (a && a.dataset.bk === 'confirm') confirmBooking();
    });

    function renderBooking(r) {
      BK.r = r;
      BK.day = ''; BK.slot = '';
      BK.month = todayKey().slice(0, 7);
      $('cal').className = 'cal live';
      drawBooking();
      loadTaken();
    }

    $('formCard').addEventListener('click', (e) => {
      const card = $('formCard');
      const opt = e.target.closest('[data-opt]');
      const act = e.target.closest('[data-act]');
      if (opt) {
        const cur = card._steps[card._idx];
        const o = cur.options[+opt.dataset.opt];
        S.ans[cur.key] = cur.key === 'type' ? o.value : {label: o.label, value: o.value};
        renderForm();
        return;
      }
      if (!act) return;
      if (act.dataset.act === 'back') {S.step = Math.max(0, card._idx - 1); renderForm();}
      if (act.dataset.act === 'next') {
        const steps = card._steps, idx = card._idx, cur = steps[idx];
        if (!(cur.text || S.ans[cur.key])) return;
        if (idx === steps.length - 1) {S.done = true; send('form_completed', fields('Form completed', cur)); renderForm(); $('plan').scrollIntoView({behavior: 'smooth'});}
        else {send('step_answered', fields('Form in progress', cur)); S.step = idx + 1; renderForm();}
      }
      if (act.dataset.act === 'restart') {S.done = false; S.step = 0; $('plan').classList.add('hide'); renderForm();}
    });
    $('formCard').addEventListener('input', (e) => {
      if (e.target.id === 'writein') S.w.earn = e.target.value;
      if (e.target.id === 'usp') S.w.usp = e.target.value;
    });

    /* ---------- lead magnet popup ---------- */
    function openGate() {
      if (S.lm.done) return;
      $('gate').classList.remove('hide');
      document.body.classList.add('locked');
      setTimeout(() => $('lmName').focus(), 50);
    }
    $('gateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('lmName').value.trim(), phone = $('lmPhone').value.trim(), consent = $('lmConsent').checked;
      const digits = phone.replace(/[^0-9]/g, '');
      let err = '';
      if (name.length < 2) err = 'Please enter your name.';
      else if (digits.length < 7 || digits.length > 15) err = 'Please enter a valid WhatsApp number.';
      else if (!consent) err = 'Please tick the box so we can send the guide on WhatsApp.';
      if (err) {$('lmErr').textContent = err; $('lmErr').classList.remove('hide'); return;}
      S.lm = {name, phone, consent, done: true};
      try {localStorage.setItem('bp_lm', JSON.stringify({name, phone}));} catch (e2) { }
      send('popup_submitted', {'Status': 'Popup submitted', 'Name': name, 'WhatsApp': phone, 'WhatsApp consent': 'Yes'});
      $('gate').classList.add('hide');
      document.body.classList.remove('locked');
      if (S.done) renderForm();
    });
    ['lmName', 'lmPhone', 'lmConsent'].forEach((id) => $(id).addEventListener('input', () => $('lmErr').classList.add('hide')));

    /* ---------- start ---------- */
    if (/[?&]reset\b/.test(location.search)) {try {localStorage.removeItem('bp_lm'); localStorage.removeItem('bp_lead_id');} catch (e) { } }
    try {
      const saved = JSON.parse(localStorage.getItem('bp_lm') || 'null');
      if (saved && saved.name && saved.phone) S.lm = {name: saved.name, phone: saved.phone, consent: true, done: true};
    } catch (e) { }
    renderForm();
    setTimeout(openGate, CONFIG.POPUP_DELAY_MS);