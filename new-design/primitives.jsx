// Primitives — shared components for YOLOLVL screens.
// Naming: yl* for shared style objects to avoid global collisions.

// ─────────────────────────────────────────────────────────────
// PhoneFrame — 393×852 device shell, dark, with status bar + home indicator.
// Children fill the inner content area.
// ─────────────────────────────────────────────────────────────
function PhoneFrame({ children, statusBarMode = 'light', noNav = false, label }) {
  return (
    <div data-screen-label={label} style={{
      width: 420, height: 900, position: 'relative',
      background: '#0A0A0F',
      borderRadius: 44,
      border: '8px solid #18181F',
      overflow: 'hidden',
      boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.04)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Status bar */}
      <div style={{
        height: 44, padding: '0 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, position: 'relative', zIndex: 10,
        fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 600,
        color: statusBarMode === 'light' ? '#F5F5F8' : '#0A0A0F',
      }}>
        <span>9:41</span>
        {/* Dynamic island */}
        <div style={{
          position: 'absolute', left: '50%', top: 10,
          transform: 'translateX(-50%)',
          width: 110, height: 28, borderRadius: 22, background: '#000',
        }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* Signal */}
          <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="0.5"/><rect x="4.5" y="5" width="3" height="6" rx="0.5"/><rect x="9" y="2.5" width="3" height="8.5" rx="0.5"/><rect x="13.5" y="0" width="3" height="11" rx="0.5"/></svg>
          {/* Wifi */}
          <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 1.5c2.5 0 4.8 1 6.5 2.6l-1.5 1.5a7 7 0 0 0-10 0L1 4.1A9.4 9.4 0 0 1 7.5 1.5zm0 4a5.5 5.5 0 0 1 3.9 1.6L9.9 8.6a3.5 3.5 0 0 0-4.8 0L3.6 7.1A5.5 5.5 0 0 1 7.5 5.5zm0 4a1.5 1.5 0 0 1 1.4 1L7.5 11.5 6.1 10.5a1.5 1.5 0 0 1 1.4-1z"/></svg>
          {/* Battery */}
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
            <rect x="0.5" y="0.5" width="22" height="12" rx="3" stroke="currentColor" strokeOpacity="0.5"/>
            <rect x="2" y="2" width="16" height="9" rx="1.5" fill="currentColor"/>
            <rect x="24" y="4" width="2" height="5" rx="1" fill="currentColor" fillOpacity="0.5"/>
          </svg>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {children}
      </div>

      {/* Home indicator */}
      {!noNav && (
        <div style={{ height: 30, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8, flexShrink: 0, position: 'relative', zIndex: 10 }}>
          <div style={{ width: 134, height: 5, borderRadius: 3, background: '#F5F5F8', opacity: 0.95 }} />
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ParticleField — drifting upward dots in deep background.
// Static placement to keep mockups crisp; reads as "ambient particles".
// ─────────────────────────────────────────────────────────────
function ParticleField({ density = 18, color = 'rgba(216,159,255,0.5)' }) {
  const dots = React.useMemo(() => {
    const out = [];
    for (let i = 0; i < density; i++) {
      out.push({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 1 + Math.random() * 2,
        opacity: 0.15 + Math.random() * 0.45,
        delay: -Math.random() * 8,
        dur: 8 + Math.random() * 8,
      });
    }
    return out;
  }, [density]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {dots.map((d, i) => (
        <div key={i} style={{
          position: 'absolute', left: d.left + '%', top: d.top + '%',
          width: d.size, height: d.size, borderRadius: '50%',
          background: color, opacity: d.opacity,
          animation: `yl-drift ${d.dur}s ${d.delay}s linear infinite`,
        }} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ScreenLabel + SectionLabel — caption styles
// ─────────────────────────────────────────────────────────────
function SectionLabel({ children, color = '#6B6B7A', style }) {
  return (
    <div style={{
      fontFamily: 'var(--geist)',
      fontSize: 11, fontWeight: 500, letterSpacing: 1.4,
      textTransform: 'uppercase', color, ...style,
    }}>{children}</div>
  );
}

function ScreenLabel({ icon, title, right, style }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...style }}>
      {icon}
      <div style={{ flex: 1, fontFamily: 'var(--geist)', fontSize: 24, fontWeight: 700, letterSpacing: -0.3, color: '#F5F5F8' }}>{title}</div>
      {right}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Stat icons — small custom SVG glyphs per stat.
// ─────────────────────────────────────────────────────────────
const STAT_META = {
  STR: { name: 'Strength',  color: '#FF4B4B', label: 'STR' },
  AGI: { name: 'Agility',   color: '#4BD9FF', label: 'AGI' },
  END: { name: 'Endurance', color: '#4BFF7E', label: 'END' },
  INT: { name: 'Intellect', color: '#FFB84B', label: 'INT' },
  FOC: { name: 'Focus',     color: '#B341FF', label: 'FOC' },
  CHR: { name: 'Charisma',  color: '#FF6FD8', label: 'CHR' },
};

function StatIcon({ stat, size = 16, color }) {
  const c = color || STAT_META[stat].color;
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: c, strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (stat === 'STR') return <svg {...props}><path d="M6 10h2M16 10h2"/><rect x="8" y="7" width="8" height="6" rx="1"/><path d="M3 10h3M18 10h3"/></svg>;
  if (stat === 'AGI') return <svg {...props}><path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/></svg>;
  if (stat === 'END') return <svg {...props}><path d="M12 21s-7-5-7-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-7 11-7 11"/><path d="M8 12h2l1-2 2 4 1-2h2" strokeWidth="1.3"/></svg>;
  if (stat === 'INT') return <svg {...props}><path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2"/><path d="M4 5v17M9 8h6M9 11h4" strokeWidth="1.3"/></svg>;
  if (stat === 'FOC') return <svg {...props}><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeWidth="1.3"/></svg>;
  if (stat === 'CHR') return <svg {...props}><path d="M5 18l1.5-5L4 9h5l3-7 3 7h5l-2.5 4 1.5 5"/></svg>;
  return null;
}

// ─────────────────────────────────────────────────────────────
// XpBar — slim, glowing.
// ─────────────────────────────────────────────────────────────
function XpBar({ value = 0.84, height = 6, glow = true, withLabel = false, levelLabel = 'LV 14' }) {
  return (
    <div style={{ width: '100%' }}>
      <div style={{
        height, width: '100%', borderRadius: 99,
        background: '#2A2A36', position: 'relative', overflow: 'visible',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0,
          width: `${Math.min(100, Math.max(0, value * 100))}%`,
          borderRadius: 99,
          background: 'linear-gradient(90deg, #B341FF 0%, #FF6FD8 100%)',
          boxShadow: glow ? '0 0 8px rgba(179,65,255,0.5), 0 0 16px rgba(179,65,255,0.25)' : 'none',
        }} />
      </div>
      {withLabel && (
        <div style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: '#F5F5F8', marginTop: 4 }}>{levelLabel}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// StatChip — the bread-and-butter pill.
// ─────────────────────────────────────────────────────────────
function StatChip({ stat, value, active = false, big = false }) {
  const m = STAT_META[stat];
  const bg = active ? `${m.color}1F` : '#1C1C28';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      height: big ? 36 : 32, padding: '0 12px',
      borderRadius: 999, background: bg,
      border: active ? `1px solid ${m.color}55` : '1px solid transparent',
      flexShrink: 0,
    }}>
      <StatIcon stat={stat} size={14} />
      <span style={{
        fontFamily: 'var(--geist)', fontSize: 11, fontWeight: 600,
        letterSpacing: 1.2, color: m.color,
      }}>{m.label}</span>
      <span style={{
        fontFamily: 'var(--mono)', fontSize: big ? 16 : 14, fontWeight: 600,
        color: '#F5F5F8', fontVariantNumeric: 'tabular-nums', marginLeft: 2,
      }}>{value}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RewardChip — small XP reward pill.
// ─────────────────────────────────────────────────────────────
function RewardChip({ stat, xp }) {
  const m = STAT_META[stat];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      height: 22, padding: '0 8px',
      borderRadius: 99, background: `${m.color}14`,
      border: `1px solid ${m.color}33`,
      fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: m.color,
      letterSpacing: 0.2,
    }}>
      +{xp} {m.label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// TierBadge — T1 / T2 / T3 small caption pill.
// ─────────────────────────────────────────────────────────────
function TierBadge({ tier = 'T2' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      height: 18, padding: '0 6px', borderRadius: 4,
      border: '1px solid #2A2A36',
      fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600,
      letterSpacing: 0.6, color: '#6B6B7A',
    }}>{tier}</span>
  );
}

// ─────────────────────────────────────────────────────────────
// QuestCard — the most-touched component.
// ─────────────────────────────────────────────────────────────
function QuestCard({ icon = '⚔', title, desc, target, actual, rewards = [], tier = 'T2', completed = false, highlight = false }) {
  const pct = Math.min(1, actual / target);
  return (
    <div style={{
      borderRadius: 12, background: '#1C1C28',
      border: highlight ? '1px solid rgba(179,65,255,0.6)' : '1px solid #2A2A36',
      boxShadow: highlight ? '0 0 0 4px rgba(179,65,255,0.12)' : '0 1px 0 rgba(255,255,255,0.04) inset',
      padding: 16, position: 'relative',
      opacity: completed ? 0.7 : 1,
    }}>
      {completed && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'rgba(75,255,126,0.04)', pointerEvents: 'none' }} />
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8, background: '#0A0A0F',
          border: '1px solid #2A2A36',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14,
        }}>{icon}</div>
        <div style={{ flex: 1, fontFamily: 'var(--geist)', fontSize: 17, fontWeight: 600, color: '#F5F5F8', letterSpacing: -0.1 }}>{title}</div>
        <TierBadge tier={tier} />
        {completed && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4BFF7E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6"/></svg>
        )}
      </div>
      <div style={{ fontFamily: 'var(--geist)', fontSize: 13, color: '#B0B0BC', lineHeight: 1.5, marginBottom: 12, fontStyle: 'italic' }}>"{desc}"</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1, height: 4, background: '#2A2A36', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${pct * 100}%`,
            background: completed ? '#4BFF7E' : 'linear-gradient(90deg, #B341FF 0%, #FF6FD8 100%)',
            borderRadius: 99,
          }} />
        </div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: '#F5F5F8', fontVariantNumeric: 'tabular-nums' }}>
          {actual} <span style={{ color: '#6B6B7A' }}>/ {target}</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ display: 'flex', gap: 6, flex: 1, flexWrap: 'wrap' }}>
          {rewards.map((r, i) => <RewardChip key={i} stat={r.stat} xp={r.xp} />)}
        </div>
        {!completed && (
          <button style={{
            height: 30, padding: '0 12px',
            borderRadius: 8, border: '1px solid rgba(179,65,255,0.5)',
            background: 'rgba(179,65,255,0.08)',
            fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600,
            color: '#D89FFF', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 4,
          }}>Log <span style={{ opacity: 0.8 }}>→</span></button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SystemMessage — the signature accent-edge banner.
// ─────────────────────────────────────────────────────────────
function SystemMessage({ children, action, label = 'SYSTEM' }) {
  return (
    <div style={{
      borderRadius: 12,
      background: '#1C1C28',
      border: '1px solid #2A2A36',
      borderLeft: '2px solid #B341FF',
      padding: '14px 16px',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#B341FF',
          boxShadow: '0 0 6px #B341FF',
          animation: 'yl-pulse-dot 2s ease-in-out infinite',
        }} />
        <span style={{
          fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600,
          letterSpacing: 1.4, color: '#B341FF',
        }}>{label}</span>
      </div>
      <div style={{
        fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 500,
        letterSpacing: 0.2, color: '#D89FFF', lineHeight: 1.5,
      }}>
        {children}
        <span style={{
          display: 'inline-block', width: 7, height: 14,
          background: '#B341FF', marginLeft: 2, verticalAlign: '-2px',
          animation: 'yl-cursor 1s steps(1) infinite',
        }} />
      </div>
      {action}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// StreakChip — flame + streak count
// ─────────────────────────────────────────────────────────────
function StreakChip({ days = 12 }) {
  const warm = days >= 7;
  const gold = days >= 30;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      height: 28, padding: '0 10px', borderRadius: 99,
      background: warm ? 'rgba(255,184,75,0.06)' : '#1C1C28',
      border: gold ? '1px solid rgba(255,184,75,0.55)' : '1px solid #2A2A36',
    }}>
      <svg width="13" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M12 22c4.5 0 8-3 8-7.5 0-3-1.7-4.5-3.5-6-1-1-1.5-2.5-1.5-4-2 1-3 3-3 5-1-1-2-2.5-2-4-3 2-6 6-6 9.5C4 19 7.5 22 12 22z" fill="#FFB84B"/>
        <path d="M12 22c2.5 0 4.5-1.7 4.5-4.2 0-1.7-1-2.5-2-3.5-.6-.6-.9-1.4-.9-2.3-1.1.6-1.7 1.7-1.7 2.8-.6-.6-1.1-1.4-1.1-2.3-1.7 1.1-3.4 3.4-3.4 5.3C7.4 20.3 9.5 22 12 22z" fill="#FF6B6B"/>
      </svg>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: '#F5F5F8' }}>{days}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PrimaryButton / SmallButton
// ─────────────────────────────────────────────────────────────
function PrimaryButton({ children, full = true, disabled, color = '#B341FF', height = 56 }) {
  return (
    <button disabled={disabled} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      height, padding: full ? 0 : '0 24px', width: full ? '100%' : 'auto',
      borderRadius: 12, border: 'none',
      background: disabled ? '#2A2A36' : color,
      color: disabled ? '#6B6B7A' : '#fff',
      fontFamily: 'var(--geist)', fontSize: 16, fontWeight: 600,
      cursor: disabled ? 'not-allowed' : 'pointer',
      boxShadow: disabled ? 'none' : `0 8px 24px ${color}3D, inset 0 1px 0 rgba(255,255,255,0.18)`,
    }}>{children}</button>
  );
}

function SmallButton({ children, variant = 'ghost', icon }) {
  const styles = variant === 'primary' ? {
    background: '#B341FF', color: '#fff', border: '1px solid #B341FF',
  } : variant === 'outline' ? {
    background: 'transparent', color: '#D89FFF', border: '1px solid rgba(179,65,255,0.5)',
  } : {
    background: 'transparent', color: '#D89FFF', border: '1px solid transparent',
  };
  return (
    <button style={{
      ...styles,
      display: 'inline-flex', alignItems: 'center', gap: 5,
      height: 32, padding: '0 12px', borderRadius: 8,
      fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
    }}>{icon}{children}</button>
  );
}

// ─────────────────────────────────────────────────────────────
// BottomNav — 4 tabs, glass surface.
// ─────────────────────────────────────────────────────────────
function BottomNav({ active = 'home', notification = true }) {
  const tabs = [
    { id: 'home', label: 'Home', icon: (active, c) => <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? c : 'none'} stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V11z"/></svg> },
    { id: 'progress', label: 'Progress', icon: (active, c) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21V3M21 21H3M7 17v-5M12 17v-9M17 17v-3" fill={active ? c : 'none'} stroke={c}/></svg> },
    { id: 'coach', label: 'Coach', icon: (active, c) => <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? c : 'none'} stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3 6 6 1-4.5 4.5L18 20l-6-3.5L6 20l1.5-6.5L3 9l6-1z"/></svg> },
    { id: 'profile', label: 'Profile', icon: (active, c) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" fill={active ? c : 'none'}/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg> },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      height: 76, paddingBottom: 8,
      background: 'rgba(20,20,28,0.85)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderTop: '1px solid #2A2A36',
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      zIndex: 5,
    }}>
      {tabs.map((t) => {
        const isActive = t.id === active;
        const c = isActive ? '#B341FF' : '#6B6B7A';
        return (
          <div key={t.id} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            position: 'relative',
          }}>
            {t.icon(isActive, c)}
            {isActive && (
              <span style={{ fontFamily: 'var(--geist)', fontSize: 11, fontWeight: 600, color: c, letterSpacing: 0.2 }}>{t.label}</span>
            )}
            {t.id === 'coach' && notification && (
              <span style={{
                position: 'absolute', top: 2, right: '30%',
                width: 7, height: 7, borderRadius: '50%', background: '#B341FF',
                boxShadow: '0 0 6px #B341FF',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PlaceholderAvatar — the YOLOLVL hero emblem.
// An abstract System sigil — sacred-geometry rings + a hexagram core.
// Each tier adds an orbital layer + ornament. No figure.
// ─────────────────────────────────────────────────────────────
function PlaceholderAvatar({ size = 240, tier = 4, color = '#B341FF' }) {
  // Stable id so each instance owns its gradient even with multiple rendered
  const uid = React.useId().replace(/:/g, '');
  const cx = 120, cy = 120;
  const auraLayers = Math.min(3, Math.max(1, tier - 1));

  // Tier-driven flourishes
  const showOuterRunes = tier >= 2;
  const showHexagram = tier >= 3;
  const showInnerRing = tier >= 3;
  const showCounterRing = tier >= 4;
  const showOrbitalSatellites = tier >= 4;
  const showOuterArcs = tier >= 5;
  const showOmega = tier >= 6;

  // 12 tick marks around the dial
  const ticks = Array.from({ length: 24 }).map((_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r1 = 88, r2 = i % 6 === 0 ? 78 : 83;
    return {
      x1: cx + Math.cos(a) * r1, y1: cy + Math.sin(a) * r1,
      x2: cx + Math.cos(a) * r2, y2: cy + Math.sin(a) * r2,
      bold: i % 6 === 0,
    };
  });

  // 6 runic glyphs around the outer ring
  const glyphs = ['◇','✦','◈','◆','✧','⬨'];
  const glyphPositions = glyphs.map((g, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + Math.cos(a) * 100, y: cy + Math.sin(a) * 100 + 4, char: g };
  });

  return (
    <div style={{
      width: size, height: size, position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {/* Aura halos */}
      {Array.from({ length: auraLayers }).map((_, i) => {
        const s = 1 + (i + 1) * 0.16;
        return (
          <div key={i} style={{
            position: 'absolute', inset: 0,
            transform: `scale(${s})`,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${color}33 0%, ${color}14 35%, transparent 70%)`,
            animation: `yl-aura ${4 + i}s ease-in-out infinite`,
            animationDelay: `${i * -1.2}s`,
            filter: 'blur(2px)',
          }} />
        );
      })}

      {/* Outer orbital ring — slow rotation */}
      <svg width={size} height={size} viewBox="0 0 240 240"
        style={{ position: 'absolute', inset: 0, animation: 'yl-rotate-cw 60s linear infinite' }}>
        <defs>
          <radialGradient id={`rg-${uid}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={color} stopOpacity="0.95"/>
            <stop offset="0.7" stopColor={color} stopOpacity="0.5"/>
            <stop offset="1" stopColor={color} stopOpacity="0"/>
          </radialGradient>
          <linearGradient id={`lg-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.9"/>
            <stop offset="1" stopColor="#FF6FD8" stopOpacity="0.6"/>
          </linearGradient>
        </defs>

        {/* Outermost rune ring — dashed */}
        <circle cx={cx} cy={cy} r={108} fill="none"
          stroke={color} strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="1 4"/>

        {/* Tick dial */}
        <circle cx={cx} cy={cy} r={88} fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="0.6"/>
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={color} strokeOpacity={t.bold ? 0.9 : 0.35}
            strokeWidth={t.bold ? 1.4 : 0.6} strokeLinecap="round"/>
        ))}

        {/* Runic glyphs */}
        {showOuterRunes && glyphPositions.map((p, i) => (
          <text key={i} x={p.x} y={p.y} fill={color} fillOpacity="0.85"
            fontSize="11" fontFamily="serif" textAnchor="middle">{p.char}</text>
        ))}

        {/* 4 outer corner arcs (high tier) */}
        {showOuterArcs && [0, 90, 180, 270].map((ang) => (
          <path key={ang}
            d={`M ${cx - 6} ${cy - 116} A 116 116 0 0 1 ${cx + 6} ${cy - 116}`}
            fill="none" stroke={color} strokeOpacity="0.9" strokeWidth="2" strokeLinecap="round"
            transform={`rotate(${ang} ${cx} ${cy})`}/>
        ))}
      </svg>

      {/* Counter-rotating inner ring — at higher tiers */}
      {showCounterRing && (
        <svg width={size} height={size} viewBox="0 0 240 240"
          style={{ position: 'absolute', inset: 0, animation: 'yl-rotate-ccw 30s linear infinite' }}>
          {/* Inner orbit with 3 satellites */}
          <circle cx={cx} cy={cy} r={66} fill="none" stroke={color} strokeOpacity="0.5" strokeWidth="0.6"/>
          {showOrbitalSatellites && [0, 120, 240].map((ang) => {
            const a = (ang * Math.PI) / 180 - Math.PI / 2;
            return (
              <g key={ang}>
                <circle cx={cx + Math.cos(a) * 66} cy={cy + Math.sin(a) * 66} r="2.4"
                  fill={color}/>
                <circle cx={cx + Math.cos(a) * 66} cy={cy + Math.sin(a) * 66} r="5"
                  fill={color} fillOpacity="0.25"/>
              </g>
            );
          })}
        </svg>
      )}

      {/* Static central emblem */}
      <svg width={size} height={size} viewBox="0 0 240 240" style={{ position: 'absolute', inset: 0 }}>
        {/* Inner solid ring */}
        {showInnerRing && (
          <>
            <circle cx={cx} cy={cy} r={50} fill="none" stroke={color} strokeOpacity="0.7" strokeWidth="1.1"/>
            <circle cx={cx} cy={cy} r={50} fill={color} fillOpacity="0.04"/>
          </>
        )}

        {/* Hexagram — two overlapping triangles */}
        {showHexagram && (
          <g opacity="0.85">
            <polygon
              points={hexagonPoints(cx, cy, 36, 0)}
              fill="none" stroke={color} strokeOpacity="0.7" strokeWidth="1.1"
              strokeLinejoin="round"/>
            <polygon
              points={hexagonPoints(cx, cy, 36, Math.PI / 3)}
              fill="none" stroke={color} strokeOpacity="0.4" strokeWidth="1"
              strokeLinejoin="round" strokeDasharray="3 3"/>
          </g>
        )}

        {/* Central diamond — the heart sigil */}
        <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: 'yl-breathe 4s ease-in-out infinite' }}>
          {/* Outer rotated square (diamond) */}
          <rect x={cx - 22} y={cy - 22} width="44" height="44"
            transform={`rotate(45 ${cx} ${cy})`}
            fill="none" stroke={color} strokeOpacity="0.9" strokeWidth="1.6" strokeLinejoin="round"/>
          {/* Inner diamond filled */}
          <rect x={cx - 12} y={cy - 12} width="24" height="24"
            transform={`rotate(45 ${cx} ${cy})`}
            fill={`url(#rg-${uid})`}/>
          {/* Core pinpoint */}
          <circle cx={cx} cy={cy} r="3" fill="#fff"/>
          <circle cx={cx} cy={cy} r="8" fill={color} fillOpacity="0.35"/>
        </g>

        {/* Cardinal accent marks inside ring */}
        {showHexagram && [0, 90, 180, 270].map((ang) => {
          const a = (ang * Math.PI) / 180;
          return (
            <line key={ang}
              x1={cx + Math.cos(a) * 44} y1={cy + Math.sin(a) * 44}
              x2={cx + Math.cos(a) * 50} y2={cy + Math.sin(a) * 50}
              stroke={color} strokeOpacity="0.9" strokeWidth="1.5" strokeLinecap="round"/>
          );
        })}

        {/* Omega crown for sovereign tier */}
        {showOmega && (
          <g opacity="0.9">
            <path d={`M ${cx - 18} ${cy - 56} Q ${cx} ${cy - 78} ${cx + 18} ${cy - 56}`}
              fill="none" stroke={`url(#lg-${uid})`} strokeWidth="2" strokeLinecap="round"/>
            <circle cx={cx} cy={cy - 72} r="3" fill="#fff"/>
            <circle cx={cx - 18} cy={cy - 56} r="2" fill={color}/>
            <circle cx={cx + 18} cy={cy - 56} r="2" fill={color}/>
          </g>
        )}
      </svg>

      {/* Floating upward particles */}
      <ParticleField density={tier * 3} color={`${color}88`} />
    </div>
  );
}

function hexagonPoints(cx, cy, r, rot = 0) {
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + rot;
    pts.push(`${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`);
  }
  // Connect into a triangle, then back
  return pts.join(' ');
}

// ─────────────────────────────────────────────────────────────
// AvatarHero — wraps avatar with glassmorphic circular vignette.
// ─────────────────────────────────────────────────────────────
function AvatarHero({ size = 260, tier = 4, color = '#B341FF' }) {
  return (
    <div style={{
      width: size, height: size, position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {/* Glow bloom behind */}
      <div style={{
        position: 'absolute', inset: -20,
        background: `radial-gradient(circle at 50% 45%, ${color}33 0%, ${color}11 30%, transparent 65%)`,
        filter: 'blur(8px)',
      }} />
      <PlaceholderAvatar size={size} tier={tier} color={color} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Charts — Sparkline, MultiLine, Bar, Heatmap
// ─────────────────────────────────────────────────────────────
function StatSparkline({ data, color, width = 100, height = 28 }) {
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return [x, y];
  });
  const path = points.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const fill = path + ` L ${width} ${height} L 0 ${height} Z`;
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.4"/>
          <stop offset="1" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#spark-${color.replace('#', '')})`}/>
      <path d={path} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function BarChart({ data, color = '#B341FF', width = 320, height = 120, labels }) {
  const max = Math.max(...data);
  const bw = (width - (data.length - 1) * 6) / data.length;
  return (
    <div>
      <svg width={width} height={height}>
        {data.map((v, i) => {
          const h = (v / max) * (height - 20);
          const x = i * (bw + 6);
          const y = height - h - 16;
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={h} rx="3" fill={color} fillOpacity={i === data.length - 1 ? 1 : 0.55}/>
            </g>
          );
        })}
      </svg>
      {labels && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontFamily: 'var(--mono)', fontSize: 10, color: '#6B6B7A', letterSpacing: 0.6 }}>
          {labels.map((l, i) => <span key={i} style={{ width: bw, textAlign: 'center' }}>{l}</span>)}
        </div>
      )}
    </div>
  );
}

function MultiLineChart({ series, width = 340, height = 140, activeKeys }) {
  // series: [{ key, color, data }]
  const len = series[0].data.length;
  const all = series.flatMap((s) => s.data);
  const min = Math.min(...all), max = Math.max(...all);
  const range = max - min || 1;
  const px = (i) => (i / (len - 1)) * (width - 4) + 2;
  const py = (v) => height - 4 - ((v - min) / range) * (height - 12);
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {/* gridlines */}
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={width} y1={height * g} y2={height * g} stroke="#2A2A36" strokeDasharray="2 4"/>
      ))}
      {series.map((s) => {
        const dim = activeKeys && !activeKeys.includes(s.key);
        const d = s.data.map((v, i) => (i === 0 ? 'M' : 'L') + px(i).toFixed(1) + ' ' + py(v).toFixed(1)).join(' ');
        return <path key={s.key} d={d} fill="none" stroke={s.color} strokeOpacity={dim ? 0.15 : 1} strokeWidth="1.5" strokeLinecap="round"/>;
      })}
    </svg>
  );
}

function Heatmap({ weeks = 12, fillFn }) {
  // GitHub-style: 7 rows × weeks columns
  const cells = [];
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const intensity = fillFn ? fillFn(w, d) : Math.random() < 0.5 ? 0 : Math.random();
      cells.push({ w, d, intensity });
    }
  }
  return (
    <svg width={weeks * 14} height={7 * 14}>
      {cells.map((c, i) => {
        const op = c.intensity === 0 ? 1 : 1;
        const fill = c.intensity === 0 ? '#1C1C28' :
          c.intensity < 0.34 ? 'rgba(179,65,255,0.25)' :
          c.intensity < 0.67 ? 'rgba(179,65,255,0.55)' :
          'rgba(179,65,255,0.95)';
        return <rect key={i} x={c.w * 14} y={c.d * 14} width={11} height={11} rx="2" fill={fill} fillOpacity={op}/>;
      })}
    </svg>
  );
}

Object.assign(window, {
  PhoneFrame, ParticleField, AvatarHero, PlaceholderAvatar,
  SystemMessage, XpBar, StatChip, QuestCard, StreakChip,
  StatIcon, STAT_META, BottomNav, ScreenLabel, SectionLabel,
  SmallButton, PrimaryButton, TierBadge, RewardChip,
  StatSparkline, MultiLineChart, BarChart, Heatmap,
});
