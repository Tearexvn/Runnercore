/* =========================================================
   Runner Core — V14: 100% Pure Bodyweight Calisthenics
   5-Tier Movement Progression • A/B Sessions • GIF + Animated SVG Fallback
   Zero Equipment (Floor & Wall Only)
   ========================================================= */

(function () {
  function fig(cls, inner) {
    return `<svg class="ex-svg ${cls}" viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="14" y1="96" x2="146" y2="96" stroke="rgba(255,255,255,0.16)" stroke-width="2" stroke-linecap="round"/>
      ${inner}
    </svg>`;
  }

  // Minimalist animated stick-figure SVGs (white/orange on dark) for exercises without a dedicated GIF
  const FALLBACK_SVGS = {
    hollow: fig('anim-hollow', `
      <g class="part-hollow" style="transform-origin: 80px 88px;">
        <circle cx="38" cy="70" r="6.5" fill="#f8fafc"/>
        <path d="M44 74 Q80 92 114 82 L138 72" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M48 75 L22 60" stroke="#fc4c02" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M68 85 L98 86" stroke="#fc4c02" stroke-width="6" stroke-linecap="round"/>
      </g>
    `),
    birddog: fig('anim-bird-dog', `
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
    bear: fig('anim-bear', `
      <g class="part-bear-body" style="transform-origin: 84px 70px;">
        <circle cx="116" cy="52" r="6.5" fill="#f8fafc"/>
        <path d="M109 56 L62 56" stroke="#fc4c02" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M104 56 L104 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M62 56 L62 82 L48 92" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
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
    'reverse-plank': fig('anim-rev-plank', `
      <circle cx="42" cy="54" r="6.5" fill="#f8fafc"/>
      <path d="M48 58 L92 70 L132 92" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 60 L50 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <g class="part-rev-leg" style="transform-origin: 92px 70px;">
        <path d="M92 70 L134 54" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round"/>
      </g>
    `),
    vup: fig('anim-vup', `
      <g class="part-vup-torso" style="transform-origin: 80px 88px;">
        <circle cx="44" cy="64" r="6.5" fill="#f8fafc"/>
        <path d="M80 88 L50 70 L32 54" stroke="#f8fafc" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="part-vup-legs" style="transform-origin: 80px 88px;">
        <path d="M80 88 L124 62" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      </g>
    `),
    wallsit: fig('anim-wallsit', `
      <line x1="50" y1="18" x2="50" y2="96" stroke="rgba(255,255,255,0.24)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="58" cy="28" r="7" fill="#f8fafc"/>
      <path d="M58 35 L58 66" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 44 L80 54" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
      <g class="part-wallsit-quad" style="transform-origin: 58px 66px;">
        <path d="M58 66 L94 66" stroke="#fc4c02" stroke-width="6" stroke-linecap="round"/>
      </g>
      <path d="M94 66 L94 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
    `),
    squat: fig('anim-squat', `
      <g class="part-squat-body" style="transform-origin: 82px 94px;">
        <circle cx="76" cy="24" r="7" fill="#f8fafc"/>
        <path d="M76 31 L70 58" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M74 39 L104 42" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
        <path d="M70 58 L96 66 L86 94" stroke="#fc4c02" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),
    pogo: fig('anim-pogo', `
      <g class="part-pogo-body" style="transform-origin: 80px 92px;">
        <circle cx="80" cy="22" r="7" fill="#f8fafc"/>
        <path d="M80 29 L80 58" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
        <path d="M80 38 L66 48 M80 38 L94 48" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>
        <path d="M80 58 L74 88 M80 58 L86 88" stroke="#fc4c02" stroke-width="5" stroke-linecap="round"/>
      </g>
    `),
    'wall-slide': fig('anim-wall-slide', `
      <line x1="62" y1="16" x2="62" y2="96" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="72" cy="26" r="7" fill="#f8fafc"/>
      <path d="M72 33 L72 64 L78 94" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-slide-arm" style="transform-origin: 72px 42px;">
        <path d="M72 42 L68 24 L68 14" stroke="#fc4c02" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `),
    'cat-cow': fig('anim-cat-cow', `
      <circle cx="114" cy="54" r="6.5" fill="#f8fafc"/>
      <path d="M104 58 L104 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M62 60 L62 94 L46 94" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="part-spine" style="transform-origin: 83px 58px;">
        <path d="M62 60 Q83 46 104 58" stroke="#fc4c02" stroke-width="5.5" stroke-linecap="round"/>
      </g>
    `)
  };

  // Auto-detect unilateral (one-side-at-a-time) exercises + explicit override support
  const UNILATERAL_PATTERNS = [
    'side plank', 'single-leg', 'split squat', 'reverse lunge', 'half lunge',
    'plyo lunge', 'pistol squat', 'cossack squat', 'clamshell', 'mở vỏ sò',
    'nâng chân ngang', 'nâng hông 1 chân', 'archer push-up', 'tricep dip sàn nâng 1 chân',
    'tư thế split stance', 'đứng 1 chân', 'runner\'s lunge', 'giãn cơ gập hông',
    'giãn gập hông', 'giãn mông', 'pigeon pose', 'giãn cơ đùi sau', 'giãn đùi sau',
    'giãn gân kheo', 'giãn bắp chân', 'giãn achilles', 'world\'s greatest', 'wgs',
    'mở hông', 'hamstring scoop', 'mở cổ chân', 'ankle mobility', 'mỗi bên', '1 chân', '/ bên'
  ];
  const ALTERNATING_PATTERNS = ['dead bug', 'bird-dog', 'chạm vai', 'leo núi', 'climber', 'spider-man', 'xoay hông', 'bước ngang', 'bước chân', 'skater hops', '90/90'];

  function detectUnilateral(name, target, tempo) {
    const hay = `${name} ${target} ${tempo}`.toLowerCase();
    if (ALTERNATING_PATTERNS.some((p) => hay.includes(p))) return false;
    return UNILATERAL_PATTERNS.some((p) => hay.includes(p));
  }

  function ex(id, name, type, sets, target, restSec, tempo, goal, tip, gifId, svgKey, forceUnilateral) {
    const unilateral = typeof forceUnilateral === 'boolean' ? forceUnilateral : detectUnilateral(name, target, tempo);
    // For timed unilateral stretches that previously stored combined 40/50/60s, convert cleanly to per-side seconds
    let durationSec = type === 'time' ? target : 0;
    if (type === 'time' && unilateral && durationSec >= 40 && String(tempo).includes('/bên')) {
      durationSec = Math.round(durationSec / 2);
    }
    return {
      id,
      name,
      type,
      sets,
      durationSec,
      reps: type === 'reps' ? target : '',
      restSec,
      tempo,
      goal,
      tip,
      gifId: gifId || null,
      svgKey: svgKey || 'squat',
      unilateral
    };
  }

  /* =========================================================
     100% PURE BODYWEIGHT CALISTHENICS PROGRESSION CHAINS
     Zero weights, zero bands, zero benches/chairs/steps!
     [0: Newbie, 1: Phong trào, 2: Phong trào mạnh, 3: Bán chuyên, 4: Chuyên nghiệp]
     ========================================================= */
  const PROGRESSIONS = {
    core: {
      A: {
        title: 'Core A — Chống võng lưng & Ổn định trục',
        focus: 'Giữ vững cột sống thắt lưng và hạn chế sụp dáng khi chạy dài.',
        slots: [
          [
            ex('dead-bug-slow', 'Dead Bug chậm', 'reps', 2, '8 lần / bên', 20, 'Duỗi chậm 3s, thu về 2s', 'Ổn định lưng dưới', 'Ép sát thắt lưng xuống thảm suốt động tác.', 'dead-bug', 'hollow'),
            ex('dead-bug-std', 'Dead Bug chuẩn', 'reps', 3, '10 lần / bên', 20, 'Kiểm soát 2s duỗi – 2s thu', 'Phối hợp tay – chân chạy', 'Giữ nhịp thở đều, không nhấc lưng dưới.', 'dead-bug', 'hollow'),
            ex('hollow-tuck', 'Hollow Body Hold (co gối)', 'time', 3, 30, 20, 'Giữ tĩnh, siết sâu cơ bụng', 'Khóa khung chậu trung lập', 'Nâng nhẹ vai khỏi thảm, ép chặt thắt lưng.', null, 'hollow'),
            ex('hollow-full', 'Hollow Body Hold (thẳng chân)', 'time', 3, 40, 20, 'Giữ tĩnh, thở nông đều', 'Chống ưỡn lưng ở tốc độ cao', 'Hạ chân ở góc thấp nhất mà lưng vẫn áp thảm.', null, 'hollow'),
            ex('hollow-rock', 'Hollow Body Rock', 'reps', 3, '16 nhịp', 20, 'Lăn mượt như chiếc thuyền', 'Sức bền cơ lõi đỉnh cao', 'Giữ thân thành một khối cong cứng, không gập hông.', null, 'hollow')
          ],
          [
            ex('plank-knee', 'Plank chống gối', 'time', 2, 25, 20, 'Giữ tĩnh, thở đều', 'Làm quen siết cơ lõi', 'Vai thẳng trên khuỷu tay, không võng bụng.', 'plank', 'hollow'),
            ex('plank-std', 'Forearm Plank chuẩn', 'time', 3, 35, 20, 'Siết bụng & mông liên tục', 'Giữ thẳng thân người khi chạy', 'Thân thành một đường thẳng từ đầu đến gót.', 'plank', 'hollow'),
            ex('plank-tap', 'Plank chạm vai', 'reps', 3, '10 lần / bên', 20, 'Chạm chậm 2s, giữ hông yên', 'Chống lắc vai và hông', 'Mở chân rộng bằng vai để khóa khung chậu.', 'shoulder-tap', 'bear'),
            ex('plank-leg-lift', 'Plank nâng từng chân', 'reps', 3, '10 lần / bên', 20, 'Nâng giữ 2s, hạ chậm', 'Ổn định lõi khi tiếp đất 1 chân', 'Chỉ nâng chân cao 10–15cm, tránh võng lưng.', 'plank', 'hollow'),
            ex('plank-long', 'Long-Lever Plank (vươn xa)', 'time', 3, 45, 20, 'Siết tối đa toàn thân', 'Tăng áp lực cơ lõi sâu', 'Đặt khuỷu tay tiến trước vai 10–15cm, cuộn xương chậu.', 'plank', 'hollow')
          ],
          [
            ex('birddog-slow', 'Bird-Dog chậm', 'reps', 2, '8 lần / bên', 20, 'Duỗi chậm 2s, hạ kiểm soát', 'Cân bằng lưng dưới – mông', 'Giữ hai bên hông song song mặt sàn.', null, 'birddog'),
            ex('birddog-pause', 'Bird-Dog giữ đỉnh 2s', 'reps', 3, '10 lần / bên', 20, 'Giữ đỉnh 2s, thở ra đều', 'Tăng độ vững cột sống', 'Không đá chân quá cao làm võng thắt lưng.', null, 'birddog'),
            ex('bear-hold', 'Bear Crawl Hold (giữ bò gấu)', 'time', 3, 35, 20, 'Giữ gối cách sàn 3cm', 'Kích hoạt cơ lõi toàn diện', 'Lưng phẳng như mặt bàn, đẩy mạnh hai vai.', null, 'bear'),
            ex('bear-crawl', 'Bear Crawl bước chậm', 'reps', 3, '12 bước', 20, 'Bước nhỏ chậm, không lắc hông', 'Phối hợp chéo tay – chân', 'Tay phải tiến cùng chân trái, giữ lưng phẳng.', null, 'bear'),
            ex('rkc-plank', 'RKC Plank siết tối đa', 'time', 3, 30, 25, 'Kéo khuỷu tay hướng mũi chân', 'Sức mạnh lõi cấp độ thi đấu', 'Gồng chặt mông, đùi và bụng hết biên độ.', 'plank', 'hollow')
          ],
          [
            ex('climber-slow', 'Leo núi chậm (Slow Climbers)', 'reps', 2, '8 lần / bên', 20, 'Kéo gối chậm 2s về ngực', 'Kích hoạt cơ gập hông', 'Giữ vai cố định trên cổ tay, không nhún mông.', 'mountain-climbers', 'bear'),
            ex('climber-ctrl', 'Leo núi kiểm soát', 'time', 3, 30, 20, 'Nhịp đều, thở theo nhịp chân', 'Tăng sức bền nâng gối', 'Kéo gối thẳng về ngực, siết bụng liên tục.', 'mountain-climbers', 'bear'),
            ex('climber-cross', 'Leo núi chéo gối', 'reps', 3, '12 lần / bên', 20, 'Xoay gối hướng khuỷu đối diện', 'Tăng sức mạnh cơ liên sườn', 'Giữ vai vững, chỉ xoay phần thân dưới.', 'mountain-climbers', 'bear'),
            ex('climber-tempo', 'Leo núi nhịp chạy 5K', 'time', 3, 40, 20, 'Nhịp nhanh, kiểm soát khung chậu', 'Tăng tần số nâng gối', 'Không để lưng dưới nảy lên xuống.', 'mountain-climbers', 'bear'),
            ex('spider-plank', 'Spider-Man Plank', 'reps', 3, '12 lần / bên', 20, 'Đưa gối ra ngoài chạm khuỷu tay', 'Mở hông + siết liên sườn mạnh', 'Giữ thân thấp song song mặt sàn.', 'mountain-climbers', 'bear')
          ]
        ]
      },
      B: {
        title: 'Core B — Chống xoay & Cơ liên sườn',
        focus: 'Khóa hông chống lắc ngang mỗi khi đáp chân đơn khi chạy.',
        slots: [
          [
            ex('side-plank-knee', 'Side Plank chống gối', 'time', 2, 20, 20, 'Giữ tĩnh mỗi bên', 'Kích hoạt liên sườn & mông nhỡ', 'Đẩy hông thẳng hàng vai – gối, đổi bên sau hiệp.', 'side-plank', 'hollow'),
            ex('side-plank-std', 'Side Plank chuẩn', 'time', 3, 30, 20, 'Giữ tĩnh, không sụp hông', 'Chống đổ hông khi tiếp đất', 'Khuỷu tay ngay dưới vai, ngực mở thẳng về trước.', 'side-plank', 'hollow'),
            ex('side-plank-dip', 'Side Plank nhịp hông (Hip Dip)', 'reps', 3, '10 lần / bên', 20, 'Hạ chậm 2s, đẩy cao dứt khoát', 'Tăng sức mạnh liên sườn', 'Chỉ hạ hông gần chạm sàn rồi đẩy cao lại.', 'side-plank', 'hollow'),
            ex('side-plank-leg', 'Side Plank nâng chân trên', 'reps', 3, '10 lần / bên', 20, 'Nâng giữ 1s, hạ chậm 2s', 'Chống lệch gối & hông đường dài', 'Giữ mũi chân hướng ngang, không ngửa hông.', 'side-plank', 'hollow'),
            ex('star-side-plank', 'Star Side Plank (Giữ nâng chân)', 'time', 3, 30, 25, 'Giữ tĩnh mỗi bên tay – chân mở rộng', 'Sức mạnh liên sườn & hông tối đa', 'Chống tay thẳng hoặc khuỷu tay trên sàn, nâng chân trên giữ thẳng.', 'side-plank', 'hollow')
          ],
          [
            ex('dead-bug-iso', 'Dead Bug giữ đối xứng', 'reps', 2, '8 lần / bên', 20, 'Giữ điểm duỗi 2 giây', 'Kiểm soát chống xoay trục', 'Ép lưng dưới sát thảm, thở ra khi duỗi.', 'dead-bug', 'hollow'),
            ex('plank-tap-b', 'Plank chạm vai chậm', 'reps', 3, '10 lần / bên', 20, 'Nhấc tay chậm, hông đứng yên', 'Chống xoay thân trên', 'Giữ lưng phẳng như đặt ly nước không để đổ.', 'shoulder-tap', 'bear'),
            ex('plank-twist', 'Plank xoay hông (Hip Twist)', 'reps', 3, '12 lần / bên', 20, 'Xoay chạm nhẹ hông sang 2 bên', 'Tăng kiểm soát xoay liên sườn', 'Giữ hai khuỷu tay cố định trên thảm.', 'plank', 'hollow'),
            ex('side-thread', 'Side Plank luồn tay', 'reps', 3, '10 lần / bên', 20, 'Luồn tay chậm dưới bụng, mở ngực', 'Linh hoạt lưng trên + vững hông', 'Giữ hông cao không sụp khi xoay vai.', 'side-plank', 'hollow'),
            ex('high-birddog', 'Bird-Dog tư thế Plank cao', 'reps', 3, '8 lần / bên', 25, 'Nâng tay & chân đối diện giữ 2s', 'Cân bằng toàn thân nâng cao', 'Siết bụng chặt, mở rộng chân trụ để ổn định.', null, 'birddog')
          ],
          [
            ex('superman-lift', 'Siêu nhân nâng ngực nhẹ', 'reps', 2, '10 lần', 20, 'Lên 2s, giữ 1s, hạ 2s', 'Khỏe cơ dựng sống lưng dưới', 'Nhìn xuống thảm giữ cổ thẳng, không ngửa đầu.', null, 'superman'),
            ex('superman-hold', 'Siêu nhân giữ đỉnh 2 giây', 'reps', 3, '12 lần', 20, 'Giữ đỉnh 2s, siết mông', 'Chống mỏi lưng cuối buổi chạy', 'Nâng vừa tầm, tránh ép quá mức thắt lưng.', null, 'superman'),
            ex('swimmers', 'Siêu nhân bơi tay (Swimmers)', 'time', 3, 35, 20, 'Đá chéo tay – chân nhịp chậm', 'Sức bền chuỗi cơ sau', 'Giữ bụng áp nhẹ xuống thảm, thở đều.', null, 'superman'),
            ex('reverse-plank-hold', 'Reverse Plank (Plank ngửa)', 'time', 3, 35, 20, 'Đẩy hông cao, mở ngực', 'Mở vai & khỏe chuỗi cơ sau', 'Đạp gót chân trên sàn, giữ thân thành đường thẳng.', null, 'reverse-plank'),
            ex('reverse-plank-lift', 'Reverse Plank nâng từng chân', 'reps', 3, '10 lần / bên', 20, 'Nâng chân thẳng, giữ hông cao', 'Sức mạnh gân kheo & lưng dưới', 'Không để hông sụp xuống khi nhấc chân.', null, 'reverse-plank')
          ],
          [
            ex('bridge-brace', 'Cầu mông siết bụng', 'reps', 2, '12 lần', 20, 'Lên 2s, siết mông 1s, hạ 2s', 'Kết nối cơ bụng – mông', 'Không ưỡn ngực, giữ xương sườn khép gọn.', 'glute-bridge', 'hollow'),
            ex('climber-b', 'Leo núi kiểm soát', 'time', 3, 30, 20, 'Nhịp vừa, khóa thắt lưng', 'Bền cơ bụng dưới', 'Thở ra đều mỗi nhịp kéo gối.', 'mountain-climbers', 'bear'),
            ex('bear-lateral', 'Bear Crawl bước ngang', 'reps', 3, '10 bước / bên', 20, 'Di chuyển ngang chậm rãi', 'Ổn định vai & hông đa hướng', 'Giữ đầu gối luôn sát mặt sàn.', null, 'bear'),
            ex('v-up-tuck', 'Gập bụng chữ V co gối', 'reps', 3, '12 lần', 20, 'Lên dứt khoát, hạ chậm 3s', 'Tăng lực gập thân & hông', 'Giữ lưng dưới kiểm soát khi hạ xuống.', null, 'vup'),
            ex('v-up-full', 'V-Up thẳng chân kiểm soát', 'reps', 3, '12 lần', 25, 'Chạm mũi chân, hạ chậm 3s', 'Sức mạnh cơ bụng toàn diện', 'Không dùng đà giật cổ, dùng cơ bụng kéo lên.', null, 'vup')
          ]
        ]
      }
    },

    legs: {
      A: {
        title: 'Chân & Hông A — Sức mạnh 2 chân, Mông & Cổ chân',
        focus: '100% trọng lượng cơ thể trên sàn & tường: tăng lực đẩy hông và độ nảy cổ chân.',
        slots: [
          [
            ex('bridge-2leg', 'Glute Bridge 2 chân', 'reps', 2, '12 lần', 20, 'Lên 2s, hạ chậm 2s', 'Kích hoạt cơ mông lớn', 'Đạp lực qua gót chân trên sàn, không ưỡn lưng dưới.', 'glute-bridge', 'hollow'),
            ex('bridge-pause', 'Glute Bridge tạm dừng đỉnh', 'reps', 3, '15 lần', 20, 'Giữ đỉnh 2 giây, hạ chậm 2s', 'Tăng lực đẩy hông khi chạy', 'Siết chặt hai bên mông tại điểm cao nhất.', 'glute-bridge', 'hollow'),
            ex('bridge-1leg', 'Single-Leg Glute Bridge', 'reps', 3, '10 lần / bên', 25, 'Lên dứt khoát, hạ chậm 2s', 'Cân bằng sức mạnh từng chân', 'Giữ hai bên xương chậu ngang bằng nhau.', 'glute-bridge', 'hollow'),
            ex('bridge-1leg-slow', 'Single-Leg Bridge hạ chậm 3s', 'reps', 3, '12 lần / bên', 25, 'Giữ đỉnh 2s, hạ thật chậm 3s', 'Khỏe mông sâu & gân kheo', 'Đặt gót chân trụ vững trên sàn, đẩy hông thẳng.', 'glute-bridge', 'hollow'),
            ex('hamstring-bridge-1l', 'Single-Leg Hamstring Bridge (chân xa)', 'reps', 3, '10 lần / bên', 30, 'Đặt gót xa mông, hạ chậm 3s', 'Tối đa lực đẩy & gân kheo', 'Dựng mũi chân trụ, đạp gót nâng hông trên sàn.', 'glute-bridge', 'hollow')
          ],
          [
            ex('wall-sit', 'Wall Sit (Ngồi dựa tường)', 'time', 2, 30, 25, 'Giữ tĩnh góc gối 90°', 'Tăng sức bền cơ đùi trước', 'Tựa lưng vào tường, không chống tay lên đùi.', null, 'wallsit'),
            ex('squat-tempo', 'Squat 2 chân hạ chậm 3s', 'reps', 3, '12 lần', 25, 'Hạ chậm 3s, đứng lên dứt khoát', 'Xây nền sức mạnh đùi – mông', 'Đầu gối mở hướng theo mũi chân, giữ ngực thẳng.', null, 'squat'),
            ex('split-squat', 'Split Squat tại chỗ', 'reps', 3, '10 lần / bên', 25, 'Hạ thẳng trục 2s, đẩy gót lên', 'Giảm lệch gối khi tiếp đất', 'Hai chân đặt vững trên sàn, gối không đổ vào trong.', 'reverse-lunge', 'squat'),
            ex('cossack-squat', 'Cossack Squat (Squat nghiêng sâu)', 'reps', 3, '8 lần / bên', 30, 'Hạ sâu chậm 3s sang từng bên', 'Sức mạnh đùi + mở khớp hông sâu', 'Chân duỗi dựng mũi chân, giữ gót chân trụ áp sàn.', null, 'squat'),
            ex('pistol-wall', 'Pistol Squat hỗ trợ tựa tường', 'reps', 3, '8 lần / bên', 30, 'Hạ chậm 3s, kiểm soát gối', 'Đỉnh cao sức mạnh đơn chân', 'Vịn nhẹ tay vào tường để giữ thăng bằng khi hạ 1 chân.', null, 'squat')
          ],
          [
            ex('calf-2leg', 'Nhón bắp chân 2 chân', 'reps', 2, '15 lần', 20, 'Lên 1s, hạ chậm 2s', 'Bảo vệ gân Achilles', 'Đứng trên sàn phẳng, dồn lực đều qua ngón cái.', 'calf-raise', 'pogo'),
            ex('calf-1leg', 'Single-Leg Calf Raise', 'reps', 3, '12 lần / bên', 20, 'Lên hết biên độ, hạ 2s', 'Tăng sức mạnh đẩy cổ chân', 'Vịn nhẹ tường giữ thăng bằng, gối thẳng tự nhiên.', 'calf-raise', 'pogo'),
            ex('calf-eccentric', 'Nhón bắp chân 1 chân hạ chậm 3s', 'reps', 3, '12 lần / bên', 25, 'Lên 1s, giữ 1s, hạ thật chậm 3s', 'Phòng viêm gân Achilles', 'Hạ gót kiểm soát tối đa để tăng sức chịu tải gân.', 'calf-raise', 'pogo'),
            ex('pogo-hops', 'Pogo Hops 2 chân (Bật cổ chân)', 'reps', 3, '20 nhịp', 25, 'Tiếp đất thật nhanh & nhẹ', 'Tăng độ nảy đàn hồi cổ chân', 'Giữ gối gần thẳng, bật chủ yếu bằng độ nảy cổ chân.', null, 'pogo'),
            ex('single-pogo', 'Single-Leg Pogo Hops (Bật 1 chân)', 'reps', 3, '12 nhịp / bên', 30, 'Bật liên tục, tiếp đất êm', 'Tối ưu lực phản xạ bước chạy', 'Giữ hông thẳng, không để cổ chân rung lắc.', null, 'pogo')
          ],
          [
            ex('clamshell-std', 'Mở vỏ sò (Clamshells)', 'reps', 2, '12 lần / bên', 20, 'Mở chậm, giữ 1s ở đỉnh', 'Phòng đau gối ngoài (ITB)', 'Nằm nghiêng trên sàn, giữ khung chậu đứng yên.', 'clamshells', 'hollow'),
            ex('side-leg-lift', 'Nâng chân ngang nằm nghiêng', 'reps', 3, '12 lần / bên', 20, 'Lên 2s, hạ chậm 2s', 'Khỏe cơ mông nhỡ ổn định hông', 'Giữ mũi chân hướng thẳng về trước, hơi đưa chân ra sau nhẹ.', 'clamshells', 'hollow'),
            ex('clamshell-pause', 'Mở vỏ sò giữ đỉnh 3 giây', 'reps', 3, '12 lần / bên', 20, 'Mở hết biên độ, giữ tĩnh 3s', 'Kích hoạt sâu cơ mông nhỡ', 'Không ngửa hông ra sau khi mở đầu gối.', 'clamshells', 'hollow'),
            ex('clamshell-elev', 'Side Plank Clamshell', 'reps', 3, '10 lần / bên', 25, 'Nâng hông đồng thời mở gối', 'Kết hợp mông nhỡ & liên sườn', 'Kiểm soát chậm trên sàn, không để vai rụt.', 'clamshells', 'hollow'),
            ex('side-hold-high', 'Nâng chân ngang giữ tĩnh 45°', 'time', 3, 35, 20, 'Giữ tĩnh mỗi bên, mũi chân ngang', 'Sức bền cơ ổn định khung chậu', 'Cảm nhận căng sâu ở mặt ngoài mông trên.', 'clamshells', 'hollow')
          ]
        ]
      },
      B: {
        title: 'Chân & Hông B — Ổn định 1 chân & Sải chạy',
        focus: 'Tăng thăng bằng đơn chân, bảo vệ gân kheo và chống lệch gối trên sàn phẳng.',
        slots: [
          [
            ex('lunge-half', 'Bước lùi nông (Half Lunge)', 'reps', 2, '8 lần / bên', 20, 'Bước lùi chậm, kiểm soát gối', 'Làm quen chuyển động đơn chân', 'Gối chân trước thẳng hàng mũi chân.', 'reverse-lunge', 'squat'),
            ex('lunge-rev', 'Reverse Lunge tiêu chuẩn', 'reps', 3, '10 lần / bên', 25, 'Hạ 2s, đạp gót chân trước lên', 'Tăng sức mạnh đùi – mông ít đau gối', 'Giữ thân trên thẳng, hai gối tạo góc ~90°.', 'reverse-lunge', 'squat'),
            ex('lunge-drive', 'Reverse Lunge nâng gối chạy', 'reps', 3, '10 lần / bên', 25, 'Đạp lên kéo gối cao + đánh tay', 'Mô phỏng trực tiếp pha đẩy chạy', 'Giữ thăng bằng 1 giây ở tư thế nâng gối.', 'reverse-lunge', 'squat'),
            ex('split-tempo-3s', 'Split Squat hạ chậm 3s', 'reps', 3, '10 lần / bên', 30, 'Hạ chậm 3s, dừng đáy 1s, đẩy lên', 'Khỏe toàn diện đùi & mông đơn chân', 'Không để gối trước đổ vào trong.', 'reverse-lunge', 'squat'),
            ex('plyo-lunge', 'Lunge bật đổi chân (Plyo Lunge)', 'reps', 3, '8 lần / bên', 30, 'Bật cao, tiếp đất êm gối chùng', 'Tăng công suất phát lực tốc độ', 'Tiếp đất nhẹ nhàng kiểm soát trục gối.', 'reverse-lunge', 'pogo')
          ],
          [
            ex('hinge-2leg', 'Gập hông 2 chân (Good Morning)', 'reps', 2, '12 lần', 20, 'Đẩy hông ra sau 3s, siết mông lên', 'Học kỹ thuật bản lề hông', 'Giữ lưng phẳng dài, gối hơi chùng nhẹ.', 'single-leg-rdl', 'squat'),
            ex('rdl-support', 'Single-Leg RDL vịn nhẹ tường', 'reps', 3, '8 lần / bên', 25, 'Hạ chậm 3s, đứng lên 1s', 'Khỏe gân kheo & thăng bằng cổ chân', 'Úp mũi chân sau hướng xuống sàn để không lệch hông.', 'single-leg-rdl', 'squat'),
            ex('rdl-std', 'Single-Leg RDL thăng bằng', 'reps', 3, '10 lần / bên', 25, 'Gập thân chữ T, hạ chậm 3s', 'Ổn định chuỗi sau đơn chân', 'Mắt nhìn một điểm cố định, lưng thẳng.', 'single-leg-rdl', 'squat'),
            ex('rdl-drive', 'Single-Leg RDL nâng gối chạy', 'reps', 3, '10 lần / bên', 25, 'Gập chữ T rồi kéo gối cao', 'Kết hợp sức mạnh gân kheo & thăng bằng', 'Đánh tay nhịp chạy khi kéo gối lên.', 'single-leg-rdl', 'squat'),
            ex('rdl-hop', 'Single-Leg RDL + Bật cổ chân', 'reps', 3, '8 lần / bên', 30, 'Gập chậm 3s, kéo gối bật nhẹ', 'Phát lực bùng nổ cho bước chạy', 'Tiếp đất êm trên mũi bàn chân trụ.', 'single-leg-rdl', 'pogo')
          ],
          [
            ex('soleus-wall', 'Nhón bắp chân gối chùng (2 chân)', 'reps', 2, '15 lần', 20, 'Giữ gối hơi chùng, hạ chậm 2s', 'Khỏe cơ dép (Soleus) đường dài', 'Tựa nhẹ lưng vào tường, nhón đều hai gót.', 'calf-raise', 'wallsit'),
            ex('soleus-1leg', 'Single-Leg Calf Raise gối chùng', 'reps', 3, '12 lần / bên', 20, 'Lên 1s, hạ chậm 3s', 'Chống chuột rút bắp chân km cuối', 'Giữ gối trụ hơi chùng nhẹ suốt bài tập.', 'calf-raise', 'pogo'),
            ex('calf-iso-hold', 'Isometric Calf Hold 1 chân', 'time', 3, 30, 20, 'Giữ gót cao tối đa mỗi bên', 'Tăng sức bền gân Achilles', 'Siết cơ bắp chân, không để gót hạ thấp dần.', 'calf-raise', 'pogo'),
            ex('skater-hops', 'Bật ngang 1 chân (Skater Hops)', 'reps', 3, '10 lần / bên', 25, 'Bật ngang, giữ thăng bằng 1s', 'Ổn định khớp gối & cổ chân đa hướng', 'Tiếp đất êm với gối hơi chùng, hông đẩy nhẹ ra sau.', null, 'pogo'),
            ex('hop-stick', 'Single-Leg Hop giữ trụ 2s', 'reps', 3, '8 lần / bên', 30, 'Bật về trước, đóng băng 2s', 'Hấp thụ xung lực tiếp đất', 'Không để gối lắc ngang khi tiếp đất.', null, 'pogo')
          ],
          [
            ex('bridge-march', 'Glute Bridge bước chân', 'reps', 2, '10 lần / bên', 20, 'Nâng luân phiên từng gối chậm', 'Giữ khung chậu vững khi đổi chân', 'Không để hông sụp xuống khi nhấc chân.', 'glute-bridge', 'hollow'),
            ex('bridge-1leg-b', 'Single-Leg Glute Bridge', 'reps', 3, '10 lần / bên', 25, 'Lên 1s, giữ đỉnh 1s, hạ 2s', 'Tăng lực đẩy từng chân', 'Đạp mạnh qua gót chân trụ trên sàn.', 'glute-bridge', 'hollow'),
            ex('bridge-pause-1l', 'Single-Leg Bridge giữ đỉnh 2s', 'reps', 3, '12 lần / bên', 25, 'Giữ đỉnh 2s, hạ chậm 3s', 'Bền cơ mông & gân kheo', 'Thở ra khi đẩy hông lên cao.', 'glute-bridge', 'hollow'),
            ex('hamstring-walkout', 'Hamstring Walkout (Bước gót xa)', 'reps', 3, '8 lần', 25, 'Bước gót xa dần rồi thu về', 'Khỏe gân kheo chống căng cơ', 'Giữ hông luôn nhấc khỏi sàn suốt lượt.', 'glute-bridge', 'hollow'),
            ex('hamstring-slide-1l', 'Single-Leg Bridge giữ xa 3s', 'reps', 3, '10 lần / bên', 30, 'Đặt gót xa mông, giữ đỉnh 3s', 'Tải ly tâm gân kheo mạnh mẽ', 'Giữ mũi chân trụ dựng lên, siết chặt đùi sau.', 'glute-bridge', 'hollow')
          ]
        ]
      }
    },

    upper: {
      A: {
        title: 'Tay & Thân trên A — Đẩy, Tư thế vai & Đánh tay',
        focus: '100% tập sàn & tường: giữ vai mở, lưng trên khỏe và đánh tay nhịp nhàng.',
        slots: [
          [
            ex('pushup-knee', 'Chống đẩy tường / chống gối', 'reps', 2, '10 lần', 20, 'Hạ chậm 2s, đẩy lên 1s', 'Xây nền sức mạnh thân trên', 'Khép khuỷu tay 45° so với thân, siết bụng thẳng lưng.', 'pushup', 'bear'),
            ex('pushup-std', 'Push-up tiêu chuẩn', 'reps', 3, '10–12 lần', 25, 'Hạ 2s, đẩy lên dứt khoát', 'Khỏe ngực, vai và ổn định thân', 'Không để võng lưng dưới khi hạ ngực.', 'pushup', 'bear'),
            ex('pushup-tempo', 'Push-up nhịp chậm (3s hạ xuống)', 'reps', 3, '10 lần', 25, 'Hạ thật chậm 3s, đẩy lên 1s', 'Tăng sức mạnh kiểm soát thân trên', 'Giữ thân thẳng như tấm ván ở điểm thấp nhất.', 'pushup', 'bear'),
            ex('pike-pushup', 'Pike Push-up (Tập trung vai)', 'reps', 3, '10 lần', 30, 'Hạ đỉnh đầu về trước tay 2s', 'Tăng sức bền cơ vai khi chạy dài', 'Đẩy hông lên cao hình chữ V ngược, khuỷu tay khép nhẹ.', 'pushup', 'bear'),
            ex('archer-pushup', 'Archer Push-up (Cung thủ)', 'reps', 3, '6 lần / bên', 30, 'Hạ chậm 3s dồn lực 1 tay', 'Sức mạnh thân trên cấp độ cao', 'Mở rộng hai tay, một tay duỗi thẳng khi hạ sang bên kia.', 'pushup', 'bear')
          ],
          [
            ex('prone-cobra', 'Nâng ngực mở vai (Prone Cobra)', 'reps', 2, '10 lần', 20, 'Giữ đỉnh 2s, ép hai bả vai', 'Chống gù lưng khi chạy mệt', 'Nằm sấp trên sàn, xoay lòng bàn tay ra ngoài, nhìn thảm.', null, 'superman'),
            ex('ytw-std', 'Y-T-W nằm sấp kích hoạt vai lưng', 'reps', 3, '8 vòng', 20, 'Chậm rãi từng chữ Y – T – W', 'Mở lồng ngực & khỏe lưng trên', 'Giữ ngón cái hướng lên trần, không nhún vai gần tai.', null, 'superman'),
            ex('ytw-pause', 'Y-T-W giữ đỉnh 2 giây', 'reps', 3, '8 vòng', 25, 'Giữ mỗi chữ 2s, thở đều', 'Bền cơ hình thang & cơ trám', 'Cảm nhận lực tập trung giữa hai bả vai.', null, 'superman'),
            ex('superman-wpull', 'Superman kéo khuỷu tay (W-Pull)', 'reps', 3, '12 lần', 25, 'Duỗi tay chữ Y, kéo mạnh về W', 'Cân bằng chuỗi cơ lưng – vai', 'Giữ ngực nhấc nhẹ khỏi thảm suốt lượt.', null, 'superman'),
            ex('swimmer-hover', 'Swimmer Hover (Xoay vai chậm)', 'reps', 3, '10 lần', 25, 'Đưa tay từ trước vòng ra sau lưng', 'Linh hoạt khớp vai toàn biên độ', 'Giữ cánh tay luôn cách sàn, không chạm đất.', null, 'superman')
          ],
          [
            ex('tricep-floor', 'Chống đẩy tay sau trên sàn', 'reps', 2, '10 lần', 20, 'Gập khuỷu tay 2s, đẩy lên 1s', 'Khỏe bắp tay sau giữ góc đánh tay', 'Khuỷu tay hướng thẳng ra sau, vai thả lỏng.', 'tricep-dip', 'reverse-plank'),
            ex('tricep-tempo', 'Tricep Dip sàn hạ chậm 3s', 'reps', 3, '12 lần', 20, 'Hạ chậm 3s, đẩy lên dứt khoát', 'Tăng sức bền tay sau', 'Đẩy hông cao vừa phải, không rụt vai.', 'tricep-dip', 'reverse-plank'),
            ex('tricep-1leg', 'Tricep Dip sàn nâng 1 chân', 'reps', 3, '8 lần / bên', 25, 'Giữ 1 chân duỗi thẳng, hạ 2s', 'Kết hợp tay sau & ổn định hông', 'Giữ hông ngang bằng khi gập khuỷu tay.', 'tricep-dip', 'reverse-plank'),
            ex('diamond-knee', 'Diamond Push-up chống gối', 'reps', 3, '10 lần', 25, 'Hạ chậm 2s, đẩy mạnh', 'Tăng sức mạnh tay sau & ngực trong', 'Đặt hai bàn tay gần nhau tạo hình kim cương.', 'pushup', 'bear'),
            ex('diamond-full', 'Diamond Push-up tiêu chuẩn', 'reps', 3, '10 lần', 30, 'Hạ chậm 3s, đẩy dứt khoát', 'Sức mạnh tay sau tối đa', 'Giữ khuỷu tay ép sát thân người.', 'pushup', 'bear')
          ],
          [
            ex('arm-drive-slow', 'Đánh tay chạy bộ đúng góc 90°', 'time', 2, 30, 15, 'Nhịp vừa, đánh thẳng trước – sau', 'Tối ưu kỹ thuật đánh tay', 'Thả lỏng vai & bàn tay, không vung chéo qua giữa ngực.', 'arm-drive', 'pogo'),
            ex('arm-drive-std', 'Đánh tay chạy bộ nhịp đều', 'time', 3, 35, 15, 'Nhịp ổn định như pace chạy 10K', 'Chống mỏi vai khi chạy lâu', 'Khóa góc khuỷu tay ~90°, chuyển động từ khớp vai.', 'arm-drive', 'pogo'),
            ex('arm-drive-fast', 'Đánh tay tốc độ 5K', 'time', 3, 40, 20, 'Nhịp nhanh, kiểm soát thân trên', 'Tăng guồng chân (Cadence)', 'Siết nhẹ cơ bụng để thân không bị xoay theo tay.', 'arm-drive', 'pogo'),
            ex('arm-drive-split', 'Đánh tay tư thế Split Stance', 'time', 3, 45, 20, 'Nhịp cao, giữ thân đứng vững', 'Phối hợp tay & ổn định chân trụ', 'Đổi chân trước sau mỗi hiệp.', 'arm-drive', 'pogo'),
            ex('arm-drive-sprint', 'Đánh tay nước rút kiểm soát', 'time', 3, 45, 20, 'Tốc độ tối đa 15s cuối mỗi hiệp', 'Tăng lực kéo khi chạy nước rút', 'Bàn tay thả lỏng, không gồng cứng cổ.', 'arm-drive', 'pogo')
          ]
        ]
      },
      B: {
        title: 'Tay & Thân trên B — Ổn định vai & Chống gù',
        focus: 'Tăng kiểm soát bả vai, mở ngực tựa tường và sức bền giữ tư thế chạy đẹp.',
        slots: [
          [
            ex('high-plank-hold', 'Plank cao giữ vai mở', 'time', 2, 25, 20, 'Đẩy sàn, giữ bả vai vững', 'Nền tảng ổn định khớp vai', 'Bàn tay đặt ngay dưới vai, không sụp ngực.', 'shoulder-tap', 'bear'),
            ex('shoulder-tap-b', 'Plank chạm vai chậm', 'reps', 3, '10 lần / bên', 20, 'Chạm vai chậm, khóa hông', 'Ổn định vai đơn tay & cơ lõi', 'Hạn chế tối đa việc lắc hông sang hai bên.', 'shoulder-tap', 'bear'),
            ex('pushup-tap', 'Push-up kết hợp chạm vai', 'reps', 3, '8 lần', 25, '1 push-up → chạm 2 bên vai', 'Kết hợp sức mạnh đẩy & lõi', 'Thở ra khi đẩy lên, giữ hông yên khi chạm vai.', 'shoulder-tap', 'bear'),
            ex('pushup-sideplank', 'Push-up xoay sang Side Plank', 'reps', 3, '8 lần', 25, 'Đẩy lên xoay mở tay trần nhà', 'Mở vai, khỏe ngực & liên sườn', 'Xoay cả bàn chân và hông thành một khối.', 'pushup', 'bear'),
            ex('pike-tempo', 'Pike Push-up nhịp chậm 3s', 'reps', 3, '10 lần', 30, 'Hạ chậm 3s, đẩy lên mạnh mẽ', 'Sức mạnh vai & lưng trên tối ưu', 'Siết bụng chặt để giữ cột sống ổn định.', 'pushup', 'bear')
          ],
          [
            ex('scap-pushup', 'Scapular Push-up (Ép bả vai)', 'reps', 2, '12 lần', 20, 'Khóa khuỷu tay, chỉ ép – đẩy bả vai', 'Kiểm soát cơ răng trước & bả vai', 'Không gập khuỷu tay, giữ lưng thẳng.', 'pushup', 'bear'),
            ex('ytw-b', 'Y-T-W nằm sấp', 'reps', 3, '8 vòng', 20, 'Nâng chậm kiểm soát từng chữ', 'Chống gù vai cho người chạy', 'Giữ đầu cổ thẳng hàng cột sống.', null, 'superman'),
            ex('snow-angel', 'Prone Snow Angel (Nằm sấp)', 'reps', 3, '10 lần', 20, 'Vòng tay rộng 3s lên – 3s xuống', 'Mở khớp vai & khỏe lưng trên', 'Nâng tay nhẹ khỏi sàn suốt vòng quét.', null, 'superman'),
            ex('wall-slide', 'Wall Slide mở ngực & vai', 'reps', 3, '12 lần', 20, 'Trượt tay lên tường chậm 3s', 'Cải thiện biên độ mở ngực thở sâu', 'Ép lưng dưới và khuỷu tay sát tường nhất có thể.', null, 'wall-slide'),
            ex('ytw-isometric', 'Giữ tĩnh chữ Y – T – W (10s/chữ)', 'time', 3, 30, 25, 'Mỗi chữ giữ 10 giây liên tục', 'Sức bền tư thế lưng trên đỉnh cao', 'Hít thở đều, không nín thở khi giữ.', null, 'superman')
          ],
          [
            ex('tricep-b1', 'Chống đẩy tay sau trên sàn', 'reps', 2, '10 lần', 20, 'Lên xuống đều nhịp 2–2', 'Khỏe bắp tay sau', 'Khép khuỷu tay hướng ra sau.', 'tricep-dip', 'reverse-plank'),
            ex('tricep-b2', 'Tricep Dip sàn giữ đáy 2s', 'reps', 3, '10 lần', 20, 'Giữ điểm thấp 2s, đẩy mạnh', 'Tăng sức bền cơ tam đầu', 'Không sụp vai lên cổ.', 'tricep-dip', 'reverse-plank'),
            ex('rev-plank-b', 'Reverse Plank mở ngực', 'time', 3, 30, 20, 'Đẩy ngực cao, siết mông', 'Mở vai trước & khỏe lưng', 'Hướng mũi bàn tay về phía gót hoặc xoay nhẹ ra ngoài.', null, 'reverse-plank'),
            ex('rev-plank-lift-b', 'Reverse Plank nâng chân', 'reps', 3, '8 lần / bên', 25, 'Nâng chân kiểm soát, hông thẳng', 'Ổn định vai sau & chuỗi cơ sau', 'Giữ cổ thẳng tự nhiên, không ngửa đầu quá mức.', null, 'reverse-plank'),
            ex('pseudo-planche', 'Plank chồm vai (Planche Lean)', 'time', 3, 30, 25, 'Chồm vai vượt cổ tay, siết chặt', 'Sức mạnh vai trước & cơ lõi', 'Giữ khuỷu tay khóa thẳng, đẩy tròn lưng trên.', 'pushup', 'bear')
          ],
          [
            ex('arm-b1', 'Đánh tay chạy bộ nhịp đều', 'time', 2, 30, 15, 'Nhịp chạy dễ thở', 'Duy trì form đánh tay chuẩn', 'Góc khuỷu tay 90°, vai thả lỏng.', 'arm-drive', 'pogo'),
            ex('arm-b2', 'Đánh tay biến nhịp (Nhanh – Chậm)', 'time', 3, 35, 15, '10s nhanh xen kẽ 10s vừa', 'Linh hoạt chuyển nhịp chạy', 'Giữ thân trên yên khi tăng tốc độ tay.', 'arm-drive', 'pogo'),
            ex('arm-b3', 'Đánh tay tốc độ cao', 'time', 3, 45, 20, 'Nhịp nhanh liên tục', 'Bền vai ở tốc độ cao', 'Thở đều, không nhún vai.', 'arm-drive', 'pogo'),
            ex('arm-b4', 'Đánh tay đứng 1 chân thăng bằng', 'time', 3, 40, 20, 'Đổi chân trụ giữa giờ', 'Phối hợp đánh tay & cổ chân', 'Giữ bàn chân trụ bám chắc sàn.', 'arm-drive', 'pogo'),
            ex('arm-b5', 'Đánh tay nước rút 60s', 'time', 3, 60, 20, 'Nhịp cao kiểm soát toàn thời gian', 'Sức bền đánh tay cự ly dài', 'Gồng nhẹ bụng, giữ đầu cổ thẳng.', 'arm-drive', 'pogo')
          ]
        ]
      }
    },

    stretch: {
      A: {
        title: 'Phục hồi A — Giãn cơ tĩnh sau chạy',
        focus: 'Hạ nhịp tim, giải phóng căng cơ hông, đùi sau, bắp chân và cột sống.',
        slots: [
          [
            ex('st-catcow-1', 'Cat-Cow (Mèo – Bò giãn cột sống)', 'reps', 1, '8 nhịp chậm', 10, 'Hít vào võng nhẹ, thở ra cong lưng', 'Thả lỏng cột sống & lưng dưới', 'Chống bốn điểm trên thảm, chuyển động chậm theo hơi thở.', null, 'cat-cow'),
            ex('st-hip-2', 'Runner\'s Lunge Stretch (Giãn gập hông)', 'time', 1, 50, 10, '25s/bên • Thở ra đẩy nhẹ hông', 'Giảm căng mặt trước hông', 'Giữ thân trên thẳng đứng, siết nhẹ mông bên gối quỳ.', 'hip-flexor-stretch', 'squat'),
            ex('st-hip-3', 'Giãn gập hông + vươn tay', 'time', 1, 60, 10, '30s/bên • Vươn tay nghiêng nhẹ', 'Mở rộng cơ thắt lưng chậu', 'Nghiêng nhẹ thân sang phía chân bước lên.', 'hip-flexor-stretch', 'squat'),
            ex('st-hip-4', 'Giãn gập hông + xoay ngực', 'time', 1, 60, 10, '30s/bên • Thở sâu đều đặn', 'Giải phóng hông & lưng trên', 'Hít sâu bằng mũi, thở chậm bằng miệng.', 'hip-flexor-stretch', 'squat'),
            ex('st-hip-5', 'Giãn gập hông sâu tựa tường', 'time', 2, 45, 10, 'Mỗi hiệp 1 bên • Thở chậm', 'Phục hồi sâu cơ tứ đầu & hông', 'Đặt mu bàn chân sau áp tường, cuộn nhẹ xương chậu.', 'hip-flexor-stretch', 'squat')
          ],
          [
            ex('st-glute-1', 'Giãn mông tư thế số 4', 'time', 1, 40, 10, '20s/bên • Nằm ngửa thả lỏng', 'Thả lỏng cơ hình lê & mông', 'Kéo nhẹ đùi về ngực, đầu vai áp thảm.', 'pigeon-stretch', 'hollow'),
            ex('st-glute-2', 'Giãn mông số 4 sâu', 'time', 1, 50, 10, '25s/bên • Thở sâu kéo nhẹ', 'Giảm căng cứng khớp hông', 'Giữ cổ chân gác luôn gập nhẹ để bảo vệ gối.', 'pigeon-stretch', 'hollow'),
            ex('st-glute-3', 'Pigeon Pose (Tư thế Bồ câu)', 'time', 1, 60, 10, '30s/bên • Chìm hông xuống thảm', 'Mở sâu khớp hông sau chạy dài', 'Giữ hai bên hông cân bằng, không đổ lệch.', 'pigeon-stretch', 'hollow'),
            ex('st-glute-4', 'Pigeon Pose cúi gập sâu', 'time', 1, 60, 10, '30s/bên • Thả lỏng trán xuống tay', 'Phục hồi sâu nhóm cơ mông', 'Thở ra chậm để cơ mông giãn dần tự nhiên.', 'pigeon-stretch', 'hollow'),
            ex('st-glute-5', 'Pigeon Pose sâu (2 hiệp)', 'time', 2, 45, 10, 'Mỗi hiệp 1 bên • Thư giãn tối đa', 'Tái tạo biên độ xoay ngoài hông', 'Không ép đau khớp gối, chỉ căng êm ở mông.', 'pigeon-stretch', 'hollow')
          ],
          [
            ex('st-ham-1', 'Giãn cơ đùi sau đứng', 'time', 1, 40, 10, '20s/bên • Dựng mũi chân trước', 'Giảm căng cứng gân kheo', 'Gập từ khớp hông giữ lưng thẳng, không gù.', 'hamstring-stretch', 'squat'),
            ex('st-ham-2', 'Giãn cơ đùi sau sâu', 'time', 1, 50, 10, '25s/bên • Thở ra gập sâu nhẹ', 'Phục hồi gân kheo sau tốc độ', 'Hơi chùng gối chân trụ để giữ lưng phẳng.', 'hamstring-stretch', 'squat'),
            ex('st-ham-3', 'Giãn đùi sau + bắp chân', 'time', 1, 60, 10, '30s/bên • Kéo mũi chân hướng người', 'Giãn dọc toàn bộ chuỗi sau', 'Chỉ cần cảm thấy căng êm dọc sau đùi.', 'hamstring-stretch', 'squat'),
            ex('st-ham-4', 'Giãn gân kheo luân phiên chậm', 'time', 1, 60, 10, '30s/bên • Nhịp thở chậm 4–4', 'Phục hồi độ đàn hồi gân kheo', 'Giữ vai thả lỏng, không kéo gồng cổ.', 'hamstring-stretch', 'squat'),
            ex('st-ham-5', 'Giãn gân kheo sâu (2 hiệp)', 'time', 2, 45, 10, 'Mỗi hiệp 1 bên • Thở sâu', 'Tối ưu phục hồi cơ đùi sau', 'Giữ thẳng lưng suốt thời gian giãn.', 'hamstring-stretch', 'squat')
          ],
          [
            ex('st-calf-1', 'Giãn bắp chân dựa tường', 'time', 1, 40, 10, '20s/bên • Ép sát gót sau', 'Ngăn căng cứng bắp chân', 'Mũi chân sau hướng thẳng về phía tường.', 'calf-stretch', 'wallsit'),
            ex('st-calf-2', 'Giãn bắp chân & Achilles', 'time', 1, 50, 10, '15s gối thẳng + 10s gối chùng/bên', 'Bảo vệ gân Achilles & gan chân', 'Chùng nhẹ gối sau để giãn sâu cơ dép.', 'calf-stretch', 'wallsit'),
            ex('st-calf-3', 'Giãn bắp chân sâu (2 góc gối)', 'time', 1, 60, 10, '30s/bên • Đổi góc gối giữa giờ', 'Phục hồi bắp chân đường dài', 'Giữ gót chân sau luôn bám chặt sàn.', 'calf-stretch', 'wallsit'),
            ex('st-calf-4', 'Giãn bắp chân & cổ chân tựa tường', 'time', 1, 60, 10, '30s/bên • Nhấn nhẹ gối về trước', 'Tăng độ linh hoạt cổ chân', 'Không để lòng bàn chân sụp vào trong.', 'calf-stretch', 'wallsit'),
            ex('st-calf-5', 'Giãn Achilles tựa tường (2 hiệp)', 'time', 2, 45, 10, 'Mỗi hiệp 1 bên • Thở đều', 'Phòng chấn thương gân Achilles', 'Chùng gối sau sát tường, gót vẫn bám sàn.', 'calf-stretch', 'wallsit')
          ],
          [
            ex('st-wgs-1', 'World\'s Greatest Stretch', 'time', 1, 40, 10, '20s/bên • Xoay mở tay chậm', 'Mở hông, lưng trên và vai', 'Mắt nhìn theo bàn tay hướng lên trần nhà.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('st-wgs-2', 'World\'s Greatest Stretch sâu', 'time', 1, 50, 10, '25s/bên • Thở ra khi xoay ngực', 'Phục hồi linh hoạt toàn thân', 'Giữ chân sau duỗi căng nhẹ.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('st-wgs-3', 'World\'s Greatest Stretch (động)', 'reps', 2, '5 lần / bên', 15, 'Chạm khuỷu tay sàn rồi mở trần', 'Tăng biên độ xoay cột sống ngực', 'Di chuyển mượt theo nhịp thở sâu.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('st-wgs-4', 'WGS kết hợp duỗi gân kheo', 'reps', 2, '6 lần / bên', 15, 'Mở ngực → đẩy hông duỗi đùi sau', 'Mở khớp hông + gân kheo toàn diện', 'Dừng 2 giây ở mỗi điểm căng.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('st-wgs-5', 'WGS Flow toàn thân', 'reps', 3, '5 lần / bên', 15, 'Chuyển động mượt không ngắt quãng', 'Tối ưu linh hoạt chạy đường dài', 'Giữ hơi thở sâu và đều suốt chuỗi.', 'worlds-greatest-stretch', 'cat-cow')
          ]
        ]
      },
      B: {
        title: 'Phục hồi B — Linh hoạt khớp & Mở hông chủ động',
        focus: 'Tăng biên độ cột sống, khớp hông và cổ chân chỉ với thảm và tường.',
        slots: [
          [
            ex('mob-catcow', 'Cat-Cow (Mèo – Bò linh hoạt)', 'reps', 2, '8 nhịp chậm', 15, 'Thở chậm theo từng đốt sống', 'Làm ấm cột sống & lưng dưới', 'Mở ngực khi hít vào, đẩy tròn lưng khi thở ra.', null, 'cat-cow'),
            ex('mob-wgs-2', 'World\'s Greatest Stretch', 'reps', 2, '5 lần / bên', 15, 'Chạm khuỷu → mở tay lên trần', 'Linh hoạt toàn thân cho runner', 'Thở ra chậm mỗi khi xoay mở ngực.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('mob-wgs-3', 'WGS + Duỗi gân kheo', 'reps', 2, '6 lần / bên', 15, 'Xoay ngực rồi đẩy hông ra sau', 'Mở hông + gân kheo chủ động', 'Giữ lưng dài khi đẩy hông ra sau.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('mob-wgs-4', 'WGS Flow kiểm soát', 'reps', 3, '6 lần / bên', 15, 'Giữ 2s ở mỗi điểm mở', 'Tăng biên độ sải chạy', 'Không gồng vai cổ khi xoay.', 'worlds-greatest-stretch', 'cat-cow'),
            ex('mob-wgs-5', 'WGS Flow chuyên sâu', 'reps', 3, '8 lần / bên', 15, 'Nhịp thở sâu dẫn dắt động tác', 'Tối ưu linh hoạt đa khớp', 'Giữ chân sau thẳng và khỏe.', 'worlds-greatest-stretch', 'cat-cow')
          ],
          [
            ex('mob-hip-1', 'Runner\'s Lunge đẩy hông động', 'reps', 2, '8 lần / bên', 15, 'Đẩy nhẹ về trước 2s rồi lùi', 'Mở hông chủ động trước/sau chạy', 'Siết nhẹ mông bên gối quỳ.', 'hip-flexor-stretch', 'squat'),
            ex('mob-hip-2', 'Mở hông động + vươn tay', 'reps', 2, '10 lần / bên', 15, 'Đẩy hông kết hợp vươn tay cao', 'Giảm căng thắt lưng chậu', 'Không ưỡn cong lưng dưới.', 'hip-flexor-stretch', 'squat'),
            ex('mob-hip-3', 'Mở hông 90/90 xoay chuyển', 'reps', 2, '8 lần / bên', 15, 'Xoay mượt hai gối từ trái sang phải', 'Linh hoạt xoay trong/ngoài hông', 'Ngồi trên sàn, giữ lưng thẳng nhất có thể khi xoay.', 'pigeon-stretch', 'hollow'),
            ex('mob-hip-4', '90/90 Hip Switch không chống tay', 'reps', 3, '8 lần / bên', 15, 'Giữ tay trước ngực, xoay chậm', 'Kiểm soát khớp hông chủ động', 'Di chuyển chậm bằng lực cơ hông.', 'pigeon-stretch', 'hollow'),
            ex('mob-hip-5', '90/90 nâng hông mở rộng', 'reps', 3, '8 lần / bên', 15, 'Xoay 90/90 rồi đẩy hông đứng gối', 'Tăng sức mạnh ở cuối biên độ hông', 'Siết mông khi đẩy hông lên cao.', 'pigeon-stretch', 'hollow')
          ],
          [
            ex('mob-ham-1', 'Hamstring Scoop (Quét gân kheo)', 'reps', 2, '8 lần / bên', 15, 'Bước gót, quét tay nhẹ theo chân', 'Linh hoạt gân kheo động', 'Giữ lưng phẳng, không gù.', 'hamstring-stretch', 'squat'),
            ex('mob-ham-2', 'Hamstring Scoop kiểm soát', 'reps', 2, '10 lần / bên', 15, 'Quét chậm 2s, giữ mũi chân dựng', 'Giảm căng đùi sau & bắp chân', 'Chùng nhẹ gối chân trụ.', 'hamstring-stretch', 'squat'),
            ex('mob-ham-3', 'Giãn gân kheo + cổ chân động', 'reps', 3, '10 lần / bên', 15, 'Gập duỗi cổ chân khi đang giãn', 'Giải phóng dây thần kinh & gân kheo', 'Chỉ căng mức dễ chịu 6/10.', 'hamstring-stretch', 'squat'),
            ex('mob-ham-4', 'Inchworm (Sâu đo giãn chuỗi sau)', 'reps', 2, '6 lần', 20, 'Đi tay ra plank rồi bước chân lại', 'Giãn toàn bộ chuỗi sau + vai', 'Giữ đầu gối thẳng nhất có thể.', 'hamstring-stretch', 'bear'),
            ex('mob-ham-5', 'Inchworm + Push-up nhẹ', 'reps', 3, '6 lần', 20, 'Chậm rãi kiểm soát toàn thân', 'Kích hoạt & phục hồi toàn diện', 'Thở đều suốt chu trình.', 'hamstring-stretch', 'bear')
          ],
          [
            ex('mob-ank-1', 'Nhấn gối mở cổ chân tựa tường', 'reps', 2, '10 lần / bên', 15, 'Đẩy gối hướng tường, gót áp sàn', 'Tăng biên độ gập cổ chân', 'Không để gót chân nhấc khỏi sàn.', 'calf-stretch', 'wallsit'),
            ex('mob-ank-2', 'Mở cổ chân + giãn bắp chân', 'reps', 2, '12 lần / bên', 15, 'Giữ 2s ở điểm xa nhất', 'Phòng đau gối & Achilles', 'Gối di chuyển thẳng qua ngón chân thứ 2.', 'calf-stretch', 'wallsit'),
            ex('mob-ank-3', 'Mở cổ chân 3 hướng (Trong–Giữa–Ngoài)', 'reps', 2, '12 lần / bên', 15, 'Đẩy gối lần lượt qua 3 góc', 'Linh hoạt cổ chân đa hướng', 'Gót luôn chạm chắc mặt sàn.', 'calf-stretch', 'wallsit'),
            ex('mob-ank-4', 'Giãn Achilles tựa tường gối chùng', 'reps', 3, '12 lần / bên', 15, 'Nhấn chậm gối sau xuống 3s', 'Tăng đàn hồi gân Achilles', 'Đứng tựa tay vào tường, gót chân sau luôn chạm sàn.', 'calf-stretch', 'wallsit'),
            ex('mob-ank-5', 'Ankle Mobility + Wall Calf Hold', 'time', 2, 45, 15, 'Nhấn động 25s + giữ tĩnh 20s/bên', 'Bảo vệ tối đa cổ chân cự ly dài', 'Thở sâu để cơ bắp chân thả lỏng.', 'calf-stretch', 'wallsit')
          ]
        ]
      }
    }
  };

  window.RUNNER_CORE_DATA = {
    svgs: FALLBACK_SVGS,
    progressions: PROGRESSIONS,

    ranks: [
      {
        id: 'newbie', name: 'Newbie', shortName: 'Newbie', badge: '🌱',
        color: '#94a3b8', bgSoft: 'rgba(148, 163, 184, 0.16)',
        minXp: 0, nextXp: 300, minScore: 0, nextScore: 28,
        workSec: 30, restSec: 20, difficultyMult: 1.0, weeklyGoal: 2,
        tagline: 'Xây dựng nền tảng cơ lõi và làm quen kỹ thuật chuẩn.'
      },
      {
        id: 'intermediate', name: 'Phong trào', shortName: 'P.Trào', badge: '⚡',
        color: '#38bdf8', bgSoft: 'rgba(56, 189, 248, 0.16)',
        minXp: 300, nextXp: 750, minScore: 28, nextScore: 48,
        workSec: 40, restSec: 15, difficultyMult: 1.2, weeklyGoal: 3,
        tagline: 'Ổn định tư thế chạy và nâng cao sức bền cơ bắp.'
      },
      {
        id: 'strong', name: 'Phong trào mạnh', shortName: 'P.T Mạnh', badge: '🔥',
        color: '#b8ff3b', bgSoft: 'rgba(184, 255, 59, 0.15)',
        minXp: 750, nextXp: 1400, minScore: 48, nextScore: 68,
        workSec: 45, restSec: 15, difficultyMult: 1.4, weeklyGoal: 3,
        tagline: 'Tăng lực đẩy sải chân và duy trì form ở cự ly dài.'
      },
      {
        id: 'semipro', name: 'Bán chuyên', shortName: 'B.Chuyên', badge: '🏆',
        color: '#fc4c02', bgSoft: 'rgba(252, 76, 2, 0.18)',
        minXp: 1400, nextXp: 2300, minScore: 68, nextScore: 85,
        workSec: 55, restSec: 15, difficultyMult: 1.65, weeklyGoal: 4,
        tagline: 'Tập cường độ cao, tối ưu hiệu suất và phòng chấn thương.'
      },
      {
        id: 'pro', name: 'Chuyên nghiệp', shortName: 'C.Nghiệp', badge: '👑',
        color: '#facc15', bgSoft: 'rgba(250, 204, 21, 0.18)',
        minXp: 2300, nextXp: null, minScore: 85, nextScore: null,
        workSec: 60, restSec: 12, difficultyMult: 1.9, weeklyGoal: 4,
        tagline: 'Kiểm soát cơ thể toàn diện ở cường độ bổ trợ tối đa.'
      }
    ],

    goals: {
      endurance: { id: 'endurance', label: 'Tăng sức bền', desc: 'Chạy lâu không mỏi lưng và giữ nhịp ổn định' },
      pb: { id: 'pb', label: 'Cải thiện PB', desc: 'Tối ưu lực đẩy, đánh tay và tốc độ cho các giải chạy' },
      injury: { id: 'injury', label: 'Phòng chấn thương', desc: 'Bảo vệ khớp gối, hông, lưng dưới và gân Achilles' }
    },

    genderLabels: { male: 'Nam', female: 'Nữ', skip: 'Không chọn' },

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

    strengthSelfLabels: { weak: 'Dễ mỏi', normal: 'Bình thường', strong: 'Khỏe' },

    injuryOptions: [
      { id: 'knee', label: 'Gối', focusGroup: 'legs', advice: 'Ưu tiên ổn định khớp gối và cơ mông' },
      { id: 'ankle', label: 'Cổ chân / Achilles', focusGroup: 'legs', advice: 'Ưu tiên bắp chân hạ chậm và giãn Achilles' },
      { id: 'hip', label: 'Hông / ITB', focusGroup: 'legs', advice: 'Ưu tiên cơ mông nhỡ và mở khớp hông' },
      { id: 'calf', label: 'Bắp chân', focusGroup: 'stretch', advice: 'Ưu tiên cơ dép và giãn bắp chân' },
      { id: 'lower_back', label: 'Lưng dưới', focusGroup: 'core', advice: 'Ưu tiên Core A chống võng lưng' },
      { id: 'none', label: 'Không có', focusGroup: null, advice: '' }
    ],

    pbBenchmarks: {
      '5k': { label: '5K', cutoffs: [32, 27, 23, 19] },
      '10k': { label: '10K', cutoffs: [65, 55, 47, 40] },
      '21k': { label: '21K (HM)', cutoffs: [150, 125, 105, 90] },
      '42k': { label: '42K (FM)', cutoffs: [300, 255, 220, 190] }
    },

    rpeLabels: {
      1: 'Rất nhẹ', 2: 'Nhẹ', 3: 'Thoải mái', 4: 'Hơi nhẹ', 5: 'Vừa sức',
      6: 'Khá thử thách', 7: 'Nặng', 8: 'Rất nặng', 9: 'Gần kiệt sức', 10: 'Hết sức!'
    },

    groups: [
      {
        id: 'upper', name: 'Tay & Thân trên', shortName: 'Tay & Thân trên',
        tag: 'UPPER BODY • CALISTHENICS', accent: '#38bdf8', iconKey: 'pushup',
        desc: '100% không dụng cụ: giữ vai mở, đánh tay nhịp nhàng và chống gù lưng.'
      },
      {
        id: 'core', name: 'Core (Cơ bụng & Lưng dưới)', shortName: 'Core',
        tag: 'CORE • CALISTHENICS', accent: '#fc4c02', iconKey: 'plank',
        desc: '2 buổi A/B trên sàn: chống võng lưng, chống xoay và khỏe liên sườn.'
      },
      {
        id: 'legs', name: 'Chân & Hông', shortName: 'Chân & Hông',
        tag: 'LEGS & GLUTES • CALISTHENICS', accent: '#b8ff3b', iconKey: 'reverse-lunge',
        desc: 'Tiến hóa hoàn toàn bằng trọng lượng cơ thể: mông, đùi đơn chân và cổ chân.'
      },
      {
        id: 'stretch', name: 'Giãn cơ & Phục hồi', shortName: 'Phục hồi',
        tag: 'MOBILITY & RECOVERY', accent: '#c084fc', iconKey: 'worlds-greatest-stretch',
        desc: 'Cat-Cow, World\'s Greatest Stretch, Pigeon Pose và giãn bắp chân dựa tường.'
      }
    ],

    getSessionExercises: function (groupId, variant = 'A', rankId = 'newbie') {
      const rankIdx = Math.max(0, this.ranks.findIndex((r) => r.id === rankId));
      const groupProg = this.progressions[groupId];
      if (!groupProg) return { title: '', focus: '', exercises: [] };
      const vKey = groupProg[variant] ? variant : 'A';
      const session = groupProg[vKey];
      const exercises = session.slots.map((slot) => {
        const picked = slot[Math.min(rankIdx, slot.length - 1)];
        return { ...picked, group: groupId };
      });
      return { variant: vKey, title: session.title, focus: session.focus, exercises };
    },

    // 9 Distinct 30-Day Calisthenics Programs grouped into 3 Horizontal Carousel Rows
    programRows: [
      { id: 'upper', title: 'Tay & Thân trên', subtitle: 'Lộ trình 30 ngày • Giữ vai mở & đánh tay bền bỉ' },
      { id: 'core', title: 'Core & Thân giữa', subtitle: 'Lộ trình 30 ngày • Khóa trục cột sống & chống xoay' },
      { id: 'legs', title: 'Chân & Hông', subtitle: 'Lộ trình 30 ngày • Lực đẩy sải chân & bảo vệ khớp' }
    ],

    programs30: [
      // Row 1: Upper Body (Teal / Ocean Blue Gradients)
      {
        id: 'upper-push-30',
        row: 'upper',
        groupId: 'upper',
        name: 'Sức mạnh tay & Đẩy',
        goalShort: 'Tiến hóa chống đẩy từ cơ bản đến nhịp chậm & Pike Push-up.',
        difficulty: 'Cơ bản → Khá',
        bolts: 2,
        baseTier: 0,
        variantPattern: ['A', 'A', 'B'],
        iconKey: 'pushup',
        accent: '#0284c7',
        gradient: 'linear-gradient(135deg, #0284c7 0%, #0d9488 100%)'
      },
      {
        id: 'upper-tone-30',
        row: 'upper',
        groupId: 'upper',
        name: 'Cơ tay sắc nét',
        goalShort: 'Tập trung bắp tay sau, bả vai và kiểm soát thân trên.',
        difficulty: 'Trung bình',
        bolts: 2,
        baseTier: 1,
        variantPattern: ['B', 'A', 'B'],
        iconKey: 'tricep-dip',
        accent: '#0ea5e9',
        gradient: 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)'
      },
      {
        id: 'upper-posture-30',
        row: 'upper',
        groupId: 'upper',
        name: 'Bền vai & Tư thế đánh tay',
        goalShort: 'Mở ngực chống gù và giữ nhịp đánh tay 90° đường dài.',
        difficulty: 'Mọi cấp độ',
        bolts: 1,
        baseTier: 0,
        variantPattern: ['B', 'B', 'A'],
        iconKey: 'arm-drive',
        accent: '#2563eb',
        gradient: 'linear-gradient(135deg, #0f766e 0%, #0284c7 100%)'
      },

      // Row 2: Core (Purple / Indigo-Blue Gradients)
      {
        id: 'core-back-30',
        row: 'core',
        groupId: 'core',
        name: 'Core vững chống mỏi lưng',
        goalShort: 'Ổn định cột sống thắt lưng, chống sụp dáng km cuối.',
        difficulty: 'Cơ bản → Khá',
        bolts: 2,
        baseTier: 0,
        variantPattern: ['A', 'A', 'B'],
        iconKey: 'plank',
        accent: '#6366f1',
        gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
      },
      {
        id: 'core-abs-30',
        row: 'core',
        groupId: 'core',
        name: 'Cơ bụng săn chắc',
        goalShort: 'Dead Bug, Hollow Body, Leo núi và V-Up tăng tiến 4 tuần.',
        difficulty: 'Trung bình → Cao',
        bolts: 3,
        baseTier: 1,
        variantPattern: ['A', 'B', 'A'],
        iconKey: 'dead-bug',
        accent: '#7c3aed',
        gradient: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)'
      },
      {
        id: 'core-antirot-30',
        row: 'core',
        groupId: 'core',
        name: 'Core chống xoay & Thăng bằng',
        goalShort: 'Side Plank, chạm vai và cơ liên sườn chống lắc hông.',
        difficulty: 'Trung bình',
        bolts: 2,
        baseTier: 1,
        variantPattern: ['B', 'B', 'A'],
        iconKey: 'side-plank',
        accent: '#4f46e5',
        gradient: 'linear-gradient(135deg, #3730a3 0%, #6366f1 100%)'
      },

      // Row 3: Legs & Glutes (Deep Orange / Coral Red Gradients)
      {
        id: 'legs-endurance-30',
        row: 'legs',
        groupId: 'legs',
        name: 'Chân bền bỉ cự ly dài',
        goalShort: 'Sức bền đùi, mông và cơ dép chống chuột rút 21K–42K.',
        difficulty: 'Trung bình',
        bolts: 2,
        baseTier: 1,
        variantPattern: ['A', 'B', 'A'],
        iconKey: 'glute-bridge',
        accent: '#ea580c',
        gradient: 'linear-gradient(135deg, #ea580c 0%, #e11d48 100%)'
      },
      {
        id: 'legs-power-30',
        row: 'legs',
        groupId: 'legs',
        name: 'Lực bật & Tốc độ',
        goalShort: 'Lực đẩy hông, Split Squat nhịp chậm và bật cổ chân.',
        difficulty: 'Nâng cao',
        bolts: 3,
        baseTier: 2,
        variantPattern: ['A', 'A', 'B'],
        iconKey: 'reverse-lunge',
        accent: '#dc2626',
        gradient: 'linear-gradient(135deg, #dc2626 0%, #f97316 100%)'
      },
      {
        id: 'legs-joint-30',
        row: 'legs',
        groupId: 'legs',
        name: 'Ổn định gối & Cổ chân',
        goalShort: 'Cơ mông nhỡ, thăng bằng đơn chân và bảo vệ gân Achilles.',
        difficulty: 'Mọi cấp độ',
        bolts: 1,
        baseTier: 0,
        variantPattern: ['B', 'A', 'B'],
        iconKey: 'calf-raise',
        accent: '#f97316',
        gradient: 'linear-gradient(135deg, #c2410c 0%, #fb7185 100%)'
      }
    ],

    // Generates 30 progressive, non-repetitive days (4 weeks + 2 finish days) with built-in Rest & Recovery
    generate30DayProgram: function (programId) {
      const prog = this.programs30.find((p) => p.id === programId);
      if (!prog) return null;

      const recoveryDays = new Set([4, 11, 18, 25]);
      const restDays = new Set([7, 14, 21, 28]);
      const blocks = [
        { title: 'Tuần 1 • Nền tảng & Kỹ thuật', start: 1, end: 7, tierDelta: 0, setDelta: 0 },
        { title: 'Tuần 2 • Tăng tiến khối lượng', start: 8, end: 14, tierDelta: 0, setDelta: 1 },
        { title: 'Tuần 3 • Nâng cấp biến thể', start: 15, end: 21, tierDelta: 1, setDelta: 0 },
        { title: 'Tuần 4 • Củng cố & Sức mạnh đỉnh', start: 22, end: 28, tierDelta: 2, setDelta: 0 },
        { title: 'Chặng về đích • Tổng kết 30 ngày', start: 29, end: 30, tierDelta: 2, setDelta: 1 }
      ];

      let trainCounter = 0;
      const days = [];

      for (let d = 1; d <= 30; d++) {
        const block = blocks.find((b) => d >= b.start && d <= b.end) || blocks[0];
        const tierIdx = Math.max(0, Math.min(4, prog.baseTier + block.tierDelta));
        const rankId = this.ranks[tierIdx].id;

        if (restDays.has(d)) {
          days.push({
            dayNum: d,
            blockTitle: block.title,
            type: 'rest',
            groupId: null,
            variant: null,
            title: 'Ngày nghỉ hoàn toàn',
            desc: 'Nghỉ ngơi giúp cơ và gân phục hồi, chuẩn bị cho tuần tiến hóa tiếp theo.',
            exercises: []
          });
          continue;
        }

        if (recoveryDays.has(d)) {
          const recVar = d % 2 === 0 ? 'A' : 'B';
          const built = this.getSessionExercises('stretch', recVar, rankId);
          days.push({
            dayNum: d,
            blockTitle: block.title,
            type: 'recovery',
            groupId: 'stretch',
            variant: recVar,
            title: 'Phục hồi & Giãn cơ nhẹ',
            desc: built.focus,
            exercises: built.exercises
          });
          continue;
        }

        const variant = prog.variantPattern[trainCounter % prog.variantPattern.length];
        trainCounter += 1;
        const built = this.getSessionExercises(prog.groupId, variant, rankId);
        const adaptedExercises = built.exercises.map((item) => {
          const sets = Math.max(2, Math.min(4, item.sets + block.setDelta));
          return { ...item, sets };
        });

        const isFinalDay = d === 30;
        days.push({
          dayNum: d,
          blockTitle: block.title,
          type: 'strength',
          groupId: prog.groupId,
          variant,
          title: isFinalDay ? `Thử thách Ngày 30 • ${built.title}` : built.title,
          desc: isFinalDay ? 'Buổi tổng kết 30 ngày — kiểm chứng độ tiến bộ của bạn.' : built.focus,
          exercises: adaptedExercises
        });
      }

      return { ...prog, blocks, days };
    },

    /* =========================================================
       ADAPTIVE ROLLING RUNNING PLAN ENGINE (6–24 WEEKS)
       Safety Valve • Rolling 7-Day Window • 80/20 • RPE/Completion Recalibration
       ========================================================= */
    runGoals: {
      '5k': { id: '5k', label: 'Chạy 5K', short: '5K', distKm: 5, baseLongKm: 5, peakLongKm: 9, defTargetSec: 24 * 60 },
      '10k': { id: '10k', label: 'Chạy 10K', short: '10K', distKm: 10, baseLongKm: 7, peakLongKm: 14, defTargetSec: 50 * 60 },
      '21k': { id: '21k', label: 'Half Marathon (21K)', short: '21K', distKm: 21.1, baseLongKm: 10, peakLongKm: 19, defTargetSec: 110 * 60 },
      '42k': { id: '42k', label: 'Full Marathon (42K)', short: '42K', distKm: 42.2, baseLongKm: 14, peakLongKm: 32, defTargetSec: 235 * 60 }
    },

    planDurationOptions: [6, 8, 12, 16, 20, 24],

    intervalOutcomes: {
      solid: {
        id: 'solid',
        label: 'Hoàn thành trọn vẹn & giữ đều tốc độ',
        short: 'Đủ tổ • Đều tốc độ'
      },
      faded: {
        id: 'faded',
        label: 'Hoàn thành đủ số tổ nhưng hụt sức ở cuối',
        short: 'Đủ tổ • Hụt sức cuối'
      },
      incomplete: {
        id: 'incomplete',
        label: 'Chưa hoàn thành đủ số tổ / Quá nặng',
        short: 'Chưa đủ tổ / Quá nặng'
      }
    },

    formatPaceSec: function (secPerKm) {
      const s = Math.max(180, Math.round(secPerKm));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${String(r).padStart(2, '0')}`;
    },

    toLocalDateISO: function (dateObj) {
      const d = dateObj || new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    },

    parseDateISO: function (iso) {
      const parts = String(iso || '').split('-').map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) return new Date();
      return new Date(parts[0], parts[1] - 1, parts[2]);
    },

    addDaysISO: function (iso, deltaDays) {
      const d = this.parseDateISO(iso);
      d.setDate(d.getDate() + deltaDays);
      return this.toLocalDateISO(d);
    },

    diffDaysISO: function (startISO, endISO) {
      const a = this.parseDateISO(startISO);
      const b = this.parseDateISO(endISO);
      a.setHours(0, 0, 0, 0);
      b.setHours(0, 0, 0, 0);
      return Math.round((b.getTime() - a.getTime()) / 86400000);
    },

    getWeekdayIdxFromISO: function (iso) {
      const jsDay = this.parseDateISO(iso).getDay(); // 0=Sun..6=Sat -> 0=Mon..6=Sun
      return jsDay === 0 ? 6 : jsDay - 1;
    },

    formatShortDateVN: function (iso) {
      const d = this.parseDateISO(iso);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    },

    computeMinimumSafeWeeks: function (config) {
      const goalInfo = this.runGoals[config.goal] || this.runGoals['10k'];
      const km = Math.max(0, Number(config.currentWeeklyKm) || 0);
      const goalType = config.goalType === 'time' ? 'time' : 'finish';
      const currentPaceSec = Math.max(210, Math.min(600, Number(config.currentPaceSec) || 360));
      const targetTimeSec = Number(config.targetTimeSec) || goalInfo.defTargetSec;
      const targetPaceSec = goalType === 'time' ? Math.round(targetTimeSec / goalInfo.distKm) : currentPaceSec;
      const paceGapSec = goalType === 'time' ? currentPaceSec - targetPaceSec : 0; // positive = faster than current

      let minWeeks = 6;
      let reason = '';

      if (goalInfo.id === '5k') {
        minWeeks = 6;
        if (paceGapSec > 50 || (km < 10 && paceGapSec > 25)) {
          minWeeks = 12;
          reason = `Với nền tảng ${km} km/tuần và mục tiêu tốc độ ${this.formatPaceSec(targetPaceSec)}/km, cự ly 5K cần tối thiểu 12 tuần để tăng tốc độ an toàn.`;
        } else if (km < 10 || paceGapSec > 30) {
          minWeeks = 8;
          reason = km < 10
            ? `Với nền tảng ${km} km/tuần hiện tại, cự ly 5K cần tối thiểu 8 tuần để xây sức bền và hạn chế quá tải.`
            : `Mục tiêu pace ${this.formatPaceSec(targetPaceSec)}/km nhanh hơn pace hiện tại khá nhiều — cự ly 5K cần tối thiểu 8 tuần để thích nghi an toàn.`;
        } else {
          reason = `Nền tảng ${km} km/tuần phù hợp để hoàn thành giáo án 5K từ 6 tuần trở lên.`;
        }
      } else if (goalInfo.id === '10k') {
        minWeeks = 8;
        if (km < 15 || paceGapSec > 30) {
          minWeeks = 12;
          reason = km < 15
            ? `Với nền tảng ${km} km/tuần hiện tại, cự ly 10K cần tối thiểu 12 tuần để tăng tải an toàn và hạn chế chấn thương.`
            : `Với mục tiêu pace ${this.formatPaceSec(targetPaceSec)}/km, cự ly 10K cần tối thiểu 12 tuần để phát triển ngưỡng tốc độ bền vững.`;
        } else {
          reason = `Cự ly 10K yêu cầu tối thiểu 8 tuần để phân bổ đủ giai đoạn xây nền và giảm tải.`;
        }
      } else if (goalInfo.id === '21k') {
        minWeeks = 12;
        if (km < 12 && paceGapSec > 30) {
          minWeeks = 20;
          reason = `Với nền tảng ${km} km/tuần và mục tiêu ${this.formatPaceSec(targetPaceSec)}/km, Half Marathon (21K) cần tối thiểu 20 tuần để đảm bảo an toàn gân khớp.`;
        } else if (km < 20 || paceGapSec > 25) {
          minWeeks = 16;
          reason = km < 20
            ? `Với nền tảng ${km} km/tuần hiện tại, cự ly 21K cần tối thiểu 16 tuần để tăng dần quãng đường Long Run an toàn.`
            : `Với mục tiêu thành tích ${this.formatPaceSec(targetPaceSec)}/km, cự ly 21K cần tối thiểu 16 tuần để tối ưu sức bền tốc độ.`;
        } else {
          reason = `Half Marathon (21K) cần tối thiểu 12 tuần để xây đủ nền tảng sức bền đường dài.`;
        }
      } else {
        // 42k
        minWeeks = 16;
        if (km < 15 || (km < 30 && paceGapSec > 25)) {
          minWeeks = 24;
          reason = `Với nền tảng ${km} km/tuần hiện tại, Full Marathon (42K) bắt buộc tối thiểu 24 tuần để hệ cơ – gân thích nghi và phòng chấn thương.`;
        } else if (km < 30) {
          minWeeks = 20;
          reason = `Với nền tảng ${km} km/tuần hiện tại, cự ly 42K cần tối thiểu 20 tuần để tăng tải an toàn và hạn chế chấn thương.`;
        } else if (paceGapSec > 25) {
          minWeeks = 20;
          reason = `Mục tiêu ${this.formatPaceSec(targetPaceSec)}/km ở cự ly 42K cần tối thiểu 20 tuần để hoàn thiện cả sức bền lẫn Race Pace.`;
        } else {
          reason = `Full Marathon (42K) cần tối thiểu 16 tuần để đảm bảo chu kỳ Xây nền – Đỉnh cao – Giảm tải chuẩn khoa học.`;
        }
      }

      return { minWeeks, reason };
    },

    getPhaseForWeek: function (w, totalWeeks, goalType) {
      const clampedW = Math.max(1, Math.min(totalWeeks, w));
      const progress = totalWeeks > 1 ? (clampedW - 1) / (totalWeeks - 1) : 1;
      const taperWeeks = totalWeeks >= 16 ? 2 : 1;

      if (clampedW > totalWeeks - taperWeeks) {
        return {
          phase: 'Giảm tải trước giải (Taper)',
          focus: 'Giảm 30–40% khối lượng giúp đôi chân tươi mới và tích lũy năng lượng cho ngày thi đấu.',
          volFactor: clampedW === totalWeeks ? 0.62 : 0.76,
          isTaper: true,
          qualityType: 'strides'
        };
      }

      if (totalWeeks >= 12 && clampedW % 4 === 0 && clampedW < totalWeeks - taperWeeks) {
        return {
          phase: `Xả tải phục hồi (Deload — Tuần ${clampedW})`,
          focus: 'Giảm ~25% khối lượng để hệ cơ gân hấp thụ bài tập và tránh quá tải tích lũy.',
          volFactor: 0.74,
          isTaper: true,
          qualityType: 'strides'
        };
      }

      if (progress < 0.34) {
        return {
          phase: 'Xây nền (Base)',
          focus: 'Ưu tiên chạy nhẹ hiếu khí (80%), ổn định guồng chân và tăng dần độ bền khớp.',
          volFactor: 0.78 + progress * 0.45,
          isTaper: false,
          qualityType: 'strides'
        };
      }

      if (progress < 0.72) {
        return {
          phase: 'Phát triển (Build)',
          focus: 'Tăng dần Long Run kết hợp bài chạy ngưỡng có kiểm soát theo đúng nguyên tắc 80/20.',
          volFactor: 0.92 + (progress - 0.34) * 0.35,
          isTaper: false,
          qualityType: goalType === 'time' ? (clampedW % 2 === 1 ? 'tempo' : 'interval') : 'tempo'
        };
      }

      return {
        phase: 'Đỉnh cao (Peak)',
        focus: 'Đạt đỉnh sức bền và làm quen nhịp độ thi đấu trước khi bước vào giai đoạn Taper.',
        volFactor: 1.06 + (progress - 0.72) * 0.22,
        isTaper: false,
        qualityType: goalType === 'time' ? (clampedW % 2 === 0 ? 'race' : 'interval') : 'tempo'
      };
    },

    getRoleMapForWeek: function (longRunDay, runsPerWeek) {
      const rel = (offset) => (longRunDay + offset + 7) % 7;
      const roleByDay = new Array(7).fill('rest');
      roleByDay[rel(0)] = 'long';
      roleByDay[rel(1)] = 'rest';
      if (runsPerWeek === 3) {
        roleByDay[rel(2)] = 'crosstrain';
        roleByDay[rel(3)] = 'quality';
        roleByDay[rel(4)] = 'rest';
        roleByDay[rel(5)] = 'easy';
        roleByDay[rel(6)] = 'crosstrain';
      } else if (runsPerWeek === 4) {
        roleByDay[rel(2)] = 'crosstrain';
        roleByDay[rel(3)] = 'quality';
        roleByDay[rel(4)] = 'easy';
        roleByDay[rel(5)] = 'crosstrain';
        roleByDay[rel(6)] = 'easy';
      } else {
        roleByDay[rel(2)] = 'easy';
        roleByDay[rel(3)] = 'quality';
        roleByDay[rel(4)] = 'easy';
        roleByDay[rel(5)] = 'crosstrain';
        roleByDay[rel(6)] = 'recovery_run';
      }
      return roleByDay;
    },

    buildSinglePlanDay: function (config, dateISO, weekNum, adaptive) {
      const weeksCount = Math.max(6, Math.min(24, Number(config.durationWeeks) || 12));
      const runsPerWeek = [3, 4, 5].includes(Number(config.runsPerWeek)) ? Number(config.runsPerWeek) : 4;
      const goalInfo = this.runGoals[config.goal] || this.runGoals['10k'];
      const goalType = config.goalType === 'time' ? 'time' : 'finish';
      const currentWeeklyKm = Math.max(5, Math.min(120, Number(config.currentWeeklyKm) || 20));
      const currentPaceSec = Math.max(210, Math.min(600, Number(config.currentPaceSec) || 360));
      const targetTimeSec = Number(config.targetTimeSec) || goalInfo.defTargetSec;
      const targetPaceSec = goalType === 'time' ? Math.round(targetTimeSec / goalInfo.distKm) : currentPaceSec;
      const longRunDay = Number.isInteger(Number(config.longRunDay)) ? Number(config.longRunDay) : 6;

      const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
      const dIdx = this.getWeekdayIdxFromISO(dateISO);
      const dayName = dayNames[dIdx];
      const roleByDay = this.getRoleMapForWeek(longRunDay, runsPerWeek);
      const role = roleByDay[dIdx];
      const ph = this.getPhaseForWeek(weekNum, weeksCount, goalType);

      const ad = adaptive || { mode: 'steady', volumeFactor: 1, downgradeQuality: false, paceShiftSec: 0 };
      const fmt = this.formatPaceSec;
      const shift = ad.paceShiftSec || 0;

      let paces;
      let paceRanges;
      if (goalType === 'finish') {
        paceRanges = {
          easy: { low: currentPaceSec + 20 + shift, high: currentPaceSec + 40 + shift },
          long: { low: currentPaceSec + 25 + shift, high: currentPaceSec + 45 + shift },
          tempo: { low: currentPaceSec + 5 + shift, high: currentPaceSec + 15 + shift },
          interval: { low: currentPaceSec - 5 + shift, high: currentPaceSec + 5 + shift },
          race: { low: currentPaceSec + 10 + shift, high: currentPaceSec + 20 + shift }
        };
        paces = {
          easy: `${fmt(paceRanges.easy.low)}–${fmt(paceRanges.easy.high)}/km (RPE 3–4)`,
          long: `${fmt(paceRanges.long.low)}–${fmt(paceRanges.long.high)}/km (RPE 4)`,
          tempo: `${fmt(paceRanges.tempo.low)}–${fmt(paceRanges.tempo.high)}/km (RPE 5–6)`,
          interval: `${fmt(paceRanges.interval.low)}–${fmt(paceRanges.interval.high)}/km (RPE 6–7)`,
          race: `${fmt(currentPaceSec + 15 + shift)}/km`
        };
      } else {
        const easyLow = Math.max(targetPaceSec + 45, currentPaceSec + 15) + shift;
        const easyHigh = easyLow + 25;
        paceRanges = {
          easy: { low: easyLow, high: easyHigh },
          long: { low: easyLow + 5, high: easyHigh + 10 },
          tempo: { low: Math.max(195, targetPaceSec - 5 + shift), high: targetPaceSec + 10 + shift },
          interval: { low: Math.max(185, targetPaceSec - 25 + shift), high: Math.max(195, targetPaceSec - 12 + shift) },
          race: { low: Math.max(195, targetPaceSec - 5 + shift), high: targetPaceSec + 5 + shift }
        };
        paces = {
          easy: `${fmt(paceRanges.easy.low)}–${fmt(paceRanges.easy.high)}/km (RPE 3–4)`,
          long: `${fmt(paceRanges.long.low)}–${fmt(paceRanges.long.high)}/km (RPE 4–5)`,
          tempo: `${fmt(paceRanges.tempo.low)}–${fmt(paceRanges.tempo.high)}/km (RPE 7–8)`,
          interval: `${fmt(paceRanges.interval.low)}–${fmt(paceRanges.interval.high)}/km (RPE 8–9)`,
          race: `${fmt(targetPaceSec + shift)}/km (Race Pace)`
        };
      }
      const midPace = (r) => Math.max(180, Math.min(659, Math.round((r.low + r.high) / 2)));

      const roundHalf = (n) => Math.max(2.5, Math.round(n * 2) / 2);
      const baseEasyKm = Math.max(3, Math.min(12, (currentWeeklyKm * 0.6) / Math.max(2, runsPerWeek - 1)));
      const ratio = weeksCount > 1 ? (Math.min(weeksCount, weekNum) - 1) / (weeksCount - 1) : 1;
      const volMult = Math.min(1.1, Math.max(0.75, ad.volumeFactor || 1));

      const easyKm = roundHalf(baseEasyKm * ph.volFactor * volMult);
      const startLong = Math.max(goalInfo.baseLongKm, Math.min(goalInfo.peakLongKm * 0.7, currentWeeklyKm * 0.35));
      const longKm = roundHalf((startLong + (goalInfo.peakLongKm - startLong) * Math.min(1, ratio * 1.12)) * (ph.isTaper ? 0.68 : 1) * volMult);
      const qualityKm = roundHalf(Math.max(3.5, easyKm * 1.05));

      if (role === 'long') {
        return {
          dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: false, isQuality: false, isSpeedwork: false,
          runKind: 'Long Run',
          title: `Chạy dài ${longKm} km`, targetKm: longKm, pace: paces.long,
          targetPaceLowSec: paceRanges.long.low, targetPaceHighSec: paceRanges.long.high, defaultPaceSec: midPace(paceRanges.long),
          cue: ad.mode === 'reduce'
            ? 'Giảm nhẹ quãng đường để phục hồi: ưu tiên giữ nhịp chậm đều và không cố đẩy tốc độ.'
            : 'Giữ nhịp chậm ổn định từ đầu, tiếp nước đều và giữ dáng chạy thẳng ở km cuối.',
          adaptedNote: ad.mode === 'reduce' ? 'Đã giảm tải nhẹ' : ad.mode === 'boost' ? 'Tăng nhẹ an toàn' : ''
        };
      }

      if (role === 'easy' || role === 'recovery_run') {
        const km = role === 'recovery_run' ? roundHalf(easyKm * 0.75) : easyKm;
        return {
          dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: true, isQuality: false, isSpeedwork: false,
          runKind: role === 'recovery_run' ? 'Phục hồi nhẹ' : 'Chạy nhẹ (Easy)',
          title: role === 'recovery_run' ? `Chạy thả lỏng ${km} km` : `Chạy nhẹ ${km} km`,
          targetKm: km, pace: paces.easy,
          targetPaceLowSec: paceRanges.easy.low, targetPaceHighSec: paceRanges.easy.high, defaultPaceSec: midPace(paceRanges.easy),
          cue: 'Chạy thoải mái có thể trò chuyện trọn câu, bước chân nhẹ nhàng.',
          adaptedNote: ad.mode === 'reduce' ? 'Giảm tải phục hồi' : ''
        };
      }

      if (role === 'quality') {
        if (ad.downgradeQuality) {
          return {
            dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: true, isQuality: false, isSpeedwork: false,
            runKind: 'Phục hồi (Thích ứng)',
            title: `Chạy phục hồi ${easyKm} km`, targetKm: easyKm, pace: paces.easy,
            targetPaceLowSec: paceRanges.easy.low, targetPaceHighSec: paceRanges.easy.high, defaultPaceSec: midPace(paceRanges.easy),
            cue: 'Buổi tốc độ đã được tự động chuyển sang chạy nhẹ phục hồi để tránh quá tải.',
            adaptedNote: 'Đã chuyển từ bài nặng'
          };
        }
        if (goalType === 'finish' || ph.qualityType === 'strides') {
          return {
            dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: true, isQuality: false, isSpeedwork: true,
            runKind: 'Easy + Strides',
            title: `Chạy nhẹ ${easyKm} km + 4×80m Strides`, targetKm: easyKm, pace: paces.easy,
            targetPaceLowSec: paceRanges.easy.low, targetPaceHighSec: paceRanges.easy.high, defaultPaceSec: midPace(paceRanges.easy),
            cue: 'Cuối buổi chạy nhẹ, tăng tốc mượt 4 lượt 80m (đi bộ nghỉ 60s) để mở guồng chân.',
            adaptedNote: ad.mode === 'boost' ? 'Tăng nhẹ an toàn' : ''
          };
        }
        if (ph.qualityType === 'race') {
          return {
            dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: false, isQuality: true, isSpeedwork: false,
            runKind: 'Race Pace',
            title: `Chạy nhịp mục tiêu ${qualityKm} km`, targetKm: qualityKm, pace: paces.race,
            targetPaceLowSec: paceRanges.race.low, targetPaceHighSec: paceRanges.race.high, defaultPaceSec: midPace(paceRanges.race),
            cue: 'Khởi động 1.5km nhẹ, chạy đúng Race Pace ở đoạn chính rồi thả lỏng 1km cuối.',
            adaptedNote: ad.mode === 'boost' ? 'Tăng nhẹ tốc độ' : ''
          };
        }
        if (ph.qualityType === 'tempo') {
          return {
            dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: false, isQuality: true, isSpeedwork: false,
            runKind: 'Tempo Run',
            title: `Tempo Run ${qualityKm} km`, targetKm: qualityKm, pace: paces.tempo,
            targetPaceLowSec: paceRanges.tempo.low, targetPaceHighSec: paceRanges.tempo.high, defaultPaceSec: midPace(paceRanges.tempo),
            cue: 'Khởi động 1.5km nhẹ, giữ ngưỡng Tempo đều đặn không bứt tốc sớm.',
            adaptedNote: ad.mode === 'boost' ? 'Tăng nhẹ an toàn' : ''
          };
        }
        return {
          dateISO, dayIndex: dIdx, dayName, weekNum, type: 'run', role, isEasy: false, isQuality: true, isSpeedwork: true,
          runKind: 'Interval',
          title: `Interval ${qualityKm} km (6×400m)`, targetKm: qualityKm, pace: paces.interval,
          targetPaceLowSec: paceRanges.interval.low, targetPaceHighSec: paceRanges.interval.high, defaultPaceSec: midPace(paceRanges.interval),
          cue: 'Chạy nhanh có kiểm soát từng tổ 400m, đi bộ hoặc chạy cực chậm 90s giữa tổ.',
          adaptedNote: ad.mode === 'boost' ? 'Tăng nhẹ tốc độ' : ''
        };
      }

      if (role === 'crosstrain') {
        return {
          dateISO, dayIndex: dIdx, dayName, weekNum, type: 'crosstrain', role,
          title: 'Tập bổ trợ',
          desc: 'Tự chọn lộ trình Tay, Core hoặc Chân phù hợp ở mục Tập ngay.'
        };
      }

      return {
        dateISO, dayIndex: dIdx, dayName, weekNum, type: 'rest', role,
        title: 'Ngày nghỉ hoàn toàn',
        desc: 'Nghỉ ngơi giúp hệ cơ – gân phục hồi và hấp thụ khối lượng chạy.'
      };
    },

    evaluateAdaptiveState: function (plan, todayISO) {
      const config = plan.config;
      const startISO = plan.startDateISO || todayISO;
      const dayLogs = plan.dayLogs || {};
      const daysElapsed = Math.max(0, this.diffDaysISO(startISO, todayISO));
      const scanDays = Math.min(daysElapsed, 168); // cap 24 weeks

      const pastRunEvents = [];
      const pastHistory = [];

      // Walk from startISO up to todayISO (inclusive for completed today)
      for (let i = 0; i <= scanDays; i++) {
        const dISO = this.addDaysISO(startISO, i);
        const wNum = Math.floor(i / 7) + 1;
        const baseDay = this.buildSinglePlanDay(config, dISO, wNum, { mode: 'steady', volumeFactor: 1, downgradeQuality: false, paceShiftSec: 0 });
        const log = dayLogs[dISO];
        const isPast = dISO < todayISO;

        if (baseDay.type === 'run') {
          if (log && log.status === 'done') {
            const pct = baseDay.targetKm > 0 ? (Number(log.actualKm) || 0) / baseDay.targetKm : 1;
            const evt = {
              dateISO: dISO,
              dayName: baseDay.dayName,
              weekNum: wNum,
              status: 'done',
              title: log.title || baseDay.title,
              runKind: log.runKind || baseDay.runKind,
              isEasy: baseDay.isEasy,
              isSpeedwork: typeof log.isSpeedwork === 'boolean' ? log.isSpeedwork : Boolean(baseDay.isSpeedwork),
              plannedKm: log.plannedKm || baseDay.targetKm,
              actualKm: Number(log.actualKm) || 0,
              completionRatio: pct,
              avgPaceSec: Number.isFinite(Number(log.avgPaceSec)) ? Number(log.avgPaceSec) : null,
              targetPaceLowSec: log.targetPaceLowSec || baseDay.targetPaceLowSec || 360,
              targetPaceHighSec: log.targetPaceHighSec || baseDay.targetPaceHighSec || 400,
              intervalOutcome: log.intervalOutcome || null,
              fastestKmPace: log.fastestKmPace || '',
              rpe: Number(log.rpe) || 5,
              xpEarned: Number(log.xpEarned) || 0,
              note: log.note || ''
            };
            pastRunEvents.push(evt);
            pastHistory.push(evt);
          } else if (isPast) {
            const evt = {
              dateISO: dISO,
              dayName: baseDay.dayName,
              weekNum: wNum,
              status: 'missed',
              title: baseDay.title,
              runKind: baseDay.runKind,
              isEasy: baseDay.isEasy,
              plannedKm: baseDay.targetKm,
              actualKm: 0,
              completionRatio: 0,
              rpe: null
            };
            pastRunEvents.push(evt);
            pastHistory.push(evt);
          }
        } else if (baseDay.type === 'crosstrain' && (isPast || (log && log.status === 'done'))) {
          pastHistory.push({
            dateISO: dISO,
            dayName: baseDay.dayName,
            weekNum: wNum,
            status: log && log.status === 'done' ? 'cross_done' : 'cross_missed',
            title: 'Tập bổ trợ',
            runKind: 'Bổ trợ'
          });
        }
      }

      // Also include any runs/cross-training completed early within the upcoming 7-day rolling window
      Object.keys(dayLogs)
        .filter((dISO) => dISO > todayISO && dayLogs[dISO] && dayLogs[dISO].status === 'done')
        .sort()
        .forEach((dISO) => {
          const log = dayLogs[dISO];
          const dayOffset = Math.max(0, this.diffDaysISO(startISO, dISO));
          const wNum = Math.floor(dayOffset / 7) + 1;
          const baseDay = this.buildSinglePlanDay(config, dISO, wNum, { mode: 'steady', volumeFactor: 1, downgradeQuality: false, paceShiftSec: 0 });
          if (log.type === 'run' || baseDay.type === 'run') {
            const planned = Number(log.plannedKm) || baseDay.targetKm || 5;
            const actual = Number(log.actualKm) || 0;
            const evt = {
              dateISO: dISO,
              dayName: baseDay.dayName,
              weekNum: wNum,
              status: 'done',
              title: log.title || baseDay.title,
              runKind: log.runKind || baseDay.runKind,
              isEasy: baseDay.isEasy,
              isSpeedwork: typeof log.isSpeedwork === 'boolean' ? log.isSpeedwork : Boolean(baseDay.isSpeedwork),
              plannedKm: planned,
              actualKm: actual,
              completionRatio: planned > 0 ? actual / planned : 1,
              avgPaceSec: Number.isFinite(Number(log.avgPaceSec)) ? Number(log.avgPaceSec) : null,
              targetPaceLowSec: log.targetPaceLowSec || baseDay.targetPaceLowSec || 360,
              targetPaceHighSec: log.targetPaceHighSec || baseDay.targetPaceHighSec || 400,
              intervalOutcome: log.intervalOutcome || null,
              fastestKmPace: log.fastestKmPace || '',
              rpe: Number(log.rpe) || 5,
              xpEarned: Number(log.xpEarned) || 0,
              note: log.note || ''
            };
            pastRunEvents.push(evt);
            pastHistory.push(evt);
          } else if (log.type === 'crosstrain') {
            pastHistory.push({
              dateISO: dISO,
              dayName: baseDay.dayName,
              weekNum: wNum,
              status: 'cross_done',
              title: 'Tập bổ trợ',
              runKind: 'Bổ trợ'
            });
          }
        });

      // Inspect most recent 3–4 run events
      const recent = pastRunEvents.slice(-4);
      const lastEvent = recent[recent.length - 1] || null;
      const lastTwo = recent.slice(-2);
      const recentCompleted = recent.filter((e) => e.status === 'done');
      const lastCompleted = recentCompleted[recentCompleted.length - 1] || null;

      let consecutiveMisses = 0;
      for (let i = pastRunEvents.length - 1; i >= 0; i--) {
        if (pastRunEvents[i].status === 'missed') consecutiveMisses += 1;
        else break;
      }

      const lowCompletion = lastCompleted && lastCompleted.completionRatio < 0.7;
      const highRpeOnEasy = lastCompleted && lastCompleted.isEasy && !lastCompleted.isSpeedwork && lastCompleted.rpe >= 8;
      const extremeFatigue = lastCompleted && lastCompleted.rpe >= 9;
      const paceMuchSlower =
        lastCompleted &&
        !lastCompleted.isSpeedwork &&
        Number.isFinite(lastCompleted.avgPaceSec) &&
        lastCompleted.avgPaceSec > (lastCompleted.targetPaceHighSec || 400) + 15;
      const slowPaceWithHighRpe = paceMuchSlower && lastCompleted.rpe >= 8;
      const speedworkOverload =
        lastCompleted &&
        lastCompleted.isSpeedwork &&
        (lastCompleted.intervalOutcome === 'incomplete' ||
          (lastCompleted.intervalOutcome === 'faded' && lastCompleted.rpe >= 9));

      const steadyStrongResponse =
        lastCompleted &&
        !lastCompleted.isSpeedwork &&
        lastCompleted.completionRatio >= 0.95 &&
        lastCompleted.rpe <= 4 &&
        Number.isFinite(lastCompleted.avgPaceSec) &&
        lastCompleted.avgPaceSec <= (lastCompleted.targetPaceLowSec || 360) + 5;

      let mode = 'steady';
      let volumeFactor = 1.0;
      let downgradeQuality = false;
      let paceShiftSec = 0;
      let statusLabel = 'Đúng tiến độ';
      let bannerText = '';

      if (consecutiveMisses >= 2 || lowCompletion || speedworkOverload || slowPaceWithHighRpe || highRpeOnEasy || extremeFatigue) {
        mode = 'reduce';
        volumeFactor = 0.85;
        downgradeQuality = true;
        paceShiftSec = 12;
        statusLabel = 'Giảm tải phục hồi';
        if (consecutiveMisses >= 2) {
          bannerText = `Bạn đã bỏ lỡ ${consecutiveMisses} buổi chạy gần đây. Giáo án 7 ngày tới đã giảm nhẹ 15% khối lượng và chuyển bài nặng sang chạy phục hồi để bạn quay lại an toàn.`;
        } else if (speedworkOverload) {
          bannerText = 'Buổi biến tốc gần nhất có dấu hiệu quá tải — giáo án 7 ngày tới đã nới nhẹ cường độ và chuyển buổi chất lượng gần nhất sang chạy nhẹ phục hồi.';
        } else if (slowPaceWithHighRpe) {
          bannerText = `Pace thực tế (${this.formatPaceSec(lastCompleted.avgPaceSec)}/km) chậm hơn ngưỡng khuyến nghị kèm RPE cao (${lastCompleted.rpe}/10). Giáo án 7 ngày tới đã giảm 15% khối lượng để tránh quá tải.`;
        } else if (highRpeOnEasy || extremeFatigue) {
          bannerText = 'Mức độ gắng sức (RPE) gần đây ở ngưỡng cao. Giáo án 7 ngày tới đã được giảm nhẹ cường độ và chuyển bài tốc độ sang chạy phục hồi.';
        } else {
          bannerText = 'Quãng đường hoàn thành gần đây dưới 70% mục tiêu. Giáo án 7 ngày tới đã tự động giảm 15% khối lượng để tránh quá tải.';
        }
      } else if (
        steadyStrongResponse ||
        (lastTwo.length >= 2 &&
          lastTwo.every((e) => e.status === 'done' && e.completionRatio >= 0.95 && e.rpe <= 4 && e.intervalOutcome !== 'incomplete' && e.intervalOutcome !== 'faded'))
      ) {
        mode = 'boost';
        volumeFactor = 1.07; // strictly <= +10% weekly increase
        downgradeQuality = false;
        paceShiftSec = -5;
        statusLabel = 'Tăng nhẹ tiến độ';
        bannerText = steadyStrongResponse
          ? `Pace thực tế (${this.formatPaceSec(lastCompleted.avgPaceSec)}/km) vượt ngưỡng với RPE nhẹ (${lastCompleted.rpe}/10). Giáo án 7 ngày tới được nhích nhẹ 7% khối lượng trong ngưỡng an toàn.`
          : 'Bạn đang hoàn thành rất tốt với mức gắng sức nhẹ (RPE 1–4). Giáo án 7 ngày tới được tăng nhẹ 7% khối lượng và nhích nhẹ nhịp độ trong ngưỡng an toàn.';
      } else if (lastEvent) {
        mode = 'steady';
        volumeFactor = 1.0;
        statusLabel = 'Đúng tiến độ';
        bannerText = lastCompleted && lastCompleted.isSpeedwork && lastCompleted.intervalOutcome === 'solid'
          ? 'Các tổ tốc độ hoàn thành trọn vẹn và đều nhịp — giáo án 7 ngày tới giữ đúng lộ trình tăng tiến.'
          : 'Tiến độ và mức độ gắng sức đang ổn định — giáo án 7 ngày tới tiếp tục tăng tiến theo đúng nguyên tắc 80/20.';
      }

      const doneRunsCount = pastRunEvents.filter((e) => e.status === 'done').length;

      return {
        mode,
        volumeFactor,
        downgradeQuality,
        paceShiftSec,
        statusLabel,
        bannerText,
        doneRunsCount,
        pastHistory: pastHistory.reverse()
      };
    },

    generateRolling7DayPlan: function (plan, todayISOOverride) {
      const config = plan.config;
      const todayISO = todayISOOverride || this.toLocalDateISO(new Date());
      const startISO = plan.startDateISO || todayISO;
      const weeksCount = Math.max(6, Math.min(24, Number(config.durationWeeks) || 12));
      const runsPerWeek = [3, 4, 5].includes(Number(config.runsPerWeek)) ? Number(config.runsPerWeek) : 4;
      const goalInfo = this.runGoals[config.goal] || this.runGoals['10k'];
      const goalType = config.goalType === 'time' ? 'time' : 'finish';
      const currentPaceSec = Math.max(210, Math.min(600, Number(config.currentPaceSec) || 360));
      const targetTimeSec = Number(config.targetTimeSec) || goalInfo.defTargetSec;
      const targetPaceSec = goalType === 'time' ? Math.round(targetTimeSec / goalInfo.distKm) : currentPaceSec;
      const longRunDay = Number.isInteger(Number(config.longRunDay)) ? Number(config.longRunDay) : 6;
      const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];

      const daysSinceStart = Math.max(0, this.diffDaysISO(startISO, todayISO));
      const currentWeekNum = Math.min(weeksCount, Math.floor(daysSinceStart / 7) + 1);
      const currentPhase = this.getPhaseForWeek(currentWeekNum, weeksCount, goalType);
      const adaptive = this.evaluateAdaptiveState(plan, todayISO);

      const rollingDays = [];
      for (let offset = 0; offset < 7; offset++) {
        const dISO = this.addDaysISO(todayISO, offset);
        const wNum = Math.min(weeksCount, Math.floor(Math.max(0, this.diffDaysISO(startISO, dISO)) / 7) + 1);
        const dayObj = this.buildSinglePlanDay(config, dISO, wNum, adaptive);
        const dateTag = offset === 0
          ? `Hôm nay • ${this.formatShortDateVN(dISO)}`
          : offset === 1
          ? `Ngày mai • ${this.formatShortDateVN(dISO)}`
          : `${dayObj.dayName} • ${this.formatShortDateVN(dISO)}`;
        rollingDays.push({ ...dayObj, offset, dateTag });
      }

      const totalWindowKm = Number(rollingDays.reduce((s, d) => s + (d.targetKm || 0), 0).toFixed(1));
      const estimatedTotalRuns = weeksCount * runsPerWeek;

      return {
        goalId: goalInfo.id,
        goalLabel: goalType === 'time'
          ? `${goalInfo.label} • Mục tiêu ${this.formatPaceSec(targetPaceSec)}/km`
          : `${goalInfo.label} • Hoàn thành khỏe mạnh`,
        goalType,
        longRunDayName: dayNames[longRunDay],
        runsPerWeek,
        durationWeeks: weeksCount,
        currentWeekNum,
        phase: currentPhase.phase,
        focus: currentPhase.focus,
        isDeload: currentPhase.isTaper,
        todayISO,
        startDateISO: startISO,
        totalWindowKm,
        doneRunsCount: adaptive.doneRunsCount,
        estimatedTotalRuns,
        adaptive,
        rollingDays
      };
    },

    planGoals: {
      injury: {
        id: 'injury',
        label: 'Phòng chấn thương & Ổn định khớp',
        short: 'Phòng chấn thương',
        desc: 'Ưu tiên thăng bằng 1 chân, cơ mông nhỡ, cổ chân và core chống xoay.'
      },
      marathon: {
        id: 'marathon',
        label: 'Sức bền cơ bắp cự ly dài (21K–42K)',
        short: 'Sức bền 21K–42K',
        desc: 'Ưu tiên sức bền hông, giữ tĩnh cơ lõi và chống mỏi ở những km cuối.'
      },
      speed: {
        id: 'speed',
        label: 'Tốc độ & Lực bật (5K–10K)',
        short: 'Tốc độ 5K–10K',
        desc: 'Ưu tiên sức mạnh đẩy hông, đánh tay tốc độ và bật cổ chân nhẹ theo trình độ.'
      },
      balanced: {
        id: 'balanced',
        label: 'Core & Thể lực toàn thân cân bằng',
        short: 'Toàn thân cân bằng',
        desc: 'Phát triển đồng đều cơ lõi, thân dưới, thân trên và độ linh hoạt.'
      }
    },

    planStyles: {
      circuit: { id: 'circuit', label: 'Gọn nhanh (15–20 phút)', desc: 'Nghỉ ngắn dạng mạch Circuit, tối ưu thời gian.', restOverride: 15, addStretch: false },
      tempo: { id: 'tempo', label: 'Chuẩn kỹ thuật & Tempo (25–30 phút)', desc: 'Tập chậm kiểm soát nhịp độ, nghỉ đủ giữa các hiệp.', restOverride: 30, addStretch: false },
      balanced: { id: 'balanced', label: 'Cân bằng kèm giãn cơ (20–25 phút)', desc: 'Sức mạnh vừa đủ kèm 1 bài giãn cơ thả lỏng cuối buổi.', restOverride: 20, addStretch: true }
    },

    planBaseLevels: {
      beginner: { id: 'beginner', label: 'Mới bắt đầu bổ trợ', baseTier: 0, desc: 'Ưu tiên kỹ thuật chuẩn và làm quen chuyển động.' },
      familiar: { id: 'familiar', label: 'Đã quen tập cơ bản', baseTier: 1, desc: 'Đã tập plank, squat, lunge cơ bản đều đặn.' },
      solid: { id: 'solid', label: 'Thể lực nền tốt', baseTier: 2, desc: 'Sẵn sàng nâng cấp biến thể đơn chân và nhịp chậm.' }
    },

    // Periodized 4 / 8 / 12-Week Sports-Science Plan Generator (100% Calisthenics)
    generatePeriodizedPlan: function (config) {
      const weeksCount = [4, 8, 12].includes(Number(config.durationWeeks)) ? Number(config.durationWeeks) : 8;
      const daysPerWeek = [2, 3, 4].includes(Number(config.daysPerWeek)) ? Number(config.daysPerWeek) : 3;
      const goalId = this.planGoals[config.goal] ? config.goal : 'balanced';
      const styleInfo = this.planStyles[config.style] || this.planStyles.balanced;
      const baseInfo = this.planBaseLevels[config.baseLevel] || this.planBaseLevels.beginner;
      const baseTier = baseInfo.baseTier;
      const activeInjuries = (config.injuries || []).filter((id) => id !== 'none');

      // Determine phase metadata for a given 1-indexed week
      function getWeekPhase(w, total) {
        if (total === 4) {
          if (w === 1) return { phase: 'Nền tảng & Kỹ thuật', focus: 'Chuẩn hóa tư thế, kiểm soát nhịp thở và cảm nhận nhóm cơ.', tierDelta: 0, setDelta: 0, isDeload: false };
          if (w === 2) return { phase: 'Tăng tiến khối lượng', focus: 'Tăng thêm hiệp tập để xây sức bền cơ bắp nền tảng.', tierDelta: 0, setDelta: 1, isDeload: false };
          if (w === 3) return { phase: 'Nâng cấp biến thể', focus: 'Mở khóa biến thể Calisthenics khó hơn để kích thích thích nghi.', tierDelta: 1, setDelta: 0, isDeload: false };
          return { phase: 'Củng cố & Xả tải nhẹ (Deload)', focus: 'Giảm 35% khối lượng giúp cơ gân phục hồi hoàn toàn.', tierDelta: 0, setDelta: -1, isDeload: true };
        }
        if (total === 8) {
          if (w === 1) return { phase: 'Giai đoạn Nền tảng', focus: 'Thiết lập kỹ thuật chuẩn và ổn định khớp trước khi tăng tải.', tierDelta: 0, setDelta: 0, isDeload: false };
          if (w === 2) return { phase: 'Giai đoạn Nền tảng', focus: 'Tăng nhẹ số hiệp trên nền kỹ thuật đã ổn định.', tierDelta: 0, setDelta: 1, isDeload: false };
          if (w === 3) return { phase: 'Phát triển sức mạnh', focus: 'Nâng cấp sang biến thể khó hơn theo mục tiêu đã chọn.', tierDelta: 1, setDelta: 0, isDeload: false };
          if (w <= 5) return { phase: 'Phát triển sức mạnh', focus: 'Tích lũy khối lượng sức mạnh ổn định và kiểm soát nhịp độ.', tierDelta: 1, setDelta: 1, isDeload: false };
          if (w === 6) return { phase: 'Giai đoạn Đỉnh cao', focus: 'Mở khóa biến thể nâng cao tối ưu hiệu suất chạy bộ.', tierDelta: 2, setDelta: 0, isDeload: false };
          if (w === 7) return { phase: 'Giai đoạn Đỉnh cao', focus: 'Tuần tải cao nhất trước khi bước vào tuần xả tải.', tierDelta: 2, setDelta: 1, isDeload: false };
          return { phase: 'Tuần Xả tải (Deload)', focus: 'Giảm 35–40% khối lượng để cơ gân phục hồi và siêu bù trừ.', tierDelta: 1, setDelta: -1, isDeload: true };
        }
        // 12 weeks: 3 x 4-week mesocycles, with W4, W8, W12 as Deload
        const cycle = Math.ceil(w / 4); // 1, 2, 3
        const pos = ((w - 1) % 4) + 1; // 1..4
        if (pos === 4) {
          return {
            phase: `Tuần Xả tải — Chu kỳ ${cycle} (Deload)`,
            focus: 'Giảm 35–40% khối lượng để tránh quá tải và sẵn sàng cho chu kỳ tiếp theo.',
            tierDelta: Math.max(0, cycle - 1),
            setDelta: -1,
            isDeload: true
          };
        }
        if (cycle === 1) {
          return {
            phase: 'Chu kỳ 1 • Nền tảng & Kỹ thuật',
            focus: pos === 1 ? 'Làm quen nhịp độ và kiểm soát trục cơ thể.' : pos === 2 ? 'Tăng thêm 1 hiệp để củng cố sức bền nền.' : 'Bắt đầu nâng cấp biến thể cho các nhóm cơ chính.',
            tierDelta: pos === 3 ? 1 : 0,
            setDelta: pos === 2 ? 1 : 0,
            isDeload: false
          };
        }
        if (cycle === 2) {
          return {
            phase: 'Chu kỳ 2 • Phát triển sức mạnh',
            focus: pos === 1 ? 'Mở khóa biến thể đơn chân và core nâng cao.' : 'Duy trì biến thể khó kết hợp tăng tải có kiểm soát.',
            tierDelta: 1,
            setDelta: pos >= 2 ? 1 : 0,
            isDeload: false
          };
        }
        return {
          phase: 'Chu kỳ 3 • Đỉnh cao theo mục tiêu',
          focus: pos === 1 ? 'Tiến hóa lên biến thể Calisthenics cấp cao nhất phù hợp.' : 'Hoàn thiện sức mạnh tối đa và độ ổn định tốc độ.',
          tierDelta: 2,
          setDelta: pos >= 2 ? 1 : 0,
          isDeload: false
        };
      }

      // Build customized exercises for a strength/recovery day in a specific week
      const buildDayExercises = (groupId, variant, phaseInfo) => {
        const tierIdx = Math.max(0, Math.min(4, baseTier + phaseInfo.tierDelta));
        const rankId = this.ranks[tierIdx].id;
        const session = this.getSessionExercises(groupId, variant, rankId);

        const adapted = session.exercises.map((item) => {
          let sets = item.sets + phaseInfo.setDelta;
          if (phaseInfo.isDeload) {
            sets = Math.max(1, Math.round(item.sets * 0.65));
          } else {
            sets = Math.max(2, Math.min(4, sets));
          }
          let durationSec = item.durationSec;
          if (item.type === 'time' && phaseInfo.isDeload) {
            durationSec = Math.max(20, Math.round(item.durationSec * 0.75));
          }
          const restSec = groupId === 'stretch' ? 10 : styleInfo.restOverride;
          return { ...item, sets, durationSec, restSec };
        });

        // If style is 'balanced' and this is a strength session, add 1 cooldown stretch at the end
        if (styleInfo.addStretch && groupId !== 'stretch') {
          const cool = this.getSessionExercises('stretch', variant, rankId).exercises[0];
          if (cool) adapted.push({ ...cool, sets: 1, restSec: 10 });
        }

        return { title: session.title, focus: session.focus, exercises: adapted };
      };

      // Map weekly 7-day template respecting 48h legs recovery & mandatory rest days
      const getSlotOrder = () => {
        if (goalId === 'injury') {
          return daysPerWeek === 2
            ? [{ g: 'legs', v: 'B' }, { g: 'core', v: 'B' }]
            : daysPerWeek === 3
              ? [{ g: 'legs', v: 'B' }, { g: 'core', v: 'B' }, { g: 'legs', v: 'A' }]
              : [{ g: 'legs', v: 'B' }, { g: 'core', v: 'B' }, { g: 'legs', v: 'A' }, { g: 'core', v: 'A' }];
        }
        if (goalId === 'marathon') {
          return daysPerWeek === 2
            ? [{ g: 'core', v: 'A' }, { g: 'legs', v: 'A' }]
            : daysPerWeek === 3
              ? [{ g: 'core', v: 'A' }, { g: 'legs', v: 'A' }, { g: 'core', v: 'B' }]
              : [{ g: 'legs', v: 'A' }, { g: 'core', v: 'A' }, { g: 'legs', v: 'B' }, { g: 'upper', v: 'A' }];
        }
        if (goalId === 'speed') {
          return daysPerWeek === 2
            ? [{ g: 'legs', v: 'A' }, { g: 'upper', v: 'A' }]
            : daysPerWeek === 3
              ? [{ g: 'legs', v: 'A' }, { g: 'core', v: 'A' }, { g: 'upper', v: 'A' }]
              : [{ g: 'legs', v: 'A' }, { g: 'upper', v: 'A' }, { g: 'legs', v: 'B' }, { g: 'core', v: 'B' }];
        }
        // balanced
        return daysPerWeek === 2
          ? [{ g: 'core', v: 'A' }, { g: 'legs', v: 'A' }]
          : daysPerWeek === 3
            ? [{ g: 'core', v: 'A' }, { g: 'legs', v: 'A' }, { g: 'upper', v: 'A' }]
            : [{ g: 'legs', v: 'A' }, { g: 'core', v: 'A' }, { g: 'legs', v: 'B' }, { g: 'upper', v: 'B' }];
      };

      const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
      const slots = getSlotOrder();

      // Day indices for strength sessions (strictly guaranteeing >= 48h between Legs & mandatory rest days)
      const strengthDayMap =
        daysPerWeek === 2 ? [0, 3] :
        daysPerWeek === 3 ? [0, 2, 4] :
        [0, 1, 3, 4]; // For 4 days: Mon(Legs), Tue(Core/Upper), Wed(REST), Thu(Legs -> 72h gap!), Fri(Core/Upper), Sat(Recovery), Sun(REST)

      const recoveryDayIndices = daysPerWeek === 2 ? [2, 5] : [5];

      const weeks = [];
      for (let w = 1; w <= weeksCount; w++) {
        const phaseInfo = getWeekPhase(w, weeksCount);
        const days = dayNames.map((dayName, dIdx) => {
          const sPos = strengthDayMap.indexOf(dIdx);
          if (sPos >= 0) {
            const pick = slots[sPos];
            // Alternate A/B on odd vs even weeks for variety when not already fixed
            const variant = w % 2 === 0 && daysPerWeek <= 3 ? (pick.v === 'A' ? 'B' : 'A') : pick.v;
            const built = buildDayExercises(pick.g, variant, phaseInfo);
            return {
              dayIndex: dIdx,
              dayName,
              type: 'strength',
              groupId: pick.g,
              variant,
              title: built.title,
              desc: phaseInfo.isDeload
                ? 'Tuần Deload: Giảm khối lượng, ưu tiên cảm nhận kỹ thuật mượt mà.'
                : built.focus,
              exercises: built.exercises
            };
          }
          if (recoveryDayIndices.includes(dIdx)) {
            const recVar = w % 2 === 0 ? 'B' : 'A';
            const built = buildDayExercises('stretch', recVar, phaseInfo);
            return {
              dayIndex: dIdx,
              dayName,
              type: 'recovery',
              groupId: 'stretch',
              variant: recVar,
              title: 'Phục hồi & Giãn cơ nhẹ (10 phút)',
              desc: built.focus,
              exercises: built.exercises
            };
          }
          return {
            dayIndex: dIdx,
            dayName,
            type: 'rest',
            groupId: null,
            variant: null,
            title: 'Ngày nghỉ hoàn toàn',
            desc: 'Nghỉ ngơi giúp sợi cơ và gân phục hồi, sẵn sàng cho buổi tập tiếp theo.',
            exercises: []
          };
        });

        weeks.push({
          weekNum: w,
          phase: phaseInfo.phase,
          focus: phaseInfo.focus,
          isDeload: phaseInfo.isDeload,
          days
        });
      }

      return {
        goalId,
        goalLabel: this.planGoals[goalId].label,
        styleId: styleInfo.id,
        styleLabel: styleInfo.label,
        baseLevel: baseInfo.id,
        durationWeeks: weeksCount,
        daysPerWeek,
        injuries: activeInjuries,
        weeks
      };
    },

    generateWeeklyPlan: function (rankId, goalId, strengthDays = 3, injuries = []) {
      const rank = this.ranks.find((r) => r.id === rankId) || this.ranks[0];
      const g = goalId || 'endurance';
      const activeInjuries = (injuries || []).filter((id) => id !== 'none');
      const hasLowerInjury = activeInjuries.some((id) => ['knee', 'ankle', 'hip', 'calf'].includes(id));
      const hasBackInjury = activeInjuries.includes('lower_back');
      const daysCount = Number(strengthDays) || rank.weeklyGoal || 3;

      if (daysCount <= 2) {
        return [
          {
            day: 'Thứ 2', type: 'strength',
            title: hasLowerInjury ? 'Chân & Hông A (Ưu tiên khớp)' : 'Core A — Chống võng lưng',
            desc: `Hạng ${rank.name} • Calisthenics trên sàn & tường.`,
            groupId: hasLowerInjury ? 'legs' : 'core', variant: 'A'
          },
          { day: 'Thứ 3', type: 'run', title: 'Chạy nhẹ 25–30p', desc: 'Nhịp dễ thở, kết thúc bằng giãn cơ tĩnh.', groupId: 'stretch', variant: 'A' },
          { day: 'Thứ 4', type: 'rest', title: 'Nghỉ ngơi / Đi bộ nhẹ', desc: 'Phục hồi chủ động 15–20 phút.' },
          {
            day: 'Thứ 5', type: 'strength',
            title: hasLowerInjury ? 'Core A — Ổn định trục' : 'Chân & Hông B — Ổn định 1 chân',
            desc: `Hạng ${rank.name} • Tăng sức mạnh đơn chân và kiểm soát hông.`,
            groupId: hasLowerInjury ? 'core' : 'legs', variant: hasLowerInjury ? 'A' : 'B'
          },
          { day: 'Thứ 6', type: 'run', title: 'Chạy đều 30–35p', desc: 'Duy trì nhịp bước ổn định.' },
          { day: 'Thứ 7', type: 'run', title: 'Chạy cuối tuần + Phục hồi', desc: 'Chạy dài vừa sức kèm mở khớp chủ động.', groupId: 'stretch', variant: 'B' },
          { day: 'CN', type: 'rest', title: 'Phục hồi hoàn toàn', desc: 'Ngủ đủ giấc và bù nước.' }
        ];
      }

      if (daysCount === 3) {
        return [
          {
            day: 'Thứ 2', type: 'strength',
            title: hasBackInjury ? 'Core A — Bảo vệ lưng dưới' : 'Core A — Chống võng lưng',
            desc: `Hạng ${rank.name} • Củng cố trục cột sống và khung chậu.`,
            groupId: 'core', variant: 'A'
          },
          { day: 'Thứ 3', type: 'run', title: g === 'pb' ? 'Chạy biến tốc / Tempo' : 'Chạy đều 35–45p', desc: 'Giữ form vững kèm giãn cơ tĩnh sau chạy.', groupId: 'stretch', variant: 'A' },
          {
            day: 'Thứ 4', type: 'strength',
            title: hasLowerInjury ? 'Chân & Hông B (Ổn định 1 chân)' : 'Chân & Hông A — Sức mạnh & Cổ chân',
            desc: `Hạng ${rank.name} • Tăng lực đẩy hông và độ nảy gân Achilles.`,
            groupId: 'legs', variant: hasLowerInjury ? 'B' : 'A'
          },
          { day: 'Thứ 5', type: 'run', title: 'Chạy nhẹ Zone 2', desc: '35–40 phút phục hồi chủ động.' },
          {
            day: 'Thứ 6', type: 'strength',
            title: g === 'pb' ? 'Tay & Thân trên A — Đánh tay & Vai' : 'Core B — Chống xoay & Liên sườn',
            desc: `Hạng ${rank.name} • Xoay vòng biến thể tránh lặp lại.`,
            groupId: g === 'pb' ? 'upper' : 'core', variant: g === 'pb' ? 'A' : 'B'
          },
          { day: 'Thứ 7', type: 'run', title: 'Long Run cuối tuần', desc: '50–80 phút kèm mở hông và cổ chân.', groupId: 'stretch', variant: 'B' },
          { day: 'CN', type: 'rest', title: 'Nghỉ / Phục hồi nhẹ', desc: 'Thả lỏng cơ bắp chuẩn bị cho tuần mới.', groupId: 'stretch', variant: 'A' }
        ];
      }

      return [
        { day: 'Thứ 2', type: 'strength', title: 'Core A — Chống võng lưng', desc: `Hạng ${rank.name} • Khóa trục thân trên cho tuần chạy.`, groupId: 'core', variant: 'A' },
        { day: 'Thứ 3', type: 'run', title: g === 'pb' ? 'Interval / Track' : 'Chạy Tempo 40–50p', desc: 'Kết thúc bằng giãn cơ tĩnh phục hồi.', groupId: 'stretch', variant: 'A' },
        { day: 'Thứ 4', type: 'strength', title: 'Chân & Hông A — Sức mạnh & Bật', desc: `Hạng ${rank.name} • Tăng lực đẩy hông và sức mạnh đùi.`, groupId: 'legs', variant: 'A' },
        { day: 'Thứ 5', type: 'run', title: 'Chạy nhẹ Zone 2', desc: 'Phục hồi chủ động, giữ nhịp chân đều.' },
        { day: 'Thứ 6', type: 'strength', title: 'Tay & Thân trên B — Ổn định vai', desc: `Hạng ${rank.name} • Chống gù vai và giữ nhịp đánh tay.`, groupId: 'upper', variant: 'B' },
        { day: 'Thứ 7', type: 'run', title: 'Long Run cuối tuần', desc: 'Chạy đường dài kèm mở khớp hông chủ động.', groupId: 'stretch', variant: 'B' },
        { day: 'CN', type: 'strength', title: 'Chân & Hông B — Ổn định 1 chân', desc: `Hạng ${rank.name} • Cân bằng đơn chân và phòng chấn thương.`, groupId: 'legs', variant: 'B' }
      ];
    }
  };
})();
