/**
 * チャートテーマ基本クラス
 */
export class ChartTheme {
    constructor() {
      // 色の設定
      this.backgroundColor = { r: 255, g: 255, b: 255 };    // 背景色
      this.textColor = '#333';                              // テキスト色
      this.gridColor = { r: 200, g: 200, b: 200 };          // グリッド線色
      this.upColor = { r: 0, g: 150, b: 136 };              // 上昇色
      this.downColor = { r: 244, g: 67, b: 54 };            // 下落色
      this.smaColor = { r: 63, g: 81, b: 181 };             // SMA色
      this.emaColor = { r: 156, g: 39, b: 176 };            // EMA色
      this.macdLineColor = { r: 33, g: 150, b: 243 };       // MACDライン色
      this.macdSignalColor = { r: 255, g: 152, b: 0 };      // MACDシグナル色
      this.defaultIndicatorColor = { r: 96, g: 125, b: 139 }; // デフォルト指標色
      
      // 十字線とツールチップ
      this.crosshairColor = '#666';                          // 十字線色
      this.tooltipBackgroundColor = 'rgba(255, 255, 255, 0.9)'; // ツールチップ背景
      this.tooltipBorderColor = '#ccc';                       // ツールチップ枠線色
    }
  }
  
  /**
   * デフォルト（ライト）テーマ
   */
  export const DefaultTheme = new ChartTheme();
  
  /**
   * ダークテーマ
   */
  export class DarkTheme extends ChartTheme {
    constructor() {
      super();
      
      // 色の上書き
      this.backgroundColor = { r: 30, g: 30, b: 30 };
      this.textColor = '#eee';
      this.gridColor = { r: 70, g: 70, b: 70 };
      this.upColor = { r: 46, g: 204, b: 113 };
      this.downColor = { r: 231, g: 76, b: 60 };
      
      // 指標色の調整
      this.smaColor = { r: 100, g: 149, b: 237 };
      this.emaColor = { r: 186, g: 85, b: 211 };
      this.macdLineColor = { r: 52, g: 152, b: 219 };
      this.macdSignalColor = { r: 243, g: 156, b: 18 };
      
      // 十字線とツールチップ
      this.crosshairColor = '#aaa';
      this.tooltipBackgroundColor = 'rgba(50, 50, 50, 0.9)';
      this.tooltipBorderColor = '#555';
    }
  }