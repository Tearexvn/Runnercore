/* =========================================================
   Runner Core — V6 Engine
   2-Step Basic Profile + Dedicated PB Assessment (5 Tiers) +
   Injury-Aware Weekly Plan + Real GIFs + Strava Workout + XP
   ========================================================= */

(function () {
  'use strict';

  const DATA = window.RUNNER_CORE_DATA;
  const STORAGE_KEY = 'runner_core_v7_profile';
  const WHEEL_ITEM_H = 38;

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
        heightCm: 168,
        weightKg: 62,
        bmi: 22.0,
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
      history: []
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
    basicDraft: { step: 1, heightCm: 168, weightKg: 62, gender: 'male', goal: 'endurance', strengthDays: 3 },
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
      group: null, exercises: [], index: 0, phase: 'work', remainingSec: 30, phaseTotalSec: 30,
      elapsedSec: 0, completedExercises: 0, isPaused: false, renderedSvgId: null, timerId: null, countdownId: null
    }
  };
  sound.enabled = state.store.soundEnabled;

  /* ---------------- DOM Elements ---------------- */
  const el = {
    viewOnboarding: document.getElementById('viewOnboarding'),
    viewAssessment: document.getElementById('viewAssessment'),
    viewHome: document.getElementById('viewHome'),
    viewDetail: document.getElementById('viewDetail'),
    viewWorkout: document.getElementById('viewWorkout'),
    viewSummary: document.getElementById('viewSummary'),

    // Basic Onboarding
    skipSurveyBtn: document.getElementById('skipSurveyBtn'),
    onboardStepText: document.getElementById('onboardStepText'),
    onboardProgressBar: document.getElementById('onboardProgressBar'),
    onboardSteps: document.querySelectorAll('.onboard-step'),
    inputHeight: document.getElementById('inputHeight'),
    inputWeight: document.getElementById('inputWeight'),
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

    // Home (Tập ngay) & Adaptive Nav
    headerXpCount: document.getElementById('headerXpCount'),
    homeSoundBtn: document.getElementById('homeSoundBtn'),
    homeSoundIcon: document.getElementById('homeSoundIcon'),
    todayDayPill: document.getElementById('todayDayPill'),
    todayDurationPill: document.getElementById('todayDurationPill'),
    todayWorkoutTitle: document.getElementById('todayWorkoutTitle'),
    todayWorkoutDesc: document.getElementById('todayWorkoutDesc'),
    todayStartBtn: document.getElementById('todayStartBtn'),
    groupGrid: document.getElementById('groupGrid'),
    allNavTabBtns: document.querySelectorAll('[data-tab]'),
    homeTabs: document.querySelectorAll('.home-tab'),

    // Schedule (Giáo án)
    scheduleSummaryText: document.getElementById('scheduleSummaryText'),
    scheduleInjuryBanner: document.getElementById('scheduleInjuryBanner'),
    scheduleList: document.getElementById('scheduleList'),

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
    detailTotalTime: document.getElementById('detailTotalTime'),
    detailExCount: document.getElementById('detailExCount'),
    detailRestTime: document.getElementById('detailRestTime'),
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
    phaseBarFill: document.getElementById('phaseBarFill'),
    workoutSvgStage: document.getElementById('workoutSvgStage'),
    workoutExName: document.getElementById('workoutExName'),
    workoutExDosage: document.getElementById('workoutExDosage'),
    workoutExTip: document.getElementById('workoutExTip'),
    upNextName: document.getElementById('upNextName'),
    holdEndBtn: document.getElementById('holdEndBtn'),
    holdEndFill: document.getElementById('holdEndFill'),
    holdEndLabel: document.getElementById('holdEndLabel'),
    workoutPauseBtn: document.getElementById('workoutPauseBtn'),
    wkPauseIcon: document.getElementById('wkPauseIcon'),
    wkPlayIcon: document.getElementById('wkPlayIcon'),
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

  function getGroupExercises(groupId) {
    return DATA.exercises.filter((ex) => ex.group === groupId);
  }

  function estimateGroupMinutes(groupId) {
    const rank = getCurrentRank();
    const list = getGroupExercises(groupId);
    const totalSec = list.reduce((sum, _, i) => sum + rank.workSec + (i < list.length - 1 ? rank.restSec : 0), 0);
    return Math.max(1, Math.round(totalSec / 60));
  }

  function renderExerciseMedia(id, altText) {
    return `<img class="ex-gif" src="gifs/${id}.gif" alt="${altText}" data-fallback-id="${id}" loading="lazy" />`;
  }

  function attachGifFallbacks(container) {
    container.querySelectorAll('img[data-fallback-id]').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const id = img.dataset.fallbackId;
          const parent = img.parentElement;
          if (!parent) return;
          parent.classList.add('is-fallback');
          parent.innerHTML = DATA.svgs[id] || '';
        },
        { once: true }
      );
    });
  }

  function switchView(viewEl) {
    [el.viewOnboarding, el.viewAssessment, el.viewHome, el.viewDetail, el.viewWorkout, el.viewSummary].forEach((v) => {
      v.classList.toggle('active', v === viewEl);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function switchHomeTab(tabId) {
    el.homeTabs.forEach((tab) => tab.classList.toggle('active', tab.id === tabId));
    el.allNavTabBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabId));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------------- STEP 1: Basic Profile Onboarding (No Ranking!) ---------------- */
  function openBasicOnboarding() {
    const p = state.store.profile;
    state.basicDraft = {
      step: 1,
      heightCm: p.heightCm || 168,
      weightKg: p.weightKg || 62,
      gender: p.gender || 'male',
      goal: p.goal || 'endurance',
      strengthDays: p.strengthDays || 3
    };
    el.inputHeight.value = state.basicDraft.heightCm;
    el.inputWeight.value = state.basicDraft.weightKg;
    syncBasicChoiceUI();
    updateBmiPreview();
    renderBasicStep();
    switchView(el.viewOnboarding);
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
    state.basicDraft.heightCm = Number(el.inputHeight.value) || 168;
    state.basicDraft.weightKg = Number(el.inputWeight.value) || 62;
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

        const group = document.createElement('div');
        group.className = 'wheel-col-group';

        const colEl = document.createElement('div');
        colEl.className = 'wheel-col';
        colEl.setAttribute('aria-label', `${cfg.label} ${colCfg.unit}`);

        const currentVal = Number.isFinite(Number(pbObj[colCfg.key])) ? Number(pbObj[colCfg.key]) : colCfg.def;
        const values = [];
        for (let v = colCfg.min; v <= colCfg.max; v++) values.push(v);

        values.forEach((val, idx) => {
          const item = document.createElement('div');
          item.className = 'wheel-item';
          item.textContent = colCfg.key === 'hr' ? String(val) : String(val).padStart(2, '0');
          item.dataset.val = val;
          item.addEventListener('click', () => {
            colEl.scrollTo({ top: idx * WHEEL_ITEM_H, behavior: 'smooth' });
          });
          colEl.appendChild(item);
        });

        const unit = document.createElement('span');
        unit.className = 'wheel-unit';
        unit.textContent = colCfg.unit;

        group.appendChild(colEl);
        group.appendChild(unit);
        wrap.appendChild(group);

        // Sync active item & PB value on scroll
        function syncColFromScroll() {
          const idx = Math.max(0, Math.min(values.length - 1, Math.round(colEl.scrollTop / WHEEL_ITEM_H)));
          const chosen = values[idx];
          state.assessDraft.pbs[distKey][colCfg.key] = chosen;
          colEl.querySelectorAll('.wheel-item').forEach((node, i) => {
            node.classList.toggle('active', i === idx);
          });
          const liveBadge = card.querySelector(`[data-live-pb="${distKey}"]`);
          if (liveBadge) liveBadge.textContent = formatWheelLiveText(distKey);
        }

        let scrollRaf = null;
        colEl.addEventListener('scroll', () => {
          if (scrollRaf) cancelAnimationFrame(scrollRaf);
          scrollRaf = requestAnimationFrame(syncColFromScroll);
        });

        // Desktop mouse drag-to-scroll support
        let isDragging = false;
        let dragStartY = 0;
        let dragStartTop = 0;
        colEl.addEventListener('mousedown', (e) => {
          isDragging = true;
          dragStartY = e.clientY;
          dragStartTop = colEl.scrollTop;
        });
        window.addEventListener('mousemove', (e) => {
          if (!isDragging) return;
          colEl.scrollTop = dragStartTop - (e.clientY - dragStartY);
        });
        window.addEventListener('mouseup', () => {
          if (!isDragging) return;
          isDragging = false;
          const idx = Math.max(0, Math.min(values.length - 1, Math.round(colEl.scrollTop / WHEEL_ITEM_H)));
          colEl.scrollTo({ top: idx * WHEEL_ITEM_H, behavior: 'smooth' });
        });

        // Set initial scroll position after DOM mount
        const initialIdx = Math.max(0, values.indexOf(currentVal));
        requestAnimationFrame(() => {
          colEl.scrollTop = initialIdx * WHEEL_ITEM_H;
          syncColFromScroll();
        });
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

  function renderTodayWorkoutCard() {
    const rank = getCurrentRank();
    const p = state.store.profile;
    const a = state.store.assessment;
    const plan = DATA.generateWeeklyPlan(rank.id, p.goal, p.strengthDays, a.injuries);
    const todayIdx = getTodayScheduleIndex();
    const todayPlan = plan[todayIdx] || plan[0];

    // Pick today's group if it has one, otherwise recommend Core / Stretch cleanly
    const recGroupId = todayPlan.groupId || 'core';
    const recGroup = DATA.groups.find((g) => g.id === recGroupId) || DATA.groups[1];
    const mins = estimateGroupMinutes(recGroup.id);

    el.todayDayPill.textContent = `GỢI Ý HÔM NAY • ${todayPlan.day.toUpperCase()}`;
    el.todayDurationPill.textContent = `~${mins} phút • ${rank.workSec}s/bài`;
    el.todayWorkoutTitle.textContent = todayPlan.groupId ? todayPlan.title : recGroup.name;
    el.todayWorkoutDesc.textContent = todayPlan.groupId
      ? todayPlan.desc
      : `Hôm nay lịch chạy/nghỉ — bạn có thể tập nhẹ ${recGroup.name} để giữ nhịp.`;
    el.todayStartBtn.dataset.openGroup = recGroup.id;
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

  function renderHomeGroups() {
    el.groupGrid.innerHTML = DATA.groups
      .map((g) => {
        const list = getGroupExercises(g.id);
        const mins = estimateGroupMinutes(g.id);
        return `
          <button type="button" class="group-card" data-open-group="${g.id}" style="--card-accent: ${g.accent}">
            <div class="group-card-top">
              <div class="group-icon-box">${renderExerciseMedia(g.iconKey, g.name)}</div>
              <span class="group-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="16" height="16">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </span>
            </div>
            <h2>${g.name}</h2>
            <p>${g.desc}</p>
            <div class="group-meta-row">
              <span class="meta-pill">${list.length} bài</span>
              <span class="meta-pill accent">~${mins} phút</span>
            </div>
          </button>
        `;
      })
      .join('');
    attachGifFallbacks(el.groupGrid);
  }

  function renderSchedule() {
    const rank = getCurrentRank();
    const p = state.store.profile;
    const a = state.store.assessment;
    const goalInfo = DATA.goals[p.goal] || DATA.goals.endurance;
    const plan = DATA.generateWeeklyPlan(rank.id, p.goal, p.strengthDays, a.injuries);

    el.scheduleSummaryText.textContent = a.evaluated
      ? `Hạng ${rank.name} (${rank.workSec}s/bài) • ${p.strengthDays} buổi bổ trợ/tuần • Mục tiêu: ${goalInfo.label}.`
      : `Lịch gợi ý mặc định (${p.strengthDays} buổi/tuần). Hãy đánh giá trình độ để tối ưu thời lượng & phòng chấn thương.`;

    const activeInjuries = (a.injuries || []).filter((id) => id !== 'none');
    if (a.evaluated && activeInjuries.length) {
      const names = activeInjuries.map((id) => (DATA.injuryOptions.find((o) => o.id === id) || {}).label).filter(Boolean);
      el.scheduleInjuryBanner.textContent = `🛡️ Đang ưu tiên bài phòng ngừa chấn thương cho vùng: ${names.join(', ')}.`;
      el.scheduleInjuryBanner.classList.remove('hidden');
    } else {
      el.scheduleInjuryBanner.classList.add('hidden');
    }

    const todayIdx = getTodayScheduleIndex();
    el.scheduleList.innerHTML = plan
      .map(
        (item, idx) => `
        <div class="schedule-row type-${item.type} ${idx === todayIdx ? 'is-today' : ''}">
          <div class="schedule-row-left">
            <span class="day-pill">${item.day}</span>
            <div>
              <h3>${item.title}${idx === todayIdx ? '<span class="today-tag-inline">HÔM NAY</span>' : ''}</h3>
              <p>${item.desc}</p>
            </div>
          </div>
          ${item.groupId ? `<button type="button" class="schedule-open-btn" data-open-group="${item.groupId}">Xem chi tiết</button>` : ''}
        </div>
      `
      )
      .join('');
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
        (h) => `
        <li class="history-item history-item-col">
          <div class="history-row-top">
            <div>
              <div class="history-item-title">${h.groupName}</div>
              <div class="history-item-meta">${h.date} • Hạng ${h.rankName} • ${h.completed}/${h.total} bài</div>
            </div>
            <div class="history-item-right">${formatMMSS(h.durationSec)}</div>
          </div>
          <div class="history-tags">
            <span class="h-tag xp">+${h.xpEarned} XP</span>
            <span class="h-tag">Hoàn thành ${h.completionPct}%</span>
            <span class="h-tag rpe">RPE ${h.rpe}/10</span>
          </div>
          ${h.note ? `<p class="history-note">"${escapeHtml(h.note)}"</p>` : ''}
        </li>
      `
      )
      .join('');
  }

  function renderAllHomeViews() {
    renderTodayWorkoutCard();
    renderRankCards();
    renderHomeGroups();
    renderSchedule();
    renderProgress();
  }

  /* ---------------- VIEW 2: Group Detail ---------------- */
  function openGroupDetail(groupId) {
    const group = DATA.groups.find((g) => g.id === groupId);
    if (!group) return;

    state.currentGroupId = groupId;
    const rank = getCurrentRank();
    const list = getGroupExercises(groupId);
    const mins = estimateGroupMinutes(groupId);

    el.detailLevelPill.textContent = state.store.assessment.evaluated
      ? `${rank.badge} ${rank.name} • ${rank.workSec}s`
      : `Mặc định • ${rank.workSec}s`;
    el.detailTag.textContent = group.tag;
    el.detailTag.style.color = group.accent;
    el.detailTitle.textContent = group.name;
    el.detailDesc.textContent = group.desc;
    el.detailTotalTime.textContent = `~${mins} phút`;
    el.detailExCount.textContent = `${list.length} bài`;
    el.detailRestTime.textContent = `${rank.restSec}s`;

    el.detailExerciseList.innerHTML = list
      .map(
        (ex, idx) => `
        <article class="ex-row-card">
          <div class="ex-svg-thumb">${renderExerciseMedia(ex.id, ex.name)}</div>
          <div>
            <div class="ex-row-top">
              <h3 class="ex-row-name">${idx + 1}. ${ex.name}</h3>
              <span class="ex-row-dosage">${rank.workSec} giây</span>
            </div>
            <p class="ex-row-tip">${ex.tip}</p>
          </div>
        </article>
      `
      )
      .join('');
    attachGifFallbacks(el.detailExerciseList);
    switchView(el.viewDetail);
  }

  /* ---------------- VIEW 3: Active Workout (Strava Flow) ---------------- */
  function clearWorkoutTimers() {
    if (state.workout.timerId) { clearInterval(state.workout.timerId); state.workout.timerId = null; }
    if (state.workout.countdownId) { clearTimeout(state.workout.countdownId); state.workout.countdownId = null; }
  }

  function launchActiveWorkout() {
    sound.unlock();
    clearWorkoutTimers();
    const group = DATA.groups.find((g) => g.id === state.currentGroupId);
    const list = getGroupExercises(state.currentGroupId);
    const rank = getCurrentRank();
    if (!group || !list.length) return;

    state.workout = {
      group, exercises: list, index: 0, phase: 'countdown',
      remainingSec: rank.workSec, phaseTotalSec: rank.workSec,
      elapsedSec: 0, completedExercises: 0, isPaused: false, renderedSvgId: null, timerId: null, countdownId: null
    };
    renderActiveWorkoutUI();
    switchView(el.viewWorkout);
    runStartCountdown();
  }

  function runStartCountdown() {
    const firstEx = state.workout.exercises[0];
    el.countdownGroupLabel.textContent = state.workout.group.name.toUpperCase();
    el.countdownFirstEx.textContent = `Bài đầu tiên: ${firstEx.name}`;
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
          beginWorkPhase(0);
        }, 650);
      }
    }
    showNextStep();
  }

  function beginWorkPhase(index) {
    const w = state.workout;
    const rank = getCurrentRank();
    w.index = index;
    w.phase = 'work';
    w.phaseTotalSec = rank.workSec;
    w.remainingSec = rank.workSec;
    w.isPaused = false;
    renderActiveWorkoutUI();
    startTickInterval();
  }

  function beginRestPhase() {
    const w = state.workout;
    const rank = getCurrentRank();
    w.phase = 'rest';
    w.phaseTotalSec = rank.restSec;
    w.remainingSec = rank.restSec;
    sound.rest();
    renderActiveWorkoutUI();
  }

  function startTickInterval() {
    clearInterval(state.workout.timerId);
    state.workout.timerId = setInterval(() => {
      const w = state.workout;
      if (w.isPaused) return;
      w.elapsedSec += 1;
      w.remainingSec -= 1;
      if (w.remainingSec > 0 && w.remainingSec <= 3) sound.tick();
      if (w.remainingSec <= 0) handlePhaseComplete(false);
      else renderActiveWorkoutUI();
    }, 1000);
  }

  function handlePhaseComplete(isManualSkip) {
    const w = state.workout;
    const rank = getCurrentRank();
    if (w.phase === 'work') {
      w.completedExercises = Math.max(w.completedExercises, w.index + 1);
      if (w.index >= w.exercises.length - 1) { openSummaryFeedback(false); return; }
      if (isManualSkip) {
        w.index += 1; w.phase = 'work'; w.phaseTotalSec = rank.workSec; w.remainingSec = rank.workSec;
        sound.go(); renderActiveWorkoutUI();
      } else {
        beginRestPhase();
      }
    } else if (w.phase === 'rest') {
      w.index += 1;
      if (w.index >= w.exercises.length) { openSummaryFeedback(false); return; }
      w.phase = 'work'; w.phaseTotalSec = rank.workSec; w.remainingSec = rank.workSec;
      sound.go(); renderActiveWorkoutUI();
    }
  }

  function togglePauseWorkout() {
    if (state.workout.phase === 'countdown') return;
    state.workout.isPaused = !state.workout.isPaused;
    renderActiveWorkoutUI();
  }

  function renderActiveWorkoutUI() {
    const w = state.workout;
    const rank = getCurrentRank();
    const total = w.exercises.length;
    const currentEx = w.exercises[w.index];
    const nextEx = w.exercises[w.index + 1];

    el.workoutGroupName.textContent = w.group.shortName;
    el.workoutStepBadge.textContent = `Bài ${Math.min(w.index + 1, total)} / ${total}`;

    const overallPct = Math.min(
      100,
      Math.round(((w.index + (w.phase === 'rest' ? 1 : 1 - w.remainingSec / Math.max(1, w.phaseTotalSec))) / total) * 100)
    );
    el.overallProgressFill.style.width = `${overallPct}%`;

    const phaseMode = w.phase === 'rest' ? 'rest' : 'work';
    el.workoutStage.dataset.phase = phaseMode;
    el.workoutStage.dataset.paused = String(w.isPaused);
    el.workoutPhaseBanner.textContent = w.isPaused ? 'TẠM DỪNG' : phaseMode === 'rest' ? 'NGHỈ' : 'ĐANG TẬP';

    el.workoutTimerDigits.textContent = formatMMSS(w.remainingSec);
    el.phaseBarFill.style.width = `${Math.max(0, Math.min(100, (w.remainingSec / Math.max(1, w.phaseTotalSec)) * 100))}%`;

    const displayEx = phaseMode === 'rest' && nextEx ? nextEx : currentEx;
    if (displayEx) {
      if (w.renderedSvgId !== displayEx.id) {
        el.workoutSvgStage.classList.remove('is-fallback');
        el.workoutSvgStage.innerHTML = renderExerciseMedia(displayEx.id, displayEx.name);
        attachGifFallbacks(el.workoutSvgStage);
        w.renderedSvgId = displayEx.id;
      }
      el.workoutExName.textContent = phaseMode === 'rest' ? `Chuẩn bị: ${displayEx.name}` : displayEx.name;
      el.workoutExDosage.textContent = `${rank.workSec} giây`;
      el.workoutExTip.textContent = displayEx.tip;
    }

    el.upNextName.textContent = nextEx ? `${nextEx.name} • ${rank.workSec}s` : 'Bài cuối cùng — Cố lên!';
    el.wkPauseIcon.classList.toggle('hidden', w.isPaused);
    el.wkPlayIcon.classList.toggle('hidden', !w.isPaused);
    el.wkPauseLabel.textContent = w.isPaused ? 'Tiếp tục' : 'Tạm dừng';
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

    state.store.history.unshift({
      groupName: p.group.name,
      rankName: state.store.assessment.evaluated ? newRank.name : 'Chưa đánh giá',
      completed: p.completedEx,
      total: p.totalEx,
      durationSec: p.durationSec,
      completionPct: p.completionPct,
      rpe: p.rpe,
      note,
      xpEarned,
      date: dateStr
    });
    if (state.store.history.length > 25) state.store.history = state.store.history.slice(0, 25);

    saveStore();
    renderAllHomeViews();
    switchHomeTab('tabProgress');
    switchView(el.viewHome);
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

  /* ---------------- Event Bindings ---------------- */
  function bindEvents() {
    // Basic Onboarding events
    el.inputHeight.addEventListener('input', updateBmiPreview);
    el.inputWeight.addEventListener('input', updateBmiPreview);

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

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-group]');
      if (!trigger) return;
      openGroupDetail(trigger.dataset.openGroup);
    });

    // Detail & Workout controls
    el.detailBackBtn.addEventListener('click', () => switchView(el.viewHome));
    el.startWorkoutBtn.addEventListener('click', launchActiveWorkout);
    el.workoutPauseBtn.addEventListener('click', togglePauseWorkout);
    el.workoutNextBtn.addEventListener('click', () => {
      if (state.workout.phase !== 'countdown') handlePhaseComplete(true);
    });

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
