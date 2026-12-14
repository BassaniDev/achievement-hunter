import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { storageKey } from '../services/progress/LocalStorageProgressRepository';

function renderApp(path = '/bg3') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </MemoryRouter>,
  );
}

describe('GamePage', () => {
  it('marcar uma conquista atualiza o progresso e salva', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByText(/concluídas/)).toHaveTextContent('0/54 concluídas — 0%');

    const card = screen.getByRole('article', { name: /Descida de Avernus/ });
    await user.click(within(card).getByRole('checkbox'));

    expect(screen.getByText(/concluídas —/)).toHaveTextContent('1/54 concluídas — 1%');
    const saved = JSON.parse(window.localStorage.getItem(storageKey('bg3')) ?? '{}');
    expect(saved['descent-from-avernus']).toMatchObject({ unlocked: true, source: 'manual' });
  });

  it('carrega o progresso salvo e filtra as faltantes', async () => {
    window.localStorage.setItem(
      storageKey('bg3'),
      JSON.stringify({ 'descent-from-avernus': { unlocked: true, source: 'manual' } }),
    );
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByText(/concluídas —/)).toHaveTextContent('1/54');
    await user.click(screen.getByRole('radio', { name: /Faltantes/ }));
    expect(screen.queryByRole('article', { name: /Descida de Avernus/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(53);
  });

  it('busca instantânea e accordion com o passo a passo', async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText(/concluídas —/);

    await user.type(screen.getByRole('searchbox'), 'foehammer');
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(1);

    const toggle = within(cards[0]).getByRole('button', { name: /Como desbloquear/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(within(cards[0]).getByText(/Modo Honra: um único save/)).toBeVisible();
  });

  it('mostra "não encontrado" para jogo inexistente', () => {
    renderApp('/nao-existe');
    expect(screen.getByText('Jogo não encontrado')).toBeInTheDocument();
  });
});
