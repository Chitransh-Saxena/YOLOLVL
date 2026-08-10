// Settings — list-based, sectioned.

function SettingsScreen() {
  return (
    <PhoneFrame label="Settings">
      <div className="yl-scroll" style={{ background: '#0A0A0F', padding: '0 0 100px' }}>
        {/* Header */}
        <div style={{ padding: '14px 20px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button style={{ background: '#14141C', border: '1px solid #2A2A36', width: 36, height: 36, borderRadius: 12, color: '#F5F5F8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <h1 style={{ margin: 0, fontFamily: 'var(--geist)', fontSize: 24, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.3 }}>Settings</h1>
        </div>

        {/* Profile chip */}
        <div style={{ padding: '0 20px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: 14, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36',
          }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'radial-gradient(circle, rgba(179,65,255,0.4) 0%, rgba(179,65,255,0.1) 50%, transparent 80%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: '#D89FFF' }}>HK</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--geist)', fontSize: 16, fontWeight: 700, color: '#F5F5F8' }}>Hunter K.</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#B0B0BC', marginTop: 2, letterSpacing: 0.8 }}>MYSTIC · LV 14 · DAY 38</div>
            </div>
            <span style={{
              fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600, letterSpacing: 1, color: '#FFB84B',
              padding: '3px 6px', borderRadius: 4, border: '1px solid rgba(255,184,75,0.5)',
            }}>FREE</span>
          </div>
        </div>

        <SettingsSection label="THE SYSTEM" sub="The AI Coach that adapts to your behavior.">
          <Row label="AI Coach" right={<Toggle on/>}/>
          <Row label="Model" hint="haiku-4-5 · default" right={<Chevron/>}/>
          <Row label="OpenRouter API key" hint="Bring-your-own (advanced)" right={<Chevron/>}/>
          <Row label="Reset conversation memory" hint="Coach forgets past chats" right={<Chevron/>} danger/>
        </SettingsSection>

        <SettingsSection label="NOTIFICATIONS">
          <Row label="Morning briefing" hint="" right={<Value>7:00 AM</Value>}/>
          <Row label="Evening reflection" hint="" right={<Value>8:00 PM</Value>}/>
          <Row label="Quest reminders" hint="2× per day" right={<Chevron/>}/>
          <Row label="Level-up sound" right={<Toggle on/>}/>
        </SettingsSection>

        <SettingsSection label="APPEARANCE">
          <Row label="Theme" right={<Value>Dark</Value>}/>
          <Row label="Reduce motion" right={<Toggle/>}/>
          <Row label="Sound effects" right={<Toggle on/>}/>
          <Row label="Haptics" right={<Toggle on/>}/>
        </SettingsSection>

        <SettingsSection label="DATA">
          <Row label="Export data" hint="JSON or CSV" right={<Chevron/>}/>
          <Row label="Import backup" right={<Chevron/>}/>
          <Row label="Wipe all data" hint="Permanent · cannot be reversed" right={<Chevron/>} danger/>
        </SettingsSection>

        <SettingsSection label="ABOUT">
          <Row label="Version" right={<Value>2.0.0 (1428)</Value>}/>
          <Row label="Privacy policy" right={<Chevron/>}/>
          <Row label="Terms of service" right={<Chevron/>}/>
          <Row label="Contact support" right={<Chevron/>}/>
        </SettingsSection>

        <div style={{ padding: '24px 20px', textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 10, color: '#3F3F4A', letterSpacing: 1.8 }}>
          THE SYSTEM · BUILD 1428
        </div>
      </div>
      <BottomNav active="profile"/>
    </PhoneFrame>
  );
}

function SettingsSection({ label, sub, children }) {
  return (
    <div style={{ padding: '24px 20px 0' }}>
      <SectionLabel>{label}</SectionLabel>
      {sub && <div style={{ marginTop: 4, fontFamily: 'var(--geist)', fontSize: 11, color: '#6B6B7A' }}>{sub}</div>}
      <div style={{ marginTop: 10, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, hint, right, danger }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '14px 14px', minHeight: 56,
      borderBottom: '1px solid #2A2A36',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: 'var(--geist)', fontSize: 14, fontWeight: 500, color: danger ? '#FF4B4B' : '#F5F5F8' }}>{label}</div>
        {hint && <div style={{ fontFamily: 'var(--geist)', fontSize: 12, color: '#6B6B7A', marginTop: 2 }}>{hint}</div>}
      </div>
      {right}
    </div>
  );
}

function Toggle({ on }) {
  return (
    <div style={{
      width: 40, height: 22, borderRadius: 99,
      background: on ? '#B341FF' : '#2A2A36',
      position: 'relative', transition: '160ms',
      boxShadow: on ? 'inset 0 0 0 1px rgba(255,255,255,0.1), 0 0 12px rgba(179,65,255,0.4)' : 'none',
    }}>
      <div style={{
        position: 'absolute', top: 2, left: on ? 20 : 2,
        width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: '160ms',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  );
}

function Chevron() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B6B7A" strokeWidth="1.8" strokeLinecap="round"><path d="M9 6l6 6-6 6"/></svg>;
}

function Value({ children }) {
  return <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: '#B0B0BC', letterSpacing: 0.4 }}>{children}</span>;
}

Object.assign(window, { SettingsScreen });
