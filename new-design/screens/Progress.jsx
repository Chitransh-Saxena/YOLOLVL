// Progress screen — weekly summary, multiline chart, heatmap, top habits, streaks.

function ProgressScreen() {
  return (
    <PhoneFrame label="Progress">
      <div className="yl-scroll" style={{ padding: '12px 20px 100px', background: '#0A0A0F', position: 'relative' }}>
        {/* Header */}
        <ScreenLabel title="Progress" right={
          <button style={{ background: '#14141C', border: '1px solid #2A2A36', height: 32, padding: '0 12px', borderRadius: 8, color: '#B0B0BC', fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            30 days <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 4.5L6 8l3-3.5"/></svg>
          </button>
        } />

        {/* Weekly summary hero */}
        <div style={{
          marginTop: 20,
          borderRadius: 16, padding: 20,
          background: 'rgba(28,28,40,0.6)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 80% 0%, rgba(179,65,255,0.15), transparent 60%)', pointerEvents: 'none' }} />
          <SectionLabel>THIS WEEK · XP GAINED</SectionLabel>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 8 }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 36, fontWeight: 800, color: '#F5F5F8', lineHeight: 1, letterSpacing: -1, fontVariantNumeric: 'tabular-nums' }}>2,415</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#4BFF7E', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8l3-4 3 4"/></svg>
              22% vs last week
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <BarChart
              data={[180, 320, 410, 280, 360, 425, 440]}
              labels={['M','T','W','T','F','S','S']}
              width={340} height={110}
            />
          </div>
        </div>

        {/* Stat trajectory */}
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <SectionLabel>STAT TRAJECTORY</SectionLabel>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>LAST 30 DAYS</span>
          </div>
          <div style={{ marginTop: 10, borderRadius: 12, padding: 16, background: '#1C1C28', border: '1px solid #2A2A36' }}>
            <MultiLineChart width={340} height={140} series={[
              { key: 'STR', color: '#FF4B4B', data: gen(30, 20, 32, 0.2) },
              { key: 'AGI', color: '#4BD9FF', data: gen(30, 14, 18, 0.15) },
              { key: 'END', color: '#4BFF7E', data: gen(30, 18, 25, 0.18) },
              { key: 'INT', color: '#FFB84B', data: gen(30, 18, 22, 0.1) },
              { key: 'FOC', color: '#B341FF', data: gen(30, 30, 41, 0.22) },
              { key: 'CHR', color: '#FF6FD8', data: gen(30, 10, 12, 0.05) },
            ]} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {['STR','AGI','END','INT','FOC','CHR'].map((s) => <StatChip key={s} stat={s} value={
                ({STR:32,AGI:18,END:25,INT:22,FOC:41,CHR:12})[s]
              } active={s === 'FOC'} />)}
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <SectionLabel>COMPLETION HEATMAP</SectionLabel>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>12 WEEKS</span>
          </div>
          <div style={{ marginTop: 10, borderRadius: 12, padding: 16, background: '#1C1C28', border: '1px solid #2A2A36', overflowX: 'auto' }}>
            <Heatmap weeks={20} fillFn={(w, d) => {
              const v = ((w * 7 + d) * 19 + 7) % 23 / 23;
              if (d === 6 && w < 2) return 0;
              if (v < 0.28) return 0;
              if (v < 0.55) return 0.3;
              if (v < 0.82) return 0.6;
              return 1;
            }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#B0B0BC' }}>
                <span style={{ color: '#4BFF7E', fontWeight: 600 }}>112</span> active days
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A' }}>LESS</span>
                {[0, 0.3, 0.6, 1].map((v, i) => (
                  <div key={i} style={{
                    width: 10, height: 10, borderRadius: 2, marginLeft: 3,
                    background: v === 0 ? '#1C1C28' : `rgba(179,65,255,${v < 0.4 ? 0.25 : v < 0.7 ? 0.55 : 0.95})`,
                    border: v === 0 ? '1px solid #2A2A36' : 'none',
                  }} />
                ))}
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', marginLeft: 4 }}>MORE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top habits */}
        <div style={{ marginTop: 24 }}>
          <SectionLabel>TOP HABITS THIS WEEK</SectionLabel>
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { icon: '⚔', name: 'Forge of Iron', stat: 'STR', count: 14, data: [3,4,2,3,4,5,4] },
              { icon: '◐', name: 'Silent Hour', stat: 'FOC', count: 12, data: [2,2,1,3,2,2,3] },
              { icon: '📖', name: 'Vessel of Words', stat: 'INT', count: 9, data: [1,2,1,1,2,1,2] },
              { icon: '∞', name: 'The Long Path', stat: 'END', count: 7, data: [1,0,2,1,1,1,2] },
            ].map((h, i) => {
              const m = STAT_META[h.stat];
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: '#0A0A0F', border: '1px solid #2A2A36', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{h.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 600, color: '#F5F5F8' }}>{h.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      <div style={{ width: 6, height: 6, borderRadius: 99, background: m.color }} />
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: m.color, letterSpacing: 0.8 }}>{m.label}</span>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A' }}>· {h.count} logs</span>
                    </div>
                  </div>
                  <StatSparkline data={h.data} color={m.color} width={70} height={26} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Streaks */}
        <div style={{ marginTop: 24 }}>
          <SectionLabel>STREAKS</SectionLabel>
          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <StreakCard label="Current" value="12" sub="days" mono accent />
            <StreakCard label="Longest" value="41" sub="days" mono />
            <StreakCard label="Grace Banked" value="3" sub="days" mono />
            <StreakCard label="Total Active" value="112" sub="days" mono />
          </div>
        </div>

        {/* Personal records */}
        <div style={{ marginTop: 24 }}>
          <SectionLabel>PERSONAL RECORDS</SectionLabel>
          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <PRCard icon="⚔" stat="STR" record="125" unit="reps" name="Pushups · single set" date="Apr 22"/>
            <PRCard icon="📖" stat="INT" record="84" unit="pages" name="Reading · single session" date="Apr 18"/>
            <PRCard icon="◐" stat="FOC" record="90" unit="min" name="Deep focus block" date="Apr 11"/>
            <PRCard icon="✦" stat="FOC" record="445" unit="XP" name="Best daily haul" date="Apr 28"/>
          </div>
        </div>
      </div>
      <BottomNav active="progress" />
    </PhoneFrame>
  );
}

function StreakCard({ label, value, sub, accent }) {
  return (
    <div style={{
      padding: 14, borderRadius: 12, background: '#1C1C28',
      border: accent ? '1px solid rgba(179,65,255,0.4)' : '1px solid #2A2A36',
      position: 'relative', overflow: 'hidden',
    }}>
      {accent && <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 80% 0%, rgba(179,65,255,0.12), transparent 70%)' }} />}
      <SectionLabel color={accent ? '#D89FFF' : '#6B6B7A'} style={{ position: 'relative' }}>{label}</SectionLabel>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 8, position: 'relative' }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700, color: '#F5F5F8', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A' }}>{sub}</div>
      </div>
    </div>
  );
}

function PRCard({ icon, stat, record, unit, name, date }) {
  const m = STAT_META[stat];
  return (
    <div style={{
      padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Laurel wreath subtle */}
      <svg width="80" height="80" viewBox="0 0 80 80" style={{ position: 'absolute', top: -8, right: -8, opacity: 0.05 }}>
        <path d="M40 10 c-15 0 -25 12 -25 28 c0 16 10 28 25 28 c15 0 25 -12 25 -28 c0 -16 -10 -28 -25 -28 z M20 38 q-6 -4 -8 -12 M60 38 q6 -4 8 -12 M22 50 q-6 4 -8 12 M58 50 q6 4 8 12" fill="none" stroke={m.color} strokeWidth="1.5"/>
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
        <span style={{ fontSize: 13 }}>{icon}</span>
        <SectionLabel color={m.color}>{m.label}</SectionLabel>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 8, position: 'relative' }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 26, fontWeight: 700, color: '#F5F5F8', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{record}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A' }}>{unit}</div>
      </div>
      <div style={{ fontFamily: 'var(--geist)', fontSize: 12, color: '#B0B0BC', marginTop: 6, lineHeight: 1.3 }}>{name}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', marginTop: 3, letterSpacing: 0.4 }}>{date}</div>
    </div>
  );
}

// generates noisy trajectory data
function gen(n, lo, hi, jitter) {
  const out = [];
  const range = hi - lo;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const trend = lo + t * range;
    const noise = (Math.sin(i * 1.7) + Math.cos(i * 0.9)) * range * jitter * 0.5;
    out.push(Math.max(lo - 1, trend + noise));
  }
  return out;
}

Object.assign(window, { ProgressScreen });
