// Habit Library — searchable, filterable, grid.

function HabitLibrary() {
  const filters = ['All', 'STR', 'AGI', 'END', 'INT', 'FOC', 'CHR', 'T1', 'T2', 'T3'];
  const [active, setActive] = React.useState('All');

  const habits = [
    { icon: '⚔', name: 'Forge of Iron', stat: 'STR', tier: 'T2', added: true },
    { icon: '🜂', name: 'Cold Steel', stat: 'STR', tier: 'T3' },
    { icon: '⚡', name: 'Lightning Drill', stat: 'AGI', tier: 'T2' },
    { icon: '∞', name: 'The Long Path', stat: 'END', tier: 'T3', added: true },
    { icon: '◐', name: 'Silent Hour', stat: 'FOC', tier: 'T1', added: true },
    { icon: '📖', name: "Vessel of Words", stat: 'INT', tier: 'T2', added: true },
    { icon: '◇', name: "Mirror Trial", stat: 'CHR', tier: 'T2' },
    { icon: '✦', name: "Mind's Edge", stat: 'INT', tier: 'T2', added: true },
    { icon: '◈', name: 'Hollow Rest', stat: 'END', tier: 'T1' },
    { icon: '⟁', name: 'Iron Will', stat: 'FOC', tier: 'T3' },
    { icon: '◐', name: 'Open Hand', stat: 'CHR', tier: 'T1' },
    { icon: '▲', name: 'Apex Run', stat: 'AGI', tier: 'T3' },
  ];

  return (
    <PhoneFrame label="Habits">
      <div className="yl-scroll" style={{ background: '#0A0A0F', padding: '12px 20px 110px', position: 'relative' }}>
        <ScreenLabel title="Habit Library" right={
          <button style={{ background: '#14141C', border: '1px solid #2A2A36', width: 36, height: 36, borderRadius: 12, color: '#B0B0BC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
          </button>
        } />

        {/* Search */}
        <div style={{
          marginTop: 16, height: 44, padding: '0 14px', borderRadius: 12,
          background: 'rgba(28,28,40,0.6)', backdropFilter: 'blur(12px)', border: '1px solid #2A2A36',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6B7A" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>
          <span style={{ flex: 1, fontFamily: 'var(--geist)', fontSize: 14, color: '#6B6B7A' }}>Search habits...</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6, padding: '2px 6px', borderRadius: 4, border: '1px solid #2A2A36' }}>⌘ K</span>
        </div>

        {/* Filter chips */}
        <div style={{ marginTop: 14, display: 'flex', gap: 6, overflowX: 'auto', marginRight: -20, paddingRight: 20 }}>
          {filters.map((f) => {
            const isStat = STAT_META[f];
            const isActive = f === active;
            const color = isStat ? STAT_META[f].color : '#B0B0BC';
            return (
              <button key={f} onClick={() => setActive(f)} style={{
                flexShrink: 0, height: 30, padding: '0 12px', borderRadius: 99,
                background: isActive ? (isStat ? `${color}1F` : '#1C1C28') : 'transparent',
                border: `1px solid ${isActive ? (isStat ? `${color}66` : '#3F3F4A') : '#2A2A36'}`,
                fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 600,
                color: isActive ? (isStat ? color : '#F5F5F8') : '#6B6B7A',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
              }}>
                {isStat && <StatIcon stat={f} size={12} color={isActive ? color : '#6B6B7A'}/>}
                {f}
              </button>
            );
          })}
        </div>

        {/* Counter */}
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <SectionLabel>50 HABITS</SectionLabel>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#B341FF' }}>5 IN YOUR DECK</span>
        </div>

        {/* Grid */}
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {habits.map((h, i) => {
            const m = STAT_META[h.stat];
            return (
              <div key={i} style={{
                borderRadius: 12, background: '#1C1C28',
                border: `1px solid ${h.added ? m.color + '55' : '#2A2A36'}`,
                borderTop: `2px solid ${m.color}`,
                padding: 14, position: 'relative', minHeight: 140,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#0A0A0F', border: '1px solid #2A2A36', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{h.icon}</div>
                  <TierBadge tier={h.tier} />
                </div>
                <div style={{ marginTop: 12, fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 600, color: '#F5F5F8', lineHeight: 1.3 }}>{h.name}</div>
                <div style={{ marginTop: 4, fontFamily: 'var(--mono)', fontSize: 10, color: m.color, letterSpacing: 0.8 }}>{m.label}</div>
                <button style={{
                  marginTop: 10, height: 28, padding: '0 10px', borderRadius: 8,
                  background: h.added ? 'rgba(75,255,126,0.1)' : 'rgba(179,65,255,0.08)',
                  border: `1px solid ${h.added ? 'rgba(75,255,126,0.4)' : 'rgba(179,65,255,0.4)'}`,
                  fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 600,
                  color: h.added ? '#4BFF7E' : '#D89FFF',
                  cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4,
                }}>
                  {h.added ? <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M4 12l5 5L20 6"/></svg> Added</> : <>+ Add</>}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAB */}
      <button style={{
        position: 'absolute', right: 20, bottom: 92,
        width: 56, height: 56, borderRadius: 28,
        background: '#B341FF', border: 'none', color: '#fff',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(179,65,255,0.5), 0 0 0 4px rgba(179,65,255,0.15), inset 0 1px 0 rgba(255,255,255,0.2)',
        zIndex: 6,
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </button>
      <BottomNav active="home" />
    </PhoneFrame>
  );
}

Object.assign(window, { HabitLibrary });
