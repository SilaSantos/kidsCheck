import { colors } from '@/constants/colors';
import { getData } from '@/services/jsonbin';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

type Child = {
  id: string;
  childName: string;
  fatherName: string;
  motherName: string;
  phone: string;
};

type Mode = 'EMPTY' | 'QR' | 'SCAN' | 'INFO';

export default function QrCodeScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [child, setChild] = useState<Child | null>(null);
  const [mode, setMode] = useState<Mode>('EMPTY');
  const [scanned, setScanned] = useState(false);

  const [permission, requestPermission] =
    useCameraPermissions();

  // 🔁 RESET TOTAL AO SAIR DA ABA
  useFocusEffect(
    useCallback(() => {
      return () => {
        setChild(null);
        setMode('EMPTY');
        setScanned(false);
      };
    }, [])
  );

  // 📌 Quando vem da lista para gerar QR
  useEffect(() => {
    if (id) {
      loadChild(id);
    }
  }, [id]);

  async function loadChild(childId: string) {
    const data = await getData();
    const found = data.children?.find(
      (c: Child) => c.id === childId
    );

    if (!found) {
      Alert.alert('Erro', 'Criança não encontrada');
      return;
    }

    setChild(found);
    setMode('QR');
  }

  // 📷 LEITURA DO QR
  async function handleScan({ data }: { data: string }) {
    if (scanned) return;

    try {
      setScanned(true);

      const parsed = JSON.parse(data);
      const store = await getData();

      const found = store.children?.find(
        (c: Child) => c.id === parsed.id
      );

      if (!found) throw new Error();

      setChild(found);
      setMode('INFO');
    } catch {
      Alert.alert('QR Code inválido');
      setScanned(false);
    }
  }

  // ===== SCAN =====
  if (mode === 'SCAN') {
    if (!permission?.granted) {
      return (
        <View style={styles.container}>
          <Text>Permissão da câmera necessária</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={requestPermission}
          >
            <Text style={styles.btnText}>Permitir</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={handleScan}
      />
    );
  }

  // ===== GERAR QR =====
  if (mode === 'QR' && child) {
    return (
      <View style={styles.container}>
        <Text style={styles.name}>{child.childName}</Text>

        <View style={styles.qrCard}>
          <QRCode
            value={JSON.stringify({ id: child.id })}
            size={220}
          />
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setScanned(false);
            setMode('SCAN');
          }}
        >
          <Text style={styles.btnText}>Ler QR Code</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ===== INFO =====
  if (mode === 'INFO' && child) {
    return (
      <View style={styles.container}>
        <Text style={styles.name}>{child.childName}</Text>

        <View style={styles.infoBox}>
          <Text>Pai: {child.fatherName}</Text>
          <Text>Mãe: {child.motherName}</Text>
          <Text>Telefone: {child.phone}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setScanned(false);
            setMode('SCAN');
          }}
        >
          <Text style={styles.btnText}>Ler outro QR</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ===== EMPTY =====
  return (
    <View style={styles.container}>
      <Text style={styles.empty}>
        Gere um QR pela lista ou leia um QR impresso
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          setScanned(false);
          setMode('SCAN');
        }}
      >
        <Text style={styles.btnText}>Ler QR Code</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  qrCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
  },

  infoBox: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
  },

  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 20,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  empty: {
    textAlign: 'center',
    color: '#6b7280',
    marginBottom: 20,
  },
});
