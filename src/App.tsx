import { useEffect, useMemo, useRef, useState } from 'react'
import { createBlueprint, defaultFraming, getChallenge, slotOrder, slotQuestion, slotText, typeText } from './game/data'
import { boardFromTurns, getCard, getConnections, isSelectionLegal, repairBoard, repairOptions, resolveTurn, reviewBlueprint, selectionCost, validateAction } from './game/engine'
import type { Blueprint, BlueprintReview, Board, Card, Framing, Locale, PlacementAction, RepairResult, SlotType, TurnResult } from './game/types'

type Screen = 'home' | 'framing' | 'preview' | 'build' | 'xray' | 'repair'

const copy = {
  en: {
    language: '繁中', start: 'Start mission', eyebrow: '5-minute strategy mission',
    heroTop: 'Build the argument.', heroBottom: 'Survive the challenge.',
    intro: 'Deploy claims, reasons, and evidence into a live blueprint. Every connection must hold when The Examiner pushes back.',
    disclosure: 'Curated evidence · deterministic rules · no live AI', how: 'How it plays',
    frame: 'Frame the mission', frameBody: 'Choose the exact rule you want to defend. Your choices rebuild the board, hand, and opponent challenges.',
    vague: 'Incoming statement', use: 'Regulate which use?', context: 'Where does it happen?', criterion: 'What matters most?', side: 'Your position',
    allUse: 'Any AI use', fullAnswer: 'Full generated answer', allLearning: 'All learning', formal: 'Formal assessment',
    learning: 'Learning', fairness: 'Fairness', enforceability: 'Enforceability', support: 'Support a limit', oppose: 'Oppose a blanket limit',
    generate: 'Generate blueprint', preview: 'Mission blueprint', route: 'Blueprint route', required: 'Required modules',
    firstThreat: 'First challenge', begin: 'Enter build table', build: 'Build table', round: 'Round', focus: 'Focus',
    challenge: 'Examiner challenge', hint: 'Tactical hint', hand: 'Your hand', deploy: 'Deploy turn',
    pick: 'Pick a card', place: 'Place it in a glowing slot', commit: 'Deploy your turn', staged: 'Staged',
    emptySlot: 'Module missing', optional: 'Optional resilience', requiredSlot: 'Required module', tactic: 'Tactic channel',
    resolved: 'Challenge resolved', cracked: 'Crack detected', nextRound: 'Continue to next round', inspect: 'Inspect blueprint',
    xray: 'Argument X-ray', complete: 'Blueprint complete', needsRepair: 'Needs repair', mastery: 'Mastery',
    modules: 'modules online', links: 'valid links', cracks: 'cracks', strongest: 'Strongest connection',
    repairTarget: 'Repair target', repair: 'Open repair bay', replay: 'New mission', source: 'Evidence source', limitation: 'Scope limit', close: 'Close',
    stressResult: 'Stress-test result', stable: 'No repair required', stableBody: 'Every required module is online, all three core inferences connect, and the blueprint survived the Examiner with no critical crack.',
    repairTitle: 'Repair bay', repairBody: 'Replace one weak module. The blueprint recalculates instantly, without changing your position.',
    original: 'Before', revised: 'After', testRepair: 'Install repair', finish: 'Return to X-ray', repaired: 'Blueprint recalculated',
    soundOn: 'Sound on', soundOff: 'Sound off', rotate: 'Rotate your phone to landscape to open the build table.', languageChange: 'Change language', details: 'Details for', step: 'Step',
  },
  'zh-TW': {
    language: 'EN', start: '開始任務', eyebrow: '五分鐘策略任務',
    heroTop: '建造論證。', heroBottom: '承受質疑。',
    intro: '把主張、理由與證據部署到動態藍圖。The Examiner 施壓時，每條連線都必須站得住。',
    disclosure: '策展證據・固定規則・無即時 AI', how: '遊玩方式',
    frame: '定義任務', frameBody: '選擇你真正想防守的規則。你的選擇會重建藍圖、手牌與對手質疑。',
    vague: '傳入的模糊主張', use: '規範哪種用法？', context: '發生在哪裡？', criterion: '最重要的判準？', side: '你的立場',
    allUse: '任何 AI 使用', fullAnswer: '完整生成答案', allLearning: '所有學習', formal: '正式評量',
    learning: '學習成效', fairness: '公平性', enforceability: '可執行性', support: '支持限制', oppose: '反對全面限制',
    generate: '生成論證藍圖', preview: '任務藍圖', route: '藍圖路線', required: '必要模組',
    firstThreat: '首個質疑', begin: '進入建造桌', build: '論證建造桌', round: '回合', focus: 'Focus',
    challenge: '審查者質疑', hint: '戰術提示', hand: '你的手牌', deploy: '部署本回合',
    pick: '選一張卡', place: '放到發光槽位', commit: '確認部署', staged: '等待部署',
    emptySlot: '尚缺模組', optional: '選配抗壓模組', requiredSlot: '必要模組', tactic: '戰術通道',
    resolved: '已解除質疑', cracked: '發現裂痕', nextRound: '進入下一回合', inspect: '檢視完整藍圖',
    xray: '論證 X-ray', complete: '藍圖完成', needsRepair: '需要修復', mastery: '掌握度',
    modules: '模組上線', links: '條有效連線', cracks: '個裂痕', strongest: '最強連線',
    repairTarget: '修復目標', repair: '開啟修復艙', replay: '新任務', source: '證據來源', limitation: '適用邊界', close: '關閉',
    stressResult: '壓力測試結果', stable: '不需修復', stableBody: '所有必要模組均已上線，三條核心推論完整連接，且藍圖通過審查者的壓力測試，沒有重大裂痕。',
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
            {targeted && <span className="target-lock"><i /> TARGET</span>}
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
        {targeted && <span className="target-lock"><i /> TARGET</span>}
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

  if (screen === 'home') return <Shell {...shellProps}><main className="home-screen">
    <section className="hero-copy"><span className="eyebrow"><i />{c.eyebrow}</span><h1><span>{c.heroTop}</span><strong>{c.heroBottom}</strong></h1><p>{c.intro}</p><div className="hero-actions"><PrimaryButton onClick={restart}>{c.start}</PrimaryButton><span>{c.disclosure}</span></div></section>
    <section className="hero-machine" aria-label={c.how}>
      <div className="machine-header"><span>BLUEPRINT // 01</span><b>LIVE</b></div>
      <div className="mini-blueprint">{(['claim', 'reason', 'evidence', 'warrant'] as SlotType[]).map((slot, index) => <div key={slot}><span className={`mini-node node-${slot}`}><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><small>ONLINE</small></span>{index < 3 && <em><i /></em>}</div>)}</div>
      <div className="hero-challenge"><span className="examiner-core"><i>E</i><b>THE EXAMINER</b></span><p>“{locale === 'en' ? 'Does the evidence really support that reason?' : '這份證據真的支持這個理由嗎？'}”</p></div>
    </section>
    <div className="home-steps"><span><b>01</b>{locale === 'en' ? 'Frame the mission' : '定義任務'}</span><span><b>02</b>{locale === 'en' ? 'Deploy modules' : '部署模組'}</span><span><b>03</b>{locale === 'en' ? 'Repair the crack' : '修復裂痕'}</span></div>
  </main></Shell>

  if (screen === 'framing') return <Shell {...shellProps}><main className="framing-screen page-shell">
    <header className="page-heading"><span>01 // MISSION INTAKE</span><h1>{c.frame}</h1><p>{c.frameBody}</p></header>
    <div className="framing-layout"><section className="incoming-claim"><small>{c.vague}</small><blockquote>“Students who use AI are cheating.”</blockquote><div className="scan-tags"><span>AI USE?</span><span>CHEATING?</span><span>CONTEXT?</span></div><div className="scan-line" /></section>
      <section className="framing-console"><OptionGroup label={c.use} value={framing.use} onChange={(use) => setFraming({ ...framing, use })} options={[{ value: 'full-answer', label: c.fullAnswer }, { value: 'all-use', label: c.allUse }]} /><OptionGroup label={c.context} value={framing.context} onChange={(context) => setFraming({ ...framing, context })} options={[{ value: 'formal-assessment', label: c.formal }, { value: 'all-learning', label: c.allLearning }]} /><OptionGroup label={c.criterion} value={framing.criterion} onChange={(criterion) => setFraming({ ...framing, criterion })} options={[{ value: 'learning', label: c.learning }, { value: 'fairness', label: c.fairness }, { value: 'enforceability', label: c.enforceability }]} /><OptionGroup label={c.side} value={framing.side} onChange={(side) => setFraming({ ...framing, side })} options={[{ value: 'support', label: c.support }, { value: 'oppose', label: c.oppose }]} /></section></div>
    <footer className="command-bar"><div><small>LIVE PROPOSITION</small><strong>{blueprint.proposition[locale]}</strong></div><PrimaryButton onClick={() => setScreen('preview')}>{c.generate}</PrimaryButton></footer>
  </main></Shell>

  if (screen === 'preview') {
    const firstChallenge = getChallenge(blueprint.challengeIds[0])
    return <Shell {...shellProps}><main className="preview-screen page-shell"><header className="page-heading compact-heading"><span>02 // BLUEPRINT GENERATED</span><h1>{c.preview}</h1></header>
      <div className="preview-layout"><section className="mission-brief"><small>{c.route}</small><h2>{blueprint.name[locale]}</h2><p>{blueprint.description[locale]}</p><blockquote>{blueprint.proposition[locale]}</blockquote><div className="requirement-list"><small>{c.required}</small>{slotOrder.map((slot) => <span key={slot} className={blueprint.requiredSlots.includes(slot) ? 'required' : ''}><i>{glyph[slot]}</i>{slotText[slot][locale]}<b>{blueprint.requiredSlots.includes(slot) ? 'REQ' : 'OPT'}</b></span>)}</div></section>
        <section className="preview-board"><BlueprintMap blueprint={blueprint} board={{}} locale={locale} compact /></section>
        <aside className="first-challenge"><span className="examiner-core large"><i>E</i><b>THE EXAMINER</b></span><div><small>{c.firstThreat}</small><h3>{firstChallenge.title[locale]}</h3><p>{firstChallenge.prompt[locale]}</p></div></aside></div>
      <footer className="command-bar"><div><small>MISSION READY</small><strong>{blueprint.requiredSlots.length} modules · 3 rounds · 3 Focus</strong></div><PrimaryButton onClick={() => setScreen('build')}>{c.begin}</PrimaryButton></footer>
    </main></Shell>
  }

  if (screen === 'build') {
    const lastTurn = turns.at(-1)
    const remaining = Math.max(0, 3 - selectionCost(board, actions))
    return <Shell {...shellProps}><main className="build-screen page-shell">
      <header className="build-header"><div><span>03 // {blueprint.name[locale]}</span><h1>{c.build}</h1></div><div className="round-readout"><small>{c.round}</small><strong>{Math.min(turns.length + 1, 3)}</strong><span>/ 3</span></div><div className="focus-readout"><small>{c.focus}</small><strong>{remaining}</strong><span className="focus-pips">{[1, 2, 3].map((pip) => <i key={pip} className={pip <= remaining ? 'active' : ''} />)}</span></div><div className="mastery-readout"><small>{c.mastery}</small><strong>{liveReview.mastery}</strong></div></header>
      <section className="build-workspace"><aside className="challenge-panel"><div className="examiner-core large"><i>E</i><b>THE EXAMINER</b></div><small>{c.challenge} // 0{currentTurn + 1}</small><h2>{challenge.title[locale]}</h2><blockquote>{challenge.prompt[locale]}</blockquote><div className="challenge-hint"><small>{c.hint}</small><p>{challenge.hint[locale]}</p></div><span className="target-readout"><i /> TARGET: {challenge.target.toUpperCase()}</span></aside>
        <section className="active-board"><div className="board-grid-label">ARGUMENT BLUEPRINT // LIVE CONNECTION MAP</div><BlueprintMap blueprint={blueprint} board={board} locale={locale} actions={actions} selectedCard={selectedCard} onSlot={placeSelected} onDrop={placeSelected} challengeTarget={challenge.target} /></section>
        <aside className="turn-console"><small>DEPLOYMENT QUEUE</small><div className="queue-slots">{[0, 1].map((index) => { const action = actions[index]; return <button key={index} className={action ? 'filled' : ''} disabled={!action} aria-label={action ? `${getCard(action.cardId).name[locale]}. ${locale === 'en' ? 'Remove from queue' : '從佇列移除'}` : `${c.staged} ${index + 1}`} onClick={() => action && setActions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{action ? <><i>{glyph[getCard(action.cardId).type]}</i><strong>{getCard(action.cardId).name[locale]}</strong><span>{action.slot}</span></> : <><i>+</i><strong>{c.staged} {index + 1}</strong></>}</button> })}</div><div className="tutorial-strip"><span className={!selectedCard && !actions.length ? 'active' : 'done'}><b>1</b>{c.pick}</span><span className={selectedCard ? 'active' : actions.length ? 'done' : ''}><b>2</b>{c.place}</span><span className={actions.length ? 'active' : ''}><b>3</b>{c.commit}</span></div><button className="deploy-button" disabled={!isSelectionLegal(blueprint, board, actions)} onClick={commitTurn}><span>{c.deploy}</span><b>{selectionCost(board, actions)} FOCUS</b></button></aside></section>
      <section className="hand-area"><header><div><small>AVAILABLE MODULES</small><h2>{c.hand}</h2></div><span>{locale === 'en' ? 'Click a card, then its glowing slot. Dragging works too.' : '點卡後再點發光槽位，也可直接拖曳。'}</span></header><div className="hand-grid">{hand.map((card) => { const staged = actions.some((action) => action.cardId === card.id); const disabled = !staged && (actions.length >= 2 || selectionCost(board, [...actions, { cardId: card.id, slot: card.type === 'rebuttal' ? 'tactic' : card.allowedSlots[0] }]) > 3); return <CardFace key={card.id} card={card} locale={locale} selected={selectedCardId === card.id} staged={staged} disabled={disabled} onSelect={() => toggleCard(card)} onDetails={() => setDetailsCard(card)} draggable={card.type !== 'rebuttal'} onDragStart={() => { setSelectedCardId(card.id); playSound('select') }} /> })}</div></section>
      {showResolution && lastTurn && <div className="resolution-overlay"><section className={lastTurn.answered ? 'success' : 'crack'} role="dialog" aria-modal="true" aria-live="polite"><span className="resolution-icon">{lastTurn.answered ? '✓' : '!'}</span><small>ROUND 0{lastTurn.turn + 1} REVIEW</small><h2>{lastTurn.answered ? c.resolved : c.cracked}</h2><p>{lastTurn.feedback[locale]}</p><div className="resolution-stats"><span><b>{reviewBlueprint(blueprint, turns).filledRequired}</b>{c.modules}</span><span><b>{reviewBlueprint(blueprint, turns).validConnections}</b>{c.links}</span><span><b>{reviewBlueprint(blueprint, turns).cracks.length}</b>{c.cracks}</span></div><PrimaryButton onClick={() => { setShowResolution(false); if (turns.length === 3) setScreen('xray') }}>{turns.length === 3 ? c.inspect : c.nextRound}</PrimaryButton></section></div>}
      {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
    </main></Shell>
  }

  if (screen === 'xray') {
    const strongest = finalReview.strongestConnection
    const repairSlot = finalReview.repairSlot
    return <Shell {...shellProps}><main className="xray-screen page-shell"><header className="page-heading compact-heading"><span>04 // POST-MISSION ANALYSIS</span><h1>{c.xray}</h1></header>
      <div className="xray-layout"><section className={`result-panel ${finalReview.complete ? 'complete' : 'repair'}`}><ScoreRing review={finalReview} locale={locale} /><div><small>BLUEPRINT STATUS</small><h2>{finalReview.complete ? c.complete : c.needsRepair}</h2><p>{locale === 'en' ? 'This score measures structure, not whether your real-world position is true.' : '這個分數只衡量結構，不代表你的現實立場必然正確。'}</p></div><div className="result-metrics"><span><b>{finalReview.filledRequired}/{finalReview.requiredCount}</b>{c.modules}</span><span><b>{finalReview.validConnections}/3</b>{c.links}</span><span><b>{finalReview.cracks.length}</b>{c.cracks}</span></div></section>
        <section className="xray-board"><BlueprintMap blueprint={blueprint} board={board} locale={locale} compact challengeTarget={finalReview.cracks[0] ? getChallenge(finalReview.cracks[0]).target : undefined} /></section>
        <section className="analysis-card strong"><small>{c.strongest}</small><h3>{strongest ? `${slotText[strongest.from][locale]} → ${slotText[strongest.to][locale]}` : locale === 'en' ? 'No stable link yet' : '尚無穩定連線'}</h3><p>{strongest ? (locale === 'en' ? `Both modules share ${strongest.sharedTags.join(' and ')}. That gives the inference a visible reason to hold.` : `兩個模組共用「${strongest.sharedTags.join('、')}」。這讓推論有明確的連接原因。`) : (locale === 'en' ? 'The modules occupy slots, but their semantic tags do not support one another.' : '模組雖然佔了槽位，但語意 tag 無法互相支持。')}</p></section>
        {finalReview.complete
          ? <section className="analysis-card stable"><small>{c.stressResult}</small><h3>{c.stable}</h3><p>{c.stableBody}</p></section>
          : <section className="analysis-card weak"><small>{c.repairTarget}</small><h3>{slotText[repairSlot][locale]}</h3><p>{locale === 'en' ? `Repair the ${slotText[repairSlot].en} module. Choose content that shares the blueprint’s ${blueprint.preferredTags.slice(0, 2).join(' / ')} logic.` : `修復「${slotText[repairSlot]['zh-TW']}」模組。選擇能連接藍圖「${blueprint.preferredTags.slice(0, 2).join(' / ')}」邏輯的內容。`}</p></section>}</div>
      <footer className="command-bar">{finalReview.complete
        ? <><div><small>MISSION COMPLETE</small><strong>{c.stableBody}</strong></div><PrimaryButton onClick={restart}>{c.replay}</PrimaryButton></>
        : <><PrimaryButton variant="secondary" onClick={restart}>{c.replay}</PrimaryButton><PrimaryButton onClick={() => { setRepairCardId(null); setRepairResult(null); setScreen('repair') }}>{c.repair}</PrimaryButton></>}</footer>
    </main></Shell>
  }

  const repairSlot = finalReview.repairSlot
  const options = repairOptions(repairSlot, blueprint)
  const repairedBoard = repairResult?.board ?? board
  return <Shell {...shellProps}><main className="repair-screen page-shell"><header className="page-heading"><span>05 // GUIDED REPAIR</span><h1>{c.repairTitle}</h1><p>{c.repairBody}</p></header>
    <div className="repair-layout"><section className="repair-board"><div className="repair-board-header"><span>{repairResult ? c.revised : c.original}</span><b>{slotText[repairSlot][locale].toUpperCase()} MODULE</b></div><BlueprintMap blueprint={blueprint} board={repairedBoard} locale={locale} compact repairedSlot={repairResult ? repairSlot : undefined} /><div className="repair-scores"><span><small>{c.mastery}</small><b>{finalReview.mastery}</b></span><i>→</i><span className={repairResult && repairResult.review.mastery > finalReview.mastery ? 'improved' : ''}><small>{c.repaired}</small><b>{repairResult?.review.mastery ?? '—'}</b></span></div></section>
      <section className="repair-options"><header><small>REPLACEMENT MODULES</small><h2>{locale === 'en' ? `Repair: ${slotText[repairSlot].en}` : `修復：${slotText[repairSlot]['zh-TW']}`}</h2></header><div>{options.map((card) => <CardFace key={card.id} card={card} locale={locale} selected={repairCardId === card.id} onSelect={() => { setRepairCardId(card.id); setRepairResult(null); playSound('select') }} onDetails={() => setDetailsCard(card)} />)}</div>{repairResult ? <div className="repair-installed" role="status"><span>✓</span><strong>{c.repaired}</strong></div> : <PrimaryButton onClick={installRepair} disabled={!repairCardId}>{c.testRepair}</PrimaryButton>}</section></div>
    <footer className="command-bar"><PrimaryButton variant="secondary" onClick={() => setScreen('xray')}>{c.finish}</PrimaryButton><div className="repair-summary"><small>{repairResult ? 'REPAIR COMPLETE' : 'SELECT A MODULE'}</small><strong>{repairResult ? (locale === 'en' ? `${repairResult.review.validConnections} valid links · ${repairResult.review.cracks.length} cracks remain` : `${repairResult.review.validConnections} 條有效連線・剩餘 ${repairResult.review.cracks.length} 個裂痕`) : (locale === 'en' ? 'Semantic fit matters more than card type.' : '語意相容比卡牌類型更重要。')}</strong></div><PrimaryButton onClick={restart} disabled={!repairResult}>{c.replay}</PrimaryButton></footer>
    {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
  </main></Shell>
}
