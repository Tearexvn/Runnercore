/* =========================================================
   Runner Core — Muscle Groups, Exercises & Offline Stick-Figure SVGs
   Minimalist Athletic Stick Figures (White + Orange on Dark)
   ========================================================= */

(function () {
  // Helper to wrap minimalist athletic stick-figure SVGs consistently
  function fig(cls, inner) {
    return `<svg class="ex-svg ${cls}" viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="14" y1="96" x2="146" y2="96" stroke="rgba(255,255,255,0.16)" stroke-width="2" stroke-linecap="round"/>
      ${inner}
    </svg>`;
  }

  const SVGS = {
    /* ---------- TAY & THÂN TRÊN ---------- */
    pushup: fig('anim-pushup', `
      <g class="part-body" style="transform-origin: 30px 92px;">
        <circle cx="122" cy="48" r="7" fill="#f8fafc"/>
        <path d="M115 52 L72 68 L30 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M108 55 L112 75 L108 94" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M102 57 L105 76 L102 94" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
      </g>
    `),
    superman: fig('anim-superman', `
      <path d="M62 84 Q80 86 98 84" stroke="#fc4c02" stroke-width="5.5" stroke-linecap="round"/>
      <g class="part-upper" style="transform-origin: 96px 84px;">
        <circle cx="118" cy="72" r="6.5" fill="#f8fafc"/>
        <path d="M96 84 L114 76 L140 66" stroke="#f8fafc" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="part-legs" style="transform-origin: 64px 84px;">
        <path d="M64 84 L24 76" stroke="#f8fafc" stroke-width="4.8" stroke-linecap="round"/>
      </g>
    `),
    'shoulder-tap': fig('anim-shoulder-tap', `
      <circle cx="118" cy="40" r="7" fill="#f8fafc"/>
      <path d="M112 45 L70 62 L28 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M108 48 L110 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <g class="part-tap-arm" style="transform-origin: 103px 50px;">
        <path d="M103 50 L96 72 L100 94" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),
    'tricep-dip': fig('anim-tricep-dip', `
      <path d="M50 94 L50 76" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      <g class="part-dip-body" style="transform-origin: 124px 94px;">
        <circle cx="62" cy="42" r="7" fill="#f8fafc"/>
        <path d="M64 49 L74 70 L106 70 L124 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M64 52 L50 76" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      </g>
    `),
    'arm-drive': fig('anim-arm-drive', `
      <circle cx="80" cy="24" r="7" fill="#f8fafc"/>
      <path d="M80 31 L78 62 L70 94 M78 62 L88 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-arm-back" style="transform-origin: 79px 38px;">
        <path d="M79 38 L64 50 L56 42" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
      </g>
      <g class="part-arm-front" style="transform-origin: 79px 38px;">
        <path d="M79 38 L94 48 L104 38" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),

    /* ---------- CORE ---------- */
    plank: fig('anim-plank', `
      <circle cx="122" cy="60" r="7" fill="#f8fafc"/>
      <path d="M115 63 L72 68 L28 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M108 64 L106 88 L124 92" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-core-pulse" style="transform-origin: 82px 66px;">
        <line x1="68" y1="68" x2="96" y2="65" stroke="#fc4c02" stroke-width="6.5" stroke-linecap="round"/>
      </g>
    `),
    'dead-bug': fig('anim-dead-bug', `
      <circle cx="42" cy="82" r="6.5" fill="#f8fafc"/>
      <path d="M48 86 L92 86" stroke="#fc4c02" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M58 84 L58 52" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" opacity="0.7"/>
      <path d="M92 86 L92 58 L112 58" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
      <g class="part-bug-arm" style="transform-origin: 58px 84px;">
        <path d="M58 84 L58 50" stroke="#fc4c02" stroke-width="4.5" stroke-linecap="round"/>
      </g>
      <g class="part-bug-leg" style="transform-origin: 92px 86px;">
        <path d="M92 86 L96 58 L118 58" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),
    'side-plank': fig('anim-side-plank', `
      <path d="M102 92 L116 92" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <g class="part-side-body" style="transform-origin: 32px 92px;">
        <circle cx="116" cy="42" r="7" fill="#f8fafc"/>
        <path d="M110 47 L74 64 L32 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M102 52 L102 92" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M98 52 L98 24" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round"/>
      </g>
    `),
    'bird-dog': fig('anim-bird-dog', `
      <circle cx="110" cy="48" r="6.5" fill="#f8fafc"/>
      <path d="M103 52 L66 56" stroke="#f8fafc" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M100 54 L100 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M68 56 L68 88 L56 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-bd-arm" style="transform-origin: 102px 52px;">
        <path d="M102 52 L138 46" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round"/>
      </g>
      <g class="part-bd-leg" style="transform-origin: 66px 56px;">
        <path d="M66 56 L26 52" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round"/>
      </g>
    `),
    'mountain-climbers': fig('anim-climbers', `
      <circle cx="120" cy="42" r="7" fill="#f8fafc"/>
      <path d="M114 47 L74 64 L32 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <path d="M108 50 L110 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <g class="part-climber-leg" style="transform-origin: 74px 64px;">
        <path d="M74 64 L94 74 L82 90" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),

    /* ---------- CHÂN & HÔNG ---------- */
    'glute-bridge': fig('anim-bridge', `
      <circle cx="38" cy="84" r="6.5" fill="#f8fafc"/>
      <path d="M114 94 L112 64" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <g class="part-bridge-hip" style="transform-origin: 45px 88px;">
        <path d="M45 88 L88 62 L112 64" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M68 74 L94 62" stroke="#fc4c02" stroke-width="6.2" stroke-linecap="round"/>
      </g>
    `),
    'calf-raise': fig('anim-calf-raise', `
      <line x1="118" y1="22" x2="118" y2="96" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round"/>
      <g class="part-calf-body" style="transform-origin: 82px 94px;">
        <circle cx="76" cy="24" r="7" fill="#f8fafc"/>
        <path d="M76 31 L76 62 L76 86 L82 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M76 62 L64 76 L68 84" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
        <path d="M76 40 L116 44" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
        <path d="M76 74 L76 88" stroke="#fc4c02" stroke-width="6" stroke-linecap="round"/>
      </g>
    `),
    'reverse-lunge': fig('anim-lunge', `
      <g class="part-lunge-body" style="transform-origin: 82px 94px;">
        <circle cx="82" cy="22" r="7" fill="#f8fafc"/>
        <path d="M82 29 L82 58" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M82 58 L108 64 L108 94" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M82 58 L62 82 L44 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M82 38 L94 50" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </g>
    `),
    'single-leg-rdl': fig('anim-rdl', `
      <path d="M74 52 L76 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <g class="part-rdl-hinge" style="transform-origin: 74px 52px;">
        <circle cx="114" cy="48" r="6.5" fill="#f8fafc"/>
        <path d="M107 50 L74 52 L32 48" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
        <path d="M98 52 L98 76" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </g>
    `),
    clamshells: fig('anim-clamshell', `
      <circle cx="40" cy="78" r="6.5" fill="#f8fafc"/>
      <path d="M46 82 L84 82 L110 92 L92 94" stroke="#f8fafc" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-clam-knee" style="transform-origin: 84px 82px;">
        <path d="M84 82 L106 64 L112 88" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),

    /* ---------- GIÃN CƠ SAU CHẠY ---------- */
    'hip-flexor-stretch': fig('anim-hip-stretch', `
      <path d="M58 92 L38 92" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      <g class="part-hip-glide" style="transform-origin: 80px 92px;">
        <circle cx="80" cy="26" r="7" fill="#f8fafc"/>
        <path d="M80 33 L80 62" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M80 62 L108 64 L108 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M80 62 L58 92" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
        <path d="M80 42 L92 56" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </g>
    `),
    'pigeon-stretch': fig('anim-pigeon', `
      <circle cx="38" cy="84" r="6.5" fill="#f8fafc"/>
      <path d="M45 88 L88 88" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <g class="part-pigeon-legs" style="transform-origin: 88px 88px;">
        <path d="M88 88 L108 66 L124 72" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M88 88 L102 58 L90 76" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M62 86 L92 70" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </g>
    `),
    'hamstring-stretch': fig('anim-hamstring', `
      <path d="M66 56 L58 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <path d="M66 56 L104 92" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      <g class="part-ham-torso" style="transform-origin: 66px 56px;">
        <circle cx="96" cy="40" r="6.5" fill="#f8fafc"/>
        <path d="M90 45 L66 56" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M84 49 L98 76" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      </g>
    `),
    'calf-stretch': fig('anim-calf-stretch', `
      <line x1="126" y1="20" x2="126" y2="96" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round"/>
      <g class="part-calf-lean" style="transform-origin: 46px 94px;">
        <circle cx="96" cy="30" r="6.5" fill="#f8fafc"/>
        <path d="M92 36 L78 62" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M88 42 L124 44" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M78 62 L98 74 L98 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M78 62 L46 94" stroke="#fc4c02" stroke-width="5.2" stroke-linecap="round"/>
      </g>
    `),
    'worlds-greatest-stretch': fig('anim-wgs', `
      <circle cx="94" cy="46" r="6.5" fill="#f8fafc"/>
      <path d="M90 52 L72 64 L32 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <path d="M72 64 L106 68 L108 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M88 54 L94 94" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      <g class="part-wgs-arm" style="transform-origin: 88px 54px;">
        <path d="M88 54 L96 20" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round"/>
        <circle cx="96" cy="18" r="3" fill="#fc4c02"/>
      </g>
    `)
  };

  window.RUNNER_CORE_DATA = {
    svgs: SVGS,

    ranks: [
      {
        id: 'newbie',
        name: 'Newbie',
        shortName: 'Newbie',
        badge: '🌱',
        color: '#94a3b8',
        bgSoft: 'rgba(148, 163, 184, 0.16)',
        minXp: 0,
        nextXp: 300,
        minScore: 0,
        nextScore: 28,
        workSec: 30,
        restSec: 20,
        difficultyMult: 1.0,
        weeklyGoal: 2,
        tagline: 'Xây dựng nền tảng cơ lõi và làm quen kỹ thuật chuẩn.'
      },
      {
        id: 'intermediate',
        name: 'Phong trào',
        shortName: 'P.Trào',
        badge: '⚡',
        color: '#38bdf8',
        bgSoft: 'rgba(56, 189, 248, 0.16)',
        minXp: 300,
        nextXp: 750,
        minScore: 28,
        nextScore: 48,
        workSec: 40,
        restSec: 15,
        difficultyMult: 1.2,
        weeklyGoal: 3,
        tagline: 'Ổn định tư thế chạy và nâng cao sức bền cơ bắp.'
      },
      {
        id: 'strong',
        name: 'Phong trào mạnh',
        shortName: 'P.T Mạnh',
        badge: '🔥',
        color: '#b8ff3b',
        bgSoft: 'rgba(184, 255, 59, 0.15)',
        minXp: 750,
        nextXp: 1400,
        minScore: 48,
        nextScore: 68,
        workSec: 45,
        restSec: 15,
        difficultyMult: 1.4,
        weeklyGoal: 3,
        tagline: 'Tăng lực đẩy sải chân và duy trì form ở cự ly dài.'
      },
      {
        id: 'semipro',
        name: 'Bán chuyên',
        shortName: 'B.Chuyên',
        badge: '🏆',
        color: '#fc4c02',
        bgSoft: 'rgba(252, 76, 2, 0.18)',
        minXp: 1400,
        nextXp: 2300,
        minScore: 68,
        nextScore: 85,
        workSec: 55,
        restSec: 15,
        difficultyMult: 1.65,
        weeklyGoal: 4,
        tagline: 'Tập cường độ cao, tối ưu hiệu suất và phòng chấn thương.'
      },
      {
        id: 'pro',
        name: 'Chuyên nghiệp',
        shortName: 'C.Nghiệp',
        badge: '👑',
        color: '#facc15',
        bgSoft: 'rgba(250, 204, 21, 0.18)',
        minXp: 2300,
        nextXp: null,
        minScore: 85,
        nextScore: null,
        workSec: 60,
        restSec: 12,
        difficultyMult: 1.9,
        weeklyGoal: 4,
        tagline: 'Kiểm soát cơ thể toàn diện ở cường độ bổ trợ tối đa.'
      }
    ],

    goals: {
      endurance: { id: 'endurance', label: 'Tăng sức bền', desc: 'Chạy lâu không mỏi lưng & giữ nhịp ổn định' },
      pb: { id: 'pb', label: 'Cải thiện PB', desc: 'Tối ưu lực đẩy, đánh tay & tốc độ cho các giải chạy' },
      injury: { id: 'injury', label: 'Phòng chấn thương', desc: 'Bảo vệ khớp gối, hông, lưng dưới & gân Achilles' }
    },

    genderLabels: {
      male: 'Nam',
      female: 'Nữ',
      skip: 'Không chọn'
    },

    tenureLabels: {
      new: 'Mới tập (<3 tháng)',
      '3to6m': '3 – 6 tháng',
      '6to18m': '6 – 18 tháng',
      over18m: 'Trên 18 tháng'
    },

    runsPerWeekLabels: {
      '1to2': '1 – 2 buổi/tuần',
      '3': '3 buổi/tuần',
      '4to5': '4 – 5 buổi/tuần',
      over5: 'Trên 5 buổi/tuần'
    },

    weeklyKmLabels: {
      under10: 'Dưới 10 km/tuần',
      '10to20': '10 – 20 km/tuần',
      '20to35': '20 – 35 km/tuần',
      '35to55': '35 – 55 km/tuần',
      over55: 'Trên 55 km/tuần'
    },

    longestRunOptions: {
      under5: { label: 'Dưới 5 km', bonus: 0 },
      '5to10': { label: '5 – 10 km', bonus: 1 },
      '10to21': { label: '10 – 21 km', bonus: 2 },
      '21to30': { label: '21 – 30 km', bonus: 3 },
      '30to42': { label: '30 – 42 km', bonus: 4 },
      over42: { label: 'Trên 42 km', bonus: 5 }
    },

    gymFreqLabels: {
      never: 'Chưa bao giờ',
      sometimes: 'Thỉnh thoảng',
      '1to2': '1 – 2 buổi/tuần',
      over2: 'Trên 2 buổi/tuần'
    },

    strengthSelfLabels: {
      weak: 'Dễ mỏi',
      normal: 'Bình thường',
      strong: 'Khỏe'
    },

    injuryOptions: [
      { id: 'knee', label: 'Gối', focusGroup: 'legs', advice: 'Ưu tiên Cầu mông, Mở vỏ sò & Bước lùi giảm tải khớp gối' },
      { id: 'ankle', label: 'Cổ chân / Achilles', focusGroup: 'legs', advice: 'Ưu tiên Nhón bắp chân một chân & Giãn gân Achilles' },
      { id: 'hip', label: 'Hông / ITB', focusGroup: 'legs', advice: 'Ưu tiên Mở vỏ sò, Cầu mông & Giãn cơ gập hông' },
      { id: 'calf', label: 'Bắp chân', focusGroup: 'stretch', advice: 'Ưu tiên Nhón bắp chân kiểm soát & Giãn bắp chân tường' },
      { id: 'lower_back', label: 'Lưng dưới', focusGroup: 'core', advice: 'Ưu tiên Dead Bug, Bird-Dog & Plank chuẩn bảo vệ cột sống' },
      { id: 'none', label: 'Không có', focusGroup: null, advice: '' }
    ],

    // PB Benchmarks in total minutes (male/neutral). Female uses *1.10 multiplier.
    // Order: [newbieMax, interMax, strongMax, semiProMax] -> lower than semiProMax = Pro
    pbBenchmarks: {
      '5k': { label: '5K', cutoffs: [32, 27, 23, 19] },
      '10k': { label: '10K', cutoffs: [65, 55, 47, 40] },
      '21k': { label: '21K (HM)', cutoffs: [150, 125, 105, 90] },
      '42k': { label: '42K (FM)', cutoffs: [300, 255, 220, 190] }
    },

    rpeLabels: {
      1: 'Rất nhẹ',
      2: 'Nhẹ',
      3: 'Thoải mái',
      4: 'Hơi nhẹ',
      5: 'Vừa sức',
      6: 'Khá thử thách',
      7: 'Nặng',
      8: 'Rất nặng',
      9: 'Gần kiệt sức',
      10: 'Hết sức!'
    },

    groups: [
      {
        id: 'upper',
        name: 'Tay & Thân trên',
        shortName: 'Tay & Thân trên',
        tag: 'UPPER BODY & POSTURE',
        accent: '#38bdf8',
        iconKey: 'pushup',
        desc: 'Giữ vai mở, đánh tay nhịp nhàng và tránh gù lưng ở những km cuối.'
      },
      {
        id: 'core',
        name: 'Core (Cơ bụng & Lưng dưới)',
        shortName: 'Core',
        tag: 'CORE STABILITY',
        accent: '#fc4c02',
        iconKey: 'plank',
        desc: 'Tăng sức mạnh cơ lõi giúp giữ thân người vững vàng, chống xoay lắc hông.'
      },
      {
        id: 'legs',
        name: 'Chân & Hông',
        shortName: 'Chân & Hông',
        tag: 'LEGS & GLUTES',
        accent: '#b8ff3b',
        iconKey: 'reverse-lunge',
        desc: 'Kích hoạt cơ mông, tăng lực đẩy sải chân và bảo vệ khớp gối – cổ chân.'
      },
      {
        id: 'stretch',
        name: 'Giãn cơ sau chạy',
        shortName: 'Giãn cơ',
        tag: 'POST-RUN RECOVERY',
        accent: '#c084fc',
        iconKey: 'worlds-greatest-stretch',
        desc: 'Thả lỏng cơ gập hông, gân kheo và bắp chân giúp phục hồi nhanh sau buổi chạy.'
      }
    ],

    exercises: [
      /* ---------- 1. TAY & THÂN TRÊN (5) ---------- */
      {
        id: 'pushup',
        group: 'upper',
        name: 'Hít đất chuẩn',
        dosage: { beginner: '30s (8–10 rep)', intermediate: '45s (12–15 rep)', advanced: '60s (18–20 rep)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Khép khuỷu tay 45° so với thân, siết bụng thẳng lưng (có thể chống gối nếu mới tập).'
      },
      {
        id: 'superman',
        group: 'upper',
        name: 'Siêu nhân nâng lưng',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Nâng nhẹ tay và chân khỏi thảm, nhìn xuống sàn để giữ cổ thẳng tự nhiên.'
      },
      {
        id: 'shoulder-tap',
        group: 'upper',
        name: 'Plank chạm vai',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Mở rộng hai chân bằng vai và giữ hông đứng yên tối đa khi luân phiên chạm vai.'
      },
      {
        id: 'tricep-dip',
        group: 'upper',
        name: 'Chống đẩy tay sau trên sàn',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Gập khuỷu tay hướng thẳng ra sau, không rụt vai lên gần tai.'
      },
      {
        id: 'arm-drive',
        group: 'upper',
        name: 'Đánh tay chạy bộ nhanh',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Giữ góc khuỷu tay 90°, đánh thẳng trước – sau từ khớp vai, không vung chéo ngực.'
      },

      /* ---------- 2. CORE — CƠ BỤNG & LƯNG DƯỚI (5) ---------- */
      {
        id: 'plank',
        group: 'core',
        name: 'Plank chuẩn',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Siết chặt bụng và mông thành đường thẳng, tuyệt đối không để võng lưng dưới.'
      },
      {
        id: 'dead-bug',
        group: 'core',
        name: 'Dead Bug (Bọ chết)',
        dosage: { beginner: '30s (10/bên)', intermediate: '45s (14/bên)', advanced: '60s (18/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Ép sát thắt lưng xuống thảm suốt bài tập, duỗi tay – chân đối diện chậm rãi.'
      },
      {
        id: 'side-plank',
        group: 'core',
        name: 'Plank nghiêng (đổi bên)',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Đẩy hông cao thẳng hàng vai – mắt cá, đổi bên ở nửa thời gian.'
      },
      {
        id: 'bird-dog',
        group: 'core',
        name: 'Bird-Dog (Chó săn chim)',
        dosage: { beginner: '30s (8/bên)', intermediate: '45s (12/bên)', advanced: '60s (15/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Duỗi tay trước – chân sau giữ 2 giây, giữ hai bên hông song song mặt sàn.'
      },
      {
        id: 'mountain-climbers',
        group: 'core',
        name: 'Leo núi kiểm soát',
        dosage: { beginner: '30 giây', intermediate: '45 giây', advanced: '60 giây' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Kéo gối hướng về ngực có kiểm soát, không nhún mông lên xuống theo nhịp.'
      },

      /* ---------- 3. CHÂN & HÔNG (5) ---------- */
      {
        id: 'glute-bridge',
        group: 'legs',
        name: 'Cầu mông (Glute Bridge)',
        dosage: { beginner: '30s (12 rep)', intermediate: '45s (18 rep)', advanced: '60s (24 rep)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Đạp gót nâng hông, siết chặt cơ mông ở đỉnh và không ưỡn lưng dưới.'
      },
      {
        id: 'calf-raise',
        group: 'legs',
        name: 'Nhón bắp chân một chân',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Nhón cao hết biên độ rồi hạ gót chậm 2 giây, không để lật cổ chân ra ngoài.'
      },
      {
        id: 'reverse-lunge',
        group: 'legs',
        name: 'Bước lùi khuỵu gối',
        dosage: { beginner: '30s (8/bên)', intermediate: '45s (12/bên)', advanced: '60s (16/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Gối chân trước thẳng hàng mũi chân, giữ thân trên thẳng đứng khi hạ gối.'
      },
      {
        id: 'single-leg-rdl',
        group: 'legs',
        name: 'Gập hông một chân',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Gối trụ hơi chùng, giữ lưng thẳng dài và úp mũi chân sau hướng xuống sàn.'
      },
      {
        id: 'clamshells',
        group: 'legs',
        name: 'Mở vỏ sò kích hoạt hông',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Khép hai bàn chân chạm nhau, mở gối trên lên cao mà không ngửa hông ra sau.'
      },

      /* ---------- 4. GIÃN CƠ SAU CHẠY (5) ---------- */
      {
        id: 'hip-flexor-stretch',
        group: 'stretch',
        name: 'Giãn cơ gập hông',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Siết nhẹ mông bên gối quỳ và đẩy hông nhẹ về trước, không ưỡn lưng.'
      },
      {
        id: 'pigeon-stretch',
        group: 'stretch',
        name: 'Giãn mông tư thế số 4',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Nằm ngửa gác mắt cá lên gối đối diện, kéo nhẹ đùi về ngực và thả lỏng vai.'
      },
      {
        id: 'hamstring-stretch',
        group: 'stretch',
        name: 'Giãn cơ đùi sau',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Dựng mũi chân trước và gập người từ khớp hông, giữ lưng thẳng không gù.'
      },
      {
        id: 'calf-stretch',
        group: 'stretch',
        name: 'Giãn bắp chân & Achilles',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Ép sát gót chân sau xuống sàn, mũi chân hướng thẳng về phía tường.'
      },
      {
        id: 'worlds-greatest-stretch',
        group: 'stretch',
        name: 'Giãn toàn thân xoay ngực',
        dosage: { beginner: '30s (15s/bên)', intermediate: '45s (22s/bên)', advanced: '60s (30s/bên)' },
        durationSec: { beginner: 30, intermediate: 45, advanced: 60 },
        tip: 'Bước lunge sâu, xoay ngực mở tay hướng trần nhà và thở ra chậm rãi.'
      }
    ],

    // Dynamic Weekly Plan Generator based on Rank, Goal, Strength Days/Week & Injuries
    generateWeeklyPlan: function (rankId, goalId, strengthDays = 3, injuries = []) {
      const rank = this.ranks.find((r) => r.id === rankId) || this.ranks[0];
      const sec = rank.workSec;
      const g = goalId || 'endurance';
      const activeInjuries = (injuries || []).filter((id) => id !== 'none');
      const hasLowerBodyInjury = activeInjuries.some((id) => ['knee', 'ankle', 'hip', 'calf'].includes(id));
      const hasBackInjury = activeInjuries.includes('lower_back');

      const daysCount = Number(strengthDays) || rank.weeklyGoal || 3;
      const coreNote = hasBackInjury
        ? `${sec}s/bài • Ưu tiên bảo vệ lưng dưới (Dead Bug, Bird-Dog).`
        : `${sec}s/bài • Siết cơ lõi, giữ thẳng thân người khi chạy.`;
      const legsNote = hasLowerBodyInjury
        ? `${sec}s/bài • Ưu tiên ổn định gối, hông & cổ chân phòng chấn thương.`
        : `${sec}s/bài • Tăng lực đẩy sải chân và độ vững khớp gối.`;
      const upperNote =
        g === 'pb'
          ? `${sec}s/bài • Tối ưu nhịp đánh tay & mở vai khi tăng tốc.`
          : `${sec}s/bài • Giữ vai thả lỏng, chống gù lưng đường dài.`;
      const stretchNote = `${sec}s/bài • Giải phóng hông, gân kheo, bắp chân & Achilles.`;

      if (daysCount <= 2) {
        return [
          { day: 'Thứ 2', type: 'strength', title: hasLowerBodyInjury ? 'Chân & Hông (Phòng chấn thương)' : 'Core (Cơ bụng & Lưng dưới)', desc: hasLowerBodyInjury ? legsNote : coreNote, groupId: hasLowerBodyInjury ? 'legs' : 'core' },
          { day: 'Thứ 3', type: 'run', title: 'Chạy nhẹ 25–30p', desc: 'Nhịp dễ thở + giãn cơ ngắn sau chạy.', groupId: 'stretch' },
          { day: 'Thứ 4', type: 'rest', title: 'Nghỉ ngơi / Đi bộ nhẹ', desc: 'Phục hồi chủ động 15–20 phút.' },
          { day: 'Thứ 5', type: 'strength', title: hasLowerBodyInjury ? 'Core (Cơ bụng & Lưng dưới)' : 'Chân & Hông', desc: hasLowerBodyInjury ? coreNote : legsNote, groupId: hasLowerBodyInjury ? 'core' : 'legs' },
          { day: 'Thứ 6', type: 'run', title: 'Chạy đều 30–35p', desc: 'Duy trì nhịp bước ổn định.' },
          { day: 'Thứ 7', type: 'run', title: 'Chạy cuối tuần + Giãn cơ', desc: 'Chạy dài vừa sức + chuỗi giãn cơ phục hồi.', groupId: 'stretch' },
          { day: 'CN', type: 'rest', title: 'Phục hồi hoàn toàn', desc: 'Ngủ đủ giấc và bù nước.' }
        ];
      }

      if (daysCount === 3) {
        return [
          { day: 'Thứ 2', type: 'strength', title: 'Core (Cơ bụng & Lưng dưới)', desc: coreNote, groupId: 'core' },
          { day: 'Thứ 3', type: 'run', title: g === 'pb' ? 'Chạy biến tốc / Tempo' : 'Chạy đều 35–45p', desc: 'Giữ form vững + giãn cơ 5 phút.', groupId: 'stretch' },
          { day: 'Thứ 4', type: 'strength', title: hasLowerBodyInjury ? 'Chân & Hông (Ưu tiên)' : 'Chân & Hông', desc: legsNote, groupId: 'legs' },
          { day: 'Thứ 5', type: 'run', title: 'Chạy nhẹ Zone 2', desc: '35–40 phút phục hồi chủ động.' },
          { day: 'Thứ 6', type: 'strength', title: hasLowerBodyInjury ? 'Giãn cơ & Phục hồi sâu' : 'Tay & Thân trên', desc: hasLowerBodyInjury ? stretchNote : upperNote, groupId: hasLowerBodyInjury ? 'stretch' : 'upper' },
          { day: 'Thứ 7', type: 'run', title: 'Long Run cuối tuần', desc: '50–80 phút + chuỗi giãn cơ sau chạy.', groupId: 'stretch' },
          { day: 'CN', type: 'rest', title: 'Nghỉ / Giãn cơ nhẹ', desc: 'Thả lỏng cơ bắp cho tuần mới.', groupId: 'stretch' }
        ];
      }

      // 4 strength/recovery sessions per week
      return [
        { day: 'Thứ 2', type: 'strength', title: 'Core (Cơ bụng & Lưng dưới)', desc: coreNote, groupId: 'core' },
        { day: 'Thứ 3', type: 'run', title: g === 'pb' ? 'Interval / Track' : 'Chạy Tempo 40–50p', desc: 'Kết thúc bằng chuỗi giãn cơ.', groupId: 'stretch' },
        { day: 'Thứ 4', type: 'strength', title: 'Chân & Hông', desc: legsNote, groupId: 'legs' },
        { day: 'Thứ 5', type: 'run', title: 'Chạy nhẹ Zone 2', desc: 'Phục hồi chủ động, giữ nhịp chân đều.' },
        { day: 'Thứ 6', type: 'strength', title: 'Tay & Thân trên', desc: upperNote, groupId: 'upper' },
        { day: 'Thứ 7', type: 'run', title: 'Long Run cuối tuần', desc: 'Chạy đường dài + phục hồi cơ chuyên sâu.', groupId: 'stretch' },
        { day: 'CN', type: 'strength', title: 'Giãn cơ & Phục hồi chủ động', desc: stretchNote, groupId: 'stretch' }
      ];
    }
  };
})();
