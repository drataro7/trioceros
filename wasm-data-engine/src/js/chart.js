// 直接wasmディレクトリからモジュールをインポート
import { initializeWasm, ChartEngine, CandleData, DataProcessor } from '../wasm/index.js';
import { CanvasRenderer, WebGLRenderer } from './renderer.js';
import { ChartControls } from './ui/controls.js';
import { ThemeManager, THEMES } from './ui/themes.js';

/**
 * メインチャートクラス
 * WebAssemblyのエンジンとJSのレンダラーを組み合わせる
 */
export class TradingChart {
  /**
   * チャート初期化
   * @param {HTMLElement|string} container - チャートを表示するコンテナ要素またはID
   * @param {Object} options - チャート設定オプション
   */
  constructor(container, options = {}) {
    this.options = Object.assign({
      width: 800,
      height: 500,
      timeframe: 15, // デフォルトの時間枠（分）
      renderer: 'webgl', // 'canvas' または 'webgl'
      theme: 'default', // 'default' または 'dark'
      indicators: [], // 表示する指標のリスト
    }, options);
    
    // コンテナ要素の取得
    this.container = typeof container === 'string' 
      ? document.getElementById(container) 
      : container;
    
    if (!this.container) {
      throw new Error('Container element not found');
    }
    
    // チャートエリアとコントロールを含むDOM構造を作成
    this._setupDOM();
    
    // WASMモジュールの初期化状態をチェック
    this.initialized = false;
    this.engine = null;
    this.dataProcessor = null;
    
    // 初期化処理を実行
    this._initialize();
    
    // レンダラーを初期化
    this.renderer = this.options.renderer === 'webgl'
      ? new WebGLRenderer(this.canvas, this._getTheme())
      : new CanvasRenderer(this.canvas, this._getTheme());
    
    // UI制御の初期化
    this.controls = new ChartControls(this.controlsContainer, this);
    
    // チャートのイベント処理を設定
    this._setupEvents();
    
    // 描画状態を初期化
    this.visibleRange = { start: 0, end: 0 };
    this.scale = 1.0;
    this.isLoading = false;
    this.animationFrameId = null;
    
    // データセット
    this.rawData = [];
    this.data = [];
    
    // 初期化を実行
    this._initialize().catch(err => {
      console.error('チャートの初期化に失敗しました:', err);
    });
  }
  
  /**
   * WASMモジュールの非同期初期化
   */
  async _initialize() {
    try {
      // WASMモジュールを初期化
      await initializeWasm();
      
      // WASMチャートエンジンを初期化
      this.engine = new ChartEngine();
      
      // データプロセッサーを初期化
      this.dataProcessor = new DataProcessor(this.options.timeframe);
      
      // 初期スケーリングを設定
      this.engine.set_scale(this.scale);
      
      this.initialized = true;
      console.log('WASMモジュールが正常に初期化されました');
    } catch (err) {
      console.error('WASMモジュールの初期化に失敗しました:', err);
      throw new Error('Failed to initialize chart: ' + err);
    }
  }
  
  /**
   * DOM要素のセットアップ
   */
  _setupDOM() {
    // メインコンテナをクリア
    this.container.innerHTML = '';
    this.container.style.position = 'relative';
    this.container.style.width = `${this.options.width}px`;
    this.container.style.height = `${this.options.height}px`;
    
    // チャートキャンバス
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.options.width;
    this.canvas.height = this.options.height;
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.container.appendChild(this.canvas);
    
    // コントロールコンテナ
    this.controlsContainer = document.createElement('div');
    this.controlsContainer.style.position = 'absolute';
    this.controlsContainer.style.top = '10px';
    this.controlsContainer.style.right = '10px';
    this.controlsContainer.style.zIndex = '10';
    this.container.appendChild(this.controlsContainer);
    
    // ローディングインジケータ
    this.loadingIndicator = document.createElement('div');
    this.loadingIndicator.style.position = 'absolute';
    this.loadingIndicator.style.top = '50%';
    this.loadingIndicator.style.left = '50%';
    this.loadingIndicator.style.transform = 'translate(-50%, -50%)';
    this.loadingIndicator.style.background = 'rgba(0, 0, 0, 0.7)';
    this.loadingIndicator.style.color = 'white';
    this.loadingIndicator.style.padding = '10px 15px';
    this.loadingIndicator.style.borderRadius = '5px';
    this.loadingIndicator.style.display = 'none';
    this.loadingIndicator.textContent = 'Loading...';
    this.container.appendChild(this.loadingIndicator);
  }
  
  /**
   * イベント処理のセットアップ
   */
  _setupEvents() {
    // マウス/タッチイベント
    let lastX = null;
    let isDragging = false;
    let dragThreshold = 5; // ドラッグと判定するのに必要な最小ピクセル数
    let startX = null;
    let isClick = true; // クリックかドラッグかを判定
    
    // マウスダウン/タッチスタート
    const handleStart = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      
      // マウス位置を記録
      lastX = clientX;
      startX = clientX;
      isClick = true;
      
      // レンダラーにマウス位置を伝える（ツールチップ表示用）
      const rect = this.canvas.getBoundingClientRect();
      this.renderer.setMousePosition(clientX - rect.left, clientY - rect.top);
      
      // ドラッグ開始
      isDragging = true;
      this.canvas.style.cursor = 'grabbing';
    };
    
    // レンダリングの頻度を制限するための変数
    let lastRenderTime = 0;
    const renderThrottle = 50; // レンダリングの間隔（ミリ秒）
    
    // マウス移動/タッチ移動
    const handleMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      
      // レンダラーにマウス位置を伝える（ツールチップ表示用）
      const rect = this.canvas.getBoundingClientRect();
      this.renderer.setMousePosition(clientX - rect.left, clientY - rect.top);
      
      // ドラッグ中のみスクロール処理
      if (isDragging) {
        // ドラッグ距離が閾値を超えたらクリックではなくドラッグと判定
        if (isClick && Math.abs(clientX - startX) > dragThreshold) {
          isClick = false;
        }
        
        const deltaX = clientX - lastX;
        if (!isClick && deltaX !== 0) {
          lastX = clientX;
          // スクロール量を調整（感度を下げる）
          this._pan(deltaX * 0.5);
        }
      }
      
      // レンダリングの頻度を制限
      const now = Date.now();
      if (now - lastRenderTime > renderThrottle) {
        lastRenderTime = now;
        this.render();
      }
    };
    
    // マウスアップ/タッチエンド
    const handleEnd = () => {
      isDragging = false;
      this.canvas.style.cursor = 'default';
    };
    
    // ホイールズーム
    const handleWheel = (e) => {
      e.preventDefault();
      
      // ズーム量を計算（deltaYが負の場合はズームイン、正の場合はズームアウト）
      const zoomFactor = -e.deltaY / 500;
      this._zoom(zoomFactor, e.clientX - this.canvas.getBoundingClientRect().left);
    };
    
    // イベントリスナー登録
    this.canvas.addEventListener('mousedown', handleStart);
    this.canvas.addEventListener('touchstart', handleStart);
    this.canvas.addEventListener('mousemove', handleMove);
    this.canvas.addEventListener('touchmove', handleMove);
    this.canvas.addEventListener('mouseup', handleEnd);
    this.canvas.addEventListener('touchend', handleEnd);
    this.canvas.addEventListener('mouseleave', handleEnd);
    this.canvas.addEventListener('wheel', handleWheel);
    
    // ウィンドウリサイズ時の処理
    window.addEventListener('resize', this._handleResize.bind(this));
  }
  
  /**
   * テーマの取得
   */
  _getTheme() {
    // THEMESオブジェクトからテーマを取得
    const themeName = this.options.theme === 'dark' ? 'dark' : 
                     (this.options.theme === 'light' ? 'light' : 'light');
    return THEMES[themeName];
  }
  
  /**
   * リサイズハンドラー
   */
  _handleResize() {
    const containerWidth = this.container.clientWidth;
    
    // キャンバスサイズを更新
    this.canvas.width = containerWidth;
    
    // レンダラーに通知
    this.renderer.resize(this.canvas.width, this.canvas.height);
    
    // 再描画
    this.render();
  }
  
  /**
   * チャートへのデータ設定
   * @param {Array} data - ローソク足データの配列
   */
  async setData(data) {
    this.isLoading = true;
    this._showLoading();
    
    // 初期化が完了していない場合は待つ
    if (!this.initialized) {
      try {
        await this._initialize();
      } catch (err) {
        console.error('初期化に失敗しました:', err);
        this.isLoading = false;
        this._hideLoading();
        return;
      }
    }
    
    // 生データを保持
    this.rawData = data;
    
    // データを処理（リサンプリングやクリーニング）
    this.data = this._processData(data);
    
    // WASMエンジンが初期化されているか確認
    if (!this.engine) {
      console.error('WASMエンジンが初期化されていません');
      this.isLoading = false;
      this._hideLoading();
      return;
    }
    
    try {
      // WASM エンジンにデータをセット
      const candles = this.data.map(d => new CandleData(
        d.timestamp,
        d.open,
        d.high,
        d.low,
        d.close,
        d.volume || 0
      ));
      
      this.engine.set_data(candles);
      
      // デフォルトの可視範囲をセット
      this._setVisibleRange(Math.max(0, this.data.length - 100), this.data.length);
      
      // 指標の計算
      this._calculateIndicators();
      
      this.isLoading = false;
      this._hideLoading();
      
      // レンダリング開始
      this.render();
    } catch (err) {
      console.error('WASMエンジンへのデータ設定中にエラーが発生しました:', err);
      this.isLoading = false;
      this._hideLoading();
    }
  }
  
  /**
   * 指標の計算
   */
  _calculateIndicators() {
    // 初期化が完了していない場合は何もしない
    if (!this.initialized || !this.engine) {
      console.warn('エンジンが初期化されていないため、指標計算をスキップします');
      return;
    }
    
    try {
      for (const indicator of this.options.indicators) {
        switch (indicator.type) {
          case 'sma':
            this.engine.calculate_sma(indicator.period, `sma-${indicator.period}`);
            break;
          case 'ema':
            this.engine.calculate_ema(indicator.period, `ema-${indicator.period}`);
            break;
          case 'rsi':
            this.engine.calculate_rsi(indicator.period, `rsi-${indicator.period}`);
            break;
          case 'macd':
            this.engine.calculate_macd(
              indicator.fastPeriod, 
              indicator.slowPeriod, 
              indicator.signalPeriod, 
              'macd'
            );
            break;
        }
      }
    } catch (err) {
      console.error('指標計算中にエラーが発生しました:', err);
    }
  }
  
  /**
   * データ処理
   * @param {Array} data - 生データ
   */
  _processData(data) {
    // 初期化が完了していない場合は元のデータをそのまま返す
    if (!this.initialized || !this.dataProcessor) {
      console.warn('データプロセッサが初期化されていないため、元のデータをそのまま使用します');
      return data;
    }
    
    try {
      // データの時間枠変更
      let processed = this.dataProcessor.resample_data(data.map(d => new CandleData(
        d.timestamp,
        d.open,
        d.high,
        d.low,
        d.close,
        d.volume || 0
      )));
      
      // 欠損データの補間
      processed = this.dataProcessor.fill_missing_data(processed);
      
      return processed.map(d => ({
        timestamp: d.timestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: d.volume
      }));
    } catch (err) {
      console.error('データ処理中にエラーが発生しました:', err);
      // エラー時は元のデータをそのまま返す
      return data;
    }
  }
  
  /**
   * 可視範囲の設定
   * @param {number} start - 開始インデックス
   * @param {number} end - 終了インデックス
   */
  _setVisibleRange(start, end) {
    this.visibleRange = { start, end };
    
    // 初期化が完了している場合のみ実行
    if (this.initialized && this.engine) {
      this.engine.update_visible_range(start, end);
    }
  }
  
  /**
   * パン操作（左右スクロール）
   * @param {number} deltaX - X方向の移動量（ピクセル）
   */
  _pan(deltaX) {
    // ピクセル移動量をデータポイント移動量に変換
    const pointsPerPixel = (this.visibleRange.end - this.visibleRange.start) / this.canvas.width;
    
    // 小さすぎる移動は無視する
    if (Math.abs(deltaX) < 1) return;
    
    const deltaPoints = Math.round(deltaX * pointsPerPixel);
    
    if (deltaPoints !== 0) {
      let newStart = this.visibleRange.start - deltaPoints;
      let newEnd = this.visibleRange.end - deltaPoints;
      
      // 範囲のバウンダリチェック
      if (newStart < 0) {
        newEnd = newEnd - newStart; // スタートを0にするために差分を加算
        newStart = 0;
      }
      
      if (newEnd > this.data.length) {
        newStart = Math.max(0, newStart - (newEnd - this.data.length));
        newEnd = this.data.length;
      }
      
      this._setVisibleRange(newStart, newEnd);
      this.render();
    }
  }
  
  /**
   * ズーム操作
   * @param {number} factor - ズーム係数（正の値でズームイン、負の値でズームアウト）
   * @param {number} centerX - ズーム中心のX座標
   */
  _zoom(factor, centerX) {
    // 初期化が完了していない場合は何もしない
    if (!this.initialized || !this.engine) return;
    // 現在の表示範囲
    const visiblePointsCount = this.visibleRange.end - this.visibleRange.start;
    
    // 中心位置の計算（0～1の値）
    const centerRatio = centerX / this.canvas.width;
    
    // 新しいズーム後の表示ポイント数
    const newPointsCount = Math.max(
      10, // 最小ズーム（少なくとも10ポイント表示）
      Math.min(
        this.data.length, // 最大ズーム（全データ）
        visiblePointsCount * (1 - factor)
      )
    );
    
    // 開始と終了インデックスの計算
    const delta = newPointsCount - visiblePointsCount;
    const startDelta = Math.round(delta * centerRatio);
    const endDelta = delta - startDelta;
    
    let newStart = Math.max(0, this.visibleRange.start - startDelta);
    let newEnd = Math.min(this.data.length, this.visibleRange.end + endDelta);
    
    // スケールを更新
    this.scale = visiblePointsCount / newPointsCount;
    this.engine.set_scale(this.scale);
    
    // 可視範囲を更新
    this._setVisibleRange(newStart, newEnd);
    this.render();
  }
  
  /**
   * ローディングインジケータの表示
   */
  _showLoading() {
    this.loadingIndicator.style.display = 'block';
  }
  
  /**
   * ローディングインジケータの非表示
   */
  _hideLoading() {
    this.loadingIndicator.style.display = 'none';
  }
  
  /**
   * チャートレンダリング
   */
  render() {
    // 初期化が完了していない場合はレンダリングしない
    if (!this.initialized || this.isLoading || !this.data.length) return;
    
    // アニメーションフレームをキャンセル（連続レンダリング防止）
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    // 新しいフレームをリクエスト
    this.animationFrameId = requestAnimationFrame(() => {
      try {
        // 表示データの取得
        let displayData = [];
        try {
          displayData = this.engine.get_display_data(this.canvas.width) || [];
        } catch (err) {
          console.error('Error getting display data:', err);
          // エラー時は空の配列を使用
          displayData = [];
        }
        
        // 価格範囲の取得
        let priceRange = [0, 100];
        try {
          priceRange = this.engine.get_price_range() || [0, 100];
        } catch (err) {
          console.error('Error getting price range:', err);
          // エラー時はデフォルト値を使用
          priceRange = [0, 100];
        }
        
        // 指標データの取得
        const indicators = {};
        if (this.options.indicators && Array.isArray(this.options.indicators)) {
          for (const indicator of this.options.indicators) {
            try {
              switch (indicator.type) {
                case 'sma':
                  indicators[`sma-${indicator.period}`] = this.engine.get_indicator_data(`sma-${indicator.period}`) || [];
                  break;
                case 'ema':
                  indicators[`ema-${indicator.period}`] = this.engine.get_indicator_data(`ema-${indicator.period}`) || [];
                  break;
                case 'rsi':
                  indicators[`rsi-${indicator.period}`] = this.engine.get_indicator_data(`rsi-${indicator.period}`) || [];
                  break;
                case 'macd':
                  indicators['macd_line'] = this.engine.get_indicator_data('macd_line') || [];
                  indicators['macd_signal'] = this.engine.get_indicator_data('macd_signal') || [];
                  indicators['macd_histogram'] = this.engine.get_indicator_data('macd_histogram') || [];
                  break;
              }
            } catch (err) {
              console.error(`Error getting indicator data for ${indicator.type}:`, err);
              // エラー時は空の配列を使用
            }
          }
        }
        
        // レンダラーに描画指示
        if (this.renderer && typeof this.renderer.render === 'function') {
          this.renderer.render(displayData, indicators, priceRange);
        } else {
          console.error('Renderer is not properly initialized');
        }
      } catch (err) {
        console.error('Error during chart rendering:', err);
        // 変数スコープの問題を修正
        console.error('Error details:', {
          message: err.message,
          stack: err.stack,
          name: err.name,
          // 変数が定義されているか確認
          displayDataStatus: typeof displayData !== 'undefined' ? 'exists' : 'missing',
          indicatorsStatus: typeof indicators !== 'undefined' ? `has ${Object.keys(indicators).length} items` : 'missing',
          priceRangeStatus: typeof priceRange !== 'undefined' ? `[${priceRange}]` : 'missing',
          rendererStatus: this.renderer ? (typeof this.renderer.render === 'function' ? 'valid' : 'invalid method') : 'missing'
        });
      }
    });
  }
  
  /**
   * チャートリソースの解放
   */
  destroy() {
    // アニメーションフレームをキャンセル
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    // イベントリスナーの削除とリソース解放
    window.removeEventListener('resize', this._handleResize);
    
    // レンダラーのクリーンアップ
    if (this.renderer && this.renderer.destroy) {
      this.renderer.destroy();
    }
    
    // DOM要素のクリーンアップ
    this.container.innerHTML = '';
  }
  
  /**
   * 時間枠の変更
   * @param {number} timeframe - 新しい時間枠（分）
   */
  setTimeframe(timeframe) {
    this.options.timeframe = timeframe;
    this.dataProcessor.set_time_frame(timeframe);
    
    // データを再処理して表示
    if (this.rawData.length) {
      this.setData(this.rawData);
    }
  }
  
  /**
   * 指標の追加
   * @param {Object} indicator - 指標設定
   */
  addIndicator(indicator) {
    this.options.indicators.push(indicator);
    
    // 指標を計算して再描画
    if (this.data.length) {
      this._calculateIndicators();
      this.render();
    }
  }
  
  /**
   * 指標の削除
   * @param {string} type - 指標タイプ
   * @param {number} period - 期間（該当する場合）
   */
  removeIndicator(type, period) {
    this.options.indicators = this.options.indicators.filter(ind => {
      if (type === 'macd' && ind.type === 'macd') {
        return false;
      }
      return !(ind.type === type && ind.period === period);
    });
    
    // 再描画
    this.render();
  }
  
  /**
   * テーマの変更
   * @param {string} theme - テーマ名
   */
  setTheme(theme) {
    this.options.theme = theme;
    this.renderer.setTheme(this._getTheme());
    this.render();
  }
}