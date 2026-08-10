// Paywall screen.

function PaywallScreen() {
  const [picked, setPicked] = React.useState('yearly');
  return (
    <PhoneFrame label="Paywall">
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0A0A0F', position: 'relative' }}>
        {/* Top hero — avatar through glass veil */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 360,
          overflow: 'hidden',
          background: 'radial-gradient(circle at 50% 35%, rgba(179,65,255,0.3) 0%, rgba(123,31,189,0.1) 35%, transparent 65%)',
        }}>
          <ParticleField density={24} color="rgba(216,159,255,0.5)" />
          <div style={{ position: 'absolute', top: 40, left: 0, right: 0, display: 'flex', justifyContent: 'center', filter: 'blur(0.6px)', opacity: 0.95 }}>
            <AvatarHero size={300} tier={5} color="#B341FF" />
          </div>
          {/* Glass veil */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(180deg, rgba(10,10,15,0.15) 0%, rgba(10,10,15,0.5) 60%, #0A0A0F 100%)',
            backdropFilter: 'blur(2px)',
          }} />
        </div>

        {/* Close */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 20px', position: 'relative', zIndex: 5 }}>
          <button style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(20,20,28,0.7)', backdropFilter: 'blur(12px)', border: '1px solid #2A2A36', color: '#F5F5F8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6l-12 12"/></svg>
          </button>
        </div>

        <div className="yl-scroll" style={{ flex: 1, padding: '232px 20px 100px', position: 'relative', zIndex: 4 }}>
          <div style={{
            fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600, letterSpacing: 1.8,
            color: '#B341FF', textAlign: 'center',
          }}>THE FULL SYSTEM</div>
          <h1 style={{
            margin: '8px 0 6px', textAlign: 'center',
            fontFamily: 'var(--geist)', fontSize: 30, fontWeight: 700,
            letterSpacing: -0.8, color: '#F5F5F8', lineHeight: 1.15,
          }}>Unlock every layer<br/>of the System.</h1>
          <p style={{
            margin: '0 12px 24px', textAlign: 'center',
            fontFamily: 'var(--geist)', fontSize: 14, color: '#B0B0BC', lineHeight: 1.5,
          }}>Adaptive coaching, deeper data, voice journaling — the full Hunter toolkit.</p>

          {/* Plans */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <PlanRow id="monthly" picked={picked} onPick={setPicked} price="₹299" cycle="/mo" name="Monthly" subline="Cancel anytime"/>
            <PlanRow id="yearly" picked={picked} onPick={setPicked} price="₹1,999" cycle="/yr" name="Yearly" subline="₹166/mo · Save 45%" tag="MOST POPULAR"/>
            <PlanRow id="lifetime" picked={picked} onPick={setPicked} price="₹4,999" cycle="once" name="Lifetime" subline="Founders price · First 1,000 hunters" tag="ENDING SOON" pulsing/>
          </div>

          {/* Features */}
          <div style={{ marginTop: 24, padding: 16, borderRadius: 12, background: '#1C1C28', border: '1px solid #2A2A36' }}>
            {[
              'Unlimited AI Coach conversations',
              'Adaptive quest generation',
              'Voice journaling',
              'Cloud sync across devices',
              'Premium character cosmetics',
              'Priority support',
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < 5 ? '1px solid #2A2A36' : 'none' }}>
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(179,65,255,0.18)', border: '1px solid rgba(179,65,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#D89FFF" strokeWidth="3" strokeLinecap="round"><path d="M4 12l5 5L20 6"/></svg>
                </div>
                <span style={{ fontFamily: 'var(--geist)', fontSize: 13, color: '#F5F5F8' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          padding: '14px 20px 22px',
          background: 'linear-gradient(180deg, transparent 0%, #0A0A0F 30%)',
          zIndex: 6,
        }}>
          <PrimaryButton>Begin 7-day free trial</PrimaryButton>
          <div style={{ marginTop: 8, textAlign: 'center', fontFamily: 'var(--geist)', fontSize: 11, color: '#6B6B7A' }}>
            Cancel anytime in Settings. No charge until trial ends.
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

function PlanRow({ id, picked, onPick, price, cycle, name, subline, tag, pulsing }) {
  const isPicked = picked === id;
  return (
    <button onClick={() => onPick(id)} style={{
      width: '100%', textAlign: 'left',
      padding: '14px 16px', borderRadius: 12,
      background: isPicked ? 'rgba(179,65,255,0.08)' : '#1C1C28',
      border: isPicked ? '1.5px solid rgba(179,65,255,0.7)' : '1px solid #2A2A36',
      cursor: 'pointer', position: 'relative',
      boxShadow: isPicked ? '0 0 0 4px rgba(179,65,255,0.12)' : 'none',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 22, height: 22, borderRadius: 11, flexShrink: 0,
        border: `1.5px solid ${isPicked ? '#B341FF' : '#3F3F4A'}`,
        background: isPicked ? '#B341FF' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {isPicked && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }}/>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--geist)', fontSize: 15, fontWeight: 700, color: '#F5F5F8' }}>{name}</span>
          {tag && (
            <span style={{
              fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600, letterSpacing: 1,
              padding: '2px 6px', borderRadius: 4,
              background: pulsing ? 'rgba(255,184,75,0.15)' : 'rgba(179,65,255,0.15)',
              color: pulsing ? '#FFB84B' : '#D89FFF',
              border: `1px solid ${pulsing ? 'rgba(255,184,75,0.5)' : 'rgba(179,65,255,0.5)'}`,
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}>
              {pulsing && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#FFB84B', animation: 'yl-pulse-dot 1.5s infinite' }} />}
              {tag}
            </span>
          )}
        </div>
        <div style={{ fontFamily: 'var(--geist)', fontSize: 12, color: '#B0B0BC', marginTop: 3 }}>{subline}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: '#F5F5F8', letterSpacing: -0.5 }}>{price}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: '#6B6B7A' }}>{cycle}</div>
      </div>
    </button>
  );
}

Object.assign(window, { PaywallScreen });
