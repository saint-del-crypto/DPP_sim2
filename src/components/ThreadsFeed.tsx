import { useEffect, useState } from 'react';
import {
  Heart,
  Repeat2,
  Coins,
  Swords,
  MessageSquare,
  Coffee,
  Sparkles,
} from 'lucide-react';
import { CIVIC_ISSUES, GAME_ASSETS } from '../data/gameData';
import { IssueAngleKey, ThreadsPost } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface ThreadsFeedProps {
  playerHandle: string;
  selectedIssueId: string;
  stamina: number;
  staminaDiscount: number;
  purity: number;
  posts: ThreadsPost[];
  onPublish: (issueId: string, angle: IssueAngleKey, content: string) => void;
  onStartBattle: () => void;
  onRest: () => void;
}

const ANGLE_KEYS: IssueAngleKey[] = ['infographic', 'counter', 'factcheck'];

export function ThreadsFeed({
  playerHandle,
  selectedIssueId,
  stamina,
  staminaDiscount,
  purity,
  posts,
  onPublish,
  onStartBattle,
  onRest,
}: ThreadsFeedProps) {
  const issue = CIVIC_ISSUES.find((i) => i.id === selectedIssueId) || CIVIC_ISSUES[0];
  const [selectedAngle, setSelectedAngle] = useState<IssueAngleKey>('infographic');
  const [draft, setDraft] = useState<string>(issue.angles.infographic.templatePost);

  useEffect(() => {
    setDraft(issue.angles[selectedAngle].templatePost);
  }, [issue.id, selectedAngle, issue.angles]);

  const activeAngle = issue.angles[selectedAngle];
  const actualStaminaCost = Math.max(5, activeAngle.staminaCost - staminaDiscount);
  const canAffordStamina = stamina >= actualStaminaCost;

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (Math.random() < 0.35) {
      soundEngine.playKeyClick();
    }
  };

  const handlePublishClick = () => {
    if (!canAffordStamina) return;
    onPublish(issue.id, selectedAngle, draft);
  };

  return (
    <div className="space-y-5">
      {/* Threads 發文編輯器 */}
      <section className="temple-panel rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#26362e]">
          <div className="flex items-center gap-3">
            <img
              src={GAME_ASSETS.emblem}
              alt="玩家頭像"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-md object-cover border border-[#3a5244] bg-[#0c100e]"
            />
            <div>
              <h2 className="font-display text-base font-bold text-[#f3efe6]">
                Threads 脆友發文器
              </h2>
              <p className="text-xs text-[#9eb0a5]">
                {playerHandle} · 當前議題：{issue.title}
              </p>
            </div>
          </div>

          {purity > 90 && (
            <span className="text-xs font-medium text-amber-400">
              同溫層過厚警告：建議切入事實查核
            </span>
          )}
          {purity < 20 && (
            <span className="text-xs font-medium text-red-400">
              青鳥值偏低：小心被側翼質疑立場
            </span>
          )}
        </div>

        {/* 三欄角度選擇器：懶人包 / 對立陣營論點 / 事實查核 */}
        <div className="mb-4">
          <p className="text-xs text-[#9eb0a5] mb-2">
            步驟一：選擇本回合切入觀點（三選一）
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ANGLE_KEYS.map((key) => {
              const angle = issue.angles[key];
              const isActive = selectedAngle === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClick();
                    setSelectedAngle(key);
                  }}
                  className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1c2e24] border-emerald-500 text-[#f3efe6]'
                      : 'bg-[#111814] border-[#25352d] text-[#b4c2ba] hover:border-[#3d594a]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className={isActive ? 'text-emerald-400' : 'text-[#dce5df]'}>
                      {angle.label}
                    </span>
                    <span className="font-mono-num text-[#9eb0a5]">
                      -{Math.max(5, angle.staminaCost - staminaDiscount)} 體力
                    </span>
                  </div>
                  <p className="text-xs text-[#dce5df] font-medium line-clamp-2 leading-snug mb-1.5">
                    {angle.headline}
                  </p>
                  <p className="text-[11px] text-[#8fa297]">
                    青鳥 {angle.purityDelta >= 0 ? `+${angle.purityDelta}` : angle.purityDelta} · 風險{' '}
                    {angle.legalRiskDelta >= 0 ? `+${angle.legalRiskDelta}` : angle.legalRiskDelta}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 貼文編輯框 */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-[#9eb0a5] mb-1.5">
            <span>步驟二：微調你的脆文內容（支援自由改寫）</span>
            <span className="font-mono-num">{draft.length} / 280 字</span>
          </div>
          <textarea
            value={draft}
            onChange={(e) => handleDraftChange(e.target.value.slice(0, 280))}
            rows={4}
            className="w-full rounded-md bg-[#0e1411] border border-[#2c3f35] px-3.5 py-3 text-sm leading-relaxed text-[#f3efe6] placeholder:text-[#6f8278] focus:outline-none focus:border-emerald-500 resize-none"
            placeholder="輸入你想發在 Threads 的時事觀點..."
          />
          <p className="text-xs text-[#9eb0a5] mt-1.5">
            預期效果：{activeAngle.summaryNote} · 對線機率{' '}
            <span className="font-mono-num text-[#f3efe6]">
              {Math.round(activeAngle.battleChance * 100)}%
            </span>
          </p>
        </div>

        {/* 超大綠色「抗中保台」發文按鈕 */}
        {canAffordStamina ? (
          <button
            type="button"
            onClick={handlePublishClick}
            className="pixel-btn w-full min-h-[54px] py-3.5 px-6 rounded-md bg-emerald-600 hover:bg-emerald-500 border-2 border-emerald-400 text-white font-display font-bold text-lg tracking-wider flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>抗中保台・立即發文（消耗 {actualStaminaCost} 體力）</span>
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3.5 rounded-md bg-[#1f1515] border border-red-800/70">
            <p className="text-xs text-red-200 flex-1">
              體力不足（需要 {actualStaminaCost}，目前 {stamina}）！請先去黑熊商店買冰美式，或先睡覺回血。
            </p>
            <button
              type="button"
              onClick={onRest}
              className="pixel-btn px-4 py-2.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              <span>補眠一天 (+35 體力)</span>
            </button>
          </div>
        )}
      </section>

      {/* 模擬社群牆 Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-base font-bold text-[#f3efe6]">
            你的 Threads 動態牆
          </h3>
          <button
            type="button"
            onClick={onStartBattle}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 py-1.5 px-2 cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>主動海巡對線</span>
          </button>
        </div>

        {posts.map((post) => (
          <article
            key={post.id}
            className="temple-panel rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[#9eb0a5]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-[#f3efe6] truncate">{playerHandle}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{post.issueTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 shrink-0">{post.angleLabel}</span>
              </div>
              <span className="font-mono-num shrink-0">{post.timestamp}</span>
            </div>

            <p className="text-sm leading-relaxed text-[#f3efe6] whitespace-pre-line">
              {post.content}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#223129] text-xs text-[#9eb0a5] font-mono-num">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 text-[#dce5df]">
                  <Heart className="w-3.5 h-3.5 text-red-400" />
                  {post.likes.toLocaleString()}
                </span>
                <span className="flex items-center gap-1 text-[#dce5df]">
                  <Repeat2 className="w-3.5 h-3.5 text-emerald-400" />
                  {post.reposts.toLocaleString()}
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Coins className="w-3.5 h-3.5" />
                  +NT${post.donations.toLocaleString()}
                </span>
              </div>
              <span>觸及 {post.reach.toLocaleString()}</span>
            </div>

            {/* 留言串 */}
            {post.comments.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#1e2c24]">
                {post.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start justify-between gap-3 text-xs py-1.5 px-2.5 rounded bg-[#101613]"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#8fa297]">
                        <span className="font-bold text-[#dce5df]">{comment.author}</span>
                        <span>{comment.handle}</span>
                      </div>
                      <p className="text-[#dce5df] leading-relaxed">{comment.text}</p>
                    </div>
                    {comment.stance === 'opponent' && (
                      <button
                        type="button"
                        onClick={onStartBattle}
                        className="shrink-0 px-2.5 py-1.5 rounded bg-red-900/60 hover:bg-red-800 border border-red-600/60 text-red-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>開戰</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
