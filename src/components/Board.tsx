import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { COLORS, DIMENSIONS } from '../constants/theme';
import { createInitialState, makeMove, isInPlayerTerritory, GameState } from '../logic/gameLogic';
import Pit from './Pit';

const Board = () => {
  const [game, setGame] = useState<GameState>(createInitialState());

  const [isAnimating, setIsAnimating] = useState(false);

  const handlePitPress = async (index: number) => {
    if (isAnimating) return;
    
    const result = makeMove(game, index);
    if (result.steps.length === 0) return;

    setIsAnimating(true);
    
    // Animate through each step
    for (const step of result.steps) {
      setGame(step);
      // Wait for a small delay between seeds
      await new Promise(resolve => setTimeout(() => resolve(null), 300));
    }

    setGame(result.finalState);
    setIsAnimating(false);
  };

  const resetGame = () => {
    setGame(createInitialState());
  };

  const renderRow = (playerIndices: number[]) => {
    return (
      <View style={styles.row}>
        {playerIndices.map((index) => {
          const canPlay = !game.gameOver && 
                         game.currentPlayer === (index < 7 ? 0 : 1) && 
                         game.board[index] > 0;
          return (
            <Pit
              key={index}
              count={game.board[index]}
              onPress={() => handlePitPress(index)}
              isActive={game.animatingPit === index}
              canPlay={canPlay && !isAnimating}
              label={`${index < 7 ? 'N' : 'S'}${index % 7 + 1}`}
            />
          );
        })}
      </View>
    );
  };

  // North row: 0 to 6 (Left to Right)
  // South row: 13 to 7 (Left to Right from perspective of North? No, indices 7 8 9 10 11 12 13)
  // Wait, indices:
  // North: 0 1 2 3 4 5 6
  // South: 13 12 11 10 9 8 7
  // This way 0 is above 13, 6 is above 7.
  const northIndices = [0, 1, 2, 3, 4, 5, 6];
  const southIndices = [13, 12, 11, 10, 9, 8, 7];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>SONGO</Text>
          <Text style={[styles.status, game.gameOver && styles.gameOverText]}>
            {game.message}
          </Text>
        </View>

        <View style={styles.scoreBoard}>
          <View style={styles.playerScore}>
            <Text style={styles.playerName}>Nord (Joueur 1)</Text>
            <Text style={styles.scoreValue}>{game.scores[0]}</Text>
          </View>
          <View style={styles.scoreDivider} />
          <View style={styles.playerScore}>
            <Text style={styles.playerName}>Sud (Joueur 2)</Text>
            <Text style={styles.scoreValue}>{game.scores[1]}</Text>
          </View>
        </View>

        <View style={styles.boardContainer}>
          <View style={styles.board}>
            {renderRow(northIndices)}
            <View style={styles.centerLine} />
            {renderRow(southIndices)}
          </View>
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
          <Text style={styles.resetButtonText}>Nouvelle Partie</Text>
        </TouchableOpacity>
        
        <View style={styles.guide}>
          <Text style={styles.guideTitle}>Règles rapides :</Text>
          <Text style={styles.guideText}>• capture si 2, 3 ou 4 graines chez l'adversaire.</Text>
          <Text style={styles.guideText}>• Gagnez 40 graines pour l'emporter.</Text>
          <Text style={styles.guideText}>• Nourrissez l'adversaire s'il a faim !</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoText}>Inspiré par le jeu de Songo (Aire Ekang)</Text>
          <Text style={styles.infoSubText}>Source: Serge MBARGA OWONA / Club Awalé</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // ... existing styles ...
  infoSection: {
    marginTop: 30,
    alignItems: 'center',
    opacity: 0.5,
  },
  infoText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: 'bold',
  },
  infoSubText: {
    color: COLORS.text,
    fontSize: 8,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: COLORS.player1,
    letterSpacing: 10,
    textShadowColor: 'black',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  status: {
    fontSize: 18,
    color: COLORS.text,
    marginTop: 10,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  gameOverText: {
    color: '#FF6347',
    fontSize: 22,
    fontWeight: 'bold',
  },
  scoreBoard: {
    flexDirection: 'row',
    backgroundColor: COLORS.pit,
    borderRadius: 15,
    padding: 20,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: COLORS.board,
    elevation: 10,
  },
  playerScore: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  playerName: {
    color: COLORS.text,
    fontSize: 14,
    opacity: 0.8,
  },
  scoreValue: {
    color: COLORS.player1,
    fontSize: 32,
    fontWeight: 'bold',
  },
  scoreDivider: {
    width: 2,
    backgroundColor: COLORS.board,
    marginHorizontal: 10,
  },
  boardContainer: {
    padding: 10,
    backgroundColor: '#3D2612',
    borderRadius: 20,
    borderWidth: 8,
    borderColor: '#2A1A0C',
    elevation: 20,
  },
  board: {
    backgroundColor: COLORS.board,
    borderRadius: 12,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  centerLine: {
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    marginVertical: 15,
    borderRadius: 2,
  },
  resetButton: {
    marginTop: 40,
    backgroundColor: COLORS.button,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 5,
  },
  resetButtonText: {
    color: COLORS.buttonText,
    fontSize: 18,
    fontWeight: 'bold',
  },
  guide: {
    marginTop: 40,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 10,
    width: '90%',
  },
  guideTitle: {
    color: COLORS.player1,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  guideText: {
    color: COLORS.text,
    fontSize: 12,
    marginBottom: 4,
  }
});

export default Board;
