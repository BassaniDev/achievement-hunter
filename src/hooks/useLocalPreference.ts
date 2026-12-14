import { useCallback, useState } from 'react';

const PREFIX = 'ach-tracker:v1:pref:';

/** Preferência simples de interface salva no localStorage (ex.: esconder spoilers). */
export function useLocalPreference<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });

  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch {
        // Armazenamento indisponível (modo privado): mantém só em memória.
      }
    },
    [key],
  );

  return [value, update];
}
