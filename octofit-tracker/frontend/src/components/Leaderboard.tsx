import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView } from './ApiStateView.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: Entry[] };

export default function Leaderboard() {
  const state = useApiResource<LeaderboardResponse>('/api/leaderboard');
  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      <ApiStateView state={state} loadingLabel="Loading leaderboard…" errorLabel="Unable to load leaderboard.">
        {(data) =>
          data.leaderboard.length === 0 ? (
            <p role="status">No leaderboard data yet.</p>
          ) : (
            <ol className="mb-0">
              {data.leaderboard.map((entry) => (
                <li key={entry.rank}>{entry.teamName} · {entry.totalPoints} pts</li>
              ))}
            </ol>
          )
        }
      </ApiStateView>
    </CapabilityCard>
  );
}
