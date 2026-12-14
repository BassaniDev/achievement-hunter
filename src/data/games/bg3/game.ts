import type { Achievement, Game } from '../../../types/game';
import achievements from './achievements.json';

const STEAM_CDN = 'https://cdn.cloudflare.steamstatic.com/steam/apps/1086940';

export const bg3: Game = {
  id: 'bg3',
  name: "Baldur's Gate 3",
  steamAppId: 1086940,
  cover: `${STEAM_CDN}/header.jpg`,
  background: `${STEAM_CDN}/library_hero.jpg`,
  theme: { accent: '#d4a64a', accentSoft: '#f3d58a' },
  categories: [
    { id: 'ato1', label: 'Ato 1', description: 'Prólogo no nautiloide e Ato 1' },
    { id: 'ato2', label: 'Ato 2', description: 'Terras Amaldiçoadas pela Sombra' },
    { id: 'ato3', label: 'Ato 3', description: "Rivington e Baldur's Gate" },
    { id: 'historia', label: 'História e finais', description: 'Progresso da campanha e finais' },
    { id: 'companheiros', label: 'Companheiros', description: 'Missões, romances e interações com companheiros' },
    { id: 'geral', label: 'Geral', description: 'Feitas em qualquer ato ou acumuladas ao longo da jogada' },
    { id: 'dificuldade', label: 'Dificuldade', description: 'Exigem zerar em uma dificuldade específica' },
  ],
  tags: [
    { id: 'perdivel', label: 'Perdível', tone: 'danger', description: 'Pode ser perdida definitivamente na jogada atual' },
    { id: 'modo-honra', label: 'Modo Honra', tone: 'special', description: 'Exige zerar no Modo Honra' },
    { id: 'tatico', label: 'Estrategista', tone: 'warning', description: 'Exige zerar no Estrategista ou acima' },
    { id: 'dark-urge', label: 'Dark Urge', tone: 'special', description: 'Exige a origem Impulso Sombrio (Dark Urge)' },
    { id: 'outra-jogada', label: 'Outra jogada', tone: 'warning', description: 'Normalmente exige uma jogada separada' },
    { id: 'final', label: 'Final', tone: 'info', description: 'Ligada a um final do jogo' },
    { id: 'salve-antes', label: 'Salve antes', tone: 'info', description: 'Faça um save manual: dá para recarregar e pegar outras' },
    { id: 'romance', label: 'Romance', tone: 'special', description: 'Exige romance com um personagem' },
    { id: 'cumulativa', label: 'Cumulativa', tone: 'neutral', description: 'Contador que acumula ao longo da mesma jogada' },
  ],
  achievements: achievements as Achievement[],
};
