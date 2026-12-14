import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AppHeader } from './components/AppHeader/AppHeader';
import { defaultGameId, games, getGame } from './data/games';
import { GamePage } from './pages/GamePage';
import { NotFound } from './pages/NotFound';

function GameRoute() {
  const { gameId } = useParams();
  const game = getGame(gameId);
  return (
    <>
      <AppHeader games={games} currentGameId={game?.id} />
      {/* key: troca de jogo recria a página e zera o estado local (accordions, avisos). */}
      {game ? <GamePage key={game.id} game={game} /> : <NotFound />}
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${defaultGameId}`} replace />} />
      <Route path="/:gameId" element={<GameRoute />} />
    </Routes>
  );
}
