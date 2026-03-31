/**
 * チャートコントロールモジュール
 * チャートの操作UIを管理するためのモジュール
 */

// DOM要素の作成ヘルパー
function createElement(tag, className, parent, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  if (parent) parent.appendChild(element);
  return element;
}

/**
 * チャートコントロールクラス
 */
export class ChartControls {
  /**
   * コンストラクタ
   * @param {Object} options - 設定オプション
   * @param {HTMLElement} options.container - コントロールを配置するコンテナ要素
   * @param {Function} options.onTimeframeChange - 時間足変更時のコールバック
   * @param {Function} options.onIndicatorToggle - インジケーター表示切替時のコールバック
   * @param {Function} options.onThemeChange - テーマ変更時のコールバック
   * @param {Function} options.onZoomIn - ズームイン時のコールバック
   * @param {Function} options.onZoomOut - ズームアウト時のコールバック
   * @param {Function} options.onReset - リセット時のコールバック
   */
  constructor(options) {
    this.container = options.container;
    this.onTimeframeChange = options.onTimeframeChange || (() => {});
    this.onIndicatorToggle = options.onIndicatorToggle || (() => {});
    this.onThemeChange = options.onThemeChange || (() => {});
    this.onZoomIn = options.onZoomIn || (() => {});
    this.onZoomOut = options.onZoomOut || (() => {});
    this.onReset = options.onReset || (() => {});
    
    this.activeTimeframe = '1h';
    this.activeIndicators = new Set();
    this.isDarkTheme = false;
    
    this.render();
  }
  
  /**
   * コントロールUIをレンダリング
   */
  render() {
    // メインコントロールコンテナ
    this.controlsContainer = createElement('div', 'trading-chart-controls', this.container);
    
    // 時間足選択
    this.renderTimeframeSelector();
    
    // インジケーター選択
    this.renderIndicatorSelector();
    
    // ズームコントロール
    this.renderZoomControls();
    
    // テーマ切り替え
    this.renderThemeToggle();
  }
  
  /**
   * 時間足選択UIをレンダリング
   */
  renderTimeframeSelector() {
    const timeframeGroup = createElement('div', 'chart-btn-group', this.controlsContainer);
    
    const timeframes = [
      { value: '1m', label: '1分' },
      { value: '5m', label: '5分' },
      { value: '15m', label: '15分' },
      { value: '30m', label: '30分' },
      { value: '1h', label: '1時間' },
      { value: '4h', label: '4時間' },
      { value: '1d', label: '日足' },
      { value: '1w', label: '週足' }
    ];
    
    timeframes.forEach(tf => {
      const btn = createElement('button', 'chart-btn', timeframeGroup, tf.label);
      if (tf.value === this.activeTimeframe) {
        btn.classList.add('active');
      }
      
      btn.addEventListener('click', () => {
        this.setActiveTimeframe(tf.value);
        this.onTimeframeChange(tf.value);
      });
    });
  }
  
  /**
   * インジケーター選択UIをレンダリング
   */
  renderIndicatorSelector() {
    const indicatorGroup = createElement('div', 'chart-btn-group', this.controlsContainer);
    
    const indicators = [
      { value: 'sma', label: 'SMA' },
      { value: 'ema', label: 'EMA' },
      { value: 'macd', label: 'MACD' },
      { value: 'rsi', label: 'RSI' }
    ];
    
    indicators.forEach(ind => {
      const btn = createElement('button', 'chart-btn', indicatorGroup, ind.label);
      if (this.activeIndicators.has(ind.value)) {
        btn.classList.add('active');
      }
      
      btn.addEventListener('click', () => {
        this.toggleIndicator(ind.value, btn);
        this.onIndicatorToggle(ind.value, this.activeIndicators.has(ind.value));
      });
    });
  }
  
  /**
   * ズームコントロールUIをレンダリング
   */
  renderZoomControls() {
    const zoomGroup = createElement('div', 'chart-btn-group', this.controlsContainer);
    
    const zoomIn = createElement('button', 'chart-btn chart-zoom-btn', zoomGroup, '+');
    zoomIn.addEventListener('click', () => this.onZoomIn());
    
    const zoomOut = createElement('button', 'chart-btn chart-zoom-btn', zoomGroup, '-');
    zoomOut.addEventListener('click', () => this.onZoomOut());
    
    const reset = createElement('button', 'chart-btn', zoomGroup, 'リセット');
    reset.addEventListener('click', () => this.onReset());
  }
  
  /**
   * テーマ切り替えUIをレンダリング
   */
  renderThemeToggle() {
    const themeBtn = createElement('button', 'chart-btn', this.controlsContainer, this.isDarkTheme ? '🌞' : '🌙');
    themeBtn.style.width = '30px';
    
    themeBtn.addEventListener('click', () => {
      this.isDarkTheme = !this.isDarkTheme;
      themeBtn.textContent = this.isDarkTheme ? '🌞' : '🌙';
      this.onThemeChange(this.isDarkTheme ? 'dark' : 'light');
    });
  }
  
  /**
   * アクティブな時間足を設定
   * @param {string} timeframe - 時間足の値
   */
  setActiveTimeframe(timeframe) {
    this.activeTimeframe = timeframe;
    
    // ボタンのアクティブ状態を更新
    const buttons = this.controlsContainer.querySelectorAll('.chart-btn-group:first-child .chart-btn');
    buttons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.textContent === this.getTimeframeLabel(timeframe)) {
        btn.classList.add('active');
      }
    });
  }
  
  /**
   * インジケーターの表示/非表示を切り替え
   * @param {string} indicator - インジケーターの値
   * @param {HTMLElement} button - インジケーターのボタン要素
   */
  toggleIndicator(indicator, button) {
    if (this.activeIndicators.has(indicator)) {
      this.activeIndicators.delete(indicator);
      button.classList.remove('active');
    } else {
      this.activeIndicators.add(indicator);
      button.classList.add('active');
    }
  }
  
  /**
   * 時間足の値からラベルを取得
   * @param {string} timeframe - 時間足の値
   * @returns {string} 時間足のラベル
   */
  getTimeframeLabel(timeframe) {
    const labels = {
      '1m': '1分',
      '5m': '5分',
      '15m': '15分',
      '30m': '30分',
      '1h': '1時間',
      '4h': '4時間',
      '1d': '日足',
      '1w': '週足'
    };
    return labels[timeframe] || timeframe;
  }
}

/**
 * ツールチップクラス
 */
export class ChartTooltip {
  /**
   * コンストラクタ
   * @param {HTMLElement} container - ツールチップを配置するコンテナ要素
   */
  constructor(container) {
    this.container = container;
    this.tooltip = createElement('div', 'trading-chart-tooltip', container);
    this.tooltip.style.display = 'none';
  }
  
  /**
   * ツールチップを表示
   * @param {number} x - X座標
   * @param {number} y - Y座標
   * @param {Object} data - 表示するデータ
   * @param {string} data.time - 時間
   * @param {number} data.open - 始値
   * @param {number} data.high - 高値
   * @param {number} data.low - 安値
   * @param {number} data.close - 終値
   * @param {number} data.volume - 出来高
   */
  show(x, y, data) {
    if (!data) return;
    
    const isUp = data.close >= data.open;
    const color = isUp ? 'var(--chart-up)' : 'var(--chart-down)';
    
    this.tooltip.innerHTML = `
      <div style="margin-bottom: 5px; font-weight: bold;">${data.time}</div>
      <div>始値: <span style="color: ${color}">${data.open.toFixed(2)}</span></div>
      <div>高値: <span style="color: ${color}">${data.high.toFixed(2)}</span></div>
      <div>安値: <span style="color: ${color}">${data.low.toFixed(2)}</span></div>
      <div>終値: <span style="color: ${color}">${data.close.toFixed(2)}</span></div>
      <div>出来高: ${this.formatVolume(data.volume)}</div>
    `;
    
    // ツールチップの位置を調整
    const tooltipRect = this.tooltip.getBoundingClientRect();
    const containerRect = this.container.getBoundingClientRect();
    
    let tooltipX = x + 10;
    let tooltipY = y + 10;
    
    // 右端に近い場合は左側に表示
    if (x + tooltipRect.width + 20 > containerRect.width) {
      tooltipX = x - tooltipRect.width - 10;
    }
    
    // 下端に近い場合は上側に表示
    if (y + tooltipRect.height + 20 > containerRect.height) {
      tooltipY = y - tooltipRect.height - 10;
    }
    
    this.tooltip.style.left = `${tooltipX}px`;
    this.tooltip.style.top = `${tooltipY}px`;
    this.tooltip.style.display = 'block';
  }
  
  /**
   * ツールチップを非表示
   */
  hide() {
    this.tooltip.style.display = 'none';
  }
  
  /**
   * 出来高を見やすくフォーマット
   * @param {number} volume - 出来高
   * @returns {string} フォーマットされた出来高
   */
  formatVolume(volume) {
    if (volume >= 1000000) {
      return (volume / 1000000).toFixed(2) + 'M';
    } else if (volume >= 1000) {
      return (volume / 1000).toFixed(2) + 'K';
    }
    return volume.toString();
  }
}

/**
 * 十字線クラス
 */
export class ChartCrosshair {
  /**
   * コンストラクタ
   * @param {HTMLElement} container - 十字線を配置するコンテナ要素
   */
  constructor(container) {
    this.container = container;
    this.horizontal = createElement('div', 'trading-chart-crosshair-x', container);
    this.vertical = createElement('div', 'trading-chart-crosshair-y', container);
    
    this.xLabel = createElement('div', 'trading-chart-axis-label', container);
    this.yLabel = createElement('div', 'trading-chart-axis-label', container);
    
    this.hide();
  }
  
  /**
   * 十字線を表示
   * @param {number} x - X座標
   * @param {number} y - Y座標
   * @param {string} timeLabel - 時間ラベル
   * @param {string} priceLabel - 価格ラベル
   */
  show(x, y, timeLabel, priceLabel) {
    this.horizontal.style.top = `${y}px`;
    this.vertical.style.left = `${x}px`;
    this.horizontal.style.display = 'block';
    this.vertical.style.display = 'block';
    
    // X軸ラベル
    if (timeLabel) {
      this.xLabel.textContent = timeLabel;
      this.xLabel.style.bottom = '0';
      this.xLabel.style.left = `${x - this.xLabel.offsetWidth / 2}px`;
      this.xLabel.style.display = 'block';
    }
    
    // Y軸ラベル
    if (priceLabel) {
      this.yLabel.textContent = priceLabel;
      this.yLabel.style.top = `${y - this.yLabel.offsetHeight / 2}px`;
      this.yLabel.style.right = '0';
      this.yLabel.style.display = 'block';
    }
  }
  
  /**
   * 十字線を非表示
   */
  hide() {
    this.horizontal.style.display = 'none';
    this.vertical.style.display = 'none';
    this.xLabel.style.display = 'none';
    this.yLabel.style.display = 'none';
  }
}

/**
 * レジェンドクラス
 */
export class ChartLegend {
  /**
   * コンストラクタ
   * @param {HTMLElement} container - レジェンドを配置するコンテナ要素
   */
  constructor(container) {
    this.container = container;
    this.legend = createElement('div', 'trading-chart-legend', container);
  }
  
  /**
   * レジェンドを更新
   * @param {Object} data - 表示するデータ
   * @param {Object} indicators - 表示するインジケーター
   */
  update(data, indicators) {
    if (!data) return;
    
    let html = `
      <div class="trading-chart-legend-item">
        <div class="trading-chart-legend-color" style="background-color: ${data.close >= data.open ? 'var(--chart-up)' : 'var(--chart-down)'}"></div>
        <div>価格: ${data.close.toFixed(2)}</div>
      </div>
    `;
    
    if (indicators) {
      if (indicators.sma) {
        html += `
          <div class="trading-chart-legend-item">
            <div class="trading-chart-legend-color" style="background-color: var(--chart-sma)"></div>
            <div>SMA(20): ${indicators.sma.toFixed(2)}</div>
          </div>
        `;
      }
      
      if (indicators.ema) {
        html += `
          <div class="trading-chart-legend-item">
            <div class="trading-chart-legend-color" style="background-color: var(--chart-ema)"></div>
            <div>EMA(50): ${indicators.ema.toFixed(2)}</div>
          </div>
        `;
      }
      
      if (indicators.macd) {
        html += `
          <div class="trading-chart-legend-item">
            <div class="trading-chart-legend-color" style="background-color: var(--chart-macd-line)"></div>
            <div>MACD: ${indicators.macd.line.toFixed(2)}</div>
          </div>
          <div class="trading-chart-legend-item">
            <div class="trading-chart-legend-color" style="background-color: var(--chart-macd-signal)"></div>
            <div>Signal: ${indicators.macd.signal.toFixed(2)}</div>
          </div>
        `;
      }
      
      if (indicators.rsi) {
        html += `
          <div class="trading-chart-legend-item">
            <div class="trading-chart-legend-color" style="background-color: var(--chart-rsi)"></div>
            <div>RSI(14): ${indicators.rsi.toFixed(2)}</div>
          </div>
        `;
      }
    }
    
    this.legend.innerHTML = html;
  }
  
  /**
   * レジェンドを表示
   */
  show() {
    this.legend.style.display = 'block';
  }
  
  /**
   * レジェンドを非表示
   */
  hide() {
    this.legend.style.display = 'none';
  }
}
