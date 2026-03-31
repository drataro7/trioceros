/**
 * チャートテーマモジュール
 * チャートの見た目を管理するためのモジュール
 */

/**
 * テーマの定義
 */
export const THEMES = {
  // ライトテーマ
  light: {
    // 基本色
    background: '#ffffff',
    text: '#333333',
    grid: '#e5e7eb',
    
    // ローソク足の色
    candleUp: '#26a69a',
    candleDown: '#ef5350',
    
    // ツールチップ
    tooltipBackground: 'rgba(255, 255, 255, 0.9)',
    tooltipBorder: '#cccccc',
    
    // 十字線
    crosshair: 'rgba(0, 0, 0, 0.3)',
    
    // インジケーター
    sma: '#2962ff',
    ema: '#9c27b0',
    macdLine: '#2962ff',
    macdSignal: '#ff6d00',
    macdHistogramUp: 'rgba(38, 166, 154, 0.5)',
    macdHistogramDown: 'rgba(239, 83, 80, 0.5)',
    rsi: '#7b1fa2',
    
    // コントロール
    controlBackground: '#f8f9fa',
    controlBorder: '#e5e7eb',
    controlActive: '#e2e8f0',
    buttonHover: '#f1f5f9'
  },
  
  // ダークテーマ (TradingViewライク)
  dark: {
    // 基本色
    background: '#131722',      // TradingViewの標準ダーク背景色
    text: '#d1d4dc',           // テキスト色
    grid: '#1c2030',           // より暗めのグリッド色
    gridMinor: '#1c2030',      // 小さいグリッド線
    gridMajor: '#2a2e39',      // 大きいグリッド線
    axisLine: '#363c4e',       // 軸線の色
    axisText: '#9ca3af',       // 軸ラベルの色
    
    // ローソク足の色
    candleUp: '#26a69a',       // 上昇時の色（緑）
    candleDown: '#ef5350',     // 下降時の色（赤）
    candleWick: '#d1d4dc',     // ローソク足のヒゲの色
    candleBorder: '#131722',   // ローソク足の境界線
    candleHollow: '#131722',   // 中が空洞のローソク足の内部色
    volume: '#202a39',         // 出来高の色
    volumeUp: 'rgba(38, 166, 154, 0.3)', // 上昇時の出来高
    volumeDown: 'rgba(239, 83, 80, 0.3)', // 下降時の出来高
    
    // ツールチップ
    tooltipBackground: 'rgba(24, 27, 36, 0.9)', // より濃い背景
    tooltipBorder: '#363c4e',   // より目立つ境界線
    tooltipText: '#d1d4dc',     // ツールチップのテキスト色
    
    // 十字線
    crosshair: 'rgba(255, 255, 255, 0.2)', // より薄い十字線
    crosshairLabel: '#131722',  // 十字線ラベルの背景色
    crosshairLabelText: '#d1d4dc', // 十字線ラベルのテキスト色
    crosshairLabelBorder: '#4b5563', // 十字線ラベルの境界線
    
    // インジケーター
    sma: '#2196f3',            // より鮮やかな青
    ema: '#ba68c8',            // より鮮やかな紫
    macdLine: '#2196f3',       // MACDライン
    macdSignal: '#ff9800',     // シグナルライン
    macdHistogramUp: 'rgba(38, 166, 154, 0.6)', // 上昇ヒストグラム
    macdHistogramDown: 'rgba(239, 83, 80, 0.6)', // 下降ヒストグラム
    rsi: '#ba68c8',            // RSI線
    rsiOverbought: '#ef5350',  // RSI買われ過ぎライン
    rsiOversold: '#26a69a',    // RSI売られ過ぎライン
    
    // コントロール
    controlBackground: '#1e222d', // コントロール背景
    controlBorder: '#363c4e',    // より目立つ境界線
    controlActive: '#2a2e39',    // アクティブ状態
    buttonHover: '#2a2e39',      // ホバー状態
    buttonActive: '#3a3f4f',     // クリック状態
    
    // レイアウト
    chartMargin: { top: 10, right: 60, bottom: 30, left: 60 }, // チャートの余白
    chartPadding: { top: 20, right: 10, bottom: 20, left: 10 }, // チャートの内部余白
    candleWidth: 0.6,           // ローソク足の幅（スペースに対する比率）
    candleSpacing: 0.2,         // ローソク足の間隔（スペースに対する比率）
    lineWidth: 1.5,             // 線の太さ
    gridLineWidth: 0.8,         // グリッド線の太さ
    axisLineWidth: 1,           // 軸線の太さ
    fontSize: 11,               // フォントサイズ
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif' // フォントファミリー
  },
  
  // 青緑テーマ
  teal: {
    // 基本色
    background: '#f0f8f8',
    text: '#2c3e50',
    grid: '#d1e0e0',
    
    // ローソク足の色
    candleUp: '#009688',
    candleDown: '#f44336',
    
    // ツールチップ
    tooltipBackground: 'rgba(240, 248, 248, 0.9)',
    tooltipBorder: '#b2dfdb',
    
    // 十字線
    crosshair: 'rgba(0, 150, 136, 0.3)',
    
    // インジケーター
    sma: '#00838f',
    ema: '#6a1b9a',
    macdLine: '#00838f',
    macdSignal: '#e65100',
    macdHistogramUp: 'rgba(0, 150, 136, 0.5)',
    macdHistogramDown: 'rgba(244, 67, 54, 0.5)',
    rsi: '#6a1b9a',
    
    // コントロール
    controlBackground: '#e0f2f1',
    controlBorder: '#b2dfdb',
    controlActive: '#80cbc4',
    buttonHover: '#b2dfdb'
  },
  
  // 高コントラストテーマ
  highContrast: {
    // 基本色
    background: '#000000',
    text: '#ffffff',
    grid: '#333333',
    
    // ローソク足の色
    candleUp: '#00ff00',
    candleDown: '#ff0000',
    
    // ツールチップ
    tooltipBackground: 'rgba(0, 0, 0, 0.9)',
    tooltipBorder: '#ffffff',
    
    // 十字線
    crosshair: 'rgba(255, 255, 255, 0.5)',
    
    // インジケーター
    sma: '#00ffff',
    ema: '#ff00ff',
    macdLine: '#00ffff',
    macdSignal: '#ffff00',
    macdHistogramUp: 'rgba(0, 255, 0, 0.5)',
    macdHistogramDown: 'rgba(255, 0, 0, 0.5)',
    rsi: '#ff00ff',
    
    // コントロール
    controlBackground: '#000000',
    controlBorder: '#ffffff',
    controlActive: '#333333',
    buttonHover: '#444444'
  }
};

/**
 * テーママネージャークラス
 */
export class ThemeManager {
  /**
   * コンストラクタ
   * @param {HTMLElement} container - テーマを適用するコンテナ要素
   * @param {string} initialTheme - 初期テーマ名（デフォルト: 'light'）
   */
  constructor(container, initialTheme = 'light') {
    this.container = container;
    this.currentTheme = initialTheme;
    this.applyTheme(initialTheme);
  }
  
  /**
   * テーマを適用
   * @param {string} themeName - テーマ名
   */
  applyTheme(themeName) {
    if (!THEMES[themeName]) {
      console.error(`テーマ "${themeName}" が見つかりません`);
      return;
    }
    
    this.currentTheme = themeName;
    const theme = THEMES[themeName];
    
    // CSSクラスを更新
    this.container.classList.remove('light-theme', 'dark-theme');
    this.container.classList.add(themeName === 'dark' || themeName === 'highContrast' ? 'dark-theme' : 'light-theme');
    
    // CSS変数を設定
    this.container.style.setProperty('--chart-bg', theme.background);
    this.container.style.setProperty('--chart-text', theme.text);
    this.container.style.setProperty('--chart-grid', theme.grid);
    this.container.style.setProperty('--chart-up', theme.candleUp);
    this.container.style.setProperty('--chart-down', theme.candleDown);
    this.container.style.setProperty('--chart-tooltip-bg', theme.tooltipBackground);
    this.container.style.setProperty('--chart-tooltip-border', theme.tooltipBorder);
    this.container.style.setProperty('--chart-crosshair', theme.crosshair);
    this.container.style.setProperty('--chart-sma', theme.sma);
    this.container.style.setProperty('--chart-ema', theme.ema);
    this.container.style.setProperty('--chart-macd-line', theme.macdLine);
    this.container.style.setProperty('--chart-macd-signal', theme.macdSignal);
    this.container.style.setProperty('--chart-macd-histogram-up', theme.macdHistogramUp);
    this.container.style.setProperty('--chart-macd-histogram-down', theme.macdHistogramDown);
    this.container.style.setProperty('--chart-rsi', theme.rsi);
    this.container.style.setProperty('--chart-control-bg', theme.controlBackground);
    this.container.style.setProperty('--chart-control-border', theme.controlBorder);
    this.container.style.setProperty('--chart-control-active', theme.controlActive);
    this.container.style.setProperty('--chart-button-hover', theme.buttonHover);
  }
  
  /**
   * 現在のテーマを取得
   * @returns {string} 現在のテーマ名
   */
  getCurrentTheme() {
    return this.currentTheme;
  }
  
  /**
   * テーマを切り替え
   * @param {string} themeName - テーマ名
   */
  switchTheme(themeName) {
    this.applyTheme(themeName);
  }
  
  /**
   * ライト/ダークテーマを切り替え
   */
  toggleLightDark() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme(newTheme);
    return newTheme;
  }
  
  /**
   * カスタムテーマを作成
   * @param {string} name - テーマ名
   * @param {Object} themeOptions - テーマオプション
   */
  createCustomTheme(name, themeOptions) {
    // 既存のテーマをベースにする
    const baseTheme = THEMES.light;
    THEMES[name] = { ...baseTheme, ...themeOptions };
  }
}

/**
 * テーマプリセット
 */
export const THEME_PRESETS = {
  // トレーディングビュー風
  tradingView: {
    background: '#131722',
    text: '#d1d4dc',
    grid: '#2a2e39',
    candleUp: '#26a69a',
    candleDown: '#ef5350'
  },
  
  // ブルームバーグ風
  bloomberg: {
    background: '#000000',
    text: '#ffffff',
    grid: '#333333',
    candleUp: '#ffffff',
    candleDown: '#ffff00'
  },
  
  // MT4風
  mt4: {
    background: '#0c0e12',
    text: '#ffffff',
    grid: '#1a1d21',
    candleUp: '#ffffff',
    candleDown: '#ff0000'
  },
  
  // ビットコイン風
  bitcoin: {
    background: '#f7931a',
    text: '#ffffff',
    grid: '#f9b354',
    candleUp: '#ffffff',
    candleDown: '#4d4d4d'
  }
};
