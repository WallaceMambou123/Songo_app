import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { COLORS } from '../constants/theme';
import { AILevel, GameMode } from '../logic/gameLogic';

interface Props {
  onBack: () => void;
  onPlay: (mode: GameMode, level?: AILevel) => void;
}

const ModeScreen = ({ onBack, onPlay }: Props) => {
  const [mode, setMode] = useState<GameMode | null>(null);
  const [level, setLevel] = useState<AILevel | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const levelAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(fadeAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }).start();
  }, []);

  useEffect(() => {
    if (mode === 'ia') {
      Animated.spring(levelAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }).start();
    } else {
      Animated.timing(levelAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [mode]);

  const canPlay = mode === '2p' || (mode === 'ia' && level !== null);

  const handlePlay = () => {
    if (!canPlay || !mode) return;
    onPlay(mode, level ?? undefined);
  };

  const levelStyle = {
    opacity: levelAnim,
    transform: [{ translateY: levelAnim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }],
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Mode de Jeu</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>Choisissez votre adversaire</Text>
        </View>

        {/* Mode Cards */}
        <View style={styles.cardsRow}>
          <TouchableOpacity
            style={[styles.card, mode === 'ia' && styles.cardActive]}
            onPress={() => { setMode('ia'); setLevel(null); }}
            activeOpacity={0.8}
          >
            <Text style={styles.cardIcon}>🤖</Text>
            <Text style={[styles.cardTitle, mode === 'ia' && styles.cardTitleActive]}>Contre l'IA</Text>
            <Text style={styles.cardDesc}>Affrontez l'intelligence artificielle</Text>
            {mode === 'ia' && <View style={styles.cardCheck}><Text style={styles.cardCheckText}>✓</Text></View>}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, mode === '2p' && styles.cardActive]}
            onPress={() => { setMode('2p'); setLevel(null); }}
            activeOpacity={0.8}
          >
            <Text style={styles.cardIcon}>👥</Text>
            <Text style={[styles.cardTitle, mode === '2p' && styles.cardTitleActive]}>2 Joueurs</Text>
            <Text style={styles.cardDesc}>Jouez avec un ami en local</Text>
            {mode === '2p' && <View style={styles.cardCheck}><Text style={styles.cardCheckText}>✓</Text></View>}
          </TouchableOpacity>
        </View>

        {/* Level Selection */}
        <Animated.View style={[styles.levelSection, levelStyle]}>
          <Text style={styles.levelTitle}>Difficulté de l'IA</Text>
          <View style={styles.levelRow}>
            {(['facile', 'normal', 'difficile'] as AILevel[]).map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.levelBtn, level === l && styles.levelBtnActive]}
                onPress={() => setLevel(l)}
                activeOpacity={0.8}
              >
                <Text style={styles.levelIcon}>
                  {l === 'facile' ? '🌱' : l === 'normal' ? '⚔️' : '🔥'}
                </Text>
                <Text style={[styles.levelText, level === l && styles.levelTextActive]}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.playBtn, !canPlay && styles.playBtnDisabled]}
            onPress={handlePlay}
            disabled={!canPlay}
            activeOpacity={0.85}
          >
            <Text style={[styles.playBtnText, !canPlay && styles.playBtnTextDisabled]}>
              JOUER
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>← Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    paddingHorizontal: 24,
    gap: 28,
    alignItems: 'center',
  },
  header: { alignItems: 'center', gap: 8 },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.player1,
    letterSpacing: 6,
    textShadowColor: 'rgba(212,160,23,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  divider: { width: 80, height: 2, backgroundColor: COLORS.gold, opacity: 0.4, borderRadius: 1 },
  subtitle: { fontSize: 14, color: COLORS.textMuted, fontStyle: 'italic', letterSpacing: 1 },

  cardsRow: { flexDirection: 'row', gap: 14, width: '100%' },
  card: {
    flex: 1,
    backgroundColor: COLORS.pit,
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    borderRadius: 4,
    padding: 20,
    alignItems: 'center',
    gap: 6,
    position: 'relative',
  },
  cardActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(212,160,23,0.07)',
  },
  cardIcon: { fontSize: 36 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1 },
  cardTitleActive: { color: COLORS.gold },
  cardDesc: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', opacity: 0.7, lineHeight: 16 },
  cardCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCheckText: { fontSize: 11, color: COLORS.background, fontWeight: '900' },

  levelSection: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    minHeight: 90,
  },
  levelTitle: { fontSize: 12, color: COLORS.textMuted, letterSpacing: 3, textTransform: 'uppercase' },
  levelRow: { flexDirection: 'row', gap: 10, width: '100%' },
  levelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(212,160,23,0.2)',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.pit,
  },
  levelBtnActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(212,160,23,0.08)',
  },
  levelIcon: { fontSize: 22 },
  levelText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600', letterSpacing: 1 },
  levelTextActive: { color: COLORS.gold },

  actions: { width: '100%', alignItems: 'center', gap: 14 },
  playBtn: {
    width: '100%',
    borderWidth: 2,
    borderColor: COLORS.gold,
    paddingVertical: 16,
    alignItems: 'center',
  },
  playBtnDisabled: { borderColor: 'rgba(212,160,23,0.25)' },
  playBtnText: { color: COLORS.gold, fontSize: 18, fontWeight: '700', letterSpacing: 6 },
  playBtnTextDisabled: { color: 'rgba(212,160,23,0.3)' },
  backBtn: { paddingVertical: 8, paddingHorizontal: 20 },
  backBtnText: { color: COLORS.textMuted, fontSize: 14, letterSpacing: 1 },
});

export default ModeScreen;