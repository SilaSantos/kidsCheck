import { colors } from '@/constants/colors';
import { getData, saveData } from '@/services/jsonbin';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Child = {
  id: string;
  childName: string;
  fatherName: string;
  motherName: string;
  birthDate: string;
  phone: string;
};

export default function ListScreen() {
  const [children, setChildren] = useState<Child[]>([]);
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  async function load() {
    const data = await getData();
    setChildren(data.children || []);
  }

  async function removeChild(id: string) {
    Alert.alert(
      'Remover criança',
      'Tem certeza que deseja remover?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          async onPress() {
            const data = await getData();
            data.children = data.children.filter(
              (c: Child) => c.id !== id
            );
            await saveData(data);
            setChildren(data.children);
          },
        },
      ]
    );
  }

  async function generateQr(child: Child) {
    const today = new Date().toISOString().split('T')[0];
    const data = await getData();

    if (!data.attendance[today]) {
      data.attendance[today] = [];
    }

    const exists = data.attendance[today].find(
      (item: any) => item.id === child.id
    );

    if (!exists) {
      data.attendance[today].push({
        id: child.id,
        childName: child.childName,
        time: new Date().toLocaleTimeString(),
      });
      await saveData(data);
    }

    router.push({
      pathname: '/qrcode',
      params: { id: child.id },
    });
  }

  const filtered = children.filter(child =>
    child.childName
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Text style={styles.title}>Lista de Crianças</Text>

      <TextInput
        style={styles.search}
        placeholder="Pesquise o nome..."
        value={search}
        onChangeText={setSearch}
      />

      {/* LISTA */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              router.push({
                pathname: '/child/[id]',
                params: { id: item.id },
              })
            }
        >
    <View style={styles.card}>
      <View>
        <Text style={styles.name}>
          {item.childName}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.qrBtn}
          onPress={() => generateQr(item)}
        >
          <Ionicons
            name="qr-code-outline"
            size={20}
            color="#fff"
          />
          <Text style={styles.btnText}>
            Gerar QR
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => removeChild(item.id)}
        >
          <Ionicons
            name="trash-outline"
            size={20}
            color={colors.danger}
          />
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
)}

        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhuma criança encontrada
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    paddingTop: '12%',
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  search: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  name: {
    fontSize: 17,
    fontWeight: '600',
  },

  sub: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },

  actions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    gap: 20
  },

  qrBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 6,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },

  deleteBtn: {
    marginTop: 10,
  },

  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: '#9ca3af',
  },
});
