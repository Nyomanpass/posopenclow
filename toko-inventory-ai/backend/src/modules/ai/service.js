import fetch from 'node-fetch';
import dotenv from 'dotenv';
import * as reports from '../reports/service.js';
import { getDateInAppTimezone } from '../../utils/timezone.js';

dotenv.config();

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const today = () => getDateInAppTimezone(0);

const supportedPrompt = `Saya bisa bantu jawab data toko seperti:
- berapa jumlah transaksi hari ini
- berapa jumlah transaksi kemarin
- berapa omset hari ini
- berapa omset kemarin
- berapa stok masuk hari ini
- berapa stok masuk kemarin
- produk apa yang paling laris hari ini
- produk apa yang paling laris kemarin
- tampilkan transaksi dari 2026-06-01 sampai 2026-06-19
- produk stok rendah`;

const yesterday = () => getDateInAppTimezone(-1);

const parseJson = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const normalizeDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
};

const detectIntentsHeuristically = (text) => {
  const lower = text.toLowerCase();
  const actions = [];
  const dates = lower.match(/\d{4}-\d{2}-\d{2}/g) || [];

  if (
    lower.includes('jumlah transaksi kemarin') ||
    lower.includes('berapa transaksi kemarin') ||
    lower.includes('transaksi kemarin')
  ) {
    actions.push({ type: 'yesterday-transactions' });
  }

  if (
    lower.includes('jumlah transaksi hari ini') ||
    lower.includes('berapa transaksi hari ini') ||
    lower.includes('transaksi hari ini')
  ) {
    actions.push({ type: 'today-transactions' });
  }

  if (lower.includes('omset kemarin') || lower.includes('omzet kemarin') || lower.includes('revenue kemarin')) {
    actions.push({ type: 'yesterday-revenue' });
  }

  if (lower.includes('omset hari ini') || lower.includes('omzet hari ini') || lower.includes('revenue hari ini')) {
    actions.push({ type: 'today-revenue' });
  }

  if (
    lower.includes('stok masuk kemarin') ||
    lower.includes('stock in kemarin') ||
    lower.includes('barang masuk kemarin')
  ) {
    actions.push({ type: 'yesterday-stock-in' });
  }

  if (
    lower.includes('stok masuk hari ini') ||
    lower.includes('stock in hari ini') ||
    lower.includes('barang masuk hari ini')
  ) {
    actions.push({ type: 'today-stock-in' });
  }

  if (lower.includes('paling laris kemarin') || lower.includes('terlaris kemarin')) {
    actions.push({ type: 'yesterday-top-selling' });
  } else if (lower.includes('paling laris hari ini') || lower.includes('terlaris hari ini')) {
    actions.push({ type: 'today-top-selling' });
  } else if (lower.includes('paling laris') || lower.includes('top selling') || lower.includes('terlaris')) {
    actions.push({ type: 'top-selling' });
  }

  if (
    (lower.includes('transaksi') || lower.includes('penjualan')) &&
    (lower.includes('sampai') || lower.includes('hingga') || lower.includes('range') || lower.includes('dari')) &&
    dates.length >= 2
  ) {
    actions.push({ type: 'sales-range', start: dates[0], end: dates[1] });
  }

  if (
    lower.includes('stok rendah') ||
    lower.includes('stok menipis') ||
    lower.includes('stok habis') ||
    lower.includes('restock')
  ) {
    actions.push({ type: 'low-stock' });
  }

  return actions;
};

const planWithOllama = async (question) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: 'system',
            content: `Kamu adalah intent planner untuk asisten data toko.
Ubah pertanyaan user menjadi JSON valid tanpa markdown.
Gunakan format:
{"actions":[{"type":"today-transactions"},{"type":"today-top-selling"}]}

Action yang diizinkan:
- today-transactions
- yesterday-transactions
- today-revenue
- yesterday-revenue
- today-stock-in
- yesterday-stock-in
- today-top-selling
- yesterday-top-selling
- top-selling
- low-stock
- sales-range dengan field start dan end format YYYY-MM-DD

Aturan:
- Abaikan sapaan seperti halo/hallo/hi.
- Jika user bertanya beberapa hal sekaligus, keluarkan beberapa action.
- Jika tidak yakin, keluarkan {"actions":[]}.
- Jangan tulis penjelasan apa pun selain JSON.`,
          },
          {
            role: 'user',
            content: question,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Planner HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data?.message?.content?.trim();
    const parsed = parseJson(content || '');
    if (!parsed || !Array.isArray(parsed.actions)) return [];

    return parsed.actions
      .map((action) => {
        if (!action?.type) return null;
        if (action.type === 'sales-range') {
          const start = normalizeDate(action.start);
          const end = normalizeDate(action.end);
          if (!start || !end) return null;
          return { type: 'sales-range', start, end };
        }
        return { type: action.type };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
};

const uniqueActions = (actions) => {
  const seen = new Set();
  return actions.filter((action) => {
    const key =
      action.type === 'sales-range' ? `${action.type}:${action.start}:${action.end}` : action.type;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const executeAction = async (action) => {
  switch (action.type) {
    case 'today-transactions': {
      const sales = await reports.getTodayTransactions();
      return {
        type: action.type,
        date: today(),
        count: sales.length,
      };
    }
    case 'yesterday-transactions': {
      const sales = await reports.getYesterdayTransactions();
      return {
        type: action.type,
        date: yesterday(),
        count: sales.length,
      };
    }
    case 'today-revenue': {
      const revenue = await reports.getTodayRevenue();
      return {
        type: action.type,
        date: today(),
        revenue: Number(revenue.revenue || 0),
      };
    }
    case 'yesterday-revenue': {
      const revenue = await reports.getYesterdayRevenue();
      return {
        type: action.type,
        date: yesterday(),
        revenue: Number(revenue.revenue || 0),
      };
    }
    case 'today-stock-in': {
      const stockIn = await reports.getTodayStockIn();
      return {
        type: action.type,
        date: today(),
        ...stockIn,
      };
    }
    case 'yesterday-stock-in': {
      const stockIn = await reports.getYesterdayStockIn();
      return {
        type: action.type,
        date: yesterday(),
        ...stockIn,
      };
    }
    case 'today-top-selling': {
      const products = await reports.getTodayTopSellingProducts();
      return {
        type: action.type,
        date: today(),
        products,
      };
    }
    case 'yesterday-top-selling': {
      const products = await reports.getYesterdayTopSellingProducts();
      return {
        type: action.type,
        date: yesterday(),
        products,
      };
    }
    case 'top-selling': {
      const products = await reports.getTopSellingProducts();
      return {
        type: action.type,
        products,
      };
    }
    case 'sales-range': {
      const sales = await reports.getSalesByDateRange(action.start, action.end);
      return {
        type: action.type,
        start: action.start,
        end: action.end,
        sales,
      };
    }
    case 'low-stock': {
      const products = await reports.getLowStockProducts();
      return {
        type: action.type,
        products,
      };
    }
    default:
      return null;
  }
};

const fallbackAnswerFromResults = (results) => {
  const lines = [];

  for (const result of results) {
    if (!result) continue;

    switch (result.type) {
      case 'today-transactions':
        lines.push(`Jumlah transaksi hari ini adalah ${result.count} transaksi.`);
        break;
      case 'yesterday-transactions':
        lines.push(`Jumlah transaksi kemarin adalah ${result.count} transaksi.`);
        break;
      case 'today-revenue':
        lines.push(`Omset hari ini adalah ${formatCurrency(result.revenue)}.`);
        break;
      case 'yesterday-revenue':
        lines.push(`Omset kemarin adalah ${formatCurrency(result.revenue)}.`);
        break;
      case 'today-stock-in':
        lines.push(
          `Stok masuk hari ini berjumlah ${result.total_quantity} unit dari ${result.movement_count} transaksi stok masuk.`
        );
        break;
      case 'yesterday-stock-in':
        lines.push(
          `Stok masuk kemarin berjumlah ${result.total_quantity} unit dari ${result.movement_count} transaksi stok masuk.`
        );
        break;
      case 'today-top-selling':
        if (!result.products.length) {
          lines.push('Belum ada produk terlaris hari ini karena belum ada penjualan hari ini.');
        } else {
          lines.push(
            `Produk paling laris hari ini adalah ${result.products[0].name} dengan total ${result.products[0].total_qty} unit.`
          );
        }
        break;
      case 'yesterday-top-selling':
        if (!result.products.length) {
          lines.push('Belum ada produk terlaris kemarin karena belum ada penjualan kemarin.');
        } else {
          lines.push(
            `Produk paling laris kemarin adalah ${result.products[0].name} dengan total ${result.products[0].total_qty} unit.`
          );
        }
        break;
      case 'top-selling':
        if (!result.products.length) {
          lines.push('Belum ada data produk terlaris karena penjualan masih kosong.');
        } else {
          lines.push(
            `Produk terlaris saat ini adalah ${result.products[0].name} dengan total ${result.products[0].total_qty} unit.`
          );
        }
        break;
      case 'sales-range': {
        const total = result.sales.reduce((sum, sale) => sum + Number(sale.total_amount || 0), 0);
        if (!result.sales.length) {
          lines.push(`Tidak ada transaksi pada rentang ${result.start} sampai ${result.end}.`);
        } else {
          lines.push(
            `Ada ${result.sales.length} transaksi dari ${result.start} sampai ${result.end} dengan total ${formatCurrency(total)}.`
          );
        }
        break;
      }
      case 'low-stock':
        if (!result.products.length) {
          lines.push('Saat ini belum ada produk yang masuk kategori stok rendah.');
        } else {
          lines.push(
            `Produk stok rendah saat ini antara lain ${result.products
              .slice(0, 3)
              .map((product) => `${product.name} (${product.stock} ${product.unit})`)
              .join(', ')}.`
          );
        }
        break;
      default:
        break;
    }
  }

  return lines.join('\n');
};

const synthesizeWithOllama = async (question, results) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: 'system',
            content:
              'Kamu adalah customer support toko. Jawab natural dalam bahasa Indonesia, ringkas, jelas, dan hanya gunakan data yang diberikan. Jika ada lebih dari satu pertanyaan, jawab semuanya dalam satu respons yang rapi. Jangan mengarang angka.',
          },
          {
            role: 'user',
            content: `Pertanyaan user: ${question}\n\nHasil query data toko:\n${JSON.stringify(results, null, 2)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Synth HTTP ${response.status}`);
    }

    const data = await response.json();
    return data?.message?.content?.trim() || null;
  } catch {
    return null;
  }
};

const chatFallbackWithOllama = async (question) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: 'system',
            content:
              'Kamu adalah customer support toko yang ramah. Jika user hanya menyapa, balas singkat dan natural dalam bahasa Indonesia lalu arahkan dengan halus bahwa kamu bisa membantu cek transaksi, omset, stok masuk, stok rendah, atau produk terlaris. Jangan tampilkan daftar template panjang kecuali user memintanya.',
          },
          {
            role: 'user',
            content: question,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Fallback HTTP ${response.status}`);
    }

    const data = await response.json();
    return data?.message?.content?.trim() || null;
  } catch {
    return null;
  }
};

export const handleChat = async (text) => {
  const actionsFromOllama = await planWithOllama(text);
  const heuristicActions = detectIntentsHeuristically(text);
  const actions = uniqueActions([...actionsFromOllama, ...heuristicActions]);

  if (!actions.length) {
    const ollamaFallback = await chatFallbackWithOllama(text);
    return {
      mode: ollamaFallback ? 'ollama' : 'local',
      answer:
        ollamaFallback ||
        'Halo, saya siap bantu. Kamu bisa langsung tanya soal transaksi, omset, stok masuk, stok rendah, atau produk paling laris.',
      data: {
        intent: 'unsupported',
        actions: [],
        supportedPrompt,
      },
    };
  }

  const results = (await Promise.all(actions.map(executeAction))).filter(Boolean);
  const ollamaAnswer = await synthesizeWithOllama(text, results);

  return {
    mode: ollamaAnswer ? 'ollama' : 'local',
    answer: ollamaAnswer || fallbackAnswerFromResults(results),
    data: {
      actions,
      results,
    },
  };
};
