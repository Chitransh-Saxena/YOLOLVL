// Character Detail screen.

function CharacterScreen({ tab = 'stats' }) {
  return (
    <PhoneFrame label="Character">
      <div className="yl-scroll" style={{
        position: 'relative',
        background: 'radial-gradient(ellipse 80% 50% at 50% 40%, rgba(179,65,255,0.18) 0%, transparent 60%), #0A0A0F',
        paddingBottom: 100,
      }}>
        <ParticleField density={20} color="rgba(216,159,255,0.4)" />

        {/* Top chrome */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px 0', position: 'relative', zIndex: 5 }}>
          <button style={{ background: 'rgba(20,20,28,0.7)', border: '1px solid #2A2A36', width: 36, height: 36, borderRadius: 12, color: '#F5F5F8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(12px)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <SectionLabel style={{ letterSpacing: 1.6 }}>CHARACTER</SectionLabel>
          <button style={{ background: 'rgba(20,20,28,0.7)', border: '1px solid #2A2A36', width: 36, height: 36, borderRadius: 12, color: '#F5F5F8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>
          </button>
        </div>

        {/* Hero avatar with floating LV label */}
        <div style={{ height: 420, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 4 }}>
            <SectionLabel style={{ marginBottom: 0 }}>LEVEL</SectionLabel>
            <div style={{
              fontFamily: 'var(--mono)', fontSize: 56, fontWeight: 800,
              color: '#F5F5F8', lineHeight: 1, letterSpacing: -2,
              fontVariantNumeric: 'tabular-nums',
              textShadow: '0 0 20px rgba(179,65,255,0.5)',
            }}>14</div>
          </div>
          <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 4, textAlign: 'right' }}>
            <SectionLabel style={{ marginBottom: 0 }}>TIER</SectionLabel>
            <div style={{
              fontFamily: 'var(--geist)', fontSize: 17, fontWeight: 700,
              color: '#D89FFF', marginTop: 2,
            }}>Awakened</div>
          </div>
          <AvatarHero size={340} tier={4} color="#B341FF" />
          {/* Allocation banner */}
          <div style={{ position: 'absolute', left: 20, right: 20, bottom: 12, zIndex: 4 }}>
            <div style={{
              borderRadius: 12,
              background: 'rgba(28,28,40,0.7)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(179,65,255,0.4)',
              padding: '12px 14px',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(179,65,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B341FF" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: '#F5F5F8' }}>2 unallocated points</div>
                <div style={{ fontFamily: 'var(--geist)', fontSize: 11, color: '#B0B0BC', marginTop: 1 }}>Distribute to grow</div>
              </div>
              <button style={{ background: '#B341FF', border: 'none', height: 30, padding: '0 14px', borderRadius: 8, color: '#fff', fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Allocate</button>
            </div>
          </div>
        </div>

        {/* Name + class */}
        <div style={{ padding: '0 20px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <div style={{ fontFamily: 'var(--geist)', fontSize: 24, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.3 }}>Hunter K.</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: '#B0B0BC', marginTop: 4, letterSpacing: 1.2 }}>MYSTIC · AWAKENED HUNTER</div>
        </div>

        {/* Tab bar */}
        <div style={{ padding: '20px 20px 0', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', gap: 4, padding: 4, background: '#14141C', borderRadius: 12, border: '1px solid #2A2A36' }}>
            {['stats', 'history', 'cosmetics'].map((t) => (
              <button key={t} style={{
                flex: 1, height: 36, borderRadius: 8,
                background: tab === t ? '#1C1C28' : 'transparent',
                border: tab === t ? '1px solid #2A2A36' : '1px solid transparent',
                fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600,
                color: tab === t ? '#F5F5F8' : '#6B6B7A',
                textTransform: 'capitalize', cursor: 'pointer',
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div style={{ padding: '20px 20px 0', position: 'relative', zIndex: 2 }}>
          {tab === 'stats' && <StatsGrid />}
          {tab === 'history' && <HistoryTab />}
          {tab === 'cosmetics' && <CosmeticsTab />}
        </div>
      </div>
      <BottomNav active="profile" />
    </PhoneFrame>
  );
}

function StatsGrid() {
  const stats = [
    { stat: 'STR', val: 32, delta: '+4', data: [28, 28, 29, 29, 30, 31, 32] },
    { stat: 'AGI', val: 18, delta: '+2', data: [16, 16, 16, 17, 17, 18, 18] },
    { stat: 'END', val: 25, delta: '+3', data: [22, 23, 23, 24, 24, 25, 25] },
    { stat: 'INT', val: 22, delta: '+1', data: [21, 21, 21, 22, 22, 22, 22] },
    { stat: 'FOC', val: 41, delta: '+5', data: [36, 37, 38, 39, 40, 40, 41] },
    { stat: 'CHR', val: 12, delta: '+0', data: [12, 12, 12, 12, 12, 12, 12] },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {stats.map((s) => {
        const m = STAT_META[s.stat];
        return (
          <div key={s.stat} style={{
            borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36',
            padding: 14, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.06 }}>
              <StatIcon stat={s.stat} size={70} color={m.color}/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <StatIcon stat={s.stat} size={16}/>
              <SectionLabel color={m.color} style={{ letterSpacing: 1.2 }}>{m.label}</SectionLabel>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700, color: '#F5F5F8', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{s.val}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: s.delta === '+0' ? '#6B6B7A' : '#4BFF7E' }}>{s.delta}</div>
            </div>
            <div style={{ marginTop: 10 }}>
              <StatSparkline data={s.data} color={m.color} width={150} height={28}/>
            </div>
            <div style={{ marginTop: 2, fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>30D · {s.delta === '+0' ? 'flat' : `${s.delta} this week`}</div>
          </div>
        );
      })}
    </div>
  );
}

function HistoryTab() {
  return (
    <div>
      <SectionLabel style={{ marginBottom: 10 }}>ACTIVITY · LAST 12 WEEKS</SectionLabel>
      <div style={{ background: '#1C1C28', border: '1px solid #2A2A36', borderRadius: 12, padding: 14 }}>
        <Heatmap weeks={12} fillFn={(w, d) => {
          // Pseudo-deterministic
          const v = ((w * 7 + d) * 9301 % 233280) / 233280;
          if (d === 6 && w < 3) return 0;
          if (v < 0.3) return 0;
          if (v < 0.5) return 0.3;
          if (v < 0.75) return 0.6;
          return 1;
        }} />
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>LESS</span>
          <div style={{ display: 'flex', gap: 3 }}>
            {[0, 0.3, 0.6, 1].map((v, i) => (
              <div key={i} style={{
                width: 11, height: 11, borderRadius: 2,
                background: v === 0 ? '#1C1C28' : `rgba(179,65,255,${v < 0.4 ? 0.25 : v < 0.7 ? 0.55 : 0.95})`,
                border: v === 0 ? '1px solid #2A2A36' : 'none',
              }} />
            ))}
          </div>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>MORE</span>
        </div>
      </div>

      <SectionLabel style={{ margin: '20px 0 10px' }}>LEVEL-UP EVENTS</SectionLabel>
      <div style={{ background: '#1C1C28', border: '1px solid #2A2A36', borderRadius: 12, overflow: 'hidden' }}>
        {[
          { lvl: 14, when: 'Apr 28 · 9:14 PM', note: 'Awakened Tier reached' },
          { lvl: 13, when: 'Apr 19 · 7:32 PM', note: '+2 stat points' },
          { lvl: 12, when: 'Apr 10 · 11:08 AM', note: '+2 stat points' },
          { lvl: 11, when: 'Apr 02 · 8:01 PM', note: '+2 stat points' },
        ].map((e, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderTop: i ? '1px solid #2A2A36' : 'none' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(179,65,255,0.12)', border: '1px solid rgba(179,65,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: '#D89FFF' }}>{e.lvl}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 600, color: '#F5F5F8' }}>{e.note}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A', marginTop: 2 }}>{e.when}</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B6B7A" strokeWidth="1.8" strokeLinecap="round"><path d="M9 6l6 6-6 6"/></svg>
          </div>
        ))}
      </div>
    </div>
  );
}

function CosmeticsTab() {
  return (
    <div>
      <div style={{
        borderRadius: 12, background: 'rgba(179,65,255,0.08)', border: '1px solid rgba(179,65,255,0.3)',
        padding: 14, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
      }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(179,65,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D89FFF" strokeWidth="1.8" strokeLinecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
        </div>
        <div style={{ flex: 1, fontFamily: 'var(--geist)', fontSize: 13, color: '#D89FFF' }}>
          Premium Cosmetics · Locked
        </div>
        <SmallButton variant="outline">Unlock</SmallButton>
      </div>
      <SectionLabel style={{ marginBottom: 10 }}>AURA VARIANTS</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[
          { name: 'Violet', color: '#B341FF', owned: true },
          { name: 'Crimson', color: '#FF4B4B' },
          { name: 'Verdant', color: '#4BFF7E' },
          { name: 'Solar', color: '#FFB84B' },
        ].map((c) => (
          <div key={c.name} style={{
            borderRadius: 12, background: '#1C1C28', border: c.owned ? '1px solid rgba(179,65,255,0.5)' : '1px solid #2A2A36',
            padding: 14, opacity: c.owned ? 1 : 0.5, height: 130, position: 'relative', overflow: 'hidden',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            <div style={{ width: 50, height: 50, borderRadius: '50%', background: `radial-gradient(circle, ${c.color}cc 0%, ${c.color}44 50%, transparent 80%)` }} />
            <div style={{ fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: '#F5F5F8' }}>{c.name}</div>
            {!c.owned && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B6B7A" strokeWidth="1.8" style={{ position: 'absolute', top: 10, right: 10 }}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { CharacterScreen });
