// Scene 1 — Brownout / Watermelon effect (0–14s)
// Story beats:
//  0.0–2.5s  Establishing: a polished "successful" person in a meeting — calendar/metrics fly by
//  2.5–6.0s  Zoom into the facade. The green-glowing surface.
//  6.0–10.0s "Watermelon" reveal — rind cracks, red interior
//  10.0–14.0s Label: "Brownout" with environmental alignment model callouts

function Scene1Brownout() {
  return (
    <Sprite start={0} end={14}>
      <BrownoutBackdrop />
      <CalendarStack />
      <GreenFacade />
      <WatermelonReveal />
      <BrownoutLabel />
    </Sprite>
  );
}

// Subtle mesh drift — always something moving
function BrownoutBackdrop() {
  const t = useTime();
  const drift = (t * 8) % 1920;
  return (
    <div style={{position:'absolute', inset:0, background:'var(--ink-void)', overflow:'hidden'}}>
      <img src="assets/mesh-horizontal.svg"
        style={{position:'absolute', left:-drift, top:0, width:3840, height:1080, opacity:0.18}}/>
      <img src="assets/mesh-horizontal.svg"
        style={{position:'absolute', left:1920-drift, top:0, width:3840, height:1080, opacity:0.12}}/>
    </div>
  );
}

// Calendar / metric cards tile in — "look successful"
function CalendarStack() {
  const { localTime } = useSprite();
  // 0-2.5s build in; 2.5-5 hold while zooming; 5-7 fade out
  return (
    <Sprite local start={0.2} end={7.2}>
      {({ localTime: lt }) => {
        const cameraZoom = interpolate([0, 2.5, 5, 7], [1, 1, 1.4, 1.6], Easing.easeInOutCubic)(lt);
        const cameraOpacity = interpolate([0, 0.3, 5, 7], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        return (
          <div style={{
            position:'absolute', inset:0,
            transform: `scale(${cameraZoom})`, transformOrigin:'960px 540px',
            opacity: cameraOpacity,
            display:'grid',
            gridTemplateColumns:'repeat(4, 1fr)', gridTemplateRows:'repeat(3, 1fr)',
            gap: 24, padding: 120,
          }}>
            {[
              {t:'10:00  Sync', s:'with leadership', c:'green'},
              {t:'Q3 goals', s:'+32% YoY', c:'green'},
              {t:'Inbox', s:'0 unread', c:'green'},
              {t:'Shipped', s:'14 features', c:'green'},
              {t:'11:30  Review', s:'performance', c:'green'},
              {t:'Deck v12', s:'approved', c:'green'},
              {t:'1:1', s:'every Thursday', c:'green'},
              {t:'OKR', s:'on track', c:'green'},
              {t:'Standup', s:'9:15 sharp', c:'green'},
              {t:'Slack', s:'responsive', c:'green'},
              {t:'Promo', s:'cycle complete', c:'green'},
              {t:'Kudos', s:'× 47 this month', c:'green'},
            ].map((card, i) => {
              const stagger = 0.05 * i;
              const entry = clamp((lt - stagger) / 0.5, 0, 1);
              const e = Easing.easeOutCubic(entry);
              return (
                <div key={i} style={{
                  border:'1px solid rgba(126, 217, 176, 0.22)',
                  background:'rgba(126, 217, 176, 0.04)',
                  padding: 20,
                  opacity: e,
                  transform:`translateY(${(1-e)*16}px)`,
                }}>
                  <div style={{color:'#7ED9B0', fontSize:13, letterSpacing:'0.04em', marginBottom:8, fontWeight:500}}>
                    ● {card.t}
                  </div>
                  <div style={{color:'var(--fg-1)', fontSize:22, fontWeight:400, letterSpacing:'-0.01em'}}>
                    {card.s}
                  </div>
                </div>
              );
            })}
          </div>
        );
      }}
    </Sprite>
  );
}

// 4–7s — a single glowing green facade "LOOKS FINE"
function GreenFacade() {
  return (
    <Sprite local start={4} end={8}>
      {({ localTime: lt }) => {
        const entry = interpolate([0, 1.2, 3, 4], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        const scale = interpolate([0, 1.5, 4], [0.9, 1, 1.1], Easing.easeOutCubic)(lt);
        return (
          <div style={{
            position:'absolute', inset:0,
            display:'flex', alignItems:'center', justifyContent:'center',
            opacity: entry,
          }}>
            <div style={{
              width: 900, height: 520,
              border:'1px solid rgba(126, 217, 176, 0.6)',
              background:'radial-gradient(ellipse at 30% 30%, rgba(126,217,176,0.18), rgba(126,217,176,0.02) 70%)',
              boxShadow:'0 0 120px rgba(126,217,176,0.25)',
              transform:`scale(${scale})`,
              position:'relative',
            }}>
              <div style={{position:'absolute', top:40, left:48, color:'#7ED9B0',
                fontSize:14, letterSpacing:'0.12em', fontWeight:500}}>
                performance report · Q3
              </div>
              <div style={{position:'absolute', top:120, left:48, right:48,
                color:'var(--fg-1)', fontSize:72, fontWeight:300, lineHeight:1.02, letterSpacing:'-0.02em'}}>
                Everything<br/>
                <span style={{fontWeight:500}}>looks fine.</span>
              </div>
              <div style={{position:'absolute', bottom:40, left:48, color:'#7ED9B0',
                fontSize:16, letterSpacing:'0.04em'}}>
                ● on track  ● on time  ● on brand
              </div>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 7–11s — the watermelon crack. The green surface splits, red bleeds through.
function WatermelonReveal() {
  return (
    <Sprite local start={7.2} end={12}>
      {({ localTime: lt }) => {
        // Two halves sliding apart
        const split = interpolate([0, 1.5, 4, 4.8], [0, 120, 140, 140], Easing.easeOutCubic)(lt);
        const redOpacity = interpolate([0, 0.8, 3.5, 4.8], [0, 0, 0.9, 0], Easing.easeOutCubic)(lt);
        const halvesOpacity = interpolate([0, 0.4, 3.8, 4.8], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        const labelOpacity = interpolate([0, 1.5, 3.5, 4.8], [0, 0, 1, 0], Easing.easeOutCubic)(lt);

        return (
          <div style={{position:'absolute', inset:0, overflow:'hidden'}}>
            {/* Red interior panel */}
            <div style={{
              position:'absolute', left:'50%', top:'50%',
              width: 900, height: 520,
              transform:'translate(-50%, -50%)',
              background:'radial-gradient(ellipse at center, rgba(255,107,139,0.35), rgba(255,107,139,0.05) 70%)',
              border:'1px solid rgba(255,107,139,0.5)',
              boxShadow:'0 0 160px rgba(255,104,183,0.35)',
              opacity: redOpacity,
            }}>
              <div style={{position:'absolute', top:40, left:48, color:'#FF6B8B',
                fontSize:14, letterSpacing:'0.12em', fontWeight:500}}>
                inside
              </div>
              <div style={{position:'absolute', top:100, left:48, right:48,
                color:'#FFCCD9', fontSize:56, fontWeight:300, lineHeight:1.05, letterSpacing:'-0.02em'}}>
                Depleted.<br/>
                Disconnected.<br/>
                On autopilot.
              </div>
            </div>

            {/* Two green halves sliding apart to reveal the red */}
            <div style={{
              position:'absolute', left:'50%', top:'50%',
              width: 450, height: 520,
              transform:`translate(calc(-100% - ${split}px), -50%)`,
              borderRight:'1px solid rgba(255,104,183,0.7)',
              background:'linear-gradient(90deg, rgba(126,217,176,0.06) 0%, rgba(126,217,176,0.18) 100%)',
              boxShadow:'inset -40px 0 80px rgba(255,104,183,0.2)',
              opacity: halvesOpacity,
            }}/>
            <div style={{
              position:'absolute', left:'50%', top:'50%',
              width: 450, height: 520,
              transform:`translate(${split}px, -50%)`,
              borderLeft:'1px solid rgba(255,104,183,0.7)',
              background:'linear-gradient(270deg, rgba(126,217,176,0.06) 0%, rgba(126,217,176,0.18) 100%)',
              boxShadow:'inset 40px 0 80px rgba(255,104,183,0.2)',
              opacity: halvesOpacity,
            }}/>

            {/* Caption */}
            <div style={{
              position:'absolute', bottom:120, left:0, right:0, textAlign:'center',
              opacity: labelOpacity,
              color:'var(--fg-2)', fontSize:22, letterSpacing:'0.04em',
            }}>
              the watermelon effect · <span style={{color:'#7ED9B0'}}>green outside</span> · <span style={{color:'#FF6B8B'}}>red within</span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 11.2–14s — name the thing: "Brownout."
function BrownoutLabel() {
  return (
    <Sprite local start={11.2} end={14}>
      {({ localTime: lt }) => {
        const duration = 2.8;
        const entry = interpolate([0, 0.8, duration-0.5, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        const kenBurns = 1 + lt * 0.02;
        return (
          <div style={{
            position:'absolute', inset:0,
            display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center',
            opacity: entry, background:'var(--ink-void)',
            transform:`scale(${kenBurns})`,
          }}>
            <div style={{color:'var(--fg-2)', fontSize:20, letterSpacing:'0.14em', marginBottom:24,
              opacity: clamp(lt/0.6, 0, 1)}}>
              a name for it
            </div>
            <div style={{fontSize:180, fontWeight:300, lineHeight:0.95, letterSpacing:'-0.03em',
              color:'var(--fg-1)'}}>
              <span style={{fontWeight:200, color:'var(--fg-2)'}}>brown</span>
              <span className="gradient-text" style={{fontWeight:500,
                background:'var(--gradient-signature)',
                WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                out
              </span>
            </div>
            <div style={{marginTop: 48, display:'flex', gap: 40,
              opacity: clamp((lt-0.9)/0.6, 0, 1),
              color:'var(--fg-3)', fontSize:18, letterSpacing:'0.06em'}}>
              <span>work</span>
              <span style={{color:'var(--fg-4)'}}>·</span>
              <span>home</span>
              <span style={{color:'var(--fg-4)'}}>·</span>
              <span>self</span>
            </div>
            <div style={{marginTop: 20, color:'var(--fg-3)', fontSize:14, letterSpacing:'0.08em',
              opacity: clamp((lt-1.4)/0.6, 0, 1)}}>
              the environmental alignment model
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

Object.assign(window, { Scene1Brownout });
