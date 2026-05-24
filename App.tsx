import React, { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from './src/constants/theme';
import { AILevel, GameMode } from './src/logic/gameLogic';
import HomeScreen from './src/screens/HomeScreen';
import ModeScreen from './src/screens/ModeScreen';
import Board from './src/components/Board';
import { useMusic } from './src/hooks/useMusic';

type Screen = 'home' | 'mode' | 'game';

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [gameMode, setGameMode] = useState<GameMode>('2p');
  const [aiLevel, setAiLevel] = useState<AILevel | undefined>(undefined);
  const { play } = useMusic();

  React.useEffect(() => {
    if (screen === 'game') {
      play('game');
    } else {
      play('menu');
    }
  }, [screen, play]);

  const handleStart = () => setScreen('mode');

  const handlePlay = (mode: GameMode, level?: AILevel) => {
    setGameMode(mode);
    setAiLevel(level);
    setScreen('game');
  };

  const handleMenu = () => setScreen('mode');

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        {screen === 'home' && (
          <HomeScreen onStart={handleStart} />
        )}
        {screen === 'mode' && (
          <ModeScreen
            onBack={() => setScreen('home')}
            onPlay={handlePlay}
          />
        )}
        {screen === 'game' && (
          <Board
            mode={gameMode}
            aiLevel={aiLevel}
            onMenu={handleMenu}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});

export default App;