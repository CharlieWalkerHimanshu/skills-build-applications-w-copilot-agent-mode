import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView } from './ApiStateView.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Activity = { type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const state = useApiResource<ActivitiesResponse>('/api/activities');
  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      <ApiStateView state={state} loadingLabel="Loading activities…" errorLabel="Unable to load activities.">
        {(data) =>
          data.activities.length === 0 ? (
            <p role="status">No activities recorded yet.</p>
          ) : (
            <ul className="list-unstyled mb-0">
              {data.activities.map((activity, index) => (
                <li key={index}>{activity.type} · {activity.minutes} min · {activity.points} pts</li>
              ))}
            </ul>
          )
        }
      </ApiStateView>
    </CapabilityCard>
  );
}
