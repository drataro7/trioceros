// src/js/test/data_helper.js - 完全修正版

/**
 * テスト用のローソク足データを作成するヘルパー関数
 * @param {number} count - 生成するデータ件数
 * @returns {Array} ローソク足データの配列
 */
export function createTestCandleData(count = 100) {
    const data = [];
    const now = Date.now();
    const interval = 60 * 1000; // 1分間隔（ミリ秒）

    let price = 10000 + Math.random() * 1000; // 初期価格

    for (let i = 0; i < count; i++) {
        // 🔧 修正: タイムスタンプ計算を正しく修正
        const timestamp = now - ((count - i - 1) * interval);
        
        // ランダムな価格変動
        const change = (Math.random() - 0.5) * 50;
        const open = price;
        price += change;
        const close = price;

        // ハイ・ロー価格（論理的に正しい値）
        const high = Math.max(open, close) + Math.random() * 20;
        const low = Math.min(open, close) - Math.random() * 20;

        // ボリューム
        const volume = 10 + Math.random() * 100;

        // データ検証を追加
        const candleData = {
            timestamp: Math.floor(timestamp), // 整数に変換
            open: Number(open.toFixed(2)),
            high: Number(high.toFixed(2)),
            low: Number(low.toFixed(2)),
            close: Number(close.toFixed(2)),
            volume: Number(volume.toFixed(2))
        };

        // 🔧 データ整合性チェック
        if (candleData.high < Math.max(candleData.open, candleData.close)) {
            candleData.high = Math.max(candleData.open, candleData.close) + 1;
        }
        if (candleData.low > Math.min(candleData.open, candleData.close)) {
            candleData.low = Math.min(candleData.open, candleData.close) - 1;
        }

        data.push(candleData);
    }

    // 🔧 タイムスタンプ順序の確認とソート
    data.sort((a, b) => a.timestamp - b.timestamp);

    console.log(`✅ Generated ${data.length} test candles from ${new Date(data[0].timestamp)} to ${new Date(data[data.length-1].timestamp)}`);
    
    return data;
}

/**
 * テスト用のデータをローカルストレージに保存
 * @param {Array} data - 保存するデータ
 * @returns {boolean} 保存の成功/失敗
 */
export function saveTestDataToStorage(data) {
    try {
        localStorage.setItem('trading-chart-test-data', JSON.stringify(data));
        console.log('✅ Test data saved to localStorage');
        return true;
    } catch (err) {
        console.error('❌ Failed to save test data:', err);
        return false;
    }
}

/**
 * テスト用のデータをローカルストレージから取得
 * @returns {Array|null} 取得したデータまたはnull
 */
export function getTestDataFromStorage() {
    try {
        const data = localStorage.getItem('trading-chart-test-data');
        const parsedData = data ? JSON.parse(data) : null;
        if (parsedData) {
            console.log(`✅ Loaded ${parsedData.length} candles from localStorage`);
        }
        return parsedData;
    } catch (err) {
        console.error('❌ Failed to load test data:', err);
        return null;
    }
}

/**
 * WASMのCandleDataクラスに変換する関数
 * @param {Array} data - 変換するデータ
 * @param {Class} CandleDataClass - WASMのCandleDataクラス
 * @returns {Array} 変換されたデータ
 */
export function convertToCandleData(data, CandleDataClass) {
    try {
        const converted = data.map((item, index) => {
            try {
                return new CandleDataClass(
                    item.timestamp,
                    item.open,
                    item.high,
                    item.low,
                    item.close,
                    item.volume || 0
                );
            } catch (err) {
                console.error(`❌ Failed to convert item at index ${index}:`, err, item);
                return null;
            }
        }).filter(item => item !== null);
        
        console.log(`✅ Converted ${converted.length}/${data.length} items to CandleData`);
        return converted;
    } catch (err) {
        console.error('❌ Failed to convert data:', err);
        return [];
    }
}

/**
 * データの妥当性を検証する関数
 * @param {Array} data - 検証するデータ
 * @returns {Object} 検証結果
 */
export function validateCandleData(data) {
    const errors = [];
    
    if (!Array.isArray(data)) {
        return { isValid: false, errors: ['Data is not an array'] };
    }
    
    data.forEach((candle, index) => {
        // 必須フィールドの存在チェック
        const requiredFields = ['timestamp', 'open', 'high', 'low', 'close', 'volume'];
        for (const field of requiredFields) {
            if (!(field in candle)) {
                errors.push(`Missing field ${field} at index ${index}`);
            }
        }
        
        // 数値の妥当性チェック
        requiredFields.forEach(field => {
            if (typeof candle[field] !== 'number' || !isFinite(candle[field]) || isNaN(candle[field])) {
                errors.push(`Invalid ${field} at index ${index}: ${candle[field]}`);
            }
        });
        
        // 価格の論理チェック
        if (candle.high < candle.low) {
            errors.push(`High price (${candle.high}) is less than low price (${candle.low}) at index ${index}`);
        }
        
        if (candle.high < Math.max(candle.open, candle.close)) {
            errors.push(`High price is less than max(open, close) at index ${index}`);
        }
        
        if (candle.low > Math.min(candle.open, candle.close)) {
            errors.push(`Low price is greater than min(open, close) at index ${index}`);
        }
        
        // ボリュームの妥当性チェック
        if (candle.volume < 0) {
            errors.push(`Negative volume at index ${index}: ${candle.volume}`);
        }
    });
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}