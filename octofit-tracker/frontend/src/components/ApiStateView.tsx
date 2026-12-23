import type { ReactNode } from 'react';
import type { ApiState } from '../hooks/useApiResource.js';

type Props<T> = {
  state: ApiState<T>;
  loadingLabel: string;
  errorLabel: string;
  children: (data: T) => ReactNode;
};

// Keeps loading/error presentation consistent across every capability route.
export function ApiStateView<T>({ state, loadingLabel, errorLabel, children }: Props<T>) {
  if (state.status === 'loading') return <p role="status">{loadingLabel}</p>;
  if (state.status === 'error') return <p role="alert">{errorLabel}</p>;
  return <>{children(state.data)}</>;
}
