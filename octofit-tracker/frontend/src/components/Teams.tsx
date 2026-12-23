import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView } from './ApiStateView.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Team = { name: string; mascot?: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const state = useApiResource<TeamsResponse>('/api/teams');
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
