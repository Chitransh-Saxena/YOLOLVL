// Level-Up cinematic overlay.

function LevelUpScreen({ showAlloc = false }) {
  return (
    <PhoneFrame label="Level Up" statusBarMode="light">
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 45%, rgba(179,65,255,0.35) 0%, rgba(123,31,189,0.15) 25%, transparent 60%), #000',
      }}>
        {/* Radial flash */}
        <div style={{
          position: 'absolute', inset: '-30%',
          background: 'radial-gradient(circle, rgba(179,65,255,0.4) 0%, rgba(255,111,216,0.15) 30%, transparent 65%)',
          animation: 'yl-radial-explode 2.4s ease-out infinite',
        }} />
        {/* Particle field — denser for cinematic */}
        <ParticleField density={40} color="rgba(216,159,255,0.7)" />

        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '70px 24px 0',
        }}>
          {/* LEVEL UP text */}
          <div style={{
            fontFamily: 'var(--mono)', fontSize: 42, fontWeight: 800,
            color: '#fff', letterSpacing: 2,
            textShadow: '0 0 16px rgba(179,65,255,0.7), 0 0 32px rgba(179,65,255,0.4)',
            marginTop: showAlloc ? 0 : 24,
          }}>LEVEL UP</div>

          {/* Subtitle */}
          <div style={{
            marginTop: 8, fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 600,
            color: '#D89FFF', letterSpacing: 0.8,
          }}>
            Level 14<span style={{ animation: 'yl-cursor 1s steps(1) infinite', marginLeft: 2 }}>▎</span>
          </div>

          {/* Tier ascension caption */}
          <div style={{
            marginTop: 20, fontFamily: 'var(--mono)', fontSize: 10, color: '#D89FFF',
            letterSpacing: 1.8, opacity: 0.85,
            border: '1px solid rgba(216,159,255,0.4)',
            padding: '5px 12px', borderRadius: 99,
          }}>AWAKENED TIER REACHED</div>

          {/* Avatar */}
          <div style={{ marginTop: showAlloc ? 14 : 30, transform: 'scale(1.05)' }}>
            <AvatarHero size={showAlloc ? 240 : 320} tier={4} color="#B341FF" />
          </div>

          {/* System voice caption */}
          {!showAlloc && (
            <div style={{
              marginTop: 8,
              maxWidth: 320, textAlign: 'center',
              fontFamily: 'var(--mono)', fontSize: 12, color: '#D89FFF', lineHeight: 1.6,
              letterSpacing: 0.4, fontStyle: 'italic',
            }}>
              "The System recognizes your discipline.<br/>The path widens."
            </div>
          )}
        </div>

        {/* Bottom stat-allocation panel */}
        {showAlloc ? <AllocPanel /> : (
          <div style={{
            position: 'absolute', left: 24, right: 24, bottom: 36,
          }}>
            <PrimaryButton>Continue</PrimaryButton>
          </div>
        )}
      </div>
    </PhoneFrame>
  );
}

function AllocPanel() {
  const [allocs, setAllocs] = React.useState({ STR: 1, FOC: 1, AGI: 0, END: 0, INT: 0, CHR: 0 });
  const used = Object.values(allocs).reduce((a, b) => a + b, 0);
  const total = 2;
  const remaining = total - used;

  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0,
      borderTopLeftRadius: 24, borderTopRightRadius: 24,
      background: 'rgba(20,20,28,0.92)',
      backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
      border: '1px solid rgba(255,255,255,0.08)', borderBottom: 'none',
      padding: '16px 20px 24px',
      boxShadow: '0 -8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
    }}>
      <div style={{ width: 40, height: 4, borderRadius: 99, background: '#3F3F4A', margin: '0 auto 14px' }} />
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div>
          <SectionLabel>UNALLOCATED</SectionLabel>
          <div style={{ fontFamily: 'var(--geist)', fontSize: 18, fontWeight: 700, color: '#F5F5F8', marginTop: 2 }}>+2 Stat Points</div>
        </div>
        <div style={{
          fontFamily: 'var(--mono)', fontSize: 11, color: remaining === 0 ? '#4BFF7E' : '#D89FFF',
          letterSpacing: 1, padding: '4px 8px', borderRadius: 4,
          border: `1px solid ${remaining === 0 ? 'rgba(75,255,126,0.4)' : 'rgba(216,159,255,0.4)'}`,
        }}>{remaining} LEFT</div>
      </div>

      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {['STR','AGI','END','INT','FOC','CHR'].map((s) => {
          const m = STAT_META[s];
          const base = { STR:31, AGI:18, END:25, INT:22, FOC:40, CHR:12 }[s];
          const v = allocs[s];
          const canPlus = remaining > 0;
          const canMinus = v > 0;
          return (
            <div key={s} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 12px', borderRadius: 10,
              background: v > 0 ? `${m.color}10` : '#0A0A0F',
              border: `1px solid ${v > 0 ? m.color + '44' : '#2A2A36'}`,
            }}>
              <StatIcon stat={s} size={18}/>
              <div style={{ flex: 1, fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: '#F5F5F8' }}>{m.name}</div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: '#6B6B7A' }}>{base}</span>
              <button onClick={() => canMinus && setAllocs((a) => ({...a, [s]: a[s] - 1}))} style={{
                width: 26, height: 26, borderRadius: 6,
                background: canMinus ? '#1C1C28' : '#14141C',
                border: '1px solid #2A2A36', color: canMinus ? '#B0B0BC' : '#3F3F4A',
                cursor: canMinus ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>−</button>
              <div style={{
                minWidth: 24, textAlign: 'center',
                fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700,
                color: v > 0 ? m.color : '#3F3F4A',
              }}>+{v}</div>
              <button onClick={() => canPlus && setAllocs((a) => ({...a, [s]: a[s] + 1}))} style={{
                width: 26, height: 26, borderRadius: 6,
                background: canPlus ? m.color : '#14141C',
                border: 'none', color: canPlus ? '#fff' : '#3F3F4A',
                cursor: canPlus ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
              }}>+</button>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 14 }}>
        <PrimaryButton disabled={remaining !== 0}>
          {remaining === 0 ? 'Confirm Allocation' : `Allocate ${remaining} more`}
        </PrimaryButton>
      </div>
    </div>
  );
}

Object.assign(window, { LevelUpScreen });
