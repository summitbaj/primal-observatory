import * as THREE from 'three';

export function createBuildingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Background (Concrete/Glass base)
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 512, 512);

    // Windows
    const rows = 10;
    const cols = 6;
    const w = 512 / cols;
    const h = 512 / rows;
    const gap = 10;

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            // Randomly light up some windows
            const isLit = Math.random() > 0.4;
            ctx.fillStyle = isLit ? '#f0f0ff' : '#0f0f1a';

            // Add a slight gradient to lit windows for realism
            if (isLit) {
                const grad = ctx.createLinearGradient(x * w, y * h, x * w, y * h + h);
                grad.addColorStop(0, '#aaddff');
                grad.addColorStop(1, '#5588cc');
                ctx.fillStyle = grad;
            }

            ctx.fillRect(x * w + gap, y * h + gap, w - gap * 2, h - gap * 2);
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

export function createRoadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Asphalt base (Darker, grittier)
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, 512, 512);

    // Heavy Noise/Grain for asphalt look
    for (let i = 0; i < 200000; i++) {
        const shade = Math.random() * 50;
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Cracks
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        let x = Math.random() * 512;
        let y = Math.random() * 512;
        ctx.moveTo(x, y);
        for (let j = 0; j < 10; j++) {
            x += (Math.random() - 0.5) * 50;
            y += (Math.random() - 0.5) * 50;
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // Lane markers (Faded)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(250, 0, 12, 512); // Center line

    // Dashed lines for lanes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let i = 0; i < 512; i += 60) {
        ctx.fillRect(120, i, 8, 30);
        ctx.fillRect(380, i, 8, 30);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(100, 100); // Repeat heavily for large ground
    return texture;
}

export function createLegoFaceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Yellow skin
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(0, 0, 512, 512);

    // Eyes (Black dots with white reflection)
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(180, 200, 35, 0, Math.PI * 2); // Left eye
    ctx.arc(332, 200, 35, 0, Math.PI * 2); // Right eye
    ctx.fill();

    // Eye reflections
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(190, 190, 10, 0, Math.PI * 2);
    ctx.arc(342, 190, 10, 0, Math.PI * 2);
    ctx.fill();

    // Smirk (Lego Movie style - confident/smug)
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'black';
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Main smile line - slightly crooked for smirk
    ctx.moveTo(150, 320);
    ctx.quadraticCurveTo(256, 380, 362, 300);
    ctx.stroke();

    // Cheek line (dimple)
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(362, 300);
    ctx.quadraticCurveTo(370, 290, 380, 305);
    ctx.stroke();

    // Eyebrows (Black, confident, slightly arched)
    ctx.lineWidth = 16;
    ctx.beginPath();
    // Left eyebrow
    ctx.moveTo(140, 150);
    ctx.quadraticCurveTo(180, 130, 220, 155);
    ctx.stroke();
    // Right eyebrow (raised)
    ctx.beginPath();
    ctx.moveTo(292, 145);
    ctx.quadraticCurveTo(332, 120, 372, 145);
    ctx.stroke();

    // Spit Curl (Black hair strand on forehead)
    ctx.lineWidth = 18;
    ctx.strokeStyle = 'black'; // Hair color
    ctx.beginPath();
    ctx.moveTo(256, 0); // Start from top center
    ctx.quadraticCurveTo(256, 80, 280, 100); // Curve down
    ctx.quadraticCurveTo(300, 110, 290, 90); // Curl up
    ctx.stroke();

    return new THREE.CanvasTexture(canvas);
}

export function createLegoTorsoTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Blue Suit Base
    ctx.fillStyle = '#0047AB'; // Lego Blue
    ctx.fillRect(0, 0, 512, 512);

    // Muscle Definition (Subtle black lines)
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineCap = 'round';

    // Pectorals
    ctx.beginPath();
    ctx.moveTo(150, 150);
    ctx.quadraticCurveTo(256, 180, 362, 150);
    ctx.stroke();

    // Abs
    ctx.beginPath();
    ctx.moveTo(200, 220);
    ctx.quadraticCurveTo(256, 240, 312, 220);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(210, 280);
    ctx.quadraticCurveTo(256, 300, 302, 280);
    ctx.stroke();

    // Yellow Belt
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(0, 420, 512, 92);

    // Belt Buckle (Oval)
    ctx.fillStyle = '#FFD700'; // Same yellow, maybe outline?
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(256, 466, 40, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red Belt Loops
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(100, 420, 20, 92);
    ctx.fillRect(180, 420, 20, 92);
    ctx.fillRect(312, 420, 20, 92);
    ctx.fillRect(392, 420, 20, 92);

    return new THREE.CanvasTexture(canvas);
}

export function createSupermanLogoTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Clear
    ctx.clearRect(0, 0, 512, 512);

    // Diamond Shape Path
    ctx.beginPath();
    ctx.moveTo(256, 20);  // Top
    ctx.lineTo(480, 150); // Right Top
    ctx.lineTo(256, 490); // Bottom
    ctx.lineTo(32, 150);  // Left Top
    ctx.closePath();

    // Fill Yellow
    ctx.fillStyle = '#FFD700';
    ctx.fill();

    // Border Red
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#cc0000';
    ctx.stroke();

    // The "S" (Simplified)
    ctx.fillStyle = '#cc0000';
    ctx.beginPath();
    // Top part of S
    ctx.moveTo(400, 160);
    ctx.quadraticCurveTo(256, 100, 150, 160);
    ctx.lineTo(120, 140); // Thickening
    ctx.quadraticCurveTo(256, 60, 430, 140);
    ctx.fill();

    // Middle/Bottom S shape (Abstracted for simplicity)
    ctx.beginPath();
    ctx.moveTo(350, 200);
    ctx.lineTo(150, 200);
    ctx.lineTo(180, 350);
    ctx.lineTo(350, 350);
    ctx.lineTo(380, 250);
    ctx.lineTo(200, 250); // Cutout
    ctx.lineTo(220, 320);
    ctx.lineTo(320, 320);
    ctx.lineTo(300, 230);
    ctx.lineTo(400, 230);
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
}

export function createBB8BodyTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // White Base
    ctx.fillStyle = '#eeeeee';
    ctx.fillRect(0, 0, 512, 512);

    // Orange Circles (The main panels)
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#e65100'; // BB-8 Orange

    const circles = [
        { x: 256, y: 256, r: 100 },
        { x: 0, y: 256, r: 80 },
        { x: 512, y: 256, r: 80 },
        { x: 256, y: 0, r: 80 },
        { x: 256, y: 512, r: 80 }
    ];

    circles.forEach(c => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();

        // Inner detail (Silver/Grey mechanisms)
        ctx.fillStyle = '#b0bec5';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r - 25, 0, Math.PI * 2);
        ctx.fill();

        // Cross/Tech lines inside
        ctx.strokeStyle = '#546e7a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(c.x - 40, c.y);
        ctx.lineTo(c.x + 40, c.y);
        ctx.moveTo(c.x, c.y - 40);
        ctx.lineTo(c.x, c.y + 40);
        ctx.stroke();
    });

    // Random panel lines
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 100, y + (Math.random() - 0.5) * 100);
        ctx.stroke();
    }

    return new THREE.CanvasTexture(canvas);
}

export function createBB8HeadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // White/Silver Base
    ctx.fillStyle = '#eeeeee';
    ctx.fillRect(0, 0, 512, 256);

    // Grey Top Cap
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(0, 0, 512, 40);

    // Orange Band
    ctx.fillStyle = '#e65100';
    ctx.fillRect(0, 200, 512, 30);

    // The "Eye" (Black lens)
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(256, 120, 40, 0, Math.PI * 2);
    ctx.fill();

    // Lens reflection
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(270, 110, 10, 0, Math.PI * 2);
    ctx.fill();

    // Smaller sensor eye
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(330, 150, 15, 0, Math.PI * 2);
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
}

export function createSandTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Sand Base
    ctx.fillStyle = '#eecfa1'; // Sandy brown
    ctx.fillRect(0, 0, 512, 512);

    // Noise
    for (let i = 0; i < 100000; i++) {
        const shade = Math.random() > 0.5 ? '#dcb280' : '#f5deb3';
        ctx.fillStyle = shade;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Dunes/Waves
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, 'rgba(255,255,255,0.1)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(50, 50);
    return texture;
}

export function createFalconTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Grey Hull Base
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(0, 0, 512, 512);

    // Panel Lines
    ctx.strokeStyle = '#78909c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const w = 20 + Math.random() * 50;
        const h = 20 + Math.random() * 50;
        ctx.strokeRect(x, y, w, h);

        // Some darker panels
        if (Math.random() > 0.7) {
            ctx.fillStyle = '#90a4ae';
            ctx.fillRect(x, y, w, h);
        }
    }

    // Rust/Dirt
    ctx.fillStyle = 'rgba(100, 50, 0, 0.1)';
    for (let i = 0; i < 200; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 10, 0, Math.PI * 2);
        ctx.fill();
    }

    // Vents (Dark grey circles)
    ctx.fillStyle = '#37474f';
    for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(256 + (Math.random() - 0.5) * 200, 256 + (Math.random() - 0.5) * 200, 15, 0, Math.PI * 2);
        ctx.fill();
    }

    return new THREE.CanvasTexture(canvas);
}

export function createCoinTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Gold Base
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
    grad.addColorStop(0, '#fff59d'); // Light gold center
    grad.addColorStop(1, '#fbc02d'); // Dark gold edge
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(50, 0);
    ctx.lineTo(256, 206);
    ctx.lineTo(206, 256);
    ctx.closePath();
    ctx.fill();

    // Border
    ctx.strokeStyle = '#f57f17';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);

    return new THREE.CanvasTexture(canvas);
}
