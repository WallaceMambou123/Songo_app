import React, { useMemo, useRef, useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Animated } from 'react-native';
import { COLORS, DIMENSIONS } from '../constants/theme';
import Seed from './Seed';

interface PitProps {
  count: number;
  onPress: () => void;
  isActive: boolean;
  canPlay: boolean;
  label?: string;
}

const Pit = ({ count, onPress, isActive, canPlay, label }: PitProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.4, duration: 300, useNativeDriver: true }),
        ]),
      ).start();
    } else {
      glowAnim.stopAnimation();
      glowAnim.setValue(0);
    }
  }, [isActive]);

  const seedOffsets = useMemo(() => {
    return Array.from({ length: Math.min(count, 14) }).map((_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const dist = Math.random() * (DIMENSIONS.pitSize / 5);
      return {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      };
    });
  }, [count]);

  const handlePressIn = () => {
    if (!canPlay) return;
    Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true, speed: 40 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30 }).start();
  };

  return (
    <View style={styles.outerContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[
            styles.container,
            canPlay && styles.playablePit,
            isActive && styles.activePit,
          ]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={!canPlay}
          activeOpacity={1}
        >
          <View style={styles.pitHole}>
            {seedOffsets.map((offset, i) => (
              <Seed key={i} offset={offset} />
            ))}
          </View>
          <Text style={[styles.countText, canPlay && styles.countTextActive]}>
            {count}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    alignItems: 'center',
    margin: DIMENSIONS.pitMargin,
  },
  container: {
    width: DIMENSIONS.pitSize,
    height: DIMENSIONS.pitSize,
    borderRadius: DIMENSIONS.pitSize / 2,
    backgroundColor: COLORS.pit,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  pitHole: {
    width: '75%',
    height: '75%',
    borderRadius: DIMENSIONS.pitSize,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  activePit: {
    borderColor: COLORS.gold,
    elevation: 10,
    shadowColor: COLORS.gold,
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  playablePit: {
    backgroundColor: COLORS.pitHighlight,
    borderColor: 'rgba(212,160,23,0.45)',
  },
  countText: {
    position: 'absolute',
    bottom: -22,
    color: COLORS.textMuted,
    fontWeight: '600',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  countTextActive: {
    color: COLORS.gold,
    fontWeight: '700',
  },
  label: {
    color: COLORS.text,
    fontSize: 9,
    marginBottom: 5,
    opacity: 0.45,
    letterSpacing: 1,
  },
});

export default Pit;