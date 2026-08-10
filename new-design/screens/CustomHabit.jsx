// Custom Habit Creator — full-screen modal form.

function CustomHabitCreator() {
  return (
    <PhoneFrame label="Create Habit">
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0A0A0F' }}>
        {/* Header */}
        <div style={{
          padding: '12px 20px', display: 'flex', alignItems: 'center',
          borderBottom: '1px solid #2A2A36', flexShrink: 0,
        }}>
          <button style={{ width: 32, height: 32, borderRadius: 10, background: '#14141C', border: '1px solid #2A2A36', color: '#B0B0BC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6l-12 12"/></svg>
          </button>
          <div style={{ flex: 1, textAlign: 'center', fontFamily: 'var(--geist)', fontSize: 16, fontWeight: 700, color: '#F5F5F8', marginLeft: -32 }}>Create Habit</div>
        </div>

        <div className="yl-scroll" style={{ flex: 1, padding: '20px 20px 30px' }}>
          {/* Name */}
          <Field label="NAME">
            <input defaultValue="Cold Steel" style={inputStyle()} />
          </Field>

          {/* Icon */}
          <Field label="ICON">
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
              {['🜂','⚔','🜁','▲','∞','◐','◇','📖','✦','◈','⟁','◧'].map((g, i) => (
                <div key={i} style={{
                  flexShrink: 0, width: 44, height: 44, borderRadius: 10,
                  background: g === '🜂' ? 'rgba(179,65,255,0.12)' : '#14141C',
                  border: g === '🜂' ? '1px solid rgba(179,65,255,0.6)' : '1px solid #2A2A36',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, cursor: 'pointer',
                }}>{g}</div>
              ))}
            </div>
          </Field>

          {/* Tier */}
          <Field label="TIER" sub="Bigger tiers, bigger XP — and harder to chain.">
            <div style={{ display: 'flex', gap: 4, padding: 4, background: '#14141C', borderRadius: 10, border: '1px solid #2A2A36' }}>
              {[
                { id: 'micro', name: 'Micro', desc: 'low effort' },
                { id: 'std', name: 'Standard', desc: 'daily set', active: true },
                { id: 'heavy', name: 'Heavy', desc: 'commit' },
              ].map((t) => (
                <button key={t.id} style={{
                  flex: 1, padding: '8px 6px', borderRadius: 8,
                  background: t.active ? '#1C1C28' : 'transparent',
                  border: t.active ? '1px solid #2A2A36' : '1px solid transparent',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center',
                }}>
                  <div style={{ fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: t.active ? '#F5F5F8' : '#6B6B7A' }}>{t.name}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: '#6B6B7A', letterSpacing: 0.6, marginTop: 2 }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </Field>

          {/* Primary stat */}
          <Field label="PRIMARY STAT">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['STR','AGI','END','INT','FOC','CHR'].map((s) => (
                <StatChip key={s} stat={s} value="" active={s === 'STR'} />
              ))}
            </div>
          </Field>

          {/* Secondary */}
          <Field label="SECONDARY STAT" sub="Optional · earns bonus XP">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button style={{
                height: 32, padding: '0 14px', borderRadius: 99,
                background: '#1C1C28', border: '1px solid #2A2A36',
                fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 600, color: '#6B6B7A',
              }}>None</button>
              {['STR','AGI','END','INT','FOC','CHR'].map((s) => (
                <StatChip key={s} stat={s} value="" active={s === 'END'} />
              ))}
            </div>
          </Field>

          {/* Target */}
          <Field label="TARGET">
            <div style={{ display: 'flex', gap: 8 }}>
              <input defaultValue="40" style={{ ...inputStyle(), flex: 1, fontFamily: 'var(--mono)', fontWeight: 700, fontSize: 18 }} />
              <button style={{
                height: 44, padding: '0 14px', borderRadius: 10,
                background: '#14141C', border: '1px solid #2A2A36',
                fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: '#F5F5F8',
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
              }}>
                reps
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 4.5L6 8l3-3.5"/></svg>
              </button>
            </div>
          </Field>

          {/* Base XP slider */}
          <Field label="BASE XP" right={<span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: '#D89FFF' }}>35 XP / log</span>}>
            <div style={{ padding: '8px 0' }}>
              <div style={{ position: 'relative', height: 4, background: '#2A2A36', borderRadius: 99 }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '34%', background: 'linear-gradient(90deg, #B341FF, #FF6FD8)', borderRadius: 99 }} />
                <div style={{ position: 'absolute', left: '34%', top: '50%', transform: 'translate(-50%, -50%)', width: 18, height: 18, borderRadius: '50%', background: '#F5F5F8', boxShadow: '0 2px 6px rgba(0,0,0,0.5)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>
                <span>10</span><span>50</span><span>100</span>
              </div>
            </div>
          </Field>

          {/* Live preview */}
          <SectionLabel style={{ marginTop: 24 }}>PREVIEW</SectionLabel>
          <div style={{ marginTop: 10 }}>
            <QuestCard
              icon="🜂" title="Cold Steel"
              desc="Resistance forged into form. Move with intention."
              target={40} actual={0} tier="T2"
              rewards={[{ stat: 'STR', xp: 35 }, { stat: 'END', xp: 12 }]}
            />
          </div>
        </div>

        {/* CTA */}
        <div style={{ padding: '12px 20px 20px', borderTop: '1px solid #2A2A36', background: '#0A0A0F', flexShrink: 0 }}>
          <PrimaryButton>Add to My Habits</PrimaryButton>
        </div>
      </div>
    </PhoneFrame>
  );
}

function Field({ label, sub, right, children }) {
  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
        <SectionLabel>{label}</SectionLabel>
        {right}
      </div>
      {sub && <div style={{ fontFamily: 'var(--geist)', fontSize: 11, color: '#6B6B7A', marginBottom: 8 }}>{sub}</div>}
      {children}
    </div>
  );
}

function inputStyle() {
  return {
    width: '100%', height: 44, padding: '0 14px', borderRadius: 10,
    background: '#14141C', border: '1px solid #2A2A36',
    fontFamily: 'var(--geist)', fontSize: 14, color: '#F5F5F8',
    outline: 'none',
  };
}

Object.assign(window, { CustomHabitCreator });
