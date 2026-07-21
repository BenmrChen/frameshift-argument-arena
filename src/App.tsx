import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { requestCoachWithFallback, type CoachWithFallback } from './ai/client'
import { buildCoachRequest } from './ai/snapshot'
import { createBlueprint, defaultFraming, getChallenge, slotOrder, slotQuestion, slotText, typeText } from './game/data'
import { boardFromTurns, getCard, getConnections, isSelectionLegal, repairBoard, repairOptions, resolveTurn, reviewBlueprint, selectionCost, validateAction } from './game/engine'
import type { ActionValidationError, Blueprint, BlueprintReview, Board, Card, Framing, Locale, PlacementAction, RepairResult, SlotType, TurnResult } from './game/types'

type Screen = 'home' | 'framing' | 'preview' | 'build' | 'xray' | 'repair'

const LazyArena3D = lazy(() => import('./Arena3D').then((module) => ({ default: module.Arena3D })))

function Arena3D(props: React.ComponentProps<typeof LazyArena3D>) {
  const locale = document.documentElement.lang === 'zh-TW' ? 'zh-TW' : 'en'
  return <Suspense fallback={<div className={`arena-3d arena-3d-loading ${props.className ?? ''}`} role="status" aria-live="polite"><span className="loading-nova">N</span><strong>{locale === 'en' ? 'Nova is building the idea world…' : 'Nova 正在搭建想法世界…'}</strong><small>{locale === 'en' ? 'The rules are ready while the models arrive.' : '模型載入時，遊戲規則已經準備好了。'}</small></div>}><LazyArena3D {...props} /></Suspense>
}

const copy = {
  en: {
    language: '繁中', start: 'Start mission', eyebrow: '5-minute strategy mission',
    heroTop: 'Build the argument.', heroBottom: 'Grow every idea.',
    intro: 'Build a bright little argument world with Coach Nova. Connect the right ideas, answer friendly challenges, and learn by playing.',
    disclosure: 'GPT-5.6 coaching when connected · deterministic fallback always', how: 'How it plays',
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
    emptySlot: 'Module missing', optional: '3-star resilience', requiredSlot: 'Required module', tactic: 'Tactic channel',
    resolved: 'Challenge resolved', cracked: 'Crack detected', nextRound: 'Continue to next round', inspect: 'Inspect blueprint',
    xray: 'Argument X-ray', complete: 'Blueprint complete', needsRepair: 'Needs repair', mastery: 'Mastery',
    modules: 'modules online', links: 'valid links', cracks: 'cracks', strongest: 'Strongest connection',
    repairTarget: 'Repair target', repair: 'Open repair bay', replay: 'New mission', source: 'Evidence source', method: 'Method', evidenceScope: 'Source scope', limitation: 'Scope limit', evidenceCheck: 'EVIDENCE LENS', close: 'Close',
    stressResult: 'Learning result', stable: 'Great connections!', stableBody: 'Every required module is ready, all three core ideas connect, and the blueprint answered Coach Nova’s questions beautifully.',
    repairTitle: 'Repair bay', repairBody: 'Replace one weak module. The blueprint recalculates instantly, without changing your position.',
    original: 'Before', revised: 'After', testRepair: 'Install repair', finish: 'Return to Argument X-ray', repaired: 'Blueprint recalculated',
    soundOn: 'Sound on', soundOff: 'Sound off', rotate: 'Rotate your phone to landscape to open the build table.', languageChange: 'Change language', details: 'Details for', step: 'Step',
    stagedLabel: 'STAGED', starsLabel: 'stars', minutes: 'MIN', locked: 'LOCKED', core: 'CORE', bonus: 'BONUS',
    missionAcademy: 'MISSION 01 // ARGUMENT ACADEMY', clearRank: 'CLEAR RANK', rounds: 'ROUNDS', builds: 'BUILDS', reframe: 'REFRAME', worldReady: 'WORLD READY', beginClash: 'Begin building',
    yourLinks: 'YOUR LINKS', connectionGoal: 'CONNECTION GOAL', coachLabel: 'COACH', buildQueue: 'BUILD QUEUE', cardsLabel: 'CARDS', chooseBuild: 'CHOOSE A BUILD COMMAND',
    you: 'YOU', connected: 'CONNECTED', needsWork: 'NEEDS WORK', roundReview: 'ROUND REVIEW', battleReport: 'MISSION 01 // BLUEPRINT REVIEW', missionClear: 'MISSION CLEAR', systemBreach: 'REPAIR NEEDED', battlePerformance: 'LEARNING PERFORMANCE', missionComplete: 'MISSION COMPLETE',
    repairDuel: '05 // REPAIR WORKSHOP', module: 'MODULE', replacementModules: 'REPAIR MODULES', repairComplete: 'REPAIR COMPLETE', selectModule: 'SELECT A MODULE', semanticHint: 'Semantic fit matters more than card type.',
    novaScan: 'NOVA SCAN', canBuild: 'Builds', expectedLink: 'Expected connection', noExpectedLink: 'No new connection yet', crackHere: 'CRACK', resolvedCracks: 'Cracks repaired',
    linkNoTag: 'Ideas do not match', linkScope: 'Scope too broad', linkRelation: 'Reasoning mismatch',
    invalidRebuttal: 'Rebuttal cards go to the tactic channel.', invalidTactic: 'Only a Rebuttal can enter the tactic channel.', invalidSlot: 'This card cannot build that module. Choose its glowing foundation.', invalidBlueprintSlot: 'That module is not available in this blueprint.', tooManyActions: 'Your build queue is full. Remove a card before adding another.', notEnoughFocus: 'Not enough Focus for that deployment.',
    aiThinking: 'Nova is reading your blueprint…', aiLive: 'GPT-5.6 COACHING', aiFallback: 'OFFLINE COACH', aiBoundary: 'Explanation only · rules stay deterministic', retryCoach: 'Retry Nova',
  },
  'zh-TW': {
    language: 'EN', start: '開始任務', eyebrow: '五分鐘策略任務',
    heroTop: '建造論證。', heroBottom: '讓想法成長。',
    intro: '和 Nova 教練一起建造明亮的論證小世界。連起正確想法、回答友善挑戰，在遊戲中自然學會思考。',
    disclosure: '連線時由 GPT-5.6 教練解說・永遠保留固定規則備援', how: '遊玩方式',
    frame: '校準這場任務', frameBody: '闖過四場提問風暴。每個答案都會改變規則、藍圖與接下來遇到的挑戰。',
    vague: '截獲提問風暴', incomingTitle: '一個缺少關鍵線索的主張', incomingClaim: '學生使用 AI，究竟在什麼情況下才算違規？',
    novaIntro: '這句話太模糊，還不能拿來建造。一次鎖定一個線索，我會把它變成真正可玩的任務。',
    clarity: '清晰度', liveMission: '任務正在成形', nextCalibration: '前往下一關', chooseOne: '選一條路，鎖定這個線索。', backWorld: '返回想法群島',
    use: '規範哪種用法？', context: '發生在哪裡？', criterion: '最重要的判準？', side: '你的立場',
    allUse: '任何 AI 使用', fullAnswer: '完整生成答案', allLearning: '所有學習', formal: '正式評量',
    learning: '學習成效', fairness: '公平性', enforceability: '可執行性', support: '支持限制', oppose: '反對全面限制',
    generate: '生成論證藍圖', preview: '任務藍圖', route: '藍圖路線', required: '必要模組',
    firstThreat: 'Nova 教練提問', begin: '進入建造桌', build: '論證建造桌', round: '回合', focus: '專注力',
    challenge: '教練提問', hint: '暖心提示', hand: '你的手牌', deploy: '打出本回合',
    pick: '選一張卡', place: '放到發光槽位', commit: '確認部署', staged: '等待部署',
    emptySlot: '尚缺模組', optional: '三星抗壓加分', requiredSlot: '必要模組', tactic: '戰術通道',
    resolved: '已解除質疑', cracked: '發現裂痕', nextRound: '進入下一回合', inspect: '檢視完整藍圖',
    xray: '論證透視圖', complete: '藍圖完成', needsRepair: '需要修復', mastery: '掌握度',
    modules: '模組上線', links: '條有效連線', cracks: '個裂痕', strongest: '最強連線',
    repairTarget: '修復目標', repair: '開啟修復艙', replay: '新任務', source: '證據來源', method: '方法', evidenceScope: '來源範圍', limitation: '適用邊界', evidenceCheck: '證據透鏡', close: '關閉',
    stressResult: '學習成果', stable: '連得真漂亮！', stableBody: '所有必要模組都準備好了，三條核心想法完整連接，也漂亮地回答了 Nova 教練的問題。',
    repairTitle: '修復艙', repairBody: '替換一個薄弱模組。不改變立場，藍圖會即時重新計算。',
    original: '修復前', revised: '修復後', testRepair: '安裝修復卡', finish: '返回論證透視圖', repaired: '藍圖已重新計算',
    soundOn: '音效開啟', soundOff: '音效關閉', rotate: '請將手機轉為橫向，開啟完整建造桌。', languageChange: '切換語言', details: '查看詳情：', step: '步驟',
    stagedLabel: '已排入', starsLabel: '顆星', minutes: '分鐘', locked: '尚未解鎖', core: '必要', bonus: '加分',
    missionAcademy: '任務 01 // 論證學院', clearRank: '通關評級', rounds: '回合', builds: '建造', reframe: '重新定義', worldReady: '世界已就緒', beginClash: '開始建造',
    yourLinks: '你的連線', connectionGoal: '連線目標', coachLabel: '教練', buildQueue: '建造佇列', cardsLabel: '張牌', chooseBuild: '選擇建造指令',
    you: '你的藍圖', connected: '成功連接', needsWork: '還需加固', roundReview: '回合檢查', battleReport: '任務 01 // 藍圖檢查', missionClear: '任務完成', systemBreach: '需要修復', battlePerformance: '學習表現', missionComplete: '任務完成',
    repairDuel: '05 // 修復工坊', module: '模組', replacementModules: '修復模組', repairComplete: '修復完成', selectModule: '請選一個模組', semanticHint: '語意相容比卡牌類型更重要。',
    novaScan: 'NOVA 掃描', canBuild: '可建造', expectedLink: '預計連線', noExpectedLink: '目前不會新增連線', crackHere: '裂痕', resolvedCracks: '已修復裂痕',
    linkNoTag: '想法沒有對上', linkScope: '範圍過廣', linkRelation: '推論方式不合',
    invalidRebuttal: '反駁卡要放進戰術通道。', invalidTactic: '只有反駁卡可以放進戰術通道。', invalidSlot: '這張卡不能建造該模組，請選擇它正在發光的地基。', invalidBlueprintSlot: '這張藍圖沒有開放該模組。', tooManyActions: '建造佇列已滿，請先移除一張卡。', notEnoughFocus: '專注力不足，無法完成這次部署。',
    aiThinking: 'Nova 正在閱讀你的藍圖…', aiLive: 'GPT-5.6 教練解說', aiFallback: '離線教練', aiBoundary: '只負責解說・規則仍由固定引擎判定', retryCoach: '重試 Nova',
  },
}

const glyph: Record<Card['type'], string> = { claim: '⚑', reason: '⬡', evidence: '⌕', warrant: '⌁', boundary: '⌗', rebuttal: '↯' }
const screenIndex: Record<Screen, number> = { home: 0, framing: 1, preview: 2, build: 3, xray: 5, repair: 5 }
const uiText = (en: string, zh: string): Record<Locale, string> => ({ en, 'zh-TW': zh })

const localizedTags: Record<string, Record<Locale, string>> = {
  assessment: uiText('assessment', '評量'), validity: uiText('validity', '效度'), integrity: uiText('integrity', '誠信'), authorship: uiText('authorship', '作者性'),
  learning: uiText('learning', '學習'), guidance: uiText('guidance', '引導'), fairness: uiText('fairness', '公平'), access: uiText('access', '可及性'), support: uiText('support', '支援'),
  enforceability: uiText('enforceability', '可執行性'), detection: uiText('detection', '偵測'), control: uiText('control', '管制'), blanket: uiText('blanket', '全面'), scope: uiText('scope', '範圍'),
  counter: uiText('counter', '反制'), speed: uiText('speed', '速度'), convenience: uiText('convenience', '便利'), productivity: uiText('productivity', '效率'),
}

const tagLabel = (tag: string, locale: Locale) => localizedTags[tag]?.[locale] ?? tag

function connectionLabel(connection: ReturnType<typeof getConnections>[number], locale: Locale) {
  if (connection.valid) return tagLabel(connection.sharedTags[0], locale)
  if (connection.failure === 'scope-mismatch') return copy[locale].linkScope
  if (connection.failure === 'relation-mismatch') return copy[locale].linkRelation
  if (connection.failure === 'no-shared-tag') return copy[locale].linkNoTag
  return '···'
}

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
      <div className="brand-lockup"><span className="brand-mark"><i /><i /><i /></span><div><strong>FRAMESHIFT</strong><small>{locale === 'en' ? 'ARGUMENT ARCHITECT' : '論證架構師'}</small></div></div>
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

function MissionStars({ filled = 0, locale }: { filled?: number; locale: Locale }) {
  return <span className="mission-stars" aria-label={locale === 'en' ? `${filled} of 3 stars` : `獲得 ${filled} / 3 顆星`}>
    {[1, 2, 3].map((star) => <i key={star} className={star <= filled ? 'earned' : ''}>★</i>)}
  </span>
}

function PrimaryButton({ children, onClick, disabled = false, variant = 'primary' }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; variant?: 'primary' | 'secondary' }) {
  return <button className={`action-button ${variant}`} onClick={onClick} disabled={disabled}><span>{children}</span><b aria-hidden="true">→</b></button>
}

function CardFace({ card, locale, selected = false, disabled = false, staged = false, onSelect, onDetails, draggable = false, onDragStart }: { card: Card; locale: Locale; selected?: boolean; disabled?: boolean; staged?: boolean; onSelect?: () => void; onDetails?: () => void; draggable?: boolean; onDragStart?: () => void }) {
  return <article className={`game-card type-${card.type} ${selected ? 'selected' : ''} ${staged ? 'staged' : ''} ${disabled ? 'disabled' : ''}`} draggable={draggable && !disabled} onDragStart={onDragStart}>
    <button className="card-select" onClick={onSelect} disabled={disabled} aria-label={`${card.name[locale]}, ${card.cost} ${copy[locale].focus}`}>
      <span className="card-top"><b className="focus-gem">{card.cost}</b><small>{typeText[card.type][locale]}</small><i>{glyph[card.type]}</i></span>
      <span className="card-art" aria-hidden="true"><i>{glyph[card.type]}</i><em /><em /><em /></span>
      <strong>{card.name[locale]}</strong>
      <span className="card-statement">{card.statement[locale]}</span>
      <span className="card-effect">{card.effect[locale]}</span>
      <span className="tag-row">{card.tags.slice(0, 3).map((tag) => <em key={tag}>{tagLabel(tag, locale)}</em>)}</span>
    </button>
    {onDetails && <button className="card-details" onClick={onDetails} aria-label={`${copy[locale].details} ${card.name[locale]}`}>i</button>}
    {staged && <span className="staged-stamp">{copy[locale].stagedLabel}</span>}
  </article>
}

function previewBoard(board: Board, actions: PlacementAction[]) {
  const next = { ...board }
  actions.forEach((action) => { if (action.slot !== 'tactic') next[action.slot] = action.cardId })
  return next
}

function BlueprintMap({ blueprint, board, locale, actions = [], selectedCard, onSlot, onDrop, compact = false, challengeTarget, crackedTargets = [], repairedSlot }: { blueprint: Blueprint; board: Board; locale: Locale; actions?: PlacementAction[]; selectedCard?: Card | null; onSlot?: (slot: SlotType) => void; onDrop?: (slot: SlotType) => void; compact?: boolean; challengeTarget?: string; crackedTargets?: string[]; repairedSlot?: SlotType }) {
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
        const cracked = crackedTargets.some((target) => target === slot || target.split('-').includes(slot))
        const slotState = card ? card.name[locale] : slotQuestion[slot][locale]
        const requirement = blueprint.requiredSlots.includes(slot) ? c.requiredSlot : c.optional
        return <div className="blueprint-segment" key={slot}>
          <button className={`blueprint-slot slot-${slot} ${card ? 'filled' : ''} ${stagedAction ? 'pending' : ''} ${canPlace ? 'can-place' : ''} ${targeted ? 'targeted' : ''} ${cracked ? 'cracked' : ''} ${repairedSlot === slot ? 'repaired' : ''}`} aria-label={`${slotText[slot][locale]}. ${requirement}. ${slotState}${cracked ? `. ${c.crackHere}` : ''}`} onClick={() => onSlot?.(slot)} onDragOver={(event) => { if (canPlace) event.preventDefault() }} onDrop={(event) => { event.preventDefault(); onDrop?.(slot) }} disabled={!onSlot}>
            <span className="slot-label"><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><em>{blueprint.requiredSlots.includes(slot) ? c.requiredSlot : c.optional}</em></span>
            {card ? <span className="installed-card"><small>{stagedAction ? c.staged : typeText[card.type][locale]}</small><strong>{card.name[locale]}</strong><em>{card.tags.slice(0, 2).map((tag) => tagLabel(tag, locale)).join(' · ')}</em></span> : <span className="empty-module"><i>+</i><strong>{slotQuestion[slot][locale]}</strong><small>{c.emptySlot}</small></span>}
            {targeted && <span className="target-lock"><i /> {locale === 'en' ? 'CHECK' : '檢查'}</span>}
            {cracked && <span className="crack-marker"><i>!</i>{c.crackHere}</span>}
          </button>
          {index < 3 && (() => { const connection = connections[index]; const crackedConnection = crackedTargets.includes(connection.id); return <div className={`connection ${connection.valid ? 'valid' : card && boardPreview[coreSlots[index + 1]] ? 'invalid' : ''} ${crackedConnection ? 'cracked' : ''}`}><span /><b>{crackedConnection ? `! ${c.crackHere}` : connectionLabel(connection, locale)}</b></div> })()}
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
      const cracked = crackedTargets.includes(slot)
      const requirement = blueprint.requiredSlots.includes('boundary') ? c.requiredSlot : c.optional
      const slotState = card ? card.name[locale] : slotQuestion.boundary[locale]
      return <button className={`blueprint-slot slot-boundary ${card ? 'filled' : ''} ${stagedAction ? 'pending' : ''} ${canPlace ? 'can-place' : ''} ${targeted ? 'targeted' : ''} ${cracked ? 'cracked' : ''} ${repairedSlot === slot ? 'repaired' : ''}`} aria-label={`${slotText.boundary[locale]}. ${requirement}. ${slotState}${cracked ? `. ${c.crackHere}` : ''}`} onClick={() => onSlot?.(slot)} onDragOver={(event) => { if (canPlace) event.preventDefault() }} onDrop={(event) => { event.preventDefault(); onDrop?.(slot) }} disabled={!onSlot}>
        <span className="slot-label"><i>{glyph.boundary}</i><b>{slotText.boundary[locale]}</b><em>{blueprint.requiredSlots.includes('boundary') ? c.requiredSlot : c.optional}</em></span>
        {card ? <span className="installed-card"><small>{stagedAction ? c.staged : typeText[card.type][locale]}</small><strong>{card.name[locale]}</strong><em>{card.tags.slice(0, 2).map((tag) => tagLabel(tag, locale)).join(' · ')}</em></span> : <span className="empty-module"><i>+</i><strong>{slotQuestion.boundary[locale]}</strong><small>{c.emptySlot}</small></span>}
        {targeted && <span className="target-lock"><i /> {locale === 'en' ? 'CHECK' : '檢查'}</span>}
        {cracked && <span className="crack-marker"><i>!</i>{c.crackHere}</span>}
      </button>
    })()}</div>
  </div>
}

function ScoreRing({ review, locale }: { review: BlueprintReview; locale: Locale }) {
  return <div className="score-ring" style={{ '--score': `${review.mastery * 3.6}deg` } as React.CSSProperties}><div><strong>{review.mastery}</strong><small>{copy[locale].mastery}</small></div></div>
}

function CoachInsight({ result, loading, locale, onRetry, compact = false }: { result: CoachWithFallback | null; loading: boolean; locale: Locale; onRetry: () => void; compact?: boolean }) {
  const c = copy[locale]
  if (loading) return <section className={`coach-insight loading ${compact ? 'compact' : ''}`} role="status" aria-live="polite"><span className="coach-insight-avatar">N</span><div><small>{c.aiThinking}</small><strong>{locale === 'en' ? 'Connecting ideas, not changing scores.' : '正在連接想法，不會改動分數。'}</strong></div></section>
  if (!result) return null
  return <section className={`coach-insight ${compact ? 'compact' : ''}`} aria-label={result.source === 'gpt-5.6' ? c.aiLive : c.aiFallback}>
    <span className="coach-insight-avatar">N</span>
    <div className="coach-insight-copy"><small><b>{result.source === 'gpt-5.6' ? c.aiLive : c.aiFallback}</b><em>{c.aiBoundary}</em></small><h3>{result.coach.headline[locale]}</h3><p>{result.coach.explanation[locale]}</p>{!compact && result.coach.nextMoves[0] && <span><strong>{result.coach.nextMoves[0].action[locale]}</strong>{result.coach.nextMoves[0].rationale[locale]}</span>}</div>
    {result.source === 'deterministic-fallback' && result.error?.retryable && <button type="button" onClick={onRetry}>{c.retryCoach}</button>}
  </section>
}

function useDialogFocus(onEscape?: () => void) {
  const dialogRef = useRef<HTMLElement>(null)
  const escapeHandler = useRef(onEscape)
  escapeHandler.current = onEscape

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = dialogRef.current
    if (!dialog) return

    const focusableSelector = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const getFocusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => !element.hasAttribute('hidden'))
    const firstFocusable = getFocusable()[0]
    ;(firstFocusable ?? dialog).focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && escapeHandler.current) {
        event.preventDefault()
        escapeHandler.current()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = focusable[0]
      const last = focusable.at(-1)!
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  return dialogRef
}

function DetailsModal({ card, locale, onClose }: { card: Card; locale: Locale; onClose: () => void }) {
  const c = copy[locale]
  const dialogRef = useDialogFocus(onClose)
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section ref={dialogRef} className="details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title" tabIndex={-1} onMouseDown={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label={c.close}>×</button>
    <span className={`modal-glyph type-${card.type}`}>{glyph[card.type]}</span><small>{typeText[card.type][locale]} · {card.cost} {c.focus}</small>
    <h2 id="details-title">{card.name[locale]}</h2><p>{card.statement[locale]}</p><div className="detail-effect">{card.effect[locale]}</div>
    <div className="detail-tags">{card.tags.map((tag) => <span key={tag}>{tagLabel(tag, locale)}</span>)}</div>
    {card.source && <div className="source-panel"><small>{c.source}</small><a href={card.source.url} target="_blank" rel="noreferrer">{card.source.title}</a><span>{card.source.publisher} · {card.source.year}</span><dl><div><dt>{c.method}</dt><dd>{card.source.method[locale]}</dd></div><div><dt>{c.evidenceScope}</dt><dd>{card.source.scope[locale]}</dd></div></dl><small>{c.limitation}</small><p>{card.source.limitation[locale]}</p></div>}
  </section></div>
}

function ResolutionDialog({ lastTurn, turns, blueprint, locale, onContinue }: { lastTurn: TurnResult; turns: TurnResult[]; blueprint: Blueprint; locale: Locale; onContinue: () => void }) {
  const c = copy[locale]
  const dialogRef = useDialogFocus()
  const review = reviewBlueprint(blueprint, turns)
  return <div className="resolution-overlay"><section ref={dialogRef} className={lastTurn.answered ? 'success' : 'crack'} role="dialog" aria-modal="true" aria-live="polite" aria-labelledby="resolution-title" tabIndex={-1}>
    <div className="clash-resolution-visual"><span className="player-sigil"><i>◆</i><b>{c.you}</b></span><span className="clash-burst"><i /><i /><b>{lastTurn.answered ? c.connected : c.needsWork}</b></span><ExaminerAvatar alert={!lastTurn.answered} /></div>
    <span className="resolution-icon">{lastTurn.answered ? '✓' : '!'}</span><small>{c.round} 0{lastTurn.turn + 1} · {c.roundReview}</small><h2 id="resolution-title">{lastTurn.answered ? c.resolved : c.cracked}</h2><p>{lastTurn.feedback[locale]}</p>
    <div className="resolution-stats"><span><b>{review.filledRequired}</b>{c.modules}</span><span><b>{review.validConnections}</b>{c.links}</span><span><b>{review.cracks.length}</b>{c.cracks}</span></div>
    <PrimaryButton onClick={onContinue}>{turns.length === 3 ? c.inspect : c.nextRound}</PrimaryButton>
  </section></div>
}

function deploymentErrorMessage(error: ActionValidationError, locale: Locale, card: Card) {
  const c = copy[locale]
  if (error === 'rebuttal-needs-tactic') return c.invalidRebuttal
  if (error === 'tactic-needs-rebuttal') return c.invalidTactic
  if (error === 'slot-unavailable') return c.invalidBlueprintSlot
  if (error === 'card-not-in-hand') return locale === 'en' ? 'That card is not available this round.' : '這張卡不在本回合手牌中。'
  const allowed = card.allowedSlots.map((slot) => slotText[slot][locale]).join(locale === 'en' ? ' or ' : '或')
  return `${c.invalidSlot} ${locale === 'en' ? `Build ${allowed}.` : `它可以建造：${allowed}。`}`
}

function challengeTargetText(target: string, locale: Locale) {
  if (!target.includes('-')) return slotText[target as SlotType][locale]
  return target.split('-').map((slot) => slotText[slot as SlotType][locale]).join(' → ')
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = window.localStorage.getItem('frameshift-locale')
    if (saved === 'en' || saved === 'zh-TW') return saved
    return window.navigator.language.toLowerCase().startsWith('zh') ? 'zh-TW' : 'en'
  })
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
  const [placementStatus, setPlacementStatus] = useState<string | null>(null)
  const [coachResult, setCoachResult] = useState<CoachWithFallback | null>(null)
  const [coachLoading, setCoachLoading] = useState(false)
  const [coachAttempt, setCoachAttempt] = useState(0)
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
  const effectiveBoard = repairResult?.board ?? board
  const effectiveReview = repairResult?.comparison.after ?? finalReview
  const crackChallengeIds = repairResult
    ? repairResult.comparison.challengeEvaluations.filter((item) => item.crack).map((item) => item.challengeId)
    : turns.filter((turn) => turn.crack).map((turn) => turn.challengeId)
  const crackedTargets = crackChallengeIds.map((challengeId) => getChallenge(challengeId).target)
  const selectedSlot = selectedCard?.allowedSlots[0]
  const selectedPreviewConnections = selectedCard && selectedSlot
    ? getConnections({ ...liveBoard, [selectedSlot]: selectedCard.id }).filter((connection) => connection.valid && (connection.from === selectedSlot || connection.to === selectedSlot))
    : []

  useEffect(() => {
    document.documentElement.lang = locale
    window.localStorage.setItem('frameshift-locale', locale)
  }, [locale])

  useEffect(() => {
    if (screen !== 'preview' && screen !== 'xray' && !(screen === 'repair' && repairResult)) {
      setCoachResult(null)
      setCoachLoading(false)
      return
    }

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 13_000)
    setCoachLoading(true)

    const request = screen === 'preview'
      ? buildCoachRequest({ task: 'mission-brief', locale, framing, blueprint })
      : screen === 'repair' && repairResult
        ? buildCoachRequest({
            task: 'repair-coaching', locale, framing, blueprint,
            repair: {
              slot: repairResult.slot,
              beforeBoard: board,
              beforeReview: finalReview,
              afterBoard: repairResult.board,
              afterReview: repairResult.comparison.after,
            },
          })
        : buildCoachRequest({ task: 'argument-xray', locale, framing, blueprint, board: effectiveBoard, review: effectiveReview })

    requestCoachWithFallback(request, { signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setCoachResult(result)
    }).finally(() => {
      window.clearTimeout(timeout)
      if (!controller.signal.aborted) setCoachLoading(false)
    })

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  // `turns` and `repairResult` are authoritative snapshots; review objects are derived from them.
  }, [screen, locale, framing, blueprint, turns, repairResult, coachAttempt])

  const restart = () => {
    setFraming(defaultFraming); setCalibrationStep(0); setCalibrationLocks([false, false, false, false]); setTurns([]); setActions([]); setSelectedCardId(null); setShowResolution(false); setRepairCardId(null); setRepairResult(null); setPlacementStatus(null); setScreen('framing')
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
      setActions((current) => current.filter((action) => action.cardId !== card.id)); setSelectedCardId(null); setPlacementStatus(null); playSound('select'); return
    }
    if (card.type === 'rebuttal') {
      const next = [...actions.filter((action) => action.slot !== 'tactic'), { cardId: card.id, slot: 'tactic' as const }]
      if (next.length > 2) setPlacementStatus(c.tooManyActions)
      else if (selectionCost(board, next) > 3) setPlacementStatus(c.notEnoughFocus)
      else { setActions(next); setSelectedCardId(null); setPlacementStatus(null); playSound('place') }
      return
    }
    setSelectedCardId((current) => current === card.id ? null : card.id); setPlacementStatus(null); playSound('select')
  }

  const placeSelected = (slot: SlotType) => {
    if (!selectedCard || selectedCard.type === 'rebuttal') return
    const action: PlacementAction = { cardId: selectedCard.id, slot }
    const validationError = validateAction(blueprint, board, action)
    if (validationError) { setPlacementStatus(deploymentErrorMessage(validationError, locale, selectedCard)); playSound('crack'); return }
    const withoutSlotOrCard = actions.filter((item) => item.slot !== slot && item.cardId !== selectedCard.id)
    const next = [...withoutSlotOrCard, action]
    if (next.length > 2) { setPlacementStatus(c.tooManyActions); playSound('crack'); return }
    if (selectionCost(board, next) > 3) { setPlacementStatus(c.notEnoughFocus); playSound('crack'); return }
    setActions(next); setSelectedCardId(null); setPlacementStatus(null); playSound('place')
  }

  const commitTurn = () => {
    if (!isSelectionLegal(blueprint, board, actions)) return
    const result = resolveTurn(blueprint, board, turns.length, actions)
    setTurns((current) => [...current, result]); setActions([]); setSelectedCardId(null); setPlacementStatus(null); setShowResolution(true); playSound(result.answered ? 'success' : 'crack')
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
      <div className="ticket-number"><small>{locale === 'en' ? 'MISSION' : '任務'}</small><strong>01</strong></div>
      <div className="ticket-copy"><small>{locale === 'en' ? 'ARGUMENT ACADEMY' : '論證學院'}</small><h2>{locale === 'en' ? 'Assessment Integrity' : '評量誠信'}</h2><p>{locale === 'en' ? 'Build a defensible rule before the question storm arrives.' : '在提問風暴抵達前，建造一條站得住腳的規則。'}</p></div>
      <div className="ticket-reward"><MissionStars locale={locale} /><span><b>5</b> {c.minutes}</span></div>
    </section>
    <div className="world-label label-claim"><i>01</i><span>{locale === 'en' ? 'Beacon Hall' : '主張燈塔'}</span></div>
    <div className="world-label label-evidence"><i>02</i><span>{locale === 'en' ? 'Evidence Observatory' : '證據觀測站'}</span></div>
    <div className="world-label label-locked"><i>03</i><span>{locale === 'en' ? 'Warrant Heights' : '推論高地'}</span><b>{c.locked}</b></div>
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
      <header className="preview-title-ribbon"><div><span>{c.missionAcademy}</span><h1>{blueprint.name[locale]}</h1><p>{blueprint.description[locale]}</p></div><div className="preview-rank"><small>{c.clearRank}</small><MissionStars locale={locale} /></div></header>
      <section className="preview-controls">
        <aside className="mission-brief-ticket"><span>{locale === 'en' ? 'YOUR BUILD BRIEF' : '你的建造任務'}</span><blockquote>{blueprint.proposition[locale]}</blockquote><CoachInsight result={coachResult} loading={coachLoading} locale={locale} compact onRetry={() => setCoachAttempt((value) => value + 1)} /><div className="mission-rules"><span><b>3</b>{c.rounds}</span><span><b>3</b>{locale === 'en' ? 'FOCUS / ROUND' : '點專注力／回合'}</span><span><b>2</b>{locale === 'en' ? 'BUILDS / ROUND' : '次建造／回合'}</span></div></aside>
        <section className="monument-controls preview-monument-controls"><BlueprintMap blueprint={blueprint} board={{}} locale={locale} compact /></section>
        <aside className="preview-coach-callout"><span className="coach-callout-badge">NOVA</span><div><small>{c.firstThreat}</small><h2>{firstChallenge.title[locale]}</h2><p>“{firstChallenge.prompt[locale]}”</p></div><b>{challengeTargetText(firstChallenge.target, locale)}</b></aside>
      </section>
      <div className="preview-loadout"><small>{c.required}</small>{slotOrder.map((slot) => <span key={slot} className={blueprint.requiredSlots.includes(slot) ? 'required' : ''}><i>{glyph[slot]}</i><b>{slotText[slot][locale]}</b><em>{blueprint.requiredSlots.includes(slot) ? c.core : c.bonus}</em></span>)}</div>
      <footer className="preview-launch"><button className="back-command" onClick={() => setScreen('framing')}>← <span>{c.reframe}</span></button><div><small>{c.worldReady}</small><strong>{locale === 'en' ? 'Cards will build real monuments in the arena.' : '每張卡都會在競技場蓋出真正的立體建築。'}</strong></div><PrimaryButton onClick={() => setScreen('build')}>{c.beginClash}</PrimaryButton></footer>
    </main></Shell>
  }

  if (screen === 'build') {
    const lastTurn = turns.at(-1)
    const remaining = Math.max(0, 3 - selectionCost(board, actions))
    const guideStep = selectedCard ? 1 : actions.length ? 2 : 0
    return <Shell {...shellProps}><main className="build-screen world-build">
      <Arena3D mode="build" className="world-build-canvas" activeSlots={Object.keys(liveBoard) as SlotType[]} target={challenge.target} eventKey={turns.length + actions.length} />
      <header className="build-header match-hud"><div className="match-title"><span>{locale === 'en' ? 'MISSION 01' : '任務 01'} // {blueprint.name[locale]}</span><h1>{locale === 'en' ? 'Idea Playground' : '想法遊樂場'}</h1></div><div className="match-scoreboard"><span><small>{c.yourLinks}</small><strong>{liveReview.validConnections}</strong></span><i>→</i><span><small>{c.connectionGoal}</small><strong>3</strong></span></div><div className="round-readout"><small>{c.round}</small><strong>{Math.min(turns.length + 1, 3)}</strong><span>/ 3</span></div><div className="focus-readout"><small>{c.focus}</small><strong>{remaining}</strong><span className="focus-pips">{[1, 2, 3].map((pip) => <i key={pip} className={pip <= remaining ? 'active' : ''} />)}</span></div></header>
      <section className="scene-controls">
        <aside className="coach-question"><div className="question-speaker"><span>{c.coachLabel}</span><strong>NOVA</strong></div><div><small>{c.challenge} // 0{currentTurn + 1}</small><h2>{challenge.title[locale]}</h2><blockquote>“{challenge.prompt[locale]}”</blockquote><div className="hint-toggle"><i>?</i><span>{challenge.hint[locale]}</span></div></div><span className="target-readout"><i /> {challengeTargetText(challenge.target, locale)}</span></aside>
        <section className="monument-controls"><BlueprintMap blueprint={blueprint} board={board} locale={locale} actions={actions} selectedCard={selectedCard} onSlot={placeSelected} onDrop={placeSelected} challengeTarget={challenge.target} crackedTargets={crackedTargets} /></section>
        <aside className="turn-dock"><small>{c.buildQueue}</small><div className="queue-slots">{[0, 1].map((index) => { const action = actions[index]; return <button key={index} className={action ? 'filled' : ''} disabled={!action} aria-label={action ? `${getCard(action.cardId).name[locale]}. ${locale === 'en' ? 'Remove from queue' : '從佇列移除'}` : `${c.staged} ${index + 1}`} onClick={() => action && setActions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{action ? <><i>{glyph[getCard(action.cardId).type]}</i><strong>{getCard(action.cardId).name[locale]}</strong><span>{action.slot === 'tactic' ? c.tactic : slotText[action.slot][locale]}</span></> : <><i>+</i><strong>0{index + 1}</strong></>}</button> })}</div><button className="deploy-button" disabled={!isSelectionLegal(blueprint, board, actions)} onClick={commitTurn}><span>{c.deploy}</span><b>{selectionCost(board, actions)} {c.focus}</b></button></aside>
      </section>
      {selectedCard && <aside className="selected-card-coach" role="status" aria-live="polite"><span className="scan-nova">N</span><div><small>{c.novaScan} · {c.canBuild} {selectedCard.allowedSlots.map((slot) => slotText[slot][locale]).join(' / ')}</small><strong>{selectedCard.statement[locale]}</strong><p>{selectedCard.effect[locale]}</p></div><em>{selectedPreviewConnections.length ? `${c.expectedLink}: ${selectedPreviewConnections.map((connection) => `${slotText[connection.from][locale]} → ${slotText[connection.to][locale]}`).join(' · ')}` : c.noExpectedLink}</em></aside>}
      {placementStatus && <div className="deployment-status" role="status" aria-live="assertive"><i>!</i><span>{placementStatus}</span></div>}
      <section className="hand-area player-deck"><header><div><span className="deck-count"><b>{hand.length}</b><small>{c.cardsLabel}</small></span><div><small>{c.chooseBuild}</small><h2>{c.hand}</h2></div></div><ol className="turn-guide" aria-label={locale === 'en' ? 'Turn controls' : '本回合操作'}>{[c.pick, c.place, c.commit].map((label, index) => <li key={label} className={`${index < guideStep ? 'done' : ''} ${index === guideStep ? 'active' : ''}`} aria-current={index === guideStep ? 'step' : undefined}><i>{index < guideStep ? '✓' : index + 1}</i><span>{label}</span></li>)}</ol></header><div className="hand-grid">{hand.map((card) => { const staged = actions.some((action) => action.cardId === card.id); const disabled = !staged && (actions.length >= 2 || selectionCost(board, [...actions, { cardId: card.id, slot: card.type === 'rebuttal' ? 'tactic' : card.allowedSlots[0] }]) > 3); return <CardFace key={card.id} card={card} locale={locale} selected={selectedCardId === card.id} staged={staged} disabled={disabled} onSelect={() => toggleCard(card)} onDetails={() => setDetailsCard(card)} draggable={card.type !== 'rebuttal'} onDragStart={() => { setSelectedCardId(card.id); setPlacementStatus(null); playSound('select') }} /> })}</div></section>
      {showResolution && lastTurn && <ResolutionDialog lastTurn={lastTurn} turns={turns} blueprint={blueprint} locale={locale} onContinue={() => { setShowResolution(false); if (turns.length === 3) setScreen('xray') }} />}
      {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
    </main></Shell>
  }

  if (screen === 'xray') {
    const strongest = effectiveReview.strongestConnection
    const repairSlot = effectiveReview.repairSlot
    const earnedStars = effectiveReview.complete ? (effectiveReview.cracks.length === 0 && effectiveReview.mastery >= 90 ? 3 : 2) : 1
    const evidenceCard = effectiveBoard.evidence ? getCard(effectiveBoard.evidence) : null
    return <Shell {...shellProps}><main className="xray-screen arena-result"><ArenaBackdrop /><header className={`result-hero ${effectiveReview.complete ? 'complete' : 'repair'}`}><div><span>{c.battleReport}</span><small>{effectiveReview.complete ? c.missionClear : c.systemBreach}</small><h1>{c.xray}</h1><h2>{effectiveReview.complete ? c.complete : c.needsRepair}</h2></div><div className="result-rank"><MissionStars filled={earnedStars} locale={locale} /><ScoreRing review={effectiveReview} locale={locale} /></div></header>
      <div className="result-arena-layout"><section className="result-board holo-table"><Arena3D mode="result" className="result-webgl-arena" activeSlots={Object.keys(effectiveBoard) as SlotType[]} result={effectiveReview.complete ? 'success' : 'crack'} eventKey={repairResult ? 1 : 0} /><span className="table-beam" /><span className="table-rim" /><div className="result-model-legend" aria-label={locale === 'en' ? 'Completed 3D argument monuments' : '已完成的立體論證建築'}>{slotOrder.map((slot) => {
        const cardId = effectiveBoard[slot]
        if (!cardId) return null
        const card = getCard(cardId)
        return <span key={slot} className={`result-model-chip model-${slot}`}><i>{glyph[slot]}</i><small>{slotText[slot][locale]}</small><b>{card.name[locale]}</b></span>
      })}</div></section><aside className="battle-debrief"><header><span className="reward-emblem"><i>◆</i><b>{earnedStars}</b></span><div><small>{c.battlePerformance}</small><h3>{effectiveReview.complete ? (locale === 'en' ? 'Architect rank secured' : '取得架構師評級') : (locale === 'en' ? 'Repair token awarded' : '獲得修復權限')}</h3></div></header><div className="result-metrics"><span><b>{effectiveReview.filledRequired}/{effectiveReview.requiredCount}</b>{c.modules}</span><span><b>{effectiveReview.validConnections}/3</b>{c.links}</span><span><b>{effectiveReview.cracks.length}</b>{c.cracks}</span></div><p>{locale === 'en' ? 'Mastery measures structural performance, not whether your real-world position is true.' : '掌握度衡量論證結構表現，不代表現實立場必然正確。'}</p>{evidenceCard?.source && <section className="evidence-trace"><small>{c.evidenceCheck}</small><strong>{evidenceCard.name[locale]}</strong><span><b>{c.method}</b>{evidenceCard.source.method[locale]}</span><span><b>{c.evidenceScope}</b>{evidenceCard.source.scope[locale]}</span><p><b>{c.limitation}</b>{evidenceCard.source.limitation[locale]}</p></section>}<CoachInsight result={coachResult} loading={coachLoading} locale={locale} compact onRetry={() => setCoachAttempt((value) => value + 1)} /></aside>
        <section className="analysis-card strong"><small>{c.strongest}</small><h3>{strongest ? `${slotText[strongest.from][locale]} → ${slotText[strongest.to][locale]}` : locale === 'en' ? 'No stable link yet' : '尚無穩定連線'}</h3><p>{strongest ? (locale === 'en' ? `Both modules share ${strongest.sharedTags.map((tag) => tagLabel(tag, locale)).join(' and ')}, stay within the same scope, and use compatible reasoning.` : `兩個模組共用「${strongest.sharedTags.map((tag) => tagLabel(tag, locale)).join('、')}」，適用範圍一致，推論方式也相容。`) : (locale === 'en' ? 'The modules occupy slots, but their ideas, scope, or reasoning do not support one another.' : '模組雖然佔了槽位，但想法、適用範圍或推論方式無法互相支持。')}</p></section>
        {effectiveReview.complete
          ? <section className="analysis-card stable"><small>{c.stressResult}</small><h3>{c.stable}</h3><p>{c.stableBody}</p></section>
          : <section className="analysis-card weak"><small>{c.repairTarget}</small><h3>{slotText[repairSlot][locale]}</h3><p>{locale === 'en' ? `Repair the ${slotText[repairSlot].en} module. Choose content that shares the blueprint’s ${blueprint.preferredTags.slice(0, 2).map((tag) => tagLabel(tag, locale)).join(' / ')} logic.` : `修復「${slotText[repairSlot]['zh-TW']}」模組。選擇能連接藍圖「${blueprint.preferredTags.slice(0, 2).map((tag) => tagLabel(tag, locale)).join('／')}」邏輯的內容。`}</p></section>}</div>
      <footer className="arena-command result-command">{effectiveReview.complete
        ? <><div><small>{c.missionComplete}</small><strong>{repairResult ? (locale === 'en' ? 'Repair held. The improved blueprint is now the final result.' : '修復已生效，改善後的藍圖就是本局最終結果。') : c.stableBody}</strong></div><PrimaryButton onClick={restart}>{c.replay}</PrimaryButton></>
        : <><PrimaryButton variant="secondary" onClick={restart}>{c.replay}</PrimaryButton><PrimaryButton onClick={() => { setRepairCardId(null); setRepairResult(null); setScreen('repair') }}>{c.repair}</PrimaryButton></>}</footer>
    </main></Shell>
  }

  const repairSlot = finalReview.repairSlot
  const options = repairOptions(repairSlot, blueprint)
  const repairedBoard = repairResult?.board ?? board
  const repairedReview = repairResult?.comparison.after
  const beforeCard = board[repairSlot] ? getCard(board[repairSlot]!) : null
  const afterCard = repairResult ? getCard(repairResult.newCardId) : null
  return <Shell {...shellProps}><main className="repair-screen world-repair">
    <Arena3D mode="result" className="repair-world-canvas" activeSlots={Object.keys(repairedBoard) as SlotType[]} result={repairedReview && repairedReview.mastery >= finalReview.mastery ? 'success' : 'crack'} eventKey={repairResult ? 1 : 0} />
    <div className="repair-world-shade" aria-hidden="true" />
    <header className="repair-world-header"><div><span>{c.repairDuel}</span><h1>{c.repairTitle}</h1><p>{c.repairBody}</p></div><div className="repair-target-badge"><small>{c.repairTarget}</small><strong>{glyph[repairSlot]} {slotText[repairSlot][locale]}</strong></div></header>

    <aside className="repair-comparison-panel" aria-label={locale === 'en' ? 'Before and after repair comparison' : '修復前後比較'}>
      <header><span className="repair-tool">✦</span><div><small>{repairResult ? c.repairComplete : c.selectModule}</small><h2>{locale === 'en' ? 'Stability check' : '穩定度檢查'}</h2></div></header>
      <div className="repair-mastery-race"><span><small>{c.original}</small><strong>{finalReview.mastery}</strong><em>{locale === 'en' ? `${finalReview.validConnections} valid ${finalReview.validConnections === 1 ? 'link' : 'links'} · ${finalReview.cracks.length} ${finalReview.cracks.length === 1 ? 'crack' : 'cracks'}` : `${finalReview.validConnections} ${c.links} · ${finalReview.cracks.length} ${c.cracks}`}</em></span><i>→</i><span className={repairedReview && repairedReview.mastery > finalReview.mastery ? 'improved' : ''}><small>{c.revised}</small><strong>{repairedReview?.mastery ?? '—'}</strong><em>{repairedReview ? (locale === 'en' ? `${repairedReview.validConnections} valid ${repairedReview.validConnections === 1 ? 'link' : 'links'} · ${repairedReview.cracks.length} ${repairedReview.cracks.length === 1 ? 'crack' : 'cracks'}` : `${repairedReview.validConnections} ${c.links} · ${repairedReview.cracks.length} ${c.cracks}`) : c.semanticHint}</em></span></div>
      <div className="repair-card-swap"><span><small>{c.original}</small><b>{beforeCard?.name[locale] ?? c.emptySlot}</b></span><i>⇢</i><span><small>{c.revised}</small><b>{afterCard?.name[locale] ?? '—'}</b></span></div>
      {repairResult && <div className="repair-crack-delta" role="status"><i>✓</i><span><small>{c.resolvedCracks}</small><strong>{repairResult.comparison.resolvedCracks.length ? repairResult.comparison.resolvedCracks.map((id) => getChallenge(id).title[locale]).join(' · ') : (locale === 'en' ? 'No crack changed yet' : '這次尚未消除裂痕')}</strong></span></div>}
    </aside>

    <aside className="repair-coach-panel">
      {repairResult
        ? <CoachInsight result={coachResult} loading={coachLoading} locale={locale} onRetry={() => setCoachAttempt((value) => value + 1)} />
        : <div className="repair-nova-tip"><span>N</span><div><small>NOVA</small><strong>{locale === 'en' ? 'Choose the module that strengthens its neighbors—not the one that merely sounds confident.' : '選擇能強化相鄰推論的模組，而不是只挑聽起來最有自信的句子。'}</strong></div></div>}
    </aside>

    <span className={`repair-target-beacon target-${repairSlot} ${repairResult ? 'resolved' : ''}`} aria-hidden="true"><i>{repairResult ? '✓' : '!'}</i><b>{repairResult ? c.repaired : c.crackHere}</b></span>

    <section className="repair-choice-dock">
      <header><div><small>{c.replacementModules}</small><h2>{locale === 'en' ? `Rebuild ${slotText[repairSlot].en}` : `重建「${slotText[repairSlot]['zh-TW']}」`}</h2></div><div className="repair-dock-actions"><PrimaryButton variant="secondary" onClick={() => setScreen('xray')}>{c.finish}</PrimaryButton>{repairResult ? <PrimaryButton onClick={restart}>{c.replay}</PrimaryButton> : <PrimaryButton onClick={installRepair} disabled={!repairCardId}>{c.testRepair}</PrimaryButton>}</div></header>
      <div className="repair-card-row">{options.map((card) => <CardFace key={card.id} card={card} locale={locale} selected={repairCardId === card.id} onSelect={() => { setRepairCardId(card.id); setRepairResult(null); playSound('select') }} onDetails={() => setDetailsCard(card)} />)}</div>
    </section>
    {detailsCard && <DetailsModal card={detailsCard} locale={locale} onClose={() => setDetailsCard(null)} />}
  </main></Shell>
}
