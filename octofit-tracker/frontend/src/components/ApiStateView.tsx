import type { ReactNode } from 'react';

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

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
