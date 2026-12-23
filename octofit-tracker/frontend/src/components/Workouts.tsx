import { CapabilityCard } from './CapabilityCard.js';
import { ApiStateView } from './ApiStateView.js';
import { useApiResource } from '../hooks/useApiResource.js';

type Suggestion = { title: string; reason?: string; focus?: string; minutes?: number; difficulty?: string };
type SuggestionsResponse = { suggestions: Suggestion[] };

// Prototype has no user picker yet, so suggestions are scoped to the seeded demo user.
const SEEDED_USER_EMAIL = 'mona@example.com';

export default function Workouts() {
  const state = useApiResource<SuggestionsResponse>(`/api/workouts/suggestions/${encodeURIComponent(SEEDED_USER_EMAIL)}`);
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
