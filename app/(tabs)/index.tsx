// index.tsx
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';

const PokemonList = () => {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [searchText, setSearchText] = useState('');

  const filteredPokemon = pokemonList.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(searchText.toLowerCase())
  );

  useEffect(() => {
    loadUser();
    fetchPokemon();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    } catch (e) {
      console.log('Lỗi load user', e);
    }
  };

  const fetchPokemon = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=50');
      const data = await response.json();

      const detailedPromises = data.results.map(async (pokemon) => {
        const res = await fetch(pokemon.url);
        const details = await res.json();
        return {
          id: details.id,
          name: pokemon.name,
          image:
            details.sprites.front_default ||
            details.sprites.other['official-artwork'].front_default,
          types: details.types.map((t) => t.type.name),
        };
      });

      const detailedList = await Promise.all(detailedPromises);
      setPokemonList(detailedList);
    } catch (err) {
      console.error(err);
      setError('Lỗi khi tải dữ liệu Pokémon');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginPress = () => {
    if (user) {
      Alert.alert('Tài khoản', `Đã đăng nhập: ${user.name}`, [
        {
          text: 'Đăng xuất',
          onPress: async () => {
            await AsyncStorage.removeItem('user');
            setUser(null);
            Alert.alert('Đã đăng xuất');
          },
          style: 'destructive',
        },
        { text: 'Hủy', style: 'cancel' },
      ]);
    } else {
      router.push('/login');
    }
  };

  const renderPokemon = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: '/pokemon/[id]',
          params: {
            id: item.id,
            name: item.name,
            image: item.image,
            types: item.types.join(','),
          },
        })
      }
      onLongPress={() => {
        Alert.alert(item.name.toUpperCase(), 'Chọn hành động', [
          {
            text: 'Xem chi tiết',
            onPress: () =>
              router.push({
                pathname: '/pokemon/[id]',
                params: {
                  id: item.id,
                  name: item.name,
                  image: item.image,
                  types: item.types.join(','),
                },
              }),
          },
          {
            text: 'Thêm vào yêu thích ❤️',
            onPress: () => console.log('Đã thêm', item.name),
          },
          { text: 'Hủy', style: 'cancel' },
        ]);
      }}
      delayLongPress={500}
    >
      <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" />
      <Text style={styles.name}>{item.name.toUpperCase()}</Text>
      <Text style={styles.id}>#{item.id.toString().padStart(3, '0')}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FFCB05" />
        <Text style={styles.loadingText}>Đang tải danh sách Pokémon...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ===== PHẦN TRÊN: Tiêu đề + Search ===== */}
      <View style={styles.topSection}>
        <Text style={styles.header}>Pokémon Gallery</Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm Pokémon..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* ===== DANH SÁCH POKÉMON ===== */}
      <FlatList
        data={filteredPokemon}
        renderItem={renderPokemon}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>Không tìm thấy Pokémon nào 😢</Text>
        )}
      />

      {/* ===== THANH CÔNG CỤ DƯỚI (kiểu Telegram) ===== */}
      <View style={styles.bottomToolbar}>
        {user && (
          <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/chat')}>
            <Text style={styles.toolIcon}>💬</Text>
            <Text style={styles.toolLabel}>Chat</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/quiz')}>
          <Text style={styles.toolIcon}>🎮</Text>
          <Text style={styles.toolLabel}>Quiz</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/settings')}>
          <Text style={styles.toolIcon}>⚙️</Text>
          <Text style={styles.toolLabel}>Cài đặt</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toolItem} onPress={handleLoginPress}>
          <Text style={styles.toolIcon}>{user ? '👤' : '🔑'}</Text>
          <Text style={styles.toolLabel}>{user ? user.name : 'Đăng nhập'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },

  // Phần trên
  topSection: {
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#3B4CCA',
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },

  // Danh sách
  list: {
    paddingHorizontal: 10,
    paddingBottom: 100, // để không bị che bởi bottom toolbar
  },
  card: {
    flex: 1,
    margin: 8,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  image: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  id: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 18,
    color: '#999',
  },

  // Bottom Toolbar
  bottomToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  toolItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  toolIcon: {
    fontSize: 22,
    marginBottom: 2,
  },
  toolLabel: {
    fontSize: 11,
    color: '#555',
    fontWeight: '500',
  },

  // Loading & Error
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  error: {
    color: 'red',
    fontSize: 16,
  },
});

export default PokemonList;