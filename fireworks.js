import * as THREE from 'three';

export class FireworksSystem {
    constructor(scene) {
        this.scene = scene;
        this.explosions = [];
    }

    trigger(x, y, z, size = 1.0) {
        const particleCount = 100;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const velocities = [];

        const color = new THREE.Color().setHSL(Math.random(), 1, 0.6);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;

            // Random spherical velocity
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const speed = Math.random() * 10 + 5;

            velocities.push({
                x: speed * Math.sin(phi) * Math.cos(theta),
                y: speed * Math.sin(phi) * Math.sin(theta),
                z: speed * Math.cos(phi)
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: size,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            fog: false // Firework glows should cut through fog
        });

        const points = new THREE.Points(geometry, material);
        this.scene.add(points);

        this.explosions.push({
            mesh: points,
            velocities: velocities,
            age: 0,
            life: 2.0 // Seconds
        });
    }

    update(dt) {
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.age += dt;

            if (exp.age >= exp.life) {
                this.scene.remove(exp.mesh);
                exp.mesh.geometry.dispose();
                exp.mesh.material.dispose();
                this.explosions.splice(i, 1);
                continue;
            }

            const positions = exp.mesh.geometry.attributes.position.array;
            
            for (let j = 0; j < exp.velocities.length; j++) {
                // Gravity
                exp.velocities[j].y -= 9.8 * dt * 0.5;

                positions[j * 3] += exp.velocities[j].x * dt;
                positions[j * 3 + 1] += exp.velocities[j].y * dt;
                positions[j * 3 + 2] += exp.velocities[j].z * dt;
            }

            exp.mesh.geometry.attributes.position.needsUpdate = true;
            exp.mesh.material.opacity = 1 - (exp.age / exp.life);
        }
    }
}
