import { colors } from '@/constants/colors';
import { getData, saveData } from '@/services/jsonbin';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

type Attendance = {
  id: string;
  childName: string;
  time: string;
};

type Child = {
  id: string;
  childName: string;
  birthDate: string;
};

type Section = 'birthdays' | 'today' | 'history';

function parseDateBR(date: string) {
  const [day, month, year] = date.split('/');
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).getTime();
}

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{
    date: string;
    list: Attendance[];
  } | null>(null);

  const [activeSection, setActiveSection] =
    useState<Section>('today');

  const [todayAttendance, setTodayAttendance] =
    useState<Attendance[]>([]);
  const [history, setHistory] = useState<
    { date: string; total: number }[]
  >([]);
  const [birthdays, setBirthdays] =
    useState<Child[]>([]);

  const todayISO = new Date().toISOString().split('T')[0];
  const todayBR = new Date()
    .toLocaleDateString('pt-BR')
    .slice(0, 5);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );
  function openHistoryDay(date: string) {
    const dayData = history.find(item => item.date === date);
    if (!dayData) return;

    getData().then(data => {
      const list = data.attendance?.[date] || [];
      setSelectedDay({ date, list });
      setModalVisible(true);
    });
  }


  function parseBRDate(date: string) {
    const [day, month, year] = date.split('/');
    return new Date(Number(year), Number(month) - 1, Number(day));
  }
  function formatDateBR(isoDate: string) {
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  }

  async function load() {
    const data = await getData();

    setTodayAttendance(data.attendance?.[todayISO] || []);

    const hist = Object.keys(data.attendance || {})
      .map(date => ({
        date,
        total: data.attendance[date].length,
      }))
      .sort(
        (a, b) =>
          parseBRDate(b.date).getTime() -
          parseBRDate(a.date).getTime()
      );

    setHistory(hist);

    const birthdayToday = (data.children || []).filter(
      (child: Child) =>
        child.birthDate.slice(0, 5) === todayBR
    );

    setBirthdays(birthdayToday);
  }


  async function removeFromToday(id: string) {
    Alert.alert(
      'Remover presença',
      'Deseja remover essa criança da presença de hoje?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            const data = await getData();
            data.attendance[todayISO] =
              data.attendance[todayISO].filter(
                (item: Attendance) => item.id !== id
              );

            await saveData(data);
            load();
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>

      <View style={{flexDirection: 'row'}}>
        <Image source={require('@/assets/images/logo.png')} style={{width: 45, height: 35}}/>
        <Text style={styles.greeting}>Presença do dia</Text>
      </View>

      <View style={styles.cardHighlight}>
        <Text style={styles.bigNumber}>
          {todayAttendance.length}
        </Text>
        <Text style={styles.subtitle}>
          crianças presentes hoje
        </Text>
      </View>

      {/* MENU EM LINHA */}
      <View style={styles.menuRow}>
        <MenuButton
          title="✅ Presentes"
          active={activeSection === 'today'}
          onPress={() => setActiveSection('today')}
        />
        <MenuButton
          title="📅 Histórico"
          active={activeSection === 'history'}
          onPress={() => setActiveSection('history')}
        />
        <MenuButton
          title="🎂 Aniversários"
          active={activeSection === 'birthdays'}
          onPress={() => setActiveSection('birthdays')}
        />
      </View>

      {activeSection === 'birthdays' && (
        <>
          {birthdays.length === 0 ? (
            <Text style={styles.empty}>
              Nenhum aniversariante hoje
            </Text>
          ) : (
            birthdays.map(item => (
              <View key={item.id} style={styles.listItem}>
                <Text style={styles.name}>
                  {item.childName}
                </Text>
              </View>
            ))
          )}
        </>
      )}

      {activeSection === 'today' && (
        <FlatList
          data={todayAttendance}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.listItem}>
              <View>
                <Text style={styles.name}>
                  {item.childName}
                </Text>
                <Text style={styles.time}>
                  {item.time}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() =>
                  removeFromToday(item.id)
                }
              >
                <Text style={styles.remove}>
                  Remover
                </Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Nenhuma presença registrada
            </Text>
          }
        />
      )}

      {activeSection === 'history' && (
        <FlatList
          data={history}
          keyExtractor={item => item.date}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.historyItem}
              onPress={() => openHistoryDay(item.date)}
            >
              <Text style={styles.historyDate}>
                {formatDateBR(item.date)}
              </Text>
              <Text style={styles.historyTotal}>
                {item.total} crianças
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              📅 {selectedDay && formatDateBR(selectedDay.date)}
            </Text>

            {selectedDay?.list.length === 0 ? (
              <Text style={styles.empty}>
                Nenhuma criança registrada
              </Text>
            ) : (
              selectedDay?.list.map(item => (
                <View key={item.id} style={styles.modalItem}>
                  <Text style={styles.name}>{item.childName}</Text>
                  <Text style={styles.time}>{item.time}</Text>
                </View>
              ))
            )}

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                setModalVisible(false);
                setSelectedDay(null);
              }}
            >
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ===== COMPONENTE DO MENU ===== */
function MenuButton({
  title,
  active,
  onPress,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.menuButton,
        active && styles.menuActive,
      ]}
    >
      <Text
        style={[
          styles.menuText,
          active && styles.menuTextActive,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    paddingTop: '15%',
  },

  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  cardHighlight: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },

  bigNumber: {
    fontSize: 48,
    color: '#fff',
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#fff',
    fontSize: 16,
  },

  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  menuButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.card,
    marginHorizontal: 4,
    alignItems: 'center',
  },

  menuActive: {
    backgroundColor: colors.primary,
  },

  menuText: {
    fontSize: 12,
    fontWeight: '600',
  },

  menuTextActive: {
    color: '#fff',
  },

  listItem: {
    backgroundColor: colors.card,
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  name: {
    fontWeight: '600',
  },

  time: {
    fontSize: 12,
    color: '#6b7280',
  },

  remove: {
    color: colors.danger,
    fontWeight: 'bold',
  },

  empty: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 20,
  },

  historysItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  historyItem: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  paddingVertical: 12,
  borderBottomWidth: 1,
  borderColor: '#e5e7eb',
},

historyDate: {
  fontWeight: '600',
},

historyTotal: {
  color: '#6b7280',
},
modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.4)',
  justifyContent: 'center',
  alignItems: 'center',
},

modalContent: {
  backgroundColor: '#fff',
  width: '90%',
  maxHeight: '70%',
  borderRadius: 20,
  padding: 20,
},

modalTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 16,
  textAlign: 'center',
},

modalItem: {
  paddingVertical: 10,
  borderBottomWidth: 1,
  borderColor: '#e5e7eb',
},

closeBtn: {
  backgroundColor: colors.danger,
  padding: 14,
  borderRadius: 12,
  marginTop: 20,
},

closeText: {
  color: '#fff',
  textAlign: 'center',
  fontWeight: 'bold',
},

});
