import { Heart, Repeat2, Coins, Swords, MessageSquare } from 'lucide-react';
import { ThreadsPost } from '../types/game';

interface ThreadsFeedProps {
  playerHandle: string;
  posts: ThreadsPost[];
  onStartBattle: () => void;
}

export function ThreadsFeed({ playerHandle, posts, onStartBattle }: ThreadsFeedProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-display text-base font-bold text-[#f3efe6]">你的 Threads 動態牆</h3>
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
        <article key={post.id} className="temple-panel rounded-lg p-4 space-y-3">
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

          <p className="text-sm leading-relaxed text-[#f3efe6] whitespace-pre-line">{post.content}</p>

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
  );
}
