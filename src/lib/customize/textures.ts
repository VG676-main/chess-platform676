import type { BoardPattern } from "@/lib/customize/catalog";

const cache = new Map<string, string>();

function hash(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function paint(pattern: BoardPattern, base: string, seed: number, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  if (pattern === "oak" || pattern === "walnut" || pattern === "ebony") {
    const lines = pattern === "ebony" ? 18 : 14;
    for (let index = 0; index < lines; index += 1) {
      const y = (index / lines) * size + hash(seed + index) * 6;
      ctx.strokeStyle = pattern === "ebony" ? "rgba(255,255,255,0.05)" : "rgba(70,40,18,0.16)";
      ctx.lineWidth = pattern === "walnut" ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 8) {
        const wave = Math.sin((x + seed * 13) * (pattern === "walnut" ? 0.08 : 0.04)) * (pattern === "oak" ? 3 : 5);
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }

  if (pattern === "marble-white" || pattern === "marble-black") {
    ctx.strokeStyle = pattern === "marble-white" ? "rgba(90,90,96,0.28)" : "rgba(230,226,220,0.28)";
    ctx.lineWidth = 1.4;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      let x = hash(seed + index) * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (hash(seed + index + y) - 0.45) * 16;
        y += 10;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  if (pattern === "jade") {
    for (let index = 0; index < 8; index += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.04 + hash(seed + index) * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(hash(seed + index * 3) * size, hash(seed + index * 5) * size, 18, 10, hash(index), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "gold") {
    for (let x = -size; x < size * 2; x += 6) {
      ctx.strokeStyle = "rgba(255,244,210,0.18)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size, size);
      ctx.stroke();
    }
  }

  if (pattern === "glass") {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "rgba(255,255,255,0.38)");
    gradient.addColorStop(0.45, "rgba(255,255,255,0.02)");
    gradient.addColorStop(1, "rgba(180,220,230,0.2)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  if (pattern === "sakura") {
    for (let index = 0; index < 7; index += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(hash(seed + index) * size, hash(seed + index + 4) * size, 5, 3, hash(index) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "ocean") {
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      const y = (index + 0.4) * (size / 6);
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 6) ctx.lineTo(x, y + Math.sin(x * 0.12 + seed) * 3);
      ctx.stroke();
    }
  }

  if (pattern === "scales") {
    ctx.strokeStyle = "rgba(255,230,190,0.22)";
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const x = col * (size / 5) + (row % 2) * 8;
        const y = row * (size / 5);
        ctx.beginPath();
        ctx.arc(x, y, 9, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  }

  if (pattern === "galaxy") {
    for (let index = 0; index < 28; index += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.35 + hash(seed + index) * 0.5})`;
      ctx.fillRect(hash(seed + index * 2) * size, hash(seed + index * 3) * size, 1.4, 1.4);
    }
    ctx.fillStyle = "rgba(140,110,220,0.16)";
    ctx.beginPath();
    ctx.ellipse(size * 0.6, size * 0.4, 22, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (pattern === "cyber") {
    ctx.strokeStyle = "rgba(70,230,210,0.4)";
    ctx.lineWidth = 1;
    for (let pos = 0; pos <= size; pos += size / 4) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  }

  if (pattern === "mahogany" || pattern === "cherry" || pattern === "smoked") {
    const lines = pattern === "smoked" ? 20 : 12;
    for (let index = 0; index < lines; index += 1) {
      const y = (index / lines) * size + hash(seed + index) * 4;
      ctx.strokeStyle = pattern === "cherry" ? "rgba(120,40,32,0.2)" : pattern === "smoked" ? "rgba(20,16,14,0.28)" : "rgba(90,28,18,0.22)";
      ctx.lineWidth = pattern === "mahogany" ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 6) {
        ctx.lineTo(x, y + Math.sin((x + seed * 9) * (pattern === "mahogany" ? 0.11 : 0.05)) * (pattern === "smoked" ? 2 : 4));
      }
      ctx.stroke();
    }
    if (pattern === "cherry") {
      for (let index = 0; index < 10; index += 1) {
        ctx.fillStyle = "rgba(90,30,24,0.16)";
        ctx.fillRect(hash(seed + index) * size, hash(seed + index + 3) * size, 1.5, 1.5);
      }
    }
  }

  if (pattern === "bamboo") {
    ctx.strokeStyle = "rgba(70,80,28,0.28)";
    ctx.lineWidth = 2;
    for (let x = 8; x < size; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 2, size);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    for (let y = 10; y < size; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + 1);
      ctx.stroke();
    }
  }

  if (pattern === "marble-green") {
    ctx.strokeStyle = "rgba(240,255,246,0.35)";
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      let x = hash(seed + index) * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (hash(seed + index + y) - 0.4) * 14;
        y += 8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  if (pattern === "onyx") {
    for (let index = 0; index < 7; index += 1) {
      ctx.fillStyle = index % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(0, index * (size / 7), size, size / 9);
    }
  }

  if (pattern === "obsidian") {
    ctx.strokeStyle = "rgba(220,230,255,0.28)";
    for (let index = 0; index < 8; index += 1) {
      ctx.beginPath();
      ctx.moveTo(hash(seed + index) * size, 0);
      ctx.lineTo(hash(seed + index + 4) * size, size);
      ctx.stroke();
    }
  }

  if (pattern === "malachite") {
    ctx.strokeStyle = "rgba(210,255,230,0.28)";
    for (let radius = 8; radius < size; radius += 9) {
      ctx.beginPath();
      ctx.arc(size * 0.45, size * 0.55, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (pattern === "lapis") {
    for (let index = 0; index < 16; index += 1) {
      ctx.fillStyle = "rgba(240,206,96,0.85)";
      ctx.fillRect(hash(seed + index) * size, hash(seed + index + 2) * size, 3, 3);
    }
  }

  if (pattern === "amethyst") {
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    for (let index = 0; index < 5; index += 1) {
      const x = hash(seed + index) * size;
      const y = hash(seed + index + 5) * size;
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 8, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  if (pattern === "rose-gold" || pattern === "brass") {
    for (let x = -size; x < size * 2; x += pattern === "brass" ? 9 : 5) {
      ctx.strokeStyle = pattern === "brass" ? "rgba(80,50,16,0.16)" : "rgba(255,236,230,0.22)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size * 0.4, size);
      ctx.stroke();
    }
  }

  if (pattern === "copper") {
    for (let index = 0; index < 9; index += 1) {
      ctx.fillStyle = "rgba(46,110,92,0.22)";
      ctx.beginPath();
      ctx.ellipse(hash(seed + index) * size, hash(seed + index + 7) * size, 10, 6, hash(index), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "steel") {
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    for (let y = 0; y < size; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  if (pattern === "frost") {
    for (let index = 0; index < 40; index += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.08 + hash(seed + index) * 0.16})`;
      ctx.fillRect(hash(seed + index * 2) * size, hash(seed + index * 3) * size, 3, 3);
    }
  }

  if (pattern === "sapphire") {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "rgba(255,255,255,0.42)");
    gradient.addColorStop(0.5, "rgba(80,140,220,0.05)");
    gradient.addColorStop(1, "rgba(20,50,110,0.22)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  if (pattern === "autumn") {
    for (let index = 0; index < 8; index += 1) {
      ctx.fillStyle = index % 2 === 0 ? "rgba(180,70,28,0.28)" : "rgba(214,140,48,0.28)";
      ctx.beginPath();
      ctx.ellipse(hash(seed + index) * size, hash(seed + index + 3) * size, 7, 4, hash(index) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "ice") {
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      ctx.moveTo(hash(seed + index) * size, hash(seed + index + 1) * size);
      ctx.lineTo(hash(seed + index + 2) * size, hash(seed + index + 3) * size);
      ctx.lineTo(hash(seed + index + 4) * size, hash(seed + index + 5) * size);
      ctx.stroke();
    }
  }

  if (pattern === "moss") {
    for (let index = 0; index < 14; index += 1) {
      ctx.fillStyle = `rgba(30,60,24,${0.08 + hash(seed + index) * 0.16})`;
      ctx.beginPath();
      ctx.arc(hash(seed + index) * size, hash(seed + index + 6) * size, 5 + hash(index) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "rune") {
    ctx.strokeStyle = "rgba(242,226,176,0.72)";
    ctx.lineWidth = 2;
    for (let index = 0; index < 5; index += 1) {
      const x = 14 + (index % 3) * 34;
      const y = 18 + Math.floor(index / 3) * 42;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 22);
      ctx.lineTo(x + 12, y + 10);
      ctx.moveTo(x - 6, y + 8);
      ctx.lineTo(x + 8, y + 8);
      ctx.stroke();
    }
  }

  if (pattern === "neon") {
    ctx.strokeStyle = "rgba(214,160,255,0.55)";
    ctx.lineWidth = 1.4;
    for (let pos = -size; pos < size * 2; pos += 10) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos + size * 0.45, size);
      ctx.stroke();
    }
  }

  if (pattern === "rosewood" || pattern === "sandal" || pattern === "luxury-walnut") {
    const lines = pattern === "luxury-walnut" ? 8 : 16;
    for (let index = 0; index < lines; index += 1) {
      const y = (index / lines) * size + hash(seed + index) * 5;
      ctx.strokeStyle =
        pattern === "rosewood"
          ? "rgba(120,40,52,0.22)"
          : pattern === "sandal"
            ? "rgba(140,90,40,0.16)"
            : "rgba(40,18,10,0.28)";
      ctx.lineWidth = pattern === "luxury-walnut" ? 3.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 8) {
        ctx.lineTo(x, y + Math.sin((x + seed) * (pattern === "luxury-walnut" ? 0.05 : 0.09)) * 4);
      }
      ctx.stroke();
    }
  }

  if (pattern === "olive" || pattern === "maple") {
    for (let index = 0; index < 18; index += 1) {
      const x = hash(seed + index) * size;
      const y = hash(seed + index * 3) * size;
      ctx.strokeStyle = pattern === "olive" ? "rgba(70,60,24,0.28)" : "rgba(120,80,40,0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, pattern === "maple" ? 5 : 9, pattern === "maple" ? 3 : 5, hash(seed + index), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (pattern === "marble-pink" || pattern === "marble-blue" || pattern === "marble-red") {
    ctx.strokeStyle =
      pattern === "marble-pink" ? "rgba(160,70,90,0.34)" : pattern === "marble-blue" ? "rgba(40,80,130,0.34)" : "rgba(120,30,30,0.36)";
    ctx.lineWidth = 1.6;
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      let x = hash(seed + index) * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (hash(seed + index + y) - 0.45) * 16;
        y += 10;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  if (pattern === "granite") {
    for (let index = 0; index < 80; index += 1) {
      ctx.fillStyle = hash(seed + index) > 0.5 ? "rgba(255,255,255,0.28)" : "rgba(20,20,24,0.28)";
      ctx.fillRect(hash(seed + index * 2) * size, hash(seed + index * 5) * size, 2, 2);
    }
  }

  if (pattern === "travertine") {
    for (let index = 0; index < 10; index += 1) {
      const y = index * (size / 10) + hash(seed + index) * 4;
      ctx.fillStyle = "rgba(120,90,50,0.16)";
      ctx.fillRect(0, y, size, 3);
      for (let hole = 0; hole < 6; hole += 1) {
        ctx.beginPath();
        ctx.arc(hash(seed + index + hole) * size, y + 1, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (pattern === "rose-quartz" || pattern === "crystal-board") {
    ctx.strokeStyle = pattern === "rose-quartz" ? "rgba(180,90,120,0.28)" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.2;
    for (let index = 0; index < 7; index += 1) {
      const x = hash(seed + index) * size;
      const y = hash(seed + index * 4) * size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 16, y + 8);
      ctx.lineTo(x + 6, y + 22);
      ctx.closePath();
      ctx.stroke();
    }
  }

  if (pattern === "silver" || pattern === "bronze" || pattern === "chrome") {
    for (let x = 0; x < size; x += pattern === "chrome" ? 5 : 3) {
      ctx.strokeStyle =
        pattern === "bronze" ? "rgba(90,50,16,0.2)" : pattern === "chrome" ? "rgba(255,255,255,0.35)" : "rgba(40,48,54,0.18)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (pattern === "chrome" ? 18 : 0), size);
      ctx.stroke();
    }
    if (pattern === "chrome") {
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.ellipse(size * 0.35, size * 0.3, 18, 8, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "emerald-glass" || pattern === "ruby-glass") {
    ctx.strokeStyle = pattern === "emerald-glass" ? "rgba(255,255,255,0.35)" : "rgba(255,220,220,0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, size - 10);
    ctx.lineTo(size * 0.55, 12);
    ctx.stroke();
    ctx.fillStyle = pattern === "emerald-glass" ? "rgba(40,160,110,0.16)" : "rgba(180,30,50,0.16)";
    ctx.fillRect(0, 0, size, size);
  }

  if (pattern === "coral") {
    for (let index = 0; index < 9; index += 1) {
      const x = 10 + hash(seed + index) * (size - 20);
      const y = 12 + hash(seed + index * 2) * (size - 24);
      ctx.strokeStyle = "rgba(180,60,50,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y + 14);
      ctx.lineTo(x, y);
      ctx.lineTo(x - 6, y - 6);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 7, y - 5);
      ctx.stroke();
    }
  }

  if (pattern === "snow") {
    for (let index = 0; index < 22; index += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.beginPath();
      ctx.arc(hash(seed + index) * size, hash(seed + index * 3) * size, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "sand") {
    ctx.strokeStyle = "rgba(140,90,30,0.22)";
    for (let index = 0; index < 8; index += 1) {
      const y = 8 + index * 14;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 8) ctx.lineTo(x, y + Math.sin((x + seed) * 0.12) * 3);
      ctx.stroke();
    }
  }

  if (pattern === "nebula-board") {
    for (let index = 0; index < 5; index += 1) {
      ctx.fillStyle = index % 2 ? "rgba(180,120,255,0.18)" : "rgba(80,160,255,0.16)";
      ctx.beginPath();
      ctx.ellipse(hash(seed + index) * size, hash(seed + index * 2) * size, 22, 12, hash(seed), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "infernal") {
    ctx.strokeStyle = "rgba(255,120,40,0.45)";
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      let x = hash(seed + index) * size;
      let y = size;
      ctx.moveTo(x, y);
      while (y > 0) {
        x += (hash(seed + y + index) - 0.5) * 14;
        y -= 12;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  if (pattern === "celestial") {
    ctx.fillStyle = "rgba(255,244,210,0.8)";
    const points: Array<[number, number]> = [];
    for (let index = 0; index < 7; index += 1) {
      const point: [number, number] = [10 + hash(seed + index) * (size - 20), 10 + hash(seed + index * 4) * (size - 20)];
      points.push(point);
      ctx.beginPath();
      ctx.arc(point[0], point[1], 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,244,210,0.35)";
    ctx.beginPath();
    points.forEach((point, index) => (index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1])));
    ctx.stroke();
  }

  if (pattern === "plain-black") {
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.fillRect(0, 0, size, size);
  }

  if (pattern === "matrix") {
    ctx.fillStyle = "rgba(80,255,140,0.35)";
    ctx.font = "10px monospace";
    for (let col = 0; col < 6; col += 1) {
      for (let row = 0; row < 8; row += 1) {
        const glyph = hash(seed + col * 9 + row) > 0.5 ? "1" : "0";
        ctx.fillText(glyph, 6 + col * 20, 14 + row * 14);
      }
    }
  }



  if (pattern === "rustic" || pattern === "vintage-wood" || pattern === "blackwood" || pattern === "tropical-wood") {
    const lines = pattern === "blackwood" ? 20 : 9;
    for (let index = 0; index < lines; index += 1) {
      const y = (index / lines) * size;
      ctx.strokeStyle = pattern === "blackwood" ? "rgba(255,255,255,0.08)" : "rgba(60,32,16,0.28)";
      ctx.lineWidth = pattern === "rustic" ? 3 : 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 8) ctx.lineTo(x, y + Math.sin((x + seed) * (pattern === "tropical-wood" ? 0.04 : 0.1)) * (pattern === "rustic" ? 6 : 3));
      ctx.stroke();
    }
    if (pattern === "vintage-wood") {
      ctx.fillStyle = "rgba(40,24,12,0.18)";
      ctx.fillRect(8, 18, size - 16, 3);
      ctx.fillRect(14, 70, size - 28, 2);
    }
  }
  if (pattern === "quartz" || pattern === "polished" || pattern === "mountain-stone") {
    for (let index = 0; index < (pattern === "mountain-stone" ? 40 : 12); index += 1) {
      ctx.strokeStyle = pattern === "quartz" ? "rgba(255,255,255,0.45)" : "rgba(40,36,32,0.22)";
      ctx.beginPath();
      const x = hash(seed + index) * size;
      const y = hash(seed + index * 2) * size;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y + 4);
      ctx.lineTo(x + 4, y + 12);
      ctx.closePath();
      ctx.stroke();
    }
    if (pattern === "polished") {
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(0, 10, size, 8);
    }
  }
  if (pattern === "platinum" || pattern === "titanium" || pattern === "black-steel") {
    for (let x = 0; x < size; x += pattern === "black-steel" ? 7 : 4) {
      ctx.strokeStyle = pattern === "platinum" ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (pattern === "titanium" ? 16 : 0), size);
      ctx.stroke();
    }
  }
  if (pattern === "iridescent" || pattern === "smoked-glass" || pattern === "holo-glass") {
    ctx.strokeStyle = pattern === "iridescent" ? "rgba(180,120,255,0.45)" : pattern === "holo-glass" ? "rgba(80,220,255,0.45)" : "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 16 + index * 22);
      ctx.lineTo(size, 4 + index * 22);
      ctx.stroke();
    }
  }
  if (pattern === "blossom" || pattern === "flowers" || pattern === "bamboo-garden" || pattern === "midnight-garden" || pattern === "enchanted") {
    for (let index = 0; index < 10; index += 1) {
      const x = hash(seed + index) * size;
      const y = hash(seed + index * 4) * size;
      ctx.fillStyle = pattern === "blossom" ? "rgba(220,120,150,0.45)" : pattern === "midnight-garden" ? "rgba(180,210,230,0.28)" : "rgba(70,120,60,0.35)";
      ctx.beginPath();
      ctx.ellipse(x, y, pattern === "bamboo-garden" ? 2 : 5, pattern === "bamboo-garden" ? 12 : 3, index, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (pattern === "dark-magic" || pattern === "cosmic-energy" || pattern === "portal") {
    ctx.strokeStyle = pattern === "cosmic-energy" ? "rgba(140,180,255,0.5)" : "rgba(210,160,255,0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 18, 0, Math.PI * 2);
    ctx.arc(size * 0.5, size * 0.5, 32, 0, Math.PI * 1.4);
    ctx.stroke();
  }
  if (pattern === "divine") {
    ctx.strokeStyle = "rgba(255,236,180,0.45)";
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(size / 2, size / 2);
      ctx.lineTo(size / 2 + Math.cos(angle) * 50, size / 2 + Math.sin(angle) * 50);
      ctx.stroke();
    }
  }
  if (pattern === "frozen-kingdom" || pattern === "atlantis") {
    ctx.strokeStyle = pattern === "atlantis" ? "rgba(180,240,245,0.4)" : "rgba(255,255,255,0.45)";
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      ctx.moveTo(hash(seed + index) * size, size);
      ctx.lineTo(hash(seed + index + 2) * size, 0);
      ctx.stroke();
    }
  }
  if (pattern === "abstract-art") {
    ctx.fillStyle = "rgba(180,80,90,0.28)";
    ctx.beginPath();
    ctx.ellipse(size * 0.35, size * 0.4, 22, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(40,80,120,0.25)";
    ctx.fillRect(size * 0.55, size * 0.2, 28, 46);
  }

  return canvas.toDataURL("image/png");
}

export function boardTextureUrl(pattern: BoardPattern, color: string, seed: number, size = 128) {
  if (typeof document === "undefined") return "";
  const key = `${pattern}:${color}:${seed}:${size}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const url = paint(pattern, color, seed, size);
  cache.set(key, url);
  return url;
}

export function paintBackground(scene: string, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const fill = (top: string, bottom: string) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  if (scene === "japanese-garden") {
    fill("#d7e4d2", "#8eaa86");
    ctx.fillStyle = "#6f8f78";
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.78, width * 0.42, height * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c5b49a";
    ctx.beginPath();
    ctx.ellipse(width * 0.28, height * 0.7, 36, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "sakura") {
    fill("#f7e4ea", "#e7b7c4");
    ctx.fillStyle = "#f4c2ce";
    for (let index = 0; index < 18; index += 1) {
      ctx.beginPath();
      ctx.ellipse((index * 97) % width, (index * 53) % height, 16, 9, index, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "royal-palace") {
    fill("#f3e2c4", "#c8a36a");
    ctx.fillStyle = "rgba(255,244,220,0.45)";
    for (let index = 0; index < 6; index += 1) ctx.fillRect(width * (0.08 + index * 0.15), height * 0.18, 28, height * 0.7);
  } else if (scene === "medieval-castle") {
    fill("#8ea0b5", "#4d5968");
    ctx.fillStyle = "#6d6258";
    ctx.fillRect(width * 0.18, height * 0.42, width * 0.18, height * 0.4);
    ctx.fillRect(width * 0.62, height * 0.34, width * 0.16, height * 0.48);
  } else if (scene === "galaxy") {
    fill("#120f28", "#05040c");
    for (let index = 0; index < 80; index += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect((index * 73) % width, (index * 41) % height, 1.5, 1.5);
    }
  } else if (scene === "night-city") {
    fill("#1a2238", "#07090f");
    ctx.fillStyle = "#243044";
    for (let index = 0; index < 9; index += 1) {
      const h = 80 + (index % 4) * 36;
      ctx.fillRect(index * (width / 9), height - h, width / 11, h);
    }
  } else if (scene === "mountains") {
    fill("#d5e4f2", "#8eabc0");
    ctx.fillStyle = "#6d8496";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.7);
    ctx.lineTo(width * 0.3, height * 0.38);
    ctx.lineTo(width * 0.55, height * 0.62);
    ctx.lineTo(width * 0.8, height * 0.32);
    ctx.lineTo(width, height * 0.66);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.fill();
  } else if (scene === "ocean") {
    fill("#b9dceb", "#2f7390");
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    for (let index = 0; index < 8; index += 1) {
      ctx.beginPath();
      ctx.moveTo(0, height * (0.45 + index * 0.06));
      ctx.lineTo(width, height * (0.48 + index * 0.06));
      ctx.stroke();
    }
  } else if (scene === "magic-realm") {
    fill("#24183a", "#0c0816");
    ctx.strokeStyle = "rgba(180,140,255,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.62, 70, Math.PI, 0);
    ctx.stroke();
  } else if (scene === "temple") {
    fill("#f3d7b4", "#b86a4c");
    ctx.fillStyle = "#7a2822";
    ctx.fillRect(width * 0.18, height * 0.34, 28, height * 0.52);
    ctx.fillRect(width * 0.76, height * 0.34, 28, height * 0.52);
    ctx.fillRect(width * 0.14, height * 0.28, width * 0.72, 22);
    ctx.fillStyle = "#2c1a16";
    ctx.beginPath();
    ctx.moveTo(width * 0.08, height * 0.3);
    ctx.lineTo(width * 0.5, height * 0.06);
    ctx.lineTo(width * 0.92, height * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d7b48a";
    ctx.fillRect(0, height * 0.86, width, height * 0.14);
  } else if (scene === "library") {
    fill("#6a4630", "#2c1c14");
    ctx.fillStyle = "#c4a06a";
    for (let index = 0; index < 8; index += 1) ctx.fillRect(width * 0.06 + index * (width * 0.11), height * 0.16, width * 0.08, height * 0.68);
    ctx.fillStyle = "rgba(255,220,150,0.25)";
    ctx.fillRect(width * 0.42, height * 0.1, width * 0.16, height * 0.2);
  } else if (scene === "modern-interior") {
    fill("#f4f1ea", "#d5d0c6");
    ctx.fillStyle = "#c5d7e4";
    ctx.fillRect(width * 0.08, height * 0.12, width * 0.38, height * 0.42);
    ctx.fillStyle = "#8d8680";
    ctx.fillRect(width * 0.58, height * 0.58, width * 0.28, height * 0.16);
  } else if (scene === "dark-hall") {
    fill("#2a2428", "#0e0c10");
    ctx.fillStyle = "#5a4638";
    for (let index = 0; index < 5; index += 1) ctx.fillRect(width * (0.08 + index * 0.18), height * 0.2, 22, height * 0.7);
    ctx.fillStyle = "rgba(255,170,70,0.55)";
    ctx.beginPath();
    ctx.arc(width * 0.2, height * 0.28, 10, 0, Math.PI * 2);
    ctx.arc(width * 0.78, height * 0.32, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "space-station") {
    fill("#1a2438", "#070b14");
    ctx.strokeStyle = "rgba(160,210,255,0.7)";
    ctx.lineWidth = 8;
    ctx.strokeRect(width * 0.18, height * 0.18, width * 0.28, height * 0.36);
    ctx.strokeRect(width * 0.56, height * 0.28, width * 0.24, height * 0.3);
    ctx.fillStyle = "#8eb6d8";
    ctx.fillRect(0, height * 0.78, width, 10);
  } else if (scene === "nebula") {
    fill("#1a0c28", "#07040e");
    ctx.fillStyle = "rgba(214,86,176,0.55)";
    ctx.beginPath();
    ctx.ellipse(width * 0.32, height * 0.38, width * 0.3, height * 0.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(86,140,230,0.5)";
    ctx.beginPath();
    ctx.ellipse(width * 0.7, height * 0.58, width * 0.26, height * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (let index = 0; index < 40; index += 1) ctx.fillRect((index * 67) % width, (index * 43) % height, 1.5, 1.5);
  } else if (scene === "cyber-street") {
    fill("#1a1028", "#07060c");
    ctx.fillStyle = "#2a1838";
    for (let index = 0; index < 7; index += 1) ctx.fillRect(index * (width / 7), height * 0.28, width / 9, height * 0.5);
    ctx.fillStyle = "#ff4fd8";
    ctx.fillRect(width * 0.12, height * 0.34, 40, 8);
    ctx.fillStyle = "#3dffe0";
    ctx.fillRect(width * 0.62, height * 0.42, 54, 8);
    ctx.fillStyle = "#16121c";
    ctx.fillRect(0, height * 0.78, width, height * 0.22);
  } else if (scene === "forest") {
    fill("#c5d7b8", "#6f8a62");
    ctx.fillStyle = "#3f5a34";
    for (let index = 0; index < 9; index += 1) {
      const x = width * (0.06 + index * 0.1);
      ctx.fillRect(x, height * 0.42, 10, height * 0.5);
      ctx.beginPath();
      ctx.ellipse(x + 5, height * 0.4, 22, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "underwater") {
    fill("#2a88a4", "#062838");
    ctx.fillStyle = "#1f6a58";
    ctx.fillRect(0, height * 0.78, width, height * 0.22);
    ctx.strokeStyle = "rgba(220,248,255,0.45)";
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      ctx.moveTo(width * (0.1 + index * 0.14), 0);
      ctx.lineTo(width * (0.18 + index * 0.14), height);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let index = 0; index < 12; index += 1) {
      ctx.beginPath();
      ctx.arc((index * 73) % width, (index * 47) % height, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "ice-cave") {
    fill("#d7eef6", "#6fa4bc");
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width * 0.3, height * 0.28);
    ctx.lineTo(width * 0.55, 0);
    ctx.lineTo(width, height * 0.2);
    ctx.lineTo(width, 0);
    ctx.fill();
    ctx.fillStyle = "#8ec4d6";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(width * 0.25, height * 0.62);
    ctx.lineTo(width * 0.5, height);
    ctx.fill();
  } else if (scene === "desert") {
    fill("#f6ddb0", "#c9843e");
    ctx.fillStyle = "#e0a85a";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.62);
    ctx.quadraticCurveTo(width * 0.3, height * 0.42, width * 0.55, height * 0.64);
    ctx.quadraticCurveTo(width * 0.8, height * 0.82, width, height * 0.58);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.fill();
    ctx.fillStyle = "#f6e2a8";
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.22, 28, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "tropics") {
    fill("#8fd4e6", "#f0e2b8");
    ctx.fillStyle = "#2f8f78";
    ctx.fillRect(0, height * 0.62, width, height * 0.38);
    ctx.strokeStyle = "#6a4a28";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(width * 0.22, height * 0.7);
    ctx.quadraticCurveTo(width * 0.18, height * 0.4, width * 0.28, height * 0.22);
    ctx.stroke();
    ctx.fillStyle = "#2f7a3a";
    ctx.beginPath();
    ctx.ellipse(width * 0.28, height * 0.22, 36, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "abstract") {
    fill("#f3e7f6", "#d7e4f4");
    ctx.fillStyle = "rgba(180,90,140,0.35)";
    ctx.beginPath();
    ctx.ellipse(width * 0.3, height * 0.4, width * 0.22, height * 0.28, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(70,120,180,0.3)";
    ctx.fillRect(width * 0.55, height * 0.2, width * 0.28, height * 0.5);
  } else if (scene === "architecture") {
    fill("#eceae6", "#b7b3ac");
    ctx.fillStyle = "#8d8982";
    ctx.fillRect(width * 0.12, height * 0.18, width * 0.18, height * 0.7);
    ctx.fillRect(width * 0.7, height * 0.28, width * 0.16, height * 0.6);
    ctx.fillStyle = "#d9d4cc";
    for (let index = 0; index < 6; index += 1) ctx.fillRect(width * 0.38, height * (0.35 + index * 0.08), width * 0.24, 8);
  } else if (scene === "artwork") {
    fill("#f6efe4", "#e4d3c0");
    ctx.strokeStyle = "#8d4a3c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(width * 0.15, height * 0.7);
    ctx.bezierCurveTo(width * 0.3, height * 0.2, width * 0.6, height * 0.8, width * 0.85, height * 0.3);
    ctx.stroke();
    ctx.strokeStyle = "#2f5d6c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(width * 0.62, height * 0.48, 40, 0, Math.PI * 1.4);
    ctx.stroke();

  } else if (scene === "bamboo-grove") {
    fill("#d5e6c8", "#6f8f62");
    ctx.fillStyle = "#3f6a38";
    for (let index = 0; index < 12; index += 1) ctx.fillRect(width * (0.04 + index * 0.08), height * 0.18, 8, height * 0.7);
  } else if (scene === "tea-house") {
    fill("#f3e2c4", "#c8a36a");
    ctx.fillStyle = "#7a3b28";
    ctx.fillRect(width * 0.22, height * 0.42, width * 0.56, height * 0.36);
    ctx.beginPath();
    ctx.moveTo(width * 0.16, height * 0.44);
    ctx.lineTo(width * 0.5, height * 0.22);
    ctx.lineTo(width * 0.84, height * 0.44);
    ctx.fill();
  } else if (scene === "throne-room") {
    fill("#f0dfb8", "#8a6840");
    ctx.fillStyle = "#d6b04a";
    ctx.fillRect(width * 0.42, height * 0.38, width * 0.16, height * 0.34);
    ctx.fillRect(width * 0.36, height * 0.3, width * 0.28, 16);
  } else if (scene === "dungeon") {
    fill("#3a342e", "#12100e");
    ctx.strokeStyle = "#6a5a4a";
    ctx.strokeRect(width * 0.2, height * 0.25, width * 0.6, height * 0.55);
    ctx.fillStyle = "rgba(255,160,60,0.7)";
    ctx.beginPath();
    ctx.arc(width * 0.28, height * 0.4, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "moon") {
    fill("#1a2038", "#070910");
    ctx.fillStyle = "#e6e2d4";
    ctx.beginPath();
    ctx.arc(width * 0.7, height * 0.28, 48, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "asteroid") {
    fill("#141820", "#050608");
    ctx.fillStyle = "#6a645c";
    for (let index = 0; index < 9; index += 1) {
      ctx.beginPath();
      ctx.ellipse((index * 97) % width, (index * 53) % height, 16, 10, index, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "rainy-street") {
    fill("#2a3344", "#0c1016");
    ctx.strokeStyle = "rgba(180,210,230,0.45)";
    for (let index = 0; index < 18; index += 1) {
      ctx.beginPath();
      ctx.moveTo(index * 40, 0);
      ctx.lineTo(index * 40 - 12, height);
      ctx.stroke();
    }
  } else if (scene === "harbor") {
    fill("#f0c9a0", "#3d6d84");
    ctx.fillStyle = "#2c4a5c";
    ctx.fillRect(0, height * 0.62, width, height * 0.38);
    ctx.fillStyle = "#d9d3c8";
    ctx.fillRect(width * 0.2, height * 0.4, 8, height * 0.24);
    ctx.fillRect(width * 0.55, height * 0.34, 8, height * 0.3);
  } else if (scene === "volcano") {
    fill("#3a2420", "#120c0c");
    ctx.fillStyle = "#5a3028";
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height);
    ctx.lineTo(width * 0.5, height * 0.28);
    ctx.lineTo(width * 0.82, height);
    ctx.fill();
    ctx.fillStyle = "#ff8a3a";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.3, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "meadow") {
    fill("#d7ebf6", "#8fbf72");
    ctx.fillStyle = "#f0d36a";
    for (let index = 0; index < 14; index += 1) ctx.fillRect((index * 67) % width, height * 0.62 + (index % 3) * 16, 4, 4);
  } else if (scene === "waterfall") {
    fill("#d5e6ee", "#6f8f78");
    ctx.fillStyle = "#eef7fb";
    ctx.fillRect(width * 0.42, height * 0.12, width * 0.16, height * 0.7);
  } else if (scene === "lavender") {
    fill("#efe6f6", "#8d78b0");
    ctx.strokeStyle = "#6d5a96";
    for (let index = 0; index < 16; index += 1) {
      ctx.beginPath();
      ctx.moveTo(index * (width / 16), height);
      ctx.lineTo(index * (width / 16) + 8, height * 0.45);
      ctx.stroke();
    }
  } else if (scene === "northern-lights") {
    fill("#0c1830", "#050814");
    ctx.strokeStyle = "rgba(90,230,170,0.55)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.3);
    ctx.bezierCurveTo(width * 0.3, height * 0.1, width * 0.6, height * 0.45, width, height * 0.2);
    ctx.stroke();
  } else if (scene === "canyon") {
    fill("#f0c9a0", "#8a4a32");
    ctx.fillStyle = "#a85a3c";
    ctx.fillRect(0, height * 0.2, width * 0.28, height);
    ctx.fillRect(width * 0.72, height * 0.16, width * 0.28, height);
  } else if (scene === "haunted-manor") {
    fill("#2a2438", "#0c0a12");
    ctx.fillStyle = "#1a1622";
    ctx.fillRect(width * 0.28, height * 0.32, width * 0.44, height * 0.5);
    ctx.fillStyle = "#f0d48a";
    ctx.fillRect(width * 0.58, height * 0.46, 16, 20);
  } else if (scene === "crystal-cavern") {
    fill("#2a1840", "#0c0816");
    ctx.fillStyle = "rgba(140,220,255,0.55)";
    for (let index = 0; index < 8; index += 1) {
      ctx.beginPath();
      ctx.moveTo(width * (0.1 + index * 0.1), height * 0.7);
      ctx.lineTo(width * (0.14 + index * 0.1), height * 0.28);
      ctx.lineTo(width * (0.18 + index * 0.1), height * 0.7);
      ctx.fill();
    }
  } else if (scene === "sky-islands") {
    fill("#b9d7f0", "#e7f2fb");
    ctx.fillStyle = "#7ea36a";
    ctx.beginPath();
    ctx.ellipse(width * 0.3, height * 0.42, 50, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(width * 0.68, height * 0.58, 60, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "clocktower") {
    fill("#f0c9a0", "#3a4660");
    ctx.fillStyle = "#2c3344";
    ctx.fillRect(width * 0.42, height * 0.18, width * 0.16, height * 0.7);
    ctx.fillStyle = "#f4efe4";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.32, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "rain-window") {
    fill("#d9c7b0", "#8d7a68");
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.strokeRect(width * 0.18, height * 0.14, width * 0.64, height * 0.7);
    for (let index = 0; index < 12; index += 1) {
      ctx.beginPath();
      ctx.moveTo(width * 0.22 + index * 28, height * 0.18);
      ctx.lineTo(width * 0.2 + index * 28, height * 0.78);
      ctx.stroke();
    }
  } else if (scene === "marble-hall") {
    fill("#f7f4ee", "#d5d0c8");
    ctx.fillStyle = "#ece8e2";
    for (let index = 0; index < 5; index += 1) ctx.fillRect(width * (0.08 + index * 0.18), height * 0.16, 24, height * 0.7);
  } else if (scene === "lantern-festival") {
    fill("#2a1830", "#0c0812");
    ctx.fillStyle = "#f0b45a";
    for (let index = 0; index < 8; index += 1) {
      ctx.beginPath();
      ctx.ellipse(width * (0.1 + index * 0.11), height * (0.28 + (index % 3) * 0.08), 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "observatory") {
    fill("#12182c", "#05070e");
    ctx.fillStyle = "#d9d3c8";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.62, 70, Math.PI, 0);
    ctx.fill();
  } else if (scene === "workshop") {
    fill("#e7d3b4", "#8a6848");
    ctx.fillStyle = "#5a4030";
    ctx.fillRect(width * 0.12, height * 0.58, width * 0.76, height * 0.16);
  } else if (scene === "twilight-lake") {
    fill("#f0b48a", "#3d5d78");
    ctx.fillStyle = "#2c4a62";
    ctx.fillRect(0, height * 0.58, width, height * 0.42);
  } else if (scene === "coral-garden") {
    fill("#7ec8d6", "#1f6a78");
    ctx.strokeStyle = "#f0a090";
    ctx.lineWidth = 4;
    for (let index = 0; index < 7; index += 1) {
      const x = width * (0.1 + index * 0.12);
      ctx.beginPath();
      ctx.moveTo(x, height * 0.8);
      ctx.lineTo(x, height * 0.48);
      ctx.lineTo(x - 12, height * 0.4);
      ctx.stroke();
    }
  } else if (scene === "minimal-studio") {
    fill("#f7f4ee", "#e7e1d6");
  } else {
    fill("#f7f4ee", "#e7e1d6");
  }

  return canvas.toDataURL("image/jpeg", 0.82);
}
