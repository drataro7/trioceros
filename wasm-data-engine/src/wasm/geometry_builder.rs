use wasm_bindgen::prelude::*;
use super::data_parser::DataPoint;

#[wasm_bindgen]
pub struct GeometryBuilder;

#[wasm_bindgen]
impl GeometryBuilder {
    #[wasm_bindgen(constructor)]
    pub fn new() -> GeometryBuilder {
        GeometryBuilder
    }

    /// JSから渡されたDataPoint配列（JsValue）を受け取り、
    /// Three.jsのBufferGeometry用ポジション配列(Float32Array)に変換する
    #[wasm_bindgen]
    pub fn generate_positions(&self, data_val: JsValue) -> Result<js_sys::Float32Array, JsValue> {
        let data: Vec<DataPoint> = serde_wasm_bindgen::from_value(data_val)
            .map_err(|e| JsValue::from_str(&format!("Deserialize error: {}", e)))?;
            
        let mut positions = Vec::with_capacity(data.len() * 3);
        
        for point in data {
            positions.push(point.x as f32);
            positions.push(point.y as f32);
            positions.push(point.z as f32);
        }
        
        // Vec<f32>をJSのFloat32Arrayに変換して返す
        Ok(js_sys::Float32Array::from(positions.as_slice()))
    }
    
    /// 値(value)に基づいてカラースケール用の配列(Float32Array)を生成する
    #[wasm_bindgen]
    pub fn generate_colors(&self, data_val: JsValue) -> Result<js_sys::Float32Array, JsValue> {
        let data: Vec<DataPoint> = serde_wasm_bindgen::from_value(data_val)
            .map_err(|e| JsValue::from_str(&format!("Deserialize error: {}", e)))?;
            
        let mut colors = Vec::with_capacity(data.len() * 3);
        
        // シンプルなグラデーションロジック (値ベース)
        let mut min_val = f64::MAX;
        let mut max_val = f64::MIN;
        for p in &data {
            if p.value < min_val { min_val = p.value; }
            if p.value > max_val { max_val = p.value; }
        }
        
        let range = if max_val > min_val { max_val - min_val } else { 1.0 };
        
        for point in data {
            if let (Some(cr), Some(cg), Some(cb)) = (point.color_r, point.color_g, point.color_b) {
                // 星屑のようにするため、少し明るさをブーストする
                colors.push((cr as f32) * 1.2);
                colors.push((cg as f32) * 1.2);
                colors.push((cb as f32) * 1.2);
            } else {
                let normalized = ((point.value - min_val) / range) as f32;
                
                // 銀河向けのサイバーパンク/ネオンカラーリング
                let (r, g, b) = if normalized < 0.25 {
                    (normalized * 2.0, 0.5 + normalized * 2.0, 1.0) // Cyan to Blue
                } else if normalized < 0.5 {
                    (normalized * 2.0, 0.2, 1.0) // Blue to Purple
                } else if normalized < 0.75 {
                    (1.0, 0.2, 1.0 - (normalized - 0.5) * 2.0) // Purple to Pink
                } else {
                    (1.0, (normalized - 0.75) * 2.0 + 0.5, 0.2) // Pink to Orange/Yellow
                };
                
                colors.push(r);
                colors.push(g);
                colors.push(b);
            }
        }
        
        Ok(js_sys::Float32Array::from(colors.as_slice()))
    }
}
