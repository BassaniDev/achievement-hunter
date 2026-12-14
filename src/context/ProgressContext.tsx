import { createContext, useMemo, type ReactNode } from 'react';
import { createProgressRepository, type ProgressRepository } from '../services/progress';

// eslint-disable-next-line react-refresh/only-export-components
export const ProgressRepositoryContext = createContext<ProgressRepository | null>(null);

interface Props {
  children: ReactNode;
  /** Permite injetar outro repositório (testes, backend). */
  repository?: ProgressRepository;
}

export function ProgressProvider({ children, repository }: Props) {
  const repo = useMemo(() => repository ?? createProgressRepository(), [repository]);
  return (
    <ProgressRepositoryContext.Provider value={repo}>{children}</ProgressRepositoryContext.Provider>
  );
}
