// Simple Perlin-like noise implementation
export class Noise {
    constructor(seed = Math.random()) {
        this.grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
        this.p = [];
        
        // Simple seeded random
        let currentSeed = seed;
        const random = () => { const x = Math.sin(currentSeed++) * 10000; return x - Math.floor(x); };

        for (let i = 0; i < 256; i++) { this.p[i] = Math.floor(random() * 256); }
        
        // Permutation table
        this.perm = [];
        for(let i = 0; i < 512; i++) { this.perm[i] = this.p[i & 255]; }
    }

    dot(g, x, y) {
        return g[0]*x + g[1]*y;
    }

        // 2D Noise
    noise(xin, yin) {
        let n0, n1, n2;
        const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
        const t = (i + j) * G2;
        const X0 = i - t;
        const Y0 = j - t;
        const x0 = xin - X0;
        const y0 = yin - Y0;

        let i1, j1;
        if(x0 > y0) {i1=1; j1=0;} else {i1=0; j1=1;}
        
        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2;
        const y2 = y0 - 1.0 + 2.0 * G2;
        
        const ii = i & 255;
        const jj = j & 255;
        const gi0 = this.perm[ii+this.perm[jj]] % 12;
        const gi1 = this.perm[ii+i1+this.perm[jj+j1]] % 12;
        const gi2 = this.perm[ii+1+this.perm[jj+1]] % 12;
        
        let t0 = 0.5 - x0*x0 - y0*y0;
        if(t0<0) n0 = 0.0;
        else { t0 *= t0; n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0); }
        
        let t1 = 0.5 - x1*x1 - y1*y1;
        if(t1<0) n1 = 0.0;
        else { t1 *= t1; n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1); }
        
        let t2 = 0.5 - x2*x2 - y2*y2;
        if(t2<0) n2 = 0.0;
        else { t2 *= t2; n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2); }
        
        return 70.0 * (n0 + n1 + n2);
    }
}

export const terrainNoise = new Noise(12); // Seed 42

// Shared function for terrain height
export function getMoonHeight(x, z) {
    // Multi-layered noise
    let h = 0;
    h += terrainNoise.noise(x * 0.01, z * 0.01) * 10;
    h += terrainNoise.noise(x * 0.05, z * 0.05) * 2;
    h += terrainNoise.noise(x * 0.1, z * 0.1) * 0.5;

    // Flatten center for house
    const dist = Math.sqrt(x*x + z*z);
    if (dist < 25) {
        let factor = (dist - 15) / 10;
        factor = Math.max(0, Math.min(1, factor));
        h *= factor;
    }

    return h;
}
