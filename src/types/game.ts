/**
 * Modelo de dados multi-jogo.
 * Um jogo é só dados: adicionar um novo jogo não exige mudar componentes.
 */

export type Difficulty = 'facil' | 'media' | 'dificil';

/** Tom visual de uma tag: `danger` destaca alertas (ex.: Perdível). */
export type TagTone = 'danger' | 'warning' | 'info' | 'neutral' | 'special';

export interface Category {
  id: string;
  label: string;
  /** Texto curto que aparece como dica ao passar o mouse. */
  description?: string;
}

export interface TagDef {
  id: string;
  label: string;
  tone: TagTone;
  description?: string;
}

export interface Achievement {
  /** Slug estável: é a chave do progresso salvo. Nunca mude depois de publicado. */
  id: string;
  /** Nome interno da Steam (ex.: BG3_Quest01). Faz o vínculo com a futura sincronização. */
  steamApiName?: string;
  /** Nome oficial em PT-BR. */
  name: string;
  /** Nome original em inglês. */
  nameEn: string;
  /** Descrição oficial em PT-BR. */
  description: string;
  /** Ícone colorido (desbloqueada). */
  icon?: string;
  /** Ícone cinza (bloqueada). */
  iconLocked?: string;
  /** Conquista oculta na Steam (spoiler). */
  hidden?: boolean;
  /** Id de uma `Category` do jogo. */
  category: string;
  /** Ids de `TagDef` do jogo. */
  tags: string[];
  difficulty: Difficulty;
  /** Pode ser perdida definitivamente na jogada. */
  missable: boolean;
  /** Passo a passo curto. */
  steps: string[];
  /** Dica extra opcional. */
  tips?: string;
}

export interface GameTheme {
  /** Cor de destaque do jogo (CSS). */
  accent: string;
  /** Variante mais clara para brilho e hover. */
  accentSoft?: string;
}

export interface Game {
  id: string;
  name: string;
  steamAppId: number;
  /** Imagem de capa (URL). */
  cover?: string;
  /** Imagem de fundo do cabeçalho (URL). */
  background?: string;
  theme: GameTheme;
  categories: Category[];
  tags: TagDef[];
  achievements: Achievement[];
}

/** Origem de uma marcação: manual ou importada da Steam. */
export type ProgressSource = 'manual' | 'steam';

export interface AchievementProgress {
  unlocked: boolean;
  /** ISO 8601. */
  unlockedAt?: string;
  source: ProgressSource;
}

/** Progresso de um jogo: id da conquista -> progresso. */
export type ProgressState = Record<string, AchievementProgress>;
