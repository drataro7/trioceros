// WebAssembly ゼロ借用設計対応 JavaScript実装
import init_wasm, * as wasm_bindings from '../../pkg/data_engine_core.js';

let initialized = false;
let initPromise = null;

export async function initializeWasm() {
  if (!initPromise) {
    console.log('🚀 Starting Zero-Borrowing WASM initialization...');
    initPromise = init_wasm().then(() => {
      console.log('✅ Zero-Borrowing WASM module initialized successfully');
      initialized = true;
    }).catch(err => {
      console.error('❌ Failed to initialize WASM module:', err);
      throw err;
    });
  }
  return initPromise;
}

// ゼロ借用設計のChartEngine
export class ChartEngine {
  constructor() {
    if (!initialized) {
      throw new Error('WASM module not initialized. Call initializeWasm() first.');
    }
    
    console.log('🚀 ChartEngine: Zero-Borrowing WASM Architecture');
    
    // WASMエンジン（状態管理のみ）
    this.engine = new wasm_bindings.ChartEngine();
    
    // JavaScript側でデータを保持（WASMには渡すのみ）
    this.candleData = [];
    
    // 状態
    this.dataSet = false;
    this._callCount = 0;
    
    console.log('✅ Zero-Borrowing ChartEngine initialized');
  }
  
  // スケール設定（借用問題なし）
  set_scale(scale) {
    console.log(`Zero-Borrowing: Setting scale to: ${scale}`);
    
    if (typeof scale !== 'number' || isNaN(scale)) {
      console.error('Scale must be a valid number');
      return false;
    }
    
    try {
      const result = this.engine.set_scale(scale);
      console.log(`✅ Scale set: ${result}`);
      return result;
    } catch (err) {
      console.error('Error setting scale:', err);
      return false;
    }
  }
  
  // データ設定（所有権移譲で借用問題回避）
  set_data(data) {
    console.log(`Zero-Borrowing: Setting data with ${data.length} items`);
    
    if (!Array.isArray(data) || data.length === 0) {
      console.error('Invalid data provided');
      return false;
    }
    
    try {
      // データ検証とWASM変換
      const wasmCandles = [];
      
      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        
        const timestamp = Number(item.timestamp);
        const open = Number(item.open);
        const high = Number(item.high);
        const low = Number(item.low);
        const close = Number(item.close);
        const volume = Number(item.volume || 0);
        
        if (!isFinite(timestamp) || !isFinite(open) || !isFinite(high) || 
            !isFinite(low) || !isFinite(close)) {
          console.warn(`Skipping invalid data at index ${i}`);
          continue;
        }
        
        // WASMのCandleDataを作成（Copy traitにより借用問題なし）
        const wasmCandle = new wasm_bindings.CandleData(
          timestamp,
          open,
          Math.max(high, open, close),
          Math.min(low, open, close),
          close,
          Math.max(0, volume)
        );
        
        wasmCandles.push(wasmCandle);
      }
      
      if (wasmCandles.length === 0) {
        console.error('No valid candles after validation');
        return false;
      }
      
      // データ検証と修正（WASM関数使用）
      console.log('🔧 Validating and fixing data with WASM...');
      const validatedData = wasm_bindings.DataUtil.validate_and_fix_data(wasmCandles);
      console.log(`✅ Validated: ${validatedData.length} candles`);
      
      // JavaScript側でバックアップ保持
      this.candleData = validatedData;
      
      // WASMエンジンには状態のみ設定（データは保存しない）
      const result = this.engine.set_data_info(validatedData.length);
      
      if (result) {
        this.dataSet = true;
        console.log(`✅ Zero-Borrowing data set: ${validatedData.length} candles`);
        return true;
      } else {
        console.error('Failed to set data info in WASM engine');
        return false;
      }
      
    } catch (err) {
      console.error('Zero-Borrowing: Error setting data:', err);
      return false;
    }
  }
  
  // 可視範囲更新（借用問題なし）
  update_visible_range(start, end) {
    this._callCount++;
    const callId = this._callCount;
    
    console.log(`Zero-Borrowing[${callId}]: Updating visible range: ${start} to ${end}`);
    
    if (!this.dataSet) {
      console.warn(`Zero-Borrowing[${callId}]: No data set`);
      return true;
    }
    
    if (typeof start !== 'number' || typeof end !== 'number') {
      console.error(`Zero-Borrowing[${callId}]: Invalid parameters`);
      return false;
    }
    
    try {
      // WASM関数呼び出し（借用問題なし）
      const result = this.engine.update_visible_range(start, end);
      
      if (result) {
        console.log(`✅ Zero-Borrowing[${callId}]: Range updated successfully`);
        return true;
      } else {
        console.error(`Zero-Borrowing[${callId}]: Failed to update range`);
        return false;
      }
    } catch (err) {
      console.error(`Zero-Borrowing[${callId}]: Error updating range:`, err);
      return false;
    }
  }
  
  // 表示データ取得（WASMの高速処理を活用）
  get_display_data(width) {
    console.log(`Zero-Borrowing: Getting display data for width: ${width}`);
    
    if (!this.dataSet || width <= 0) {
      return [];
    }
    
    try {
      // 可視範囲のデータを取得
      const visibleStart = this.engine.get_visible_start();
      const visibleEnd = this.engine.get_visible_end();
      const scale = this.engine.get_scale();
      
      console.log(`📊 Visible range: [${visibleStart}, ${visibleEnd}], scale: ${scale}`);
      
      // 可視範囲のデータを抽出
      const visibleData = this.candleData.slice(visibleStart, visibleEnd);
      
      if (visibleData.length === 0) {
        return [];
      }
      
      // WASMの高速サンプリング関数を使用（所有権移譲）
      const sampledData = wasm_bindings.ChartCalculator.sample_data(
        visibleData,  // 所有権を移譲
        width,
        scale
      );
      
      console.log(`✅ Sampled to ${sampledData.length} points using WASM`);
      return sampledData;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error getting display data:', err);
      return [];
    }
  }
  
  // 価格範囲取得（WASMの高速計算を活用）
  get_price_range() {
    console.log('Zero-Borrowing: Getting price range');
    
    if (!this.dataSet) {
      return [0, 100];
    }
    
    try {
      // 可視範囲のデータを取得
      const visibleStart = this.engine.get_visible_start();
      const visibleEnd = this.engine.get_visible_end();
      
      // WASMの高速価格範囲計算を使用（所有権移譲）
      const priceRange = wasm_bindings.ChartCalculator.calculate_price_range(
        [...this.candleData],  // クローンして所有権移譲
        visibleStart,
        visibleEnd
      );
      
      console.log(`✅ Price range: [${priceRange[0]?.toFixed(2)}, ${priceRange[1]?.toFixed(2)}]`);
      return priceRange;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error getting price range:', err);
      return [0, 100];
    }
  }
  
  // SMA計算（WASMの高速計算）
  calculate_sma(period, id) {
    console.log(`Zero-Borrowing: Calculating SMA(${period}) -> ${id}`);
    
    if (!this.dataSet || typeof period !== 'number' || period <= 0) {
      return false;
    }
    
    try {
      // 終値配列を抽出（WASM関数使用）
      const closePrices = wasm_bindings.ChartCalculator.extract_close_prices([...this.candleData]);
      
      // WASMでSMA計算（高速）
      const smaValues = wasm_bindings.ChartCalculator.calculate_sma(closePrices, period);
      
      // 結果をエンジンに保存
      const result = this.engine.store_indicator(id, smaValues);
      
      console.log(`✅ SMA(${period}) calculated: ${smaValues.length} values`);
      return result;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error calculating SMA:', err);
      return false;
    }
  }
  
  // EMA計算（WASMの高速計算）
  calculate_ema(period, id) {
    console.log(`Zero-Borrowing: Calculating EMA(${period}) -> ${id}`);
    
    if (!this.dataSet || typeof period !== 'number' || period <= 0) {
      return false;
    }
    
    try {
      const closePrices = wasm_bindings.ChartCalculator.extract_close_prices([...this.candleData]);
      const emaValues = wasm_bindings.ChartCalculator.calculate_ema(closePrices, period);
      const result = this.engine.store_indicator(id, emaValues);
      
      console.log(`✅ EMA(${period}) calculated: ${emaValues.length} values`);
      return result;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error calculating EMA:', err);
      return false;
    }
  }
  
  // RSI計算（WASMの高速計算）
  calculate_rsi(period, id) {
    console.log(`Zero-Borrowing: Calculating RSI(${period}) -> ${id}`);
    
    if (!this.dataSet || typeof period !== 'number' || period <= 0) {
      return false;
    }
    
    try {
      const closePrices = wasm_bindings.ChartCalculator.extract_close_prices([...this.candleData]);
      const rsiValues = wasm_bindings.ChartCalculator.calculate_rsi(closePrices, period);
      const result = this.engine.store_indicator(id, rsiValues);
      
      console.log(`✅ RSI(${period}) calculated: ${rsiValues.length} values`);
      return result;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error calculating RSI:', err);
      return false;
    }
  }
  
  // MACD計算（簡易版）
  calculate_macd(fastPeriod, slowPeriod, signalPeriod, id) {
    console.log(`Zero-Borrowing: Calculating MACD(${fastPeriod},${slowPeriod},${signalPeriod})`);
    
    try {
      const closePrices = wasm_bindings.ChartCalculator.extract_close_prices([...this.candleData]);
      
      // 高速EMA計算でMACDライン作成
      const fastEma = wasm_bindings.ChartCalculator.calculate_ema(closePrices, fastPeriod);
      const slowEma = wasm_bindings.ChartCalculator.calculate_ema(closePrices, slowPeriod);
      
      // MACDライン計算
      const macdLine = fastEma.map((fast, i) => fast - (slowEma[i] || 0));
      
      // シグナルライン計算
      const signalLine = wasm_bindings.ChartCalculator.calculate_ema(macdLine, signalPeriod);
      
      // 結果を保存
      this.engine.store_indicator(`${id}_line`, macdLine);
      this.engine.store_indicator(`${id}_signal`, signalLine);
      
      // ヒストグラム計算
      const histogram = macdLine.map((line, i) => line - (signalLine[i] || 0));
      this.engine.store_indicator(`${id}_histogram`, histogram);
      
      console.log(`✅ MACD calculated: line(${macdLine.length}), signal(${signalLine.length}), histogram(${histogram.length})`);
      return true;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error calculating MACD:', err);
      return false;
    }
  }
  
  // 指標データ取得
  get_indicator_data(indicatorId) {
    console.log(`Zero-Borrowing: Getting indicator data for: ${indicatorId}`);
    
    try {
      const data = this.engine.get_indicator(indicatorId);
      console.log(`✅ Retrieved ${data.length} indicator values for ${indicatorId}`);
      return data;
    } catch (err) {
      console.error('Zero-Borrowing: Error getting indicator data:', err);
      return [];
    }
  }
  
  // 指標の存在確認
  has_indicator(id) {
    try {
      return this.engine.has_indicator(id);
    } catch (err) {
      console.error('Zero-Borrowing: Error checking indicator:', err);
      return false;
    }
  }
  
  // デバッグ情報取得
  get_debug_info() {
    try {
      return {
        dataLength: this.engine.get_data_length(),
        visibleStart: this.engine.get_visible_start(),
        visibleEnd: this.engine.get_visible_end(),
        scale: this.engine.get_scale(),
        candleCount: this.candleData.length,
        dataSet: this.dataSet
      };
    } catch (err) {
      console.error('Zero-Borrowing: Error getting debug info:', err);
      return {};
    }
  }
}

// DataProcessor（高速WASM処理版）
export class DataProcessor {
  constructor(timeframe) {
    if (!initialized) {
      throw new Error('WASM module not initialized. Call initializeWasm() first.');
    }
    
    console.log(`Zero-Borrowing DataProcessor: timeframe ${timeframe} minutes`);
    this.timeframe = timeframe;
  }
  
  set_time_frame(timeframe) {
    this.timeframe = timeframe;
    console.log(`DataProcessor timeframe updated to: ${timeframe}`);
    return true;
  }
  
  // データリサンプリング（WASMの高速処理）
  resample_data(data) {
    console.log(`Zero-Borrowing: Resampling ${data.length} items to ${this.timeframe}min timeframe`);
    
    if (!Array.isArray(data) || data.length === 0) {
      return data;
    }
    
    try {
      // WASMのCandleDataに変換
      const wasmCandles = data.map(item => new wasm_bindings.CandleData(
        item.timestamp, item.open, item.high, item.low, item.close, item.volume || 0
      ));
      
      // WASMの高速リサンプリング
      const resampled = wasm_bindings.DataUtil.resample_to_timeframe(
        wasmCandles, 
        this.timeframe
      );
      
      console.log(`✅ Resampled to ${resampled.length} items using WASM`);
      return resampled;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error resampling data:', err);
      return data;
    }
  }
  
  // 欠損データ補完（JavaScript実装、将来WASMに移行可能）
  fill_missing_data(data) {
    console.log(`Zero-Borrowing: Filling missing data for ${data.length} items`);
    
    if (!Array.isArray(data) || data.length < 2) {
      return data;
    }
    
    try {
      const timeframeMs = this.timeframe * 60 * 1000;
      const filled = [];
      
      filled.push(data[0]);
      
      for (let i = 1; i < data.length; i++) {
        const prev = data[i - 1];
        const current = data[i];
        
        const expectedTime = prev.timestamp + timeframeMs;
        const timeDiff = current.timestamp - expectedTime;
        
        if (timeDiff > timeframeMs * 0.5) {
          // 欠損期間を補間
          const missingCount = Math.floor(timeDiff / timeframeMs);
          
          for (let j = 1; j <= missingCount; j++) {
            filled.push(new CandleData(
              expectedTime + (j - 1) * timeframeMs,
              prev.close, prev.close, prev.close, prev.close, 0
            ));
          }
        }
        
        filled.push(current);
      }
      
      console.log(`✅ Filled missing data: ${data.length} -> ${filled.length} items`);
      return filled;
      
    } catch (err) {
      console.error('Zero-Borrowing: Error filling missing data:', err);
      return data;
    }
  }
}

// CandleData（互換性維持）
export class CandleData {
  constructor(timestamp, open, high, low, close, volume) {
    this.timestamp = Number(timestamp);
    this.open = Number(open);
    this.high = Number(high);
    this.low = Number(low);
    this.close = Number(close);
    this.volume = Number(volume || 0);
  }
  
  get_timestamp() { return this.timestamp; }
  get_open() { return this.open; }
  get_high() { return this.high; }
  get_low() { return this.low; }
  get_close() { return this.close; }
  get_volume() { return this.volume; }
  
  to_json() {
    return {
      timestamp: this.timestamp,
      open: this.open,
      high: this.high,
      low: this.low,
      close: this.close,
      volume: this.volume
    };
  }
  
  to_string() {
    return `CandleData(${new Date(this.timestamp).toISOString()}, O:${this.open}, H:${this.high}, L:${this.low}, C:${this.close}, V:${this.volume})`;
  }
}

export default wasm_bindings;