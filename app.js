(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const snap5 = (n) => Math.round(n / 5) * 5;
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const page = document.body.dataset.page || 'picker';

  const FABRICS = [
    {
      id: 'cotton', name: '100% Cotton', short: 'Cotton', category: 'cotton',
      tags: 'cotton tee shirt',
      tempF: [300, 325], tempC: [149, 163], time: [10, 15],
      pressureLabel: 'Medium–firm', pressurePsi: [40, 60],
      peel: ['hot', 'cold'], peelLabel: 'Hot or Cold',
      finish: '300°F for 10 sec with parchment', finishTempF: 300, finishTime: 10,
      note: 'Most forgiving fabric for DTF. Hot peel works on most modern DTF films; cold peel is more reliable on heavier or distressed designs.'
    },
    {
      id: 'blend-5050', name: '50/50 Cotton / Polyester Blend', short: '50/50 blend', category: 'blend',
      tags: 'gildan g18000 g18500 heather t-shirt tee',
      tempF: [285, 295], tempC: [141, 146], time: [12, 15],
      pressureLabel: 'Medium–firm', pressurePsi: [40, 60],
      peel: ['warm', 'cold'], peelLabel: 'Warm or Cold',
      finish: '290°F for 10 sec with parchment', finishTempF: 290, finishTime: 10,
      note: 'Common on Gildan G18000, G18500, and Heather color t-shirts. Slightly lower temperature than 100% cotton prevents polyester scorching.'
    },
    {
      id: 'cvc', name: 'CVC / Cotton-Dominant Blend (60/40, 80/20)', short: 'CVC blend', category: 'blend',
      tags: 'bella canvas 3001cvc next level 6210 tultex heather',
      tempF: [290, 310], tempC: [143, 154], time: [10, 15],
      pressureLabel: 'Medium', pressurePsi: [30, 50],
      peel: ['warm', 'cold'], peelLabel: 'Warm or Cold',
      finish: '295°F for 10 sec with parchment', finishTempF: 295, finishTime: 10,
      note: 'Chief-value-cotton and other cotton-dominant blends — Bella+Canvas 3001CVC, Next Level 6210, Tultex 80/20, most heathered tees. More cotton than a 50/50, so it takes more heat; the polyester still caps it well below the 100% cotton band.'
    },
    {
      id: 'polyester', name: '100% Polyester (incl. sportswear)', short: 'Polyester', category: 'synthetic',
      tags: 'sportswear poly dye migration',
      tempF: [270, 285], tempC: [132, 141], time: [10, 12],
      pressureLabel: 'Medium', pressurePsi: [30, 40],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '270°F for 8 sec with parchment', finishTempF: 270, finishTime: 8,
      riskNote: 'Polyester at cotton temperatures causes dye migration — the shirt color bleeds into the white-ink underbase.',
      note: 'Lower temperature limits dye migration and scorching on performance fabrics.'
    },
    {
      id: 'tri-blend', name: 'Tri-Blend (cotton/poly/rayon)', short: 'Tri-blend', category: 'blend',
      tags: 'bella canvas 3413 next level 6010 6710 6051 rayon',
      tempF: [280, 300], tempC: [138, 149], time: [10, 12],
      pressureLabel: 'Medium–light', pressurePsi: [30, 45],
      peel: ['warm', 'cold'], peelLabel: 'Warm or Cold',
      finish: '285°F for 8 sec with parchment', finishTempF: 285, finishTime: 8,
      note: 'Bella+Canvas 3413 and Next Level 6010/6710/6051. The 25% rayon is the limiting fibre, not the polyester — treat 300°F as a ceiling. Lightweight tri-blend also shifts easily on the platen, so press with medium-light pressure.'
    },
    {
      id: 'nylon', name: 'Nylon (jackets, performance shells)', short: 'Nylon', category: 'synthetic',
      tags: 'jacket shell teflon ptfe',
      tempF: [270, 285], tempC: [132, 141], time: [10, 15],
      pressureLabel: 'Light–medium', pressurePsi: [20, 40],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '270°F for 8 sec with Teflon sheet', finishTempF: 270, finishTime: 8,
      riskNote: 'Nylon scorches and melts above 290°F — always use a Teflon/PTFE cover sheet.',
      note: 'Always use a Teflon/PTFE cover sheet — nylon scorches and melts above 290°F. Pre-press the garment for 3 seconds to remove moisture before applying the transfer.'
    },
    {
      id: 'performance', name: 'Performance / Moisture-Wicking', short: 'Performance', category: 'synthetic',
      tags: 'moisture wicking athletic elastane spandex',
      tempF: [250, 275], tempC: [121, 135], time: [15, 20],
      pressureLabel: 'Light–medium', pressurePsi: [20, 40],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '260°F for 8 sec with parchment', finishTempF: 260, finishTime: 8,
      riskNote: 'Low temperature is critical to avoid scorching and dye migration.',
      note: 'Most performance fabrics include polyester with elastane or spandex. Low temperature critical to avoid scorching and dye migration. Test on a hidden seam first.'
    },
    {
      id: 'spandex', name: 'Cotton / Spandex Blend', short: 'Cotton/spandex', category: 'blend',
      tags: 'ladies fit athletic stretch',
      tempF: [290, 305], tempC: [143, 152], time: [12, 15],
      pressureLabel: 'Medium', pressurePsi: [30, 50],
      peel: ['warm', 'cold'], peelLabel: 'Warm or Cold',
      finish: '290°F for 10 sec with parchment', finishTempF: 290, finishTime: 10,
      note: 'Common for ladies-fit tees and athletic apparel. Lower temperature than 100% cotton to preserve spandex elasticity.'
    },
    {
      id: 'canvas', name: 'Canvas / Heavyweight Cotton Bag', short: 'Canvas', category: 'specialty',
      tags: 'tote bag heavyweight cotton',
      tempF: [300, 325], tempC: [149, 163], time: [15, 20],
      pressureLabel: 'Firm–high', pressurePsi: [60, 80],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '310°F for 12 sec with parchment', finishTempF: 310, finishTime: 12,
      note: 'Thicker fabric needs slightly longer dwell time to ensure adhesive penetrates the weave. Strong pressure essential — tote-bag canvas is dense.'
    },
    {
      id: 'denim', name: 'Denim', short: 'Denim', category: 'specialty',
      tags: 'raw selvedge jeans',
      tempF: [300, 325], tempC: [149, 163], time: [15, 20],
      pressureLabel: 'Firm', pressurePsi: [50, 70],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '310°F for 10 sec with parchment', finishTempF: 310, finishTime: 10,
      note: 'Denim weight varies. For raw or selvedge denim, increase time to the upper end. Pre-press for 5 seconds to remove moisture.'
    },
    {
      id: 'leather', name: 'Leather (real or synthetic)', short: 'Leather', category: 'specialty',
      tags: 'vegan pu faux Teflon',
      tempF: [250, 280], tempC: [121, 138], time: [10, 15],
      pressureLabel: 'Medium', pressurePsi: [30, 50],
      peel: ['cold'], peelLabel: 'Cold',
      finish: 'Do not re-press leather directly — use a protected re-press at 250°F for 5 sec', finishTempF: 250, finishTime: 5,
      riskNote: 'Some synthetic leathers (vegan leather, PU) melt above 285°F — use a Teflon/PTFE cover sheet.',
      note: 'Test on a hidden patch first. Some synthetic leathers (vegan leather, PU) melt above 285°F. Always use a Teflon/PTFE cover sheet.'
    },
    {
      id: 'fleece', name: '50/50 Heavy Blend Fleece (hoodies, crewnecks)', short: 'Fleece', category: 'blend',
      tags: 'gildan g18000 g18500 hoodie crewneck pressing pillow',
      tempF: [285, 300], tempC: [141, 149], time: [15, 20],
      pressureLabel: 'Medium', pressurePsi: [30, 50],
      peel: ['cold'], peelLabel: 'Cold',
      finish: '290°F for 10 sec with parchment', finishTempF: 290, finishTime: 10,
      note: 'Gildan G18000/G18500 and similar 50/50 fleece. Thicker than a 50/50 tee, so it needs the longer dwell to drive adhesive through the nap. Pre-press 3–5 seconds to flatten fibres and drive off moisture, and use a pressing pillow over seams and pockets.'
    },
    {
      id: 'viscose', name: 'Viscose / Rayon', short: 'Viscose/rayon', category: 'specialty',
      tags: 'rayon glazing parchment',
      tempF: [265, 285], tempC: [129, 141], time: [8, 12],
      pressureLabel: 'Light–medium', pressurePsi: [20, 40],
      peel: ['cold'], peelLabel: 'Cold',
      finish: 'Avoid a direct finish press — re-press only through parchment at 265°F for 5 sec', finishTempF: 265, finishTime: 5,
      riskNote: 'Viscose scorches and glazes at cotton temperatures, and the damage is not reversible.',
      note: 'Viscose scorches and glazes at cotton temperatures, and the damage is not reversible. Use a parchment or Teflon cover sheet, shorten the dwell, and test on a hidden seam first. Blends behave closer to their other fibre as viscose content drops.'
    },
    {
      id: 'neoprene', name: 'Neoprene / Foam (koozies)', short: 'Neoprene', category: 'specialty',
      tags: 'foam koozie drink sleeve',
      tempF: [280, 300], tempC: [138, 149], time: [8, 10],
      pressureLabel: 'Light–medium', pressurePsi: [20, 40],
      peel: ['cold'], peelLabel: 'Cold',
      finish: 'No finish press — foam compresses and does not recover', finishTempF: null, finishTime: 0,
      note: 'Collapsible koozies and foam drinkware sleeves. Short dwell and light pressure: the foam crushes under a normal garment press and the compression is permanent. Cold peel only.'
    },
    {
      id: 'caps', name: 'Hats / Caps (cotton, cotton-poly)', short: 'Caps', category: 'specialty',
      tags: 'hat hatpress curved cap foam front',
      tempF: [270, 295], tempC: [132, 146], time: [10, 15],
      pressureLabel: 'Medium (cap heat press)', pressurePsi: null,
      peel: ['cold'], peelLabel: 'Cold',
      finish: '280°F for 8 sec with parchment', finishTempF: 280, finishTime: 8,
      note: 'Use a curved cap press, not a flat clamshell, to maintain even contact on the structured front panel. Foam-front caps need lower temperature (270°F).'
    }
  ];

  const PEEL_ORDER = ['hot', 'warm', 'cold'];
  const PEEL = {
    hot: {
      name: 'Hot Peel', range: 'within 5 sec', seconds: 5, pill: 'pill--warm',
      when: 'Most modern DTF films and most flat designs',
      how: 'Peel the film off the garment within 5 seconds of opening the press, while the transfer is still hot.',
      benefit: 'Highest production speed. Better for high-volume shops running many transfers consecutively.'
    },
    warm: {
      name: 'Warm Peel', range: '10–30 sec', seconds: 20, pill: 'pill--warn',
      when: 'Mid-weight or detailed designs on cotton blends',
      how: 'Wait 10–30 seconds after opening the press until the film is warm to the touch but no longer hot. Peel in a single smooth motion.',
      benefit: 'More forgiving than hot peel. Reduces edge lift on fine detail without the wait of a cold peel.'
    },
    cold: {
      name: 'Cold Peel', range: '60–90 sec', seconds: 75, pill: 'pill--cool',
      when: 'Polyester, performance, leather, nylon, large or distressed designs',
      how: 'Wait 60–90 seconds for the transfer to reach approximately room temperature. Peel slowly from a corner.',
      benefit: 'Highest adhesion reliability. Required for polyester to prevent ink lift caused by dye migration.'
    }
  };

  const CATEGORY_LABEL = { cotton: 'Cotton', blend: 'Blend', synthetic: 'Synthetic', specialty: 'Specialty' };

  const RULES = [
    { tag: 'Most forgiving', name: '100% cotton', text: '300–325°F, 10–15 sec, medium-firm, hot or cold peel.' },
    { tag: 'Never cotton heat', name: '100% polyester', text: '270–285°F, 10–12 sec, medium, cold peel. Never press at cotton temperatures.' },
    { tag: 'Gildan G18500 sweet spot', name: '50/50 blend', text: '285–295°F, 12–15 sec, medium-firm, warm or cold peel.' },
    { tag: 'Always', name: 'Pre-press + finish press', text: 'Pre-press the garment to remove moisture; do a finish press after peel for wash durability.' }
  ];

  const MISTAKES = [
    'Pressing polyester at cotton temperatures. Causes dye migration — original shirt color bleeds into the white-ink underbase within hours.',
    'Skipping the pre-press. Moisture trapped in the fabric causes underbase haze and edge lift, especially on 100% cotton and denim.',
    'Hot-peeling a cold-peel film. Lifts the transfer or pulls ink off with the carrier film. Always check the film manufacturer’s peel specification.',
    'Skipping the finish press. Transfers look fine initially but fade or peel within 10–20 wash cycles. A 10-second second press with parchment improves wash durability dramatically.',
    'Inconsistent pressure across a clamshell press. Causes one corner of a large transfer to lift while the rest adheres. Use a level rubber mat under the lower platen and run a paper-strip test (a sheet of paper should resist pulling from all four corners equally when the press is closed).'
  ];

  const FAQ = [
    {
      q: 'What is the best temperature for DTF transfers on cotton?',
      a: 'Press DTF transfers on 100% cotton at 300–325°F (149–163°C) for 10–15 seconds with medium-firm pressure. Most modern DTF films allow either hot peel (within 5 seconds of opening the press) or cold peel (waiting 60–90 seconds). A 10-second finish press with parchment at 300°F after peeling improves wash durability and smooths the transfer edge.'
    },
    {
      q: 'What temperature should I use for DTF on polyester?',
      a: 'Press DTF transfers on 100% polyester at 270–285°F (132–141°C) for 10–12 seconds with medium pressure, then cold peel after the transfer cools to room temperature (60–90 seconds). Pressing polyester at cotton temperatures (305°F+) causes dye migration — the shirt’s original color migrates into the white-ink underbase and produces visible color bleed within hours or after the first wash.'
    },
    {
      q: 'Is DTF press time the same for every fabric?',
      a: 'No. Press time ranges from 10 seconds for thin nylon and leather to 20 seconds for heavyweight canvas and denim. Cotton runs 10–15 seconds, and most blends and tri-blends fall in the 12–15 second range. Increasing dwell time on thin synthetics causes scorching; decreasing dwell time on thick natural fabrics causes incomplete adhesion that fails in the wash.'
    },
    {
      q: 'What is hot peel versus cold peel DTF?',
      a: 'Hot peel DTF film releases from the transfer within 5 seconds of opening the heat press, while the film is still hot. Cold peel requires waiting 60–90 seconds until the film reaches approximately room temperature before peeling. Warm peel (10–30 second wait) is a middle option. Most modern DTF films support either hot or cold peel; polyester garments and large/detailed designs almost always perform better with cold peel.'
    },
    {
      q: 'Do I need to pre-press the shirt before applying a DTF transfer?',
      a: 'Pre-pressing is recommended on 100% cotton, denim, and any fabric stored in humid conditions. Press the blank garment for 3–5 seconds at the same temperature as the final press to drive out moisture and flatten the fabric. This is critical on polyester and nylon, where residual moisture can cause the white-ink underbase to lift or cloud after pressing.'
    },
    {
      q: 'What pressure setting should I use for DTF?',
      a: 'Most DTF presses on cotton use medium-firm pressure (40–60 psi). Heavy canvas, denim, and tote bags need firm pressure (60–80 psi) to push the adhesive into the weave. Light synthetics (nylon, performance fabric, leather) use light-to-medium pressure (20–40 psi) to avoid scorching or impression marks. On clamshell presses, “medium-firm” usually means the press handle requires firm hand effort to close but does not require body weight.'
    },
    {
      q: 'Why is a finish press (second press) recommended?',
      a: 'After peeling the transfer, a 8–12 second finish press at slightly lower temperature with a parchment paper or silicone sheet on top accomplishes three things: (1) it sets the transfer fully into the fabric for maximum wash durability, (2) it smooths the printed surface to reduce sheen variation, and (3) it eliminates any tiny lift spots at the design edges. Skipping the finish press is the most common cause of DTF transfers that look good initially but fade or peel within 10 wash cycles.'
    },
    {
      q: 'Can I press DTF transfers with a household iron?',
      a: 'Technically possible, but unreliable. A household iron cannot consistently hold the temperature or apply the even pressure that DTF transfers require. Adhesion failures, color bleed on polyester, and incomplete cure are common with iron application. For consistent, sellable results, a flat-platen heat press (Hotronix Fusion, Geo Knight DK20S, or similar) is the practical minimum for a DTF operation.'
    },
    {
      q: 'What heat press temperature is needed to cure DTF powder (before pressing onto a shirt)?',
      a: 'DTF adhesive powder cures at 300–325°F (149–163°C) for 60–90 seconds. The cure step happens face-up — the transfer is placed under the heat press platen without contact pressure, or in a dedicated curing oven, until the powder fully melts and flows into a smooth coating. Under-curing leaves a tacky finish that picks up lint and washes off within a few cycles. Over-curing past 350°F can yellow the film or scorch the transfer.'
    }
  ];

  const state = {
    fabricId: 'cotton',
    unit: 'F',
    tempF: 315,
    time: 13,
    prePress: true,
    prePressSec: 3,
    peel: 'hot',
    finish: true,
    finishSec: 10,
    sound: true,
    autoNext: true,
    cureMode: false,
    query: '',
    category: 'all',
    chartPeel: 'all',
    chartSort: 'doc',
    carouselIndex: 0,
    carouselOffset: 0,
    carouselDrag: null,
    suppressClick: false,
    phases: [],
    phaseIndex: 0,
    total: 13,
    remaining: 13,
    running: false,
    endAt: 0,
    ticker: null,
    status: 'Ready. Start when the platen is at temperature.'
  };

  /* ---------- helpers ---------- */

  function storeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function storeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }
  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }
  function fabric() {
    return FABRICS.find((f) => f.id === state.fabricId) || FABRICS[0];
  }
  function fmtTemp(fahrenheit) {
    const value = state.unit === 'F' ? Math.round(fahrenheit) : Math.round((fahrenheit - 32) * 5 / 9);
    return `${value}°${state.unit}`;
  }
  function fmtRange(pair) { return `${fmtTemp(pair[0])}–${fmtTemp(pair[1])}`; }
  function fmtTime(pair) { return `${pair[0]}–${pair[1]} sec`; }
  function fmtPsi(f) { return f.pressurePsi ? `${f.pressurePsi[0]}–${f.pressurePsi[1]} psi` : 'cap press'; }
  function peelSeconds(mode) { return PEEL[mode] ? PEEL[mode].seconds : 5; }
  function peelPill(f) {
    if (f.peel.includes('cold') && !f.peel.includes('hot')) return 'pill--cool';
    if (f.peel.includes('warm')) return 'pill--warn';
    return 'pill--warm';
  }
  function goStudio(extra = {}) {
    const qs = new URLSearchParams();
    Object.keys(extra).forEach((key) => { if (extra[key]) qs.set(key, extra[key]); });
    const query = qs.toString();
    window.location.href = `studio.html${query ? `?${query}` : ''}`;
  }

  function applyFabricDefaults(id) {
    const f = FABRICS.find((item) => item.id === id);
    if (!f) return;
    state.fabricId = id;
    state.cureMode = false;
    state.tempF = snap5((f.tempF[0] + f.tempF[1]) / 2);
    state.time = Math.round((f.time[0] + f.time[1]) / 2);
    state.peel = f.peel[0];
    state.prePress = true;
    state.prePressSec = ['denim', 'fleece', 'nylon'].includes(f.id) ? 5 : 3;
    state.finish = f.finishTime > 0;
    state.finishSec = f.finishTime > 0 ? f.finishTime : 8;
  }

  function initState() {
    const urlId = param('id');
    const storedId = storeGet('dtf.fabricId', 'cotton');
    const chosenId = FABRICS.some((f) => f.id === urlId) ? urlId
      : (FABRICS.some((f) => f.id === storedId) ? storedId : 'cotton');
    applyFabricDefaults(chosenId);
    storeSet('dtf.fabricId', chosenId);

    state.unit = storeGet('dtf.unit', 'F') === 'C' ? 'C' : 'F';

    const urlPeel = param('peel');
    const storedPeel = storeGet('dtf.peel', null);
    if (PEEL[urlPeel]) state.peel = urlPeel;
    else if (PEEL[storedPeel] && fabric().peel.includes(storedPeel)) state.peel = storedPeel;
  }

  /* ---------- timer ---------- */

  function buildPhases() {
    if (state.cureMode) return [{ key: 'cure', label: 'Powder cure', seconds: state.time }];
    const f = fabric();
    const phases = [];
    if (state.prePress) phases.push({ key: 'pre', label: 'Pre-press', seconds: state.prePressSec });
    phases.push({ key: 'press', label: 'Press', seconds: state.time });
    phases.push({ key: 'peel', label: 'Peel wait', seconds: peelSeconds(state.peel) });
    if (state.finish && f.finishTime > 0) phases.push({ key: 'finish', label: 'Finish press', seconds: state.finishSec });
    return phases;
  }

  function stopTimer() {
    if (state.ticker) clearInterval(state.ticker);
    state.ticker = null;
    state.running = false;
  }

  function resetTimerOnly() {
    stopTimer();
    state.phases = buildPhases();
    state.phaseIndex = 0;
    state.total = state.phases[0].seconds;
    state.remaining = state.total;
  }

  function rebuildPhases() {
    const oldKey = state.phases[state.phaseIndex] && state.phases[state.phaseIndex].key;
    state.phases = buildPhases();
    const match = state.phases.findIndex((p) => p.key === oldKey);
    state.phaseIndex = match >= 0 ? match : clamp(state.phaseIndex, 0, state.phases.length - 1);
    if (!state.running) {
      state.total = state.phases[state.phaseIndex].seconds;
      state.remaining = clamp(state.remaining, 0, state.total);
    }
  }

  function setStatus(text) { state.status = text; }

  function setPhase(index) {
    stopTimer();
    state.phaseIndex = clamp(index, 0, state.phases.length - 1);
    const phase = state.phases[state.phaseIndex];
    state.total = phase.seconds;
    state.remaining = state.total;
    setStatus(`Ready: ${phase.label}.`);
    renderTimer();
  }

  function beep() {
    if (!state.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
      osc.onended = () => ctx.close();
    } catch (e) { /* audio unavailable */ }
  }

  function flashTimer() {
    const card = $('#timerCard');
    if (!card) return;
    card.classList.remove('is-flashing');
    void card.offsetWidth;
    card.classList.add('is-flashing');
    setTimeout(() => card.classList.remove('is-flashing'), 1500);
  }

  function startPause() {
    if (state.running) {
      stopTimer();
      setStatus('Paused. Press start to resume.');
      renderTimer();
      return;
    }
    if (state.remaining <= 0) {
      setPhase(state.phaseIndex < state.phases.length - 1 ? state.phaseIndex + 1 : 0);
    }
    state.running = true;
    state.endAt = Date.now() + state.remaining * 1000;
    state.ticker = setInterval(tick, 200);
    setStatus(`Running: ${state.phases[state.phaseIndex].label}.`);
    renderTimer();
  }

  function tick() {
    const remaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
    if (remaining !== state.remaining) {
      state.remaining = remaining;
      renderTimer();
    }
    if (remaining === 0) completePhase();
  }

  function completePhase() {
    stopTimer();
    beep();
    flashTimer();
    const done = state.phases[state.phaseIndex];
    const isLast = state.phaseIndex >= state.phases.length - 1;
    if (!isLast && state.autoNext) {
      const next = state.phases[state.phaseIndex + 1];
      state.phaseIndex += 1;
      state.total = next.seconds;
      state.remaining = state.total;
      setStatus(`${done.label} done. Next: ${next.label}. Start when ready.`);
    } else if (!isLast) {
      state.remaining = 0;
      setStatus(`${done.label} done. Tap Next phase.`);
    } else {
      state.remaining = 0;
      setStatus(state.cureMode ? 'Cure complete. Check powder flow.' : 'Run complete. Check edges after cool-down.');
    }
    renderTimer();
  }

  function nextPhase() {
    if (state.phaseIndex >= state.phases.length - 1) {
      setStatus('Already at the final phase.');
      renderTimer();
      return;
    }
    setPhase(state.phaseIndex + 1);
  }

  /* ---------- renderers: picker ---------- */

  function renderCategoryChips() {
    $$('#categoryChips .chip').forEach((chip) => {
      const active = chip.dataset.category === state.category;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  }

  function filteredFabrics() {
    const q = state.query.trim().toLowerCase();
    return FABRICS.filter((f) => {
      const inCategory = state.category === 'all' || f.category === state.category;
      const haystack = `${f.name} ${f.short} ${f.tags}`.toLowerCase();
      return inCategory && (!q || haystack.includes(q));
    });
  }

  function renderFabricCards() {
    const list = filteredFabrics();
    const track = $('#fabricTrack');
    const deck = $('#fabricDeck');
    if (!list.length) {
      deck.classList.add('is-empty');
      track.innerHTML = '<p class="chart-empty deck-empty">No fabrics match. Try another term.</p>';
      return;
    }
    deck.classList.remove('is-empty');
    track.innerHTML = list.map((f) => `
        <button class="fabric-card" type="button" data-id="${f.id}" aria-pressed="false">
          <span class="fabric-card__top">
            <span class="tag">${CATEGORY_LABEL[f.category]}</span>
            <span class="peel-dot peel-dot--${f.peel[0]}" aria-hidden="true"></span>
          </span>
          <strong>${esc(f.name)}</strong>
          <span class="fabric-card__temp">${fmtRange(f.tempF)}</span>
          <span class="fabric-card__meta"><span>${fmtTime(f.time)}</span><span>${esc(f.peelLabel)}</span></span>
        </button>`).join('');
    const selectedIndex = list.findIndex((f) => f.id === state.fabricId);
    state.carouselIndex = selectedIndex >= 0 ? selectedIndex : 0;
    updateCarousel(false);
  }

  function cardStep() {
    const track = $('#fabricTrack');
    const card = track.querySelector('.fabric-card');
    if (!card) return 1;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;
    return card.offsetWidth + gap;
  }

  function setFront(index) {
    $$('#fabricTrack .fabric-card').forEach((card, i) => card.classList.toggle('is-front', i === index));
  }

  function updateCarousel(animate = true) {
    const track = $('#fabricTrack');
    const cards = $$('.fabric-card', track);
    if (!cards.length) return;
    state.carouselIndex = clamp(state.carouselIndex, 0, cards.length - 1);
    state.carouselOffset = -state.carouselIndex * cardStep();
    if (!animate) track.classList.add('is-dragging');
    track.style.transform = `translate3d(${state.carouselOffset}px, 0, 0)`;
    cards.forEach((card, i) => {
      const isFront = i === state.carouselIndex;
      const isSelected = isFront && card.dataset.id === state.fabricId;
      card.classList.toggle('is-front', isFront);
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', String(isSelected));
      card.tabIndex = isFront ? 0 : -1;
    });
    if (!animate) requestAnimationFrame(() => track.classList.remove('is-dragging'));
  }

  function selectFront() {
    const front = $$('#fabricTrack .fabric-card')[state.carouselIndex];
    if (!front || front.dataset.id === state.fabricId) return;
    selectFabric(front.dataset.id);
  }

  function focusFront() {
    const front = $$('#fabricTrack .fabric-card')[state.carouselIndex];
    if (front) front.focus({ preventScroll: true });
  }

  function bindCarousel() {
    const track = $('#fabricTrack');
    let drag = null;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!$('.fabric-card', track)) return;
      drag = { id: e.pointerId, startX: e.clientX, startOffset: state.carouselOffset, moved: false };
      track.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 5) drag.moved = true;
      const cards = $$('.fabric-card', track);
      const step = cardStep();
      const min = -(cards.length - 1) * step;
      let offset = drag.startOffset + dx;
      if (offset > 0) offset *= 0.3;
      if (offset < min) offset = min + (offset - min) * 0.3;
      state.carouselOffset = offset;
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      setFront(clamp(Math.round(-offset / step), 0, cards.length - 1));
    });

    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      track.classList.remove('is-dragging');
      const cards = $$('.fabric-card', track);
      const step = cardStep();
      state.carouselIndex = clamp(Math.round(-state.carouselOffset / step), 0, cards.length - 1);
      updateCarousel(true);
      if (moved) {
        state.suppressClick = true;
        setTimeout(() => { state.suppressClick = false; }, 80);
        selectFront();
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    track.addEventListener('click', (e) => {
      if (state.suppressClick) return;
      const card = e.target.closest('.fabric-card[data-id]');
      if (card) selectFabric(card.dataset.id);
    });

    track.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const cards = $$('.fabric-card', track);
      state.carouselIndex = clamp(state.carouselIndex + (e.key === 'ArrowRight' ? 1 : -1), 0, cards.length - 1);
      updateCarousel(true);
      selectFront();
      focusFront();
    });
  }

  function renderActiveCard() {
    const f = fabric();
    if (state.cureMode) {
      $('#activeCard').innerHTML = `
        <div class="active-card__head">
          <div><span class="tag">Cure mode</span><h3>DTF powder cure</h3><p>Independent of garment</p></div>
          <span class="pill pill--info">Face-up</span>
        </div>
        <div class="spec-list">
          <div class="spec-row"><span>Temperature</span><strong>300–325°F (149–163°C)</strong></div>
          <div class="spec-row"><span>Cure time</span><strong>60–90 sec</strong></div>
          <div class="spec-row"><span>Contact</span><strong>No pressure</strong></div>
          <div class="spec-row"><span>Method</span><strong>Platen or curing oven</strong></div>
        </div>
        <p class="active-note">Under-curing leaves a tacky finish that picks up lint and washes off. Over-curing past 350°F can yellow the film.</p>`;
      return;
    }
    $('#activeCard').innerHTML = `
      <div class="active-card__head">
        <div><span class="tag">${CATEGORY_LABEL[f.category]}</span><h3>${esc(f.name)}</h3><p>Selected fabric</p></div>
        <span class="pill ${peelPill(f)}">${esc(f.peelLabel)}</span>
      </div>
      <div class="spec-list">
        <div class="spec-row"><span>Temperature</span><strong>${fmtRange(f.tempF)}</strong></div>
        <div class="spec-row"><span>Press time</span><strong>${fmtTime(f.time)}</strong></div>
        <div class="spec-row"><span>Pressure</span><strong>${esc(f.pressureLabel)}</strong></div>
        <div class="spec-row"><span>PSI</span><strong>${fmtPsi(f)}</strong></div>
        <div class="spec-row"><span>Finish press</span><strong>${esc(f.finish)}</strong></div>
      </div>
      <p class="active-note">${esc(f.note)}</p>`;
  }

  function renderPicker() {
    renderCategoryChips();
    renderFabricCards();
    renderActiveCard();
  }

  /* ---------- renderers: studio ---------- */

  function renderStudioLink() {
    const link = $('#studioFabricLink');
    if (!link) return;
    link.textContent = fabric().name;
    link.href = `index.html?id=${fabric().id}`;
  }

  function renderSelect() {
    const select = $('#fabricSelect');
    if (!select.options.length) {
      select.innerHTML = FABRICS.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('');
    }
    select.value = state.fabricId;
  }

  function renderTempPresets() {
    const pair = state.cureMode ? [300, 325] : fabric().tempF;
    const values = [...new Set([pair[0], snap5((pair[0] + pair[1]) / 2), pair[1]].map(snap5))];
    $('#tempPresets').innerHTML = values.map((v) => `
      <button class="chip chip--sm${state.tempF === v ? ' is-active' : ''}" type="button" data-temp="${v}">${fmtTemp(v)}</button>`).join('');
  }

  function renderTimePresets() {
    const pair = state.cureMode ? [60, 75, 90] : fabric().time;
    const values = state.cureMode ? pair : [...new Set([pair[0], Math.round((pair[0] + pair[1]) / 2), pair[1]])];
    $('#timePresets').innerHTML = values.map((v) => `
      <button class="chip chip--sm${state.time === v ? ' is-active' : ''}" type="button" data-time="${v}">${v}s</button>`).join('');
  }

  function renderControls() {
    const f = fabric();
    const range = $('#tempRange');
    range.value = String(state.tempF);
    range.style.setProperty('--fill', `${((state.tempF - 240) / 90) * 100}%`);
    range.setAttribute('aria-valuetext', fmtTemp(state.tempF));
    $('#tempOut').textContent = fmtTemp(state.tempF);

    const timeInput = $('#timeInput');
    timeInput.min = String(state.cureMode ? 60 : 5);
    timeInput.max = String(state.cureMode ? 90 : 30);
    timeInput.value = String(state.time);

    const unitBtn = $('#unitToggle');
    unitBtn.textContent = `°${state.unit}`;
    unitBtn.setAttribute('aria-label', `Switch to °${state.unit === 'F' ? 'C' : 'F'}`);

    $('#preBlock').classList.toggle('is-muted', state.cureMode);
    $('#peelBlock').classList.toggle('is-muted', state.cureMode);
    $('#finishBlock').classList.toggle('is-muted', state.cureMode);

    const preBtn = $('#prePressToggle');
    preBtn.textContent = state.prePress ? `On · ${state.prePressSec}s` : 'Off';
    preBtn.setAttribute('aria-pressed', String(state.prePress));

    const canFinish = !state.cureMode && f.finishTime > 0;
    const finishBtn = $('#finishToggle');
    finishBtn.textContent = state.cureMode ? 'N/A' : (!canFinish ? 'N/A · foam' : (state.finish ? `On · ${state.finishSec}s` : 'Off'));
    finishBtn.setAttribute('aria-pressed', String(state.finish && canFinish));
    finishBtn.disabled = !canFinish;

    $$('#prePressTimes [data-pre-sec]').forEach((btn) => {
      const active = Number(btn.dataset.preSec) === state.prePressSec && state.prePress && !state.cureMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.disabled = state.cureMode;
    });
    $$('#finishTimes [data-finish-sec]').forEach((btn) => {
      const active = Number(btn.dataset.finishSec) === state.finishSec && state.finish && canFinish;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.disabled = !canFinish;
    });

    $$('#peelSegmented button').forEach((btn) => {
      const mode = btn.dataset.peel;
      const recommended = !state.cureMode && f.peel.includes(mode);
      const active = !state.cureMode && state.peel === mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('aria-label', `${PEEL[mode].name} peel, ${PEEL[mode].range}${recommended ? ', recommended for this fabric' : ''}`);
      const small = btn.querySelector('small');
      if (small) small.textContent = recommended ? `${PEEL[mode].seconds}s · rec` : `${PEEL[mode].seconds}s`;
    });

    $('#peelHint').textContent = state.cureMode ? 'Not used during cure' : `Recommended: ${f.peelLabel}`;
    $('#soundToggle').checked = state.sound;
    $('#autoNextToggle').checked = state.autoNext;
    $('#cureChip').classList.toggle('is-active', state.cureMode);

    renderTempPresets();
    renderTimePresets();
  }

  function renderStatusBanner() {
    const notes = [];
    if (state.cureMode) {
      notes.push(['info', `Cure mode: ${fmtTemp(300)}–${fmtTemp(325)} for 60–90 sec. Face-up, no contact pressure.`, 'i-thermo']);
      if (state.tempF < 300) notes.push(['warn', `Below ${fmtTemp(300)}. Under-cured powder stays tacky and picks up lint.`, 'i-alert']);
      if (state.tempF > 325) notes.push(['danger', `Above ${fmtTemp(325)}. Over-curing can yellow the film.`, 'i-alert']);
      if (state.time < 60 || state.time > 90) notes.push(['warn', 'Cure time outside 60–90 sec. Check for full melt and flow.', 'i-alert']);
    } else {
      const f = fabric();
      if (state.tempF > f.tempF[1]) {
        let msg = `Above ${fmtTemp(f.tempF[1])} for ${f.short}. Scorch, dye migration or glazing risk.`;
        if (f.riskNote) msg += ` ${f.riskNote}`;
        notes.push(['danger', msg, 'i-alert']);
      } else if (state.tempF < f.tempF[0]) {
        notes.push(['warn', `Below ${fmtTemp(f.tempF[0])} for ${f.short}. Adhesive may not fully cure.`, 'i-alert']);
      } else {
        notes.push(['ok', `Target ${fmtTemp(state.tempF)} sits inside ${fmtRange(f.tempF)}. Verify platen temperature with an infrared strip.`, 'i-check']);
      }
      if (!f.peel.includes(state.peel)) {
        notes.push(['warn', `${PEEL[state.peel].name} peel is not listed for this fabric. Recommended: ${f.peelLabel}.`, 'i-alert']);
      }
      if (!state.finish && f.finishTime > 0) {
        notes.push(['warn', 'Finish press is off — skipping it is the #1 cause of fade or edge lift within 10–20 washes.', 'i-alert']);
      }
    }
    const rank = { ok: 0, info: 1, warn: 2, danger: 3 };
    const tone = notes.reduce((worst, note) => rank[note[0]] > rank[worst] ? note[0] : worst, 'ok');
    const banner = $('#statusBanner');
    banner.dataset.tone = tone;
    banner.innerHTML = notes.map(([noteTone, text, icon]) => `
      <div class="status-item status-item--${noteTone}">
        <svg aria-hidden="true"><use href="#${icon}"/></svg><span>${esc(text)}</span>
      </div>`).join('');
  }

  function renderRunSheet() {
    const f = fabric();
    const pillLabel = state.cureMode ? 'Face-up · no contact' : `${PEEL[state.peel].name} · ${PEEL[state.peel].range}`;
    const pillClass = state.cureMode ? 'pill--info' : PEEL[state.peel].pill;
    $('#runSheet').innerHTML = `
      <div class="run-sheet__head">
        <div><span class="tag">Live run sheet</span><h3>${esc(state.cureMode ? 'DTF powder cure' : f.name)}</h3></div>
        <span class="pill ${pillClass}">${esc(pillLabel)}</span>
      </div>
      <div class="run-specs">
        <div class="run-spec run-spec--temp">
          <small>Temperature</small>
          <strong>${state.cureMode ? `${fmtTemp(300)}–${fmtTemp(325)}` : fmtRange(f.tempF)}</strong>
          <span>Target ${fmtTemp(state.tempF)}</span>
        </div>
        <div class="run-spec">
          <small>${state.cureMode ? 'Cure time' : 'Press time'}</small>
          <strong>${state.cureMode ? '60–90 sec' : fmtTime(f.time)}</strong>
          <span>Set ${state.time} sec</span>
        </div>
        <div class="run-spec">
          <small>Pressure</small>
          <strong>${state.cureMode ? 'No contact' : esc(f.pressureLabel)}</strong>
          <span>${state.cureMode ? 'Face-up under platen' : fmtPsi(f)}</span>
        </div>
        <div class="run-spec run-spec--cool">
          <small>Peel / after</small>
          <strong>${state.cureMode ? 'After cure' : esc(PEEL[state.peel].name)}</strong>
          <span>${state.cureMode ? 'Then press to garment' : PEEL[state.peel].range}</span>
        </div>
      </div>
      <div class="finish-box">
        <small>${state.cureMode ? 'Cure note' : 'Finish press'}</small>
        <p>${esc(state.cureMode ? 'Face-up under the platen without contact pressure, or in a dedicated curing oven, until the powder fully melts and flows into a smooth coating.' : f.finish)}</p>
      </div>
      <p class="run-note">${esc(state.cureMode ? 'Under-curing leaves a tacky finish. Over-curing past 350°F can yellow the film.' : f.note)}</p>
      <div class="run-actions">
        <button class="btn btn--ghost" type="button" data-action="reset-defaults">Reset to profile defaults</button>
      </div>`;
  }

  function renderTimer() {
    const phase = state.phases[state.phaseIndex];
    if (!phase) return;
    $('#phaseLabel').textContent = phase.label;
    $('#phaseCount').textContent = `${state.phaseIndex + 1} / ${state.phases.length}`;
    $('#timeDisplay').textContent = String(state.remaining).padStart(2, '0');
    $('#timerRing').style.setProperty('--progress', state.total ? (state.remaining / state.total).toFixed(3) : '0');

    $('#phaseTrack').innerHTML = state.phases.map((p, i) => {
      const phaseState = i < state.phaseIndex ? 'done' : (i === state.phaseIndex ? 'current' : 'upcoming');
      return `<button class="phase-pill" type="button" data-phase="${i}" data-state="${phaseState}">${esc(p.label)}</button>`;
    }).join('');

    const status = $('#timerStatus');
    if (status) status.textContent = state.status;
    syncDock();
  }

  function renderStudio() {
    rebuildPhases();
    renderStudioLink();
    renderSelect();
    renderControls();
    renderStatusBanner();
    renderRunSheet();
    renderTimer();
  }

  /* ---------- renderers: chart, peel, rules, faq ---------- */

  function renderChart() {
    let list = FABRICS.filter((f) => {
      const q = state.query.trim().toLowerCase();
      const haystack = `${f.name} ${f.short} ${f.tags}`.toLowerCase();
      const peelOk = state.chartPeel === 'all' || f.peel.includes(state.chartPeel);
      return peelOk && (!q || haystack.includes(q));
    });
    list = [...list];
    switch (state.chartSort) {
      case 'tempAsc': list.sort((a, b) => a.tempF[0] - b.tempF[0]); break;
      case 'tempDesc': list.sort((a, b) => b.tempF[1] - a.tempF[1]); break;
      case 'timeAsc': list.sort((a, b) => a.time[0] - b.time[0] || a.time[1] - b.time[1]); break;
      case 'name': list.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break;
    }
    $('#chartBody').innerHTML = list.map((f) => `
      <tr>
        <td data-label="Fabric"><button class="table-btn" type="button" data-id="${f.id}">${esc(f.name)}</button></td>
        <td data-label="Temperature" class="table-temp">${fmtRange(f.tempF)}</td>
        <td data-label="Press time" class="table-time">${fmtTime(f.time)}</td>
        <td data-label="Pressure">${esc(f.pressureLabel)} <span class="table-finish">${fmtPsi(f)}</span></td>
        <td data-label="Peel"><span class="pill ${peelPill(f)}">${esc(f.peelLabel)}</span></td>
        <td data-label="Finish press" class="table-finish">${esc(f.finish)}</td>
      </tr>`).join('');
    $('#chartEmpty').hidden = list.length > 0;
  }

  function renderPeelCards() {
    $('#peelGrid').innerHTML = PEEL_ORDER.map((key) => {
      const p = PEEL[key];
      return `
        <article class="peel-card peel-card--${key}">
          <div class="peel-card__head">
            <h3>${p.name}</h3>
            <span class="pill ${p.pill}">${p.range}</span>
          </div>
          <dl>
            <div><dt>When to use</dt><dd>${esc(p.when)}</dd></div>
            <div><dt>How</dt><dd>${esc(p.how)}</dd></div>
            <div><dt>Benefit</dt><dd>${esc(p.benefit)}</dd></div>
          </dl>
          <button class="btn btn--ghost" type="button" data-peel="${key}">Use ${p.name.toLowerCase()} <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>
        </article>`;
    }).join('');
  }

  function renderRules() {
    $('#ruleGrid').innerHTML = RULES.map((rule) => `
      <article class="rule-card">
        <span class="rule-card__tag">${esc(rule.tag)}</span>
        <h3>${esc(rule.name)}</h3>
        <p>${esc(rule.text)}</p>
      </article>`).join('');
    $('#mistakeList').innerHTML = MISTAKES.map((item) => `<li class="mistake-item"><p>${esc(item)}</p></li>`).join('');
  }

  function renderFAQ() {
    $('#faqList').innerHTML = FAQ.map((item, i) => `
      <details class="faq-item">
        <summary>
          <span class="faq-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="faq-question">${esc(item.q)}</span>
          <svg class="faq-chevron" aria-hidden="true"><use href="#i-chevron"/></svg>
        </summary>
        <div class="faq-answer">
          <p>${esc(item.a)}</p>
        </div>
      </details>`).join('');
  }

  function renderAll() {
    switch (page) {
      case 'picker': renderPicker(); break;
      case 'studio': renderStudio(); break;
      case 'chart': renderChart(); break;
      case 'peel': renderPeelCards(); break;
      case 'rules': renderRules(); break;
      case 'faq': renderFAQ(); break;
      default: break;
    }
    syncDock();
  }

  /* ---------- actions ---------- */

  function selectFabric(id) {
    if (!FABRICS.some((f) => f.id === id)) return;
    applyFabricDefaults(id);
    storeSet('dtf.fabricId', id);
    storeSet('dtf.peel', state.peel);
    resetTimerOnly();
    setStatus(`Loaded ${fabric().short}. Ready to press.`);
    renderAll();
  }

  function loadCurePreset() {
    state.cureMode = true;
    state.tempF = 315;
    state.time = 75;
    state.prePress = false;
    state.finish = false;
    state.peel = 'cold';
    resetTimerOnly();
    setStatus('Cure mode: face-up, no contact pressure.');
    renderAll();
  }

  function choosePeel(mode, navigate) {
    if (!PEEL[mode]) return;
    state.peel = mode;
    storeSet('dtf.peel', mode);
    if (navigate) {
      goStudio({ peel: mode });
      return;
    }
    state.cureMode = false;
    resetTimerOnly();
    setStatus(`${PEEL[mode].name} selected — ${PEEL[mode].range} window.`);
    renderAll();
  }

  function setTemp(value) {
    state.tempF = clamp(snap5(Number(value) || 240), 240, 330);
    resetTimerOnly();
    renderAll();
  }

  function setTime(value) {
    const min = state.cureMode ? 60 : 5;
    const max = state.cureMode ? 90 : 30;
    state.time = clamp(Math.round(Number(value) || min), min, max);
    resetTimerOnly();
    renderAll();
  }

  /* ---------- shared nav / theme ---------- */

  function syncThemeLabel() {
    const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    $('#themeToggle').setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  }

  function renderDock() {
    const inner = $('#dockInner');
    const f = fabric();
    switch (page) {
      case 'picker':
        inner.innerHTML = `
          <span class="dock-context"><strong>${esc(f.short)}</strong><small>Selected</small></span>
          <a class="btn btn--primary" href="studio.html">Open in studio <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`;
        break;
      case 'studio':
        inner.innerHTML = `
          <span class="dock-context"><strong id="dockPhase">Press</strong><small id="dockTime">13s left</small></span>
          <button class="btn btn--primary" type="button" data-action="dock-start"><svg aria-hidden="true"><use href="#i-play"/></svg><span>Start</span></button>
          <button class="btn btn--ghost" type="button" data-action="dock-next">Next</button>
          <button class="icon-btn" type="button" data-action="dock-reset" aria-label="Reset timer" title="Reset timer"><svg aria-hidden="true"><use href="#i-reset"/></svg></button>`;
        break;
      case 'chart':
        inner.innerHTML = `
          <span class="dock-context"><strong>${esc(f.short)}</strong><small>Selected</small></span>
          <button class="btn btn--ghost" type="button" data-action="dock-studio">Open selected</button>
          <button class="btn btn--primary" type="button" data-action="dock-top">Back to top <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>`;
        break;
      case 'peel':
      case 'rules':
        inner.innerHTML = `
          <span class="dock-context"><strong>${esc(f.short)}</strong><small>Selected</small></span>
          <button class="btn btn--primary" type="button" data-action="dock-studio">Open studio <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>`;
        break;
      case 'faq':
        inner.innerHTML = `
          <span class="dock-context"><strong>9 answers</strong><small>Quick actions</small></span>
          <button class="btn btn--ghost" type="button" data-action="dock-expand">Expand all</button>
          <button class="btn btn--primary" type="button" data-action="dock-collapse">Collapse all</button>`;
        break;
      default: break;
    }
    syncDock();
  }

  function syncDock() {
    const inner = $('#dockInner');
    if (!inner) return;
    if (page !== 'studio') {
      const strong = $('.dock-context strong', inner);
      if (strong) strong.textContent = state.cureMode ? 'Powder cure' : fabric().short;
      return;
    }
    const phase = state.phases[state.phaseIndex];
    if (!phase) return;
    const ph = $('#dockPhase', inner);
    const tm = $('#dockTime', inner);
    const start = $('[data-action="dock-start"]', inner);
    const next = $('[data-action="dock-next"]', inner);
    if (ph) ph.textContent = phase.label;
    if (tm) tm.textContent = `${state.remaining}s left`;
    if (start) {
      const use = start.querySelector('use');
      const label = start.querySelector('span');
      if (use) use.setAttribute('href', state.running ? '#i-pause' : '#i-play');
      if (label) label.textContent = state.running ? 'Pause' : 'Start';
    }
    if (next) next.disabled = state.phaseIndex >= state.phases.length - 1;
  }

  function bindCommon() {
    const burger = $('#burger');
    const nav = $('#primaryNav');
    burger.addEventListener('click', () => {
      const open = !document.body.classList.contains('nav-open');
      document.body.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        const first = nav.querySelector('.nav-link');
        if (first) first.focus();
      }
    });
    $('#navScrim').addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      burger.focus();
    });
    $$('#primaryNav .nav-link').forEach((link) => link.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Open menu');
        burger.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) document.body.classList.remove('nav-open');
      if (page === 'picker') updateCarousel(false);
    });

    $('#themeToggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('dtf.theme', next); } catch (e) { /* private mode */ }
      syncThemeLabel();
    });
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('#actionDock [data-action]');
      if (!btn) return;
      switch (btn.dataset.action) {
        case 'dock-start':
          if (page === 'studio') startPause();
          break;
        case 'dock-next':
          if (page === 'studio') nextPhase();
          break;
        case 'dock-reset':
          if (page === 'studio') {
            resetTimerOnly();
            setStatus('Timer reset. Ready when you are.');
            renderTimer();
          }
          break;
        case 'dock-studio':
          goStudio({ id: state.fabricId, peel: state.peel });
          break;
        case 'dock-top':
          scrollToId('top');
          break;
        case 'dock-expand':
          $$('.faq-item').forEach((d) => { d.open = true; });
          break;
        case 'dock-collapse':
          $$('.faq-item').forEach((d) => { d.open = false; });
          break;
        default: break;
      }
    });
  }

  /* ---------- page bindings ---------- */

  function bindPicker() {
    $('#fabricSearch').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderFabricCards();
    });
    $('#categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      state.category = chip.dataset.category;
      renderCategoryChips();
      renderFabricCards();
    });
    bindCarousel();
  }

  function bindStudio() {
    $('#fabricSelect').addEventListener('change', (e) => selectFabric(e.target.value));

    $('#tempRange').addEventListener('input', (e) => {
      state.tempF = Number(e.target.value);
      resetTimerOnly();
      renderAll();
    });
    $('#tempPresets').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-temp]');
      if (chip) setTemp(chip.dataset.temp);
    });
    $('#unitToggle').addEventListener('click', () => {
      state.unit = state.unit === 'F' ? 'C' : 'F';
      storeSet('dtf.unit', state.unit);
      renderAll();
    });

    $('#timeInput').addEventListener('change', (e) => setTime(e.target.value));
    $('#timeInput').addEventListener('blur', (e) => setTime(e.target.value));
    $('#timePresets').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-time]');
      if (chip) setTime(chip.dataset.time);
    });
    $$('.step-btn').forEach((btn) => btn.addEventListener('click', () => {
      setTime(state.time + Number(btn.dataset.step) * (state.cureMode ? 5 : 1));
    }));

    $('#prePressToggle').addEventListener('click', () => {
      if (state.cureMode) return;
      state.prePress = !state.prePress;
      resetTimerOnly();
      renderAll();
    });
    $('#prePressTimes').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-pre-sec]');
      if (!chip || state.cureMode) return;
      state.prePress = true;
      state.prePressSec = Number(chip.dataset.preSec);
      resetTimerOnly();
      renderAll();
    });
    $('#finishToggle').addEventListener('click', () => {
      if (state.cureMode || fabric().finishTime === 0) return;
      state.finish = !state.finish;
      resetTimerOnly();
      renderAll();
    });
    $('#finishTimes').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-finish-sec]');
      if (!chip || state.cureMode || fabric().finishTime === 0) return;
      state.finish = true;
      state.finishSec = Number(chip.dataset.finishSec);
      resetTimerOnly();
      renderAll();
    });
    $('#peelSegmented').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-peel]');
      if (btn && !state.cureMode) choosePeel(btn.dataset.peel, false);
    });

    $('#soundToggle').addEventListener('change', (e) => { state.sound = e.target.checked; });
    $('#autoNextToggle').addEventListener('change', (e) => {
      state.autoNext = e.target.checked;
      setStatus(state.autoNext ? 'Auto-select next phase is on.' : 'Auto-select next phase is off — tap Next phase.');
      renderTimer();
    });
    $('#cureChip').addEventListener('click', loadCurePreset);

    $('#phaseTrack').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-phase]');
      if (pill) setPhase(Number(pill.dataset.phase));
    });
    $('#runSheet').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'reset-defaults') {
        if (state.cureMode) loadCurePreset();
        else selectFabric(state.fabricId);
      }
    });
  }

  function bindChart() {
    $('#chartSearch').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderChart();
    });
    $('#chartPeel').addEventListener('change', (e) => {
      state.chartPeel = e.target.value;
      renderChart();
    });
    $('#chartSort').addEventListener('change', (e) => {
      state.chartSort = e.target.value;
      renderChart();
    });
    $('#chartEmpty').addEventListener('click', (e) => {
      if (e.target.id !== 'clearChartFilters') return;
      state.query = '';
      state.chartPeel = 'all';
      state.chartSort = 'doc';
      $('#chartSearch').value = '';
      $('#chartPeel').value = 'all';
      $('#chartSort').value = 'doc';
      renderChart();
    });
    $('#chartBody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-id]');
      if (btn) goStudio({ id: btn.dataset.id });
    });
  }

  function bindPeelPage() {
    $('#peelGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-peel]');
      if (btn) choosePeel(btn.dataset.peel, true);
    });
  }

  /* ---------- boot ---------- */

  function init() {
    initState();
    syncThemeLabel();
    bindCommon();
    renderDock();

    switch (page) {
      case 'picker': bindPicker(); break;
      case 'studio':
        bindStudio();
        resetTimerOnly();
        setStatus('Ready. Start when the platen is at temperature.');
        break;
      case 'chart': bindChart(); break;
      case 'peel': bindPeelPage(); break;
      default: break;
    }

    renderAll();
  }

  init();
})();
