import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

interface Props {
  onStart: () => void;
}

const HomeScreen = ({ onStart }: Props) => {
  const titleAnim = useRef(new Animated.Value(0)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;
  const seedsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.spring(titleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.spring(subtitleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.spring(seedsAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.spring(btnAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
    ]).start();
  }, []);

  const titleStyle = {
    opacity: titleAnim,
    transform: [{ translateY: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }],
  };
  const subStyle = {
    opacity: subtitleAnim,
    transform: [{ translateY: subtitleAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  };
  const btnStyle = {
    opacity: btnAnim,
    transform: [{ scale: btnAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
  };
  const seedsStyle = { opacity: seedsAnim };

  return (
    <View style={styles.container}>
      {/* Decorative background circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />
      <View style={[styles.circle, styles.circle3]} />

      <View style={styles.content}>
        <Animated.View style={[styles.logoWrap, titleStyle]}>
          <Text style={styles.title}>SONGO</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>Jeu traditionnel · Aire Ekang</Text>
        </Animated.View>

        <Animated.View style={[styles.seedsRow, seedsStyle]}>
          {[0.3, 0.5, 0.7, 1, 0.7, 0.5, 0.3].map((op, i) => (
            <View key={i} style={[styles.seedDeco, { opacity: op, transform: [{ scale: op === 1 ? 1.4 : 1 }] }]} />
          ))}
        </Animated.View>

        <Animated.View style={subStyle}>
          <Text style={styles.description}>
            Un jeu de stratégie ancestral originaire du Cameroun et de la Guinée Équatoriale.
          </Text>
          <Text style={styles.descHighlight}>
            Semez, capturez, soyez le premier à atteindre 40 graines.
          </Text>
        </Animated.View>

        <Animated.View style={btnStyle}>
          <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.8}>
            <Text style={styles.startBtnText}>COMMENCER</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Inspiré de Serge MBARGA OWONA / Club Awalé</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(212,160,23,0.06)',
  },
  circle1: { width: width * 1.4, height: width * 1.4, top: -width * 0.5, left: -width * 0.2 },
  circle2: { width: width * 1.0, height: width * 1.0, bottom: -width * 0.3, right: -width * 0.2 },
  circle3: { width: width * 0.6, height: width * 0.6, top: '30%', left: '20%', borderColor: 'rgba(212,160,23,0.04)' },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 28,
  },
  logoWrap: { alignItems: 'center', gap: 10 },
  title: {
    fontSize: 72,
    fontWeight: '900',
    color: COLORS.player1,
    letterSpacing: 16,
    textShadowColor: 'rgba(212,160,23,0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  divider: {
    width: 100,
    height: 2,
    backgroundColor: COLORS.gold,
    opacity: 0.5,
    borderRadius: 1,
  },
  subtitle: {
    fontSize: 13,
    letterSpacing: 4,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  seedsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  seedDeco: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.gold,
  },
  description: {
    fontSize: 15,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 6,
  },
  descHighlight: {
    fontSize: 15,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  startBtn: {
    marginTop: 8,
    borderWidth: 2,
    borderColor: COLORS.gold,
    paddingHorizontal: 52,
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  startBtnText: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 6,
  },
  footer: {
    marginTop: 12,
  },
  footerText: {
    fontSize: 10,
    color: COLORS.textMuted,
    opacity: 0.4,
    letterSpacing: 1,
    textAlign: 'center',
  },
});

export default HomeScreen;