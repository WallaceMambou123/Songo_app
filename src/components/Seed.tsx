import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS, DIMENSIONS } from '../constants/theme';

const Seed = ({ offset }: { offset: { x: number; y: number } }) => {
  return (
    <View
      style={[
        styles.seed,
        {
          transform: [
            { translateX: offset.x },
            { translateY: offset.y },
          ],
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  seed: {
    width: DIMENSIONS.seedSize,
    height: DIMENSIONS.seedSize,
    borderRadius: DIMENSIONS.seedSize / 2,
    backgroundColor: COLORS.seed,
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 1,
  },
});

export default Seed;