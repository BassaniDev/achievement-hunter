import { Link } from 'react-router-dom';
import { defaultGameId } from '../data/games';

export function NotFound() {
  return (
    <main className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'var(--font-display)' }}>Jogo não encontrado</h1>
      <p style={{ color: 'var(--text-muted)' }}>Esse jogo ainda não foi adicionado ao guia.</p>
      <Link to={`/${defaultGameId}`}>Voltar para a lista de jogos</Link>
    </main>
  );
}
