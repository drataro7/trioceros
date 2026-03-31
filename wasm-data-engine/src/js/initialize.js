// チャート初期化用のグローバル関数
import { TradingChart } from './chart.js';
import { ChartDataAPI } from './api/data_api.js';

// グローバル関数としてinitializeChartを登録
window.initializeChart = async function(containerId, options = {}) {
  console.log('🚀 チャート初期化開始...');
  
  try {
    // チャートインスタンスを作成
    const chart = new TradingChart(containerId, options);
    await chart.waitForInitialization();
    
    console.log('✅ チャートインスタンス作成完了');
    
    // APIインスタンスを作成
    const api = new ChartDataAPI(options.api || {});
    
    // 初期データを読み込む
    if (options.loadInitialData) {
      console.log('📊 初期データ読み込み中...');
      const symbol = document.getElementById('symbol-select')?.value || 'BTCUSD';
      const data = await api.fetchCandles(symbol);
      chart.setData(data);
      console.log(`✅ ${data.length}件のデータを読み込み完了`);
    }
    
    return { chart, api };
  } catch (error) {
    console.error('❌ チャート初期化エラー:', error);
    throw error;
  }
};

// モジュールとしてもエクスポート
export { TradingChart, ChartDataAPI };
