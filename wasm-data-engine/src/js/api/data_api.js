/**
 * チャートデータ取得API
 */
import { createTestCandleData } from '../test/data_helper.js';

export class ChartDataAPI {
  /**
   * API初期化
   * @param {Object} options - API設定オプション
   */
  constructor(options = {}) {
    this.options = Object.assign({
      baseUrl: 'https://api.example.com/v1', // APIのベースURL
      apiKey: null,                         // APIキー
      defaultSymbol: 'BTCUSD',              // デフォルトの通貨ペア
      defaultInterval: '1m',                // デフォルトの時間間隔
      useMockData: true,                    // 開発中はモックデータを使用するフラグ
      mockDataCount: 1000                   // モックデータの件数
    }, options);
    
    // モックデータをメモリに保持
    this.mockData = null;
  }
  
  /**
   * ローソク足データの取得
   * @param {string} symbol - 通貨ペア
   * @param {string} interval - 時間間隔
   * @param {number} limit - 取得件数
   * @param {number} startTime - 開始時間（ミリ秒タイムスタンプ）
   * @param {number} endTime - 終了時間（ミリ秒タイムスタンプ）
   * @return {Promise<Array>} ローソク足データ配列
   */
  async fetchCandles(
    symbol = this.options.defaultSymbol,
    interval = this.options.defaultInterval,
    limit = 1000,
    startTime = null,
    endTime = null
  ) {
    // 開発中または明示的にモックデータが指定されている場合
    if (this.options.useMockData) {
      console.log(`[DEV] Fetching mock candles for ${symbol}, interval: ${interval}, limit: ${limit}`);
      
      // モックデータがまだ生成されていない場合は生成
      if (!this.mockData) {
        this.mockData = this._generateDummyData(this.options.mockDataCount);
      }
      
      // 期間でフィルタリング
      let filteredData = [...this.mockData];
      
      if (startTime) {
        filteredData = filteredData.filter(candle => candle.timestamp >= startTime);
      }
      
      if (endTime) {
        filteredData = filteredData.filter(candle => candle.timestamp <= endTime);
      }
      
      // 件数制限
      return filteredData.slice(-limit);
    }
    
    // 実際のAPI呼び出しコード
    try {
      // URLパラメータの構築
      const params = new URLSearchParams();
      params.append('symbol', symbol);
      params.append('interval', interval);
      params.append('limit', limit.toString());
      
      if (startTime) {
        params.append('startTime', startTime.toString());
      }
      
      if (endTime) {
        params.append('endTime', endTime.toString());
      }
      
      // APIリクエスト
      const url = `${this.options.baseUrl}/candles?${params.toString()}`;
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (this.options.apiKey) {
        headers['X-API-KEY'] = this.options.apiKey;
      }
      
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // データの形式を変換
      return this._formatCandleData(data);
    } catch (error) {
      console.error('Failed to fetch candle data:', error);
      
      // エラー時はダミーデータを返す
      if (!this.mockData) {
        this.mockData = this._generateDummyData(this.options.mockDataCount);
      }
      return this.mockData.slice(-limit);
    }
  }
  
  /**
   * APIレスポンスのフォーマット変換
   * @param {Array} data - APIからのレスポンスデータ
   * @return {Array} フォーマット済みデータ
   */
  _formatCandleData(data) {
    // APIによってフォーマットが異なるため、必要に応じて変換ロジックを実装
    // 例: Binance APIの場合は [time, open, high, low, close, volume, ...] の配列
    
    return data.map(item => {
      // 配列の場合
      if (Array.isArray(item)) {
        return {
          timestamp: item[0],
          open: parseFloat(item[1]),
          high: parseFloat(item[2]),
          low: parseFloat(item[3]),
          close: parseFloat(item[4]),
          volume: parseFloat(item[5])
        };
      }
      
      // オブジェクトの場合はそのまま返す（必要なプロパティが揃っていることを確認）
      return {
        timestamp: item.timestamp || item.time,
        open: parseFloat(item.open),
        high: parseFloat(item.high),
        low: parseFloat(item.low),
        close: parseFloat(item.close),
        volume: parseFloat(item.volume || 0)
      };
    });
  }
  
  /**
   * ダミーデータの生成（テスト用）
   * @param {number} count - 生成するデータ件数
   * @return {Array} ダミーデータ配列
   */
  _generateDummyData(count = 100) {
    return createTestCandleData(count);
  }
  
  /**
   * 利用可能なシンボル（銘柄）の取得
   * @return {Promise<Array>} 利用可能なシンボルのリスト
   */
  async getAvailableSymbols() {
    // モックデータの場合は固定リストを返す
    if (this.options.useMockData) {
      return [
        { symbol: 'BTCUSD', name: 'Bitcoin/USD' },
        { symbol: 'ETHUSD', name: 'Ethereum/USD' },
        { symbol: 'XRPUSD', name: 'Ripple/USD' },
        { symbol: 'LTCUSD', name: 'Litecoin/USD' },
        { symbol: 'ADAUSD', name: 'Cardano/USD' }
      ];
    }
    
    // 実際のAPI呼び出しコード
    try {
      const url = `${this.options.baseUrl}/symbols`;
      const headers = { 'Content-Type': 'application/json' };
      
      if (this.options.apiKey) {
        headers['X-API-KEY'] = this.options.apiKey;
      }
      
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch available symbols:', error);
      // エラー時はダミーデータを返す
      return [
        { symbol: 'BTCUSD', name: 'Bitcoin/USD' },
        { symbol: 'ETHUSD', name: 'Ethereum/USD' }
      ];
    }
  }
  
  /**
   * 利用可能な時間枠の取得
   * @return {Promise<Array>} 利用可能な時間枠のリスト
   */
  async getAvailableTimeframes() {
    // モックデータまたは実際のAPIどちらでも同じ値を返す
    return [
      { value: '1m', name: '1分' },
      { value: '5m', name: '5分' },
      { value: '15m', name: '15分' },
      { value: '30m', name: '30分' },
      { value: '1h', name: '1時間' },
      { value: '4h', name: '4時間' },
      { value: '1d', name: '日足' },
      { value: '1w', name: '週足' }
    ];
  }
}