// trading-chart-lib Rust ライブラリのエントリーポイント
// 各モジュールをエクスポートする

// チャートエンジンモジュール
pub mod chart_engine;

// データプロセッサモジュール
pub mod data_processor;

// インジケーターモジュール（将来拡張用）
pub mod indicator;

// 基本的な関数（テスト用）
pub fn add(left: u64, right: u64) -> u64 {
    left + right
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn it_works() {
        let result = add(2, 2);
        assert_eq!(result, 4);
    }
}
