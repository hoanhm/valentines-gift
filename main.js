import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createHeart
} from './objects.js';
import { FireworksSystem } from './fireworks.js';
import { getMoonHeight } from './utils.js';

// PHYSICS CONFIG
const PHYSICS = {
    gravity: 9.8 * 6.0,  // Even slower fall (approx 1/13th of original)
    jumpForce: 40.0,     // Reduced jump force to prevent jumping too high
    maxSpeed: 10.0,
    friction: 5.0
};

// GLOBAL VARIABLES
let camera, renderer, composer, controls;
let currentScene = 'overworld'; // 'overworld' | 'transition' | 'interior'
let transitionAlpha = 0; // For fade effect
let lastTime = performance.now();
// fadeOverlay moved to transition helpers

// Global Error Handler
window.onerror = function(msg, url, line, col, error) {
    const d = document.createElement('div');
    d.style.position = 'fixed';
    d.style.top = '0'; d.style.left = '0';
    d.style.width = '100%'; d.style.background = 'red'; d.style.color = 'white';
    d.style.padding = '10px'; d.style.zIndex = '10000';
    d.innerHTML = `ERROR: ${msg} <br> ${url}:${line}:${col} <br> ${error?.stack}`;
    document.body.appendChild(d);
    return false;
};

// SCENES
const scenes = {
    overworld: null,
    interior: null
};

// GAME STATE
let gameWon = false;
let autoFireworkTimer = 0;

// INIT
function init() {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ReinhardToneMapping;
    document.body.appendChild(renderer.domElement);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 20000);
    camera.position.set(0, 1.6, 50);

    controls = new PointerLockControls(camera, document.body);
    setupOverlay();

    composer = new EffectComposer(renderer);
    
    // Render Pass
    const renderPass = new RenderPass(new THREE.Scene(), camera);
    composer.addPass(renderPass);

    // Bloom Pass
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = 0.2; 
    bloomPass.strength = 0.6; 
    bloomPass.radius = 0.5;
    composer.addPass(bloomPass);

    scenes.overworld = createOverworldScene();
    scenes.interior = createInteriorScene();

    animateLoop();
}

function setupOverlay() {
    const instructions = document.createElement('div');
    instructions.style.position = 'absolute';
    instructions.style.top = '50%';
    instructions.style.width = '100%';
    instructions.style.textAlign = 'center';
    instructions.style.color = '#ffffff';
    instructions.style.fontFamily = 'Arial, sans-serif';
    instructions.style.fontSize = '24px';
    instructions.innerHTML = 'Click to Play';
    document.body.appendChild(instructions);

    instructions.addEventListener('click', () => {
        controls.lock();
    });

    controls.addEventListener('lock', () => {
        instructions.style.display = 'none';
    });

    controls.addEventListener('unlock', () => {
        instructions.style.display = 'block';
    });
}

function createOverworldScene() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000005); // Deep blue-black
    scene.fog = new THREE.FogExp2(0x000005, 0.002); // Reduced fog

    // LIGHTS
    const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(50, 100, 50);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    // STARFIELD
    const starCount = 15000;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const starSiz = new Float32Array(starCount);
    for(let i=0; i<starCount; i++) {
        const r = 2000 + Math.random() * 2000; // Much further out
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
        starPos[i*3+2] = r * Math.cos(phi);
        
        starCol[i*3] = 1; starCol[i*3+1] = 1; starCol[i*3+2] = 1;
        starSiz[i] = Math.random() * 5 + 2; // Bigger stars
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    starGeo.setAttribute('size', new THREE.BufferAttribute(starSiz, 1));
    const starMat = new THREE.PointsMaterial({ 
        size: 1.0, 
        vertexColors: true, 
        transparent: true, 
        opacity: 0.8,
        fog: false // Stars ignore fog
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Sun
    const sunGeo = new THREE.SphereGeometry(50, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, fog: false });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(-600, 300, -500);
    scene.add(sun);

    // Moon Terrain
    const geometry = new THREE.PlaneGeometry(200, 200, 100, 100);
    const pos = geometry.attributes.position;
    for(let i=0; i<pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i); 
        // Perturb Z based on (X, -Y)
        const h = getMoonHeight(x, -y);
        pos.setZ(i, h);
    }
    geometry.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ 
        color: 0x888888, 
        roughness: 0.9,
        wireframe: false
    });
    const terrain = new THREE.Mesh(geometry, mat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // HOUSE (Main Milk & Mocha House)
    const gltfLoader = new GLTFLoader();
    gltfLoader.load('/assets/mocha_milk_house.glb', (gltf) => {
        const mainHouse = gltf.scene;
        mainHouse.position.set(0, getMoonHeight(0, -20) + 4, -20); // Lift up
        mainHouse.scale.set(5.0, 5.0, 5.0); // Big main house
        mainHouse.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
        scene.add(mainHouse);
        scene.userData.house = mainHouse;
    });

    // BEARS (GLB)
    // Mocha
    gltfLoader.load('/assets/mocha_pia.glb', (gltf) => {
        const mocha = gltf.scene;
        mocha.position.set(-2.5, getMoonHeight(-2.5, -15) + 1.5, -15);
        mocha.scale.set(1.5, 1.5, 1.5);
        mocha.rotation.y = 0.2; 
        scene.add(mocha);
        scene.userData.mocha = mocha;
    });

    // Milk
    gltfLoader.load('/assets/milk_pia.glb', (gltf) => {
        const milk = gltf.scene;
        milk.position.set(2.5, getMoonHeight(2.5, -15) + 1.5, -15);
        milk.scale.set(1.5, 1.5, 1.5);
        milk.rotation.y = -0.2; 
        scene.add(milk);
        scene.userData.milk = milk;
    });

    // Village Config
    const villagerConfig = [
        {
            name: "Monkey Donkey",
            dialogue: "Coen hok muốn phoải đi làm đâu huhu :((",
            angle: 0, dist: 30,
            char: { file: 'monkey_donkey.glb', scale: 2.0, y: 1.5 },
            house: { file: 'monkey_donkey_house.glb', scale: 8.0, y: 7 }
        },
        {
            name: "Mimi",
            dialogue: "Cuối cùng đã được nghỉ tẹo haizzzz...",
            angle: Math.PI/4, dist: 35,
            char: { file: 'mimi.glb', scale: 1.5, y: 1.5 },
            house: { file: 'mimi_house.glb', scale: 8.0, y: 7 }
        },
        {
            name: "Pengu",
            dialogue: "Đá bào yoy yoyyy ngay ở sau nhà con lunnn í chứ",
            angle: Math.PI/2, dist: 30,
            char: { file: 'pengu.glb', scale: 2.5, y: 2.5 },
            house: { file: 'pengu_house.glb', scale: 8.0, y: 7.5 }
        },
        {
            name: "Sherlock",
            dialogue: "Coen là Sherlock và nó là Holmes, bọn con là... Sherlock Holmes!",
            angle: 3*Math.PI/4, dist: 35,
            char: { file: 'sherlock.glb', scale: 1.5, y: 1.5 },
            house: { file: 'sherlock_holmes_house.glb', scale: 8.0, y: 7 }
        },
        {
            name: "Fluffy Doogie",
            dialogue: "Fluffy fluffy ở nhà mới hehee",
            angle: Math.PI, dist: 30,
            char: { file: 'fluffy_doogie.glb', scale: 1.5, y: 1 },
            house: { file: 'fluffy_doogie_house.glb', scale: 8.0, y: 10 }
        },
        {
            name: "Potato Pia",
            dialogue: "Chilling weeeee, hết giáng sinh rùi nên coen được nghỉ cuteee",
            angle: -3*Math.PI/4, dist: 35,
            char: { file: 'potato_pia.glb', scale: 2.5, y: 1.5 },
            house: { file: 'potato_pia_house.glb', scale: 8.0, y: 6.5 }
        },
        {
            name: "Capyburger",
            dialogue: "Mẹ đến đây để oem burger cheat meal đúng hokk, coen sẽ hok mách papa đâu",
            angle: 30, dist: 30,
            char: { file: 'capyburger.glb', scale: 1.5, y: 1.5 },
            house: { file: 'capyburger_restaurant.glb', scale: 6.0, y: 3 }
        },
        {
            name: "Bingsu Mountain",
            dialogue: null, // No dialogue for a mountain
            angle: Math.PI/2.5, dist: 60, // Next to Pengu (PI/2), further out
            char: null, // No character
            house: { file: 'bingsu_mountain.glb', scale: 20, y: 7 } // Huge mountain
        }
    ];

    const villageCenter = new THREE.Vector3(0, 0, -20);
    scene.userData.villagers = []; 

    // Helper to load GLB character + house
    function addGLBVillager(cfg) {
        const x = villageCenter.x + Math.sin(cfg.angle) * cfg.dist;
        const z = villageCenter.z + Math.cos(cfg.angle) * cfg.dist;
        const h = getMoonHeight(x, z);

        // House
        if (cfg.house && cfg.house.file) {
            gltfLoader.load('/assets/' + cfg.house.file, (gltf) => {
                const house = gltf.scene;
                house.position.set(x, h + (cfg.house.y || 0), z);
                const s = cfg.house.scale || 1.0;
                house.scale.set(s, s, s);
                house.lookAt(villageCenter.x, h, villageCenter.z);
                house.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
                scene.add(house);
            });
        }

        // Path
        const steps = 10;
        for(let i=1; i<steps; i++) { 
            const t = i / steps;
            const px = villageCenter.x * (1-t) + x * t;
            const pz = villageCenter.z * (1-t) + z * t;
            const ph = getMoonHeight(px, pz);
            
            const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.1, 7), new THREE.MeshStandardMaterial({color: 0x555555}));
            stone.position.set(px, ph + 0.05, pz);
            scene.add(stone);
        }

        // Character
        if (cfg.char && cfg.char.file) {
            // Place 4 units closer to center
            const ax = villageCenter.x + Math.sin(cfg.angle) * (cfg.dist - 5);
            const az = villageCenter.z + Math.cos(cfg.angle) * (cfg.dist - 5);
            const ah = getMoonHeight(ax, az);

            gltfLoader.load('/assets/' + cfg.char.file, (gltf) => {
                const model = gltf.scene;
                model.position.set(ax, ah + (cfg.char.y || 0), az);
                const s = cfg.char.scale || 1.0;
                model.scale.set(s, s, s);
                model.lookAt(0, ah, -20);

                model.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
                scene.add(model);

                // Dialogue
                if (cfg.dialogue) {
                    scene.userData.villagers.push({
                        mesh: model,
                        name: cfg.name,
                        text: cfg.dialogue
                    });
                }
            });
        }

        // Sign removed per user request
    }

    // Generate Village from Config
    villagerConfig.forEach(cfg => addGLBVillager(cfg));

    // Manual Helper for Holmes
    gltfLoader.load('/assets/holmes.glb', (gltf) => {
        const m = gltf.scene;
        // Position near Sherlock (who is at angle 3*PI/4, dist 30 (35-5))
        const angle = 3*Math.PI/4;
        const dist = 30;
        const ax = villageCenter.x + Math.sin(angle) * dist + 1.5; 
        const az = villageCenter.z + Math.cos(angle) * dist + 2.5;
        const ah = getMoonHeight(ax, az) + 0.5;
        m.position.set(ax, ah + 0.8, az);
        m.scale.set(1.5, 1.5, 1.5);
        m.lookAt(0, ah, -20);
        scene.add(m);
        scene.userData.villagers.push({ mesh: m, name: "Holmes", text: "Coen là Holmes và nó là Sherlock, bọn con là... Sherlock Holmes!" });
    });
    
    // Main House Path
    for(let i=1; i<15; i++) {
        const z = -20 + i * 1.5;
        const h = getMoonHeight(0, z);
        const stone = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 1), new THREE.MeshStandardMaterial({color: 0x555555}));
        stone.position.set(0, h + 0.05, z);
        scene.add(stone);
    }

    // Enable Fireworks in Overworld
    scene.userData.fireworks = new FireworksSystem(scene);

    return scene;
}

function createInteriorScene() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000); // Black space

    // Cosmos Sphere
    const cosmosGeo = new THREE.SphereGeometry(40, 64, 64);
    
    // Background Stars
    const starCount = 5000;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for(let i=0; i<starCount; i++) {
        const r = 10 + Math.random() * 30;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
        starPos[i*3+2] = r * Math.cos(phi);
        
        const c = new THREE.Color().setHSL(Math.random(), 0.8, 0.8);
        starCol[i*3] = c.r; starCol[i*3+1] = c.g; starCol[i*3+2] = c.b;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({ size: 0.1, vertexColors: true });
    scene.add(new THREE.Points(starGeo, starMat));

    // Invisible Floor
    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(10, 32),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 }) 
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor); // Keep it visible-ish or fully transparent? Let's keep it dark.

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x400040, 1.0); 
    scene.add(ambientLight);

    const bulb = new THREE.PointLight(0xff69b4, 2, 20); 
    bulb.position.set(0, 5, 0); bulb.castShadow = true;
    scene.add(bulb);

    // Main Objects
    // Door
    const doorGeo = new THREE.BoxGeometry(4, 6, 0.5);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x4a3c31, roughness: 0.8 });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(0, 3, 8); 
    scene.add(door);
    
    // EXIT SIGN
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4a3c31';
    ctx.fillRect(0,0,256,128);
    ctx.fillStyle = '#ffffff';
    ctx.font = '60px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', 128, 85);
    const tex = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(0, 4, 7.7); 
    sign.rotation.y = Math.PI; 
    scene.add(sign);

    // Initial Heart Position
    const heart = createHeart();
    heart.scale.set(0.1, 0.1, 0.1);
    heart.rotation.set(0, 0, Math.PI); 
    
    heart.rotation.x = Math.PI; 
    heart.rotation.z = 0;
    
    heart.position.set(0, 2, -3); // Centered
    scene.add(heart);
    scene.userData.heart = heart;

    // Fireworks logic
    scene.userData.fireworks = new FireworksSystem(scene);

    return scene;
}


// Movement Helpers
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let canJump = false;

document.addEventListener('keydown', (e) => {
    switch (e.code) {
        case 'ArrowUp': case 'KeyW': moveForward = true; break;
        case 'ArrowLeft': case 'KeyA': moveLeft = true; break;
        case 'ArrowDown': case 'KeyS': moveBackward = true; break;
        case 'ArrowRight': case 'KeyD': moveRight = true; break;
        case 'Space': if (canJump) velocity.y += PHYSICS.jumpForce; canJump = false; break;
    }
});
document.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'ArrowUp': case 'KeyW': moveForward = false; break;
        case 'ArrowLeft': case 'KeyA': moveLeft = false; break;
        case 'ArrowDown': case 'KeyS': moveBackward = false; break;
        case 'ArrowRight': case 'KeyD': moveRight = false; break;
    }
});



function animateLoop() {
    requestAnimationFrame(animateLoop);
    const time = performance.now();
    const delta = Math.min((time - lastTime) / 1000, 0.05); // Cap delta
    lastTime = time;

    // Physics Movement
    if (controls.isLocked) {
        const camPos = camera.position;
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;
        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        if (moveForward || moveBackward) velocity.z -= direction.z * 200.0 * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * 200.0 * delta;

        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);

        // Gravity
        velocity.y -= PHYSICS.gravity * delta; 

        // Apply Vertical Movement
        camPos.y += velocity.y * delta;
        
        // Terrain Collision Logic
        // 1. Calculate ground height at current position
        let groundHeight = 0;
        if (currentScene === 'overworld') {
            groundHeight = getMoonHeight(camPos.x, camPos.z);
        }

        const playerHeight = 1.6;
        const snapDistance = 0.5; // Distance to snap to ground when walking down slopes

        // 2. Check collision
        if (camPos.y < groundHeight + playerHeight) {
            // Underground or hitting ground -> Snap up
            camPos.y = groundHeight + playerHeight;
            
            // Only stop fall if we were actually falling. 
            // If we are jumping into a slope, we keep momentum (fixes shorthop).
            if (velocity.y < 0) {
                velocity.y = 0;
                canJump = true;
            }
        } else if (camPos.y < groundHeight + playerHeight + snapDistance && velocity.y <= 0) {
            // Slightly above ground & falling -> Snap down (fixes walking down slopes)
            camPos.y = groundHeight + playerHeight;
            velocity.y = 0;
            canJump = true;
        } else {
            // Truly falling/jumping
            // If we just jumped, canJump is false.
            // If we walked off a cliff, canJump is false.
        }
        
        // Interior Wall Collision
        if (currentScene === 'interior') {
            const dist = Math.sqrt(camPos.x * camPos.x + camPos.z * camPos.z);
            if (dist > 8.5) {
                const angle = Math.atan2(camPos.z, camPos.x);
                camPos.x = Math.cos(angle) * 8.5;
                camPos.z = Math.sin(angle) * 8.5;
            }
        }
    }

    // Scene Logic
    if (currentScene === 'overworld') {
        const scene = scenes.overworld;
        const playerPos = camera.position;

        // Bear LookAt removed - they stay static now
        
        // Distance to House Door (approx 0, 0, -18)
        if (playerPos.distanceTo(new THREE.Vector3(0, 0, -18)) < 2.5) {
            transitionToInterior();
        }

        // Bear Dialogue Logic (HTML update)
        updateDialogue(playerPos);

        // Fireworks
        if (scene.userData.fireworks) {
            scene.userData.fireworks.update(delta);
            if (gameWon) {
                // Random big fireworks outside
                if (Math.random() < 0.15) { 
                     // Spawn high up and around the village center
                     const x = (Math.random() - 0.5) * 150;
                     const y = 30 + Math.random() * 40; 
                     const z = (Math.random() - 0.5) * 150 - 20;
                     // Big fireworks for Overworld
                     scene.userData.fireworks.trigger(x, y, z, 4.0);
                }
            }
        }
    } 
    else if (currentScene === 'interior') {
        const scene = scenes.interior;
        const playerPos = camera.position;
        
        // Heart spin
        scene.userData.heart.rotation.y += 1.0 * delta;
        
        // Fireworks
        scene.userData.fireworks.update(delta);
        
        if (gameWon) {
            autoFireworkTimer += delta;
            if (autoFireworkTimer > 0.5) {
                autoFireworkTimer = 0;
                // Small fireworks for Interior
                scene.userData.fireworks.trigger((Math.random()-0.5)*10, 5, (Math.random()-0.5)*10, 0.5);
            }

            // Exit Logic
            // Door is at 0, 0, 6
            // If player goes back to z > 5.5
            if (playerPos.z > 5.5) {
                transitionToOverworld();
            }

        } else {
            // Check Yes
            if (playerPos.distanceTo(scene.userData.heart.position) < 3.0) {
                triggerWin();
            }
        }
    }

    // Render
    const activeScene = scenes[currentScene];
    if (activeScene) {
        // Update RenderPass (index 0) with current scene
        composer.passes[0].scene = activeScene;
        composer.passes[0].camera = camera;
        composer.render();
        // renderer.render(activeScene, camera);
    }
}


// Transition Helpers
let isTransitioning = false;
let fadeOverlay = null;
let fadeTimeout = null; // Global timeout tracker

function createFadeOverlay() {
    if (fadeOverlay) return fadeOverlay;
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0'; overlay.style.left = '0';
    overlay.style.width = '100%'; overlay.style.height = '100%';
    overlay.style.backgroundColor = 'black';
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 1.0s';
    overlay.style.zIndex = '9999';
    overlay.style.pointerEvents = 'none';
    document.body.appendChild(overlay);
    return overlay;
}

function transitionToOverworld() {
    if (isTransitioning) return;
    isTransitioning = true;
    
    // Clear any pending cleanup
    if (fadeTimeout) clearTimeout(fadeTimeout);

    fadeOverlay = createFadeOverlay();
    
    // Force reflow
    requestAnimationFrame(() => { fadeOverlay.style.opacity = '1'; });

    // Hide Interior UI
    showInteriorUI(false);

    setTimeout(() => {
        // Switch Scene
        currentScene = 'overworld';
        
        // Position player outside
        const h = getMoonHeight(0, -12);
        camera.position.set(0, h + 1.6, -12);
        camera.lookAt(0, getMoonHeight(0, -25), -25); 
        
        // Fade In
        fadeOverlay.style.opacity = '0';
        
        fadeTimeout = setTimeout(() => { 
            if (fadeOverlay && fadeOverlay.parentNode) {
                fadeOverlay.parentNode.removeChild(fadeOverlay);
            }
            fadeOverlay = null; 
            isTransitioning = false;
        }, 1000);
    }, 1000);
}

function transitionToInterior() {
    if (isTransitioning) return;
    isTransitioning = true;

    if (fadeTimeout) clearTimeout(fadeTimeout);

    fadeOverlay = createFadeOverlay();

    // Loading Text
    const txt = document.createElement('h1');
    txt.innerText = "Entering...";
    txt.style.color = 'white';
    txt.style.textAlign = 'center';
    txt.style.marginTop = '40vh';
    fadeOverlay.appendChild(txt);
    
    requestAnimationFrame(() => { fadeOverlay.style.opacity = '1'; });

    setTimeout(() => {
        // Switch Scene
        currentScene = 'interior';
        camera.position.set(0, 1.6, 6); 
        camera.lookAt(0, 1.6, 0);
        
        // Enable UI
        showInteriorUI(true);
        
        // Fade In
        fadeOverlay.style.opacity = '0';
        
        fadeTimeout = setTimeout(() => { 
            if (fadeOverlay && fadeOverlay.parentNode) {
                fadeOverlay.parentNode.removeChild(fadeOverlay);
            }
            fadeOverlay = null; 
            isTransitioning = false;
        }, 1000);
    }, 1000);
}


function showDialogue(text) {
    let bubble = document.getElementById('dialogue-bubble');
    if (!bubble) {
        bubble = document.createElement('div');
        bubble.id = 'dialogue-bubble';
        bubble.style.position = 'fixed';
        bubble.style.bottom = '100px';
        bubble.style.left = '50%';
        bubble.style.transform = 'translateX(-50%)';
        bubble.style.backgroundColor = 'rgba(0,0,0,0.7)';
        bubble.style.color = 'white';
        bubble.style.padding = '20px';
        bubble.style.borderRadius = '10px';
        bubble.style.fontFamily = 'Arial, sans-serif';
        bubble.style.fontSize = '18px';
        bubble.style.zIndex = '1000';
        bubble.style.pointerEvents = 'none';
        bubble.style.transition = 'opacity 0.3s';
        document.body.appendChild(bubble);
    }
    
    if (text) {
        bubble.innerText = text;
        bubble.style.opacity = '1';
    } else {
        bubble.style.opacity = '0';
    }
}

function updateDialogue(pos) {
    const distLimit = 8.0; 
    let closestDist = distLimit;
    let textToShow = null;

    // Helper to check
    const check = (obj, text) => {
        if (obj) {
            const d = pos.distanceTo(obj.position);
            if (d < closestDist) {
                closestDist = d;
                textToShow = text;
            }
        }
    };

    // Check Bears
    check(scenes.overworld.userData.mocha, "Mocha: Anhuiii ngiuuuuuu, em píaa vào nhà nghỉ ngơi nhoeeesss");
    check(scenes.overworld.userData.milk, "Milk: Hỏ? Sao có hai Milk pia vậy :o");

    // Check Villagers
    if (scenes.overworld.userData.villagers) {
        for (const v of scenes.overworld.userData.villagers) {
            check(v.mesh, `${v.name}: ${v.text}`);
        }
    }

    showDialogue(textToShow);
}

// Remove old createDialogueBubble if it exists below or is unused
// function createDialogueBubble() { ... } replaced by showDialogue logic


function showInteriorUI(show) {
    let ui = document.getElementById('interior-ui');
    if (!ui) {
        ui = document.createElement('div');
        ui.id = 'interior-ui';
        ui.style.position = 'absolute';
        ui.style.top = '10%';
        ui.style.width = '100%';
        ui.style.textAlign = 'center';
        ui.style.color = '#ff9999';
        ui.style.fontFamily = 'Comic Sans MS';
        ui.style.fontSize = '40px';
        ui.innerHTML = "Will you be my Valentine?<br><span style='font-size:20px'>(Walk to the Heart for YES)</span>";
        document.body.appendChild(ui);
    }
    ui.style.display = show ? 'block' : 'none';
}

function triggerWin() {
    gameWon = true;
    const ui = document.getElementById('interior-ui');
    if (ui) ui.innerHTML = "YAY! HAPPY VALENTINE'S DAY! ❤️ IUUUU EM PÍAAA NHỨT THẾ GIOENNNNN<br><span style='font-size:20px'>Em píaa cóe thể ra ngoài khám phá ở cửa sauu</span>";
    // Trigger fireworks
    for(let i=0; i<10; i++) {
        // Small initial burst
        scenes.interior.userData.fireworks.trigger((Math.random()-0.5)*10, 5, (Math.random()-0.5)*10, 0.5);
    }
}

// Start
try {
    init();
} catch (e) {
    console.error(e);
    const d = document.createElement('div');
    d.style.position = 'fixed';
    d.style.top = '0'; d.style.left = '0';
    d.style.width = '100%'; d.style.background = 'red'; d.style.color = 'white';
    d.style.padding = '10px'; d.style.zIndex = '10000';
    d.innerHTML = `INIT ERROR: ${e.message} <br> ${e.stack}`;
    document.body.appendChild(d);
}

// Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if(composer) composer.setSize(window.innerWidth, window.innerHeight);
});
