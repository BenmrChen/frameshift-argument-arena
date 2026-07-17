import { useMemo, useState } from 'react'
import { cards, createScenario, defaultFraming, laneText, turnHands, typeText } from './game/data'
import { calculateBattle, findRetryTurn, getCard, isSelectionLegal, replaceTurn, resolveTurn, selectionCost } from './game/engine'
import type { BattleResult, Card, Framing, Lane, Locale, TurnResult } from './game/types'

type Screen = 'home' | 'framing' | 'preview' | 'battle' | 'xray' | 'retry'

const copy = {
  en: {
    start: 'Enter the arena', eyebrow: 'A five-minute argument duel',
    hero: 'Rewrite the debate. Outsmart the AI.',
    intro: 'Build a defensible argument, read your opponent, and repair the exact link that breaks.',
    disclosure: 'AI-ready demo · deterministic rules · no account required',
    vague: 'Vague claim', workshop: 'Framing workshop', workshopBody: 'A strong argument starts by deciding what the debate is actually about.',
    use: 'What AI use is regulated?', context: 'In which context?', criterion: 'What decides success?', side: 'Choose your side',
    allUse: 'Any AI use', fullAnswer: 'Fully generated answers', allLearning: 'All learning activities', formal: 'Formal assessments',
    learning: 'Learning', fairness: 'Fairness', enforceability: 'Enforceability', support: 'Support restriction', oppose: 'Oppose blanket restriction',
    continue: 'Analyze battlefield', preview: 'Battle preview', begin: 'Challenge The Examiner',
    route: 'Framing route', proposition: 'Your proposition', startingPressure: 'Starting pressure', boosted: 'Framing-sensitive cards',
    battle: 'Argument arena', turn: 'Turn', focus: 'Focus', intent: 'Opponent intent', selected: 'Argument sequence',
    commit: 'Commit argument', empty: 'Select up to two cards in order.', next: 'Next turn', xray: 'Open Argument X-ray',
    howToPlay: 'No typing. Read the question, pick 1–2 cards that answer it, then commit.',
    stepRead: '1  Read the question', stepPick: '2  Pick 1–2 cards', stepSend: '3  Commit',
    cardMeans: 'Your argument', cardDoes: 'Why pick it', answersNow: 'Good for this turn', framingBonus: 'Matches your framing +1',
    player: 'You', opponent: 'Examiner', controlled: 'Controlled', tied: 'Contested',
    victory: 'Argument defended', defeat: 'Argument breached', draw: 'Unresolved',
    strength: 'Strongest signal', weakness: 'Broken link', retry: 'Retry key turn', replay: 'Play again',
    compare: 'Retry comparison', original: 'Original', revised: 'Revised', resolveRetry: 'Test revision',
    improvement: 'What changed', finish: 'Return to X-ray', language: '繁中', rotate: 'Rotate your phone for the full arena.',
  },
  'zh-TW': {
    start: '進入競技場', eyebrow: '五分鐘論證對決',
    hero: '改寫辯題，破解 AI。', intro: '建立可防守的論證、讀懂對手，並修補真正斷裂的推理環節。',
    disclosure: 'AI-ready demo・固定規則・不需帳號', vague: '模糊主張', workshop: '辯題工作坊', workshopBody: '好的論證，要先決定雙方究竟在爭論什麼。',
    use: '規範哪種 AI 使用？', context: '發生在哪個情境？', criterion: '用什麼判斷成功？', side: '選擇立場',
    allUse: '任何 AI 使用', fullAnswer: '完全生成的答案', allLearning: '所有學習活動', formal: '正式評量',
    learning: '學習成效', fairness: '公平性', enforceability: '可執行性', support: '支持限制', oppose: '反對全面限制',
    continue: '分析戰場', preview: '戰局預覽', begin: '挑戰 The Examiner', route: 'Framing 路線', proposition: '你的命題',
    startingPressure: '初始壓力', boosted: '受 framing 強化的卡牌', battle: '論證競技場', turn: '回合', focus: 'Focus', intent: '對手意圖',
    selected: '論證順序', commit: '送出論證', empty: '依序選擇最多兩張牌。', next: '下一回合', xray: '開啟 Argument X-ray',
    howToPlay: '不用打字。先看對手的問題，選 1–2 張能回答它的牌，再按「送出論證」。',
    stepRead: '1  看對手問題', stepPick: '2  選 1–2 張牌', stepSend: '3  送出論證',
    cardMeans: '你要說的話', cardDoes: '選它的用途', answersNow: '適合本回合', framingBonus: '符合你的辯題 +1',
    player: '你', opponent: '考官', controlled: '控制', tied: '爭奪中', victory: '成功防守論證', defeat: '論證遭到突破', draw: '尚未分出高下',
    strength: '最強訊號', weakness: '斷裂環節', retry: '重試關鍵回合', replay: '再玩一次', compare: '重試比較',
    original: '原本', revised: '修改後', resolveRetry: '測試修改', improvement: '改變結果', finish: '返回 X-ray',
    language: 'EN', rotate: '請將手機轉為橫向，體驗完整戰場。',
  },
}

const laneOrder: Lane[] = ['effect', 'cost', 'fairness']
const laneGlyph: Record<Lane, string> = { effect: '◉', cost: '◇', fairness: '⚖' }
const typeGlyph = { claim: '⚑', reason: '⬡', evidence: '⌕', warrant: '⌁', rebuttal: '↯', clarify: '⌗' }

function LanguageButton({ locale, onChange }: { locale: Locale; onChange: () => void }) {
  return <button className="language-button" onClick={onChange} aria-label="Change language">{copy[locale].language}</button>
}

function Shell({ locale, onLocale, children, compact = false }: { locale: Locale; onLocale: () => void; children: React.ReactNode; compact?: boolean }) {
  return <div className={`app-shell ${compact ? 'compact' : ''}`}>
    <div className="scanlines" />
    <header className="topbar">
      <div className="brand"><span>F</span><div>FrameShift<small>Argument Arena</small></div></div>
      <LanguageButton locale={locale} onChange={onLocale} />
    </header>
    <div className="rotate-notice"><b>↻</b>{copy[locale].rotate}</div>
    {children}
  </div>
}

function OptionGroup<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return <fieldset className="option-group">
    <legend>{label}</legend>
    <div className="segmented">
      {options.map((option) => <button key={option.value} className={value === option.value ? 'active' : ''} onClick={() => onChange(option.value)}>{option.label}</button>)}
    </div>
  </fieldset>
}

function LaneMeter({ lane, player, opponent, locale, active = false }: { lane: Lane; player: number; opponent: number; locale: Locale; active?: boolean }) {
  const total = Math.max(player + opponent, 1)
  const playerWidth = `${Math.max(8, (player / total) * 100)}%`
  return <div className={`lane-meter lane-${lane} ${active ? 'under-attack' : ''}`}>
    <div className="lane-title"><span>{laneGlyph[lane]} {laneText[lane][locale]}</span>{active && <em>INTENT</em>}</div>
    <div className="meter-track"><div className="meter-player" style={{ width: playerWidth }} /></div>
    <div className="lane-score"><span>{copy[locale].player} {player}</span><span>{opponent} {copy[locale].opponent}</span></div>
  </div>
}

function GameCard({ card, locale, selectedIndex, disabled, boosted, recommended = false, onClick }: { card: Card; locale: Locale; selectedIndex: number; disabled: boolean; boosted: boolean; recommended?: boolean; onClick: () => void }) {
  const c = copy[locale]
  return <button className={`game-card type-${card.type} ${selectedIndex >= 0 ? 'selected' : ''} ${boosted ? 'boosted' : ''}`} disabled={disabled} onClick={onClick}>
    {selectedIndex >= 0 && <span className="order-badge">{selectedIndex + 1}</span>}
    <div className="card-top"><span className="cost">{card.cost}</span><span>{typeText[card.type][locale]}</span><span className="glyph">{typeGlyph[card.type]}</span></div>
    <div className="card-art">{typeGlyph[card.type]}</div>
    {recommended && <span className="recommended-chip">✓ {c.answersNow}</span>}
    <small className="card-section-label">{c.cardMeans}</small>
    <h3>{card.name[locale]}</h3>
    <p>{card.statement[locale]}</p>
    <small className="card-section-label effect-label">{c.cardDoes}</small>
    <div className="card-effect">{card.effect[locale]}</div>
    {boosted && <span className="boost-chip">{c.framingBonus}</span>}
  </button>
}

function scoreFromTurns(scenario: ReturnType<typeof createScenario>, turns: TurnResult[]) {
  return calculateBattle(scenario, turns)
}

function ResultBadge({ result, locale }: { result: BattleResult; locale: Locale }) {
  const label = result.winner === 'player' ? copy[locale].victory : result.winner === 'opponent' ? copy[locale].defeat : copy[locale].draw
  return <div className={`result-badge ${result.winner}`}><small>{result.controlledByPlayer.length}–{result.controlledByOpponent.length} LANES</small><strong>{label}</strong></div>
}

export default function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const [screen, setScreen] = useState<Screen>('home')
  const [framing, setFraming] = useState<Framing>(defaultFraming)
  const [turns, setTurns] = useState<TurnResult[]>([])
  const [selection, setSelection] = useState<string[]>([])
  const [retrySelection, setRetrySelection] = useState<string[]>([])
  const [retryOutcome, setRetryOutcome] = useState<{ turns: TurnResult[]; result: BattleResult } | null>(null)
  const scenario = useMemo(() => createScenario(framing), [framing])
  const c = copy[locale]
  const toggleLocale = () => setLocale((current) => current === 'en' ? 'zh-TW' : 'en')

  const resetGame = () => {
    setFraming(defaultFraming)
    setTurns([])
    setSelection([])
    setRetrySelection([])
    setRetryOutcome(null)
    setScreen('framing')
  }

  const chooseCard = (id: string, retry = false) => {
    const current = retry ? retrySelection : selection
    const setter = retry ? setRetrySelection : setSelection
    if (current.includes(id)) return setter(current.filter((cardId) => cardId !== id))
    if (current.length >= 2 || selectionCost([...current, id]) > 3) return
    setter([...current, id])
  }

  const commitTurn = () => {
    if (!isSelectionLegal(selection) || turns.length >= 3) return
    setTurns([...turns, resolveTurn(scenario, turns.length, selection)])
    setSelection([])
  }

  const currentResult = scoreFromTurns(scenario, turns)
  const currentTurn = Math.min(turns.length, 2)
  const currentHand = turnHands[currentTurn].map(getCard)
  const currentIntent = scenario.intents[currentTurn]
  const turnQuestion = locale === 'en'
    ? ({ effect: 'Will this rule actually help students learn? Pick a card that explains why it works.', cost: 'How could a school judge and enforce this rule? Pick a card about detection, scope, or enforcement.', fairness: 'Could this rule harm students who need support? Pick a card about access, exceptions, or equal treatment.' } as const)[currentIntent]
    : ({ effect: '對手在問：這個規則真的能讓學生學得更好嗎？選能說明「為什麼有效」的牌。', cost: '對手在問：學校要怎麼判斷和執行？選談偵測、範圍或執行方式的牌。', fairness: '對手在問：這個規則會不會傷害需要輔助的學生？選談差別待遇或正當輔助的牌。' } as const)[currentIntent]
  const retryTurn = turns.length === 3 ? findRetryTurn(turns) : 0

  if (screen === 'home') return <Shell locale={locale} onLocale={toggleLocale}>
    <main className="home-screen">
      <section className="hero-copy">
        <span className="eyebrow">● {c.eyebrow}</span>
        <h1>{c.hero}</h1>
        <p>{c.intro}</p>
        <button className="primary-action" onClick={resetGame}>{c.start}<span>→</span></button>
        <small className="disclosure">{c.disclosure}</small>
      </section>
      <section className="hero-visual" aria-label="Argument chain visualization">
        <div className="examiner-orbit"><div className="examiner-avatar">E</div><span>THE EXAMINER</span></div>
        <div className="chain-preview">
          {['CLAIM', 'REASON', 'EVIDENCE', 'WARRANT'].map((item, index) => <div key={item}><span>0{index + 1}</span>{item}</div>)}
        </div>
      </section>
    </main>
  </Shell>

  if (screen === 'framing') return <Shell locale={locale} onLocale={toggleLocale} compact>
    <main className="workshop-screen">
      <div className="screen-heading"><span>01 / FRAME</span><h1>{c.workshop}</h1><p>{c.workshopBody}</p></div>
      <div className="workshop-grid">
        <section className="vague-claim"><small>{c.vague}</small><blockquote>“Students who use AI are cheating.”</blockquote><div className="ambiguity-scan"><span>AI USE?</span><span>CHEATING?</span><span>WHICH CONTEXT?</span></div></section>
        <section className="framing-controls">
          <OptionGroup label={c.use} value={framing.use} onChange={(use) => setFraming({ ...framing, use })} options={[{ value: 'all-use', label: c.allUse }, { value: 'full-answer', label: c.fullAnswer }]} />
          <OptionGroup label={c.context} value={framing.context} onChange={(context) => setFraming({ ...framing, context })} options={[{ value: 'all-learning', label: c.allLearning }, { value: 'formal-assessment', label: c.formal }]} />
          <OptionGroup label={c.criterion} value={framing.criterion} onChange={(criterion) => setFraming({ ...framing, criterion })} options={[{ value: 'learning', label: c.learning }, { value: 'fairness', label: c.fairness }, { value: 'enforceability', label: c.enforceability }]} />
          <OptionGroup label={c.side} value={framing.side} onChange={(side) => setFraming({ ...framing, side })} options={[{ value: 'oppose', label: c.oppose }, { value: 'support', label: c.support }]} />
        </section>
      </div>
      <div className="bottom-action"><div><small>{c.proposition}</small><strong>{scenario.proposition[locale]}</strong></div><button className="primary-action" onClick={() => setScreen('preview')}>{c.continue}<span>→</span></button></div>
    </main>
  </Shell>

  if (screen === 'preview') return <Shell locale={locale} onLocale={toggleLocale} compact>
    <main className="preview-screen">
      <div className="screen-heading"><span>02 / PREVIEW</span><h1>{c.preview}</h1></div>
      <div className="preview-grid">
        <section className="scenario-panel"><small>{c.route}</small><h2>{scenario.routeName[locale]}</h2><p>{scenario.routeDescription[locale]}</p><div className="proposition-box"><small>{c.proposition}</small>{scenario.proposition[locale]}</div></section>
        <section className="pressure-panel"><small>{c.startingPressure}</small>{laneOrder.map((lane) => <LaneMeter key={lane} lane={lane} locale={locale} player={scenario.initialPlayer[lane]} opponent={scenario.initialOpponent[lane]} active={scenario.intents[0] === lane} />)}</section>
        <section className="examiner-panel"><div className="examiner-avatar large">E</div><div><small>AI OPPONENT</small><h2>The Examiner</h2><p>{locale === 'en' ? 'Cold. Precise. Every weak link will be tested.' : '冷酷、精準。每個薄弱環節都會被檢驗。'}</p><span className="intent-chip">NEXT INTENT · {laneText[scenario.intents[0]][locale]}</span></div></section>
      </div>
      <div className="bottom-action"><div><small>{c.boosted}</small><strong>{scenario.boostedCards.slice(0, 3).map((id) => getCard(id).name[locale]).join(' · ')}</strong></div><button className="primary-action" onClick={() => setScreen('battle')}>{c.begin}<span>→</span></button></div>
    </main>
  </Shell>

  if (screen === 'battle') {
    const complete = turns.length === 3
    const lastTurn = turns.at(-1)
    return <Shell locale={locale} onLocale={toggleLocale} compact>
      <main className="battle-screen">
        <div className="battle-header"><div><span>03 / BATTLE</span><h1>{c.battle}</h1></div><div className="turn-counter">{c.turn} <strong>{complete ? 3 : turns.length + 1}</strong> / 3</div><div className="focus-counter">{c.focus}<strong>{complete ? 0 : 3 - selectionCost(selection)}</strong></div></div>
        <div className="battle-grid">
          <section className="lanes-panel">{laneOrder.map((lane) => <LaneMeter key={lane} lane={lane} locale={locale} player={currentResult.playerScores[lane]} opponent={currentResult.opponentScores[lane]} active={!complete && scenario.intents[currentTurn] === lane} />)}</section>
          <section className="arena-center">
            <div className="examiner-line"><div className="examiner-avatar">E</div><div><small>{complete ? 'FINAL ANALYSIS' : c.intent}</small><strong>{lastTurn ? lastTurn.rebuttal[locale] : `${laneText[scenario.intents[currentTurn]][locale]} — ${locale === 'en' ? 'I see the gap.' : '我看見缺口了。'}`}</strong></div></div>
            {!complete && <div className="turn-instruction"><strong>{turnQuestion}</strong><p>{c.howToPlay}</p><div><span>{c.stepRead}</span><span>{c.stepPick}</span><span>{c.stepSend}</span></div></div>}
            <div className="argument-chain">{['claim', 'reason', 'evidence', 'warrant'].map((type) => <span key={type} className={turns.some((turn) => turn.chainTypes.includes(type as never)) ? 'filled' : ''}>{typeGlyph[type as keyof typeof typeGlyph]}<small>{typeText[type as keyof typeof typeText][locale]}</small></span>)}</div>
            {!complete && <><div className="selection-zone"><small>{c.selected}</small>{selection.length ? selection.map((id, index) => <span key={id}>{index + 1}. {getCard(id).name[locale]}</span>) : <em>{c.empty}</em>}</div><button className="commit-button" disabled={!isSelectionLegal(selection)} onClick={commitTurn}>{c.commit}</button></>}
            {complete && <button className="primary-action centered" onClick={() => setScreen('xray')}>{c.xray}<span>→</span></button>}
          </section>
        </div>
        {!complete && <section className="hand" aria-label="Card hand">{currentHand.map((card) => { const index = selection.indexOf(card.id); const disabled = index < 0 && (selection.length >= 2 || selectionCost([...selection, card.id]) > 3); return <GameCard key={card.id} card={card} locale={locale} selectedIndex={index} disabled={disabled} boosted={scenario.boostedCards.includes(card.id)} recommended={card.lanes[currentIntent] > 0} onClick={() => chooseCard(card.id)} /> })}</section>}
      </main>
    </Shell>
  }

  const finalResult = calculateBattle(scenario, turns)
  const chain = new Set(turns.flatMap((turn) => turn.chainTypes))
  const missing = (['claim', 'reason', 'evidence', 'warrant'] as const).find((type) => !chain.has(type))
  const strongestLane = [...laneOrder].sort((a, b) => finalResult.playerScores[b] - finalResult.opponentScores[b] - (finalResult.playerScores[a] - finalResult.opponentScores[a]))[0]

  if (screen === 'xray') return <Shell locale={locale} onLocale={toggleLocale} compact>
    <main className="xray-screen">
      <div className="screen-heading"><span>04 / X-RAY</span><h1>Argument X-ray</h1></div>
      <div className="xray-grid">
        <ResultBadge result={finalResult} locale={locale} />
        <section className="xray-chain">{(['claim', 'reason', 'evidence', 'warrant'] as const).map((type) => <div key={type} className={chain.has(type) ? 'complete' : 'missing'}><span>{typeGlyph[type]}</span><strong>{typeText[type][locale]}</strong><small>{chain.has(type) ? 'CONNECTED' : 'MISSING'}</small></div>)}</section>
        <section className="coach-card good"><small>{c.strength}</small><h2>{laneText[strongestLane][locale]}</h2><p>{locale === 'en' ? `Your strongest margin appeared on ${laneText[strongestLane].en}. The framing and cards reinforced each other.` : `你在${laneText[strongestLane]['zh-TW']}戰線取得最大優勢，framing 與卡牌互相強化。`}</p></section>
        <section className="coach-card weak"><small>{c.weakness}</small><h2>{missing ? typeText[missing][locale] : locale === 'en' ? 'Qualification' : '限定範圍'}</h2><p>{missing ? (locale === 'en' ? `Your chain never established a clear ${typeText[missing].en}. The Examiner can attack that gap.` : `你的論證鏈缺少「${typeText[missing]['zh-TW']}」，The Examiner 可以持續攻擊這個缺口。`) : (locale === 'en' ? 'The chain is complete; now narrow the claim so it survives edge cases.' : '論證鏈已完成；下一步是縮小主張，讓它能承受例外情境。')}</p></section>
      </div>
      <div className="bottom-action"><button className="secondary-action" onClick={resetGame}>{c.replay}</button><button className="primary-action" onClick={() => { setRetrySelection([]); setRetryOutcome(null); setScreen('retry') }}>{c.retry}<span>↻</span></button></div>
    </main>
  </Shell>

  const originalTurn = turns[retryTurn]
  const retryHand = turnHands[retryTurn].map(getCard)
  const revisedResult = retryOutcome?.result
  return <Shell locale={locale} onLocale={toggleLocale} compact>
    <main className="retry-screen">
      <div className="screen-heading"><span>05 / RETRY</span><h1>{c.compare}</h1><p>{locale === 'en' ? `Replay Turn ${retryTurn + 1}. Change the sequence—not the framing.` : `重打第 ${retryTurn + 1} 回合。改變出牌，不改 framing。`}</p></div>
      <div className="comparison-grid">
        <section><small>{c.original}</small><div className="mini-sequence">{originalTurn.cardIds.map((id, index) => <span key={id}>{index + 1}. {getCard(id).name[locale]}</span>)}</div><strong>{originalTurn.combo ?? 'NO COMBO'}</strong></section>
        <div className="comparison-arrow">→</div>
        <section><small>{c.revised}</small><div className="mini-sequence">{retrySelection.length ? retrySelection.map((id, index) => <span key={id}>{index + 1}. {getCard(id).name[locale]}</span>) : <em>{c.empty}</em>}</div><strong>{retryOutcome?.turns[retryTurn].combo ?? (retryOutcome ? 'NO COMBO' : '—')}</strong></section>
      </div>
      {!retryOutcome && <section className="hand retry-hand">{retryHand.map((card) => { const index = retrySelection.indexOf(card.id); const disabled = index < 0 && (retrySelection.length >= 2 || selectionCost([...retrySelection, card.id]) > 3); return <GameCard key={card.id} card={card} locale={locale} selectedIndex={index} disabled={disabled} boosted={scenario.boostedCards.includes(card.id)} onClick={() => chooseCard(card.id, true)} /> })}</section>}
      {revisedResult && <div className="improvement-panel"><small>{c.improvement}</small><div><ResultBadge result={finalResult} locale={locale} /><span>→</span><ResultBadge result={revisedResult} locale={locale} /></div><p>{locale === 'en' ? `Persuasion ${finalResult.persuasion} → ${revisedResult.persuasion}. The revision ${revisedResult.persuasion > finalResult.persuasion ? 'strengthened' : 'changed'} the structure without changing the position.` : `說服力 ${finalResult.persuasion} → ${revisedResult.persuasion}。修改沒有改變立場，但${revisedResult.persuasion > finalResult.persuasion ? '補強了' : '改變了'}論證結構。`}</p></div>}
      <div className="bottom-action"><button className="secondary-action" onClick={() => setScreen('xray')}>{c.finish}</button>{!retryOutcome ? <button className="primary-action" disabled={!isSelectionLegal(retrySelection)} onClick={() => setRetryOutcome(replaceTurn(framing, turns, retryTurn, retrySelection))}>{c.resolveRetry}<span>→</span></button> : <button className="primary-action" onClick={resetGame}>{c.replay}<span>↻</span></button>}</div>
    </main>
  </Shell>
}
