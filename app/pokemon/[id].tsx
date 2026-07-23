// app/pokemon/[id].tsx
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

export default function PokemonDetail() {
  const { id } = useLocalSearchParams();
  const [pokemonList, setPokemonList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  useEffect(() => {
    fetchAllPokemon();
  }, []);

  const fetchAllPokemon = async () => {
    try {
      const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=50');
      const data = await res.json();

      const detailed = await Promise.all(
        data.results.map(async (p) => {
          const resDetail = await fetch(p.url);
          const details = await resDetail.json();
          return {
            id: details.id,
            name: p.name,
            image: details.sprites.front_default || details.sprites.other['official-artwork'].front_default,
            types: details.types.map(t => t.type.name),
            abilities: details.abilities.map(a => a.ability.name),
            moves: details.moves.slice(0, 12).map(m => m.move.name),
          };
        })
      );

      setPokemonList(detailed);

      // Tìm vị trí Pokémon đang mở
      const index = detailed.findIndex(p => p.id === Number(id));
      if (index !== -1) {
        setCurrentIndex(index);
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({ index, animated: false });
        }, 150);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const playCry = async (pokemonId) => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${pokemonId}.ogg` },
        { shouldPlay: true }
      );
      // Tự giải phóng sau 3 giây
      setTimeout(() => {
        sound.unloadAsync();
      }, 3000);
    } catch (error) {
      Alert.alert("Lỗi", "Không phát được tiếng kêu");
    }
  };

  const showAbilities = async (abilities) => {
  // Hiện danh sách Ability để chọn
  Alert.alert(
    "Chọn Ability",
    "Bấm vào Ability muốn xem chi tiết",
    abilities.map((abilityName) => ({
      text: abilityName.toUpperCase(),
      onPress: async () => {
        try {
          // Gọi API lấy thông tin chi tiết Ability
          const res = await fetch(`https://pokeapi.co/api/v2/ability/${abilityName}`);
          const data = await res.json();

          // Lấy mô tả tiếng Anh (có thể lọc tiếng Việt sau)
          const effect = data.effect_entries.find(
            (entry) => entry.language.name === "en"
          )?.effect || "Không có mô tả";

          Alert.alert(
            abilityName.toUpperCase(),
            effect,
            [{ text: "Đóng" }]
          );
        } catch (error) {
          Alert.alert("Lỗi", "Không lấy được thông tin Ability");
        }
      },
    })).concat([{ text: "Hủy", style: "cancel" }])
  );
};

  const showMoves = async (moves) => {
  Alert.alert(
    "Chọn Move",
    "Bấm vào chiêu thức muốn xem chi tiết",
    moves.map((moveName) => ({
      text: moveName.toUpperCase(),
      onPress: async () => {
        try {
          const res = await fetch(`https://pokeapi.co/api/v2/move/${moveName}`);
          const data = await res.json();

          // Lấy mô tả tiếng Anh
          const effect = data.effect_entries.find(
            (entry) => entry.language.name === "en"
          )?.short_effect || data.effect_entries.find(
            (entry) => entry.language.name === "en"
          )?.effect || "Không có mô tả";

          // Thông tin thêm
          const power = data.power ? `Power: ${data.power}` : "Power: —";
          const accuracy = data.accuracy ? `Accuracy: ${data.accuracy}%` : "Accuracy: —";
          const pp = data.pp ? `PP: ${data.pp}` : "";
          const type = data.type?.name ? `Type: ${data.type.name.toUpperCase()}` : "";

          Alert.alert(
            moveName.toUpperCase(),
            `${effect}\n\n${power}\n${accuracy}\n${pp}\n${type}`,
            [{ text: "Đóng" }]
          );
        } catch (error) {
          Alert.alert("Lỗi", "Không lấy được thông tin Move");
        }
      },
    })).concat([{ text: "Hủy", style: "cancel" }])
  );
};

  const renderItem = ({ item }) => (
    <View style={styles.page}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>← Quay lại</Text>
      </TouchableOpacity>

      <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" />

      <Text style={styles.name}>{item.name.toUpperCase()}</Text>
      <Text style={styles.id}>#{item.id.toString().padStart(3, '0')}</Text>
      <Text style={styles.types}>{item.types.join(' • ').toUpperCase()}</Text>

      {/* Nút chức năng */}
      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.abilityButton} onPress={() => showAbilities(item.abilities)}>
          <Text style={styles.buttonText}>🔍 Abilities</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.movesButton} onPress={() => showMoves(item.moves)}>
          <Text style={styles.buttonText}>⚔️ Moves</Text>
        </TouchableOpacity>
      </View>

      {/* Nút nghe tiếng kêu */}
      <TouchableOpacity style={styles.cryButton} onPress={() => playCry(item.id)}>
        <Text style={styles.buttonText}>🔊 Nghe Tiếng Kêu</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>← Vuốt trái / phải để xem Pokémon khác →</Text>
    </View>
  );

  if (pokemonList.length === 0) {
    return (
      <View style={styles.center}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={flatListRef}
      data={pokemonList}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={(e) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / width);
        setCurrentIndex(index);
      }}
      getItemLayout={(_, index) => ({
        length: width,
        offset: width * index,
        index,
      })}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  page: {
    width: width,
    flex: 1,
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#f8f8f8',
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  backText: {
    fontSize: 18,
    color: '#3B4CCA',
    fontWeight: 'bold',
  },
  image: {
    width: 260,
    height: 260,
    marginVertical: 15,
  },
  name: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  id: {
    fontSize: 18,
    color: '#666',
    marginVertical: 6,
  },
  types: {
    fontSize: 17,
    color: '#FFCB05',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 15,
  },
  abilityButton: {
    backgroundColor: '#3B4CCA',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  movesButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  cryButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 5,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },
  hint: {
    marginTop: 30,
    color: '#999',
    fontSize: 14,
  },
});