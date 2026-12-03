import { useEffect, useState } from 'react';
import { Radio, Flame, CheckCircle2, Clock } from 'lucide-react';
import { CIVIC_ISSUES, GAME_ASSETS, LIVESTREAM_TICKERS } from '../data/gameData';
import { TrelloStatus } from '../types/game';

interface IssueBoardProps {
  issueStatuses: Record<string, TrelloStatus>;
  selectedIssueId: string;
  followers: number;
  onSelectIssue: (issueId: string) => void;
}

const STATUS_META: Record<TrelloStatus, { label: string; textClass: string }> = {
  hot: { label: '熱議中', textClass: 'text-emerald-400' },
  todo: { label: '待發酵', textClass: 'text-amber-400' },
  done: { label: '已收割', textClass: 'text-[#8c9d93]' },
};

export function IssueBoard({
  issueStatuses,
  selectedIssueId,
  followers,
  onSelectIssue,
}: IssueBoardProps) {
  const [tickerIdx, setTickerIdx] = useState(0);
  const [liveViewers, setLiveViewers] = useState(14280);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % LIVESTREAM_TICKERS.length);
      setLiveViewers((prev) => prev + Math.floor(Math.random() * 140 - 60));
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const hotIssues = CIVIC_ISSUES.filter((i) => issueStatuses[i.id] === 'hot');
  const todoIssues = CIVIC_ISSUES.filter((i) => issueStatuses[i.id] === 'todo');
  const doneIssues = CIVIC_ISSUES.filter((i) => issueStatuses[i.id] === 'done');

  const renderIssueCard = (issue: (typeof CIVIC_ISSUES)[number]) => {
    const isSelected = issue.id === selectedIssueId;
    const status = issueStatuses[issue.id] || 'todo';
    const meta = STATUS_META[status];

    return (
      <button
        key={issue.id}
        type="button"
        onClick={() => onSelectIssue(issue.id)}
        className={`w-full text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
          isSelected
            ? 'bg-[#1c2c23] border-emerald-500 text-[#f3efe6]'
            : 'bg-[#141c18] border-[#26362e] text-[#dce5df] hover:border-[#3c5749] hover:bg-[#19241e]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
          <span className="text-[#9eb0a5]">
            {issue.tag} · 熱度 {'★'.repeat(issue.heatLevel)}
          </span>
          <span className={`font-medium shrink-0 ${meta.textClass}`}>
            {meta.label}
          </span>
        </div>
        <h4 className="font-bold text-sm leading-snug text-[#f3efe6] mb-1">
          {issue.title}
        </h4>
        <p className="text-xs leading-relaxed text-[#9eb0a5] line-clamp-2">
          {issue.brief}
        </p>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* 即時立院直播小窗 */}
      <section className="temple-panel rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-[#26362e] flex items-center justify-between bg-[#101713]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#f3efe6]">
            <Radio className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span>立法院青島東即時直播</span>
          </div>
          <span className="text-xs font-mono-num text-[#a6b4ac]">
            {Math.max(8200, liveViewers + Math.floor(followers * 0.4)).toLocaleString()} 人觀看
          </span>
        </div>

        <div className="relative aspect-video bg-[#0b100d] overflow-hidden">
          <img
            src={GAME_ASSETS.legislativeLive}
            alt="立法院青島東路夜間集結像素畫面"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <p className="text-xs font-medium text-[#f3efe6] leading-snug">
              {LIVESTREAM_TICKERS[tickerIdx]}
            </p>
          </div>
        </div>
      </section>

      {/* Trello 風格議題任務板 */}
      <section className="temple-panel rounded-lg p-4">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#26362e]">
          <div>
            <h2 className="font-display text-base font-bold text-[#f3efe6]">
              時事議題任務板
            </h2>
            <p className="text-xs text-[#9eb0a5] mt-0.5">
              點選議題切入 Threads 發文攻防
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#9eb0a5]">
            共 {CIVIC_ISSUES.length} 案
          </span>
        </div>

        <div className="space-y-4">
          {hotIssues.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <Flame className="w-3.5 h-3.5" />
                <span>熱議中 ({hotIssues.length})</span>
              </div>
              <div className="space-y-2">{hotIssues.map(renderIssueCard)}</div>
            </div>
          )}

          {todoIssues.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                <Clock className="w-3.5 h-3.5" />
                <span>待發酵 ({todoIssues.length})</span>
              </div>
              <div className="space-y-2">{todoIssues.map(renderIssueCard)}</div>
            </div>
          )}

          {doneIssues.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#9eb0a5]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>已收割 ({doneIssues.length})</span>
              </div>
              <div className="space-y-2">{doneIssues.map(renderIssueCard)}</div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
