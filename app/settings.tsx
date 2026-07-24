// app/settings.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [isDark, setIsDark] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userData = await AsyncStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));

    const darkMode = await AsyncStorage.getItem('darkMode');
    if (darkMode === 'true') setIsDark(true);
  };

  const toggleDarkMode = async (value) => {
    setIsDark(value);
    await AsyncStorage.setItem('darkMode', value.toString());
    Alert.alert("Thông báo", value ? "Đã bật chế độ tối" : "Đã tắt chế độ tối");
  };

  const handleLogout = () => {
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc muốn đăng xuất không?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đăng xuất",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem('user');
            router.replace('/'); // Quay về trang chính
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Cài đặt</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Thông tin tài khoản */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tài khoản</Text>
        <View style={styles.item}>
          <Text style={styles.itemText}>
            {user ? `Đã đăng nhập: ${user.name}` : "Chưa đăng nhập"}
          </Text>
        </View>
      </View>

      {/* Giao diện */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Giao diện</Text>
        <View style={styles.itemRow}>
          <Text style={styles.itemText}>Chế độ tối</Text>
          <Switch
            value={isDark}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#ccc', true: '#3B4CCA' }}
            thumbColor={isDark ? '#FFCB05' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Khác */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Khác</Text>
        
        <TouchableOpacity style={styles.item} onPress={() => Alert.alert("Thông tin", "Pokémon Gallery\nVersion 1.0.0")}>
          <Text style={styles.itemText}>Thông tin ứng dụng</Text>
        </TouchableOpacity>

        {user && (
          <TouchableOpacity style={[styles.item, styles.logout]} onPress={handleLogout}>
            <Text style={[styles.itemText, { color: '#e74c3c' }]}>Đăng xuất</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 55,
    paddingBottom: 15,
    paddingHorizontal: 20,
    backgroundColor: '#3B4CCA',
  },
  back: {
    color: 'white',
    fontSize: 16,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    marginTop: 25,
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 15,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 14,
    color: '#888',
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 6,
  },
  item: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  itemText: {
    fontSize: 16,
    color: '#333',
  },
  logout: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
});