// End-of-Day reflection.

function EndOfDayScreen() {
  const [rating, setRating] = React.useState('steady');
  return (
    <PhoneFrame label="End of Day">
      <div style={{ position: 'absolute', inset: 0, background: '#0A0A0F', overflow: 'hidden' }}>
        {/* Dim home behind */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.3 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at top, rgba(179,65,255,0.15), transparent 60%)' }} />
          <ParticleField density={20} color="rgba(216,159,255,0.4)"/>
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }} />

        {/* Sheet */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          background: 'rgba(20,20,28,0.94)',
          backdropFilter: 'blur(28px)',
          border: '1px solid rgba(255,255,255,0.06)', borderBottom: 'none',
          padding: '14px 20px 30px',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>
          <div style={{ width: 40, height: 4, borderRadius: 99, background: '#3F3F4A', margin: '0 auto 16px' }} />
          <SectionLabel>END OF DAY</SectionLabel>
          <h2 style={{
            margin: '6px 0 14px',
            fontFamily: 'var(--geist)', fontSize: 22, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.3,
          }}>How did today shape you?</h2>

          <div style={{ marginBottom: 16 }}>
            <SystemMessage>
              {`> Day 38 concludes. Reflect.`}
            </SystemMessage>
          </div>

          {/* Daily XP summary */}
          <div style={{
            marginBottom: 16, padding: 14, borderRadius: 12,
            background: '#1C1C28', border: '1px solid #2A2A36',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <SectionLabel>TODAY'S HAUL</SectionLabel>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 4 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 24, fontWeight: 700, color: '#F5F5F8', fontVariantNumeric: 'tabular-nums' }}>340</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A' }}>XP · 4 quests</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <RewardChip stat="STR" xp={120}/>
              <RewardChip stat="FOC" xp={140}/>
              <RewardChip stat="INT" xp={80}/>
            </div>
          </div>

          {/* Text area */}
          <div style={{
            padding: 14, borderRadius: 12, background: '#0F0F18', border: '1px solid #2A2A36',
            minHeight: 110,
            fontFamily: 'var(--geist)', fontSize: 14, color: '#6B6B7A', lineHeight: 1.5,
          }}>
            <span style={{ color: '#3F3F4A' }}>Tonight I held the line on focus, slipped on movement…</span>
            <span style={{ display: 'inline-block', width: 2, height: 16, background: '#B0B0BC', marginLeft: 1, verticalAlign: '-3px', animation: 'yl-cursor 1s steps(1) infinite' }} />
          </div>

          {/* Voice button */}
          <div style={{ marginTop: 10 }}>
            <button style={{
              width: '100%', height: 38, borderRadius: 10,
              background: 'transparent', border: '1px dashed #2A2A36',
              fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 500, color: '#6B6B7A',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
              Record reflection · Premium
            </button>
          </div>

          {/* Rating chips */}
          <div style={{ marginTop: 16 }}>
            <SectionLabel style={{ marginBottom: 8 }}>HOW DID THE DAY FEEL?</SectionLabel>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { id: 'strong', label: 'Strong', color: '#4BFF7E' },
                { id: 'steady', label: 'Steady', color: '#B341FF' },
                { id: 'weak', label: 'Weak', color: '#6B6B7A' },
              ].map((r) => {
                const isActive = rating === r.id;
                return (
                  <button key={r.id} onClick={() => setRating(r.id)} style={{
                    flex: 1, height: 44, borderRadius: 10,
                    background: isActive ? `${r.color}1A` : '#0A0A0F',
                    border: `1px solid ${isActive ? r.color + '88' : '#2A2A36'}`,
                    fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 600,
                    color: isActive ? r.color : '#B0B0BC', cursor: 'pointer',
                  }}>{r.label}</button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <PrimaryButton>Seal the day</PrimaryButton>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

Object.assign(window, { EndOfDayScreen });
