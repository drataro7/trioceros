import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';

export default function AIParticleButton({ onClick }: { onClick: () => void }) {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const pts: any[] = [];
    
    const addParticle = (rx: number, ry: number) => {
      const scatterX = (Math.random() - 0.5) * 120;
      const scatterY = (Math.random() - 0.5) * 120;
      const delay = Math.random() * 2;
      const colors = ['#60a5fa', '#c084fc', '#4facfe', '#818cf8'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      pts.push({ rx, ry, scatterX, scatterY, delay, color });
    };

    // 1. 吹き出しのメインの円弧を描画（尻尾が繋がる部分はスキップ）
    const numCircle = 65; 
    for (let i = 0; i < numCircle; i++) {
      const angle = (i / numCircle) * Math.PI * 2;
      
      // 左下（尻尾の部分: 約2.1ラジアン 〜 2.6ラジアン）は描画しない
      if (angle > 2.1 && angle < 2.6) continue;
      
      const rx = Math.cos(angle) * 13;
      const ry = Math.sin(angle) * 11;
      addParticle(rx, ry);
    }
    
    // 2. 鋭い尻尾の描画（専用のパーティクルを高密度で直線補間）
    const startX = Math.cos(2.1) * 13;
    const startY = Math.sin(2.1) * 11;
    
    const tipX = -16; // 尻尾の先端（左下）
    const tipY = 16;
    
    const endX = Math.cos(2.6) * 13;
    const endY = Math.sin(2.6) * 11;
    
    // 尻尾の右側のライン（円から先端へ）
    const tail1 = 12;
    for (let i = 0; i < tail1; i++) {
      const t = i / tail1;
      addParticle(startX + (tipX - startX) * t, startY + (tipY - startY) * t);
    }
    
    // 尻尾の上部のライン（先端から円へ戻る）
    const tail2 = 12;
    for (let i = 0; i <= tail2; i++) {
      const t = i / tail2;
      addParticle(tipX + (endX - tipX) * t, tipY + (endY - tipY) * t);
    }

    setParticles(pts);
  }, []);

  return (
    <button 
      onClick={onClick}
      className="ai-particle-btn glass-panel"
      style={{
        position: 'absolute', top: '20px', right: '20px', zIndex: 20,
        width: '56px', height: '56px', borderRadius: '16px',
        background: 'rgba(15, 23, 42, 0.4)', border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(12px)', cursor: 'pointer', overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)', transition: 'all 0.3s',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        
        {/* The scattering particles */}
        {particles.map((p, i) => (
          <span
            key={i}
            className="btn-particle"
            style={{
              '--rx': `${p.rx}px`,
              '--ry': `${p.ry}px`,
              '--sx': `${p.scatterX}px`,
              '--sy': `${p.scatterY}px`,
              '--delay': `${p.delay}s`,
              background: p.color,
              color: p.color
            } as React.CSSProperties}
          />
        ))}

      </div>
    </button>
  );
}
