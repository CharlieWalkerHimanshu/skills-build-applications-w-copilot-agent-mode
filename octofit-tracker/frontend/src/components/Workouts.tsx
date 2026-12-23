import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView, type ApiState } from './ApiStateView.js';

type Suggestion = { title: string; reason?: string; focus?: string; minutes?: number; difficulty?: string };
type SuggestionsResponse = { suggestions: Suggestion[] };

// Prototype has no user picker yet, so suggestions are scoped to the seeded demo user.
const SEEDED_USER_EMAIL = 'mona@example.com';

export default function Workouts() {
  const [state, setState] = useState<ApiState<SuggestionsResponse>>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<SuggestionsResponse>(`/api/workouts/suggestions/${encodeURIComponent(SEEDED_USER_EMAIL)}`)
      .then((data) => { if (active) setState({ status: 'success', data }); })
      .catch((error: unknown) => { if (active) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unable to load data' }); });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      <ApiStateView state={state} loadingLabel="Loading workout suggestions…" errorLabel="Unable to load workout suggestions.">
        {(data) =>
          data.suggestions.length === 0 ? (
            <p role="status">No workout suggestions yet.</p>
          ) : (
            <ul className="list-unstyled mb-0">
              {data.suggestions.map((suggestion, index) => (
                <li key={index}><strong>{suggestion.title}</strong>{suggestion.reason ? ` — ${suggestion.reason}` : null}</li>
              ))}
            </ul>
          )
        }
      </ApiStateView>
    </CapabilityCard>
  );
}
