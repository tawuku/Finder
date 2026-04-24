// Scene 2 — Essentialism & Satisficer (14s – 30s, 16s)
// Beats:
//  14–16.5  Title: "Do less. Better."
//  16.5–21  Maximizer overwhelm: a chaotic grid of options multiplies, a cursor flits, a "decision fatigue" meter depletes
//  21–25.5  Satisficer: grid collapses, most options fade, one "good enough" option is chosen with a calm check
//  25.5–30  Two columns: Maximizer vs Satisficer — paralysis vs peace

function Scene2Essentialism() {
  return (
    <Sprite start={14} end={30}>
      <SceneBG />
      <EssentialismTitle />
      <MaximizerOverwhelm />
      <SatisficerCalm />
      <Compare />
    </Sprite>
  );
}

function SceneBG() {
  const t = useTime();
  return (
    <div style={{position:'absolute', inset:0, background:'var(--ink-void)', overflow:'hidden'}}>
      <img src="assets/mesh-orb.svg"
        style={{position:'absolute', right:-400, top:-200, width:1400, height:1400,
          opacity:0.08, transform:`rotate(${t*6}deg)`, transformOrigin:'center'}}/>
    </div>
  );
}

// 14–16.5 — "Do less. Better."
function EssentialismTitle() {
  return (
    <Sprite local start={0.0} end={2.8}>
      {({ localTime: lt }) => {
        const op = interpolate([0, 0.6, 2.2, 2.8], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        const shift = interpolate([0, 2.8], [0, -20], Easing.linear)(lt);
        return (
          <div style={{
            position:'absolute', inset:0,
            display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center',
            opacity: op,
            transform: `translateY(${shift}px)`,
          }}>
            <div style={{color:'var(--fg-2)', fontSize:20, letterSpacing:'0.14em', marginBottom:28}}>
              essentialism
            </div>
            <div style={{fontSize:140, fontWeight:300, letterSpacing:'-0.03em', color:'var(--fg-1)', lineHeight:1}}>
              Do less.
            </div>
            <div style={{fontSize:140, fontWeight:500, letterSpacing:'-0.03em', lineHeight:1.05}}>
              <span className="gradient-text" style={{
                background:'var(--gradient-signature)',
                WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                Better.
              </span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 16.5–21.5 — maximizer overwhelm
// A 7×5 grid of "options" (all labeled "Option A, Option B..."). Pulsing, glowing, too many.
// A cursor flits erratically between them. A "cognitive load" bar fills to max.
function MaximizerOverwhelm() {
  return (
    <Sprite local start={2.5} end={7.5}>
      {({ localTime: lt, duration }) => {
        const fadeIn = clamp(lt / 0.8, 0, 1);
        const fadeOut = 1 - clamp((lt - (duration - 0.8)) / 0.8, 0, 1);
        const alpha = fadeIn * fadeOut;

        // Camera does a slow push-in to amplify claustrophobia
        const scale = interpolate([0, duration], [0.95, 1.15], Easing.easeInCubic)(lt);

        // Cognitive load meter (0 → 100)
        const load = clamp(lt / 4, 0, 1);

        // Cursor path — erratic weighted random based on time
        const cursorStops = [
          [380, 460], [1200, 320], [540, 640], [1480, 520], [820, 300],
          [1100, 700], [400, 320], [1380, 420], [700, 580],
        ];
        const idx = Math.min(Math.floor(lt * 2), cursorStops.length - 1);
        const next = Math.min(idx + 1, cursorStops.length - 1);
        const seg = (lt * 2) - idx;
        const ease = Easing.easeInOutCubic(clamp(seg, 0, 1));
        const cx = cursorStops[idx][0] + (cursorStops[next][0] - cursorStops[idx][0]) * ease;
        const cy = cursorStops[idx][1] + (cursorStops[next][1] - cursorStops[idx][1]) * ease;

        // Label at top
        return (
          <div style={{
            position:'absolute', inset:0,
            opacity: alpha,
            transform:`scale(${scale})`, transformOrigin:'center',
          }}>
            <div style={{position:'absolute', top:60, left:100, color:'var(--fg-2)',
              fontSize:18, letterSpacing:'0.14em'}}>
              the maximizer
            </div>

            <div style={{position:'absolute', top:60, right:100,
              display:'flex', alignItems:'center', gap:16}}>
              <div style={{color:'var(--fg-2)', fontSize:14, letterSpacing:'0.08em'}}>cognitive load</div>
              <div style={{width: 240, height: 6, background:'rgba(233,234,252,0.1)', position:'relative'}}>
                <div style={{
                  position:'absolute', left:0, top:0, bottom:0,
                  width: `${load*100}%`,
                  background:'var(--gradient-signature)',
                  boxShadow: load > 0.7 ? '0 0 20px rgba(255,104,183,0.6)' : 'none',
                  transition:'box-shadow 200ms',
                }}/>
              </div>
              <div style={{color: load > 0.85 ? '#FF6B8B' : 'var(--fg-2)',
                fontSize:14, letterSpacing:'0.08em', fontVariantNumeric:'tabular-nums', width:36}}>
                {Math.floor(load*100)}%
              </div>
            </div>

            {/* Options grid */}
            <div style={{
              position:'absolute', left:100, right:100, top:160, bottom:120,
              display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gridTemplateRows:'repeat(4, 1fr)',
              gap:14,
            }}>
              {Array.from({length: 28}).map((_, i) => {
                const appear = clamp((lt - 0.1 - i*0.03) / 0.4, 0, 1);
                // Random pulse
                const pulse = 0.6 + 0.4 * (Math.sin(lt*3 + i*0.7) * 0.5 + 0.5);
                const specs = ['9.1','8.7','9.4','7.9','9.0','8.3','9.2','7.6','8.9','9.3','8.0','9.5',
                  '7.8','8.6','9.1','8.4','7.7','9.0','8.8','7.9','9.2','8.5','9.3','8.1','7.6','9.4','8.7','9.0'];
                return (
                  <div key={i} style={{
                    border:'1px solid rgba(233,234,252,0.12)',
                    background:'rgba(233,234,252,0.02)',
                    padding:'12px 14px',
                    opacity: appear * pulse,
                    position:'relative',
                    overflow:'hidden',
                  }}>
                    <div style={{color:'var(--fg-3)', fontSize:11, letterSpacing:'0.08em'}}>
                      option {String.fromCharCode(65 + (i % 26))}{i >= 26 ? i-25 : ''}
                    </div>
                    <div style={{color:'var(--fg-1)', fontSize:22, fontWeight:300, marginTop:6}}>
                      {specs[i]}
                    </div>
                    <div style={{color:'var(--fg-4)', fontSize:10, letterSpacing:'0.06em', marginTop:4}}>
                      ● pros  ● cons
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Erratic cursor */}
            <div style={{
              position:'absolute', left: cx, top: cy,
              width: 22, height: 22,
              pointerEvents:'none',
              filter:'drop-shadow(0 0 12px rgba(255,104,183,0.8))',
            }}>
              <svg width="22" height="22" viewBox="0 0 22 22">
                <path d="M3 2 L3 18 L8 14 L11 20 L14 19 L11 13 L18 13 Z"
                  fill="#E9EAFC" stroke="#FF68B7" strokeWidth="1"/>
              </svg>
            </div>

            {/* Bottom consequence ticker */}
            <div style={{position:'absolute', bottom: 50, left: 100, right: 100,
              display:'flex', justifyContent:'space-between',
              color:'var(--fg-3)', fontSize:15, letterSpacing:'0.08em'}}>
              <span style={{opacity: clamp((lt-1.2)/0.4,0,1)}}>— decision paralysis</span>
              <span style={{opacity: clamp((lt-2.0)/0.4,0,1)}}>— higher opportunity cost</span>
              <span style={{opacity: clamp((lt-2.8)/0.4,0,1), color: lt > 3.4 ? '#FF6B8B' : 'var(--fg-3)'}}>
                — regret
              </span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 21.5–26 — satisficer: grid collapses to one
function SatisficerCalm() {
  return (
    <Sprite local start={7.5} end={12}>
      {({ localTime: lt, duration }) => {
        const fadeIn = clamp(lt/0.6, 0, 1);
        const fadeOut = 1 - clamp((lt - (duration-0.8))/0.8, 0, 1);
        const alpha = fadeIn * fadeOut;

        return (
          <div style={{position:'absolute', inset:0, opacity: alpha}}>
            <div style={{position:'absolute', top:60, left:100, color:'var(--fg-2)',
              fontSize:18, letterSpacing:'0.14em'}}>
              the satisficer
            </div>

            {/* Six tiles, fading out one by one — except the chosen one */}
            <div style={{position:'absolute', inset:'220px 260px 240px 260px',
              display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gridTemplateRows:'repeat(2, 1fr)',
              gap: 24,
            }}>
              {Array.from({length: 6}).map((_, i) => {
                const chosen = i === 2;
                // Non-chosen tiles fade out sequentially
                const dismissOrder = [0, 1, 5, 3, 4];
                const dismissIdx = dismissOrder.indexOf(i);
                const dismissStart = 1.0 + dismissIdx * 0.25;
                const dismissed = i !== 2 ? clamp((lt - dismissStart) / 0.4, 0, 1) : 0;

                const appear = clamp(lt / 0.5, 0, 1);
                const chosenGlow = chosen ? clamp((lt-2.2)/0.8, 0, 1) : 0;

                return (
                  <div key={i} style={{
                    border: chosen
                      ? '1px solid rgba(137,89,255,0.6)'
                      : '1px solid rgba(233,234,252,0.1)',
                    background: chosen
                      ? 'rgba(137,89,255,0.04)'
                      : 'rgba(233,234,252,0.015)',
                    padding: 28,
                    opacity: appear * (1 - dismissed),
                    transform: `translateY(${dismissed * 40}px) scale(${1 - dismissed*0.1})`,
                    position:'relative',
                    boxShadow: chosen ? `0 0 ${60 + chosenGlow*60}px rgba(137,89,255,${0.2 + chosenGlow*0.25})` : 'none',
                    transition:'box-shadow 200ms',
                  }}>
                    <div style={{color: chosen ? 'var(--accent-violet)' : 'var(--fg-3)',
                      fontSize:13, letterSpacing:'0.1em', fontWeight:500}}>
                      option {String.fromCharCode(65+i)}
                    </div>
                    <div style={{color:'var(--fg-1)', fontSize:34, fontWeight:300, marginTop:12,
                      letterSpacing:'-0.01em'}}>
                      {['good','fine','good enough','decent','okay','solid'][i]}
                    </div>
                    {chosen && chosenGlow > 0.1 && (
                      <div style={{position:'absolute', bottom:20, right:24,
                        color:'var(--accent-violet)', fontSize:14, letterSpacing:'0.08em',
                        opacity: chosenGlow}}>
                        chosen  →
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom tagline appears after the collapse */}
            <div style={{position:'absolute', bottom: 80, left:0, right:0, textAlign:'center',
              color:'var(--fg-1)', fontSize:32, fontWeight:300, letterSpacing:'-0.01em',
              opacity: clamp((lt-3)/0.6, 0, 1)}}>
              <span style={{color:'var(--fg-2)'}}>settle for </span>
              <span style={{fontWeight:500}}>good enough</span>
              <span style={{color:'var(--fg-2)'}}>. move on.</span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 26–30 — side-by-side callout comparison
function Compare() {
  return (
    <Sprite local start={12} end={16}>
      {({ localTime: lt, duration }) => {
        const fadeIn = clamp(lt/0.6, 0, 1);
        const fadeOut = 1 - clamp((lt - (duration-0.6))/0.6, 0, 1);
        const alpha = fadeIn * fadeOut;
        const kb = 1 + lt*0.008;

        return (
          <div style={{position:'absolute', inset:0, opacity: alpha,
            display:'flex', alignItems:'center', justifyContent:'center',
            transform:`scale(${kb})`}}>
            <div style={{display:'flex', gap: 120, alignItems:'stretch'}}>
              {/* Maximizer column */}
              <div style={{width: 560, padding: '48px 40px',
                border:'1px solid rgba(255,107,139,0.3)', background:'rgba(255,107,139,0.03)'}}>
                <div style={{color:'#FF6B8B', fontSize:16, letterSpacing:'0.14em', marginBottom:32}}>
                  the maximizer
                </div>
                <div style={{color:'var(--fg-1)', fontSize:58, fontWeight:300, lineHeight:1.02,
                  letterSpacing:'-0.02em', marginBottom:28}}>
                  Chases<br/>the <span style={{fontWeight:500, color:'#FF6B8B'}}>best</span>.
                </div>
                <div style={{color:'var(--fg-2)', fontSize:18, lineHeight:1.5}}>
                  Agonises over every option.<br/>Pays in regret.
                </div>
              </div>

              {/* Satisficer column */}
              <div style={{width: 560, padding: '48px 40px',
                border:'1px solid rgba(137,89,255,0.5)',
                background:'rgba(137,89,255,0.04)',
                boxShadow:'0 0 80px rgba(137,89,255,0.18)'}}>
                <div style={{color:'var(--accent-violet)', fontSize:16, letterSpacing:'0.14em', marginBottom:32}}>
                  the satisficer
                </div>
                <div style={{color:'var(--fg-1)', fontSize:58, fontWeight:300, lineHeight:1.02,
                  letterSpacing:'-0.02em', marginBottom:28}}>
                  Picks<br/>
                  <span className="gradient-text" style={{fontWeight:500,
                    background:'var(--gradient-signature)',
                    WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                    enough
                  </span>.
                </div>
                <div style={{color:'var(--fg-2)', fontSize:18, lineHeight:1.5}}>
                  Spends bandwidth on the work,<br/>not the choice.
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

Object.assign(window, { Scene2Essentialism });
