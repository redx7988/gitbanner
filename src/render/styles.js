function buildFireworkKeyframes() {
  const radius = 34;
  const rules = [];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const dx = Math.round(Math.cos(angle) * radius);
    const dy = Math.round(Math.sin(angle) * radius);
    const dyFall = dy + 10;
    rules.push(
      `.fw${i}{animation-name:fw${i};}` +
        `@keyframes fw${i}{` +
        `0%,82%{opacity:0;transform:translate(0,0) scale(0.5);}` +
        `84%{opacity:1;transform:translate(0,0) scale(1);}` +
        `93%{opacity:1;transform:translate(${dx}px,${dy}px) scale(1);}` +
        `100%{opacity:0;transform:translate(${dx}px,${dyFall}px) scale(0.6);}}`
    );
  }
  return rules.join('\n');
}

export function renderStyles() {
  return `
  svg { display: block; }
  text { user-select: none; }

  /* Intro: Sky & celestial fade in */
  .sky-layer { animation: fadeIn 0.8s ease-out 0s both; }
  .clock-badge { animation: fadeIn 0.6s ease-out 0.6s both; }

  /* Intro: Far skyline slides up */
  .far-skyline { animation: slideUpFar 0.65s steps(8, end) 0.4s both; }

  /* Intro: 53 hero buildings rise from ground */
  .b {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: rise 0.55s steps(6, end) both;
  }

  /* Intro: Street appears */
  .street-layer { animation: fadeIn 0.5s ease-out 3.0s both; }

  /* Intro: Billboard drops in, name types, subtitle & focus fade in */
  .billboard { animation: drop 0.5s steps(6, end) 3.4s both; }
  .ch { animation: type 0.3s linear both; }
  .bb-sub { animation: fadeIn 0.55s ease-out 4.8s both; }
  .bb-focus { animation: fadeIn 0.55s ease-out 5.2s both; }

  /* Intro: AI Deck cards, 3D city bars, stacked bar, ring, footer */
  .card { animation: cardIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .bx {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: rise3d 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }
  .grow {
    transform-box: fill-box;
    transform-origin: 0% 50%;
    animation: growX 0.8s ease-out both;
  }
  .spin {
    transform-box: fill-box;
    transform-origin: 50% 50%;
    animation: spinIn 0.9s ease-out both;
  }
  .deck-footer { animation: fadeIn 0.5s ease-out 6.6s both; }

  /* Ambient: AI deck pulse & scan shimmer */
  .pulse { animation: pulse 1.8s ease-in-out infinite; }
  .scan { animation: scan 7s linear 7.5s infinite both; }

  /* Isometric 3D building face palette (levels 1-4) */
  .t1 { fill: #67e8f9; } .l1 { fill: #22b8cf; } .r1 { fill: #0e7490; }
  .t2 { fill: #60a5fa; } .l2 { fill: #3b82f6; } .r2 { fill: #1d4ed8; }
  .t3 { fill: #a78bfa; } .l3 { fill: #8b5cf6; } .r3 { fill: #6d28d9; }
  .t4 { fill: #f0abfc; } .l4 { fill: #d946ef; } .r4 { fill: #a21caf; }

  /* Ambient: Stars & flickering windows */
  .star { animation: twinkle 3s ease-in-out infinite alternate; }
  .wf { animation: flicker 7s steps(2, end) infinite; }
  .beacon { animation: beacon 1.4s steps(2, end) infinite; }
  .beacon-soft { animation: twinkle 2s ease-in-out infinite alternate; }

  /* Ambient: Clouds drifting across full sky (staggered with negative delays) */
  .cloud1 { animation: drift1 54s linear -6s infinite; }
  .cloud2 { animation: drift2 68s linear -22s infinite; }
  .cloud3 { animation: drift3 60s linear -36s infinite; }
  .cloud4 { animation: drift4 76s linear -54s infinite; }
  .cloud5 { animation: drift5 48s linear -14s infinite; }

  /* Ambient: Cars driving (matched lane speeds + half-cycle stagger so cars never overlap) */
  .car-taxi { animation: driveTaxi 13s linear 3.1s infinite both; }
  .car-compact { animation: driveCompact 13s linear 9.6s infinite both; }
  .car-bus { animation: driveBus 15s linear 10.5s infinite both; }
  .car-sport { animation: driveSport 15s linear 3.0s infinite both; }

  /* Ambient: Birds flapping & flying */
  .bird1 { animation: fly1 22s linear 1.2s infinite; }
  .bird2 { animation: fly2 25s linear 2.4s infinite; }
  .bird3 { animation: fly3 20s linear 3.5s infinite; }
  .wing-up { animation: flapUp 0.5s steps(1, end) infinite; }
  .wing-down { animation: flapDown 0.5s steps(1, end) infinite; }

  /* Ambient: Plane */
  .plane { animation: flyPlane 26s linear 2s infinite; }

  /* Ambient: Shooting star (night) */
  .shooting-star { animation: shoot 9s linear 4s infinite both; }

  /* Ambient: Fireworks (night) */
  .fw { animation-duration: 14s; animation-timing-function: steps(6, end); animation-iteration-count: infinite; animation-fill-mode: both; }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUpFar {
    from { opacity: 0; transform: translateY(36px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes rise {
    0% { transform: scaleY(0); }
    82% { transform: scaleY(1.04); }
    100% { transform: scaleY(1); }
  }
  @keyframes drop {
    from { opacity: 0; transform: translateY(-28px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes type {
    0%, 35% { opacity: 0; }
    45%, 100% { opacity: 1; }
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes rise3d {
    from { transform: scaleY(0); }
    to { transform: scaleY(1); }
  }
  @keyframes growX {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes spinIn {
    from { opacity: 0; transform: rotate(-120deg); }
    to { opacity: 1; transform: rotate(0deg); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
  @keyframes scan {
    from { transform: translateX(0); }
    to { transform: translateX(1050px); }
  }
  @keyframes twinkle {
    0% { opacity: 0.25; }
    100% { opacity: 1; }
  }
  @keyframes flicker {
    0%, 72%, 100% { opacity: 1; }
    73%, 88% { opacity: 0.12; }
  }
  @keyframes beacon {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0.15; }
  }

  /* Cloud drifts relative to each cloud's resting position */
  @keyframes drift1 { from { transform: translateX(-160px); } to { transform: translateX(1240px); } }
  @keyframes drift2 { from { transform: translateX(-440px); } to { transform: translateX(960px); } }
  @keyframes drift3 { from { transform: translateX(-780px); } to { transform: translateX(620px); } }
  @keyframes drift4 { from { transform: translateX(-1060px); } to { transform: translateX(340px); } }
  @keyframes drift5 { from { transform: translateX(-280px); } to { transform: translateX(1120px); } }

  /* Car drives relative to resting positions (860, 340, 180, 640); identical screen path 1240 <-> -80 per lane */
  @keyframes driveTaxi { from { transform: translateX(380px); } to { transform: translateX(-940px); } }
  @keyframes driveCompact { from { transform: translateX(900px); } to { transform: translateX(-420px); } }
  @keyframes driveBus { from { transform: translateX(-260px); } to { transform: translateX(1060px); } }
  @keyframes driveSport { from { transform: translateX(-720px); } to { transform: translateX(600px); } }

  /* Birds & Plane */
  @keyframes fly1 { from { transform: translate(-180px, 0); } to { transform: translate(1160px, -24px); } }
  @keyframes fly2 { from { transform: translate(-220px, 6px); } to { transform: translate(1120px, -18px); } }
  @keyframes fly3 { from { transform: translate(240px, 0); } to { transform: translate(-1100px, -20px); } }
  @keyframes flapUp { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
  @keyframes flapDown { 0%, 49% { opacity: 0; } 50%, 100% { opacity: 1; } }
  @keyframes flyPlane { from { transform: translateX(-1040px); } to { transform: translateX(340px); } }

  /* Shooting star (visible ~8% of 9s cycle) */
  @keyframes shoot {
    0%, 88% { opacity: 0; transform: translate(0, 0); }
    90% { opacity: 1; transform: translate(16px, 8px); }
    97% { opacity: 0.9; transform: translate(180px, 76px); }
    100% { opacity: 0; transform: translate(210px, 90px); }
  }

  ${buildFireworkKeyframes()}

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; }
    .shooting-star, .fw, .wing-down, .scan { opacity: 0 !important; }
  }
`;
}
