import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView, type ApiState } from './ApiStateView.js';

type Team = { name: string; mascot?: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const [state, setState] = useState<ApiState<TeamsResponse>>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<TeamsResponse>('/api/teams')
      .then((data) => { if (active) setState({ status: 'success', data }); })
      .catch((error: unknown) => { if (active) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unable to load data' }); });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      <ApiStateView state={state} loadingLabel="Loading teams…" errorLabel="Unable to load teams.">
        {(data) =>
          data.teams.length === 0 ? (
            <p role="status">No teams yet.</p>
          ) : (
            <ul className="list-unstyled mb-0">
              {data.teams.map((team, index) => (
                <li key={index}>{team.name} · {team.members.length} member(s)</li>
              ))}
            </ul>
          )
        }
      </ApiStateView>
    </CapabilityCard>
  );
}
