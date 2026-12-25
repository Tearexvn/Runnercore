/* =========================================================
   Runner Core — V6 Engine
   2-Step Basic Profile + Dedicated PB Assessment (5 Tiers) +
   Injury-Aware Weekly Plan + Real GIFs + Strava Workout + XP
   ========================================================= */

(function () {
  'use strict';

  const DATA = window.RUNNER_CORE_DATA;
  const STORAGE_KEY = 'runner_core_v7_profile';
  const WHEEL_ITEM_H = 44;

  const WHEEL_CONFIG = {
    '5k': {
      label: '5K',
      cols: [
        { key: 'min', unit: 'phút', min: 13, max: 55, def: 26 },
        { key: 'sec', unit: 'giây', min: 0, max: 59, def: 0 }
      ]
    },
    '10k': {
      label: '10K',
      cols: [
        { key: 'min', unit: 'phút', min: 27, max: 110, def: 55 },
        { key: 'sec', unit: 'giây', min: 0, max: 59, def: 0 }
      ]
    },
    '21k': {
      label: 'Half Marathon (21K)',
      cols: [
        { key: 'hr', unit: 'giờ', min: 1, max: 4, def: 2 },
        { key: 'min', unit: 'phút', min: 0, max: 59, def: 5 },
        { key: 'sec', unit: 'giây', min: 0, max: 59, def: 0 }
      ]
    },
    '42k': {
      label: 'Full Marathon (42K)',
      cols: [
        { key: 'hr', unit: 'giờ', min: 2, max: 7, def: 4 },
        { key: 'min', unit: 'phút', min: 0, max: 59, def: 15 },
        { key: 'sec', unit: 'giây', min: 0, max: 59, def: 0 }
      ]
    }
  };

  /* ---------------- Web Audio API Sound Engine ---------------- */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    tone(freq, dur, type = 'sine', vol = 0.17, delay = 0) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;

      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    tick() { this.tone(700, 0.09, 'triangle', 0.16); }
    go() {
      this.tone(880, 0.12, 'sine', 0.2, 0);
      this.tone(1174.66, 0.24, 'sine', 0.22, 0.12);
    }
    rest() {
      this.tone(587.33, 0.12, 'sine', 0.17, 0);
      this.tone(440, 0.22, 'sine', 0.15, 0.13);
    }
    switchSide() {
      this.tone(740, 0.1, 'triangle', 0.18, 0);
      this.tone(987.77, 0.14, 'triangle', 0.18, 0.11);
    }
    finish() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.18, i * 0.11));
    }
    levelUp() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.2, i * 0.1));
    }
  }

  /* ---------------- LocalStorage & Scoring Engine ---------------- */
  function getWeekKey() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const days = Math.floor((now - start) / 86400000);
    return `${now.getFullYear()}-W${Math.ceil((days + start.getDay() + 1) / 7)}`;
  }

  function defaultStore() {
    return {
      onboarded: false,
      soundEnabled: true,
      xp: 0,
      profile: {
        heightCm: 170,
        weightKg: 65,
        bmi: 22.5,
        gender: 'male',
        goal: 'endurance',
        strengthDays: 3
      },
      assessment: {
        evaluated: false,
        noPb: false,
        selectedDistances: ['5k'],
        pbs: {
          '5k': { min: 26, sec: 0 },
          '10k': { min: 55, sec: 0 },
          '21k': { hr: 2, min: 5, sec: 0 },
          '42k': { hr: 4, min: 15, sec: 0 }
        },
        tenure: 'new',
        runsPerWeek: '1to2',
        weeklyKm: 'under10',
        longestRun: 'under5',
        gymFreq: 'never',
        strengthSelf: 'normal',
        injuries: ['none'],
        result: null
      },
      completedCount: 0,
      totalSeconds: 0,
      weekKey: getWeekKey(),
      weekSessions: 0,
      history: [],
      plan: {
        active: false,
        config: null,
        startDateISO: null,
        dayLogs: {},
        completedKeys: []
      },
      programs30: {}, // { [programId]: [1, 2, ...] } independent 30-day progress
      priorityPrograms: ['core-back-30'] // up to 5 pinned 30-day program IDs
    };
  }

  function loadStore() {
    const def = defaultStore();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = Object.assign({}, def, JSON.parse(raw));
      parsed.profile = Object.assign({}, def.profile, parsed.profile || {});
      parsed.assessment = Object.assign({}, def.assessment, parsed.assessment || {});
      parsed.assessment.pbs = Object.assign({}, def.assessment.pbs, parsed.assessment.pbs || {});
      parsed.plan = Object.assign({}, def.plan, parsed.plan || {});
      parsed.programs30 = Object.assign({}, def.programs30, parsed.programs30 || {});
      if (!Array.isArray(parsed.plan.completedKeys)) parsed.plan.completedKeys = [];
      if (!parsed.plan.dayLogs || typeof parsed.plan.dayLogs !== 'object') parsed.plan.dayLogs = {};
      if (!Array.isArray(parsed.priorityPrograms)) {
        parsed.priorityPrograms = [...def.priorityPrograms];
      } else {
        const validIds = new Set(DATA.programs30.map((p) => p.id));
        parsed.priorityPrograms = parsed.priorityPrograms.filter((id) => validIds.has(id)).slice(0, 5);
      }
      if (parsed.weekKey !== getWeekKey()) {
        parsed.weekKey = getWeekKey();
        parsed.weekSessions = 0;
      }
      return parsed;
    } catch (e) {
      return def;
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function calcBmi(heightCm, weightKg) {
    const h = Math.max(120, Math.min(220, Number(heightCm) || 168)) / 100;
    const w = Math.max(35, Math.min(150, Number(weightKg) || 62));
    return Number((w / (h * h)).toFixed(1));
  }

  function getBmiCategory(bmi) {
    if (bmi < 18.5) return 'Hơi gầy';
    if (bmi < 23.5) return 'Cân đối';
    if (bmi < 26) return 'Hơi thừa cân';
    return 'Cần giảm tải khớp';
  }

  function scoreSinglePb(distKey, totalMinutes, gender) {
    const bench = DATA.pbBenchmarks[distKey];
    if (!bench || !totalMinutes || totalMinutes <= 0) return null;
    const mult = gender === 'female' ? 1.1 : 1.0;
    const [cNewbie, cInter, cStrong, cSemi] = bench.cutoffs.map((c) => c * mult);

    let score = 15;
    let tierName = 'Newbie';
    if (totalMinutes > cNewbie) {
      score = Math.max(8, Math.round(22 - ((totalMinutes - cNewbie) / cNewbie) * 20));
      tierName = 'Newbie';
    } else if (totalMinutes > cInter) {
      const ratio = (cNewbie - totalMinutes) / (cNewbie - cInter);
      score = Math.round(28 + ratio * 19);
      tierName = 'Phong trào';
    } else if (totalMinutes > cStrong) {
      const ratio = (cInter - totalMinutes) / (cInter - cStrong);
      score = Math.round(48 + ratio * 19);
      tierName = 'Phong trào mạnh';
    } else if (totalMinutes > cSemi) {
      const ratio = (cStrong - totalMinutes) / (cStrong - cSemi);
      score = Math.round(68 + ratio * 16);
      tierName = 'Bán chuyên';
    } else {
      const ratio = Math.min(1, (cSemi - totalMinutes) / (cSemi * 0.15));
      score = Math.round(86 + ratio * 14);
      tierName = 'Chuyên nghiệp';
    }
    return { distKey, label: bench.label, totalMinutes, score, tierName };
  }

  function formatPbDisplay(distKey, pbObj) {
    if (!pbObj) return null;
    if (distKey === '5k' || distKey === '10k') {
      const m = Number(pbObj.min) || 0;
      const s = Number(pbObj.sec) || 0;
      if (!m) return null;
      return { totalMinutes: m + s / 60, text: `${m}p${String(s).padStart(2, '0')}s` };
    }
    const h = Number(pbObj.hr) || 0;
    const m = Number(pbObj.min) || 0;
    const s = Number(pbObj.sec) || 0;
    if (!h && !m) return null;
    return { totalMinutes: h * 60 + m + s / 60, text: `${h}h${String(m).padStart(2, '0')}p${s ? String(s).padStart(2, '0') + 's' : ''}` };
  }

  // Strict Easter Egg Detector: ONLY triggers if user intentionally spams EVERY SINGLE MAX option!
  function checkSiVuongEasterEgg(assessDraft) {
    if (assessDraft.noPb) return false;
    const ticked = Array.isArray(assessDraft.selectedDistances) ? assessDraft.selectedDistances : [];
    const hasAll4 = ['5k', '10k', '21k', '42k'].every((k) => ticked.includes(k));
    if (!hasAll4) return false;

    const pbs = assessDraft.pbs || {};
    const max5k = Number(pbs['5k']?.min) === WHEEL_CONFIG['5k'].cols[0].min; // 13p
    const max10k = Number(pbs['10k']?.min) === WHEEL_CONFIG['10k'].cols[0].min; // 27p
    const max21k = Number(pbs['21k']?.hr) === WHEEL_CONFIG['21k'].cols[0].min && Number(pbs['21k']?.min) === 0; // 1h00p
    const max42k = Number(pbs['42k']?.hr) === WHEEL_CONFIG['42k'].cols[0].min && Number(pbs['42k']?.min) === 0; // 2h00p
    if (!(max5k && max10k && max21k && max42k)) return false;

    const maxVolume =
      assessDraft.tenure === 'over18m' &&
      assessDraft.runsPerWeek === 'over5' &&
      assessDraft.weeklyKm === 'over55' &&
      assessDraft.longestRun === 'over42';
    const maxStrength = assessDraft.gymFreq === 'over2' && assessDraft.strengthSelf === 'strong';

    return maxVolume && maxStrength;
  }

  // Transparent 5-tier Assessment Engine (ONLY evaluates ticked distances!)
  function computeAssessmentResult(assessDraft, gender) {
    const isSiVuong = checkSiVuongEasterEgg(assessDraft);
    let bestPb = null;
    const ticked = Array.isArray(assessDraft.selectedDistances) ? assessDraft.selectedDistances : [];
    if (!assessDraft.noPb && ticked.length > 0) {
      ticked.forEach((dk) => {
        const parsed = formatPbDisplay(dk, assessDraft.pbs[dk] || {});
        if (!parsed) return;
        const res = scoreSinglePb(dk, parsed.totalMinutes, gender);
        if (res && (!bestPb || res.score > bestPb.score)) {
          bestPb = { ...res, text: parsed.text };
        }
      });
    }

    // 2. Volume & Experience score (0–100)
    const tenureMap = { new: 15, '3to6m': 40, '6to18m': 70, over18m: 95 };
    const runsMap = { '1to2': 25, '3': 55, '4to5': 80, over5: 100 };
    const kmMap = { under10: 15, '10to20': 40, '20to35': 65, '35to55': 85, over55: 100 };
    const volumeScore = Math.round(
      (tenureMap[assessDraft.tenure] || 15) * 0.35 +
      (runsMap[assessDraft.runsPerWeek] || 25) * 0.25 +
      (kmMap[assessDraft.weeklyKm] || 15) * 0.4
    );

    // 3. Strength background score (0–100)
    const gymMap = { never: 20, sometimes: 48, '1to2': 78, over2: 98 };
    const selfMap = { weak: 25, normal: 60, strong: 92 };
    const strengthScore = Math.round(
      (gymMap[assessDraft.gymFreq] || 20) * 0.55 +
      (selfMap[assessDraft.strengthSelf] || 60) * 0.45
    );

    // 4. Weighted Base Score + Endurance & Multi-Distance Bonuses (additive only!)
    const tickedCount = !assessDraft.noPb ? ticked.length : 0;
    const multiDistBonus = tickedCount >= 2 ? Math.min(6, (tickedCount - 1) * 2) : 0;
    const longestInfo = DATA.longestRunOptions[assessDraft.longestRun] || DATA.longestRunOptions.under5;
    const enduranceBonus = longestInfo.bonus || 0;

    let baseScore = 0;
    let breakdown = [];
    let reason = '';

    if (bestPb) {
      baseScore = Math.round(bestPb.score * 0.55 + volumeScore * 0.25 + strengthScore * 0.20);
      breakdown = [
        { label: `Điểm thành tích (PB ${bestPb.label}: ${bestPb.text})`, score: `${bestPb.score} điểm` },
        { label: `Điểm khối lượng & kinh nghiệm`, score: `${volumeScore} điểm` },
        { label: `Điểm nền tảng thể lực`, score: `${strengthScore} điểm` }
      ];
      if (multiDistBonus > 0) {
        breakdown.push({ label: `Điểm thưởng đa cự ly (${tickedCount}/4 cự ly)`, score: `+${multiDistBonus} điểm` });
      }
      if (enduranceBonus > 0) {
        breakdown.push({ label: `Điểm độ bền (xa nhất: ${longestInfo.label})`, score: `+${enduranceBonus} điểm` });
      }
    } else {
      baseScore = Math.round(volumeScore * 0.65 + strengthScore * 0.35);
      breakdown = [
        { label: `Điểm thành tích (PB)`, score: `Chưa có` },
        { label: `Điểm khối lượng & kinh nghiệm`, score: `${volumeScore} điểm` },
        { label: `Điểm nền tảng thể lực`, score: `${strengthScore} điểm` }
      ];
      if (enduranceBonus > 0) {
        breakdown.push({ label: `Điểm độ bền (xa nhất: ${longestInfo.label})`, score: `+${enduranceBonus} điểm` });
      }
    }

    const totalBonus = multiDistBonus + enduranceBonus;
    const totalScore = Math.min(100, baseScore + totalBonus);

    // Map 0–100 to 5 Ranks
    let rank = DATA.ranks[0];
    if (totalScore >= 85) rank = DATA.ranks[4];
    else if (totalScore >= 68) rank = DATA.ranks[3];
    else if (totalScore >= 48) rank = DATA.ranks[2];
    else if (totalScore >= 28) rank = DATA.ranks[1];

    if (bestPb) {
      reason = `Thành tích ${bestPb.label} (${bestPb.text}) và khối lượng ${DATA.weeklyKmLabels[assessDraft.weeklyKm]} phù hợp với hạng ${rank.name}. Giáo án tập trung củng cố sức mạnh ổn định và duy trì phong độ.`;
    } else {
      reason = `Với nền tảng hiện tại, hạng ${rank.name} là điểm khởi đầu phù hợp để xây dựng sức mạnh bổ trợ bền vững và hạn chế chấn thương.`;
    }

    const activeInjuries = (assessDraft.injuries || []).filter((id) => id !== 'none');
    const injuryNames = activeInjuries
      .map((id) => (DATA.injuryOptions.find((o) => o.id === id) || {}).label)
      .filter(Boolean);

    return {
      rankId: isSiVuong ? 'pro' : rank.id,
      rankName: isSiVuong ? 'Chuyên nghiệp' : rank.name,
      isSiVuong,
      totalScore,
      bestPb,
      volumeScore,
      strengthScore,
      breakdown,
      reason,
      injuryNames
    };
  }

  function getRankByXp(xp) {
    let current = DATA.ranks[0];
    for (const r of DATA.ranks) {
      if (xp >= r.minXp) current = r;
    }
    return current;
  }

  function getNextRank(currentRank) {
    const idx = DATA.ranks.findIndex((r) => r.id === currentRank.id);
    return idx >= 0 && idx < DATA.ranks.length - 1 ? DATA.ranks[idx + 1] : null;
  }

  /* ---------------- App State ---------------- */
  const sound = new SoundEngine();
  const state = {
    store: loadStore(),
    currentGroupId: 'core',
    currentVariant: 'A',
    currentProgramId: null,
    activeProgramContext: null, // { programId, programName, dayNum, dayObj }
    activePlanContext: null,
    activeRunContext: null,     // { weekNum, dayIndex, dayObj, rpe }
    pendingCrossTrainKey: null, // auto-marks "Tập bổ trợ" day when user finishes a workout in Tab 1
    reviewingSession: null,
    reviewReturnView: 'home',
    reviewReturnTab: 'tabProgress',
    generatedPlanCache: null,
    planWizDraft: {
      step: 1,
      goal: '10k',
      currentWeeklyKm: 20,
      paceMin: 6,
      paceSec: 0,
      goalType: 'finish', // 'finish' | 'time'
      targetHr: 0,
      targetMin: 50,
      targetSec: 0,
      runsPerWeek: 4,
      longRunDay: 6, // 6 = Chủ Nhật
      durationWeeks: 8
    },
    basicDraft: { step: 1, heightCm: 170, weightKg: 65, gender: 'male', goal: 'endurance', strengthDays: 3 },
    assessDraft: {
      step: 1,
      noPb: false,
      selectedDistances: ['5k'],
      pbs: { '5k': { min: 26, sec: 0 }, '10k': { min: 55, sec: 0 }, '21k': { hr: 2, min: 5, sec: 0 }, '42k': { hr: 4, min: 15, sec: 0 } },
      tenure: 'new',
      runsPerWeek: '1to2',
      weeklyKm: 'under10',
      longestRun: 'under5',
      gymFreq: 'never',
      strengthSelf: 'normal',
      injuries: ['none'],
      computed: null
    },
    pendingSummary: { group: null, completedEx: 0, totalEx: 5, durationSec: 0, endedEarly: false, completionPct: 100, rpe: 6 },
    workout: {
      group: null, variant: 'A', sessionTitle: '', exercises: [], index: 0, setIndex: 1, side: 'left', phase: 'work',
      remainingSec: 30, phaseTotalSec: 30,
      elapsedSec: 0, completedExercises: 0, isPaused: false, renderedSvgId: null, timerId: null, countdownId: null
    }
  };
  sound.enabled = state.store.soundEnabled;

  /* ---------------- DOM Elements ---------------- */
  const el = {
    viewOnboarding: document.getElementById('viewOnboarding'),
    viewAssessment: document.getElementById('viewAssessment'),
    viewPlanWizard: document.getElementById('viewPlanWizard'),
    viewHome: document.getElementById('viewHome'),
    viewProgram: document.getElementById('viewProgram'),
    viewDetail: document.getElementById('viewDetail'),
    viewWorkout: document.getElementById('viewWorkout'),
    viewSummary: document.getElementById('viewSummary'),
    viewRunDetail: document.getElementById('viewRunDetail'),
    viewPlanHistory: document.getElementById('viewPlanHistory'),
    viewPriorityPicker: document.getElementById('viewPriorityPicker'),
    viewReview: document.getElementById('viewReview'),

    // Basic Onboarding
    skipSurveyBtn: document.getElementById('skipSurveyBtn'),
    onboardStepText: document.getElementById('onboardStepText'),
    onboardProgressBar: document.getElementById('onboardProgressBar'),
    onboardSteps: document.querySelectorAll('.onboard-step'),
    heightWheelWrap: document.getElementById('heightWheelWrap'),
    weightWheelWrap: document.getElementById('weightWheelWrap'),
    heightLiveVal: document.getElementById('heightLiveVal'),
    weightLiveVal: document.getElementById('weightLiveVal'),
    bmiPreviewVal: document.getElementById('bmiPreviewVal'),
    onboardBackBtn: document.getElementById('onboardBackBtn'),
    onboardNextBtn: document.getElementById('onboardNextBtn'),
    onboardNextLabel: document.getElementById('onboardNextLabel'),

    // Dedicated Assessment
    assessCloseBtn: document.getElementById('assessCloseBtn'),
    assessStepBadge: document.getElementById('assessStepBadge'),
    assessProgressBar: document.getElementById('assessProgressBar'),
    assessSteps: document.querySelectorAll('.assess-step'),
    distToggleGrid: document.getElementById('distToggleGrid'),
    pbWheelContainer: document.getElementById('pbWheelContainer'),
    injuryChipGrid: document.getElementById('injuryChipGrid'),
    assessResultBadge: document.getElementById('assessResultBadge'),
    assessResultRank: document.getElementById('assessResultRank'),
    assessTotalScore: document.getElementById('assessTotalScore'),
    siVuongCard: document.getElementById('siVuongCard'),
    bellChartCard: document.getElementById('bellChartCard'),
    bellClipRect: document.getElementById('bellClipRect'),
    bellMarker: document.getElementById('bellMarker'),
    bellAxisLabels: document.getElementById('bellAxisLabels'),
    bellPositionCaption: document.getElementById('bellPositionCaption'),
    assessBreakdownList: document.getElementById('assessBreakdownList'),
    assessReasonBox: document.getElementById('assessReasonBox'),
    assessInjuryNote: document.getElementById('assessInjuryNote'),
    assessBackBtn: document.getElementById('assessBackBtn'),
    assessNextBtn: document.getElementById('assessNextBtn'),
    assessNextLabel: document.getElementById('assessNextLabel'),

    // Home (Tập ngay — 3 Horizontal Carousels of 30-Day Programs) & Adaptive Nav
    headerXpCount: document.getElementById('headerXpCount'),
    homeSoundBtn: document.getElementById('homeSoundBtn'),
    homeSoundIcon: document.getElementById('homeSoundIcon'),
    programCarousels: document.getElementById('programCarousels'),
    allNavTabBtns: document.querySelectorAll('[data-tab]'),
    homeTabs: document.querySelectorAll('.home-tab'),

    // 30-Day Program Sheet
    programBackBtn: document.getElementById('programBackBtn'),
    programProgressPill: document.getElementById('programProgressPill'),
    programTag: document.getElementById('programTag'),
    programTitle: document.getElementById('programTitle'),
    programDesc: document.getElementById('programDesc'),
    programDiffText: document.getElementById('programDiffText'),
    programPctText: document.getElementById('programPctText'),
    programProgressBar: document.getElementById('programProgressBar'),
    programDaysContainer: document.getElementById('programDaysContainer'),

    // Plan Wizard & Schedule (Garmin Coach 5-Step Wizard)
    planWizCloseBtn: document.getElementById('planWizCloseBtn'),
    planWizStepBadge: document.getElementById('planWizStepBadge'),
    planWizProgressBar: document.getElementById('planWizProgressBar'),
    planWizSteps: document.querySelectorAll('.plan-wiz-step'),
    pwKmLiveVal: document.getElementById('pwKmLiveVal'),
    pwKmWheelWrap: document.getElementById('pwKmWheelWrap'),
    pwPaceLiveVal: document.getElementById('pwPaceLiveVal'),
    pwPaceWheelWrap: document.getElementById('pwPaceWheelWrap'),
    pwTargetHeading: document.getElementById('pwTargetHeading'),
    pwTargetCardLabel: document.getElementById('pwTargetCardLabel'),
    pwTargetTimeLive: document.getElementById('pwTargetTimeLive'),
    pwTargetWheelWrap: document.getElementById('pwTargetWheelWrap'),
    pwTargetPaceLive: document.getElementById('pwTargetPaceLive'),
    pwAmbitiousNote: document.getElementById('pwAmbitiousNote'),
    pwDurationGrid: document.getElementById('pwDurationGrid'),
    pwSafetyValveNote: document.getElementById('pwSafetyValveNote'),
    planWizBackBtn: document.getElementById('planWizBackBtn'),
    planWizNextBtn: document.getElementById('planWizNextBtn'),
    planWizNextLabel: document.getElementById('planWizNextLabel'),

    planEmptyState: document.getElementById('planEmptyState'),
    activatePlanBtn: document.getElementById('activatePlanBtn'),
    planActiveState: document.getElementById('planActiveState'),
    planOvMeta: document.getElementById('planOvMeta'),
    planOvAdaptiveBadge: document.getElementById('planOvAdaptiveBadge'),
    openPlanHistoryBtn: document.getElementById('openPlanHistoryBtn'),
    planSettingsToggleBtn: document.getElementById('planSettingsToggleBtn'),
    planSettingsMenu: document.getElementById('planSettingsMenu'),
    recreatePlanBtn: document.getElementById('recreatePlanBtn'),
    cancelPlanBtn: document.getElementById('cancelPlanBtn'),
    gcWeekStrip: document.getElementById('gcWeekStrip'),
    planAdaptiveBanner: document.getElementById('planAdaptiveBanner'),
    planAdaptiveIcon: document.getElementById('planAdaptiveIcon'),
    planAdaptiveText: document.getElementById('planAdaptiveText'),
    rollingWindowRange: document.getElementById('rollingWindowRange'),
    scheduleList: document.getElementById('scheduleList'),

    // Plan History Sheet
    planHistoryBackBtn: document.getElementById('planHistoryBackBtn'),
    planHistoryCountPill: document.getElementById('planHistoryCountPill'),
    planHistoryList: document.getElementById('planHistoryList'),

    // My Priorities (Tab 1) & Priority Picker Sheet
    priorityCountPill: document.getElementById('priorityCountPill'),
    priorityCarouselTrack: document.getElementById('priorityCarouselTrack'),
    priorityPickerBackBtn: document.getElementById('priorityPickerBackBtn'),
    priorityPickerCountPill: document.getElementById('priorityPickerCountPill'),
    priorityPickerList: document.getElementById('priorityPickerList'),

    // Run Detail & Log Sheet
    runDetailBackBtn: document.getElementById('runDetailBackBtn'),
    runDetailDayPill: document.getElementById('runDetailDayPill'),
    runDetailKind: document.getElementById('runDetailKind'),
    runDetailTitle: document.getElementById('runDetailTitle'),
    runDetailCue: document.getElementById('runDetailCue'),
    runDetailTargetKm: document.getElementById('runDetailTargetKm'),
    runDetailPace: document.getElementById('runDetailPace'),
    runLoggedCard: document.getElementById('runLoggedCard'),
    runLoggedXp: document.getElementById('runLoggedXp'),
    runLoggedKm: document.getElementById('runLoggedKm'),
    runLoggedExtraVal: document.getElementById('runLoggedExtraVal'),
    runLoggedExtraLabel: document.getElementById('runLoggedExtraLabel'),
    runLoggedRpe: document.getElementById('runLoggedRpe'),
    runLoggedFastestBox: document.getElementById('runLoggedFastestBox'),
    runLoggedNote: document.getElementById('runLoggedNote'),
    runLogFormCard: document.getElementById('runLogFormCard'),
    runActualKmLabel: document.getElementById('runActualKmLabel'),
    runActualKmInput: document.getElementById('runActualKmInput'),
    runSteadyFields: document.getElementById('runSteadyFields'),
    runAvgPaceLiveVal: document.getElementById('runAvgPaceLiveVal'),
    runAvgPaceWheelWrap: document.getElementById('runAvgPaceWheelWrap'),
    runSpeedFields: document.getElementById('runSpeedFields'),
    runIntervalOutcomeGroup: document.getElementById('runIntervalOutcomeGroup'),
    runFastestKmInput: document.getElementById('runFastestKmInput'),
    runRpeLabelVal: document.getElementById('runRpeLabelVal'),
    runRpeGrid: document.getElementById('runRpeGrid'),
    runNoteInput: document.getElementById('runNoteInput'),
    saveRunLogBtn: document.getElementById('saveRunLogBtn'),
    saveRunLogLabel: document.getElementById('saveRunLogLabel'),

    // Profile (Hồ sơ)
    profileUnevaluatedCard: document.getElementById('profileUnevaluatedCard'),
    profileStartAssessBtn: document.getElementById('profileStartAssessBtn'),
    profileDetailCard: document.getElementById('profileDetailCard'),
    profileRankEmblem: document.getElementById('profileRankEmblem'),
    profileRankName: document.getElementById('profileRankName'),
    profileRankTagline: document.getElementById('profileRankTagline'),
    profileXpBadge: document.getElementById('profileXpBadge'),
    profileXpProgressText: document.getElementById('profileXpProgressText'),
    profileXpNeededText: document.getElementById('profileXpNeededText'),
    profileXpBar: document.getElementById('profileXpBar'),
    profileBellCard: document.getElementById('profileBellCard'),
    profileBellClipRect: document.getElementById('profileBellClipRect'),
    profileBellMarker: document.getElementById('profileBellMarker'),
    profileBellAxis: document.getElementById('profileBellAxis'),
    profileBellCaption: document.getElementById('profileBellCaption'),
    profileReasonNote: document.getElementById('profileReasonNote'),
    profileBioGrid: document.getElementById('profileBioGrid'),
    updateAssessBtn: document.getElementById('updateAssessBtn'),
    retakeBasicBtn: document.getElementById('retakeBasicBtn'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),
    statTotalSessions: document.getElementById('statTotalSessions'),
    statTotalMinutes: document.getElementById('statTotalMinutes'),
    statWeeklyDone: document.getElementById('statWeeklyDone'),
    historyList: document.getElementById('historyList'),

    // Detail & Workout & Summary
    detailBackBtn: document.getElementById('detailBackBtn'),
    detailLevelPill: document.getElementById('detailLevelPill'),
    detailTag: document.getElementById('detailTag'),
    detailTitle: document.getElementById('detailTitle'),
    detailDesc: document.getElementById('detailDesc'),
    variantSwitcher: document.getElementById('variantSwitcher'),
    detailTotalTime: document.getElementById('detailTotalTime'),
    detailExCount: document.getElementById('detailExCount'),
    detailTotalSets: document.getElementById('detailTotalSets'),
    detailExerciseList: document.getElementById('detailExerciseList'),
    startWorkoutBtn: document.getElementById('startWorkoutBtn'),

    countdownOverlay: document.getElementById('countdownOverlay'),
    countdownGroupLabel: document.getElementById('countdownGroupLabel'),
    countdownNumber: document.getElementById('countdownNumber'),
    countdownFirstEx: document.getElementById('countdownFirstEx'),
    workoutGroupName: document.getElementById('workoutGroupName'),
    workoutStepBadge: document.getElementById('workoutStepBadge'),
    workoutSoundBtn: document.getElementById('workoutSoundBtn'),
    workoutSoundIcon: document.getElementById('workoutSoundIcon'),
    overallProgressFill: document.getElementById('overallProgressFill'),
    workoutStage: document.getElementById('workoutStage'),
    workoutPhaseBanner: document.getElementById('workoutPhaseBanner'),
    workoutTimerDigits: document.getElementById('workoutTimerDigits'),
    workoutTempoLine: document.getElementById('workoutTempoLine'),
    phaseBarTrack: document.getElementById('phaseBarTrack'),
    phaseBarFill: document.getElementById('phaseBarFill'),
    workoutSvgStage: document.getElementById('workoutSvgStage'),
    workoutExName: document.getElementById('workoutExName'),
    workoutSideBadge: document.getElementById('workoutSideBadge'),
    workoutExDosage: document.getElementById('workoutExDosage'),
    workoutExTip: document.getElementById('workoutExTip'),
    upNextName: document.getElementById('upNextName'),
    holdEndBtn: document.getElementById('holdEndBtn'),
    holdEndFill: document.getElementById('holdEndFill'),
    holdEndLabel: document.getElementById('holdEndLabel'),
    workoutPauseBtn: document.getElementById('workoutPauseBtn'),
    wkPauseIcon: document.getElementById('wkPauseIcon'),
    wkPlayIcon: document.getElementById('wkPlayIcon'),
    wkCheckIcon: document.getElementById('wkCheckIcon'),
    wkPauseLabel: document.getElementById('wkPauseLabel'),
    workoutNextBtn: document.getElementById('workoutNextBtn'),

    summaryHeadline: document.getElementById('summaryHeadline'),
    summaryTime: document.getElementById('summaryTime'),
    summaryCompleted: document.getElementById('summaryCompleted'),
    summaryGroup: document.getElementById('summaryGroup'),
    summaryXpPreview: document.getElementById('summaryXpPreview'),
    completionSlider: document.getElementById('completionSlider'),
    completionPctVal: document.getElementById('completionPctVal'),
    quickPctChips: document.querySelectorAll('.quick-chip'),
    rpeLabelVal: document.getElementById('rpeLabelVal'),
    rpeGrid: document.getElementById('rpeGrid'),
    workoutNoteInput: document.getElementById('workoutNoteInput'),
    saveFeedbackBtn: document.getElementById('saveFeedbackBtn'),
    saveFeedbackLabel: document.getElementById('saveFeedbackLabel'),

    // Review Screen
    reviewBackBtn: document.getElementById('reviewBackBtn'),
    reviewDatePill: document.getElementById('reviewDatePill'),
    reviewTag: document.getElementById('reviewTag'),
    reviewTitle: document.getElementById('reviewTitle'),
    reviewSubtitle: document.getElementById('reviewSubtitle'),
    reviewDuration: document.getElementById('reviewDuration'),
    reviewXp: document.getElementById('reviewXp'),
    reviewCompletion: document.getElementById('reviewCompletion'),
    reviewRpe: document.getElementById('reviewRpe'),
    reviewNoteBox: document.getElementById('reviewNoteBox'),
    reviewExCount: document.getElementById('reviewExCount'),
    reviewExerciseList: document.getElementById('reviewExerciseList'),
    repeatSessionBtn: document.getElementById('repeatSessionBtn'),

    levelUpModal: document.getElementById('levelUpModal'),
    levelUpBadge: document.getElementById('levelUpBadge'),
    levelUpTitle: document.getElementById('levelUpTitle'),
    levelUpDesc: document.getElementById('levelUpDesc'),
    closeLevelUpBtn: document.getElementById('closeLevelUpBtn'),

    toast: document.getElementById('toast')
  };

  /* ---------------- Utilities ---------------- */
  let toastTimeout = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.toast.classList.remove('show'), 3200);
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getCurrentRank() {
    return getRankByXp(state.store.xp);
  }

  function getSessionData(groupId, variant = 'A') {
    const rank = getCurrentRank();
    return DATA.getSessionExercises(groupId, variant, rank.id);
  }

  function estimateSessionMinutes(exercises) {
    const totalSec = exercises.reduce((sum, ex) => {
      const sideMult = ex.unilateral ? 2 : 1;
      const setWork = (ex.type === 'time' ? ex.durationSec : 28) * sideMult + (ex.unilateral ? 6 : 0);
      return sum + ex.sets * setWork + Math.max(0, ex.sets) * ex.restSec;
    }, 0);
    return Math.max(2, Math.round(totalSec / 60));
  }

  function formatExDosageShort(ex) {
    if (ex.type === 'time') {
      return ex.unilateral
        ? `${ex.sets} hiệp × ${ex.durationSec}s / mỗi bên`
        : `${ex.sets} hiệp × ${ex.durationSec}s`;
    }
    const cleanReps = String(ex.reps || '').replace(/\/\s*bên/gi, '').trim();
    return ex.unilateral
      ? `${ex.sets} hiệp × ${cleanReps} / mỗi bên`
      : `${ex.sets} hiệp × ${cleanReps}`;
  }

  function renderAnimatedSvgFallback(ex) {
    const svg = DATA.svgs[ex.svgKey] || DATA.svgs.squat || '';
    return svg;
  }

  function renderExerciseMedia(exOrId, altText) {
    if (typeof exOrId === 'string') {
      return `<img class="ex-gif" src="gifs/${exOrId}.gif" alt="${escapeHtml(altText)}" data-fallback-group="true" loading="lazy" />`;
    }
    const ex = exOrId;
    if (!ex.gifId) {
      return renderAnimatedSvgFallback(ex);
    }
    return `<img class="ex-gif" src="gifs/${ex.gifId}.gif" alt="${escapeHtml(ex.name)}" data-fallback-ex="${ex.id}" loading="lazy" />`;
  }

  function attachGifFallbacks(container, exercisesList = []) {
    container.querySelectorAll('img[data-fallback-ex]').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const ex = exercisesList.find((e) => e.id === img.dataset.fallbackEx);
          const parent = img.parentElement;
          if (!parent) return;
          parent.classList.add('is-fallback');
          parent.innerHTML = ex ? renderAnimatedSvgFallback(ex) : '';
        },
        { once: true }
      );
    });
  }

  function switchView(viewEl) {
    [el.viewOnboarding, el.viewAssessment, el.viewPlanWizard, el.viewHome, el.viewProgram, el.viewDetail, el.viewWorkout, el.viewSummary, el.viewRunDetail, el.viewPlanHistory, el.viewPriorityPicker, el.viewReview].forEach((v) => {
      v.classList.toggle('active', v === viewEl);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function switchHomeTab(tabId) {
    el.homeTabs.forEach((tab) => tab.classList.toggle('active', tab.id === tabId));
    el.allNavTabBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabId));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------------- Shared Precision Scroll Wheel Picker ---------------- */
  function createWheelColumn({ min, max, initialValue, unit, padZero = false, ariaLabel = '', onChange }) {
    const group = document.createElement('div');
    group.className = 'wheel-col-group';

    const colEl = document.createElement('div');
    colEl.className = 'wheel-col';
    if (ariaLabel) colEl.setAttribute('aria-label', ariaLabel);

    const values = [];
    for (let v = min; v <= max; v++) values.push(v);

    const items = values.map((val, idx) => {
      const item = document.createElement('div');
      item.className = 'wheel-item';
      item.textContent = padZero ? String(val).padStart(2, '0') : String(val);
      item.dataset.val = val;
      item.addEventListener('click', () => {
        setIndex(idx, true);
      });
      colEl.appendChild(item);
      return item;
    });

    const unitEl = document.createElement('span');
    unitEl.className = 'wheel-unit';
    unitEl.textContent = unit;

    group.appendChild(colEl);
    group.appendChild(unitEl);

    let activeIdx = Math.max(0, values.indexOf(Number(initialValue)));
    let settleTimer = null;
    let lastWheelAt = 0;
    let isDragging = false;
    let dragStartY = 0;
    let dragStartTop = 0;

    function highlightOnly(idx) {
      items.forEach((node, i) => node.classList.toggle('active', i === idx));
    }

    function setIndex(idx, snapScroll) {
      const clamped = Math.max(0, Math.min(values.length - 1, idx));
      activeIdx = clamped;
      if (snapScroll) {
        colEl.scrollTop = clamped * WHEEL_ITEM_H;
      }
      highlightOnly(clamped);
      if (typeof onChange === 'function') {
        onChange(values[clamped]);
      }
    }

    // Precision ±1 unit mouse wheel control (prevents multi-line jumping)
    colEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const now = performance.now();
        if (now - lastWheelAt < 50) return;
        lastWheelAt = now;
        const dir = e.deltaY > 0 ? 1 : -1;
        setIndex(activeIdx + dir, true);
      },
      { passive: false }
    );

    // Debounced auto-homing after touch/trackpad scroll stops (110ms)
    colEl.addEventListener('scroll', () => {
      if (!colEl.isConnected || colEl.offsetParent === null || colEl.clientHeight === 0) return;
      const approxIdx = Math.max(0, Math.min(values.length - 1, Math.round(colEl.scrollTop / WHEEL_ITEM_H)));
      if (approxIdx !== activeIdx) {
        activeIdx = approxIdx;
        highlightOnly(approxIdx);
        if (typeof onChange === 'function') onChange(values[approxIdx]);
      }
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        if (isDragging || !colEl.isConnected || colEl.offsetParent === null || colEl.clientHeight === 0) return;
        const finalIdx = Math.max(0, Math.min(values.length - 1, Math.round(colEl.scrollTop / WHEEL_ITEM_H)));
        setIndex(finalIdx, true);
      }, 110);
    });

    // Desktop mouse drag-to-scroll
    colEl.addEventListener('mousedown', (e) => {
      isDragging = true;
      dragStartY = e.clientY;
      dragStartTop = colEl.scrollTop;
      clearTimeout(settleTimer);
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      colEl.scrollTop = dragStartTop - (e.clientY - dragStartY);
    });
    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      const finalIdx = Math.max(0, Math.min(values.length - 1, Math.round(colEl.scrollTop / WHEEL_ITEM_H)));
      setIndex(finalIdx, true);
    });

    // Snap cleanly to initialValue once mounted
    requestAnimationFrame(() => {
      setIndex(activeIdx, true);
    });

    return group;
  }

  /* ---------------- STEP 1: Basic Profile Onboarding (No Ranking!) ---------------- */
  function openBasicOnboarding() {
    const p = state.store.profile;
    state.basicDraft = {
      step: 1,
      heightCm: p.heightCm || 170,
      weightKg: p.weightKg || 65,
      gender: p.gender || 'male',
      goal: p.goal || 'endurance',
      strengthDays: p.strengthDays || 3
    };
    renderBasicBioWheels();
    syncBasicChoiceUI();
    updateBmiPreview();
    renderBasicStep();
    switchView(el.viewOnboarding);
  }

  function renderBasicBioWheels() {
    el.heightWheelWrap.innerHTML = '';
    el.heightWheelWrap.appendChild(
      createWheelColumn({
        min: 130,
        max: 220,
        initialValue: state.basicDraft.heightCm,
        unit: 'cm',
        padZero: false,
        ariaLabel: 'Chiều cao (cm)',
        onChange: (val) => {
          state.basicDraft.heightCm = val;
          el.heightLiveVal.textContent = `${val} cm`;
          updateBmiPreview();
        }
      })
    );

    el.weightWheelWrap.innerHTML = '';
    el.weightWheelWrap.appendChild(
      createWheelColumn({
        min: 35,
        max: 150,
        initialValue: state.basicDraft.weightKg,
        unit: 'kg',
        padZero: false,
        ariaLabel: 'Cân nặng (kg)',
        onChange: (val) => {
          state.basicDraft.weightKg = val;
          el.weightLiveVal.textContent = `${val} kg`;
          updateBmiPreview();
        }
      })
    );
  }

  function syncBasicChoiceUI() {
    document.querySelectorAll('[data-basic-choice]').forEach((groupEl) => {
      const key = groupEl.dataset.basicChoice;
      const val = String(state.basicDraft[key]);
      groupEl.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.value === val);
      });
    });
  }

  function updateBmiPreview() {
    el.heightLiveVal.textContent = `${state.basicDraft.heightCm} cm`;
    el.weightLiveVal.textContent = `${state.basicDraft.weightKg} kg`;
    const bmi = calcBmi(state.basicDraft.heightCm, state.basicDraft.weightKg);
    el.bmiPreviewVal.textContent = `${bmi} • ${getBmiCategory(bmi)}`;
  }

  function renderBasicStep() {
    const step = state.basicDraft.step;
    el.onboardStepText.textContent = `Hồ sơ cơ bản • Bước ${step} / 3`;
    el.onboardProgressBar.style.width = `${Math.round((step / 3) * 100)}%`;
    el.onboardSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === step));
    el.onboardBackBtn.classList.toggle('hidden', step === 1);
    el.onboardNextLabel.textContent = step === 3 ? 'Hoàn tất' : 'Tiếp tục';
  }

  function completeBasicOnboarding() {
    const bmi = calcBmi(state.basicDraft.heightCm, state.basicDraft.weightKg);
    state.store.onboarded = true;
    state.store.profile = {
      heightCm: state.basicDraft.heightCm,
      weightKg: state.basicDraft.weightKg,
      bmi,
      gender: state.basicDraft.gender,
      goal: state.basicDraft.goal,
      strengthDays: Number(state.basicDraft.strengthDays) || 3
    };
    saveStore();
    renderAllHomeViews();
    switchHomeTab('tabWorkouts');
    switchView(el.viewHome);
    showToast(
      state.store.assessment.evaluated
        ? 'Đã cập nhật hồ sơ cơ bản.'
        : 'Đã lưu hồ sơ. Vào mục Hồ sơ để đánh giá trình độ.'
    );
  }

  /* ---------------- STEP 2: Dedicated Level Assessment (Toggles + Wheel Picker + Bell Chart) ---------------- */
  function openAssessment() {
    const a = state.store.assessment;
    state.assessDraft = {
      step: 1,
      noPb: Boolean(a.noPb),
      selectedDistances: Array.isArray(a.selectedDistances) && a.selectedDistances.length ? [...a.selectedDistances] : (a.noPb ? [] : ['5k']),
      pbs: {
        '5k': { min: 26, sec: 0, ...(a.pbs['5k'] || {}) },
        '10k': { min: 55, sec: 0, ...(a.pbs['10k'] || {}) },
        '21k': { hr: 2, min: 5, sec: 0, ...(a.pbs['21k'] || {}) },
        '42k': { hr: 4, min: 15, sec: 0, ...(a.pbs['42k'] || {}) }
      },
      tenure: a.tenure || 'new',
      runsPerWeek: a.runsPerWeek || '1to2',
      weeklyKm: a.weeklyKm || 'under10',
      longestRun: a.longestRun || 'under5',
      gymFreq: a.gymFreq || 'never',
      strengthSelf: a.strengthSelf || 'normal',
      injuries: Array.isArray(a.injuries) && a.injuries.length ? [...a.injuries] : ['none'],
      computed: null
    };

    renderDistanceToggles();
    renderWheelPickers();
    syncAssessChoiceUI();
    renderInjuryChips();
    renderAssessStep();
    switchView(el.viewAssessment);
  }

  function renderDistanceToggles() {
    const d = state.assessDraft;
    el.distToggleGrid.querySelectorAll('.dist-toggle-btn').forEach((btn) => {
      const dist = btn.dataset.dist;
      const active = dist === 'none' ? d.noPb : (!d.noPb && d.selectedDistances.includes(dist));
      btn.classList.toggle('selected', active);
    });
  }

  function formatWheelLiveText(distKey) {
    const parsed = formatPbDisplay(distKey, state.assessDraft.pbs[distKey]);
    return parsed ? parsed.text : '--:--';
  }

  function renderWheelPickers() {
    const d = state.assessDraft;
    if (d.noPb || !d.selectedDistances.length) {
      el.pbWheelContainer.innerHTML = d.noPb
        ? '<div class="wheel-empty-hint">Trình độ sẽ được đánh giá dựa trên kinh nghiệm và khối lượng chạy ở bước sau.</div>'
        : '<div class="wheel-empty-hint">Chọn ít nhất 1 cự ly ở trên để nhập thời gian PB.</div>';
      return;
    }

    el.pbWheelContainer.innerHTML = '';
    const order = ['5k', '10k', '21k', '42k'].filter((k) => d.selectedDistances.includes(k));

    order.forEach((distKey) => {
      const cfg = WHEEL_CONFIG[distKey];
      const pbObj = d.pbs[distKey];

      const card = document.createElement('div');
      card.className = 'wheel-card';
      card.dataset.wheelDist = distKey;

      const head = document.createElement('div');
      head.className = 'wheel-card-head';
      head.innerHTML = `<strong>${cfg.label}</strong><span class="wheel-live-val" data-live-pb="${distKey}">${formatWheelLiveText(distKey)}</span>`;
      card.appendChild(head);

      const wrap = document.createElement('div');
      wrap.className = 'wheel-picker-wrap';

      cfg.cols.forEach((colCfg, colIdx) => {
        if (colIdx > 0) {
          const sep = document.createElement('span');
          sep.className = 'wheel-sep';
          sep.textContent = ':';
          wrap.appendChild(sep);
        }

        const currentVal = Number.isFinite(Number(pbObj[colCfg.key])) ? Number(pbObj[colCfg.key]) : colCfg.def;
        const colGroup = createWheelColumn({
          min: colCfg.min,
          max: colCfg.max,
          initialValue: currentVal,
          unit: colCfg.unit,
          padZero: colCfg.key !== 'hr',
          ariaLabel: `${cfg.label} ${colCfg.unit}`,
          onChange: (val) => {
            state.assessDraft.pbs[distKey][colCfg.key] = val;
            const liveBadge = card.querySelector(`[data-live-pb="${distKey}"]`);
            if (liveBadge) liveBadge.textContent = formatWheelLiveText(distKey);
          }
        });
        wrap.appendChild(colGroup);
      });

      card.appendChild(wrap);
      el.pbWheelContainer.appendChild(card);
    });
  }

  function syncAssessChoiceUI() {
    document.querySelectorAll('[data-assess-choice]').forEach((groupEl) => {
      const key = groupEl.dataset.assessChoice;
      const val = String(state.assessDraft[key]);
      groupEl.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.value === val);
      });
    });
  }

  function renderInjuryChips() {
    el.injuryChipGrid.innerHTML = DATA.injuryOptions
      .map((opt) => {
        const selected = state.assessDraft.injuries.includes(opt.id);
        return `<button type="button" class="injury-chip ${selected ? 'selected' : ''}" data-injury="${opt.id}">${opt.label}</button>`;
      })
      .join('');
  }

  function animateBellChart(totalScore, rank) {
    const pct = Math.max(4, Math.min(97, totalScore));
    const targetClipW = Math.round((pct / 100) * 340);

    // Highlight active rank axis label
    el.bellAxisLabels.querySelectorAll('span').forEach((sp) => {
      sp.classList.toggle('active', sp.dataset.rank === rank.id);
    });

    // Reset to 0 first so animation glides smoothly on every view open
    el.bellClipRect.setAttribute('width', '0');
    el.bellMarker.style.left = '2%';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.bellClipRect.setAttribute('width', String(targetClipW));
        el.bellMarker.style.left = `${pct}%`;
      });
    });

    const topPct = Math.max(2, 100 - totalScore);
    const nextRank = getNextRank(rank);
    if (nextRank) {
      const ptsLeft = Math.max(1, nextRank.minScore - totalScore);
      el.bellPositionCaption.innerHTML = `Bạn đang ở khoảng <strong>Top ${topPct}%</strong> cộng đồng runner • Cần thêm <strong>+${ptsLeft} điểm</strong> để chạm mốc <strong>${nextRank.name}</strong>.`;
    } else {
      el.bellPositionCaption.innerHTML = `Bạn thuộc nhóm tinh hoa <strong>Top ${topPct}%</strong> cộng đồng runner phong trào!`;
    }
  }

  function renderAssessStep() {
    const step = state.assessDraft.step;
    el.assessSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.assessStep) === step));
    el.assessBackBtn.classList.toggle('hidden', step === 1);

    if (step <= 3) {
      el.assessStepBadge.textContent = `Phần ${step} / 3`;
      el.assessProgressBar.style.width = `${Math.round((step / 3) * 100)}%`;
      el.assessNextLabel.textContent = step === 3 ? 'Xem kết quả' : 'Tiếp tục';
    } else {
      el.assessStepBadge.textContent = 'Kết quả';
      el.assessProgressBar.style.width = '100%';
      const res = computeAssessmentResult(state.assessDraft, state.store.profile.gender);
      state.assessDraft.computed = res;
      const rank = DATA.ranks.find((r) => r.id === res.rankId) || DATA.ranks[0];

      if (res.isSiVuong) {
        sound.levelUp();
        el.assessResultBadge.textContent = '👑';
        el.assessResultRank.textContent = 'SĨ VƯƠNG';
        el.assessResultRank.style.color = '#fde047';
        el.assessTotalScore.textContent = 'Tổng điểm: 100 / 100 • MAX TOÀN TẬP';
        el.siVuongCard.classList.remove('hidden');
        el.bellChartCard.classList.add('hidden');
      } else {
        el.assessResultBadge.textContent = rank.badge;
        el.assessResultRank.textContent = rank.name;
        el.assessResultRank.style.color = rank.color;
        el.assessTotalScore.textContent = `Tổng điểm: ${res.totalScore} / 100`;
        el.siVuongCard.classList.add('hidden');
        el.bellChartCard.classList.remove('hidden');
        animateBellChart(res.totalScore, rank);
      }

      el.assessBreakdownList.innerHTML = res.breakdown
        .map((b) => `<div class="breakdown-row"><span>${b.label}</span><strong>${b.score}</strong></div>`)
        .join('');

      el.assessReasonBox.innerHTML = `<strong>Định hướng luyện tập:</strong> ${res.reason}`;

      if (res.injuryNames.length) {
        el.assessInjuryNote.textContent = `🛡️ Ưu tiên bảo vệ: ${res.injuryNames.join(', ')} • Giáo án ${rank.workSec}s/bài (${state.store.profile.strengthDays} buổi/tuần).`;
      } else {
        el.assessInjuryNote.textContent = `Giáo án đề xuất: ${rank.workSec}s/bài • Nghỉ ${rank.restSec}s • ${state.store.profile.strengthDays} buổi bổ trợ/tuần.`;
      }
      el.assessNextLabel.textContent = 'Áp dụng giáo án';
    }
  }

  function saveAssessmentAndApply() {
    const res = state.assessDraft.computed || computeAssessmentResult(state.assessDraft, state.store.profile.gender);
    const rank = DATA.ranks.find((r) => r.id === res.rankId) || DATA.ranks[0];

    state.store.assessment = {
      evaluated: true,
      noPb: state.assessDraft.noPb,
      selectedDistances: [...state.assessDraft.selectedDistances],
      pbs: state.assessDraft.pbs,
      tenure: state.assessDraft.tenure,
      runsPerWeek: state.assessDraft.runsPerWeek,
      weeklyKm: state.assessDraft.weeklyKm,
      longestRun: state.assessDraft.longestRun,
      gymFreq: state.assessDraft.gymFreq,
      strengthSelf: state.assessDraft.strengthSelf,
      injuries: state.assessDraft.injuries,
      result: res
    };

    state.store.xp = Math.max(rank.minXp, state.store.xp);
    if (state.store.completedCount === 0) {
      state.store.xp = rank.minXp;
    }

    saveStore();
    renderAllHomeViews();
    switchHomeTab('tabSchedule');
    switchView(el.viewHome);
    showToast(`Đã cập nhật hạng ${rank.name} và giáo án tuần.`);
  }

  /* ---------------- Render Home, Schedule, Profile ---------------- */
  function renderSoundIcons() {
    const icon = sound.enabled ? '🔊' : '🔇';
    el.homeSoundIcon.textContent = icon;
    el.workoutSoundIcon.textContent = icon;
  }

  function getXpProgressInfo() {
    const xp = state.store.xp;
    const rank = getCurrentRank();
    const next = getNextRank(rank);
    if (!next) return { rank, next: null, pct: 100, needed: 0 };
    const span = next.minXp - rank.minXp;
    const pct = Math.max(0, Math.min(100, Math.round(((xp - rank.minXp) / span) * 100)));
    return { rank, next, pct, needed: Math.max(0, next.minXp - xp) };
  }

  function getTodayScheduleIndex() {
    const jsDay = new Date().getDay(); // 0=Sun..6=Sat -> 0=Mon..6=Sun
    return jsDay === 0 ? 6 : jsDay - 1;
  }

  /* ---------------- Tab 1: My Priorities + 3 Gradient Carousels ---------------- */
  function getProgramDoneDays(programId) {
    const arr = state.store.programs30[programId];
    return Array.isArray(arr) ? arr : [];
  }

  function getNextProgramDay(programId) {
    const done = new Set(getProgramDoneDays(programId));
    for (let d = 1; d <= 30; d++) {
      if (!done.has(d)) return d;
    }
    return 30;
  }

  function renderBoltsHtml(boltsCount) {
    const n = Math.max(1, Math.min(3, Number(boltsCount) || 1));
    return `<div class="bolt-row" aria-label="Độ khó ${n}/3">${[1, 2, 3]
      .map((i) => `<span class="bolt ${i <= n ? 'on' : 'off'}">⚡</span>`)
      .join('')}</div>`;
  }

  function pinPriorityProgram(progId, closeSheet = false) {
    const list = state.store.priorityPrograms;
    if (list.includes(progId)) {
      showToast('Lộ trình này đã được ghim trong Ưu tiên.');
      return false;
    }
    if (list.length >= 5) {
      showToast('Đã đủ tối đa 5 lộ trình ưu tiên.');
      return false;
    }
    list.push(progId);
    saveStore();
    renderProgramCarousels();
    if (closeSheet) {
      switchHomeTab('tabWorkouts');
      switchView(el.viewHome);
    }
    showToast('Đã thêm vào Ưu tiên của tôi.');
    return true;
  }

  function unpinPriorityProgram(progId) {
    const idx = state.store.priorityPrograms.indexOf(progId);
    if (idx < 0) return;
    state.store.priorityPrograms.splice(idx, 1);
    saveStore();
    renderProgramCarousels();
    showToast('Đã gỡ khỏi Ưu tiên của tôi.');
  }

  function togglePriorityProgram(progId) {
    if (state.store.priorityPrograms.includes(progId)) {
      unpinPriorityProgram(progId);
    } else {
      pinPriorityProgram(progId, false);
    }
  }

  function renderPriorityCarousel() {
    if (!el.priorityCarouselTrack || !el.priorityCountPill) return;
    const pinnedIds = state.store.priorityPrograms || [];
    el.priorityCountPill.textContent = `${pinnedIds.length}/5`;

    const cardsHtml = pinnedIds
      .map((pid) => {
        const prog = DATA.programs30.find((p) => p.id === pid);
        if (!prog) return '';
        const doneCount = getProgramDoneDays(prog.id).length;
        const nextDay = getNextProgramDay(prog.id);
        const pct = Math.min(100, Math.round((doneCount / 30) * 100));
        const dayHeadline = doneCount >= 30 ? 'Hoàn thành!' : `Ngày ${nextDay}`;

        return `
          <div class="priority-card" style="--prog-grad: ${prog.gradient}">
            <div class="priority-card-top">
              <div>
                <div class="priority-card-title">${escapeHtml(prog.name)}</div>
                ${renderBoltsHtml(prog.bolts)}
              </div>
              <button type="button" class="priority-unpin-btn" data-unpin-priority="${prog.id}" aria-label="Gỡ khỏi ưu tiên" title="Gỡ khỏi ưu tiên">×</button>
            </div>
            <div class="priority-card-mid">
              <div class="priority-day-big">${dayHeadline}</div>
              <div class="priority-day-sub">${doneCount}/30 Ngày</div>
              <div class="priority-prog-track">
                <div class="priority-prog-fill" style="width: ${pct}%"></div>
              </div>
            </div>
            <button type="button" class="priority-start-pill" data-open-program="${prog.id}">BẮT ĐẦU</button>
          </div>
        `;
      })
      .join('');

    const addSlotHtml =
      pinnedIds.length < 5
        ? `
          <button type="button" class="priority-add-card" data-open-priority-picker="true" aria-label="Thêm lộ trình ưu tiên">
            <span class="priority-add-plus" aria-hidden="true">+</span>
            <strong>Thêm lộ trình ưu tiên</strong>
            <span>Còn ${5 - pinnedIds.length} vị trí trống</span>
          </button>
        `
        : '';

    el.priorityCarouselTrack.innerHTML = cardsHtml + addSlotHtml;
  }

  function openPriorityPicker() {
    const pinnedIds = state.store.priorityPrograms || [];
    el.priorityPickerCountPill.textContent = `${pinnedIds.length} / 5 đã ghim`;

    el.priorityPickerList.innerHTML = DATA.programRows
      .map((row) => {
        const items = DATA.programs30.filter((p) => p.row === row.id);
        const rowsHtml = items
          .map((prog) => {
            const isPinned = pinnedIds.includes(prog.id);
            const doneCount = getProgramDoneDays(prog.id).length;
            return `
              <button type="button" class="picker-row" data-pick-priority="${prog.id}" ${isPinned ? 'aria-disabled="true"' : ''}>
                <div class="picker-row-left">
                  <span class="picker-swatch" style="background: ${prog.gradient}"></span>
                  <div>
                    <strong>${escapeHtml(prog.name)}</strong>
                    <span>${escapeHtml(prog.difficulty)} • ${doneCount}/30 Ngày</span>
                  </div>
                </div>
                <span class="picker-badge ${isPinned ? 'pinned' : 'add'}">${isPinned ? 'Đã ghim' : '+ Ghim'}</span>
              </button>
            `;
          })
          .join('');
        return `
          <div class="picker-group">
            <h3 class="picker-group-title">${escapeHtml(row.title)}</h3>
            <div class="picker-list">${rowsHtml}</div>
          </div>
        `;
      })
      .join('');

    switchView(el.viewPriorityPicker);
  }

  function renderProgramCarousels() {
    renderPriorityCarousel();
    const pinnedIds = state.store.priorityPrograms || [];

    el.programCarousels.innerHTML = DATA.programRows
      .map((row) => {
        const items = DATA.programs30.filter((p) => p.row === row.id);
        const cardsHtml = items
          .map((prog) => {
            const doneCount = getProgramDoneDays(prog.id).length;
            const nextDay = getNextProgramDay(prog.id);
            const isPinned = pinnedIds.includes(prog.id);
            return `
              <div class="prog-grad-card" role="button" tabindex="0" data-open-program="${prog.id}" style="--prog-grad: ${prog.gradient}">
                <div>
                  <div class="prog-grad-top">
                    <h3>${escapeHtml(prog.name)}</h3>
                    <button
                      type="button"
                      class="prog-pin-btn ${isPinned ? 'is-pinned' : ''}"
                      data-toggle-pin="${prog.id}"
                      aria-label="${isPinned ? 'Bỏ ghim ưu tiên' : 'Ghim lên ưu tiên'}"
                      title="${isPinned ? 'Đã ghim lên Ưu tiên' : 'Ghim lên Ưu tiên'}"
                    >${isPinned ? '★' : '☆'}</button>
                  </div>
                  <div class="prog-grad-sub">${escapeHtml(prog.difficulty)} • 30 Ngày</div>
                </div>
                <div class="prog-grad-bottom">
                  <span class="prog-grad-cta">Bắt đầu</span>
                  <span class="prog-grad-day-tag">${doneCount > 0 ? `Ngày ${nextDay}/30` : '0/30 Ngày'}</span>
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <section class="carousel-section" aria-label="${row.title}">
            <div class="carousel-head">
              <div>
                <h2>${row.title}</h2>
                <p>${row.subtitle}</p>
              </div>
              <div class="carousel-arrows">
                <button type="button" class="carousel-arrow-btn" data-carousel-prev="${row.id}" aria-label="Cuộn trái">‹</button>
                <button type="button" class="carousel-arrow-btn" data-carousel-next="${row.id}" aria-label="Cuộn phải">›</button>
              </div>
            </div>
            <div class="carousel-track" data-carousel-track="${row.id}">
              ${cardsHtml}
            </div>
          </section>
        `;
      })
      .join('');
  }

  function openProgramDetail(programId) {
    const prog = DATA.generate30DayProgram(programId);
    if (!prog) return;
    state.currentProgramId = programId;
    renderProgramDetailSheet(prog);
    switchView(el.viewProgram);
  }

  function renderProgramDetailSheet(progObj) {
    const prog = progObj || DATA.generate30DayProgram(state.currentProgramId);
    if (!prog) return;

    const doneDays = getProgramDoneDays(prog.id);
    const doneCount = doneDays.length;
    const pct = Math.min(100, Math.round((doneCount / 30) * 100));

    el.programProgressPill.textContent = `Ngày ${doneCount} / 30`;
    el.programTag.textContent = 'LỘ TRÌNH 30 NGÀY • CALISTHENICS';
    el.programTag.style.color = prog.accent;
    el.programTitle.textContent = prog.name;
    el.programDesc.textContent = prog.goalShort;
    el.programDiffText.textContent = `Độ khó: ${prog.difficulty}`;
    el.programPctText.textContent = `${pct}% hoàn thành`;
    el.programProgressBar.style.width = `${pct}%`;

    el.programDaysContainer.innerHTML = prog.blocks
      .map((block) => {
        const blockDays = prog.days.filter((d) => d.dayNum >= block.start && d.dayNum <= block.end);
        const rowsHtml = blockDays
          .map((d) => {
            const isDone = doneDays.includes(d.dayNum);
            const estMin = d.exercises.length ? estimateSessionMinutes(d.exercises) : 0;
            let actionHtml = '';
            if (d.type === 'strength' || d.type === 'recovery') {
              if (isDone) {
                actionHtml = `<button type="button" class="plan-done-btn" data-review-prog-id="${prog.id}" data-review-prog-day="${d.dayNum}">✓ Xem lại</button>`;
              } else {
                actionHtml = `<button type="button" class="schedule-open-btn" data-start-prog-id="${prog.id}" data-start-prog-day="${d.dayNum}">${
                  d.type === 'strength' ? 'Bắt đầu tập' : 'Xem chi tiết'
                }</button>`;
              }
            } else {
              actionHtml = isDone
                ? `<span class="plan-done-badge">✓ Đã nghỉ</span>`
                : `<button type="button" class="btn-outline-sm" data-mark-rest-prog="${prog.id}" data-mark-rest-day="${d.dayNum}">Đánh dấu</button>`;
            }
            return `
              <div class="schedule-row type-${d.type} ${isDone ? 'is-done' : ''}">
                <div class="schedule-row-left">
                  <span class="program-day-badge">Ngày ${d.dayNum}</span>
                  <div>
                    <h3>${d.title}${estMin ? ` <span class="ex-pill">~${estMin}p</span>` : ''}</h3>
                    <p>${d.desc}</p>
                  </div>
                </div>
                ${actionHtml}
              </div>
            `;
          })
          .join('');
        return `
          <div class="program-block">
            <h3 class="program-block-title">${block.title}</h3>
            <div class="program-day-list">${rowsHtml}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderRankCards() {
    const evaluated = state.store.assessment.evaluated;
    const { rank, next, pct, needed } = getXpProgressInfo();
    const p = state.store.profile;
    const a = state.store.assessment;
    const goalInfo = DATA.goals[p.goal] || DATA.goals.endurance;

    el.headerXpCount.textContent = state.store.xp;

    // Profile Tab: Unevaluated prompt + Profile Card + Persistent Bell Chart
    el.profileUnevaluatedCard.classList.toggle('hidden', evaluated);

    if (!evaluated) {
      el.profileDetailCard.style.setProperty('--rank-color', '#94a3b8');
      el.profileDetailCard.style.setProperty('--rank-bg', 'rgba(148,163,184,0.16)');
      el.profileRankEmblem.textContent = '❓';
      el.profileRankName.textContent = 'Chưa đánh giá';
      el.profileRankTagline.textContent = 'Hoàn thành đánh giá để xem hạng và biểu đồ định vị.';
      el.profileXpBadge.textContent = `${state.store.xp} XP`;
      el.profileXpProgressText.textContent = 'Chưa có hạng';
      el.profileXpNeededText.textContent = 'Chưa đánh giá';
      el.profileXpBar.style.width = '0%';
      el.profileBellCard.classList.add('hidden');
      el.profileReasonNote.classList.add('hidden');
      el.updateAssessBtn.querySelector('span').textContent = 'Đánh giá trình độ';
    } else {
      el.profileDetailCard.style.setProperty('--rank-color', rank.color);
      el.profileDetailCard.style.setProperty('--rank-bg', rank.bgSoft);
      el.profileRankEmblem.textContent = rank.badge;
      el.profileRankName.innerHTML =
        a.result && a.result.isSiVuong
          ? `${rank.name}<span class="sivuong-inline-badge">👑 SĨ VƯƠNG</span>`
          : rank.name;
      el.profileRankTagline.textContent = rank.tagline;
      el.profileXpBadge.textContent = `${state.store.xp} XP`;
      el.profileXpProgressText.textContent = next ? `${state.store.xp} / ${next.minXp} XP` : `${state.store.xp} XP (Tối đa)`;
      el.profileXpNeededText.textContent = next ? `Cần thêm ${needed} XP để lên ${next.name}` : 'Hạng cao nhất';
      el.profileXpBar.style.width = `${pct}%`;
      el.updateAssessBtn.querySelector('span').textContent = 'Cập nhật đánh giá & PB';

      // Render Persistent Bell-Curve Chart inside Profile
      if (a.result) {
        el.profileBellCard.classList.remove('hidden');
        const score = a.result.totalScore || 0;
        const posPct = Math.max(4, Math.min(97, score));
        el.profileBellClipRect.setAttribute('width', String(Math.round((posPct / 100) * 340)));
        el.profileBellMarker.style.left = `${posPct}%`;
        el.profileBellAxis.querySelectorAll('span').forEach((sp) => {
          sp.classList.toggle('active', sp.dataset.rank === rank.id);
        });
        const topPct = Math.max(2, 100 - score);
        el.profileBellCaption.innerHTML = next
          ? `Điểm đánh giá <strong>${score}/100</strong> • <strong>Top ${topPct}%</strong> cộng đồng runner.`
          : `Điểm đánh giá <strong>${score}/100</strong> • Nhóm tinh hoa <strong>Top ${topPct}%</strong>!`;
      }

      if (a.result && a.result.reason) {
        el.profileReasonNote.textContent = `📊 ${a.result.reason}`;
        el.profileReasonNote.classList.remove('hidden');
      }
    }

    const bestPbText = a.result && a.result.bestPb ? `${a.result.bestPb.label}: ${a.result.bestPb.text}` : 'Chưa có PB';
    const injuryListText = a.result && a.result.injuryNames && a.result.injuryNames.length ? a.result.injuryNames.join(', ') : 'Không có';

    el.profileBioGrid.innerHTML = `
      <div class="bio-pill">
        <span>Thể chất &amp; Giới tính</span>
        <strong>${p.heightCm}cm • ${p.weightKg}kg (BMI ${p.bmi}) • ${DATA.genderLabels[p.gender]}</strong>
      </div>
      <div class="bio-pill">
        <span>Mục tiêu &amp; Lịch tập</span>
        <strong>${goalInfo.label} • ${p.strengthDays} buổi/tuần</strong>
      </div>
      <div class="bio-pill">
        <span>PB nổi bật nhất</span>
        <strong>${bestPbText}</strong>
      </div>
      <div class="bio-pill">
        <span>Vùng ưu tiên phòng ngừa</span>
        <strong>${injuryListText}</strong>
      </div>
    `;
  }

  function renderAllHomeViews() {
    renderProgramCarousels();
    renderRankCards();
    renderSchedule();
    renderProgress();
  }

  /* ---------------- Garmin Coach 5-Step Running Plan Wizard & Renderer ---------------- */
  function getGeneratedPlan() {
    if (!state.store.plan.active || !state.store.plan.config) {
      state.generatedPlanCache = null;
      return null;
    }
    if (!DATA.runGoals[state.store.plan.config.goal]) {
      return null;
    }
    if (!state.store.plan.startDateISO) {
      state.store.plan.startDateISO = DATA.toLocalDateISO(new Date());
    }
    if (!state.store.plan.dayLogs || typeof state.store.plan.dayLogs !== 'object') {
      state.store.plan.dayLogs = {};
    }
    if (!state.generatedPlanCache) {
      state.generatedPlanCache = DATA.generateRolling7DayPlan(state.store.plan);
    }
    return state.generatedPlanCache;
  }

  function inferWeeklyKmFromAssessment() {
    const map = { under10: 8, '10to20': 15, '20to35': 28, '35to55': 45, over55: 65 };
    return map[state.store.assessment.weeklyKm] || 20;
  }

  function setDefaultTargetTimeForGoal(goalKey) {
    const defSec = (DATA.runGoals[goalKey] || DATA.runGoals['10k']).defTargetSec;
    state.planWizDraft.targetHr = Math.floor(defSec / 3600);
    state.planWizDraft.targetMin = Math.floor((defSec % 3600) / 60);
    state.planWizDraft.targetSec = defSec % 60;
  }

  function openPlanWizard() {
    const existing = state.store.plan.config && DATA.runGoals[state.store.plan.config.goal] ? state.store.plan.config : null;
    const defKm = existing && Number.isFinite(existing.currentWeeklyKm) ? existing.currentWeeklyKm : inferWeeklyKmFromAssessment();
    const defPace = existing && Number.isFinite(existing.currentPaceSec) ? existing.currentPaceSec : 360;
    const defGoal = existing ? existing.goal : '10k';

    state.planWizDraft = {
      step: 1,
      goal: defGoal,
      currentWeeklyKm: defKm,
      paceMin: Math.floor(defPace / 60),
      paceSec: defPace % 60,
      goalType: existing ? existing.goalType || 'finish' : 'finish',
      targetHr: 0,
      targetMin: 50,
      targetSec: 0,
      runsPerWeek: existing ? existing.runsPerWeek : 4,
      longRunDay: existing && Number.isInteger(existing.longRunDay) ? existing.longRunDay : 6,
      durationWeeks: existing ? existing.durationWeeks : 8
    };

    if (existing && Number.isFinite(existing.targetTimeSec)) {
      state.planWizDraft.targetHr = Math.floor(existing.targetTimeSec / 3600);
      state.planWizDraft.targetMin = Math.floor((existing.targetTimeSec % 3600) / 60);
      state.planWizDraft.targetSec = existing.targetTimeSec % 60;
    } else {
      setDefaultTargetTimeForGoal(defGoal);
    }

    syncPlanWizChoiceUI();
    renderPlanWizStep();
    switchView(el.viewPlanWizard);
  }

  function syncPlanWizChoiceUI() {
    document.querySelectorAll('[data-pw-choice]').forEach((groupEl) => {
      const key = groupEl.dataset.pwChoice;
      const val = String(state.planWizDraft[key]);
      groupEl.querySelectorAll('button[data-value]').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.value === val);
      });
    });
  }

  function mountPlanBaselineWheels() {
    const d = state.planWizDraft;
    el.pwKmLiveVal.textContent = `${d.currentWeeklyKm} km`;
    el.pwPaceLiveVal.textContent = `${d.paceMin}:${String(d.paceSec).padStart(2, '0')} /km`;

    el.pwKmWheelWrap.innerHTML = '';
    el.pwKmWheelWrap.appendChild(
      createWheelColumn({
        min: 0,
        max: 120,
        initialValue: d.currentWeeklyKm,
        unit: 'km',
        padZero: false,
        ariaLabel: 'Số km chạy mỗi tuần',
        onChange: (val) => {
          state.planWizDraft.currentWeeklyKm = val;
          el.pwKmLiveVal.textContent = `${val} km`;
        }
      })
    );

    el.pwPaceWheelWrap.innerHTML = '';
    el.pwPaceWheelWrap.appendChild(
      createWheelColumn({
        min: 3,
        max: 10,
        initialValue: d.paceMin,
        unit: 'phút',
        padZero: true,
        ariaLabel: 'Pace phút',
        onChange: (val) => {
          state.planWizDraft.paceMin = val;
          el.pwPaceLiveVal.textContent = `${state.planWizDraft.paceMin}:${String(state.planWizDraft.paceSec).padStart(2, '0')} /km`;
        }
      })
    );
    const sep = document.createElement('span');
    sep.className = 'wheel-sep';
    sep.textContent = ':';
    el.pwPaceWheelWrap.appendChild(sep);
    el.pwPaceWheelWrap.appendChild(
      createWheelColumn({
        min: 0,
        max: 59,
        initialValue: d.paceSec,
        unit: 'giây',
        padZero: true,
        ariaLabel: 'Pace giây',
        onChange: (val) => {
          state.planWizDraft.paceSec = val;
          el.pwPaceLiveVal.textContent = `${state.planWizDraft.paceMin}:${String(state.planWizDraft.paceSec).padStart(2, '0')} /km`;
        }
      })
    );
  }

  function updateTargetPaceReadout() {
    const d = state.planWizDraft;
    const goalInfo = DATA.runGoals[d.goal] || DATA.runGoals['10k'];
    const totalSec = Math.max(600, d.targetHr * 3600 + d.targetMin * 60 + d.targetSec);
    const targetPaceSec = Math.round(totalSec / goalInfo.distKm);
    const currentPaceSec = d.paceMin * 60 + d.paceSec;

    el.pwTargetTimeLive.textContent = `${d.targetHr}:${String(d.targetMin).padStart(2, '0')}:${String(d.targetSec).padStart(2, '0')}`;
    el.pwTargetPaceLive.textContent = `${DATA.formatPaceSec(targetPaceSec)} /km`;

    // Polite advisory if target pace is > 40s/km faster than current pace
    const isAmbitious = targetPaceSec < currentPaceSec - 40;
    el.pwAmbitiousNote.classList.toggle('hidden', !isAmbitious);
  }

  function mountPlanTargetTimeWheels() {
    const d = state.planWizDraft;
    const goalInfo = DATA.runGoals[d.goal] || DATA.runGoals['10k'];
    const hrRanges = { '5k': [0, 1], '10k': [0, 2], '21k': [1, 4], '42k': [2, 7] };
    const [hrMin, hrMax] = hrRanges[d.goal] || [0, 5];

    if (d.targetHr < hrMin || d.targetHr > hrMax) {
      setDefaultTargetTimeForGoal(d.goal);
    }

    el.pwTargetHeading.textContent = `Mốc thời gian mục tiêu ${goalInfo.short}?`;
    el.pwTargetCardLabel.textContent = `Thời gian đích (${goalInfo.short})`;
    el.pwTargetWheelWrap.innerHTML = '';

    const addSep = () => {
      const s = document.createElement('span');
      s.className = 'wheel-sep';
      s.textContent = ':';
      el.pwTargetWheelWrap.appendChild(s);
    };

    el.pwTargetWheelWrap.appendChild(
      createWheelColumn({
        min: hrMin,
        max: hrMax,
        initialValue: state.planWizDraft.targetHr,
        unit: 'giờ',
        padZero: false,
        ariaLabel: 'Mục tiêu giờ',
        onChange: (val) => { state.planWizDraft.targetHr = val; updateTargetPaceReadout(); }
      })
    );
    addSep();
    el.pwTargetWheelWrap.appendChild(
      createWheelColumn({
        min: 0,
        max: 59,
        initialValue: state.planWizDraft.targetMin,
        unit: 'phút',
        padZero: true,
        ariaLabel: 'Mục tiêu phút',
        onChange: (val) => { state.planWizDraft.targetMin = val; updateTargetPaceReadout(); }
      })
    );
    addSep();
    el.pwTargetWheelWrap.appendChild(
      createWheelColumn({
        min: 0,
        max: 59,
        initialValue: state.planWizDraft.targetSec,
        unit: 'giây',
        padZero: true,
        ariaLabel: 'Mục tiêu giây',
        onChange: (val) => { state.planWizDraft.targetSec = val; updateTargetPaceReadout(); }
      })
    );

    updateTargetPaceReadout();
  }

  function syncDurationSafetyValve() {
    const d = state.planWizDraft;
    const currentPaceSec = d.paceMin * 60 + d.paceSec;
    const targetTimeSec = d.targetHr * 3600 + d.targetMin * 60 + d.targetSec;
    const safety = DATA.computeMinimumSafeWeeks({
      goal: d.goal,
      currentWeeklyKm: d.currentWeeklyKm,
      goalType: d.goalType,
      currentPaceSec,
      targetTimeSec
    });

    if (Number(d.durationWeeks) < safety.minWeeks) {
      d.durationWeeks = safety.minWeeks;
    }

    if (el.pwDurationGrid) {
      el.pwDurationGrid.querySelectorAll('button[data-value]').forEach((btn) => {
        const w = Number(btn.dataset.value);
        const locked = w < safety.minWeeks;
        btn.disabled = locked;
        btn.classList.toggle('is-locked', locked);
        btn.classList.toggle('selected', !locked && w === Number(d.durationWeeks));
        btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
      });
    }

    if (el.pwSafetyValveNote) {
      el.pwSafetyValveNote.textContent = safety.reason;
      el.pwSafetyValveNote.classList.toggle('is-warning', safety.minWeeks > 6);
    }
    return safety;
  }

  function renderPlanWizStep() {
    const d = state.planWizDraft;
    const isTimeGoal = d.goalType === 'time';
    const totalVisibleSteps = isTimeGoal ? 5 : 4;
    const displayStep = !isTimeGoal && d.step === 5 ? 4 : d.step;

    el.planWizStepBadge.textContent = `Bước ${displayStep} / ${totalVisibleSteps}`;
    el.planWizProgressBar.style.width = `${Math.round((displayStep / totalVisibleSteps) * 100)}%`;
    el.planWizSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.pwStep) === d.step));
    el.planWizBackBtn.classList.toggle('hidden', d.step === 1);
    el.planWizNextLabel.textContent = d.step === 5 ? 'Kích hoạt giáo án chạy bộ' : 'Tiếp tục';

    if (d.step === 2) mountPlanBaselineWheels();
    if (d.step === 4) mountPlanTargetTimeWheels();
    if (d.step === 5) syncDurationSafetyValve();
  }

  function activatePersonalPlan() {
    const d = state.planWizDraft;
    const currentPaceSec = d.paceMin * 60 + d.paceSec;
    const targetTimeSec = d.targetHr * 3600 + d.targetMin * 60 + d.targetSec;
    const safety = DATA.computeMinimumSafeWeeks({
      goal: d.goal,
      currentWeeklyKm: d.currentWeeklyKm,
      goalType: d.goalType,
      currentPaceSec,
      targetTimeSec
    });
    const safeWeeks = Math.max(safety.minWeeks, Number(d.durationWeeks) || safety.minWeeks);

    state.store.plan = {
      active: true,
      startDateISO: DATA.toLocalDateISO(new Date()),
      dayLogs: {},
      config: {
        goal: d.goal,
        goalType: d.goalType,
        currentWeeklyKm: d.currentWeeklyKm,
        currentPaceSec,
        targetTimeSec,
        runsPerWeek: Number(d.runsPerWeek) || 4,
        longRunDay: Number.isInteger(Number(d.longRunDay)) ? Number(d.longRunDay) : 6,
        durationWeeks: safeWeeks
      },
      completedKeys: []
    };
    state.generatedPlanCache = null;
    saveStore();
    renderAllHomeViews();
    switchHomeTab('tabSchedule');
    switchView(el.viewHome);
    showToast(`Đã kích hoạt giáo án thích ứng ${safeWeeks} tuần.`);
  }

  const GC_ICON_RUNNER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14.5" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M5 17.5l4.2.8 1.8-3.8"/><path d="M15.5 20.5v-4.2l-3.8-2.8 1.6-4.7"/><path d="M8.5 11.2l1.6-2.7 4.4-.5 2.4 2.4 2.6.6"/></svg>`;
  const GC_ICON_STRENGTH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5l11 11"/><path d="M21 21l-1-1"/><path d="M3 3l1 1"/><path d="M18 22l4-4"/><path d="M2 6l4-4"/><path d="M3 10l7-7"/><path d="M14 21l7-7"/></svg>`;

  function formatFullDayHeadingVN(iso) {
    const d = DATA.parseDateISO(iso);
    const fullDays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return `${fullDays[d.getDay()]}, ${d.getDate()} Th${d.getMonth() + 1}`;
  }

  function formatShortWeekdayVN(iso) {
    const d = DATA.parseDateISO(iso);
    const shortDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return shortDays[d.getDay()];
  }

  function formatKmVN(km) {
    return Number(km || 0).toFixed(2).replace('.', ',');
  }

  function renderSchedule() {
    const plan = getGeneratedPlan();
    const isActive = Boolean(plan);
    el.planEmptyState.classList.toggle('hidden', isActive);
    el.planActiveState.classList.toggle('hidden', !isActive);
    if (!isActive) return;

    const ad = plan.adaptive;
    const dayLogs = state.store.plan.dayLogs || {};
    const goalInfo = DATA.runGoals[plan.goalId] || DATA.runGoals['10k'];

    // Weekly Strip Card Header
    const firstDay = plan.rollingDays[0];
    const lastDay = plan.rollingDays[plan.rollingDays.length - 1];
    if (el.rollingWindowRange && firstDay && lastDay) {
      el.rollingWindowRange.textContent = `${DATA.formatShortDateVN(firstDay.dateISO)} – ${DATA.formatShortDateVN(lastDay.dateISO)}`;
    }
    el.planOvMeta.textContent = `Tuần ${plan.currentWeekNum}/${plan.durationWeeks} • ${goalInfo.short} • ${plan.phase.split('(')[0].trim()}`;
    el.planOvAdaptiveBadge.textContent = ad.statusLabel;
    el.planOvAdaptiveBadge.className = `adaptive-status-pill mode-${ad.mode}`;

    // 7-Day Horizontal Icon Strip
    if (el.gcWeekStrip) {
      el.gcWeekStrip.innerHTML = plan.rollingDays
        .map((item) => {
          const log = dayLogs[item.dateISO];
          const isDone = Boolean(log && log.status === 'done');
          const isToday = item.offset === 0;
          const shortDay = formatShortWeekdayVN(item.dateISO);

          let tileClass = 'tile-rest';
          let tileInner = '';
          if (isDone) {
            tileClass = 'tile-done';
            tileInner = '✓';
          } else if (item.type === 'run') {
            tileClass = 'tile-run';
            tileInner = GC_ICON_RUNNER;
          } else if (item.type === 'crosstrain') {
            tileClass = 'tile-cross';
            tileInner = GC_ICON_STRENGTH;
          }

          return `
            <button type="button" class="gc-day-col" data-scroll-gc-day="${item.dateISO}" role="listitem" aria-label="${formatFullDayHeadingVN(item.dateISO)}">
              <span class="gc-day-label ${isToday ? 'is-today' : ''}">${shortDay}</span>
              <span class="gc-day-tile ${tileClass}">${tileInner}</span>
            </button>
          `;
        })
        .join('');
    }

    // Adaptive Recalibration Banner (only shown when adaptive feedback exists)
    if (ad.bannerText) {
      el.planAdaptiveBanner.className = `adaptive-banner mode-${ad.mode}`;
      el.planAdaptiveIcon.textContent = ad.mode === 'reduce' ? '🛡️' : ad.mode === 'boost' ? '🚀' : '✅';
      el.planAdaptiveText.textContent = ad.bannerText;
    } else {
      el.planAdaptiveBanner.className = 'adaptive-banner hidden';
    }

    // Minimalist Garmin Connect Timeline List (Today + next 6 days)
    el.scheduleList.innerHTML = plan.rollingDays
      .map((item) => {
        const log = dayLogs[item.dateISO];
        const isDone = Boolean(log && log.status === 'done');
        const isToday = item.offset === 0;
        const headingText = formatFullDayHeadingVN(item.dateISO);
        const headingHtml = `
          <div class="gc-day-heading ${isToday ? 'is-today' : ''}">
            <span>${headingText}</span>
            ${isToday ? '<span class="gc-today-dot">Hôm nay</span>' : ''}
          </div>
        `;

        // Rest Day: NO white card box — airy muted text directly on #F4F5F7
        if (item.type === 'rest') {
          return `
            <div class="gc-day-group" id="gc-day-${item.dateISO}">
              ${headingHtml}
              <p class="gc-rest-line">Ngày nghỉ theo lịch trình</p>
            </div>
          `;
        }

        // Run Day (Completed vs Upcoming)
        if (item.type === 'run') {
          if (isDone) {
            const actualKm = Number(log.actualKm) || item.targetKm;
            let subLine = '';
            if (log.isSpeedwork && log.intervalOutcome && DATA.intervalOutcomes[log.intervalOutcome]) {
              subLine = `${DATA.intervalOutcomes[log.intervalOutcome].short} • RPE ${log.rpe || 5}/10`;
              if (log.fastestKmPace) subLine += ` • 1K: ${escapeHtml(log.fastestKmPace)}`;
            } else {
              const paceSec = Number.isFinite(Number(log.avgPaceSec)) ? Number(log.avgPaceSec) : (item.defaultPaceSec || 380);
              const estDurSec = Math.round(actualKm * paceSec);
              subLine = `${formatMMSS(estDurSec)} • ${DATA.formatPaceSec(paceSec)} /km`;
            }

            return `
              <div class="gc-day-group" id="gc-day-${item.dateISO}">
                ${headingHtml}
                <button type="button" class="gc-card ${isToday ? 'is-today' : ''}" data-open-run-date="${item.dateISO}">
                  <div class="gc-card-done-head">
                    <span class="gc-done-check">✓</span>
                    <span>${escapeHtml(log.runKind || item.runKind)}</span>
                  </div>
                  <div class="gc-card-row">
                    <span class="gc-icon-circle is-done">${GC_ICON_RUNNER}</span>
                    <div class="gc-card-main">
                      <div class="gc-km-big">${formatKmVN(actualKm)} km</div>
                      <div class="gc-sub-line">${subLine}</div>
                    </div>
                    <span class="gc-chevron" aria-hidden="true">›</span>
                  </div>
                </button>
              </div>
            `;
          }

          // Upcoming Run Card (minimal 2 lines: title + target/pace)
          const cleanPace = String(item.pace || '').replace(/\s*\(RPE[^)]*\)/g, '').trim();
          const adaptedBadge = item.adaptedNote ? `<span class="adapted-tag">${item.adaptedNote}</span>` : '';
          return `
            <div class="gc-day-group" id="gc-day-${item.dateISO}">
              ${headingHtml}
              <button type="button" class="gc-card ${isToday ? 'is-today' : ''}" data-open-run-date="${item.dateISO}">
                <div class="gc-card-row">
                  <span class="gc-icon-circle is-upcoming">${GC_ICON_RUNNER}</span>
                  <div class="gc-card-main">
                    <div class="gc-title-main">${escapeHtml(item.runKind)}${adaptedBadge}</div>
                    <div class="gc-sub-line">${item.targetKm} km • Pace ${escapeHtml(cleanPace)}</div>
                  </div>
                  <span class="gc-chevron" aria-hidden="true">›</span>
                </div>
              </button>
            </div>
          `;
        }

        // Cross-Training Day Card (compact, taps straight to Tab 1)
        return `
          <div class="gc-day-group" id="gc-day-${item.dateISO}">
            ${headingHtml}
            <div class="gc-card ${isToday ? 'is-today' : ''}" role="button" tabindex="0" data-goto-crosstrain="${item.dateISO}">
              <div class="gc-card-row">
                <span class="gc-icon-circle ${isDone ? 'is-cross-done' : 'is-cross'}">${isDone ? '✓' : GC_ICON_STRENGTH}</span>
                <div class="gc-card-main">
                  <div class="gc-title-main">Tập bổ trợ</div>
                  <div class="gc-sub-line">${isDone ? 'Đã hoàn thành • Chạm để tập thêm' : 'Chạm để chọn lộ trình bổ trợ'}</div>
                </div>
                <div class="gc-card-right">
                  ${isDone ? '' : `<button type="button" class="btn-cross-tick" data-tick-crosstrain="${item.dateISO}" title="Đánh dấu hoàn thành">✓</button>`}
                  <span class="gc-chevron" aria-hidden="true">›</span>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  /* ---------------- VIEW 5C: Plan History Sheet ---------------- */
  function openPlanHistory() {
    const plan = getGeneratedPlan();
    if (!plan) return;
    const entries = plan.adaptive.pastHistory || [];
    el.planHistoryCountPill.textContent = `${entries.length} mục`;

    if (!entries.length) {
      el.planHistoryList.innerHTML =
        '<div class="schedule-row type-rest"><div class="schedule-row-left"><div><h3>Chưa có buổi tập đã qua</h3><p>Hoàn thành buổi chạy đầu tiên hoặc quay lại sau ngày hôm nay để xem lịch sử giáo án.</p></div></div></div>';
    } else {
      el.planHistoryList.innerHTML = entries
        .map((e) => {
          const dateLabel = `${e.dayName} • ${DATA.formatShortDateVN(e.dateISO)}`;
          if (e.status === 'done') {
            let extraInfo = '';
            if (e.isSpeedwork && e.intervalOutcome && DATA.intervalOutcomes[e.intervalOutcome]) {
              extraInfo = ` • ${DATA.intervalOutcomes[e.intervalOutcome].short}`;
              if (e.fastestKmPace) extraInfo += ` • Best 1K: ${escapeHtml(e.fastestKmPace)}`;
            } else if (!e.isSpeedwork && Number.isFinite(e.avgPaceSec)) {
              extraInfo = ` • Pace ${DATA.formatPaceSec(e.avgPaceSec)}/km`;
            }
            return `
              <div class="schedule-row type-run is-done">
                <div class="schedule-row-left">
                  <span class="day-pill">${dateLabel}</span>
                  <div>
                    <h3>${escapeHtml(e.title)} <span class="ex-pill goal">${escapeHtml(e.runKind)}</span></h3>
                    <p>Hoàn thành ${e.actualKm} / ${e.plannedKm} km${extraInfo} • RPE ${e.rpe}/10 • +${e.xpEarned} XP</p>
                  </div>
                </div>
                <button type="button" class="plan-done-btn" data-open-run-date="${e.dateISO}">✓ Xem lại</button>
              </div>
            `;
          }
          if (e.status === 'missed') {
            return `
              <div class="schedule-row type-rest">
                <div class="schedule-row-left">
                  <span class="day-pill">${dateLabel}</span>
                  <div>
                    <h3>${escapeHtml(e.title)}</h3>
                    <p>Mục tiêu ${e.plannedKm} km — Hệ thống đã tính vào dữ liệu tự căn chỉnh.</p>
                  </div>
                </div>
                <span class="plan-hist-status missed">Bỏ lỡ</span>
              </div>
            `;
          }
          if (e.status === 'cross_done') {
            return `
              <div class="schedule-row type-crosstrain is-done">
                <div class="schedule-row-left">
                  <span class="day-pill">${dateLabel}</span>
                  <div>
                    <h3>Tập bổ trợ</h3>
                    <p>Đã hoàn thành ngày bổ trợ theo lịch.</p>
                  </div>
                </div>
                <span class="plan-hist-status done">✓ Đã tập</span>
              </div>
            `;
          }
          return `
            <div class="schedule-row type-rest">
              <div class="schedule-row-left">
                <span class="day-pill">${dateLabel}</span>
                <div>
                  <h3>Tập bổ trợ</h3>
                  <p>Chưa ghi nhận hoàn thành trong ngày.</p>
                </div>
              </div>
              <span class="plan-hist-status missed">Bỏ lỡ</span>
            </div>
          `;
        })
        .join('');
    }
    switchView(el.viewPlanHistory);
  }

  /* ---------------- VIEW 5B: Run Detail & Log Sheet ---------------- */
  function syncRunOutcomeUI() {
    if (!state.activeRunContext || !el.runIntervalOutcomeGroup) return;
    const cur = state.activeRunContext.intervalOutcome || 'solid';
    el.runIntervalOutcomeGroup.querySelectorAll('[data-interval-outcome]').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.intervalOutcome === cur);
    });
  }

  function mountRunAvgPaceWheels() {
    const ctx = state.activeRunContext;
    if (!ctx || !el.runAvgPaceWheelWrap) return;
    const updateLabel = () => {
      el.runAvgPaceLiveVal.textContent = `${ctx.avgPaceMin}:${String(ctx.avgPaceSecPart).padStart(2, '0')} /km`;
    };
    updateLabel();
    el.runAvgPaceWheelWrap.innerHTML = '';

    el.runAvgPaceWheelWrap.appendChild(
      createWheelColumn({
        min: 3,
        max: 10,
        initialValue: ctx.avgPaceMin,
        unit: 'phút',
        padZero: true,
        ariaLabel: 'Pace trung bình phút',
        onChange: (val) => {
          if (!state.activeRunContext) return;
          state.activeRunContext.avgPaceMin = val;
          updateLabel();
        }
      })
    );
    const sep = document.createElement('span');
    sep.className = 'wheel-sep';
    sep.textContent = ':';
    el.runAvgPaceWheelWrap.appendChild(sep);
    el.runAvgPaceWheelWrap.appendChild(
      createWheelColumn({
        min: 0,
        max: 59,
        initialValue: ctx.avgPaceSecPart,
        unit: 'giây',
        padZero: true,
        ariaLabel: 'Pace trung bình giây',
        onChange: (val) => {
          if (!state.activeRunContext) return;
          state.activeRunContext.avgPaceSecPart = val;
          updateLabel();
        }
      })
    );
  }

  function openRunDetail(dateISO, fromTab = 'tabSchedule', existingLog = null) {
    const plan = getGeneratedPlan();
    const rollingDay = plan && plan.rollingDays.find((d) => d.dateISO === dateISO);
    const savedHistory = existingLog || state.store.history.find((h) => h.runDateISO === dateISO || h.runPlanKey === dateISO) || null;
    const savedPlanLog = (state.store.plan.dayLogs && state.store.plan.dayLogs[dateISO]) || null;

    let dayObj = rollingDay;
    if (!dayObj && plan && dateISO) {
      const startISO = state.store.plan.startDateISO || plan.todayISO;
      const wNum = Math.max(1, Math.floor(Math.max(0, DATA.diffDaysISO(startISO, dateISO)) / 7) + 1);
      dayObj = DATA.buildSinglePlanDay(state.store.plan.config, dateISO, wNum, plan.adaptive);
    }

    const title = (savedPlanLog && savedPlanLog.title) || (dayObj && dayObj.title) || (savedHistory && savedHistory.sessionTitle) || 'Buổi chạy bộ';
    const targetKm = (savedPlanLog && savedPlanLog.plannedKm) || (dayObj && dayObj.targetKm) || (savedHistory && savedHistory.actualKm) || 5;
    const kind = (savedPlanLog && savedPlanLog.runKind) || (dayObj && dayObj.runKind) || 'Chạy bộ';
    const pace = (dayObj && dayObj.pace) || 'Nhịp thoải mái';
    const cue = (dayObj && dayObj.cue) || 'Duy trì nhịp bước ổn định và hít thở đều.';
    const saved = savedHistory || (savedPlanLog && savedPlanLog.status === 'done' ? savedPlanLog : null);

    const isSpeedwork =
      (savedPlanLog && typeof savedPlanLog.isSpeedwork === 'boolean')
        ? savedPlanLog.isSpeedwork
        : (savedHistory && typeof savedHistory.isSpeedwork === 'boolean')
        ? savedHistory.isSpeedwork
        : Boolean(dayObj && dayObj.isSpeedwork);

    const targetPaceLowSec = (dayObj && dayObj.targetPaceLowSec) || 360;
    const targetPaceHighSec = (dayObj && dayObj.targetPaceHighSec) || 400;
    const defaultPaceSec = Math.max(180, Math.min(659, (saved && Number.isFinite(Number(saved.avgPaceSec)) ? Number(saved.avgPaceSec) : (dayObj && dayObj.defaultPaceSec) || 380)));

    state.activeRunContext = {
      dateISO: dateISO || DATA.toLocalDateISO(new Date()),
      weekNum: (dayObj && dayObj.weekNum) || (plan && plan.currentWeekNum) || 1,
      runKey: dateISO || `run_${Date.now()}`,
      title,
      kind,
      isSpeedwork,
      targetKm,
      pace,
      cue,
      targetPaceLowSec,
      targetPaceHighSec,
      avgPaceMin: Math.floor(defaultPaceSec / 60),
      avgPaceSecPart: defaultPaceSec % 60,
      intervalOutcome: (saved && saved.intervalOutcome) || 'solid',
      fastestKmPace: (saved && saved.fastestKmPace) || '',
      rpe: saved ? (saved.rpe || 5) : 5,
      returnTab: fromTab,
      alreadyLogged: Boolean(saved)
    };

    el.runDetailDayPill.textContent = dayObj
      ? `${dayObj.dayName} • ${DATA.formatShortDateVN(state.activeRunContext.dateISO)}`
      : (savedHistory ? savedHistory.date : 'Buổi chạy');
    el.runDetailKind.textContent = kind.toUpperCase();
    el.runDetailTitle.textContent = title;
    el.runDetailCue.textContent = cue;
    el.runDetailTargetKm.textContent = `${targetKm} km`;
    el.runDetailPace.textContent = pace;

    // Toggle Steady Run vs Speedwork feedback fields
    el.runActualKmLabel.textContent = isSpeedwork ? 'Quãng đường tổng cả buổi (km)' : 'Quãng đường thực tế đã chạy (km)';
    el.runSteadyFields.classList.toggle('hidden', isSpeedwork);
    el.runSpeedFields.classList.toggle('hidden', !isSpeedwork);

    if (saved) {
      el.runLoggedCard.classList.remove('hidden');
      el.runLoggedXp.textContent = `+${saved.xpEarned || 0} XP`;
      el.runLoggedKm.textContent = `${saved.actualKm || targetKm} km`;
      el.runLoggedRpe.textContent = `${saved.rpe || 5}/10`;

      if (isSpeedwork) {
        const outcomeObj = DATA.intervalOutcomes[saved.intervalOutcome] || DATA.intervalOutcomes.solid;
        el.runLoggedExtraVal.textContent = outcomeObj.short;
        el.runLoggedExtraVal.style.fontSize = '0.82rem';
        el.runLoggedExtraLabel.textContent = 'Tổ tốc độ';
        if (saved.fastestKmPace) {
          el.runLoggedFastestBox.textContent = `Pace km nhanh nhất: ${saved.fastestKmPace} /km`;
          el.runLoggedFastestBox.classList.remove('hidden');
        } else {
          el.runLoggedFastestBox.classList.add('hidden');
        }
      } else {
        el.runLoggedExtraVal.textContent = Number.isFinite(Number(saved.avgPaceSec))
          ? `${DATA.formatPaceSec(saved.avgPaceSec)} /km`
          : '—';
        el.runLoggedExtraVal.style.fontSize = '';
        el.runLoggedExtraLabel.textContent = 'Pace trung bình';
        el.runLoggedFastestBox.classList.add('hidden');
      }

      if (saved.note) {
        el.runLoggedNote.textContent = `Ghi chú: "${saved.note}"`;
        el.runLoggedNote.classList.remove('hidden');
      } else {
        el.runLoggedNote.classList.add('hidden');
      }
      el.runActualKmInput.value = saved.actualKm || targetKm;
      el.runFastestKmInput.value = saved.fastestKmPace || '';
      el.runNoteInput.value = saved.note || '';
      el.saveRunLogLabel.textContent = 'Cập nhật kết quả buổi chạy';
    } else {
      el.runLoggedCard.classList.add('hidden');
      el.runLoggedFastestBox.classList.add('hidden');
      el.runActualKmInput.value = targetKm;
      el.runFastestKmInput.value = '';
      el.runNoteInput.value = '';
      updateRunXpPreview();
    }

    renderRunRpeGrid();
    syncRunOutcomeUI();
    switchView(el.viewRunDetail);

    // Mount Pace Wheel AFTER view is visible so scrollTop snaps accurately
    if (!isSpeedwork) {
      mountRunAvgPaceWheels();
    }
  }

  function calcRunXp(km) {
    const rank = getCurrentRank();
    return Math.max(40, Math.round((30 + km * 9) * rank.difficultyMult));
  }

  function updateRunXpPreview() {
    if (!state.activeRunContext || state.activeRunContext.alreadyLogged) return;
    const km = Math.max(0.5, Number(el.runActualKmInput.value) || state.activeRunContext.targetKm);
    const xp = calcRunXp(km);
    el.saveRunLogLabel.textContent = `Hoàn thành buổi chạy (+${xp} XP)`;
  }

  function renderRunRpeGrid() {
    const r = state.activeRunContext ? state.activeRunContext.rpe : 5;
    el.runRpeGrid.innerHTML = Array.from({ length: 10 }, (_, idx) => {
      const val = idx + 1;
      return `<button type="button" class="rpe-btn ${val === r ? 'active' : ''}" data-run-rpe="${val}">${val}</button>`;
    }).join('');
    el.runRpeLabelVal.textContent = `${r} • ${DATA.rpeLabels[r]}`;
  }

  function saveRunLog() {
    const ctx = state.activeRunContext;
    if (!ctx) return;
    const actualKm = Math.max(0.5, Number(el.runActualKmInput.value) || ctx.targetKm);
    const rpe = ctx.rpe || 5;
    const note = el.runNoteInput.value.trim();
    const avgPaceSec = ctx.isSpeedwork ? null : (ctx.avgPaceMin * 60 + ctx.avgPaceSecPart);
    const intervalOutcome = ctx.isSpeedwork ? (ctx.intervalOutcome || 'solid') : null;
    const fastestKmPace = ctx.isSpeedwork ? el.runFastestKmInput.value.trim() : '';
    const prevRank = getCurrentRank();
    const xpEarned = ctx.alreadyLogged ? 0 : calcRunXp(actualKm);

    if (!ctx.alreadyLogged) {
      state.store.xp += xpEarned;
      state.store.completedCount += 1;
      state.store.totalSeconds += Math.round(actualKm * ((avgPaceSec || 380) / 60) * 60);
      state.store.weekSessions += 1;
    }

    const newRank = getCurrentRank();
    const leveledUp = !ctx.alreadyLogged && state.store.assessment.evaluated && newRank.id !== prevRank.id;

    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    const existingIdx = state.store.history.findIndex((h) => h.runDateISO === ctx.dateISO || h.runPlanKey === ctx.runKey);
    const entry = {
      id: existingIdx >= 0 ? state.store.history[existingIdx].id : `run_${Date.now()}`,
      isRun: true,
      isSpeedwork: Boolean(ctx.isSpeedwork),
      runDateISO: ctx.dateISO,
      runPlanKey: ctx.runKey,
      runWeek: ctx.weekNum,
      groupName: `${ctx.title} (Tuần ${ctx.weekNum})`,
      sessionTitle: `${ctx.title} • ${actualKm} km`,
      rankName: state.store.assessment.evaluated ? newRank.name : 'Chưa đánh giá',
      completed: 1,
      total: 1,
      actualKm,
      avgPaceSec,
      intervalOutcome,
      fastestKmPace,
      durationSec: Math.round(actualKm * (avgPaceSec || 380)),
      completionPct: Math.min(100, Math.round((actualKm / Math.max(0.5, ctx.targetKm)) * 100)),
      rpe,
      note,
      xpEarned: existingIdx >= 0 ? state.store.history[existingIdx].xpEarned : xpEarned,
      date: dateStr
    };

    if (existingIdx >= 0) {
      state.store.history[existingIdx] = entry;
    } else {
      state.store.history.unshift(entry);
      if (state.store.history.length > 35) state.store.history = state.store.history.slice(0, 35);
    }

    if (state.store.plan.active) {
      if (!state.store.plan.dayLogs || typeof state.store.plan.dayLogs !== 'object') state.store.plan.dayLogs = {};
      state.store.plan.dayLogs[ctx.dateISO] = {
        status: 'done',
        type: 'run',
        isSpeedwork: Boolean(ctx.isSpeedwork),
        title: ctx.title,
        runKind: ctx.kind,
        plannedKm: ctx.targetKm,
        actualKm,
        avgPaceSec,
        targetPaceLowSec: ctx.targetPaceLowSec,
        targetPaceHighSec: ctx.targetPaceHighSec,
        intervalOutcome,
        fastestKmPace,
        rpe,
        note,
        xpEarned: entry.xpEarned
      };
      state.generatedPlanCache = null;
    }

    saveStore();
    renderAllHomeViews();
    switchHomeTab(ctx.returnTab || 'tabSchedule');
    switchView(el.viewHome);
    showToast(ctx.alreadyLogged ? 'Đã cập nhật & tự căn chỉnh lại giáo án 7 ngày tới.' : `Hoàn thành buổi chạy (+${xpEarned} XP) • Đã cập nhật lịch 7 ngày tới.`);

    if (leveledUp) {
      sound.levelUp();
      el.levelUpBadge.textContent = newRank.badge;
      el.levelUpTitle.textContent = newRank.name;
      el.levelUpTitle.style.color = newRank.color;
      el.levelUpDesc.textContent = `Bạn đã lên hạng ${newRank.name}!`;
      el.levelUpModal.classList.remove('hidden');
    }
  }

  function renderProgress() {
    const s = state.store;
    const totalMins = Math.round(s.totalSeconds / 60);

    el.statTotalSessions.textContent = s.completedCount;
    el.statTotalMinutes.textContent = `${totalMins}p`;
    el.statWeeklyDone.textContent = `${s.weekSessions}/${s.profile.strengthDays || 3}`;

    if (!s.history.length) {
      el.historyList.innerHTML =
        '<li class="history-empty">Chưa có lịch sử buổi tập. Chọn một nhóm bài ở mục Tập ngay để bắt đầu.</li>';
      return;
    }

    el.historyList.innerHTML = s.history
      .map(
        (h, idx) => `
        <li class="history-item history-item-col history-item-clickable" data-review-history-index="${idx}" role="button" tabindex="0">
          <div class="history-row-top">
            <div>
              <div class="history-item-title">${escapeHtml(h.sessionTitle || h.groupName)}</div>
              <div class="history-item-meta">${h.date} • Hạng ${h.rankName} • ${h.completed}/${h.total} bài</div>
            </div>
            <div class="history-item-right">${formatMMSS(h.durationSec)}<span class="history-chevron">›</span></div>
          </div>
          <div class="history-tags">
            <span class="h-tag xp">+${h.xpEarned} XP</span>
            ${
              h.isRun && !h.isSpeedwork && Number.isFinite(Number(h.avgPaceSec))
                ? `<span class="h-tag">Pace ${DATA.formatPaceSec(h.avgPaceSec)}/km</span>`
                : h.isRun && h.isSpeedwork && h.intervalOutcome && DATA.intervalOutcomes[h.intervalOutcome]
                ? `<span class="h-tag">${DATA.intervalOutcomes[h.intervalOutcome].short}</span>`
                : `<span class="h-tag">Hoàn thành ${h.completionPct}%</span>`
            }
            <span class="h-tag rpe">RPE ${h.rpe}/10</span>
          </div>
          ${h.note ? `<p class="history-note">"${escapeHtml(h.note)}"</p>` : ''}
        </li>
      `
      )
      .join('');
  }

  /* ---------------- VIEW 2: Group / Day Detail (30-Day Program Day OR Active Plan Day) ---------------- */
  function openGroupDetail(groupId, variant = 'A', planContext = null, programContext = null) {
    const group = DATA.groups.find((g) => g.id === groupId);
    if (!group) return;

    state.currentGroupId = groupId;
    state.currentVariant = variant === 'B' ? 'B' : 'A';
    state.activePlanContext = planContext;
    state.activeProgramContext = programContext;
    renderGroupDetailContent();
    switchView(el.viewDetail);
  }

  function renderGroupDetailContent() {
    const group = DATA.groups.find((g) => g.id === state.currentGroupId);
    if (!group) return;

    const rank = getCurrentRank();
    const ctx = state.activePlanContext;
    const pCtx = state.activeProgramContext;
    const session = pCtx
      ? { title: pCtx.dayObj.title, focus: pCtx.dayObj.desc, exercises: pCtx.dayObj.exercises }
      : ctx
        ? { title: ctx.dayObj.title, focus: ctx.dayObj.desc, exercises: ctx.dayObj.exercises }
        : getSessionData(group.id, state.currentVariant);
    const list = session.exercises;
    const mins = estimateSessionMinutes(list);
    const totalSets = list.reduce((sum, ex) => sum + ex.sets, 0);

    el.detailLevelPill.textContent = pCtx
      ? `Ngày ${pCtx.dayNum} / 30`
      : ctx
        ? `Tuần ${ctx.weekNum} • ${ctx.dayObj.dayName}`
        : `${rank.badge} ${rank.name}`;
    el.detailTag.textContent = pCtx ? pCtx.programName.toUpperCase() : ctx ? 'GIÁO ÁN CÁ NHÂN' : group.tag;
    el.detailTag.style.color = group.accent;
    el.detailTitle.textContent = session.title;
    el.detailDesc.textContent = session.focus;
    el.detailTotalTime.textContent = `~${mins} phút`;
    el.detailExCount.textContent = `${list.length} bài`;
    el.detailTotalSets.textContent = `${totalSets} hiệp`;

    el.variantSwitcher.classList.toggle('hidden', Boolean(ctx || pCtx));
    el.variantSwitcher.querySelectorAll('.variant-btn').forEach((btn) => {
      const active = btn.dataset.variant === state.currentVariant;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    el.detailExerciseList.innerHTML = list
      .map(
        (ex, idx) => `
        <article class="ex-row-card">
          <div class="ex-svg-thumb ${ex.gifId ? '' : 'is-fallback'}">${renderExerciseMedia(ex, ex.name)}</div>
          <div>
            <div class="ex-row-top">
              <h3 class="ex-row-name">${idx + 1}. ${ex.name}</h3>
              <span class="ex-row-dosage">${formatExDosageShort(ex)}</span>
            </div>
            <div class="ex-meta-pills">
              <span class="ex-pill goal">${ex.goal}</span>
              <span class="ex-pill tempo">Nhịp: ${ex.tempo}</span>
              <span class="ex-pill">Nghỉ ${ex.restSec}s</span>
              ${ex.gifId ? '' : '<span class="ex-pill svg-note">Minh họa tạm</span>'}
            </div>
            <p class="ex-row-tip">${ex.tip}</p>
          </div>
        </article>
      `
      )
      .join('');
    attachGifFallbacks(el.detailExerciseList, list);
  }

  /* ---------------- VIEW 3: Active Workout (Time + Rep/Set Strava Flow) ---------------- */
  function clearWorkoutTimers() {
    if (state.workout.timerId) { clearInterval(state.workout.timerId); state.workout.timerId = null; }
    if (state.workout.countdownId) { clearTimeout(state.workout.countdownId); state.workout.countdownId = null; }
  }

  function launchActiveWorkout(customSession = null) {
    sound.unlock();
    clearWorkoutTimers();
    const hasCustom = customSession && Array.isArray(customSession.exercises);
    const groupId = hasCustom ? customSession.groupId : state.currentGroupId;
    const variant = hasCustom ? customSession.variant || 'A' : state.currentVariant;
    const group = DATA.groups.find((g) => g.id === groupId) || DATA.groups[0];
    const ctx = hasCustom ? null : state.activePlanContext;
    const pCtx = hasCustom ? null : state.activeProgramContext;
    const session = hasCustom
      ? { title: customSession.title, exercises: customSession.exercises }
      : pCtx
        ? { title: pCtx.dayObj.title, exercises: pCtx.dayObj.exercises }
        : ctx
          ? { title: ctx.dayObj.title, exercises: ctx.dayObj.exercises }
          : getSessionData(groupId, variant);
    const list = session.exercises;
    if (!group || !list || !list.length) return;

    const firstEx = list[0];
    state.workout = {
      group,
      variant,
      sessionTitle: session.title,
      exercises: list,
      index: 0,
      setIndex: 1,
      side: 'left',
      phase: 'countdown',
      remainingSec: firstEx.type === 'time' ? firstEx.durationSec : 0,
      phaseTotalSec: firstEx.type === 'time' ? firstEx.durationSec : 1,
      elapsedSec: 0,
      completedExercises: 0,
      isPaused: false,
      renderedSvgId: null,
      timerId: null,
      countdownId: null
    };
    renderActiveWorkoutUI();
    switchView(el.viewWorkout);
    runStartCountdown();
  }

  function runStartCountdown() {
    const firstEx = state.workout.exercises[0];
    el.countdownGroupLabel.textContent = state.workout.sessionTitle.toUpperCase();
    el.countdownFirstEx.textContent = `Bài 1: ${firstEx.name} (${formatExDosageShort(firstEx)})`;
    el.countdownOverlay.classList.remove('hidden');

    const steps = ['3', '2', '1', 'BẮT ĐẦU!'];
    let stepIdx = 0;

    function showNextStep() {
      el.countdownNumber.textContent = steps[stepIdx];
      el.countdownNumber.classList.toggle('go-text', stepIdx === 3);
      el.countdownNumber.style.animation = 'none';
      void el.countdownNumber.offsetWidth;
      el.countdownNumber.style.animation = '';

      if (stepIdx < 3) {
        sound.tick();
        stepIdx += 1;
        state.workout.countdownId = setTimeout(showNextStep, 850);
      } else {
        sound.go();
        state.workout.countdownId = setTimeout(() => {
          el.countdownOverlay.classList.add('hidden');
          beginWorkSet(0, 1);
        }, 650);
      }
    }
    showNextStep();
  }

  function beginWorkSet(exIndex, setIndex, side = 'left') {
    const w = state.workout;
    const ex = w.exercises[exIndex];
    w.index = exIndex;
    w.setIndex = setIndex;
    w.side = side;
    w.phase = 'work';
    w.phaseTotalSec = ex.type === 'time' ? ex.durationSec : 1;
    w.remainingSec = ex.type === 'time' ? ex.durationSec : 0;
    w.isPaused = false;
    renderActiveWorkoutUI();
    startTickInterval();
  }

  function beginSideSwitchPhase() {
    const w = state.workout;
    w.phase = 'switch';
    w.phaseTotalSec = 6;
    w.remainingSec = 6;
    w.isPaused = false;
    sound.switchSide();
    renderActiveWorkoutUI();
  }

  function beginRestPhase() {
    const w = state.workout;
    const ex = w.exercises[w.index];
    w.phase = 'rest';
    w.phaseTotalSec = ex.restSec;
    w.remainingSec = ex.restSec;
    w.isPaused = false;
    sound.rest();
    renderActiveWorkoutUI();
  }

  function startTickInterval() {
    clearInterval(state.workout.timerId);
    state.workout.timerId = setInterval(() => {
      const w = state.workout;
      if (w.isPaused) return;
      w.elapsedSec += 1;

      const ex = w.exercises[w.index];
      // For rep-based work sets, elapsed time ticks, user taps "Xong Bên Trái → Đổi bên" or "Xong hiệp"
      if (w.phase === 'work' && ex.type === 'reps') {
        return;
      }

      w.remainingSec -= 1;
      if (w.remainingSec > 0 && w.remainingSec <= 3) sound.tick();
      if (w.remainingSec <= 0) handleSetOrRestComplete();
      else renderActiveWorkoutUI();
    }, 1000);
  }

  function handleSetOrRestComplete() {
    const w = state.workout;
    const ex = w.exercises[w.index];

    if (w.phase === 'work') {
      // Unilateral Left -> 6s Switch -> Right!
      if (ex.unilateral && w.side === 'left') {
        beginSideSwitchPhase();
        return;
      }

      const isLastSetOfEx = w.setIndex >= ex.sets;
      if (isLastSetOfEx) {
        w.completedExercises = Math.max(w.completedExercises, w.index + 1);
      }
      const isLastEx = w.index >= w.exercises.length - 1;
      if (isLastSetOfEx && isLastEx) {
        openSummaryFeedback(false);
        return;
      }
      beginRestPhase();
    } else if (w.phase === 'switch') {
      sound.go();
      beginWorkSet(w.index, w.setIndex, 'right');
    } else if (w.phase === 'rest') {
      if (w.setIndex < ex.sets) {
        sound.go();
        beginWorkSet(w.index, w.setIndex + 1, 'left');
      } else if (w.index < w.exercises.length - 1) {
        sound.go();
        beginWorkSet(w.index + 1, 1, 'left');
      } else {
        openSummaryFeedback(false);
      }
    }
  }

  function skipToNextExercise() {
    const w = state.workout;
    if (w.phase === 'countdown') return;
    w.completedExercises = Math.max(w.completedExercises, w.index + 1);
    if (w.index >= w.exercises.length - 1) {
      openSummaryFeedback(false);
      return;
    }
    sound.go();
    beginWorkSet(w.index + 1, 1, 'left');
  }

  function handlePrimaryWorkoutBtn() {
    const w = state.workout;
    if (w.phase === 'countdown') return;
    const ex = w.exercises[w.index];

    // During a rep-based work set, central button advances Left->Switch or Finishes Set->Rest
    if (w.phase === 'work' && ex.type === 'reps') {
      handleSetOrRestComplete();
      return;
    }
    w.isPaused = !w.isPaused;
    renderActiveWorkoutUI();
  }

  function renderActiveWorkoutUI() {
    const w = state.workout;
    const totalEx = w.exercises.length;
    const currentEx = w.exercises[w.index];
    const isLastSetOfEx = w.setIndex >= currentEx.sets;
    const nextEx = w.exercises[w.index + 1];

    el.workoutGroupName.textContent = `${w.group.shortName} (${w.variant})`;
    el.workoutStepBadge.textContent = `Bài ${w.index + 1}/${totalEx} • Hiệp ${w.setIndex}/${currentEx.sets}`;

    // Overall progress across all sets in session
    const totalSetsAll = w.exercises.reduce((s, e) => s + e.sets, 0);
    let doneSets = 0;
    for (let i = 0; i < w.index; i++) doneSets += w.exercises[i].sets;
    doneSets += w.phase === 'rest' ? w.setIndex : w.setIndex - 1;
    const overallPct = Math.min(100, Math.round((doneSets / Math.max(1, totalSetsAll)) * 100));
    el.overallProgressFill.style.width = `${overallPct}%`;

    const phaseMode = w.phase === 'rest' ? 'rest' : w.phase === 'switch' ? 'switch' : 'work';
    const isRepWork = phaseMode === 'work' && currentEx.type === 'reps';
    el.workoutStage.dataset.phase = phaseMode;
    el.workoutStage.dataset.paused = String(w.isPaused);

    if (w.isPaused) {
      el.workoutPhaseBanner.textContent = 'TẠM DỪNG';
    } else if (phaseMode === 'switch') {
      el.workoutPhaseBanner.textContent = 'ĐỔI SANG BÊN PHẢI';
    } else if (phaseMode === 'rest') {
      el.workoutPhaseBanner.textContent = isLastSetOfEx ? 'NGHỈ CHUYỂN BÀI' : 'NGHỈ GIỮA HIỆP';
    } else {
      el.workoutPhaseBanner.textContent = isRepWork ? 'THỰC HIỆN SỐ LẦN' : 'ĐANG TẬP';
    }

    // Side Badge (BÊN TRÁI / BÊN PHẢI) for unilateral exercises
    if (currentEx.unilateral && phaseMode !== 'rest') {
      el.workoutSideBadge.classList.remove('hidden');
      const isRightSide = phaseMode === 'switch' || w.side === 'right';
      el.workoutSideBadge.textContent = isRightSide ? 'BÊN PHẢI' : 'BÊN TRÁI';
      el.workoutSideBadge.classList.toggle('is-right', isRightSide);
    } else {
      el.workoutSideBadge.classList.add('hidden');
    }

    // Big Display: Reps vs Countdown Timer
    if (isRepWork) {
      const cleanReps = String(currentEx.reps || '').replace(/\/\s*bên/gi, '').trim();
      el.workoutTimerDigits.textContent = cleanReps.toUpperCase();
      el.workoutTimerDigits.classList.add('is-reps');
      el.workoutTempoLine.textContent = `Nhịp độ: ${currentEx.tempo}`;
      el.phaseBarTrack.classList.add('hidden');
    } else {
      el.workoutTimerDigits.textContent = formatMMSS(w.remainingSec);
      el.workoutTimerDigits.classList.remove('is-reps');
      if (phaseMode === 'switch') {
        el.workoutTempoLine.textContent = 'Đổi tư thế sang Bên Phải — chuẩn bị vào nhịp';
      } else if (phaseMode === 'rest') {
        el.workoutTempoLine.textContent =
          isLastSetOfEx && nextEx ? `Chuẩn bị: ${nextEx.name}` : `Chuẩn bị hiệp ${w.setIndex + 1}/${currentEx.sets}`;
      } else {
        el.workoutTempoLine.textContent = `Nhịp độ: ${currentEx.tempo}`;
      }
      el.phaseBarTrack.classList.remove('hidden');
      el.phaseBarFill.style.width = `${Math.max(0, Math.min(100, (w.remainingSec / Math.max(1, w.phaseTotalSec)) * 100))}%`;
    }

    // Display exercise media & info
    const displayEx = phaseMode === 'rest' && isLastSetOfEx && nextEx ? nextEx : currentEx;
    if (displayEx) {
      if (w.renderedSvgId !== displayEx.id) {
        el.workoutSvgStage.classList.toggle('is-fallback', !displayEx.gifId);
        el.workoutSvgStage.innerHTML = renderExerciseMedia(displayEx, displayEx.name);
        attachGifFallbacks(el.workoutSvgStage, w.exercises);
        w.renderedSvgId = displayEx.id;
      }
      el.workoutExName.textContent =
        phaseMode === 'rest' && isLastSetOfEx && nextEx ? `Tiếp theo: ${displayEx.name}` : displayEx.name;
      el.workoutExDosage.textContent = formatExDosageShort(displayEx);
      el.workoutExTip.textContent = displayEx.tip;
    }

    if (nextEx) {
      el.upNextName.textContent = `${nextEx.name} • ${formatExDosageShort(nextEx)}`;
    } else {
      el.upNextName.textContent = 'Bài cuối cùng — Hoàn thành tốt!';
    }

    // Primary button: "Xong Bên Trái → Đổi bên" / "Xong hiệp" for rep sets, "Tạm dừng / Tiếp tục" for timed/switch/rest
    el.workoutPauseBtn.classList.toggle('is-done-set', isRepWork);
    el.wkCheckIcon.classList.toggle('hidden', !isRepWork);
    el.wkPauseIcon.classList.toggle('hidden', isRepWork || w.isPaused);
    el.wkPlayIcon.classList.toggle('hidden', isRepWork || !w.isPaused);
    if (isRepWork) {
      el.wkPauseLabel.textContent =
        currentEx.unilateral && w.side === 'left' ? 'Xong Trái → Đổi bên' : 'Xong hiệp';
    } else {
      el.wkPauseLabel.textContent = w.isPaused ? 'Tiếp tục' : 'Tạm dừng';
    }
  }

  /* ---------------- Press-and-Hold End Button ---------------- */
  let holdAnimFrame = null;
  let holdStartTime = 0;
  const HOLD_DURATION_MS = 1100;

  function startHoldEnd(e) {
    e.preventDefault();
    holdStartTime = performance.now();
    el.holdEndLabel.textContent = 'Đang giữ...';
    function step(now) {
      const progress = Math.min(1, (now - holdStartTime) / HOLD_DURATION_MS);
      el.holdEndFill.style.transform = `scaleX(${progress})`;
      if (progress >= 1) { cancelHoldEnd(false); openSummaryFeedback(true); }
      else holdAnimFrame = requestAnimationFrame(step);
    }
    holdAnimFrame = requestAnimationFrame(step);
  }

  function cancelHoldEnd(showHint = true) {
    if (holdAnimFrame) {
      cancelAnimationFrame(holdAnimFrame);
      holdAnimFrame = null;
      if (showHint && performance.now() - holdStartTime < HOLD_DURATION_MS) {
        showToast('Giữ nút trong 1 giây để kết thúc buổi tập.');
      }
    }
    el.holdEndFill.style.transform = 'scaleX(0)';
    el.holdEndLabel.textContent = 'Giữ để kết thúc';
  }

  /* ---------------- VIEW 4: Post-Workout Feedback & XP ---------------- */
  function calculateSessionXp(completedEx, completionPct, rank) {
    const base = completedEx * 18 + Math.round(completionPct * 0.6);
    return Math.max(20, Math.round(base * rank.difficultyMult));
  }

  function renderRpeGrid() {
    el.rpeGrid.innerHTML = Array.from({ length: 10 }, (_, idx) => {
      const val = idx + 1;
      return `<button type="button" class="rpe-btn ${val === state.pendingSummary.rpe ? 'active' : ''}" data-rpe="${val}">${val}</button>`;
    }).join('');
    const r = state.pendingSummary.rpe;
    el.rpeLabelVal.textContent = `${r} • ${DATA.rpeLabels[r]}`;
  }

  function updateSummaryXpUI() {
    const p = state.pendingSummary;
    const xp = calculateSessionXp(p.completedEx, p.completionPct, getCurrentRank());
    el.completionPctVal.textContent = `${p.completionPct}%`;
    el.completionSlider.value = p.completionPct;
    el.quickPctChips.forEach((chip) => chip.classList.toggle('active', Number(chip.dataset.pct) === p.completionPct));
    el.summaryXpPreview.textContent = `+${xp} XP`;
    el.saveFeedbackLabel.textContent = `Hoàn thành & Lưu (+${xp} XP)`;
  }

  function openSummaryFeedback(endedEarly) {
    clearWorkoutTimers();
    el.countdownOverlay.classList.add('hidden');
    sound.finish();

    const w = state.workout;
    const totalEx = w.exercises.length;
    const completedEx = endedEarly ? Math.max(w.completedExercises, w.elapsedSec >= 5 ? 1 : 0) : totalEx;
    const durationSec = Math.max(w.elapsedSec, 1);
    const defaultPct = endedEarly ? Math.min(100, Math.max(20, Math.round((completedEx / totalEx) * 100 / 5) * 5)) : 100;

    state.pendingSummary = { group: w.group, completedEx, totalEx, durationSec, endedEarly, completionPct: defaultPct, rpe: 6 };
    el.summaryHeadline.textContent = endedEarly ? 'Đã kết thúc buổi tập!' : 'Hoàn thành xuất sắc!';
    el.summaryTime.textContent = formatMMSS(durationSec);
    el.summaryCompleted.textContent = `${completedEx} / ${totalEx}`;
    el.summaryGroup.textContent = w.group.name;
    el.workoutNoteInput.value = '';

    renderRpeGrid();
    updateSummaryXpUI();
    switchView(el.viewSummary);
  }

  function saveWorkoutFeedbackAndAwardXp() {
    const p = state.pendingSummary;
    const prevRank = getCurrentRank();
    const xpEarned = calculateSessionXp(p.completedEx, p.completionPct, prevRank);
    const note = el.workoutNoteInput.value.trim();

    state.store.xp += xpEarned;
    state.store.completedCount += 1;
    state.store.totalSeconds += p.durationSec;
    state.store.weekSessions += 1;

    const newRank = getCurrentRank();
    const leveledUp = state.store.assessment.evaluated && newRank.id !== prevRank.id;

    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    const finishedPlanCtx = state.activePlanContext;
    const finishedProgCtx = state.activeProgramContext;
    const planKey = finishedPlanCtx ? `W${finishedPlanCtx.weekNum}-D${finishedPlanCtx.dayIndex}` : null;
    const programKey = finishedProgCtx ? `${finishedProgCtx.programId}:D${finishedProgCtx.dayNum}` : null;

    state.store.history.unshift({
      id: `sess_${Date.now()}`,
      planKey,
      programKey,
      groupId: p.group.id,
      variant: state.workout.variant || 'A',
      groupName: finishedProgCtx
        ? `${finishedProgCtx.programName} (Ngày ${finishedProgCtx.dayNum}/30)`
        : finishedPlanCtx
          ? `${p.group.name} (Tuần ${finishedPlanCtx.weekNum})`
          : p.group.name,
      sessionTitle: state.workout.sessionTitle || p.group.name,
      rankName: state.store.assessment.evaluated ? newRank.name : 'Chưa đánh giá',
      completed: p.completedEx,
      total: p.totalEx,
      durationSec: p.durationSec,
      completionPct: p.completionPct,
      rpe: p.rpe,
      note,
      xpEarned,
      date: dateStr,
      exercises: state.workout.exercises.map((e) => ({
        id: e.id, name: e.name, type: e.type, sets: e.sets,
        durationSec: e.durationSec, reps: e.reps, restSec: e.restSec,
        tempo: e.tempo, goal: e.goal, tip: e.tip,
        gifId: e.gifId, svgKey: e.svgKey, unilateral: Boolean(e.unilateral), group: e.group
      }))
    });
    if (state.store.history.length > 35) state.store.history = state.store.history.slice(0, 35);

    // Auto-check completed day in active Personal Plan OR 30-Day Program!
    if (finishedPlanCtx && state.store.plan.active) {
      if (!state.store.plan.completedKeys.includes(planKey)) {
        state.store.plan.completedKeys.push(planKey);
      }
      state.activePlanContext = null;
    }

    if (finishedProgCtx) {
      const pid = finishedProgCtx.programId;
      if (!Array.isArray(state.store.programs30[pid])) state.store.programs30[pid] = [];
      if (!state.store.programs30[pid].includes(finishedProgCtx.dayNum)) {
        state.store.programs30[pid].push(finishedProgCtx.dayNum);
      }
      state.activeProgramContext = null;
    }

    // Auto-check pending "Tập bổ trợ" day on the Running Plan after finishing a workout in Tab 1!
    if (state.pendingCrossTrainKey && state.store.plan.active) {
      if (!state.store.plan.dayLogs || typeof state.store.plan.dayLogs !== 'object') state.store.plan.dayLogs = {};
      state.store.plan.dayLogs[state.pendingCrossTrainKey] = { status: 'done', type: 'crosstrain' };
      state.generatedPlanCache = null;
      state.pendingCrossTrainKey = null;
    }

    saveStore();
    renderAllHomeViews();

    if (finishedProgCtx) {
      openProgramDetail(finishedProgCtx.programId);
    } else {
      switchHomeTab(finishedPlanCtx ? 'tabSchedule' : 'tabProgress');
      switchView(el.viewHome);
    }
    showToast(`Đã lưu buổi tập (+${xpEarned} XP).`);

    if (leveledUp) {
      sound.levelUp();
      el.levelUpBadge.textContent = newRank.badge;
      el.levelUpTitle.textContent = newRank.name;
      el.levelUpTitle.style.color = newRank.color;
      el.levelUpDesc.textContent = `Bạn đã lên hạng ${newRank.name}! Giáo án tuần đã tự động nâng lên ${newRank.workSec}s/bài.`;
      el.levelUpModal.classList.remove('hidden');
    }
  }

  /* ---------------- VIEW 5: Completed Session Review ---------------- */
  function openSessionReview(sessionEntry, returnTab = 'tabProgress', returnView = 'home') {
    if (!sessionEntry) return;
    state.reviewingSession = sessionEntry;
    state.reviewReturnTab = returnTab;
    state.reviewReturnView = returnView;

    const exercises =
      Array.isArray(sessionEntry.exercises) && sessionEntry.exercises.length
        ? sessionEntry.exercises
        : getSessionData(sessionEntry.groupId || 'core', sessionEntry.variant || 'A').exercises;

    el.reviewDatePill.textContent = sessionEntry.date || 'Đã hoàn thành';
    el.reviewTag.textContent = sessionEntry.planKey ? 'GIÁO ÁN CÁ NHÂN • ĐÃ HOÀN THÀNH' : 'BUỔI TẬP ĐÃ HOÀN THÀNH';
    el.reviewTitle.textContent = sessionEntry.sessionTitle || sessionEntry.groupName;
    el.reviewSubtitle.textContent = `Hoàn thành lúc ${sessionEntry.date} • Hạng ${sessionEntry.rankName} • ${sessionEntry.completed}/${sessionEntry.total} bài`;

    el.reviewDuration.textContent = formatMMSS(sessionEntry.durationSec || 0);
    el.reviewXp.textContent = `+${sessionEntry.xpEarned || 0} XP`;
    el.reviewCompletion.textContent = `${sessionEntry.completionPct ?? 100}%`;
    el.reviewRpe.textContent = `${sessionEntry.rpe ?? 6}/10`;

    if (sessionEntry.note) {
      el.reviewNoteBox.textContent = `Ghi chú: "${sessionEntry.note}"`;
      el.reviewNoteBox.classList.remove('hidden');
    } else {
      el.reviewNoteBox.classList.add('hidden');
    }

    el.reviewExCount.textContent = `${exercises.length} bài`;
    el.reviewExerciseList.innerHTML = exercises
      .map(
        (ex, idx) => `
        <article class="ex-row-card">
          <div class="ex-svg-thumb ${ex.gifId ? '' : 'is-fallback'}">${renderExerciseMedia(ex, ex.name)}</div>
          <div>
            <div class="ex-row-top">
              <h3 class="ex-row-name">${idx + 1}. ${ex.name}</h3>
              <span class="ex-row-dosage">${formatExDosageShort(ex)}</span>
            </div>
            <div class="ex-meta-pills">
              <span class="ex-pill goal">${ex.goal}</span>
              <span class="ex-pill tempo">Nhịp: ${ex.tempo}</span>
              <span class="ex-pill">Nghỉ ${ex.restSec}s</span>
            </div>
            <p class="ex-row-tip">${ex.tip}</p>
          </div>
        </article>
      `
      )
      .join('');
    attachGifFallbacks(el.reviewExerciseList, exercises);

    switchView(el.viewReview);
  }

  /* ---------------- Event Bindings ---------------- */
  function bindEvents() {
    // Basic Onboarding events
    document.querySelectorAll('[data-basic-choice]').forEach((groupEl) => {
      groupEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-value]');
        if (!btn) return;
        const key = groupEl.dataset.basicChoice;
        state.basicDraft[key] = key === 'strengthDays' ? Number(btn.dataset.value) : btn.dataset.value;
        syncBasicChoiceUI();
      });
    });

    el.onboardBackBtn.addEventListener('click', () => {
      if (state.basicDraft.step > 1) { state.basicDraft.step -= 1; renderBasicStep(); }
    });
    el.onboardNextBtn.addEventListener('click', () => {
      if (state.basicDraft.step < 3) { state.basicDraft.step += 1; renderBasicStep(); }
      else completeBasicOnboarding();
    });
    el.skipSurveyBtn.addEventListener('click', completeBasicOnboarding);

    // Assessment events
    el.assessCloseBtn.addEventListener('click', () => switchView(el.viewHome));

    el.distToggleGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.dist-toggle-btn');
      if (!btn) return;
      const dist = btn.dataset.dist;
      const d = state.assessDraft;
      if (dist === 'none') {
        d.noPb = !d.noPb;
        if (d.noPb) d.selectedDistances = [];
      } else {
        d.noPb = false;
        if (d.selectedDistances.includes(dist)) {
          d.selectedDistances = d.selectedDistances.filter((x) => x !== dist);
        } else {
          d.selectedDistances.push(dist);
        }
      }
      renderDistanceToggles();
      renderWheelPickers();
    });

    document.querySelectorAll('[data-assess-choice]').forEach((groupEl) => {
      groupEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-value]');
        if (!btn) return;
        state.assessDraft[groupEl.dataset.assessChoice] = btn.dataset.value;
        syncAssessChoiceUI();
      });
    });

    el.injuryChipGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-injury]');
      if (!chip) return;
      const id = chip.dataset.injury;
      if (id === 'none') {
        state.assessDraft.injuries = ['none'];
      } else {
        let list = state.assessDraft.injuries.filter((x) => x !== 'none');
        if (list.includes(id)) list = list.filter((x) => x !== id);
        else list.push(id);
        state.assessDraft.injuries = list.length ? list : ['none'];
      }
      renderInjuryChips();
    });

    el.assessBackBtn.addEventListener('click', () => {
      if (state.assessDraft.step > 1) { state.assessDraft.step -= 1; renderAssessStep(); }
    });

    el.assessNextBtn.addEventListener('click', () => {
      if (state.assessDraft.step === 1) {
        if (!state.assessDraft.noPb && state.assessDraft.selectedDistances.length === 0) {
          state.assessDraft.noPb = true;
          renderDistanceToggles();
        }
      }
      if (state.assessDraft.step < 4) {
        state.assessDraft.step += 1;
        renderAssessStep();
      } else {
        saveAssessmentAndApply();
      }
    });

    // Open Assessment triggers (in Hồ sơ tab)
    el.profileStartAssessBtn.addEventListener('click', openAssessment);
    el.updateAssessBtn.addEventListener('click', openAssessment);

    // Sound toggle
    function toggleSound() {
      sound.enabled = !sound.enabled;
      state.store.soundEnabled = sound.enabled;
      saveStore();
      renderSoundIcons();
      if (sound.enabled) sound.tick();
      showToast(sound.enabled ? 'Đã bật âm thanh báo hiệu' : 'Đã tắt âm thanh');
    }
    el.homeSoundBtn.addEventListener('click', toggleSound);
    el.workoutSoundBtn.addEventListener('click', toggleSound);

    // Adaptive 3-tab navigation (mobile bottom + desktop top)
    el.allNavTabBtns.forEach((btn) => btn.addEventListener('click', () => switchHomeTab(btn.dataset.tab)));

    // Plan Wizard & Active Plan events
    el.activatePlanBtn.addEventListener('click', openPlanWizard);
    el.openPlanHistoryBtn.addEventListener('click', () => {
      if (el.planSettingsMenu) el.planSettingsMenu.classList.add('hidden');
      openPlanHistory();
    });
    if (el.planSettingsToggleBtn && el.planSettingsMenu) {
      el.planSettingsToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willShow = el.planSettingsMenu.classList.contains('hidden');
        el.planSettingsMenu.classList.toggle('hidden', !willShow);
        el.planSettingsToggleBtn.setAttribute('aria-expanded', String(willShow));
      });
    }
    el.planHistoryBackBtn.addEventListener('click', () => {
      switchHomeTab('tabSchedule');
      switchView(el.viewHome);
    });
    el.recreatePlanBtn.addEventListener('click', () => {
      if (el.planSettingsMenu) el.planSettingsMenu.classList.add('hidden');
      openPlanWizard();
    });
    el.cancelPlanBtn.addEventListener('click', () => {
      if (el.planSettingsMenu) el.planSettingsMenu.classList.add('hidden');
      if (!window.confirm('Hủy giáo án hiện tại? Lịch sử buổi tập và XP của bạn vẫn được giữ nguyên.')) return;
      state.store.plan = { active: false, config: null, startDateISO: null, dayLogs: {}, completedKeys: [] };
      state.generatedPlanCache = null;
      saveStore();
      renderSchedule();
      showToast('Đã hủy giáo án cá nhân.');
    });

    el.planWizCloseBtn.addEventListener('click', () => switchView(el.viewHome));

    document.querySelectorAll('[data-pw-choice]').forEach((groupEl) => {
      groupEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-value]');
        if (!btn || btn.disabled || btn.classList.contains('is-locked')) return;
        const key = groupEl.dataset.pwChoice;
        const val = btn.dataset.value;
        state.planWizDraft[key] =
          key === 'runsPerWeek' || key === 'durationWeeks' || key === 'longRunDay' ? Number(val) : val;
        if (key === 'goal') {
          setDefaultTargetTimeForGoal(val);
        }
        syncPlanWizChoiceUI();
        if (key === 'goalType') {
          renderPlanWizStep();
        }
      });
    });

    // Run Detail & Log Sheet events
    el.runDetailBackBtn.addEventListener('click', () => {
      switchHomeTab((state.activeRunContext && state.activeRunContext.returnTab) || 'tabSchedule');
      switchView(el.viewHome);
    });
    el.runActualKmInput.addEventListener('input', updateRunXpPreview);
    el.runRpeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-run-rpe]');
      if (!btn || !state.activeRunContext) return;
      state.activeRunContext.rpe = Number(btn.dataset.runRpe);
      renderRunRpeGrid();
    });
    el.runIntervalOutcomeGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-interval-outcome]');
      if (!btn || !state.activeRunContext) return;
      state.activeRunContext.intervalOutcome = btn.dataset.intervalOutcome;
      syncRunOutcomeUI();
    });
    el.saveRunLogBtn.addEventListener('click', saveRunLog);

    el.planWizBackBtn.addEventListener('click', () => {
      const d = state.planWizDraft;
      if (d.step === 5 && d.goalType !== 'time') {
        d.step = 3;
      } else if (d.step > 1) {
        d.step -= 1;
      }
      renderPlanWizStep();
    });

    el.planWizNextBtn.addEventListener('click', () => {
      const d = state.planWizDraft;
      if (d.step === 3 && d.goalType !== 'time') {
        d.step = 5;
        renderPlanWizStep();
      } else if (d.step < 5) {
        d.step += 1;
        renderPlanWizStep();
      } else {
        activatePersonalPlan();
      }
    });

    // 30-Day Program Sheet & Priority Picker events
    el.programBackBtn.addEventListener('click', () => {
      switchHomeTab('tabWorkouts');
      switchView(el.viewHome);
    });
    if (el.priorityPickerBackBtn) {
      el.priorityPickerBackBtn.addEventListener('click', () => {
        switchHomeTab('tabWorkouts');
        switchView(el.viewHome);
      });
    }

    document.addEventListener('click', (e) => {
      // Desktop carousel arrows
      const prevArrow = e.target.closest('[data-carousel-prev]');
      if (prevArrow) {
        const track = document.querySelector(`[data-carousel-track="${prevArrow.dataset.carouselPrev}"]`);
        if (track) track.scrollBy({ left: -260, behavior: 'smooth' });
        return;
      }
      const nextArrow = e.target.closest('[data-carousel-next]');
      if (nextArrow) {
        const track = document.querySelector(`[data-carousel-track="${nextArrow.dataset.carouselNext}"]`);
        if (track) track.scrollBy({ left: 260, behavior: 'smooth' });
        return;
      }

      // My Priorities actions (checked BEFORE data-open-program)
      const unpinBtn = e.target.closest('[data-unpin-priority]');
      if (unpinBtn) {
        e.stopPropagation();
        unpinPriorityProgram(unpinBtn.dataset.unpinPriority);
        return;
      }

      const togglePinBtn = e.target.closest('[data-toggle-pin]');
      if (togglePinBtn) {
        e.stopPropagation();
        togglePriorityProgram(togglePinBtn.dataset.togglePin);
        return;
      }

      const openPickerBtn = e.target.closest('[data-open-priority-picker]');
      if (openPickerBtn) {
        openPriorityPicker();
        return;
      }

      const pickPriorityBtn = e.target.closest('[data-pick-priority]');
      if (pickPriorityBtn) {
        pinPriorityProgram(pickPriorityBtn.dataset.pickPriority, true);
        return;
      }

      // Open 30-Day Program Sheet
      const progCard = e.target.closest('[data-open-program]');
      if (progCard) {
        openProgramDetail(progCard.dataset.openProgram);
        return;
      }

      // Start a 30-Day Program day
      const startProgBtn = e.target.closest('[data-start-prog-id][data-start-prog-day]');
      if (startProgBtn) {
        const pid = startProgBtn.dataset.startProgId;
        const dayNum = Number(startProgBtn.dataset.startProgDay);
        const prog = DATA.generate30DayProgram(pid);
        const dayObj = prog && prog.days.find((d) => d.dayNum === dayNum);
        if (prog && dayObj && dayObj.groupId) {
          openGroupDetail(dayObj.groupId, dayObj.variant || 'A', null, {
            programId: pid,
            programName: prog.name,
            dayNum,
            dayObj
          });
        }
        return;
      }

      // Mark Rest day in 30-Day Program
      const restProgBtn = e.target.closest('[data-mark-rest-prog][data-mark-rest-day]');
      if (restProgBtn) {
        const pid = restProgBtn.dataset.markRestProg;
        const dayNum = Number(restProgBtn.dataset.markRestDay);
        if (!Array.isArray(state.store.programs30[pid])) state.store.programs30[pid] = [];
        if (!state.store.programs30[pid].includes(dayNum)) {
          state.store.programs30[pid].push(dayNum);
          saveStore();
          renderProgramCarousels();
          renderProgramDetailSheet();
          showToast(`Đã hoàn thành Ngày ${dayNum} (Nghỉ phục hồi).`);
        }
        return;
      }

      // Review completed 30-Day Program day
      const reviewProgBtn = e.target.closest('[data-review-prog-id][data-review-prog-day]');
      if (reviewProgBtn) {
        const pid = reviewProgBtn.dataset.reviewProgId;
        const dayNum = Number(reviewProgBtn.dataset.reviewProgDay);
        const pKey = `${pid}:D${dayNum}`;
        const found = state.store.history.find((h) => h.programKey === pKey);
        if (found) {
          openSessionReview(found, 'tabWorkouts', 'program');
        } else {
          const prog = DATA.generate30DayProgram(pid);
          const dayObj = prog && prog.days.find((d) => d.dayNum === dayNum);
          if (prog && dayObj) {
            openSessionReview(
              {
                programKey: pKey,
                groupId: dayObj.groupId,
                variant: dayObj.variant || 'A',
                groupName: `${prog.name} (Ngày ${dayNum}/30)`,
                sessionTitle: dayObj.title,
                rankName: getCurrentRank().name,
                completed: dayObj.exercises.length,
                total: dayObj.exercises.length,
                durationSec: estimateSessionMinutes(dayObj.exercises) * 60,
                completionPct: 100,
                rpe: 6,
                note: '',
                xpEarned: 0,
                date: `Ngày ${dayNum} / 30`,
                exercises: dayObj.exercises
              },
              'tabWorkouts',
              'program'
            );
          }
        }
        return;
      }

      // Review completed Plan day
      const reviewPlanBtn = e.target.closest('[data-review-plan-week][data-review-plan-day]');
      if (reviewPlanBtn) {
        const wNum = Number(reviewPlanBtn.dataset.reviewPlanWeek);
        const dIdx = Number(reviewPlanBtn.dataset.reviewPlanDay);
        const key = `W${wNum}-D${dIdx}`;
        const found = state.store.history.find((h) => h.planKey === key);
        if (found) {
          openSessionReview(found, 'tabSchedule', 'home');
        } else {
          const plan = getGeneratedPlan();
          const dayObj = plan && plan.weeks[wNum - 1] && plan.weeks[wNum - 1].days[dIdx];
          if (dayObj) {
            openSessionReview(
              {
                planKey: key,
                groupId: dayObj.groupId,
                variant: dayObj.variant || 'A',
                groupName: dayObj.title,
                sessionTitle: dayObj.title,
                rankName: getCurrentRank().name,
                completed: dayObj.exercises.length,
                total: dayObj.exercises.length,
                durationSec: estimateSessionMinutes(dayObj.exercises) * 60,
                completionPct: 100,
                rpe: 6,
                note: '',
                xpEarned: 0,
                date: `Tuần ${wNum} • ${dayObj.dayName}`,
                exercises: dayObj.exercises
              },
              'tabSchedule',
              'home'
            );
          }
        }
        return;
      }

      // Close Plan Settings popover when clicking outside
      if (el.planSettingsMenu && !el.planSettingsMenu.classList.contains('hidden') && !e.target.closest('.gc-settings-wrap')) {
        el.planSettingsMenu.classList.add('hidden');
        if (el.planSettingsToggleBtn) el.planSettingsToggleBtn.setAttribute('aria-expanded', 'false');
      }

      // Smooth-scroll from Top 7-Day Weekly Strip to Timeline Day
      const scrollDayBtn = e.target.closest('[data-scroll-gc-day]');
      if (scrollDayBtn) {
        const target = document.getElementById(`gc-day-${scrollDayBtn.dataset.scrollGcDay}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Open Run Day Detail & Log Sheet (Rolling 7-Day or Plan History)
      const openRunDateBtn = e.target.closest('[data-open-run-date]');
      if (openRunDateBtn) {
        openRunDetail(openRunDateBtn.dataset.openRunDate, 'tabSchedule');
        return;
      }

      // Quick tick button on "Tập bổ trợ" card (checked BEFORE data-goto-crosstrain)
      const tickCrossBtn = e.target.closest('[data-tick-crosstrain]');
      if (tickCrossBtn) {
        e.stopPropagation();
        const dateISO = tickCrossBtn.dataset.tickCrosstrain;
        if (state.store.plan.active) {
          if (!state.store.plan.dayLogs || typeof state.store.plan.dayLogs !== 'object') state.store.plan.dayLogs = {};
          state.store.plan.dayLogs[dateISO] = { status: 'done', type: 'crosstrain' };
          state.generatedPlanCache = null;
          saveStore();
          renderSchedule();
          showToast('Đã đánh dấu hoàn thành ngày Tập bổ trợ.');
        }
        return;
      }

      // Cross-Training Card -> Jump straight to Tab 1 (Tập ngay) & remember dateISO for auto-check!
      const gotoCrossBtn = e.target.closest('[data-goto-crosstrain]');
      if (gotoCrossBtn) {
        state.pendingCrossTrainKey = gotoCrossBtn.dataset.gotoCrosstrain;
        switchHomeTab('tabWorkouts');
        showToast('Chọn một lộ trình bổ trợ — hoàn thành sẽ tự tích xanh trên giáo án chạy!');
        return;
      }

      // Review clickable History entry in Hồ sơ (handles both Run logs & Calisthenics sessions)
      const historyItem = e.target.closest('[data-review-history-index]');
      if (historyItem) {
        const idx = Number(historyItem.dataset.reviewHistoryIndex);
        const entry = state.store.history[idx];
        if (entry) {
          if (entry.isRun) {
            openRunDetail(entry.runDateISO || entry.runPlanKey, 'tabProgress', entry);
          } else {
            openSessionReview(entry, 'tabProgress', 'home');
          }
        }
        return;
      }

      const planBtn = e.target.closest('[data-plan-week][data-plan-day]');
      if (planBtn) {
        const plan = getGeneratedPlan();
        if (!plan) return;
        const wNum = Number(planBtn.dataset.planWeek);
        const dIdx = Number(planBtn.dataset.planDay);
        const wk = plan.weeks[wNum - 1];
        const dayObj = wk && wk.days[dIdx];
        if (!dayObj || !dayObj.groupId) return;
        openGroupDetail(dayObj.groupId, dayObj.variant || 'A', { weekNum: wNum, dayIndex: dIdx, dayObj }, null);
        return;
      }

      const trigger = e.target.closest('[data-open-group]');
      if (!trigger) return;
      openGroupDetail(trigger.dataset.openGroup, trigger.dataset.openVariant || 'A', null, null);
    });

    // Review screen buttons
    el.reviewBackBtn.addEventListener('click', () => {
      if (state.reviewReturnView === 'program' && state.currentProgramId) {
        openProgramDetail(state.currentProgramId);
      } else {
        switchHomeTab(state.reviewReturnTab || 'tabProgress');
        switchView(el.viewHome);
      }
    });

    el.repeatSessionBtn.addEventListener('click', () => {
      const s = state.reviewingSession;
      if (!s) return;
      const exercises =
        Array.isArray(s.exercises) && s.exercises.length
          ? s.exercises
          : getSessionData(s.groupId || 'core', s.variant || 'A').exercises;
      state.activePlanContext = null;
      state.activeProgramContext = null;
      launchActiveWorkout({
        groupId: s.groupId || 'core',
        variant: s.variant || 'A',
        title: s.sessionTitle || s.groupName,
        exercises
      });
    });

    // Detail back button returns cleanly to 30-day program sheet if opened from one
    el.detailBackBtn.addEventListener('click', () => {
      if (state.activeProgramContext) {
        openProgramDetail(state.activeProgramContext.programId);
      } else {
        switchView(el.viewHome);
      }
    });

    // A/B Variant Switcher inside Group Detail
    el.variantSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.variant-btn');
      if (!btn || btn.dataset.variant === state.currentVariant) return;
      state.currentVariant = btn.dataset.variant;
      renderGroupDetailContent();
    });

    // Detail & Workout controls
    el.startWorkoutBtn.addEventListener('click', () => launchActiveWorkout(null));
    el.workoutPauseBtn.addEventListener('click', handlePrimaryWorkoutBtn);
    el.workoutNextBtn.addEventListener('click', skipToNextExercise);

    el.holdEndBtn.addEventListener('pointerdown', startHoldEnd);
    el.holdEndBtn.addEventListener('pointerup', () => cancelHoldEnd(true));
    el.holdEndBtn.addEventListener('pointerleave', () => cancelHoldEnd(false));
    el.holdEndBtn.addEventListener('pointercancel', () => cancelHoldEnd(false));

    // Summary Feedback
    el.completionSlider.addEventListener('input', (e) => {
      state.pendingSummary.completionPct = Number(e.target.value);
      updateSummaryXpUI();
    });
    el.quickPctChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.pendingSummary.completionPct = Number(chip.dataset.pct);
        updateSummaryXpUI();
      });
    });
    el.rpeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rpe]');
      if (!btn) return;
      state.pendingSummary.rpe = Number(btn.dataset.rpe);
      renderRpeGrid();
    });
    el.saveFeedbackBtn.addEventListener('click', saveWorkoutFeedbackAndAwardXp);
    el.closeLevelUpBtn.addEventListener('click', () => el.levelUpModal.classList.add('hidden'));

    // Profile actions
    el.retakeBasicBtn.addEventListener('click', openBasicOnboarding);
    el.resetProgressBtn.addEventListener('click', () => {
      if (!window.confirm('Xác nhận xóa toàn bộ hồ sơ, lịch sử buổi tập và bắt đầu lại từ đầu?')) return;
      localStorage.removeItem(STORAGE_KEY);
      state.store = defaultStore();
      sound.enabled = state.store.soundEnabled;
      renderSoundIcons();
      renderAllHomeViews();
      openBasicOnboarding();
      showToast('Đã đặt lại toàn bộ dữ liệu.');
    });
  }

  /* ---------------- Init ---------------- */
  function init() {
    renderSoundIcons();
    bindEvents();
    renderAllHomeViews();

    if (!state.store.onboarded) {
      openBasicOnboarding();
    } else {
      switchView(el.viewHome);
    }
  }

  init();
})();
