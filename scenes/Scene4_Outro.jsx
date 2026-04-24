// Scene 4 — Synthesis outro (46s – 54s)
// Three pillars restated with icon glyphs, then the final line.

function Scene4Outro() {
  return (
    <Sprite start={46} end={54}>
      <OutroBG />
      <ThreePillars />
      <FinalLine />
    </Sprite>
  );
}

function OutroBG() {
  const t = useTime();
  const rot = (t - 46) * 3;
  return (
    <div style={{position:'absolute', inset:0, background:'var(--ink-void)', overflow:'hidden'}}>
      <img src="assets/mesh-orb.svg"
        style={{position:'absolute', left:'50%', top:'50%',
          width:1600, height:1600,
          transform:`translate(-50%, -50%) rotate(${rot}deg)`,
          opacity:0.1}}/>
    </div>
  );
}

function ThreePillars() {
  return (
    <Sprite local start={0.2} end={4.8}>
      {({ localTime: lt, duration }) => {
        const op = interpolate([0, 0.5, duration-0.5, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        return (
          <div style={{position:'absolute', inset:0, opacity:op,
            display:'flex', alignItems:'center', justifyContent:'center'}}>
            <div style={{display:'flex', gap:64, alignItems:'stretch'}}>
              {[
                { n:'01', label:'Recognise', body:'brown-out', delay:0.0 },
                { n:'02', label:'Choose', body:'fewer, better', delay:0.6 },
                { n:'03', label:'Share', body:'the room', delay:1.2 },
              ].map((p, i) => {
                const appear = clamp((lt - p.delay)/0.8, 0, 1);
                const e = Easing.easeOutCubic(appear);
                return (
                  <div key={i} style={{
                    width: 360, padding:'56px 40px',
                    border:'1px solid rgba(233,234,252,0.12)',
                    background:'rgba(233,234,252,0.015)',
                    opacity: e,
                    transform:`translateY(${(1-e)*24}px)`,
                  }}>
                    <div className="gradient-text" style={{
                      fontSize:56, fontWeight:300, letterSpacing:'-0.02em',
                      background:'var(--gradient-signature)',
                      WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent',
                      marginBottom: 24,
                    }}>
                      {p.n}
                    </div>
                    <div style={{color:'var(--fg-2)', fontSize:15, letterSpacing:'0.14em', marginBottom:8}}>
                      {p.label}
                    </div>
                    <div style={{color:'var(--fg-1)', fontSize:34, fontWeight:400, letterSpacing:'-0.01em'}}>
                      {p.body}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

function FinalLine() {
  return (
    <Sprite local start={5.0} end={8.0}>
      {({ localTime: lt, duration }) => {
        const op = interpolate([0, 0.6, duration-0.6, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        const kb = 1 + lt*0.01;
        return (
          <div style={{position:'absolute', inset:0, opacity:op,
            display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center',
            transform:`scale(${kb})`}}>
            <div style={{color:'var(--fg-2)', fontSize:18, letterSpacing:'0.14em', marginBottom:32,
              opacity: clamp(lt/0.5, 0, 1)}}>
              design a career
            </div>
            <div style={{fontSize:96, fontWeight:300, lineHeight:1.02, letterSpacing:'-0.02em',
              textAlign:'center', color:'var(--fg-1)', maxWidth:1400}}>
              <span>that </span>
              <span className="gradient-text" style={{fontWeight:500,
                background:'var(--gradient-signature)',
                WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                sustains
              </span>
              <span> you.</span>
            </div>
            <div style={{marginTop: 72,
              opacity: clamp((lt-1.6)/0.6, 0, 1),
              display:'flex', alignItems:'center', gap: 16}}>
              <img src="assets/monogram.svg" width="28" height="28" style={{opacity:0.8}}/>
              <div style={{color:'var(--fg-3)', fontSize:15, letterSpacing:'0.14em'}}>
                The Insight Project · a studio for noticing
              </div>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

Object.assign(window, { Scene4Outro });
