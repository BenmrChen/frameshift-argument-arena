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
    frame: 'Calibrate the mission', frameBody: 'Clear four question storms. Each answer changes the rule, the blueprint, and the challenges waiting ahead.',
    vague: 'Question storm intercepted', incomingTitle: 'A claim with missing pieces', incomingClaim: 'When does student AI use become misconduct?',
    novaIntro: 'This claim is too blurry to build with. Lock down one piece at a time and I will turn it into a playable mission.',
    clarity: 'Clarity', liveMission: 'Mission taking shape', nextCalibration: 'Next challenge', chooseOne: 'Choose one path to lock this step.', backWorld: 'Back to the archipelago',
    use: 'Regulate which use?', context: 'Where does it happen?', criterion: 'What matters most?', side: 'Your position',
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
    frame: '校準這場任務', frameBody: '闖過四場提問風暴。每個答案都會改變規則、藍圖與接下來遇到的挑戰。',
    vague: '截獲提問風暴', incomingTitle: '一個缺少關鍵線索的主張', incomingClaim: '學生使用 AI，究竟在什麼情況下才算違規？',
    novaIntro: '這句話太模糊，還不能拿來建造。一次鎖定一個線索，我會把它變成真正可玩的任務。',
    clarity: '清晰度', liveMission: '任務正在成形', nextCalibration: '前往下一關', chooseOne: '選一條路，鎖定這個線索。', backWorld: '返回想法群島',
    use: '規範哪種用法？', context: '發生在哪裡？', criterion: '最重要的判準？', side: '你的立場',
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

type CalibrationOption = {
  value: Framing[keyof Framing]
  icon: string
  label: Record<Locale, string>
  example: Record<Locale, string>
  consequence: Record<Locale, string>
  feedback: Record<Locale, string>
}

type CalibrationStage = {
  key: keyof Framing
  icon: string
  route: Record<Locale, string>
  title: Record<Locale, string>
  prompt: Record<Locale, string>
  options: CalibrationOption[]
}

const uiText = (en: string, zh: string): Record<Locale, string> => ({ en, 'zh-TW': zh })

const calibrationStages: CalibrationStage[] = [
  {
    key: 'use', icon: '✦', route: uiText('Behavior', '找出行為'), title: uiText('What exactly did the student do?', '學生究竟做了什麼？'),
    prompt: uiText('Choose the behavior your rule will actually judge. A narrower target is easier to explain and defend.', '先選出這條規則真正要判斷的行為。範圍越清楚，後面的論證越站得住腳。'),
    options: [
      { value: 'full-answer', icon: '▤', label: uiText('Submit a fully AI-generated answer', '提交整份 AI 生成答案'), example: uiText('The student turns in an answer produced end-to-end by AI.', '學生直接交出由 AI 從頭到尾完成的答案。'), consequence: uiText('Precise target · fewer false alarms', '目標精準・較少誤傷'), feedback: uiText('Good lock. You separated full substitution from ordinary learning support.', '鎖定成功。你把「整份代做」和一般學習輔助分開了。') },
      { value: 'all-use', icon: '✺', label: uiText('Treat any AI use as in scope', '把任何 AI 使用都納入'), example: uiText('Brainstorming, grammar checks, research, and full answers all count.', '腦力激盪、改文法、查資料與整份代做全部算在內。'), consequence: uiText('Wide target · boundaries become essential', '範圍很廣・邊界變得必要'), feedback: uiText('Wide route locked. Your mission will need a strong boundary so helpful support is not misclassified.', '廣泛路線已鎖定。接下來必須建立清楚邊界，避免把有益輔助也判成違規。') },
    ],
  },
  {
    key: 'context', icon: '⌖', route: uiText('Context', '鎖定場景'), title: uiText('Where should this rule apply?', '這條規則要守住哪個場景？'),
    prompt: uiText('The same AI behavior can mean different things in an exam, a draft, or a practice discussion.', '同一種 AI 行為，發生在考試、草稿或練習討論時，意義可能完全不同。'),
    options: [
      { value: 'formal-assessment', icon: '◆', label: uiText('Formal assessments only', '只限正式評量'), example: uiText('Exams, graded assignments, and work used to certify ability.', '考試、計分作業，以及用來證明能力的成果。'), consequence: uiText('Clear arena · validity matters most', '場景清楚・評量效度優先'), feedback: uiText('The arena is clear. Your cards can now test whether the work really reflects the learner’s ability.', '場景已鎖定。你的卡牌現在可以檢驗成果是否真正反映學生能力。') },
      { value: 'all-learning', icon: '∞', label: uiText('All learning activities', '所有學習活動'), example: uiText('Practice, discussion, drafting, feedback, and assessment.', '練習、討論、草稿、回饋與正式評量全部包含。'), consequence: uiText('Large arena · exceptions matter more', '場景很大・例外更加重要'), feedback: uiText('Large arena locked. The blueprint will demand explicit exceptions for guided and accessible support.', '大型場景已鎖定。藍圖會要求你明確保護教師引導與無障礙輔助。') },
    ],
  },
  {
    key: 'criterion', icon: '★', route: uiText('Win condition', '選擇勝利條件'), title: uiText('What must a good rule protect first?', '一條好規則最優先要保護什麼？'),
    prompt: uiText('This becomes your win condition. Later evidence and reasoning must connect back to it.', '這會成為你的勝利條件。之後的證據與推論，都必須連回這個目標。'),
    options: [
      { value: 'learning', icon: '↗', label: uiText('Show real learning', '看見真實學習'), example: uiText('The result should reveal what the student can actually do.', '成果應該反映學生真正具備的能力。'), consequence: uiText('Win by protecting learning outcomes', '以守住學習成效取勝'), feedback: uiText('Learning is now the win condition. Weak links that do not explain learning will crack.', '「學習成效」已成為勝利條件。無法說明學習的薄弱連線將會裂開。') },
      { value: 'fairness', icon: '⚖', label: uiText('Keep conditions fair', '維持公平條件'), example: uiText('Students should face comparable expectations and access to support.', '學生面對的要求與可取得的支援應該可比較。'), consequence: uiText('Win by explaining equal treatment', '以說清楚公平待遇取勝'), feedback: uiText('Fairness is locked. Your argument must now explain who gains access, who bears the burden, and why.', '「公平性」已鎖定。你的論證必須說清楚誰能取得支援、誰承擔成本，以及為什麼。') },
      { value: 'enforceability', icon: '✓', label: uiText('Make the rule enforceable', '讓規則能夠執行'), example: uiText('Teachers can identify, explain, and apply the rule consistently.', '老師能辨認、說明，並一致地執行這條規則。'), consequence: uiText('Win with a rule people can use', '以真正能使用的規則取勝'), feedback: uiText('Enforceability is locked. Vague claims and impossible detection burdens will be stress-tested.', '「可執行性」已鎖定。模糊主張與不可能達成的偵測要求會受到壓力測試。') },
    ],
  },
  {
    key: 'side', icon: '⚑', route: uiText('Your side', '決定立場'), title: uiText('What are you building?', '你要建造哪一種規則？'),
    prompt: uiText('There is no hidden correct answer. Pick the position you want to defend, then the game will test whether it holds together.', '這裡沒有藏起來的標準答案。選擇你想防守的立場，遊戲會檢驗它是否真的連得起來。'),
    options: [
      { value: 'support', icon: '▰', label: uiText('Build a clear guardrail', '建立一條清楚護欄'), example: uiText('Support a restriction inside the behavior and context you selected.', '支持在你選定的行為與場景中設下限制。'), consequence: uiText('Defend a focused restriction', '防守一條聚焦限制'), feedback: uiText('Guardrail route ready. The blueprint will ask whether your restriction is justified, connected, and fair to exceptions.', '護欄路線已就緒。藍圖會檢驗這項限制是否合理、連得起來，也有照顧正當例外。') },
      { value: 'oppose', icon: '↔', label: uiText('Reject a blanket ban', '拒絕全面禁止'), example: uiText('Oppose treating every AI-supported learning action as misconduct.', '反對把所有 AI 輔助學習行為都視為違規。'), consequence: uiText('Defend useful support with boundaries', '用清楚邊界保護有益輔助'), feedback: uiText('Fair-use route ready. The blueprint will test whether you can separate legitimate support from harmful substitution.', '公平使用路線已就緒。藍圖會檢驗你能否把正當輔助與有害取代清楚分開。') },
    ],
  },
]

function calibrationSummary(locale: Locale, framing: Framing, completed: number, proposition: string) {
  const selected = (key: keyof Framing) => calibrationStages.find((stage) => stage.key === key)?.options.find((option) => option.value === framing[key])?.label[locale] ?? ''
  if (completed === 0) return locale === 'en' ? 'Mission unresolved. First, identify the behavior you actually want to judge.' : '任務尚未成形。先找出你真正要判斷的行為。'
  if (completed === 1) return locale === 'en' ? `Behavior locked: ${selected('use')}. Now locate the arena.` : `行為已鎖定：「${selected('use')}」。下一步找出它發生的場景。`
  if (completed === 2) return locale === 'en' ? `${selected('use')} will be judged within ${selected('context')}.` : `規則將在「${selected('context')}」中判斷「${selected('use')}」。`
  if (completed === 3) return locale === 'en' ? `${selected('criterion')} is the win condition. One final choice: which side will you defend?` : `「${selected('criterion')}」是勝利條件。最後選擇你要防守的立場。`
  return proposition
}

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
  const [calibrationStep, setCalibrationStep] = useState(0)
  const [calibrationLocks, setCalibrationLocks] = useState([false, false, false, false])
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
    setFraming(defaultFraming); setCalibrationStep(0); setCalibrationLocks([false, false, false, false]); setTurns([]); setActions([]); setSelectedCardId(null); setShowResolution(false); setRepairCardId(null); setRepairResult(null); setScreen('framing')
  }

  const lockCalibration = (value: CalibrationOption['value']) => {
    const stage = calibrationStages[calibrationStep]
    setFraming((current) => ({ ...current, [stage.key]: value } as Framing))
    setCalibrationLocks((current) => current.map((locked, index) => index === calibrationStep ? true : locked))
    playSound('place')
  }

  const advanceCalibration = () => {
    if (!calibrationLocks[calibrationStep]) return
    if (calibrationStep < calibrationStages.length - 1) {
      setCalibrationStep((current) => current + 1)
      playSound('success')
      return
    }
    setScreen('preview')
    playSound('success')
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

  if (screen === 'home') return <Shell {...shellProps}><main className="home-screen world-home"><Arena3D mode="home" className="home-webgl-arena" />
    <div className="world-home-shade" aria-hidden="true" />
    <section className="home-title-lockup">
      <span className="world-kicker"><i />{locale === 'en' ? 'WELCOME TO THE IDEA ARCHIPELAGO' : '歡迎來到想法群島'}</span>
      <h1><span>{c.heroTop}</span><strong>{c.heroBottom}</strong></h1>
      <p>{c.intro}</p>
      <div className="hero-actions"><PrimaryButton onClick={restart}>{c.start}</PrimaryButton><span>{c.disclosure}</span></div>
    </section>
    <section className="mission-ticket" aria-label={c.how}>
      <span className="ticket-tab">{locale === 'en' ? 'NEXT ADVENTURE' : '下一場冒險'}</span>
      <div className="ticket-number"><small>MISSION</small><strong>01</strong></div>
      <div className="ticket-copy"><small>{locale === 'en' ? 'ARGUMENT ACADEMY' : '論證學院'}</small><h2>{locale === 'en' ? 'Assessment Integrity' : '評量誠信'}</h2><p>{locale === 'en' ? 'Build a defensible rule before the question storm arrives.' : '在提問風暴抵達前，建造一條站得住腳的規則。'}</p></div>
      <div className="ticket-reward"><MissionStars /><span><b>5</b> MIN</span></div>
    </section>
    <div className="world-label label-claim"><i>01</i><span>{locale === 'en' ? 'Beacon Hall' : '主張燈塔'}</span></div>
    <div className="world-label label-evidence"><i>02</i><span>{locale === 'en' ? 'Evidence Observatory' : '證據觀測站'}</span></div>
    <div className="world-label label-locked"><i>03</i><span>{locale === 'en' ? 'Warrant Heights' : '推論高地'}</span><b>LOCKED</b></div>
    <div className="home-player-chip"><span><b>01</b>{locale === 'en' ? 'ARCHITECT' : '架構師'}</span><span><b>0</b>{locale === 'en' ? 'STARS' : '星星'}</span></div>
  </main></Shell>

  if (screen === 'framing') {
    const stage = calibrationStages[calibrationStep]
    const completedCount = calibrationLocks.filter(Boolean).length
    const currentValue = framing[stage.key]
    const selectedOption = calibrationLocks[calibrationStep] ? stage.options.find((option) => option.value === currentValue) : undefined
    const maxUnlocked = Math.min(completedCount, calibrationStages.length - 1)
    const missionLine = calibrationSummary(locale, framing, completedCount, blueprint.proposition[locale])

    return <Shell {...shellProps}><main className="framing-screen world-framing">
      <Arena3D mode="home" className="framing-world-canvas" />
      <div className="framing-world-shade" aria-hidden="true" />
      <header className="framing-mission-hud">
        <div className="framing-title"><span>{locale === 'en' ? 'MISSION 01 // QUESTION STORM' : '任務 01 // 提問風暴'}</span><h1>{c.frame}</h1><p>{c.frameBody}</p></div>
        <nav className="calibration-route" aria-label={locale === 'en' ? 'Calibration route' : '校準路線'}>{calibrationStages.map((item, index) => {
          const disabled = index > maxUnlocked && !calibrationLocks[index]
          return <button key={item.key} type="button" className={`${index === calibrationStep ? 'active' : ''} ${calibrationLocks[index] ? 'done' : ''}`} disabled={disabled} aria-current={index === calibrationStep ? 'step' : undefined} onClick={() => setCalibrationStep(index)}><i>{calibrationLocks[index] ? '✓' : item.icon}</i><span><small>0{index + 1}</small><b>{item.route[locale]}</b></span></button>
        })}</nav>
        <div className="clarity-meter"><small>{c.clarity}</small><strong>{completedCount}<span>/4</span></strong><div>{calibrationStages.map((item, index) => <i key={item.key} className={calibrationLocks[index] ? 'charged' : ''} />)}</div></div>
      </header>

      <section className="framing-game-layout">
        <aside className="storm-brief">
          <span className="storm-tab">{c.vague}</span>
          <div className="storm-visual" aria-hidden="true"><span className="storm-orbit" /><span className="nova-token">N</span><i>?</i><i>?</i><i>?</i></div>
          <small>{c.incomingTitle}</small><blockquote>“{c.incomingClaim}”</blockquote>
          <div className="storm-clues">{calibrationStages.map((item, index) => {
            const option = item.options.find((candidate) => candidate.value === framing[item.key])
            return <span key={item.key} className={calibrationLocks[index] ? 'solved' : ''}><i>{calibrationLocks[index] ? '✓' : item.icon}</i><b>{item.route[locale]}</b><small>{calibrationLocks[index] ? option?.label[locale] : (locale === 'en' ? 'Not locked' : '尚未鎖定')}</small></span>
          })}</div>
          <div className="nova-transmission"><span>NOVA</span><p>{selectedOption?.feedback[locale] ?? c.novaIntro}</p></div>
        </aside>

        <section className="calibration-console" aria-labelledby="calibration-title">
          <header><span>{locale === 'en' ? `CALIBRATION CHALLENGE ${calibrationStep + 1} / 4` : `校準挑戰 ${calibrationStep + 1} / 4`}</span><div className="calibration-stage-icon">{stage.icon}</div><h2 id="calibration-title">{stage.title[locale]}</h2><p>{stage.prompt[locale]}</p></header>
          <div className={`calibration-choices ${stage.options.length === 3 ? 'has-three' : ''}`}>{stage.options.map((option) => <button key={option.value} type="button" className={selectedOption?.value === option.value ? 'selected' : ''} aria-pressed={selectedOption?.value === option.value} onClick={() => lockCalibration(option.value)}><i className="choice-icon">{option.icon}</i><span><strong>{option.label[locale]}</strong><small>{option.example[locale]}</small></span><b className="choice-route-art" aria-hidden="true"><i>{option.icon}</i><span /><span /></b><em>{option.consequence[locale]}</em></button>)}</div>
          <div className={`calibration-feedback ${selectedOption ? 'locked' : ''}`} aria-live="polite"><i>{selectedOption ? '✓' : '?'}</i><span><small>{selectedOption ? (locale === 'en' ? 'PATH LOCKED' : '路線已鎖定') : (locale === 'en' ? 'NOVA TIP' : 'NOVA 提示')}</small><strong>{selectedOption?.feedback[locale] ?? c.chooseOne}</strong></span></div>
        </section>
      </section>

      <footer className="framing-command"><button className="back-command" type="button" onClick={() => setScreen('home')}>← <span>{c.backWorld}</span></button><div className="framing-live-mission"><small>{c.liveMission}</small><strong>{missionLine}</strong></div><PrimaryButton onClick={advanceCalibration} disabled={!calibrationLocks[calibrationStep]}>{calibrationStep === calibrationStages.length - 1 ? c.generate : c.nextCalibration}</PrimaryButton></footer>
    </main></Shell>
  }

  if (screen === 'preview') {
    const firstChallenge = getChallenge(blueprint.challengeIds[0])
    return <Shell {...shellProps}><main className="preview-screen world-preview">
      <Arena3D mode="preview" className="world-preview-canvas" target={firstChallenge.target} />
      <header className="preview-title-ribbon"><div><span>MISSION 01 // ARGUMENT ACADEMY</span><h1>{blueprint.name[locale]}</h1><p>{blueprint.description[locale]}</p></div><div className="preview-rank"><small>{locale === 'en' ? 'CLEAR RANK' : '通關評級'}</small><MissionStars /></div></header>
      <section className="preview-controls">
        <aside className="mission-brief-ticket"><span>{locale === 'en' ? 'YOUR BUILD BRIEF' : '你的建造任務'}</span><blockquote>{blueprint.proposition[locale]}</blockquote><div className="mission-rules"><span><b>3</b>{locale === 'en' ? 'ROUNDS' : '回合'}</span><span><b>3</b>FOCUS</span><span><b>2</b>{locale === 'en' ? 'BUILDS' : '建造'}</span></div></aside>
        <section className="monument-controls preview-monument-controls"><BlueprintMap blueprint={blueprint} board={{}} locale={locale} compact /></section>
        <aside className="preview-coach-callout"><span className="coach-callout-badge">NOVA</span><div><small>{c.firstThreat}</small><h2>{firstChallenge.title[locale]}</h2><p>“{firstChallenge.prompt[locale]}”</p></div><b>{firstChallenge.target.toUpperCase()}</b></aside>
      </section>
      <div className="preview-loadout"><small>{c.required}</small>{slotOrder.map((slot) => <span key={slot} className={blueprint.requiredSlots.includes(slot) ? 'required' : ''}><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><em>{blueprint.requiredSlots.includes(slot) ? 'CORE' : 'BONUS'}</em></span>)}</div>
      <footer className="preview-launch"><button className="back-command" onClick={() => setScreen('framing')}>← <span>{locale === 'en' ? 'REFRAME' : '重新定義'}</span></button><div><small>{locale === 'en' ? 'WORLD READY' : '世界已就緒'}</small><strong>{locale === 'en' ? 'Cards will build real monuments in the arena.' : '每張卡都會在競技場蓋出真正的立體建築。'}</strong></div><PrimaryButton onClick={() => setScreen('build')}>{locale === 'en' ? 'Begin clash' : '開始對決'}</PrimaryButton></footer>
    </main></Shell>
  }

  if (screen === 'build') {
    const lastTurn = turns.at(-1)
    const remaining = Math.max(0, 3 - selectionCost(board, actions))
    return <Shell {...shellProps}><main className="build-screen world-build">
      <Arena3D mode="build" className="world-build-canvas" activeSlots={Object.keys(liveBoard) as SlotType[]} target={challenge.target} eventKey={turns.length + actions.length} />
      <header className="build-header match-hud"><div className="match-title"><span>MISSION 01 // {blueprint.name[locale]}</span><h1>{locale === 'en' ? 'Idea Playground' : '想法遊樂場'}</h1></div><div className="match-scoreboard"><span><small>{locale === 'en' ? 'YOUR LINKS' : '你的連線'}</small><strong>{liveReview.validConnections}</strong></span><i>VS</i><span><small>COACH NOVA</small><strong>{Math.max(0, 3 - liveReview.validConnections)}</strong></span></div><div className="round-readout"><small>{c.round}</small><strong>{Math.min(turns.length + 1, 3)}</strong><span>/ 3</span></div><div className="focus-readout"><small>{c.focus}</small><strong>{remaining}</strong><span className="focus-pips">{[1, 2, 3].map((pip) => <i key={pip} className={pip <= remaining ? 'active' : ''} />)}</span></div></header>
      <section className="scene-controls">
        <aside className="coach-question"><div className="question-speaker"><span>COACH</span><strong>NOVA</strong></div><div><small>{c.challenge} // 0{currentTurn + 1}</small><h2>{challenge.title[locale]}</h2><blockquote>“{challenge.prompt[locale]}”</blockquote><button className="hint-toggle" type="button"><i>?</i><span>{challenge.hint[locale]}</span></button></div><span className="target-readout"><i /> {challenge.target.toUpperCase()}</span></aside>
        <section className="monument-controls"><BlueprintMap blueprint={blueprint} board={board} locale={locale} actions={actions} selectedCard={selectedCard} onSlot={placeSelected} onDrop={placeSelected} challengeTarget={challenge.target} /></section>
        <aside className="turn-dock"><small>{locale === 'en' ? 'BUILD QUEUE' : '建造佇列'}</small><div className="queue-slots">{[0, 1].map((index) => { const action = actions[index]; return <button key={index} className={action ? 'filled' : ''} disabled={!action} aria-label={action ? `${getCard(action.cardId).name[locale]}. ${locale === 'en' ? 'Remove from queue' : '從佇列移除'}` : `${c.staged} ${index + 1}`} onClick={() => action && setActions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{action ? <><i>{glyph[getCard(action.cardId).type]}</i><strong>{getCard(action.cardId).name[locale]}</strong><span>{action.slot}</span></> : <><i>+</i><strong>0{index + 1}</strong></>}</button> })}</div><button className="deploy-button" disabled={!isSelectionLegal(blueprint, board, actions)} onClick={commitTurn}><span>{c.deploy}</span><b>{selectionCost(board, actions)} {c.focus}</b></button></aside>
      </section>
      <section className="hand-area player-deck"><header><div><span className="deck-count"><b>{hand.length}</b><small>{locale === 'en' ? 'CARDS' : '張牌'}</small></span><div><small>{locale === 'en' ? 'CHOOSE A BUILD COMMAND' : '選擇建造指令'}</small><h2>{c.hand}</h2></div></div><span>{selectedCard ? (locale === 'en' ? `Now choose the glowing ${selectedCard.allowedSlots[0]} foundation.` : `接著選擇發光的「${slotText[selectedCard.allowedSlots[0]][locale]}」地基。`) : (locale === 'en' ? 'Pick a card, then deploy its 3D monument into the world.' : '先選一張卡，再把它的 3D 建築部署到世界中。')}</span></header><div className="hand-grid">{hand.map((card) => { const staged = actions.some((action) => action.cardId === card.id); const disabled = !staged && (actions.length >= 2 || selectionCost(board, [...actions, { cardId: card.id, slot: card.type === 'rebuttal' ? 'tactic' : card.allowedSlots[0] }]) > 3); return <CardFace key={card.id} card={card} locale={locale} selected={selectedCardId === card.id} staged={staged} disabled={disabled} onSelect={() => toggleCard(card)} onDetails={() => setDetailsCard(card)} draggable={card.type !== 'rebuttal'} onDragStart={() => { setSelectedCardId(card.id); playSound('select') }} /> })}</div></section>
      {showResolution && lastTurn && <div className="resolution-overlay"><section className={lastTurn.answered ? 'success' : 'crack'} role="dialog" aria-modal="true" aria-live="polite"><div className="clash-resolution-visual"><span className="player-sigil"><i>◆</i><b>YOU</b></span><span className="clash-burst"><i /><i /><b>{lastTurn.answered ? 'HIT' : 'BLOCK'}</b></span><ExaminerAvatar alert={!lastTurn.answered} /></div><span className="resolution-icon">{lastTurn.answered ? '✓' : '!'}</span><small>ROUND 0{lastTurn.turn + 1} REVIEW</small><h2>{lastTurn.answered ? c.resolved : c.cracked}</h2><p>{lastTurn.feedback[locale]}</p><div className="resolution-stats"><span><b>{reviewBlueprint(blueprint, turns).filledRequired}</b>{c.modules}</span><span><b>{reviewBlueprint(blueprint, turns).validConnections}</b>{c.links}</span><span><b>{reviewBlueprint(blueprint, turns).cracks.length}</b>{c.cracks}</span></div><PrimaryButton onClick={() => { setShowResolution(false); if (turns.length === 3) setScreen('xray') }}>{turns.length === 3 ? c.inspect : c.nextRound}</PrimaryButton></section></div>}
      {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
    </main></Shell>
  }

  if (screen === 'xray') {
    const strongest = finalReview.strongestConnection
    const repairSlot = finalReview.repairSlot
    const earnedStars = finalReview.complete ? (finalReview.cracks.length === 0 && finalReview.mastery >= 90 ? 3 : 2) : 1
    return <Shell {...shellProps}><main className="xray-screen arena-result"><ArenaBackdrop /><header className={`result-hero ${finalReview.complete ? 'complete' : 'repair'}`}><div><span>MISSION 01 // BATTLE REPORT</span><small>{finalReview.complete ? 'MISSION CLEAR' : 'SYSTEM BREACH'}</small><h1>{c.xray}</h1><h2>{finalReview.complete ? c.complete : c.needsRepair}</h2></div><div className="result-rank"><MissionStars filled={earnedStars} /><ScoreRing review={finalReview} locale={locale} /></div></header>
      <div className="result-arena-layout"><section className="result-board holo-table"><Arena3D mode="result" className="result-webgl-arena" activeSlots={Object.keys(board) as SlotType[]} result={finalReview.complete ? 'success' : 'crack'} /><span className="table-beam" /><span className="table-rim" /><div className="result-model-legend" aria-label={locale === 'en' ? 'Completed 3D argument monuments' : '已完成的立體論證建築'}>{slotOrder.map((slot) => {
        const cardId = board[slot]
        if (!cardId) return null
        const card = getCard(cardId)
        return <span key={slot} className={`result-model-chip model-${slot}`}><i>{glyph[slot]}</i><small>{slotText[slot][locale]}</small><b>{card.name[locale]}</b></span>
      })}</div></section><aside className="battle-debrief"><header><span className="reward-emblem"><i>◆</i><b>{earnedStars}</b></span><div><small>{locale === 'en' ? 'BATTLE PERFORMANCE' : '對決表現'}</small><h3>{finalReview.complete ? (locale === 'en' ? 'Architect rank secured' : '取得架構師評級') : (locale === 'en' ? 'Repair token awarded' : '獲得修復權限')}</h3></div></header><div className="result-metrics"><span><b>{finalReview.filledRequired}/{finalReview.requiredCount}</b>{c.modules}</span><span><b>{finalReview.validConnections}/3</b>{c.links}</span><span><b>{finalReview.cracks.length}</b>{c.cracks}</span></div><p>{locale === 'en' ? 'Mastery measures structural performance, not whether your real-world position is true.' : '掌握度衡量論證結構表現，不代表現實立場必然正確。'}</p></aside>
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
