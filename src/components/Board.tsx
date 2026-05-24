import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity,
  ScrollView, SafeAreaView, Animated,
} from 'react-native';
import { COLORS, DIMENSIONS } from '../constants/theme';
import {
  createInitialState, makeMove, isInPlayerTerritory,
  GameState, GameMode, AILevel, getAIMove,
} from '../logic/gameLogic';
import Pit from './Pit';
import GameOverModal from './GameOverModal';

interface Props {
  mode: GameMode;
  aiLevel?: AILevel;
  onMenu: () => void;
}

const Board = ({ mode, aiLevel, onMenu }: Props) => {
  const [game, setGame] = useState<GameState>(createInitialState());
  const [isAnimating, setIsAnimating] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(headerAnim, {
      toValue: 1, useNativeDriver: true, tension: 50, friction: 8,
    }).start();
  }, []);

  // AI trigger
  useEffect(() => {
    if (mode === 'ia' && game.currentPlayer === 1 && !game.gameOver && !isAnimating) {
      const timer = setTimeout(() => {
        const aiIdx = getAIMove(game, aiLevel ?? 'normal');
        if (aiIdx >= 0) executeMove(game, aiIdx);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [game.currentPlayer, isAnimating, game.gameOver]);

  const executeMove = async (currentGame: GameState, index: number) => {
    if (isAnimating) return;
    const result = makeMove(currentGame, index);
    if (result.steps.length === 0) return;

    setIsAnimating(true);
    for (const step of result.steps) {
      setGame({ ...step });
      await new Promise<void>(res => setTimeout(res, 240));
    }
    setGame(result.finalState);
    setIsAnimating(false);
  };

  const handlePitPress = (index: number) => {
    if (isAnimating || game.gameOver) return;
    if (mode === 'ia' && game.currentPlayer === 1) return;
    executeMove(game, index);
  };

  const resetGame = () => {
    setGame(createInitialState());
    setIsAnimating(false);
  };

  const p1Progress = Math.min(100, Math.round((game.scores[0] / 40) * 100));
  const p2Progress = Math.min(100, Math.round((game.scores[1] / 40) * 100));

  const p2Name = mode === 'ia'
    ? `IA (${aiLevel ?? 'normal'})`
    : 'Joueur 2';

  const renderRow = (indices: number[], player: 0 | 1) => (
    <View style={styles.row}>
      {indices.map((index) => {
        const canPlay =
          !game.gameOver &&
          !isAnimating &&
          game.currentPlayer === player &&
          game.board[index] > 0 &&
          !(mode === 'ia' && player === 1);

        return (
          <Pit
            key={index}
            count={game.board[index]}
            onPress={() => handlePitPress(index)}
            isActive={game.animatingPit === index}
            canPlay={canPlay}
            label={`${index < 7 ? 'N' : 'S'}${(index % 7) + 1}`}
          />
        );
      })}
    </View>
  );

  const northIndices = [0, 1, 2, 3, 4, 5, 6];
  const southIndices = [13, 12, 11, 10, 9, 8, 7];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <Animated.View style={[styles.header, {
          opacity: headerAnim,
          transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
        }]}>
          <Text style={styles.title}>SONGO</Text>
          <Text style={[styles.status, game.gameOver && styles.statusOver]}>
            {game.message}
          </Text>
        </Animated.View>

        {/* Scoreboard */}
        <View style={styles.scoreBoard}>
          {/* Player 1 */}
          <View style={[styles.playerScore, game.currentPlayer === 0 && !game.gameOver && styles.activeScore]}>
            <View style={styles.turnDot}>
              {game.currentPlayer === 0 && !game.gameOver && <View style={[styles.dot, { backgroundColor: COLORS.player1 }]} />}
            </View>
            <Text style={styles.playerName}>Joueur 1 · Nord</Text>
            <Text style={[styles.scoreValue, { color: COLORS.player1 }]}>{game.scores[0]}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${p1Progress}%`, backgroundColor: COLORS.player1 }]} />
            </View>
            <Text style={styles.progressLabel}>{p1Progress}% vers 40</Text>
          </View>

          <View style={styles.scoreMid}>
            <Text style={styles.vsLabel}>vs</Text>
          </View>

          {/* Player 2 / AI */}
          <View style={[styles.playerScore, game.currentPlayer === 1 && !game.gameOver && styles.activeScore]}>
            <View style={styles.turnDot}>
              {game.currentPlayer === 1 && !game.gameOver && <View style={[styles.dot, { backgroundColor: COLORS.player2 }]} />}
            </View>
            <Text style={styles.playerName}>{p2Name} · Sud</Text>
            <Text style={[styles.scoreValue, { color: COLORS.player2 }]}>{game.scores[1]}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${p2Progress}%`, backgroundColor: COLORS.player2 }]} />
            </View>
            <Text style={styles.progressLabel}>{p2Progress}% vers 40</Text>
          </View>
        </View>

        {/* Board */}
        <View style={styles.boardShell}>
          <View style={styles.boardInner}>
            {renderRow(northIndices, 0)}
            <View style={styles.centerLine} />
            {renderRow(southIndices, 1)}
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={resetGame} activeOpacity={0.8}>
            <Text style={styles.actionBtnText}>Nouvelle Partie</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnSecondary]} onPress={onMenu} activeOpacity={0.8}>
            <Text style={[styles.actionBtnText, styles.actionBtnTextSecondary]}>Menu</Text>
          </TouchableOpacity>
        </View>

        {/* Rules */}
        <View style={styles.rules}>
          <Text style={styles.rulesTitle}>RÈGLES RAPIDES</Text>
          <View style={styles.rulesDivider} />
          {[
            'Capture si 2, 3 ou 4 graines chez l\'adversaire',
            'Gagnez 40 graines pour l\'emporter',
            'Nourrissez l\'adversaire s\'il est à court',
            'Moins de 10 graines sur le plateau = fin',
          ].map((rule, i) => (
            <Text key={i} style={styles.ruleText}>· {rule}</Text>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Inspiré par le jeu de Songo (Aire Ekang)</Text>
          <Text style={styles.footerSub}>Source: Serge MBARGA OWONA / Club Awalé</Text>
        </View>
      </ScrollView>

      {/* Game Over Modal */}
      <GameOverModal
        game={game}
        mode={mode}
        aiLevelLabel={aiLevel}
        onReplay={resetGame}
        onMenu={() => { resetGame(); onMenu(); }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { alignItems: 'center', paddingVertical: 30, paddingHorizontal: 12 },

  header: { alignItems: 'center', marginBottom: 24, gap: 8 },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: COLORS.player1,
    letterSpacing: 12,
    textShadowColor: 'rgba(212,160,23,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  status: { fontSize: 15, color: COLORS.textMuted, fontStyle: 'italic', letterSpacing: 0.5 },
  statusOver: { color: '#FF6B6B', fontStyle: 'normal', fontWeight: '700', fontSize: 17 },

  scoreBoard: {
    flexDirection: 'row',
    backgroundColor: COLORS.pit,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 24,
    width: '100%',
    overflow: 'hidden',
  },
  playerScore: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  activeScore: { backgroundColor: 'rgba(212,160,23,0.06)' },
  turnDot: { height: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  playerName: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  scoreValue: { fontSize: 34, fontWeight: '900', lineHeight: 38 },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  progressLabel: { fontSize: 10, color: COLORS.textMuted, opacity: 0.5 },
  scoreMid: { width: 1, backgroundColor: COLORS.cardBorder, alignItems: 'center', justifyContent: 'center' },
  vsLabel: { fontSize: 12, color: COLORS.textMuted, opacity: 0.4, fontStyle: 'italic' },

  boardShell: {
    backgroundColor: '#1A0A03',
    borderRadius: 8,
    borderWidth: 8,
    borderColor: '#140804',
    padding: 4,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    marginBottom: 24,
    width: '100%',
  },
  boardInner: {
    backgroundColor: COLORS.board,
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'center' },
  centerLine: {
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginVertical: 12,
    marginHorizontal: 8,
    borderRadius: 2,
  },

  actions: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  actionBtn: {
    borderWidth: 2,
    borderColor: COLORS.gold,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 2,
  },
  actionBtnSecondary: { borderColor: 'rgba(212,160,23,0.3)' },
  actionBtnText: { color: COLORS.gold, fontSize: 14, fontWeight: '700', letterSpacing: 2 },
  actionBtnTextSecondary: { color: COLORS.textMuted },

  rules: {
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.divider,
    padding: 18,
    gap: 6,
    marginBottom: 24,
  },
  rulesTitle: { fontSize: 11, color: COLORS.gold, letterSpacing: 4, fontWeight: '700', marginBottom: 2 },
  rulesDivider: { height: 1, backgroundColor: COLORS.divider, marginBottom: 4 },
  ruleText: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },

  footer: { alignItems: 'center', gap: 3, opacity: 0.35, marginBottom: 10 },
  footerText: { fontSize: 10, color: COLORS.text, fontWeight: '600', letterSpacing: 0.5 },
  footerSub: { fontSize: 9, color: COLORS.textMuted },
});

export default Board;