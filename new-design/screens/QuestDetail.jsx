// Quest Detail — tall bottom-sheet modal.

function QuestDetailSheet() {
  return (
    <PhoneFrame label="Quest Detail">
      <div style={{ position: 'absolute', inset: 0, background: '#0A0A0F', overflow: 'hidden' }}>
        {/* Dim home behind */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.4, filter: 'blur(2px)' }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse 70% 35% at 50% 30%, rgba(179,65,255,0.12) 0%, transparent 70%), #0A0A0F',
          }} />
          <ParticleField density={8} color="rgba(216,159,255,0.3)"/>
        </div>
        {/* Scrim */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)' }} />

        {/* Sheet */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          height: '78%',
          borderTopLeftRadius: 24, borderTopRightRadius: 24,
          background: 'rgba(20,20,28,0.92)',
          backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)',
          border: '1px solid rgba(255,255,255,0.06)', borderBottom: 'none',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ width: 40, height: 4, borderRadius: 99, background: '#3F3F4A', margin: '12px auto 0' }} />

          <div className="yl-scroll" style={{ flex: 1, padding: '20px 20px 0' }}>
            {/* Hero icon + title */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                width: 76, height: 76, borderRadius: 18,
                background: 'rgba(255,75,75,0.06)',
                border: '1px solid rgba(255,75,75,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 32, position: 'relative',
              }}>
                ⚔
                <div style={{ position: 'absolute', inset: -8, borderRadius: 24, background: 'radial-gradient(circle, rgba(255,75,75,0.15) 0%, transparent 65%)', pointerEvents: 'none' }} />
              </div>
              <h2 style={{ margin: '14px 0 4px', fontFamily: 'var(--geist)', fontSize: 28, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.5 }}>Forge of Iron</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TierBadge tier="T2"/>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A', letterSpacing: 0.6 }}>·</span>
                <StatChip stat="STR" value="primary" />
                <StatChip stat="END" value="bonus"/>
              </div>
              <p style={{
                margin: '20px 0 0', textAlign: 'center', maxWidth: 320,
                fontFamily: 'var(--geist)', fontSize: 14, color: '#B0B0BC',
                lineHeight: 1.55, fontStyle: 'italic',
              }}>
                "The hollow demands you grow stronger. Refusal weakens you. Move the weight — let the body protest, then comply."
              </p>
            </div>

            {/* Stats row */}
            <div style={{ marginTop: 24, padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { label: 'TOTAL LOGS', val: '147', sub: '↗ +14 wk' },
                { label: 'LONGEST', val: '12', sub: 'day chain' },
                { label: 'BEST', val: '38', sub: 'reps · set' },
              ].map((s) => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <SectionLabel>{s.label}</SectionLabel>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 24, fontWeight: 700, color: '#F5F5F8', lineHeight: 1.1, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{s.val}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', marginTop: 3 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* History chart */}
            <div style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <SectionLabel>HISTORY · 30 DAYS</SectionLabel>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A' }}>reps/day</span>
              </div>
              <div style={{ marginTop: 10, padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36' }}>
                <StatSparkline
                  data={[12,18,22,15,20,28,24,30,18,22,26,32,28,20,24,30,34,26,22,28,30,26,24,32,28,30,24,20,28,12]}
                  color="#FF4B4B" width={340} height={80}/>
              </div>
            </div>

            {/* Stat impact */}
            <div style={{ marginTop: 20 }}>
              <SectionLabel>STAT IMPACT</SectionLabel>
              <div style={{ marginTop: 10, padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36' }}>
                <ImpactRow stat="STR" total={2205} pct={1}/>
                <ImpactRow stat="END" total={882} pct={0.4}/>
              </div>
            </div>

            <div style={{ height: 20 }}/>
          </div>

          {/* Bottom actions */}
          <div style={{ padding: '14px 20px 24px', borderTop: '1px solid #2A2A36', display: 'flex', gap: 10 }}>
            <button style={{
              height: 56, padding: '0 18px', borderRadius: 12,
              background: 'transparent', border: '1px solid #2A2A36',
              fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 600, color: '#B0B0BC',
              cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 20h9M4 19l4-1L20 6l-3-3L5 15l-1 4z"/></svg>
              Edit
            </button>
            <div style={{ flex: 1 }}>
              <PrimaryButton>Log activity</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function ImpactRow({ stat, total, pct }) {
  const m = STAT_META[stat];
  return (
    <div style={{ padding: '6px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <StatIcon stat={stat} size={14}/>
        <SectionLabel color={m.color}>{m.label}</SectionLabel>
        <div style={{ flex: 1 }}/>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: '#F5F5F8', fontVariantNumeric: 'tabular-nums' }}>+{total.toLocaleString()} XP</span>
      </div>
      <div style={{ height: 4, borderRadius: 99, background: '#0A0A0F', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct * 100}%`, background: m.color, borderRadius: 99 }} />
      </div>
    </div>
  );
}

Object.assign(window, { QuestDetailSheet });
