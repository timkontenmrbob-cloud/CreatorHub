import { Avatar } from "@/components/ui/avatar";
import type { LeaderboardCreator } from "@/lib/types/leaderboard";
import { formatPoints } from "@/lib/utils";

export function CreatorList({ creators, currentId }: { creators: LeaderboardCreator[]; currentId?: string }) {
  return (
    <ol>
      {creators.map((c) => (
        <li
          key={c.creatorId}
          className={`flex items-center gap-3 sm:gap-4 py-3.5 border-t border-border-subtle first:border-0 ${
            c.creatorId === currentId ? "bg-tint -mx-3 px-3 rounded-2xl border-transparent" : ""
          }`}
        >
          {c.rank <= 3 ? (
            <span className="pita">{c.rank}</span>
          ) : (
            <span className="w-9 shrink-0 text-center font-extrabold text-text-secondary">{c.rank}</span>
          )}
          <span className="hidden sm:block">
            <Avatar name={c.name} src={c.avatar || undefined} size="lg" />
          </span>
          <span className="flex-1 min-w-0">
            <b className="block text-lg leading-tight truncate">{c.name}</b>
            <span className="text-sm text-text-secondary">{formatPoints(c.totalViews)} views</span>
          </span>
          <span className="emas">{formatPoints(c.totalPoints)} Poin</span>
        </li>
      ))}
    </ol>
  );
}
