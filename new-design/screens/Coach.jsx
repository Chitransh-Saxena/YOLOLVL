// Coach — the AI conversation thread.

function CoachScreen() {
  return (
    <PhoneFrame label="Coach">
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#0A0A0F' }}>
        {/* Header */}
        <div style={{
          padding: '12px 20px 14px',
          borderBottom: '1px solid #2A2A36',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <button style={{ background: 'none', border: 'none', color: '#B0B0BC', padding: 0, cursor: 'pointer' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#B341FF', boxShadow: '0 0 6px #B341FF', animation: 'yl-pulse-dot 2s ease-in-out infinite' }} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: '#B341FF', letterSpacing: 1.6 }}>THE SYSTEM</span>
            </div>
            <div style={{ fontFamily: 'var(--geist)', fontSize: 12, color: '#6B6B7A', marginTop: 2 }}>Online · Adaptive Mode</div>
          </div>
          <button style={{ background: '#14141C', border: '1px solid #2A2A36', width: 36, height: 36, borderRadius: 12, color: '#B0B0BC', cursor: 'pointer' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>
          </button>
        </div>

        {/* Messages */}
        <div className="yl-scroll" style={{ flex: 1, padding: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Day divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: 0.6 }}>
            <div style={{ flex: 1, height: 1, background: '#2A2A36' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 1.2 }}>YESTERDAY · 9:14 PM</span>
            <div style={{ flex: 1, height: 1, background: '#2A2A36' }} />
          </div>

          <SysBubble>
            Your strength has grown 12 points this week. Sustain the rhythm.
          </SysBubble>

          <UserBubble>How am I doing vs last month?</UserBubble>

          <SysBubble>
            {`> Analyzing 30-day trajectory…\n\nSTR: +14  ▲  ahead of pace\nFOC: +9   ▲  steady\nEND: +6   ▲  recovering\nINT: +2   ─  attention drift detected\n\nThe mind dulls without practice. I have queued an Intellect quest for tomorrow.`}
          </SysBubble>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: 0.6 }}>
            <div style={{ flex: 1, height: 1, background: '#2A2A36' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 1.2 }}>TODAY · 9:41 AM</span>
            <div style={{ flex: 1, height: 1, background: '#2A2A36' }} />
          </div>

          <SysBubble>
            Day 38 begins. Three quests await. The hollow does not wait for resolve.
          </SysBubble>

          <UserBubble>Make today lighter. I'm running on 4 hours of sleep.</UserBubble>

          <SysBubble>
            {`> Acknowledged. Recalibrating.\n\nForge of Iron        T2 → T1\nThe Long Path        deferred\nMind's Edge          unchanged\n\nRecover tonight. The path does not run from you.`}
          </SysBubble>

          {/* Typing indicator */}
          <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--mono)', fontSize: 18, color: '#B341FF', letterSpacing: 4, paddingLeft: 6 }}>
            <Dot delay="0s"/><Dot delay="0.15s"/><Dot delay="0.3s"/>
          </div>

          <div style={{ height: 8 }} />
        </div>

        {/* Quick replies */}
        <div style={{ padding: '8px 20px 0', display: 'flex', gap: 8, overflowX: 'auto' }}>
          {['Why this quest?', 'Suggest something easier', 'Show my pattern'].map((q) => (
            <button key={q} style={{
              flexShrink: 0, height: 32, padding: '0 12px', borderRadius: 99,
              background: 'rgba(179,65,255,0.08)', border: '1px solid rgba(179,65,255,0.3)',
              fontFamily: 'var(--geist)', fontSize: 12, fontWeight: 500, color: '#D89FFF', cursor: 'pointer',
            }}>{q}</button>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding: '12px 20px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button style={{ width: 40, height: 40, borderRadius: 12, background: '#14141C', border: '1px solid #2A2A36', color: '#B0B0BC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
          </button>
          <div style={{ flex: 1, height: 40, padding: '0 14px', borderRadius: 12, background: '#14141C', border: '1px solid #2A2A36', display: 'flex', alignItems: 'center', fontFamily: 'var(--geist)', fontSize: 14, color: '#6B6B7A' }}>
            Speak to the System...
          </div>
          <button style={{ width: 40, height: 40, borderRadius: 12, background: '#2A2A36', border: 'none', color: '#6B6B7A', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l14-7-5 14-3-6-6-1z"/></svg>
          </button>
        </div>
      </div>
      <BottomNav active="coach" notification={false} />
    </PhoneFrame>
  );
}

function Dot({ delay }) {
  return <span style={{
    width: 6, height: 6, borderRadius: '50%', background: '#B341FF',
    animation: `yl-pulse-dot 1.2s ${delay} ease-in-out infinite`,
  }} />;
}

function SysBubble({ children }) {
  return (
    <div style={{ alignSelf: 'stretch', maxWidth: '88%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, paddingLeft: 10 }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#B341FF', boxShadow: '0 0 5px #B341FF', animation: 'yl-pulse-dot 2s ease-in-out infinite' }} />
        <span style={{ fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600, color: '#B341FF', letterSpacing: 1.6 }}>SYSTEM</span>
      </div>
      <div style={{
        borderLeft: '2px solid #B341FF',
        background: '#1C1C28',
        borderRadius: 12,
        padding: '12px 14px',
        fontFamily: 'var(--mono)', fontSize: 13, color: '#D89FFF',
        whiteSpace: 'pre-wrap', lineHeight: 1.55, letterSpacing: 0.2,
      }}>{children}</div>
    </div>
  );
}

function UserBubble({ children }) {
  return (
    <div style={{ alignSelf: 'flex-end', maxWidth: '78%' }}>
      <div style={{
        background: '#B341FF', color: '#fff',
        borderRadius: 14, borderBottomRightRadius: 4,
        padding: '10px 14px',
        fontFamily: 'var(--geist)', fontSize: 14, lineHeight: 1.4,
        boxShadow: '0 4px 16px rgba(179,65,255,0.25)',
      }}>{children}</div>
    </div>
  );
}

Object.assign(window, { CoachScreen });
