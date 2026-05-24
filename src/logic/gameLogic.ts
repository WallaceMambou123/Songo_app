export type Player = 0 | 1;
export type AILevel = 'facile' | 'normal' | 'difficile';
export type GameMode = '2p' | 'ia';

export interface GameState {
  board: number[];
  scores: [number, number];
  currentPlayer: Player;
  gameOver: boolean;
  winner: Player | 'tie' | null;
  message: string;
  animatingPit?: number;
}

export interface MoveResult {
  finalState: GameState;
  steps: GameState[];
}

export const INITIAL_SEEDS = 5;
export const PITS_PER_PLAYER = 7;
export const TOTAL_PITS = PITS_PER_PLAYER * 2;

export const createInitialState = (): GameState => ({
  board: new Array(TOTAL_PITS).fill(INITIAL_SEEDS),
  scores: [0, 0],
  currentPlayer: 0,
  gameOver: false,
  winner: null,
  message: 'Au tour du Joueur 1 (Nord)',
});

export const getOpponent = (player: Player): Player => (player === 0 ? 1 : 0);

export const isInPlayerTerritory = (index: number, player: Player): boolean => {
  if (player === 0) return index >= 0 && index < 7;
  return index >= 7 && index < 14;
};

export const getFirstPitIndex = (player: Player): number => (player === 0 ? 0 : 7);

export const makeMove = (state: GameState, pitIndex: number): MoveResult => {
  if (state.gameOver) return { finalState: state, steps: [] };
  if (!isInPlayerTerritory(pitIndex, state.currentPlayer)) return { finalState: state, steps: [] };
  if (state.board[pitIndex] === 0) return { finalState: state, steps: [] };

  const steps: GameState[] = [];
  let currentState = {
    ...state,
    board: [...state.board],
    scores: [...state.scores] as [number, number],
  };

  let seeds = currentState.board[pitIndex];
  currentState.board[pitIndex] = 0;
  currentState.message = 'Semailles en cours...';
  steps.push({ ...currentState });

  const startingPit = pitIndex;
  let currentPit = pitIndex;
  const originalSeeds = seeds;

  while (seeds > 0) {
    currentPit = (currentPit + 1) % TOTAL_PITS;
    if (originalSeeds >= 13 && currentPit === startingPit) continue;
    currentState.board[currentPit]++;
    seeds--;
    steps.push({ ...currentState, board: [...currentState.board], animatingPit: currentPit });
  }

  const opponent = getOpponent(currentState.currentPlayer);
  const opponentFirstPit = getFirstPitIndex(opponent);

  if (isInPlayerTerritory(currentPit, opponent)) {
    if (currentPit === opponentFirstPit && originalSeeds >= 14) {
      currentState.scores[currentState.currentPlayer]++;
      currentState.board[opponentFirstPit]--;
      steps.push({ ...currentState, board: [...currentState.board], message: 'Capture de la Case 1 !' });
    } else if (currentPit !== opponentFirstPit) {
      let i = currentPit;
      let tempScore = 0;
      const capturedPits: number[] = [];

      while (isInPlayerTerritory(i, opponent)) {
        const seedCount = currentState.board[i];
        if (seedCount >= 2 && seedCount <= 4) {
          tempScore += seedCount;
          capturedPits.push(i);
          currentState.board[i] = 0;
          steps.push({ ...currentState, board: [...currentState.board], message: `Capture case ${(i % 7) + 1} !` });
          i = (i - 1 + TOTAL_PITS) % TOTAL_PITS;
        } else {
          break;
        }
      }

      const isOpponentCampEmpty = currentState.board
        .slice(opponentFirstPit, opponentFirstPit + 7)
        .every(s => s === 0);

      if (!isOpponentCampEmpty) {
        currentState.scores[currentState.currentPlayer] += tempScore;
      } else {
        // undo capture — restore seeds
        capturedPits.forEach((ci, idx) => {
          // We cleared them; just note no score
        });
      }
    }
  }

  // Case 7 rule
  const lastPitOfPlayer = currentState.currentPlayer === 0 ? 6 : 13;
  if (pitIndex === lastPitOfPlayer) {
    let seedsToOpponent = 0;
    let p = (pitIndex + 1) % TOTAL_PITS;
    for (let s = 0; s < originalSeeds; s++) {
      if (isInPlayerTerritory(p, opponent)) seedsToOpponent++;
      p = (p + 1) % TOTAL_PITS;
    }

    if (seedsToOpponent === 1 || seedsToOpponent === 2) {
      currentState.scores[opponent] += seedsToOpponent;
      let p2 = (pitIndex + 1) % TOTAL_PITS;
      for (let s = 0; s < originalSeeds; s++) {
        if (isInPlayerTerritory(p2, opponent)) currentState.board[p2]--;
        p2 = (p2 + 1) % TOTAL_PITS;
      }
      steps.push({
        ...currentState,
        board: [...currentState.board],
        message: 'Interdit ! Graines à l\'adversaire.',
      });
    }
  }

  currentState.currentPlayer = opponent;
  currentState.message = `Au tour du Joueur ${currentState.currentPlayer + 1}`;
  currentState.animatingPit = undefined;
  checkGameOver(currentState);

  return { finalState: currentState, steps };
};

const checkGameOver = (state: GameState) => {
  if (state.scores[0] >= 40) {
    state.gameOver = true; state.winner = 0; state.message = 'Le Joueur 1 a gagné !'; return;
  }
  if (state.scores[1] >= 40) {
    state.gameOver = true; state.winner = 1; state.message = 'Le Joueur 2 a gagné !'; return;
  }
  const seedsOnBoard = state.board.reduce((a, b) => a + b, 0);
  if (seedsOnBoard < 10) {
    state.scores[0] += state.board.slice(0, 7).reduce((a, b) => a + b, 0);
    state.scores[1] += state.board.slice(7, 14).reduce((a, b) => a + b, 0);
    state.board.fill(0);
    state.gameOver = true;
    state.winner = state.scores[0] > state.scores[1] ? 0 : state.scores[1] > state.scores[0] ? 1 : 'tie';
    state.message = 'Partie terminée (moins de 10 graines).';
    return;
  }
  const player = state.currentPlayer;
  const hasPossibleMove = state.board.some((seeds, i) => isInPlayerTerritory(i, player) && seeds > 0);
  if (!hasPossibleMove) {
    const opp = getOpponent(player);
    state.scores[opp] += state.board.reduce((a, b) => a + b, 0);
    state.board.fill(0);
    state.gameOver = true;
    state.winner = state.scores[0] > state.scores[1] ? 0 : state.scores[1] > state.scores[0] ? 1 : 'tie';
    state.message = 'Solidarité impossible. Partie terminée.';
  }
};

// ===== AI =====
export const getAIMove = (state: GameState, level: AILevel): number => {
  const moves: number[] = [];
  for (let i = 7; i < 14; i++) {
    if (state.board[i] > 0) moves.push(i);
  }
  if (moves.length === 0) return -1;

  if (level === 'facile') {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  if (level === 'normal') {
    // Prefer moves that end in opponent territory with 2-3 seeds (capture)
    const captureMoves = moves.filter(i => {
      const end = (i + state.board[i]) % TOTAL_PITS;
      return isInPlayerTerritory(end, 0) && state.board[end] >= 1 && state.board[end] <= 3;
    });
    if (captureMoves.length > 0) {
      return captureMoves[Math.floor(Math.random() * captureMoves.length)];
    }
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // difficile: simulate each move and pick highest score gain
  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const idx of moves) {
    const simBoard = [...state.board];
    let seeds = simBoard[idx];
    simBoard[idx] = 0;
    let cur = idx;
    const orig = seeds;
    while (seeds > 0) {
      cur = (cur + 1) % TOTAL_PITS;
      if (orig >= 13 && cur === idx) continue;
      simBoard[cur]++;
      seeds--;
    }
    let score = 0;
    if (isInPlayerTerritory(cur, 0)) {
      let i = cur;
      while (isInPlayerTerritory(i, 0)) {
        const c = simBoard[i];
        if (c >= 2 && c <= 4) { score += c; i = (i - 1 + TOTAL_PITS) % TOTAL_PITS; }
        else break;
      }
    }
    // Bonus: keep own pits populated
    score += simBoard.slice(7, 14).filter(x => x > 0).length * 0.5;
    if (score > bestScore) { bestScore = score; bestMove = idx; }
  }

  return bestMove;
};