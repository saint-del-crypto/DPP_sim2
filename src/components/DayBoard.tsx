import { Activity } from './Activity';
import { useState } from 'react';
import { Coffee, FileText, SearchCheck, MessagesSquare, Flag, ShoppingBag } from 'lucide-react';
import { CIVIC_ISSUES, GAME_ASSETS } from '../data/gameData';
import { postPreview, useGameState } from '../hooks/useGameState';
import { ActiveTab, IssueAngleKey } from '../types/game';

type Game = ReturnType<typeof useGameState>;
const formats = [
  { key: 'infographic', title: '發懶人包', icon: FileText },
  { key: 'counter', title: '發文反駁', icon: MessagesSquare },
  { key: 'factcheck', title: '發查核文', icon: SearchCheck },
] as const;

const lessons = [
  {
    action: 'infographic',
    title: '先發一篇懶人包',
    hint: '目標是 10 天累積 3,600 人追蹤。點「發懶人包」，系統會寫好貼文並推進一天。',
  },
  {
    action: 'counter',
    title: '試試快速增加追蹤',
    hint: '看看剛才增加了多少人。這次選「發文反駁」，比較追蹤成長和法律風險。',
  },
  {
    action: 'factcheck',
    title: '降低法律風險',
    hint: '反駁讓風險升高了。風險達 100% 就要出庭選擇答辯。找出能降低風險又增加追蹤的發文方式。',
  },
  {
    action: 'rest',
    title: '為明天保留體力',
    hint: '體力不足就無法發文。試著休息一天，最多恢復 35 點體力，風險也會下降 5 個百分點。',
  },
];

export function Tutorial({ onExit, resume }: { onExit: () => void; resume: boolean }) {
  const game = useGameState(true);
  const [activity, setActivity] = useState<Exclude<ActiveTab, 'feed'> | null>(null);
  const openActivity = (next: typeof activity) => {
    setActivity(next);
    window.scrollTo(0, 0);
  };
  const lesson = lessons[game.state.stats.day - 1];
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <strong className="text-amber-300">新手練習場 · 獨立試玩</strong>
        <button className="quiet" onClick={onExit}>
          {lesson ? '跳過教學' : resume ? '回到原局' : '開始第 1 天'} →
        </button>
      </div>
      {activity ? (
        <Activity practice game={game} active={activity} home={() => openActivity(null)} />
      ) : lesson ? (
        <DayBoard game={game} lesson={lesson} />
      ) : (
        <section className="temple-panel rounded-xl p-6 space-y-4" aria-live="polite">
          <p className="text-emerald-300">{game.state.lastEventOutcome}</p>
          <h2 className="text-2xl font-bold">
            練習完成！你累積了 {game.state.stats.followers.toLocaleString()} 人追蹤
          </h2>
          <p>正式遊戲裡，每天選一項行動。你可以持續發文，也可以上街長按舉牌，爭取採訪。</p>
          <p>
            遇到突發事件，選一個回應就能繼續。想挑戰留言區，可從動態牆開戰。用抖內到商店買補給或裝備，購物不花天數。
          </p>
          <p>第 10 天行動後就會結算。隨時展開「結局條件」查看進度。</p>
          <h3 className="font-bold text-amber-300">選修練習 · 可直接開始遊戲</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="quiet border border-[#354f40]" onClick={() => openActivity('shop')}>
              商店補給
            </button>
            <button className="quiet border border-[#354f40]" onClick={() => openActivity('battle')}>
              留言對戰
            </button>
            <button className="quiet border border-[#354f40]" onClick={() => openActivity('street')}>
              上街舉牌
            </button>
            <button className="quiet border border-[#354f40]" onClick={() => openActivity('court')}>
              法院答辯
            </button>
          </div>
          <button className="primary w-full" onClick={onExit}>
            {resume ? '回到原局' : '開始第 1 天'}
          </button>
        </section>
      )}
    </>
  );
}

export function DayBoard({
  game,
  lesson,
  navigate,
}: {
  game: Game;
  lesson?: (typeof lessons)[number];
  navigate?: (tab: ActiveTab) => void;
}) {
  const { state, reachPower, publishThreadsPost, selectIssue, restAndRecover } = game;
  const { stats, lastEventOutcome } = state;
  const issue = CIVIC_ISSUES.find((i) => i.id === state.selectedIssueId) ?? CIVIC_ISSUES[0];
  const [draft, setDraft] = useState<{ key: IssueAngleKey; text: string } | null>(null);
  const [feedback, setFeedback] = useState('');
  const tired = formats.every(
    ({ key }) => postPreview(state, issue.angles[key]).stamina > stats.stamina,
  );
  function act(action: IssueAngleKey | 'rest') {
    if (lesson && lesson.action !== action) {
      setFeedback(
        action === 'rest'
          ? '休息會恢復體力，但不會增加追蹤。再試一次！'
          : '這次先看按鈕上的體力和風險變化，試試亮框的選項。',
      );
      return;
    }
    setFeedback('');
    if (action === 'rest') restAndRecover();
    else publishThreadsPost(issue.id, action, draft?.key === action ? draft.text : '');
    setDraft(null);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2 font-bold">
          <span>
            {stats.endlessMode ? '無限模式 · 第 ' + stats.day + ' 天' : '第 ' + stats.day + ' 天'}
            {!stats.endlessMode && ' / 10'}
          </span>
          <span className="text-emerald-300">
            追蹤 {stats.followers.toLocaleString()}
            {!stats.endlessMode && ' / 3,600'}
          </span>
        </div>
        {!stats.endlessMode && (
          <progress
            aria-label="追蹤目標"
            value={stats.followers}
            max={3600}
            className="w-full h-2 block accent-emerald-400"
          />
        )}
        <div className="flex flex-wrap justify-between gap-2 text-sm text-[#cedbd3]">
          <span className={tired ? 'text-amber-300' : ''}>體力 {stats.stamina}/100</span>
          <span className={stats.legalRisk >= 65 ? 'text-amber-300' : ''}>
            法律風險 {stats.legalRisk}%
          </span>
          <span>NT${stats.money.toLocaleString()}</span>
        </div>
      </section>
      {lastEventOutcome && (
        <p role="status" className="text-sm text-emerald-200 bg-emerald-950 rounded-lg p-3">
          {lastEventOutcome}
        </p>
      )}
      {lesson && (
        <section
          className="rounded-xl border border-amber-400/50 bg-amber-300/5 p-4 space-y-1"
          aria-live="polite"
        >
          <h2 className="font-bold text-amber-300">
            {stats.day} / {lessons.length}　{lesson.title}
          </h2>
          <p className="text-sm leading-relaxed">{lesson.hint}</p>
          {feedback && (
            <p role="alert" className="text-amber-200 text-sm">
              {feedback}
            </p>
          )}
        </section>
      )}
      <section className="temple-panel rounded-xl overflow-hidden">
        <div className="relative isolate p-4 sm:p-6">
          <img
            src={GAME_ASSETS.legislativeLive}
            className="absolute inset-0 size-full object-cover -z-20"
            alt=""
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 to-black/50" />
          <div className="flex items-center justify-between gap-2 text-sm text-emerald-200">
            今日議題
            {!lesson && (
              <select
                aria-label="更換議題"
                className="bg-[#13221b] rounded p-2"
                value={issue.id}
                onChange={(e) => {
                  selectIssue(e.target.value);
                  setDraft(null);
                }}
              >
                {CIVIC_ISSUES.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.tag}
                  </option>
                ))}
              </select>
            )}
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold my-2">{issue.title}</h2>
          <p className="text-sm leading-relaxed max-w-lg">{issue.brief}</p>
        </div>
        <div className="p-3 sm:p-5 space-y-3">
          <h3 className="font-bold">
            {tired ? '體力不足，休息或到商店買補給' : '今天怎麼發文？點一下就發佈'}
          </h3>
          <div className="grid sm:grid-cols-3 gap-2">
            {formats.map(({ key, title, icon: Icon }) => {
              const effect = postPreview(state, issue.angles[key]);
              const disabled = effect.stamina > stats.stamina;
              return (
                <button
                  key={key}
                  disabled={disabled}
                  onClick={() => act(key)}
                  className={'choice ' + (lesson?.action === key ? 'guided' : '')}
                >
                  <span className="flex gap-2 items-center font-bold">
                    <Icon size={18} />
                    {title}
                  </span>
                  <span className="text-emerald-300 text-sm">約 +{effect.followers} 追蹤</span>
                  <span className="text-xs text-[#d0dcd4]">
                    {disabled ? '體力不足' : '體力 −' + effect.stamina} · 風險{' '}
                    {effect.risk > 0 ? '+' : ''}
                    {effect.risk}%
                  </span>
                </button>
              );
            })}
          </div>
          {!lesson && (
            <details key={issue.id + stats.day} className="text-sm text-[#b5c7bc]">
              <summary>預覽或自訂貼文</summary>
              <select
                aria-label="編輯發文方式"
                className="my-2 bg-[#0c100e] p-2 rounded"
                value={draft?.key ?? 'infographic'}
                onChange={(e) => {
                  const key = e.target.value as IssueAngleKey;
                  setDraft({ key, text: issue.angles[key].templatePost });
                }}
              >
                {formats.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.title}
                  </option>
                ))}
              </select>
              <textarea
                aria-label="貼文內容"
                className="block w-full rounded bg-[#0c100e] p-3"
                rows={4}
                value={draft?.text ?? issue.angles.infographic.templatePost}
                onChange={(e) => setDraft({ key: draft?.key ?? 'infographic', text: e.target.value })}
              />
              <p>
                點上方「{formats.find((f) => f.key === (draft?.key ?? 'infographic'))?.title}
                」發佈這篇，其他方式使用預設內文。
              </p>
            </details>
          )}
          <div className="flex gap-2 flex-wrap border-t border-[#354f40] pt-2">
            <button
              className={'quiet ' + (lesson?.action === 'rest' || tired ? 'guided' : '')}
              onClick={() => act('rest')}
            >
              <Coffee size={16} />
              休息一天 · 體力 +{Math.min(35, 100 - stats.stamina)}
            </button>
            {!lesson && (
              <>
                <button
                  className="quiet"
                  disabled={stats.stamina < 10}
                  onClick={() => navigate?.('street')}
                >
                  <Flag size={16} />
                  上街舉牌{stats.stamina < 10 && '（需 10 體力）'}
                </button>
                <button className="quiet" onClick={() => navigate?.('shop')}>
                  <ShoppingBag size={16} />
                  商店
                </button>
              </>
            )}
          </div>
        </div>
      </section>
      {!lesson && (
        <details className="game-details">
          <summary>結局條件與青鳥值</summary>
          <p>
            目前青鳥值 {stats.purity}，戰力 {reachPower.toLocaleString()}。青鳥值低於 20 或高於 90
            通常會減少觸及。懶人包能提高青鳥值，查核文能降低它。
          </p>
          <p>
            第 10 天行動後，追蹤達 6,500、戰力達 28,000 且風險低於 65% 可當選議員。其次，追蹤達 3,600
            或存款達 NT$3,200 可成為 KOL，否則成為國會助理。
          </p>
          <p>風險滿 100% 必須答辯。敗訴後青鳥值 ≤ 10，或體力耗盡且存款低於 NT$55，會提前退網。</p>
        </details>
      )}
    </>
  );
}
