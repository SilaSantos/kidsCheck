import axios from 'axios';

const API_KEY =
  '$2a$10$udvUbZj8C/PL51QERIu9E.Jh8BU0dBPcRVBx5QoHp.iRq/9aZmDiK';
const BIN_ID = '6943100743b1c97be9f54d20';

const BASE_URL = 'https://api.jsonbin.io/v3/b';

export const jsonBin = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Master-Key': API_KEY,
  },
});

/**
 * Estrutura base garantida
 */
function normalizeData(data: any) {
  return {
    children: Array.isArray(data?.children)
      ? data.children
      : [],
    attendance:
      typeof data?.attendance === 'object'
        ? data.attendance
        : {},
  };
}

/**
 * BUSCAR DADOS
 */
export async function getData() {
  try {
    const response = await jsonBin.get(`/${BIN_ID}/latest`);
    return normalizeData(response.data.record);
  } catch (error) {
    console.log('Erro ao buscar dados:', error);

    // fallback seguro
    return {
      children: [],
      attendance: {},
    };
  }
}

/**
 * SALVAR DADOS
 */
export async function saveData(data: any) {
  try {
    const normalized = normalizeData(data);
    await jsonBin.put(`/${BIN_ID}`, normalized);
  } catch (error) {
    console.log('Erro ao salvar dados:', error);
    throw error;
  }
}
