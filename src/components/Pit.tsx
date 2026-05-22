import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  const seedOffsets = useMemo(() => {
    return Array.from({ length: Math.min(count, 15) }).map((_, i) => {
      // Random-ish position within the pit
      const angle = (i / 15) * Math.PI * 2 + Math.random() * 0.5;
      const dist = Math.random() * (DIMENSIONS.pitSize / 4);
      return {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      };
    });
  }, [count]);

  return (
    <View style={styles.outerContainer}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[
          styles.container,
          isActive && styles.activePit,
          canPlay && styles.playablePit,
          isActive && { transform: [{ scale: 1.2 }] },
        ]}
        onPress={onPress}
        disabled={!canPlay}
      >
        <View style={styles.pitHole}>
          {seedOffsets.map((offset, i) => (
            <Seed key={i} offset={offset} />
          ))}
        </View>
        <Text style={styles.countText}>{count}</Text>
      </TouchableOpacity>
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
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
  },
  pitHole: {
    width: '80%',
    height: '80%',
    borderRadius: DIMENSIONS.pitSize,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  activePit: {
    borderColor: COLORS.player1,
    borderWidth: 2,
  },
  playablePit: {
    backgroundColor: COLORS.pitHighlight,
    transform: [{ scale: 1.05 }],
  },
  countText: {
    position: 'absolute',
    bottom: -20,
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 14,
  },
  label: {
    color: COLORS.text,
    fontSize: 10,
    marginBottom: 4,
    opacity: 0.6,
  }
});

export default Pit;
