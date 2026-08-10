// Home — the heart of the app.

function HomeScreen({ firstQuest = false, logSheetOpen = false }) {
  const greetingByMode = firstQuest
    ? 'Day 1 begins. The path opens.'
    : 'Day 38 of 66. Two quests remain.';

  return (
    <PhoneFrame label="01 Home">
      <div className="yl-scroll" style={{
        padding: '0 20px 100px',
        position: 'relative',
        background: 'radial-gradient(ellipse 70% 35% at 50% 30%, rgba(179,65,255,0.12) 0%, transparent 70%), #0A0A0F',
      }}>
        <ParticleField density={14} color="rgba(179,65,255,0.4)" />

        {/* Header bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0 4px', position: 'relative', zIndex: 2 }}>
          <button style={{ background: 'none', border: 'none', color: '#B0B0BC', padding: 8, marginLeft: -8, cursor: 'pointer' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
          <StreakChip days={firstQuest ? 1 : 12} />
          <button style={{ background: 'none', border: 'none', color: '#B0B0BC', padding: 8, marginRight: -8, cursor: 'pointer' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.2-1.7l2-1.5-2-3.4-2.4.9a7 7 0 0 0-3-1.7L13 2h-2l-.4 2.6a7 7 0 0 0-3 1.7L5.2 5.4l-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .6.1 1.1.2 1.7l-2 1.5 2 3.4 2.4-.9a7 7 0 0 0 3 1.7L11 22h2l.4-2.6a7 7 0 0 0 3-1.7l2.4.9 2-3.4-2-1.5c.1-.6.2-1.1.2-1.7z"/></svg>
          </button>
        </div>

        {/* System message banner */}
        <div style={{ marginTop: 12, position: 'relative', zIndex: 2 }}>
          <SystemMessage>{`> ${greetingByMode}`}</SystemMessage>
        </div>

        {/* Hero — character + glass vignette */}
        <div style={{
          marginTop: 24, position: 'relative',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          {/* Glass vignette circle */}
          <div style={{
            position: 'absolute', top: 20, width: 280, height: 280,
            borderRadius: '50%',
            background: 'rgba(28,28,40,0.6)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '0 24px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
          }} />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <AvatarHero size={260} tier={4} color="#B341FF" />
          </div>
        </div>

        {/* Level + Streak */}
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <SectionLabel color="#6B6B7A">LEVEL</SectionLabel>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 800, color: '#F5F5F8', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>14</div>
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: '#B0B0BC', letterSpacing: 1.2 }}>4,210 / 5,000 XP</div>
        </div>
        <div style={{ marginTop: 8, position: 'relative', zIndex: 2 }}>
          <XpBar value={0.84} />
        </div>
        <div style={{ marginTop: 8, fontFamily: 'var(--geist)', fontSize: 12, color: '#6B6B7A', position: 'relative', zIndex: 2, letterSpacing: 0.3 }}>
          Awakened Tier · Day {firstQuest ? 1 : 38} / 66
        </div>

        {/* Stat chips */}
        <div style={{
          marginTop: 24, display: 'flex', gap: 8, overflowX: 'auto',
          padding: '4px 0 8px', marginRight: -20, paddingRight: 20,
          position: 'relative', zIndex: 2,
        }}>
          <StatChip stat="STR" value="32" big />
          <StatChip stat="AGI" value="18" big />
          <StatChip stat="END" value="25" big />
          <StatChip stat="INT" value="22" big />
          <StatChip stat="FOC" value="41" big active />
          <StatChip stat="CHR" value="12" big />
        </div>

        {/* Today's quests */}
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 2 }}>
          <SectionLabel>TODAY'S QUESTS</SectionLabel>
          <div style={{ flex: 1, height: 1, background: '#2A2A36' }} />
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: '#6B6B7A', letterSpacing: 0.8 }}>
            {firstQuest ? '0 OF 1' : '3 OF 5'}
          </span>
        </div>

        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', zIndex: 2 }}>
          {firstQuest ? (
            <QuestCard
              icon="⚔"
              title="First Step"
              desc="Movement begins the path. Walk twenty minutes."
              target={20} actual={0} tier="T1"
              rewards={[{ stat: 'END', xp: 25 }, { stat: 'AGI', xp: 10 }]}
              highlight
            />
          ) : (
            <>
              <QuestCard
                icon="⚔"
                title="Forge of Iron"
                desc="The hollow demands you grow stronger. Refusal weakens you."
                target={30} actual={12} tier="T2"
                rewards={[{ stat: 'STR', xp: 15 }]}
              />
              <QuestCard
                icon="📖"
                title="Mind's Edge"
                desc="Knowledge unread is power surrendered. Reclaim it."
                target={30} actual={24} tier="T2"
                rewards={[{ stat: 'INT', xp: 20 }, { stat: 'FOC', xp: 10 }]}
              />
              <QuestCard
                icon="◐"
                title="Silent Hour"
                desc="Stillness sharpens the blade. Sit."
                target={20} actual={20} tier="T1"
                rewards={[{ stat: 'FOC', xp: 30 }]}
                completed
              />
              <QuestCard
                icon="∞"
                title="The Long Path"
                desc="The body forgets what the mind neglects. Move."
                target={5} actual={0} tier="T3"
                rewards={[{ stat: 'END', xp: 40 }, { stat: 'AGI', xp: 15 }]}
              />
            </>
          )}
        </div>
      </div>

      <BottomNav active="home" />

      {logSheetOpen && <LogActivitySheet />}
    </PhoneFrame>
  );
}

// ─────────────────────────────────────────────────────────────
// LogActivitySheet — bottom modal overlay.
// ─────────────────────────────────────────────────────────────
function LogActivitySheet() {
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 8 }} />
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        background: 'rgba(28,28,40,0.92)', backdropFilter: 'blur(24px)',
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        border: '1px solid rgba(255,255,255,0.06)', borderBottom: 'none',
        padding: '20px 20px 28px', zIndex: 9,
        boxShadow: '0 -8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}>
        {/* Grabber */}
        <div style={{ width: 40, height: 4, borderRadius: 99, background: '#3F3F4A', margin: '0 auto 14px' }} />
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <SectionLabel>QUEST</SectionLabel>
            <div style={{ fontFamily: 'var(--geist)', fontSize: 20, fontWeight: 700, color: '#F5F5F8', marginTop: 2 }}>Forge of Iron</div>
          </div>
          <button style={{ width: 32, height: 32, borderRadius: 16, background: '#0A0A0F', border: '1px solid #2A2A36', color: '#B0B0BC', cursor: 'pointer' }}>×</button>
        </div>
        {/* Big numeric */}
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <SectionLabel style={{ textAlign: 'center', marginBottom: 8 }}>REPS LOGGED</SectionLabel>
          <div style={{
            fontFamily: 'var(--mono)', fontSize: 64, fontWeight: 800, color: '#F5F5F8',
            lineHeight: 1, letterSpacing: -2, fontVariantNumeric: 'tabular-nums',
          }}>
            18<span style={{ color: '#3F3F4A', fontSize: 32, fontWeight: 600, marginLeft: 6 }}>/ 30</span>
          </div>
        </div>
        {/* Quick-set buttons */}
        <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
          {[
            { label: '50%', val: 15 },
            { label: '100%', val: 30 },
            { label: '150%', val: 45 },
          ].map((q) => (
            <button key={q.label} style={{
              flex: 1, height: 40, borderRadius: 99,
              background: 'transparent', border: '1px solid #2A2A36',
              fontFamily: 'var(--geist)', fontSize: 13, fontWeight: 600, color: '#B0B0BC', cursor: 'pointer',
            }}>{q.label} <span style={{ color: '#6B6B7A', fontFamily: 'var(--mono)' }}>{q.val}</span></button>
          ))}
        </div>
        {/* Add note */}
        <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: '#0F0F18', border: '1px solid #2A2A36', display: 'flex', alignItems: 'center', gap: 8, color: '#6B6B7A' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
          <span style={{ fontFamily: 'var(--geist)', fontSize: 13 }}>Add a note</span>
        </div>
        {/* Log button */}
        <div style={{ marginTop: 16 }}>
          <PrimaryButton>Log</PrimaryButton>
        </div>
        <div style={{ marginTop: 10, textAlign: 'center', fontFamily: 'var(--geist)', fontSize: 12, color: '#6B6B7A' }}>
          Logged at 3:42 PM
        </div>
      </div>
    </>
  );
}

Object.assign(window, { HomeScreen, LogActivitySheet });
