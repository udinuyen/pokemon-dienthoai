// app/quiz.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';

const QuizGame = () => {
  const [pokemonList, setPokemonList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    fetchPokemon();
  }, []);

  const fetchPokemon = async () => {
    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=50');
    const data = await res.json();
    const detailed = await Promise.all(
      data.results.map(async (p) => {
        const res2 = await fetch(p.url);
        const details = await res2.json();
        return {
          id: details.id,
          name: p.name,
          image: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
        };
      })
    );
    setPokemonList(detailed);
  };

  const currentPokemon = pokemonList[currentIndex];

  const checkAnswer = () => {
    if (!userAnswer.trim()) return;

    const correct = userAnswer.toLowerCase().trim() === currentPokemon.name.toLowerCase();

    if (correct) {
      setScore(score + 10);
      Alert.alert("✅ Đúng rồi!", `Đó là ${currentPokemon.name.toUpperCase()}`, [
        { text: "Tiếp tục", onPress: nextPokemon }
      ]);
    } else {
      Alert.alert("❌ Sai rồi!", `Đáp án là ${currentPokemon.name.toUpperCase()}`, [
        { text: "Thử lại", onPress: () => setUserAnswer('') },
        { text: "Kết thúc", onPress: () => setGameOver(true) }
      ]);
    }
  };

  const nextPokemon = () => {
    if (currentIndex < pokemonList.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer('');
    } else {
      setGameOver(true);
    }
  };

  if (gameOver) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Kết thúc trò chơi!</Text>
        <Text style={styles.score}>Điểm của bạn: {score}</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Chơi lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentPokemon) return <Text>Đang tải...</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.score}>Điểm: {score}</Text>
      <Text style={styles.question}>Pokémon số {currentIndex + 1}</Text>

      <Image source={{ uri: currentPokemon.image }} style={styles.image} />

      <TextInput
        style={styles.input}
        placeholder="Nhập tên Pokémon..."
        value={userAnswer}
        onChangeText={setUserAnswer}
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.button} onPress={checkAnswer}>
        <Text style={styles.buttonText}>Kiểm tra</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, { backgroundColor: '#666' }]} onPress={nextPokemon}>
        <Text style={styles.buttonText}>Bỏ qua</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#f8f8f8' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: 250, height: 250, marginVertical: 30 },
  question: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  score: { fontSize: 18, fontWeight: 'bold', color: '#3B4CCA', marginBottom: 20 },
  input: {
    width: '100%',
    borderWidth: 2,
    borderColor: '#3B4CCA',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    marginVertical: 20,
  },
  button: {
    backgroundColor: '#FFCB05',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
});

export default QuizGame;