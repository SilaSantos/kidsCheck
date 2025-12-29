import { colors } from '@/constants/colors';
import { getData, saveData } from '@/services/jsonbin';
import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Register() {
  const [childName, setChildName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  function formatPhone(text: string) {
    const numbers = text.replace(/\D/g, '');

    if (numbers.length <= 10) {
      return numbers
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }

    return numbers
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .slice(0, 15);
  }

  function formatDate(text: string) {
    const numbers = text.replace(/\D/g, '');

    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 4)
      return numbers.replace(/^(\d{2})(\d)/, '$1/$2');

    return numbers
      .replace(/^(\d{2})(\d{2})(\d)/, '$1/$2/$3')
      .slice(0, 10);
  }

  async function handleSave() {
    if (!childName || !fatherName || !motherName || !birthDate || !phone) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }

    try {
      setLoading(true);

      const newChild = {
        id: Date.now().toString(),
        childName,
        fatherName,
        motherName,
        birthDate,
        phone,
        createdAt: new Date().toISOString(),
      };

      const data = await getData();

      // 🔒 GARANTE A ESTRUTURA DO JSON
      const safeData = {
        children: Array.isArray(data?.children) ? data.children : [],
        attendance: data?.attendance ?? {},
      };

      safeData.children.push(newChild);

      await saveData(safeData);

      setChildName('');
      setFatherName('');
      setMotherName('');
      setBirthDate('');
      setPhone('');

      Alert.alert('Sucesso', 'Criança cadastrada com sucesso');
    } catch (err) {
      console.log(err);
      Alert.alert('Erro', 'Não foi possível salvar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome da criança"
        value={childName}
        onChangeText={setChildName}
      />

      <TextInput
        style={styles.input}
        placeholder="Nome do pai"
        value={fatherName}
        onChangeText={setFatherName}
      />

      <TextInput
        style={styles.input}
        placeholder="Nome da mãe"
        value={motherName}
        onChangeText={setMotherName}
      />

      <TextInput
        style={styles.input}
        placeholder="Data de nascimento"
        keyboardType="numeric"
        value={birthDate}
        onChangeText={text => setBirthDate(formatDate(text))}
      />

      <TextInput
        style={styles.input}
        placeholder="Telefone"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={text => setPhone(formatPhone(text))}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.btnText}>
          {loading ? 'Salvando...' : 'Cadastrar'}
        </Text>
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

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#fafafa',
    marginBottom: 12,
  },

  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
