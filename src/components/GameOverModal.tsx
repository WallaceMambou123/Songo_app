import React, { useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { COLORS } from '../constants/theme';
import { GameState, GameMode } from '../logic/gameLogic';

interface Props {
  game: GameState;
  mode: GameMode;
  aiLevelLabel?: string;
  onReplay: () => void;
  onMenu: () => void;
}

const GameOverModal = ({ game, mode, aiLevelLabel, onReplay, onMenu }: Props) => {
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (game.gameOver) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 55, friction: 7 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [game.gameOver]);

  const p2Name = mode === 'ia' ? `IA${aiLevelLabel ? ` (${aiLevelLabel})` : ''}` : 'Joueur 2';

  const getWinnerText = () => {
    if (game.winner === 'tie') return 'Égalité !';
    if (game.winner === 0) return 'Joueur 1 Gagne !';
    return `${p2Name} Gagne !`;
  };

  const getCrown = () => {
    if (game.winner === 'tie') return '🤝';
    return '🏆';
  };

  return (
    <Modal transparent animationType="fade" visible={game.gameOver}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
          <Text style={styles.crown}>{getCrown()}</Text>
          <Text style={styles.winnerText}>{getWinnerText()}</Text>

          {game.winner !== 'tie' && (
            <Text style={styles.subText}>
              {game.winner === 0 ? 'Victoire du Nord !' : `Victoire du Sud !`}
            </Text>
          )}

          <View style={styles.divider} />

          <View style={styles.scoresRow}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreName}>Joueur 1</Text>
              <Text style={[styles.scoreVal, styles.p1Color]}>{game.scores[0]}</Text>
              <Text style={styles.scoreLabel}>graines</Text>
            </View>
            <Text style={styles.vsText}>vs</Text>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreName}>{p2Name}</Text>
              <Text style={[styles.scoreVal, styles.p2Color]}>{game.scores[1]}</Text>
              <Text style={styles.scoreLabel}>graines</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.buttonsRow}>
            <TouchableOpacity style={styles.replayBtn} onPress={onReplay} activeOpacity={0.85}>
              <Text style={styles.replayBtnText}>REJOUER</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuBtn} onPress={onMenu} activeOpacity={0.8}>
              <Text style={styles.menuBtnText}>MENU</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  card: {
    backgroundColor: COLORS.pit,
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderRadius: 6,
    padding: 36,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 14,
  },
  crown: { fontSize: 52 },
  winnerText: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.gold,
    letterSpacing: 3,
    textAlign: 'center',
  },
  subText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: 'rgba(212,160,23,0.2)',
    borderRadius: 1,
  },
  scoresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    paddingVertical: 6,
  },
  scoreItem: { alignItems: 'center', gap: 2 },
  scoreName: { fontSize: 12, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  scoreVal: { fontSize: 42, fontWeight: '900', lineHeight: 46 },
  scoreLabel: { fontSize: 11, color: COLORS.textMuted, opacity: 0.6 },
  p1Color: { color: COLORS.player1 },
  p2Color: { color: COLORS.player2 },
  vsText: { fontSize: 16, color: COLORS.textMuted, opacity: 0.5, fontStyle: 'italic' },
  buttonsRow: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 6 },
  replayBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: COLORS.gold,
    paddingVertical: 14,
    alignItems: 'center',
  },
  replayBtnText: { color: COLORS.gold, fontSize: 14, fontWeight: '700', letterSpacing: 4 },
  menuBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(212,160,23,0.3)',
    paddingVertical: 14,
    alignItems: 'center',
  },
  menuBtnText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600', letterSpacing: 4 },
});

export default GameOverModal;