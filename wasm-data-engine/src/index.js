
//WASMモジュールのインポート（pkgディレクトリから）
import * as wasm from '../pkg/data_engine_core.js';

//コンポーネントのインポート
import { TradingChart} from './js/chart.js';
import { ChartDataAPI } from './js/api/data_api.js';

//CSS
import './styles.css';


//エクスポート
export { TradingChart, ChartDataAPI };

//初期化関数
export async function initializeChart(container, options = {}) {
    //WASMの初期化を待機
    try {
        //チャートの作成
        const chart = new TradingChart(container, options);

        //APIのセットアップ
        const api = new ChartDataAPI(options.api);

        //データの取得と設定
        if (options.loadInitialData != false) {
            const data = await api.fetchCandles(
                options.symbol,
                options.interval,
                options.limit
            );

            chart.setData(data);
        }

        return { chart, api };
    } catch (err) {
        console.error('Failed to initialize chart:', err);
        throw err;
    }
 }

 //グローバルスコープにエクスポート（CDNでの使用向け）
 if (typeof window !== 'undefined') {
    window.TradingChart = TradingChart;
    window.ChartDataAPI = ChartDataAPI;
    window.initializeChart = initializeChart;
 }