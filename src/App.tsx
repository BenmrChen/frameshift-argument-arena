import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createBlueprint, defaultFraming, getChallenge, slotOrder, slotQuestion, slotText, typeText } from './game/data'
import { boardFromTurns, getCard, getConnections, isSelectionLegal, repairBoard, repairOptions, resolveTurn, reviewBlueprint, selectionCost, validateAction } from './game/engine'
import type { Blueprint, BlueprintReview, Board, Card, Framing, Locale, PlacementAction, RepairResult, SlotType, TurnResult } from './game/types'

type Screen = 'home' | 'framing' | 'preview' | 'build' | 'xray' | 'repair'

const LazyArena3D = lazy(() => import('./Arena3D').then((module) => ({ default: module.Arena3D })))

function Arena3D(props: React.ComponentProps<typeof LazyArena3D>) {
  return <Suspense fallback={<div className={`arena-3d arena-3d-loading ${props.className ?? ''}`} aria-hidden="true" />}><LazyArena3D {...props} /></Suspense>
}

const copy = {
  en: {
    language: '繁中', start: 'Start mission', eyebrow: '5-minute strategy mission',
    heroTop: 'Build the argument.', heroBottom: 'Grow every idea.',
    intro: 'Build a bright little argument world with Coach Nova. Connect the right ideas, answer friendly challenges, and learn by playing.',
    disclosure: 'Curated evidence · deterministic rules · no live AI', how: 'How it plays',
    frame: 'Frame the mission', frameBody: 'Choose the exact rule you want to defend. Your choices rebuild the board, hand, and opponent challenges.',
    vague: 'Incoming statement', use: 'Regulate which use?', context: 'Where does it happen?', criterion: 'What matters most?', side: 'Your position',
    allUse: 'Any AI use', fullAnswer: 'Full generated answer', allLearning: 'All learning', formal: 'Formal assessment',
    learning: 'Learning', fairness: 'Fairness', enforceability: 'Enforceability', support: 'Support a limit', oppose: 'Oppose a blanket limit',
    generate: 'Generate blueprint', preview: 'Mission blueprint', route: 'Blueprint route', required: 'Required modules',
    firstThreat: 'Coach Nova asks', begin: 'Enter build table', build: 'Build table', round: 'Round', focus: 'Focus',
    challenge: 'Coach question', hint: 'Helpful hint', hand: 'Your hand', deploy: 'Play this turn',
    pick: 'Pick a card', place: 'Place it in a glowing slot', commit: 'Deploy your turn', staged: 'Staged',
    emptySlot: 'Module missing', optional: 'Optional resilience', requiredSlot: 'Required module', tactic: 'Tactic channel',
    resolved: 'Challenge resolved', cracked: 'Crack detected', nextRound: 'Continue to next round', inspect: 'Inspect blueprint',
    xray: 'Argument X-ray', complete: 'Blueprint complete', needsRepair: 'Needs repair', mastery: 'Mastery',
    modules: 'modules online', links: 'valid links', cracks: 'cracks', strongest: 'Strongest connection',
    repairTarget: 'Repair target', repair: 'Open repair bay', replay: 'New mission', source: 'Evidence source', limitation: 'Scope limit', close: 'Close',
    stressResult: 'Learning result', stable: 'Great connections!', stableBody: 'Every required module is ready, all three core ideas connect, and the blueprint answered Coach Nova’s questions beautifully.',
    repairTitle: 'Repair bay', repairBody: 'Replace one weak module. The blueprint recalculates instantly, without changing your position.',
    original: 'Before', revised: 'After', testRepair: 'Install repair', finish: 'Return to X-ray', repaired: 'Blueprint recalculated',
    soundOn: 'Sound on', soundOff: 'Sound off', rotate: 'Rotate your phone to landscape to open the build table.', languageChange: 'Change language', details: 'Details for', step: 'Step',
  },
  'zh-TW': {
    language: 'EN', start: '開始任務', eyebrow: '五分鐘策略任務',
    heroTop: '建造論證。', heroBottom: '讓想法成長。',
    intro: '和 Nova 教練一起建造明亮的論證小世界。連起正確想法、回答友善挑戰，在遊戲中自然學會思考。',
    disclosure: '策展證據・固定規則・無即時 AI', how: '遊玩方式',
    frame: '定義任務', frameBody: '選擇你真正想防守的規則。你的選擇會重建藍圖、手牌與對手質疑。',
    vague: '傳入的模糊主張', use: '規範哪種用法？', context: '發生在哪裡？', criterion: '最重要的判準？', side: '你的立場',
    allUse: '任何 AI 使用', fullAnswer: '完整生成答案', allLearning: '所有學習', formal: '正式評量',
    learning: '學習成效', fairness: '公平性', enforceability: '可執行性', support: '支持限制', oppose: '反對全面限制',
    generate: '生成論證藍圖', preview: '任務藍圖', route: '藍圖路線', required: '必要模組',
    firstThreat: 'Nova 教練提問', begin: '進入建造桌', build: '論證建造桌', round: '回合', focus: 'Focus',
    challenge: '教練提問', hint: '暖心提示', hand: '你的手牌', deploy: '打出本回合',
    pick: '選一張卡', place: '放到發光槽位', commit: '確認部署', staged: '等待部署',
    emptySlot: '尚缺模組', optional: '選配抗壓模組', requiredSlot: '必要模組', tactic: '戰術通道',
    resolved: '已解除質疑', cracked: '發現裂痕', nextRound: '進入下一回合', inspect: '檢視完整藍圖',
    xray: '論證 X-ray', complete: '藍圖完成', needsRepair: '需要修復', mastery: '掌握度',
    modules: '模組上線', links: '條有效連線', cracks: '個裂痕', strongest: '最強連線',
    repairTarget: '修復目標', repair: '開啟修復艙', replay: '新任務', source: '證據來源', limitation: '適用邊界', close: '關閉',
    stressResult: '學習成果', stable: '連得真漂亮！', stableBody: '所有必要模組都準備好了，三條核心想法完整連接，也漂亮地回答了 Nova 教練的問題。',
    repairTitle: '修復艙', repairBody: '替換一個薄弱模組。不改變立場，藍圖會即時重新計算。',
    original: '修復前', revised: '修復後', testRepair: '安裝修復卡', finish: '返回 X-ray', repaired: '藍圖已重新計算',
    soundOn: '音效開啟', soundOff: '音效關閉', rotate: '請將手機轉為橫向，開啟完整建造桌。', languageChange: '切換語言', details: '查看詳情：', step: '步驟',
  },
}

const glyph: Record<Card['type'], string> = { claim: '⚑', reason: '⬡', evidence: '⌕', warrant: '⌁', boundary: '⌗', rebuttal: '↯' }
const screenIndex: Record<Screen, number> = { home: 0, framing: 1, preview: 2, build: 3, xray: 4, repair: 5 }

function useSound(muted: boolean) {
  const context = useRef<AudioContext | null>(null)
  return (kind: 'select' | 'place' | 'success' | 'crack') => {
    if (muted || typeof window === 'undefined') return
    const audio = context.current ?? new AudioContext()
    context.current = audio
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    const config = { select: [320, .045, .025], place: [520, .08, .035], success: [760, .16, .045], crack: [120, .18, .05] }[kind]
    oscillator.type = kind === 'crack' ? 'sawtooth' : 'sine'
    oscillator.frequency.setValueAtTime(config[0], audio.currentTime)
    gain.gain.setValueAtTime(config[2], audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + config[1])
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start()
    oscillator.stop(audio.currentTime + config[1])
  }
}

function Shell({ screen, locale, onLocale, muted, onMute, children }: { screen: Screen; locale: Locale; onLocale: () => void; muted: boolean; onMute: () => void; children: React.ReactNode }) {
  const c = copy[locale]
  return <div className={`app-shell screen-${screen}`}>
    <div className="world-grid" aria-hidden="true" />
    <header className="topbar">
      <div className="brand-lockup"><span className="brand-mark"><i /><i /><i /></span><div><strong>FRAMESHIFT</strong><small>ARGUMENT ARCHITECT</small></div></div>
      {screen !== 'home' && <div className="mission-progress" aria-label={`${c.step} ${screenIndex[screen]} / 5`}>
        {[1, 2, 3, 4, 5].map((step) => <span key={step} className={step <= screenIndex[screen] ? 'active' : ''}>{String(step).padStart(2, '0')}</span>)}
      </div>}
      <div className="top-actions">
        <button className="icon-button" onClick={onMute} aria-label={muted ? c.soundOff : c.soundOn}>{muted ? '◌' : '♫'}</button>
        <button className="language-button" onClick={onLocale} aria-label={c.languageChange}>{c.language}</button>
      </div>
    </header>
    <div className="rotate-notice"><span className="rotate-device">↻</span><strong>{c.rotate}</strong></div>
    {children}
  </div>
}

function ArenaBackdrop() {
  return <div className="arena-backdrop" aria-hidden="true">
    <span className="arena-sun" />
    <span className="arena-spire spire-one" />
    <span className="arena-spire spire-two" />
    <span className="arena-spire spire-three" />
    <span className="arena-horizon" />
    <span className="arena-particles" />
  </div>
}

function ExaminerAvatar({ alert = false }: { alert?: boolean }) {
  return <div className={`examiner-avatar ${alert ? 'alert' : ''}`} aria-hidden="true">
    <span className="examiner-aura" />
    <span className="examiner-crest"><i /><i /><i /></span>
    <span className="examiner-mask"><i /><i /><b /></span>
    <span className="examiner-shoulders" />
  </div>
}

function MissionStars({ filled = 0 }: { filled?: number }) {
  return <span className="mission-stars" aria-label={`${filled} of 3 stars`}>
    {[1, 2, 3].map((star) => <i key={star} className={star <= filled ? 'earned' : ''}>★</i>)}
  </span>
}

function PrimaryButton({ children, onClick, disabled = false, variant = 'primary' }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; variant?: 'primary' | 'secondary' }) {
  return <button className={`action-button ${variant}`} onClick={onClick} disabled={disabled}><span>{children}</span><b aria-hidden="true">→</b></button>
}

function OptionGroup<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<{ value: T; label: string }>; onChange: (value: T) => void }) {
  return <fieldset className="option-group"><legend>{label}</legend><div>{options.map((option) => <button key={option.value} className={value === option.value ? 'active' : ''} onClick={() => onChange(option.value)} aria-pressed={value === option.value}>{option.label}</button>)}</div></fieldset>
}

function CardFace({ card, locale, selected = false, disabled = false, staged = false, onSelect, onDetails, draggable = false, onDragStart }: { card: Card; locale: Locale; selected?: boolean; disabled?: boolean; staged?: boolean; onSelect?: () => void; onDetails?: () => void; draggable?: boolean; onDragStart?: () => void }) {
  return <article className={`game-card type-${card.type} ${selected ? 'selected' : ''} ${staged ? 'staged' : ''} ${disabled ? 'disabled' : ''}`} draggable={draggable && !disabled} onDragStart={onDragStart}>
    <button className="card-select" onClick={onSelect} disabled={disabled} aria-label={`${card.name[locale]}, ${card.cost} Focus`}>
      <span className="card-top"><b className="focus-gem">{card.cost}</b><small>{typeText[card.type][locale]}</small><i>{glyph[card.type]}</i></span>
      <span className="card-art" aria-hidden="true"><i>{glyph[card.type]}</i><em /><em /><em /></span>
      <strong>{card.name[locale]}</strong>
      <span className="card-statement">{card.statement[locale]}</span>
      <span className="card-effect">{card.effect[locale]}</span>
      <span className="tag-row">{card.tags.slice(0, 3).map((tag) => <em key={tag}>{tag}</em>)}</span>
    </button>
    {onDetails && <button className="card-details" onClick={onDetails} aria-label={`${copy[locale].details} ${card.name[locale]}`}>i</button>}
    {staged && <span className="staged-stamp">STAGED</span>}
  </article>
}

function previewBoard(board: Board, actions: PlacementAction[]) {
  const next = { ...board }
  actions.forEach((action) => { if (action.slot !== 'tactic') next[action.slot] = action.cardId })
  return next
}

function BlueprintMap({ blueprint, board, locale, actions = [], selectedCard, onSlot, onDrop, compact = false, challengeTarget, repairedSlot }: { blueprint: Blueprint; board: Board; locale: Locale; actions?: PlacementAction[]; selectedCard?: Card | null; onSlot?: (slot: SlotType) => void; onDrop?: (slot: SlotType) => void; compact?: boolean; challengeTarget?: string; repairedSlot?: SlotType }) {
  const c = copy[locale]
  const boardPreview = previewBoard(board, actions)
  const connections = getConnections(boardPreview)
  const coreSlots = slotOrder.slice(0, 4)
  return <div className={`blueprint-map ${compact ? 'compact' : ''}`}>
    <div className="blueprint-core">
      {coreSlots.map((slot, index) => {
        const stagedAction = actions.find((action) => action.slot === slot)
        const cardId = stagedAction?.cardId ?? board[slot]
        const card = cardId ? getCard(cardId) : null
        const canPlace = Boolean(selectedCard?.allowedSlots.includes(slot))
        const targeted = challengeTarget === slot || challengeTarget?.includes(slot)
        const slotState = card ? card.name[locale] : slotQuestion[slot][locale]
        const requirement = blueprint.requiredSlots.includes(slot) ? c.requiredSlot : c.optional
        return <div className="blueprint-segment" key={slot}>
          <button className={`blueprint-slot slot-${slot} ${card ? 'filled' : ''} ${stagedAction ? 'pending' : ''} ${canPlace ? 'can-place' : ''} ${targeted ? 'targeted' : ''} ${repairedSlot === slot ? 'repaired' : ''}`} aria-label={`${slotText[slot][locale]}. ${requirement}. ${slotState}`} onClick={() => onSlot?.(slot)} onDragOver={(event) => { if (canPlace) event.preventDefault() }} onDrop={(event) => { event.preventDefault(); onDrop?.(slot) }} disabled={!onSlot}>
            <span className="slot-label"><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><em>{blueprint.requiredSlots.includes(slot) ? c.requiredSlot : c.optional}</em></span>
            {card ? <span className="installed-card"><small>{stagedAction ? c.staged : typeText[card.type][locale]}</small><strong>{card.name[locale]}</strong><em>{card.tags.slice(0, 2).join(' · ')}</em></span> : <span className="empty-module"><i>+</i><strong>{slotQuestion[slot][locale]}</strong><small>{c.emptySlot}</small></span>}
            {targeted && <span className="target-lock"><i /> FOCUS</span>}
          </button>
          {index < 3 && (() => { const connection = connections[index]; return <div className={`connection ${connection.valid ? 'valid' : card && boardPreview[coreSlots[index + 1]] ? 'invalid' : ''}`}><span /><b>{connection.valid ? connection.sharedTags[0] : '···'}</b></div> })()}
        </div>
      })}
    </div>
    <div className="boundary-branch"><span className="branch-line" />{(() => {
      const slot: SlotType = 'boundary'
      const stagedAction = actions.find((action) => action.slot === slot)
      const cardId = stagedAction?.cardId ?? board[slot]
      const card = cardId ? getCard(cardId) : null
      const canPlace = Boolean(selectedCard?.allowedSlots.includes(slot))
      const targeted = challengeTarget === slot
      const requirement = blueprint.requiredSlots.includes('boundary') ? c.requiredSlot : c.optional
      const slotState = card ? card.name[locale] : slotQuestion.boundary[locale]
      return <button className={`blueprint-slot slot-boundary ${card ? 'filled' : ''} ${stagedAction ? 'pending' : ''} ${canPlace ? 'can-place' : ''} ${targeted ? 'targeted' : ''} ${repairedSlot === slot ? 'repaired' : ''}`} aria-label={`${slotText.boundary[locale]}. ${requirement}. ${slotState}`} onClick={() => onSlot?.(slot)} onDragOver={(event) => { if (canPlace) event.preventDefault() }} onDrop={(event) => { event.preventDefault(); onDrop?.(slot) }} disabled={!onSlot}>
        <span className="slot-label"><i>{glyph.boundary}</i><b>{slotText.boundary[locale]}</b><em>{blueprint.requiredSlots.includes('boundary') ? c.requiredSlot : c.optional}</em></span>
        {card ? <span className="installed-card"><small>{stagedAction ? c.staged : typeText[card.type][locale]}</small><strong>{card.name[locale]}</strong><em>{card.tags.slice(0, 2).join(' · ')}</em></span> : <span className="empty-module"><i>+</i><strong>{slotQuestion.boundary[locale]}</strong><small>{c.emptySlot}</small></span>}
        {targeted && <span className="target-lock"><i /> FOCUS</span>}
      </button>
    })()}</div>
  </div>
}

function ScoreRing({ review, locale }: { review: BlueprintReview; locale: Locale }) {
  return <div className="score-ring" style={{ '--score': `${review.mastery * 3.6}deg` } as React.CSSProperties}><div><strong>{review.mastery}</strong><small>{copy[locale].mastery}</small></div></div>
}

function DetailsModal({ card, locale, onClose }: { card: Card; locale: Locale; onClose: () => void }) {
  const c = copy[locale]
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section className="details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title" onMouseDown={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label={c.close} autoFocus>×</button>
    <span className={`modal-glyph type-${card.type}`}>{glyph[card.type]}</span><small>{typeText[card.type][locale]} · {card.cost} FOCUS</small>
    <h2 id="details-title">{card.name[locale]}</h2><p>{card.statement[locale]}</p><div className="detail-effect">{card.effect[locale]}</div>
    <div className="detail-tags">{card.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
    {card.source && <div className="source-panel"><small>{c.source}</small><a href={card.source.url} target="_blank" rel="noreferrer">{card.source.title}</a><span>{card.source.publisher} · {card.source.year}</span><small>{c.limitation}</small><p>{card.source.limitation[locale]}</p></div>}
  </section></div>
}

export default function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const [screen, setScreen] = useState<Screen>('home')
  const [framing, setFraming] = useState<Framing>(defaultFraming)
  const [turns, setTurns] = useState<TurnResult[]>([])
  const [actions, setActions] = useState<PlacementAction[]>([])
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [showResolution, setShowResolution] = useState(false)
  const [detailsCard, setDetailsCard] = useState<Card | null>(null)
  const [muted, setMuted] = useState(false)
  const [repairCardId, setRepairCardId] = useState<string | null>(null)
  const [repairResult, setRepairResult] = useState<RepairResult | null>(null)
  const blueprint = useMemo(() => createBlueprint(framing), [framing])
  const c = copy[locale]
  const playSound = useSound(muted)
  const board = boardFromTurns(turns)
  const currentTurn = Math.min(turns.length, 2)
  const challenge = getChallenge(blueprint.challengeIds[currentTurn])
  const hand = blueprint.turnHands[currentTurn].map(getCard)
  const selectedCard = selectedCardId ? getCard(selectedCardId) : null
  const liveBoard = previewBoard(board, actions)
  const liveReview = reviewBlueprint(blueprint, turns, liveBoard)
  const finalReview = reviewBlueprint(blueprint, turns)

  const restart = () => {
    setFraming(defaultFraming); setTurns([]); setActions([]); setSelectedCardId(null); setShowResolution(false); setRepairCardId(null); setRepairResult(null); setScreen('framing')
  }

  const toggleCard = (card: Card) => {
    if (actions.some((action) => action.cardId === card.id)) {
      setActions((current) => current.filter((action) => action.cardId !== card.id)); setSelectedCardId(null); playSound('select'); return
    }
    if (card.type === 'rebuttal') {
      const next = [...actions.filter((action) => action.slot !== 'tactic'), { cardId: card.id, slot: 'tactic' as const }]
      if (next.length <= 2 && selectionCost(board, next) <= 3) { setActions(next); setSelectedCardId(null); playSound('place') }
      return
    }
    setSelectedCardId((current) => current === card.id ? null : card.id); playSound('select')
  }

  const placeSelected = (slot: SlotType) => {
    if (!selectedCard || selectedCard.type === 'rebuttal') return
    const action: PlacementAction = { cardId: selectedCard.id, slot }
    if (validateAction(blueprint, board, action)) return
    const withoutSlotOrCard = actions.filter((item) => item.slot !== slot && item.cardId !== selectedCard.id)
    const next = [...withoutSlotOrCard, action]
    if (next.length > 2 || selectionCost(board, next) > 3) return
    setActions(next); setSelectedCardId(null); playSound('place')
  }

  const commitTurn = () => {
    if (!isSelectionLegal(blueprint, board, actions)) return
    const result = resolveTurn(blueprint, board, turns.length, actions)
    setTurns((current) => [...current, result]); setActions([]); setSelectedCardId(null); setShowResolution(true); playSound(result.answered ? 'success' : 'crack')
  }

  const installRepair = () => {
    if (!repairCardId) return
    const result = repairBoard(blueprint, turns, finalReview.repairSlot, repairCardId)
    setRepairResult(result); playSound(result.review.mastery >= finalReview.mastery ? 'success' : 'crack')
  }

  const shellProps = { screen, locale, onLocale: () => setLocale((value) => value === 'en' ? 'zh-TW' : 'en'), muted, onMute: () => setMuted((value) => !value) }

  if (screen === 'home') return <Shell {...shellProps}><main className="home-screen arena-home"><ArenaBackdrop /><Arena3D mode="home" className="home-webgl-arena" />
    <section className="hero-copy home-hero"><span className="eyebrow"><i />ARGUMENT DISTRICT // SEASON 01</span><h1><span>{c.heroTop}</span><strong>{c.heroBottom}</strong></h1><p>{c.intro}</p><div className="home-player-stats"><span><b>01</b>{locale === 'en' ? 'RANK' : '等級'}</span><span><b>0</b>{locale === 'en' ? 'STARS' : '星級'}</span><span><b>1</b>{locale === 'en' ? 'MISSION' : '任務'}</span></div><div className="hero-actions"><PrimaryButton onClick={restart}>{c.start}</PrimaryButton><span>{c.disclosure}</span></div></section>
    <section className="hero-machine mission-selector" aria-label={c.how}>
      <div className="machine-header"><span>SELECTED MISSION // 01</span><b>READY!</b></div><div className="home-rival"><ExaminerAvatar alert /><div><small>{locale === 'en' ? 'YOUR LEARNING BUDDY' : '你的學習夥伴'}</small><h2>COACH NOVA</h2><p>{locale === 'en' ? 'Let’s connect the ideas and make them stronger!' : '一起連起想法，讓論證變得更有力量！'}</p></div></div>
      <div className="mini-blueprint">{(['claim', 'reason', 'evidence', 'warrant'] as SlotType[]).map((slot, index) => <div key={slot}><span className={`mini-node node-${slot}`}><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><small>CORE</small></span>{index < 3 && <em><i /></em>}</div>)}</div>
      <div className="hero-challenge"><span className="mission-badge"><i>◆</i><b>01</b></span><div><small>{locale === 'en' ? 'ASSESSMENT INTEGRITY' : '評量誠信'}</small><p>“{locale === 'en' ? 'Does the evidence really support that reason?' : '這份證據真的支持這個理由嗎？'}”</p></div><MissionStars /></div>
    </section>
    <div className="home-steps mission-path"><span className="active"><b>01</b>{locale === 'en' ? 'Assessment Integrity' : '評量誠信'}</span><span><b>02</b>{locale === 'en' ? 'Fair-use Guardrails' : '公平使用防護'}</span><span className="locked"><b>03</b>{locale === 'en' ? 'Locked sector' : '未解鎖區域'}</span></div>
  </main></Shell>

  if (screen === 'framing') return <Shell {...shellProps}><main className="framing-screen page-shell">
    <header className="page-heading"><span>01 // MISSION INTAKE</span><h1>{c.frame}</h1><p>{c.frameBody}</p></header>
    <div className="framing-layout"><section className="incoming-claim"><small>{c.vague}</small><blockquote>“Students who use AI are cheating.”</blockquote><div className="scan-tags"><span>AI USE?</span><span>CHEATING?</span><span>CONTEXT?</span></div><div className="scan-line" /></section>
      <section className="framing-console"><OptionGroup label={c.use} value={framing.use} onChange={(use) => setFraming({ ...framing, use })} options={[{ value: 'full-answer', label: c.fullAnswer }, { value: 'all-use', label: c.allUse }]} /><OptionGroup label={c.context} value={framing.context} onChange={(context) => setFraming({ ...framing, context })} options={[{ value: 'formal-assessment', label: c.formal }, { value: 'all-learning', label: c.allLearning }]} /><OptionGroup label={c.criterion} value={framing.criterion} onChange={(criterion) => setFraming({ ...framing, criterion })} options={[{ value: 'learning', label: c.learning }, { value: 'fairness', label: c.fairness }, { value: 'enforceability', label: c.enforceability }]} /><OptionGroup label={c.side} value={framing.side} onChange={(side) => setFraming({ ...framing, side })} options={[{ value: 'support', label: c.support }, { value: 'oppose', label: c.oppose }]} /></section></div>
    <footer className="command-bar"><div><small>LIVE PROPOSITION</small><strong>{blueprint.proposition[locale]}</strong></div><PrimaryButton onClick={() => setScreen('preview')}>{c.generate}</PrimaryButton></footer>
  </main></Shell>

  if (screen === 'preview') {
    const firstChallenge = getChallenge(blueprint.challengeIds[0])
    return <Shell {...shellProps}><main className="preview-screen arena-preview"><ArenaBackdrop />
      <header className="mission-banner"><div><span>MISSION 01 // ARGUMENT DISTRICT</span><h1>{blueprint.name[locale]}</h1><p>{blueprint.description[locale]}</p></div><div className="mission-rank"><small>{locale === 'en' ? 'CLEAR RANK' : '通關評級'}</small><MissionStars /></div></header>
      <div className="arena-preview-layout"><aside className="mission-objective"><span className="panel-kicker">{locale === 'en' ? 'MISSION OBJECTIVE' : '任務目標'}</span><blockquote>{blueprint.proposition[locale]}</blockquote><div className="mission-loadout"><small>{c.required}</small>{slotOrder.map((slot) => <span key={slot} className={blueprint.requiredSlots.includes(slot) ? 'required' : ''}><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><em>{blueprint.requiredSlots.includes(slot) ? 'CORE' : 'BONUS'}</em></span>)}</div><div className="mission-rules"><span><b>3</b>{locale === 'en' ? 'ROUNDS' : '回合'}</span><span><b>3</b>FOCUS</span><span><b>2</b>{locale === 'en' ? 'PLAYS' : '出牌'}</span></div></aside>
        <section className="preview-arena"><Arena3D mode="preview" className="preview-webgl-arena" target={firstChallenge.target} /><div className="opponent-intro"><ExaminerAvatar alert /><div><small>{c.firstThreat}</small><strong>COACH NOVA</strong><h2>{firstChallenge.title[locale]}</h2><p>“{firstChallenge.prompt[locale]}”</p></div></div><div className="holo-table preview-holo-table"><span className="table-beam" /><span className="table-rim" /><div className="arena-blueprint"><BlueprintMap blueprint={blueprint} board={{}} locale={locale} compact /></div></div></section>
        <aside className="mission-reward"><span className="reward-emblem"><i>◆</i><b>01</b></span><small>{locale === 'en' ? 'FIRST CLEAR REWARD' : '首次通關獎勵'}</small><h3>{locale === 'en' ? 'Architect Insight' : '架構師洞察'}</h3><p>{locale === 'en' ? 'Complete all core links and survive with fewer than two cracks.' : '完成所有核心連線，並讓裂痕少於兩個。'}</p><div className="reward-meter"><span /><b>0 / 3</b></div></aside></div>
      <footer className="arena-command"><button className="back-command" onClick={() => setScreen('framing')}>← <span>{locale === 'en' ? 'REFRAME' : '重新定義'}</span></button><div><small>{locale === 'en' ? 'LOADOUT LOCKED' : '牌組已鎖定'}</small><strong>{blueprint.requiredSlots.length} {locale === 'en' ? 'core modules · AI opponent ready' : '個核心模組・AI 對手已就緒'}</strong></div><PrimaryButton onClick={() => setScreen('build')}>{locale === 'en' ? 'Begin clash' : '開始對決'}</PrimaryButton></footer>
    </main></Shell>
  }

  if (screen === 'build') {
    const lastTurn = turns.at(-1)
    const remaining = Math.max(0, 3 - selectionCost(board, actions))
    return <Shell {...shellProps}><main className="build-screen arena-build"><ArenaBackdrop />
      <header className="build-header match-hud"><div className="match-title"><span>MISSION 01 // {blueprint.name[locale]}</span><h1>{locale === 'en' ? 'Idea Playground' : '想法遊樂場'}</h1></div><div className="opponent-score"><small>COACH NOVA</small><strong>{Math.max(0, 3 - liveReview.validConnections)}</strong><span>{locale === 'en' ? 'QUESTIONS' : '問題'}</span></div><div className="round-readout"><small>{c.round}</small><strong>{Math.min(turns.length + 1, 3)}</strong><span>/ 3</span></div><div className="focus-readout"><small>{c.focus}</small><strong>{remaining}</strong><span className="focus-pips">{[1, 2, 3].map((pip) => <i key={pip} className={pip <= remaining ? 'active' : ''} />)}</span></div><div className="mastery-readout"><small>{c.mastery}</small><strong>{liveReview.mastery}</strong></div></header>
      <section className="build-workspace battle-stage"><aside className="challenge-panel opponent-console"><ExaminerAvatar alert={Boolean(actions.length)} /><div className="opponent-name"><small>{c.challenge} // 0{currentTurn + 1}</small><strong>COACH NOVA</strong></div><h2>{challenge.title[locale]}</h2><blockquote>“{challenge.prompt[locale]}”</blockquote><div className="challenge-hint"><small>{c.hint}</small><p>{challenge.hint[locale]}</p></div><span className="target-readout"><i /> TARGET: {challenge.target.toUpperCase()}</span></aside>
        <section className="active-board holo-table combat-holo-table"><Arena3D mode="build" className="combat-webgl-arena" activeSlots={Object.keys(liveBoard) as SlotType[]} target={challenge.target} eventKey={turns.length + actions.length} /><span className="table-beam" /><span className="table-rim" /><div className="board-grid-label">ARGUMENT GRID // LIVE SEMANTIC LINKS</div><div className="arena-blueprint"><BlueprintMap blueprint={blueprint} board={board} locale={locale} actions={actions} selectedCard={selectedCard} onSlot={placeSelected} onDrop={placeSelected} challengeTarget={challenge.target} /></div></section>
        <aside className="turn-console"><small>DEPLOYMENT QUEUE</small><div className="queue-slots">{[0, 1].map((index) => { const action = actions[index]; return <button key={index} className={action ? 'filled' : ''} disabled={!action} aria-label={action ? `${getCard(action.cardId).name[locale]}. ${locale === 'en' ? 'Remove from queue' : '從佇列移除'}` : `${c.staged} ${index + 1}`} onClick={() => action && setActions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{action ? <><i>{glyph[getCard(action.cardId).type]}</i><strong>{getCard(action.cardId).name[locale]}</strong><span>{action.slot}</span></> : <><i>+</i><strong>{c.staged} {index + 1}</strong></>}</button> })}</div><div className="tutorial-strip"><span className={!selectedCard && !actions.length ? 'active' : 'done'}><b>1</b>{c.pick}</span><span className={selectedCard ? 'active' : actions.length ? 'done' : ''}><b>2</b>{c.place}</span><span className={actions.length ? 'active' : ''}><b>3</b>{c.commit}</span></div><button className="deploy-button" disabled={!isSelectionLegal(blueprint, board, actions)} onClick={commitTurn}><span>{c.deploy}</span><b>{selectionCost(board, actions)} FOCUS</b></button></aside></section>
      <section className="hand-area player-deck"><header><div><span className="deck-count"><b>{hand.length}</b><small>{locale === 'en' ? 'CARDS' : '張牌'}</small></span><div><small>TACTICAL HAND</small><h2>{c.hand}</h2></div></div><span>{locale === 'en' ? 'Choose a module. Match the glow. Break the Examiner’s challenge.' : '選擇模組、對準發光槽位，擊破審查者的質疑。'}</span></header><div className="hand-grid">{hand.map((card) => { const staged = actions.some((action) => action.cardId === card.id); const disabled = !staged && (actions.length >= 2 || selectionCost(board, [...actions, { cardId: card.id, slot: card.type === 'rebuttal' ? 'tactic' : card.allowedSlots[0] }]) > 3); return <CardFace key={card.id} card={card} locale={locale} selected={selectedCardId === card.id} staged={staged} disabled={disabled} onSelect={() => toggleCard(card)} onDetails={() => setDetailsCard(card)} draggable={card.type !== 'rebuttal'} onDragStart={() => { setSelectedCardId(card.id); playSound('select') }} /> })}</div></section>
      {showResolution && lastTurn && <div className="resolution-overlay"><section className={lastTurn.answered ? 'success' : 'crack'} role="dialog" aria-modal="true" aria-live="polite"><div className="clash-resolution-visual"><span className="player-sigil"><i>◆</i><b>YOU</b></span><span className="clash-burst"><i /><i /><b>{lastTurn.answered ? 'HIT' : 'BLOCK'}</b></span><ExaminerAvatar alert={!lastTurn.answered} /></div><span className="resolution-icon">{lastTurn.answered ? '✓' : '!'}</span><small>ROUND 0{lastTurn.turn + 1} REVIEW</small><h2>{lastTurn.answered ? c.resolved : c.cracked}</h2><p>{lastTurn.feedback[locale]}</p><div className="resolution-stats"><span><b>{reviewBlueprint(blueprint, turns).filledRequired}</b>{c.modules}</span><span><b>{reviewBlueprint(blueprint, turns).validConnections}</b>{c.links}</span><span><b>{reviewBlueprint(blueprint, turns).cracks.length}</b>{c.cracks}</span></div><PrimaryButton onClick={() => { setShowResolution(false); if (turns.length === 3) setScreen('xray') }}>{turns.length === 3 ? c.inspect : c.nextRound}</PrimaryButton></section></div>}
      {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
    </main></Shell>
  }

  if (screen === 'xray') {
    const strongest = finalReview.strongestConnection
    const repairSlot = finalReview.repairSlot
    const earnedStars = finalReview.complete ? (finalReview.cracks.length === 0 && finalReview.mastery >= 90 ? 3 : 2) : 1
    return <Shell {...shellProps}><main className="xray-screen arena-result"><ArenaBackdrop /><header className={`result-hero ${finalReview.complete ? 'complete' : 'repair'}`}><div><span>MISSION 01 // BATTLE REPORT</span><small>{finalReview.complete ? 'MISSION CLEAR' : 'SYSTEM BREACH'}</small><h1>{c.xray}</h1><h2>{finalReview.complete ? c.complete : c.needsRepair}</h2></div><div className="result-rank"><MissionStars filled={earnedStars} /><ScoreRing review={finalReview} locale={locale} /></div></header>
      <div className="result-arena-layout"><section className="result-board holo-table"><Arena3D mode="result" className="result-webgl-arena" activeSlots={Object.keys(board) as SlotType[]} result={finalReview.complete ? 'success' : 'crack'} /><span className="table-beam" /><span className="table-rim" /><div className="arena-blueprint"><BlueprintMap blueprint={blueprint} board={board} locale={locale} compact challengeTarget={finalReview.cracks[0] ? getChallenge(finalReview.cracks[0]).target : undefined} /></div></section><aside className="battle-debrief"><header><span className="reward-emblem"><i>◆</i><b>{earnedStars}</b></span><div><small>{locale === 'en' ? 'BATTLE PERFORMANCE' : '對決表現'}</small><h3>{finalReview.complete ? (locale === 'en' ? 'Architect rank secured' : '取得架構師評級') : (locale === 'en' ? 'Repair token awarded' : '獲得修復權限')}</h3></div></header><div className="result-metrics"><span><b>{finalReview.filledRequired}/{finalReview.requiredCount}</b>{c.modules}</span><span><b>{finalReview.validConnections}/3</b>{c.links}</span><span><b>{finalReview.cracks.length}</b>{c.cracks}</span></div><p>{locale === 'en' ? 'Mastery measures structural performance, not whether your real-world position is true.' : '掌握度衡量論證結構表現，不代表現實立場必然正確。'}</p></aside>
        <section className="analysis-card strong"><small>{c.strongest}</small><h3>{strongest ? `${slotText[strongest.from][locale]} → ${slotText[strongest.to][locale]}` : locale === 'en' ? 'No stable link yet' : '尚無穩定連線'}</h3><p>{strongest ? (locale === 'en' ? `Both modules share ${strongest.sharedTags.join(' and ')}. That gives the inference a visible reason to hold.` : `兩個模組共用「${strongest.sharedTags.join('、')}」。這讓推論有明確的連接原因。`) : (locale === 'en' ? 'The modules occupy slots, but their semantic tags do not support one another.' : '模組雖然佔了槽位，但語意 tag 無法互相支持。')}</p></section>
        {finalReview.complete
          ? <section className="analysis-card stable"><small>{c.stressResult}</small><h3>{c.stable}</h3><p>{c.stableBody}</p></section>
          : <section className="analysis-card weak"><small>{c.repairTarget}</small><h3>{slotText[repairSlot][locale]}</h3><p>{locale === 'en' ? `Repair the ${slotText[repairSlot].en} module. Choose content that shares the blueprint’s ${blueprint.preferredTags.slice(0, 2).join(' / ')} logic.` : `修復「${slotText[repairSlot]['zh-TW']}」模組。選擇能連接藍圖「${blueprint.preferredTags.slice(0, 2).join(' / ')}」邏輯的內容。`}</p></section>}</div>
      <footer className="arena-command result-command">{finalReview.complete
        ? <><div><small>MISSION COMPLETE</small><strong>{c.stableBody}</strong></div><PrimaryButton onClick={restart}>{c.replay}</PrimaryButton></>
        : <><PrimaryButton variant="secondary" onClick={restart}>{c.replay}</PrimaryButton><PrimaryButton onClick={() => { setRepairCardId(null); setRepairResult(null); setScreen('repair') }}>{c.repair}</PrimaryButton></>}</footer>
    </main></Shell>
  }

  const repairSlot = finalReview.repairSlot
  const options = repairOptions(repairSlot, blueprint)
  const repairedBoard = repairResult?.board ?? board
  return <Shell {...shellProps}><main className="repair-screen page-shell arena-repair"><ArenaBackdrop /><header className="page-heading repair-hero"><span>05 // REPAIR DUEL</span><h1>{c.repairTitle}</h1><p>{c.repairBody}</p></header>
    <div className="repair-layout"><section className="repair-board"><div className="repair-board-header"><span>{repairResult ? c.revised : c.original}</span><b>{slotText[repairSlot][locale].toUpperCase()} MODULE</b></div><BlueprintMap blueprint={blueprint} board={repairedBoard} locale={locale} compact repairedSlot={repairResult ? repairSlot : undefined} /><div className="repair-scores"><span><small>{c.mastery}</small><b>{finalReview.mastery}</b></span><i>→</i><span className={repairResult && repairResult.review.mastery > finalReview.mastery ? 'improved' : ''}><small>{c.repaired}</small><b>{repairResult?.review.mastery ?? '—'}</b></span></div></section>
      <section className="repair-options"><header><small>REPLACEMENT MODULES</small><h2>{locale === 'en' ? `Repair: ${slotText[repairSlot].en}` : `修復：${slotText[repairSlot]['zh-TW']}`}</h2></header><div>{options.map((card) => <CardFace key={card.id} card={card} locale={locale} selected={repairCardId === card.id} onSelect={() => { setRepairCardId(card.id); setRepairResult(null); playSound('select') }} onDetails={() => setDetailsCard(card)} />)}</div>{repairResult ? <div className="repair-installed" role="status"><span>✓</span><strong>{c.repaired}</strong></div> : <PrimaryButton onClick={installRepair} disabled={!repairCardId}>{c.testRepair}</PrimaryButton>}</section></div>
    <footer className="arena-command repair-command"><PrimaryButton variant="secondary" onClick={() => setScreen('xray')}>{c.finish}</PrimaryButton><div className="repair-summary"><small>{repairResult ? 'REPAIR COMPLETE' : 'SELECT A MODULE'}</small><strong>{repairResult ? (locale === 'en' ? `${repairResult.review.validConnections} valid links · ${repairResult.review.cracks.length} cracks remain` : `${repairResult.review.validConnections} 條有效連線・剩餘 ${repairResult.review.cracks.length} 個裂痕`) : (locale === 'en' ? 'Semantic fit matters more than card type.' : '語意相容比卡牌類型更重要。')}</strong></div><PrimaryButton onClick={restart} disabled={!repairResult}>{c.replay}</PrimaryButton></footer>
    {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
  </main></Shell>
}
