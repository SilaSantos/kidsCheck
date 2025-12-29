import { colors } from '@/constants/colors';
import { getData } from '@/services/jsonbin';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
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

export default function ChildDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [child, setChild] = useState<Child | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await getData();
    const found = data.children.find(
      (item: Child) => item.id === id
    );

    if (found) {
      setChild(found);
    }
  }

  if (!child) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{child.childName}</Text>

      <View style={styles.card}>
        <Text style={styles.info}>👨 Pai: {child.fatherName}</Text>
        <Text style={styles.info}>👩 Mãe: {child.motherName}</Text>
        <Text style={styles.info}>📞 Telefone: {child.phone}</Text>
        <Text style={styles.info}>
          🎂 Nascimento: {child.birthDate}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.back()}
      >
        <Text style={styles.btnText}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    paddingTop: '15%',
  },

  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 30,
  },

  info: {
    fontSize: 16,
    marginBottom: 8,
  },

  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
