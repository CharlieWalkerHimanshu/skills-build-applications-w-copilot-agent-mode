import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView, type ApiState } from './ApiStateView.js';

type Activity = { type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const [state, setState] = useState<ApiState<ActivitiesResponse>>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<ActivitiesResponse>('/api/activities')
      .then((data) => { if (active) setState({ status: 'success', data }); })
      .catch((error: unknown) => { if (active) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unable to load data' }); });
    return () => { active = false; };
  }, []);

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
