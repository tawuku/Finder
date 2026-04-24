// Scene 3 — Ambient Accountability (30–46s, 16s)
// Beats:
//  30–33   Title: "Ambient accountability" — person alone at a desk, low energy
//  33–38   Others appear alongside; focus bar rises; +16% callout
//  38–42   Historical cut: Triplett 1898 — cyclists racing together, a simple line chart
//  42–46   Mirror neurons / synthesis beat

function Scene3Ambient() {
  return (
    <Sprite start={30} end={46}>
      <AmbientBG />
      <SoloDesk />
      <CoworkingReveal />
      <TriplettCyclists />
      <MirrorNeurons />
    </Sprite>
  );
}

function AmbientBG() {
  const t = useTime();
  const drift = ((t-30) * 6) % 1920;
  return (
    <div style={{position:'absolute', inset:0, background:'var(--ink-void)', overflow:'hidden'}}>
      <img src="assets/mesh-horizontal.svg"
        style={{position:'absolute', left:-drift, bottom:-100, width:3840, height:800, opacity:0.12}}/>
    </div>
  );
}

// 0–3s — one figure alone at a desk. Low focus.
function SoloDesk() {
  return (
    <Sprite local start={0.2} end={3.5}>
      {({ localTime: lt, duration }) => {
        const op = interpolate([0, 0.6, duration-0.5, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        // Slow drift inward
        const scale = 1 + lt*0.015;
        return (
          <div style={{position:'absolute', inset:0, opacity: op,
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
            transform:`scale(${scale})`}}>
            <div style={{color:'var(--fg-2)', fontSize:18, letterSpacing:'0.14em', marginBottom:48}}>
              ambient accountability
            </div>

            {/* A lone desk figure. Simple silhouette via SVG. */}
            <div style={{position:'relative'}}>
              <Figure glow={0.12} focus={0.32}/>
            </div>

            <div style={{marginTop: 48, color:'var(--fg-3)', fontSize:18, letterSpacing:'0.08em'}}>
              alone · focus <span style={{fontVariantNumeric:'tabular-nums', color:'var(--fg-2)'}}>32%</span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// Simple humanoid silhouette with a glowing "focus ring" behind it.
function Figure({ glow = 0.3, focus = 0.5, width = 120, tone = 'var(--accent-violet)' }) {
  return (
    <div style={{
      width: width*2.4, height: width*2.4,
      display:'flex', alignItems:'center', justifyContent:'center',
      position:'relative',
    }}>
      <div style={{
        position:'absolute', inset:0,
        background:`radial-gradient(circle, rgba(137,89,255,${glow}) 0%, rgba(137,89,255,0) 60%)`,
        pointerEvents:'none',
      }}/>
      <svg width={width} height={width*1.8} viewBox="0 0 60 108">
        {/* head */}
        <circle cx="30" cy="16" r="11" fill="none" stroke="var(--fg-1)" strokeWidth="1.5"/>
        {/* torso + arms */}
        <path d="M10 48 Q10 32 30 32 Q50 32 50 48 L50 72 L38 72 L38 104 L22 104 L22 72 L10 72 Z"
          fill="none" stroke="var(--fg-1)" strokeWidth="1.5" strokeLinejoin="round"/>
        {/* a small "screen" in front */}
        <rect x="14" y="58" width="32" height="20" fill="none" stroke={tone}
          strokeWidth="1" opacity={0.5 + focus*0.5}/>
        {/* focus dot on the screen */}
        <circle cx="30" cy="68" r={1 + focus*3} fill={tone}
          opacity={0.4 + focus*0.6}/>
      </svg>
    </div>
  );
}

// 3.5–8.5 — one becomes four. Focus bar climbs. +16% appears.
function CoworkingReveal() {
  return (
    <Sprite local start={3.5} end={8.5}>
      {({ localTime: lt, duration }) => {
        const fadeIn = clamp(lt/0.6, 0, 1);
        const fadeOut = 1 - clamp((lt - (duration-0.8))/0.8, 0, 1);
        const alpha = fadeIn * fadeOut;

        // Camera zooms out to reveal more desks around
        const camScale = interpolate([0, 2.5, 5], [1.3, 1, 1], Easing.easeOutCubic)(lt);

        // Focus number climbs 32 → 48 (+16)
        const focusVal = interpolate([0, 1.8, 3.2, 5], [32, 32, 48, 48], Easing.easeInOutCubic)(lt);

        // Other figures appear in sequence
        const others = [
          { x: -380, y: -80, delay: 1.2 },
          { x: 380, y: -80, delay: 1.6 },
          { x: -260, y: 200, delay: 2.0 },
          { x: 260, y: 200, delay: 2.4 },
        ];

        return (
          <div style={{position:'absolute', inset:0, opacity: alpha}}>
            <div style={{position:'absolute', top:60, left:100, color:'var(--fg-2)',
              fontSize:18, letterSpacing:'0.14em'}}>
              ambient accountability
            </div>

            <div style={{
              position:'absolute', inset:0,
              display:'flex', alignItems:'center', justifyContent:'center',
              transform:`scale(${camScale})`,
              transformOrigin:'center',
            }}>
              {/* Central figure */}
              <div style={{position:'relative', display:'flex', alignItems:'center', justifyContent:'center'}}>
                <Figure
                  glow={0.14 + clamp((lt-1.5)/2, 0, 1) * 0.3}
                  focus={interpolate([0, 1.8, 3.2], [0.32, 0.32, 0.92], Easing.easeOutCubic)(lt)}
                />

                {/* Other figures offset */}
                {others.map((o, i) => {
                  const appear = clamp((lt - o.delay) / 0.5, 0, 1);
                  return (
                    <div key={i} style={{
                      position:'absolute',
                      left: `calc(50% + ${o.x}px)`,
                      top: `calc(50% + ${o.y}px)`,
                      transform:`translate(-50%, -50%) scale(${0.8 * (0.6 + 0.4*appear)})`,
                      opacity: appear * 0.75,
                    }}>
                      <Figure glow={0.14} focus={0.85} tone="var(--fg-2)"/>
                    </div>
                  );
                })}

                {/* Soft connective arcs (mirror-neuron idea teased) */}
                <svg style={{position:'absolute', left:-500, top:-250, pointerEvents:'none'}}
                  width="1000" height="600" viewBox="0 0 1000 600">
                  {others.map((o, i) => {
                    const vis = clamp((lt - o.delay - 0.3)/0.8, 0, 1);
                    return (
                      <line key={i}
                        x1={500} y1={300}
                        x2={500 + o.x * 0.9} y2={300 + o.y * 0.9}
                        stroke="url(#connGrad)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        opacity={vis*0.6}
                      />
                    );
                  })}
                  <defs>
                    <linearGradient id="connGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#8959FF"/>
                      <stop offset="1" stopColor="#FF68B7"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Focus meter + +16% callout */}
            <div style={{position:'absolute', bottom:100, left:0, right:0,
              display:'flex', justifyContent:'center', alignItems:'center', gap:24}}>
              <div style={{color:'var(--fg-3)', fontSize:16, letterSpacing:'0.08em'}}>focus</div>
              <div style={{width: 360, height: 6, background:'rgba(233,234,252,0.08)', position:'relative'}}>
                <div style={{position:'absolute', left:0, top:0, bottom:0,
                  width: `${focusVal}%`,
                  background:'var(--gradient-signature)',
                  boxShadow: focusVal > 40 ? '0 0 24px rgba(137,89,255,0.5)' : 'none',
                  transition:'width 60ms linear',
                }}/>
              </div>
              <div style={{color:'var(--fg-1)', fontSize:22, fontWeight:500, fontVariantNumeric:'tabular-nums',
                width:70}}>
                {Math.round(focusVal)}%
              </div>
            </div>

            {/* +16% big callout */}
            <div style={{position:'absolute', right: 120, top: '35%',
              opacity: clamp((lt-3.2)/0.6, 0, 1),
              transform: `translateY(${clamp((lt-3.2)/0.6, 0, 1) * -20 + 20}px)`,
            }}>
              <div style={{fontSize:140, fontWeight:300, letterSpacing:'-0.03em', lineHeight:0.95}}>
                <span className="gradient-text" style={{
                  background:'var(--gradient-signature)',
                  WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent',
                  fontWeight:500,
                }}>
                  +16%
                </span>
              </div>
              <div style={{color:'var(--fg-2)', fontSize:17, letterSpacing:'0.08em', marginTop:8}}>
                just by sharing a room
              </div>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// 8.5–12 — Triplett 1898 cut.
function TriplettCyclists() {
  return (
    <Sprite local start={8.5} end={12.5}>
      {({ localTime: lt, duration }) => {
        const op = interpolate([0, 0.5, duration-0.6, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);
        // Solo vs paired: paired reaches further right
        const soloProg = interpolate([0, 2.5], [0, 0.72], Easing.easeInOutCubic)(lt);
        const pairProg = interpolate([0, 2.5], [0, 1.0], Easing.easeInOutCubic)(lt);

        return (
          <div style={{position:'absolute', inset:0, opacity: op,
            background:'#0F0F1E'}}>
            {/* Top margin label */}
            <div style={{position:'absolute', top:60, left:100, display:'flex', gap:24, alignItems:'baseline'}}>
              <div style={{color:'var(--fg-2)', fontSize:18, letterSpacing:'0.14em'}}>
                Norman Triplett
              </div>
              <div style={{color:'var(--fg-3)', fontSize:14, letterSpacing:'0.08em'}}>
                1898 · the first social-psychology experiment
              </div>
            </div>

            <div style={{position:'absolute', top:120, left:100, right:100, bottom:180}}>
              {/* Two track lanes */}
              <CyclistTrack
                label="riding alone"
                progress={soloProg}
                accent="var(--fg-2)"
                y={60}
                timeLabel={lt > 2.5 ? '  slower' : ''}
              />
              <CyclistTrack
                label="riding alongside"
                progress={pairProg}
                accent="var(--accent-rose)"
                y={280}
                glow
                timeLabel={lt > 2.5 ? '  faster' : ''}
              />
            </div>

            {/* Bottom caption */}
            <div style={{position:'absolute', bottom:70, left:100, right:100,
              color:'var(--fg-2)', fontSize:22, fontWeight:300, letterSpacing:'-0.01em',
              opacity: clamp((lt-2.7)/0.4, 0, 1)}}>
              Cyclists ride faster with another rider in view.
              <span style={{color:'var(--fg-3)'}}>  The same finding, 128 years later.</span>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

function CyclistTrack({ label, progress, accent, y, glow = false, timeLabel = '' }) {
  return (
    <div style={{position:'absolute', top:y, left:0, right:0, height:140}}>
      <div style={{color:accent, fontSize:15, letterSpacing:'0.08em', marginBottom:14}}>
        {label}
      </div>
      {/* track */}
      <div style={{position:'relative', height: 62,
        borderTop:'1px dashed rgba(233,234,252,0.15)',
        borderBottom:'1px dashed rgba(233,234,252,0.15)'}}>
        {/* start marker */}
        <div style={{position:'absolute', left:0, top:0, bottom:0, width:1, background:'rgba(233,234,252,0.25)'}}/>
        {/* finish marker */}
        <div style={{position:'absolute', right:0, top:0, bottom:0, width:1, background:'rgba(233,234,252,0.25)'}}/>
        {/* dashed lane middle */}
        <div style={{position:'absolute', top:'50%', left:0, right:0, height:1,
          background:'repeating-linear-gradient(90deg, rgba(233,234,252,0.18) 0 14px, transparent 14px 28px)'}}/>
        {/* cyclist */}
        <div style={{
          position:'absolute', top:'50%',
          left: `calc(${progress*100}% - 36px)`,
          transform:'translateY(-50%)',
          filter: glow ? 'drop-shadow(0 0 16px rgba(255,104,183,0.7))' : 'none',
        }}>
          <Cyclist accent={accent}/>
        </div>
      </div>
      <div style={{marginTop:10, color:'var(--fg-3)', fontSize:14, letterSpacing:'0.06em',
        fontVariantNumeric:'tabular-nums'}}>
        {Math.round(progress*100)}% {timeLabel}
      </div>
    </div>
  );
}

function Cyclist({ accent }) {
  // simple side-view wireframe cyclist
  return (
    <svg width="80" height="52" viewBox="0 0 80 52">
      {/* wheels */}
      <circle cx="16" cy="40" r="10" fill="none" stroke={accent} strokeWidth="1.5"/>
      <circle cx="64" cy="40" r="10" fill="none" stroke={accent} strokeWidth="1.5"/>
      {/* frame */}
      <path d="M16 40 L36 40 L52 22 L64 40 M36 40 L44 22 L52 22"
        fill="none" stroke={accent} strokeWidth="1.5" strokeLinejoin="round"/>
      {/* rider */}
      <circle cx="46" cy="14" r="4" fill="none" stroke="var(--fg-1)" strokeWidth="1.5"/>
      <path d="M46 18 Q40 24 36 30 M46 18 Q52 22 58 22"
        fill="none" stroke="var(--fg-1)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

// 12.5–16 — mirror neurons
function MirrorNeurons() {
  return (
    <Sprite local start={12.5} end={16}>
      {({ localTime: lt, duration }) => {
        const op = interpolate([0, 0.5, duration-0.6, duration], [0, 1, 1, 0], Easing.easeOutCubic)(lt);

        return (
          <div style={{position:'absolute', inset:0, opacity:op,
            display:'flex', alignItems:'center', justifyContent:'center'}}>
            {/* Two brains connected */}
            <div style={{display:'flex', alignItems:'center', gap:120, position:'relative'}}>
              <BrainGlyph pulse={lt} side="left"/>
              <div style={{fontSize:80, fontWeight:200, color:'var(--fg-2)'}}>⇌</div>
              <BrainGlyph pulse={lt + 0.3} side="right"/>
            </div>

            <div style={{position:'absolute', bottom:140, left:0, right:0, textAlign:'center'}}>
              <div style={{color:'var(--fg-1)', fontSize:52, fontWeight:300, letterSpacing:'-0.02em',
                opacity: clamp((lt-0.6)/0.6, 0, 1)}}>
                Your <span className="gradient-text" style={{fontWeight:500,
                    background:'var(--gradient-signature)',
                    WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                  mirror neurons
                </span> are already working.
              </div>
              <div style={{color:'var(--fg-2)', fontSize:20, letterSpacing:'0.04em', marginTop:16,
                opacity: clamp((lt-1.4)/0.6, 0, 1)}}>
                Watching others focus is how you learn to focus.
              </div>
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

function BrainGlyph({ pulse, side }) {
  // schematic brain made of nested arcs
  const pulseT = (pulse % 1.6) / 1.6;
  const glow = 0.3 + 0.5 * Math.sin(pulse * 2.5) ** 2;
  return (
    <div style={{position:'relative', width: 220, height: 220,
      filter:`drop-shadow(0 0 ${20+glow*30}px rgba(137,89,255,${glow*0.6}))`}}>
      <svg width="220" height="220" viewBox="0 0 220 220">
        <defs>
          <linearGradient id={`bg-${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8959FF"/>
            <stop offset="1" stopColor="#FF68B7"/>
          </linearGradient>
        </defs>
        {/* outer silhouette */}
        <path d="M60 110 Q60 60 110 60 Q160 60 160 110 Q160 160 110 160 Q60 160 60 110 Z"
          fill="none" stroke={`url(#bg-${side})`} strokeWidth="1.5"/>
        {/* inner curves */}
        <path d="M80 90 Q110 70 140 90 Q150 110 140 130 Q110 150 80 130 Q70 110 80 90 Z"
          fill="none" stroke={`url(#bg-${side})`} strokeWidth="1" opacity="0.7"/>
        <path d="M95 100 Q110 90 125 100 Q132 115 125 125 Q110 135 95 125 Q88 115 95 100 Z"
          fill="none" stroke={`url(#bg-${side})`} strokeWidth="1" opacity="0.5"/>
        {/* pulse dots */}
        {[0, 0.3, 0.6].map(o => {
          const p = (pulseT + o) % 1;
          return (
            <circle key={o} cx={60 + p*100} cy={110} r="2"
              fill="#FF68B7" opacity={1 - p}/>
          );
        })}
      </svg>
    </div>
  );
}

Object.assign(window, { Scene3Ambient });
