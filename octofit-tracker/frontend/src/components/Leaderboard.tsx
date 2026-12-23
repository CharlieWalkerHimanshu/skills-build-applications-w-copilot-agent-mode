import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView, type ApiState } from './ApiStateView.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: Entry[] };

export default function Leaderboard() {
  const [state, setState] = useState<ApiState<LeaderboardResponse>>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<LeaderboardResponse>('/api/leaderboard')
      .then((data) => { if (active) setState({ status: 'success', data }); })
      .catch((error: unknown) => { if (active) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unable to load data' }); });
    return () => { active = false; };
  }, []);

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
