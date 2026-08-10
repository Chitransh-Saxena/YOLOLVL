// Onboarding — 5 sample screens (the spec calls for 8; these are the key inflection moments).

// 1. Welcome — brand reveal + tagline + CTA
function OnbWelcome() {
  return (
    <PhoneFrame label="Welcome" noNav={false}>
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(179,65,255,0.2) 0%, rgba(123,31,189,0.05) 40%, transparent 70%), #0A0A0F',
      }}>
        <ParticleField density={32} color="rgba(216,159,255,0.55)"/>

        {/* Skip */}
        <div style={{ position: 'absolute', top: 14, right: 20, fontFamily: 'var(--geist)', fontSize: 13, color: '#6B6B7A' }}>Skip</div>

        <div style={{
          position: 'absolute', inset: '15% 24px 0',
          display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        }}>
          <SectionLabel color="#B341FF" style={{ letterSpacing: 2, marginBottom: 36 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#B341FF', boxShadow: '0 0 6px #B341FF', animation: 'yl-pulse-dot 2s infinite' }} />
              SYSTEM · v2.0
            </span>
          </SectionLabel>
          <h1 style={{
            margin: 0, fontFamily: 'var(--geist)', fontSize: 40, fontWeight: 700,
            color: '#F5F5F8', letterSpacing: -1, lineHeight: 1.05,
          }}>This is not<br/>an app.</h1>
          <h2 style={{
            margin: '14px 0 0', fontFamily: 'var(--geist)', fontSize: 40, fontWeight: 700,
            color: 'transparent',
            background: 'linear-gradient(90deg, #B341FF 0%, #FF6FD8 100%)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text',
            letterSpacing: -1, lineHeight: 1.05,
          }}>This is a system.</h2>

          <p style={{
            margin: '32px 0 0', fontFamily: 'var(--geist)', fontSize: 15,
            color: '#B0B0BC', lineHeight: 1.55, maxWidth: 320,
          }}>
            Track your real life like an RPG.<br/>Build the character you want to become.
          </p>
        </div>

        {/* Logo monogram */}
        <div style={{ position: 'absolute', bottom: 200, left: '50%', transform: 'translateX(-50%)' }}>
          <YLLogo size={72}/>
        </div>

        {/* CTA */}
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 60 }}>
          <PrimaryButton>Begin Awakening →</PrimaryButton>
          <div style={{ marginTop: 12, textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 1.2 }}>
            AWAKEN · LEVEL UP · REPEAT
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

// 2. Goals — pick up to 3
function OnbGoals() {
  const [picked, setPicked] = React.useState(['strength', 'focus']);
  const goals = [
    { id: 'strength', name: 'Fitness & Strength', stats: ['STR','AGI','END'] },
    { id: 'knowledge', name: 'Knowledge & Mastery', stats: ['INT'] },
    { id: 'focus', name: 'Discipline & Focus', stats: ['FOC'] },
    { id: 'charisma', name: 'Charisma & Presence', stats: ['CHR'] },
    { id: 'health', name: 'Health & Recovery', stats: ['END'] },
    { id: 'custom', name: 'Custom Path', stats: [] },
  ];

  return (
    <PhoneFrame label="Goals">
      <div className="yl-scroll" style={{
        background: '#0A0A0F', padding: '14px 20px 30px', position: 'relative',
      }}>
        <ParticleField density={8} color="rgba(216,159,255,0.25)"/>

        {/* Progress dots */}
        <ProgressDots active={1} total={5}/>

        <h1 style={{
          margin: '32px 0 6px', fontFamily: 'var(--geist)', fontSize: 30, fontWeight: 700,
          color: '#F5F5F8', letterSpacing: -0.6, lineHeight: 1.15,
        }}>What are you<br/>here to build?</h1>
        <p style={{ margin: '0 0 24px', fontFamily: 'var(--geist)', fontSize: 14, color: '#B0B0BC' }}>
          Pick up to 3. The System will calibrate.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {goals.map((g) => {
            const isPicked = picked.includes(g.id);
            return (
              <button key={g.id}
                onClick={() => setPicked((p) => p.includes(g.id) ? p.filter((x) => x !== g.id) : (p.length < 3 ? [...p, g.id] : p))}
                style={{
                  position: 'relative', aspectRatio: '1 / 1',
                  borderRadius: 16,
                  background: 'rgba(28,28,40,0.6)',
                  backdropFilter: 'blur(20px)',
                  border: isPicked ? '2px solid rgba(179,65,255,0.7)' : '1px solid #2A2A36',
                  cursor: 'pointer', textAlign: 'left',
                  padding: 16, overflow: 'hidden',
                  transform: isPicked ? 'scale(1.02)' : 'scale(1)', transition: 'transform 200ms',
                  boxShadow: isPicked ? '0 0 0 4px rgba(179,65,255,0.12)' : '0 1px 0 rgba(255,255,255,0.04) inset',
                }}>
                {/* stat color bg glow */}
                {g.stats[0] && (
                  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 100% 100%, ${STAT_META[g.stats[0]].color}22 0%, transparent 65%)`, pointerEvents: 'none' }} />
                )}
                <div style={{ display: 'flex', gap: 4, position: 'relative' }}>
                  {g.stats.map((s) => <div key={s} style={{ width: 18, height: 18, borderRadius: 6, background: `${STAT_META[s].color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><StatIcon stat={s} size={11}/></div>)}
                  {g.id === 'custom' && <div style={{ width: 18, height: 18, borderRadius: 6, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D89FFF', fontSize: 14 }}>✦</div>}
                </div>
                <div style={{
                  position: 'absolute', bottom: 14, left: 14, right: 14,
                  fontFamily: 'var(--geist)', fontSize: 15, fontWeight: 600, color: '#F5F5F8', lineHeight: 1.3,
                }}>{g.name}</div>
                {isPicked && (
                  <div style={{ position: 'absolute', top: 14, right: 14, width: 22, height: 22, borderRadius: '50%', background: '#B341FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M4 12l5 5L20 6"/></svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A', letterSpacing: 0.6 }}>{picked.length} / 3 SELECTED</span>
          <PrimaryButton full={false} height={48}>Continue →</PrimaryButton>
        </div>
      </div>
    </PhoneFrame>
  );
}

// 3. Archetype — choose your form
function OnbArchetype() {
  const [picked, setPicked] = React.useState('mystic');
  const [color, setColor] = React.useState('#B341FF');
  const archetypes = [
    { id: 'warrior', name: 'Warrior', desc: 'Pure strength · gear-heavy' },
    { id: 'scholar', name: 'Scholar', desc: 'Intellect path · tome' },
    { id: 'mystic',  name: 'Mystic',  desc: 'Focus path · aura' },
    { id: 'hunter',  name: 'Hunter',  desc: 'Agile · hooded form' },
  ];
  const colors = ['#B341FF','#FF4B4B','#4BD9FF','#4BFF7E','#FFB84B','#FF6FD8'];

  return (
    <PhoneFrame label="Archetype">
      <div style={{
        position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 50% at 50% 35%, ${color}22 0%, transparent 65%), #0A0A0F`,
        overflow: 'hidden',
      }}>
        <ParticleField density={16} color={`${color}77`}/>

        <ProgressDots active={2} total={5} style={{ position: 'absolute', top: 14, left: 0, right: 0 }}/>

        <h1 style={{
          position: 'absolute', top: 64, left: 24, right: 24, margin: 0,
          fontFamily: 'var(--geist)', fontSize: 28, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.6, textAlign: 'center',
        }}>Choose your form</h1>

        {/* Avatar preview */}
        <div style={{ position: 'absolute', top: 110, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <AvatarHero size={300} tier={picked === 'warrior' ? 3 : picked === 'scholar' ? 3 : picked === 'mystic' ? 4 : 3} color={color}/>
        </div>

        {/* Archetype scroll */}
        <div style={{ position: 'absolute', top: 410, left: 0, right: 0, padding: '0 20px' }}>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginRight: -20, paddingRight: 20 }}>
            {archetypes.map((a) => {
              const isPicked = picked === a.id;
              return (
                <button key={a.id} onClick={() => setPicked(a.id)} style={{
                  flexShrink: 0, width: 130, padding: '14px 12px', borderRadius: 12,
                  background: isPicked ? `${color}10` : '#1C1C28',
                  border: isPicked ? `1.5px solid ${color}99` : '1px solid #2A2A36',
                  textAlign: 'center', cursor: 'pointer',
                  boxShadow: isPicked ? `0 0 0 4px ${color}1A` : 'none',
                }}>
                  <div style={{ fontFamily: 'var(--geist)', fontSize: 15, fontWeight: 700, color: isPicked ? '#F5F5F8' : '#F5F5F8' }}>{a.name}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#6B6B7A', letterSpacing: 0.4, marginTop: 4 }}>{a.desc}</div>
                </button>
              );
            })}
          </div>

          {/* Aura color */}
          <div style={{ marginTop: 24 }}>
            <SectionLabel style={{ textAlign: 'center', marginBottom: 12 }}>SIGNATURE AURA</SectionLabel>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              {colors.map((c) => (
                <button key={c} onClick={() => setColor(c)} style={{
                  width: 34, height: 34, borderRadius: '50%', cursor: 'pointer',
                  background: c, border: 'none',
                  boxShadow: color === c ? `0 0 0 2px #0A0A0F, 0 0 0 4px ${c}, 0 0 16px ${c}99` : `0 0 8px ${c}55`,
                }}/>
              ))}
            </div>
          </div>

          <div style={{ position: 'absolute', left: 20, right: 20, bottom: 24 }}>
            <PrimaryButton color={color}>Continue →</PrimaryButton>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

// 4. Assessment — single stat question
function OnbAssessment() {
  const [pick, setPick] = React.useState(2);
  const opts = ['0 – 5','6 – 15','16 – 30','31+'];

  return (
    <PhoneFrame label="Assessment">
      <div style={{
        position: 'absolute', inset: 0, background: '#0A0A0F', overflow: 'hidden',
      }}>
        {/* Subtle red haze for STR */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 50% 25%, rgba(255,75,75,0.18) 0%, transparent 65%)' }}/>
        <ParticleField density={10} color="rgba(255,75,75,0.3)"/>

        {/* Step progress (6 dots — one per stat) */}
        <div style={{ position: 'absolute', top: 14, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{
              width: 16, height: 4, borderRadius: 99,
              background: i < 2 ? '#FF4B4B' : i === 2 ? '#FF4B4B' : '#2A2A36',
              opacity: i === 2 ? 1 : i < 2 ? 0.7 : 1,
            }}/>
          ))}
        </div>

        {/* Stat icon huge top, fills as user progresses */}
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 96, height: 96, position: 'relative' }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 24,
              background: 'radial-gradient(circle, rgba(255,75,75,0.3) 0%, transparent 70%)',
            }}/>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <StatIcon stat="STR" size={56}/>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', top: 180, left: 24, right: 24, textAlign: 'center' }}>
          <SectionLabel color="#FF4B4B" style={{ letterSpacing: 2 }}>03 · STRENGTH</SectionLabel>
          <h1 style={{
            margin: '12px 0 8px', fontFamily: 'var(--geist)', fontSize: 26, fontWeight: 700,
            color: '#F5F5F8', letterSpacing: -0.5, lineHeight: 1.2,
          }}>How many push-ups<br/>in one set?</h1>
          <p style={{ margin: 0, fontFamily: 'var(--geist)', fontSize: 13, color: '#6B6B7A' }}>
            Honest answers calibrate the System.
          </p>
        </div>

        <div style={{ position: 'absolute', top: 360, left: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {opts.map((o, i) => {
            const isPicked = pick === i;
            return (
              <button key={i} onClick={() => setPick(i)} style={{
                padding: '16px 18px', borderRadius: 12, textAlign: 'left',
                background: isPicked ? 'rgba(255,75,75,0.1)' : '#1C1C28',
                border: isPicked ? '1.5px solid rgba(255,75,75,0.7)' : '1px solid #2A2A36',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                transform: isPicked ? 'scale(1.01)' : 'scale(1)', transition: '200ms',
                boxShadow: isPicked ? '0 0 0 4px rgba(255,75,75,0.1)' : 'none',
              }}>
                <div>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 1.2, marginRight: 10 }}>{['A','B','C','D'][i]}</span>
                  <span style={{ fontFamily: 'var(--geist)', fontSize: 16, fontWeight: 600, color: '#F5F5F8' }}>{o}</span>
                </div>
                {isPicked && (
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#FF4B4B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M4 12l5 5L20 6"/></svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 32 }}>
          <PrimaryButton color="#FF4B4B">Continue →</PrimaryButton>
        </div>
      </div>
    </PhoneFrame>
  );
}

// 5. Avatar Reveal — cinematic
function OnbReveal() {
  return (
    <PhoneFrame label="Avatar Reveal">
      <div style={{
        position: 'absolute', inset: 0, background: '#000', overflow: 'hidden',
      }}>
        {/* Starfield */}
        <ParticleField density={60} color="rgba(255,255,255,0.4)"/>
        {/* Center glow */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at 50% 38%, rgba(179,65,255,0.35) 0%, rgba(123,31,189,0.1) 30%, transparent 65%)',
        }}/>

        <div style={{ position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
          <AvatarHero size={300} tier={2} color="#B341FF"/>
        </div>

        <div style={{
          position: 'absolute', bottom: 130, left: 24, right: 24,
        }}>
          <div style={{
            borderRadius: 12,
            background: 'rgba(20,20,28,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderLeft: '2px solid #B341FF',
            padding: '16px 18px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#B341FF', boxShadow: '0 0 6px #B341FF', animation: 'yl-pulse-dot 2s infinite' }}/>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600, color: '#B341FF', letterSpacing: 1.6 }}>SYSTEM</span>
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: '#D89FFF', lineHeight: 1.6, letterSpacing: 0.2 }}>
              {`> Form acquired.\n> Designation: Mystic.\n> Day 1 of 66 begins.`}
              <span style={{ display: 'inline-block', width: 7, height: 14, background: '#B341FF', marginLeft: 2, verticalAlign: '-2px', animation: 'yl-cursor 1s steps(1) infinite' }} />
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 36 }}>
          <PrimaryButton>Enter the System →</PrimaryButton>
        </div>
      </div>
    </PhoneFrame>
  );
}

// Shared helpers
function ProgressDots({ active, total, style }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, ...style }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          width: i === active ? 24 : 8, height: 4, borderRadius: 99,
          background: i <= active ? '#B341FF' : '#2A2A36',
          transition: '160ms',
        }} />
      ))}
    </div>
  );
}

function YLLogo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <linearGradient id="ylgrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B341FF"/>
          <stop offset="1" stopColor="#FF6FD8"/>
        </linearGradient>
      </defs>
      {/* Y over L monogram */}
      <path d="M12 12 L24 30 L24 50 M24 30 L36 12 M36 32 L36 52 L52 52" fill="none" stroke="url(#ylgrad)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="6" y="56" width="52" height="2" rx="1" fill="#B341FF" opacity="0.7"/>
    </svg>
  );
}

Object.assign(window, { OnbWelcome, OnbGoals, OnbArchetype, OnbAssessment, OnbReveal });
