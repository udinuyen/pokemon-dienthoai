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
  const [isDark, setIsDark] = useState(false);
  const [searchText, setSearchText] = useState('');

  const filteredPokemon = pokemonList.filter(pokemon =>
  pokemon.name.toLowerCase().includes(searchText.toLowerCase())
);

  const toggleDarkMode = () => {
  setIsDark(!isDark);
};

  // Load user + fetch pokemon
  useEffect(() => {
    loadUser();
    fetchPokemon();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    } catch (e) {
      console.log("Lỗi load user", e);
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
          image: details.sprites.front_default || details.sprites.other['official-artwork'].front_default,
          types: details.types.map(t => t.type.name),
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
    Alert.alert(
      "Tài khoản",
      `Đã đăng nhập: ${user.name}`,
      [
        { 
          text: "Đăng xuất", 
          onPress: async () => {
            await AsyncStorage.removeItem('user');
            setUser(null);
            Alert.alert("Đã đăng xuất");
          },
          style: "destructive"
        },
        { 
          text: "Hủy", 
          style: "cancel" 
        }
      ]
    );
  } else {
    router.push('/login');
  }
};

  const renderPokemon = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: item.id,
          name: item.name,
          image: item.image,
          types: item.types.join(','),
        },
      })}
      onLongPress={() => {
        Alert.alert(item.name.toUpperCase(), "Chọn hành động", [
          { text: "Xem chi tiết", onPress: () => router.push({ pathname: '/pokemon/[id]', params: { id: item.id, name: item.name, image: item.image, types: item.types.join(',') } }) },
          { text: "Thêm vào yêu thích ❤️", onPress: () => console.log("Đã thêm", item.name) },
          { text: "Hủy", style: "cancel" }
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
    {/* Header */}
    <View style={styles.headerContainer}>
      <Text style={styles.header}>Pokémon Gallery</Text>
      
      <TouchableOpacity style={[styles.loginButton, { backgroundColor: user ? '#34A853' : '#DB4437' }]} onPress={handleLoginPress}>
        <Text style={styles.loginText}>
          {user ? `👤 ${user.name}` : '👤 Đăng nhập'}
        </Text>
      </TouchableOpacity>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
    
    {/* Nút Chat - Chỉ hiện khi đã login */}
    {user && (
      <TouchableOpacity 
        style={styles.chatButton}
        onPress={() => router.push('/chat')}
      >
        <Text style={styles.chatButtonText}>💬</Text>
      </TouchableOpacity>
    )}

    {/* Nút Đăng nhập / User */}
    <TouchableOpacity 
      style={[styles.loginButton, { backgroundColor: user ? '#34A853' : '#DB4437' }]}
      onPress={handleLoginPress}
    >
      <Text style={styles.loginText}>
        {user ? `👤 ${user.name}` : '👤 Đăng nhập'}
      </Text>
    </TouchableOpacity>
  </View>
      {/* Nút Quiz Game */}
    <TouchableOpacity 
      style={[styles.loginButton, { backgroundColor: '#FFCB05' }]}
      onPress={() => router.push('/quiz')}
    >
      <Text style={[styles.loginText, { color: '#000' }]}>🎮 Quiz</Text>
    </TouchableOpacity>
    </View>

    {/* Search Bar */}
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="🔍 Tìm Pokémon..."
        value={searchText}
        onChangeText={setSearchText}
        placeholderTextColor="#999"
      />
    </View>

    {/* Danh sách */}
    <FlatList
      data={filteredPokemon}           // ← Dùng danh sách đã lọc
      renderItem={renderPokemon}
      keyExtractor={(item) => item.id.toString()}
      numColumns={2}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={() => (
        <Text style={styles.emptyText}>Không tìm thấy Pokémon nào 😢</Text>
      )}
    />

    {/* Bottom Bar (nếu có) */}
  </View>
);
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3B4CCA',
  },
  loginButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loginText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: { paddingHorizontal: 10, paddingBottom: 20 },
  bottomBar: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  paddingVertical: 12,
  borderTopWidth: 1,
  borderTopColor: '#ddd',
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
},
tabItem: {
  alignItems: 'center',
},
tabText: {
  fontSize: 16,
  fontWeight: '600',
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
  image: { width: 120, height: 120, marginBottom: 10 },
  searchContainer: {
  paddingHorizontal: 20,
  paddingVertical: 10,
},
searchInput: {
  backgroundColor: '#fff',
  padding: 12,
  borderRadius: 25,
  fontSize: 16,
  borderWidth: 1,
  borderColor: '#ddd',
},
emptyText: {
  textAlign: 'center',
  marginTop: 50,
  fontSize: 18,
  color: '#999',
},
chatButton: {
  backgroundColor: '#3B4CCA',
  width: 42,
  height: 42,
  borderRadius: 21,
  justifyContent: 'center',
  alignItems: 'center',
},
chatButtonText: {
  fontSize: 20,
},
  name: { fontSize: 16, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  id: { fontSize: 14, color: '#666', marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 16, color: '#666' },
  error: { color: 'red', fontSize: 16 },
});

export default PokemonList;