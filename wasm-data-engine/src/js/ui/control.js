/**
 * チャートUIコントロールクラス
 */
export class ChartControls {
    /**
     * コントロール初期化
     * @param {HTMLElement} container - コントロールを表示するコンテナ要素
     * @param {TradingChart} chart - チャート参照
     */
    constructor(container, chart) {
      this.container = container;
      this.chart = chart;
      
      // UIコントロールをセットアップ
      this._setupControls();
    }
    
    /**
     * コントロールのセットアップ
     */
    _setupControls() {
      this._createTimeframeControls();
      this._createIndicatorControls();
      this._createThemeControl();
      this._createZoomControls();
    }
    
    /**
     * 時間枠コントロールの作成
     */
    _createTimeframeControls() {
      const container = this._createControlGroup('Timeframe');
      
      // 時間枠ボタン
      const timeframes = [
        { label: '1m', value: 1 },
        { label: '5m', value: 5 },
        { label: '15m', value: 15 },
        { label: '1h', value: 60 },
        { label: '4h', value: 240 },
        { label: '1d', value: 1440 }
      ];
      
      const btnGroup = document.createElement('div');
      btnGroup.className = 'chart-btn-group';
      
      timeframes.forEach(tf => {
        const button = document.createElement('button');
        button.textContent = tf.label;
        button.className = 'chart-btn' + (tf.value === this.chart.options.timeframe ? ' active' : '');
        
        button.addEventListener('click', () => {
          // 他のボタンからアクティブクラスを削除
          btnGroup.querySelectorAll('.chart-btn').forEach(btn => btn.classList.remove('active'));
          
          // クリックされたボタンをアクティブに
          button.classList.add('active');
          
          // 時間枠を変更
          this.chart.setTimeframe(tf.value);
        });
        
        btnGroup.appendChild(button);
      });
      
      container.appendChild(btnGroup);
    }
    
    /**
     * 指標コントロールの作成
     */
    _createIndicatorControls() {
      const container = this._createControlGroup('Indicators');
      
      // 移動平均線追加ボタン
      const addMAButton = document.createElement('button');
      addMAButton.textContent = 'Add MA';
      addMAButton.className = 'chart-btn';
      
      addMAButton.addEventListener('click', () => {
        const period = prompt('Enter MA period:', '20');
        if (period) {
          const periodNum = parseInt(period, 10);
          if (!isNaN(periodNum) && periodNum > 0) {
            const type = confirm('Use EMA instead of SMA?') ? 'ema' : 'sma';
            this.chart.addIndicator({ type, period: periodNum });
          }
        }
      });
      
      // MACD追加ボタン
      const addMACDButton = document.createElement('button');
      addMACDButton.textContent = 'Add MACD';
      addMACDButton.className = 'chart-btn';
      
      addMACDButton.addEventListener('click', () => {
        this.chart.addIndicator({
          type: 'macd',
          fastPeriod: 12,
          slowPeriod: 26,
          signalPeriod: 9
        });
      });
      
      // RSI追加ボタン
      const addRSIButton = document.createElement('button');
      addRSIButton.textContent = 'Add RSI';
      addRSIButton.className = 'chart-btn';
      
      addRSIButton.addEventListener('click', () => {
        const period = prompt('Enter RSI period:', '14');
        if (period) {
          const periodNum = parseInt(period, 10);
          if (!isNaN(periodNum) && periodNum > 0) {
            this.chart.addIndicator({ type: 'rsi', period: periodNum });
          }
        }
      });
      
      // 指標のクリアボタン
      const clearButton = document.createElement('button');
      clearButton.textContent = 'Clear All';
      clearButton.className = 'chart-btn';
      
      clearButton.addEventListener('click', () => {
        this.chart.options.indicators = [];
        this.chart.render();
      });
      
      // ボタンの追加
      container.appendChild(addMAButton);
      container.appendChild(addMACDButton);
      container.appendChild(addRSIButton);
      container.appendChild(clearButton);
    }
    
    /**
     * テーマコントロールの作成
     */
    _createThemeControl() {
      const container = this._createControlGroup('Theme');
      
      // テーマ切替ボタン
      const btnGroup = document.createElement('div');
      btnGroup.className = 'chart-btn-group';
      
      const lightBtn = document.createElement('button');
      lightBtn.textContent = 'Light';
      lightBtn.className = 'chart-btn' + (this.chart.options.theme === 'default' ? ' active' : '');
      
      const darkBtn = document.createElement('button');
      darkBtn.textContent = 'Dark';
      darkBtn.className = 'chart-btn' + (this.chart.options.theme === 'dark' ? ' active' : '');
      
      lightBtn.addEventListener('click', () => {
        lightBtn.classList.add('active');
        darkBtn.classList.remove('active');
        this.chart.setTheme('default');
      });
      
      darkBtn.addEventListener('click', () => {
        darkBtn.classList.add('active');
        lightBtn.classList.remove('active');
        this.chart.setTheme('dark');
      });
      
      btnGroup.appendChild(lightBtn);
      btnGroup.appendChild(darkBtn);
      container.appendChild(btnGroup);
    }
    
    /**
     * ズームコントロールの作成
     */
    _createZoomControls() {
      const container = this._createControlGroup('Zoom');
      
      // ズームイン・ズームアウトボタン
      const zoomInBtn = document.createElement('button');
      zoomInBtn.textContent = '+';
      zoomInBtn.className = 'chart-btn chart-zoom-btn';
      
      const zoomOutBtn = document.createElement('button');
      zoomOutBtn.textContent = '-';
      zoomOutBtn.className = 'chart-btn chart-zoom-btn';
      
      const resetZoomBtn = document.createElement('button');
      resetZoomBtn.textContent = 'Reset';
      resetZoomBtn.className = 'chart-btn';
      
      zoomInBtn.addEventListener('click', () => {
        // ズームイン（中央をズーム中心に）
        this.chart._zoom(0.2, this.chart.canvas.width / 2);
      });
      
      zoomOutBtn.addEventListener('click', () => {
        // ズームアウト（中央をズーム中心に）
        this.chart._zoom(-0.2, this.chart.canvas.width / 2);
      });
      
      resetZoomBtn.addEventListener('click', () => {
        // ズームリセット（全データ表示）
        this.chart._setVisibleRange(Math.max(0, this.chart.data.length - 100), this.chart.data.length);
        this.chart.scale = 1.0;
        this.chart.engine.set_scale(this.chart.scale);
        this.chart.render();
      });
      
      container.appendChild(zoomInBtn);
      container.appendChild(zoomOutBtn);
      container.appendChild(resetZoomBtn);
    }
    
    /**
     * コントロールグループの作成
     * @param {string} title - グループタイトル
     * @return {HTMLElement} 作成されたグループ要素
     */
    _createControlGroup(title) {
      const group = document.createElement('div');
      group.className = 'chart-control-group';
      
      // タイトル
      const titleEl = document.createElement('div');
      titleEl.className = 'chart-control-title';
      titleEl.textContent = title;
      group.appendChild(titleEl);
      
      // コンテンツ
      const content = document.createElement('div');
      content.className = 'chart-control-content';
      group.appendChild(content);
      
      this.container.appendChild(group);
      
      return content;
    }
  }