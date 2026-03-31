use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};

#[wasm_bindgen]
#[derive(Serialize, Deserialize, Clone)]
pub struct DataPoint {
    pub x: f64,
    pub y: f64,
    pub z: f64,
    pub value: f64,
    pub color_r: Option<f64>,
    pub color_g: Option<f64>,
    pub color_b: Option<f64>,
}

#[wasm_bindgen]
pub struct DataParser {
    data: Vec<DataPoint>,
}

#[wasm_bindgen]
impl DataParser {
    #[wasm_bindgen(constructor)]
    pub fn new() -> DataParser {
        DataParser { data: Vec::new() }
    }

    /// JSON文字列からデータをパースして内部に保持する
    #[wasm_bindgen]
    pub fn parse_json(&mut self, json_str: &str) -> Result<usize, JsValue> {
        match serde_json::from_str::<Vec<DataPoint>>(json_str) {
            Ok(parsed_data) => {
                let len = parsed_data.len();
                self.data = parsed_data;
                Ok(len)
            },
            Err(e) => Err(JsValue::from_str(&format!("JSON Parse Error: {}", e))),
        }
    }

    /// 現在保持しているデータポイント数を返す
    #[wasm_bindgen]
    pub fn get_data_count(&self) -> usize {
        self.data.len()
    }
    
    /// 内部データを返す（WASMからJSへシリアライズして渡す用）
    #[wasm_bindgen]
    pub fn get_data(&self) -> Result<JsValue, JsValue> {
        serde_wasm_bindgen::to_value(&self.data)
            .map_err(|e| JsValue::from_str(&format!("Serialize error: {}", e)))
    }
}

// 内部関数としてRust側でデータにアクセスできるようにする
impl DataParser {
    pub fn get_raw_data(&self) -> &Vec<DataPoint> {
        &self.data
    }
}
