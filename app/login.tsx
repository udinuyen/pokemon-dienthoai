// app/login.tsx
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';

export default function Login() {
  const [username, setUsername] = useState('');

  const handleLogin = async () => {
    if (!username.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên");
      return;
    }

    await AsyncStorage.setItem('user', JSON.stringify({
      name: username,
      email: `${username.toLowerCase()}@gmail.com`,
    }));

    Alert.alert("Thành công", `Chào ${username}!`);
    router.back(); // Quay lại trang chính
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng Nhập</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Nhập tên của bạn"
        value={username}
        onChangeText={setUsername}
      />

      <Button title="Đăng Nhập" onPress={handleLogin} color="#3B4CCA" />
      
      <Button 
        title="Tiếp tục với tư cách Khách" 
        onPress={() => router.back()} 
        color="#666" 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 20,
    fontSize: 18 
  },
});