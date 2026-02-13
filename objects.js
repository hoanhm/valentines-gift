import * as THREE from 'three';



export function createHouse() {
    const houseGroup = new THREE.Group();

    // Organic Stem
    const stemPoints = [];
    for ( let i = 0; i < 10; i ++ ) {
        const y = (i / 9) * 5; 
        const width = 2.5 - Math.sin(i * 0.5) * 0.5 + Math.pow(i/10, 2) * 0.5; 
        stemPoints.push( new THREE.Vector2( Math.abs(width), y ) );
    }
    const stemGeo = new THREE.LatheGeometry( stemPoints, 16 );
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xfffdd0, roughness: 0.5, bumpScale: 0.1 }); 
    const stem = new THREE.Mesh( stemGeo, stemMat );
    stem.castShadow = true; stem.receiveShadow = true;
    houseGroup.add( stem );

    // Cap
    const capGeo = new THREE.SphereGeometry(6, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xdc143c, roughness: 0.3, metalness: 0.1 });
    const cap = new THREE.Mesh( capGeo, capMat );
    cap.position.y = 4.0;
    cap.scale.y = 0.7; // Flatten
    cap.castShadow = true;
    houseGroup.add( cap );

    // Windows
    const windowGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.5, 16);
    const windowMat = new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xffaa00, emissiveIntensity: 2.0 });
    
    const w1 = new THREE.Mesh(windowGeo, windowMat);
    w1.rotation.x = Math.PI / 2; w1.position.set(2.0, 3.0, 1.5); w1.lookAt(4, 3, 3);
    houseGroup.add(w1);
    
    const w2 = new THREE.Mesh(windowGeo, windowMat);
    w2.rotation.x = Math.PI / 2; w2.position.set(-2.0, 3.5, 1.0); w2.lookAt(-4, 3.5, 2);
    houseGroup.add(w2);

    // Door
    const doorGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16, 1, false, 0, Math.PI); 
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 0.5), doorMat);
    doorFrame.position.set(0, 1.5, 2.2);
    houseGroup.add(doorFrame);
    
    const doorHole = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.5), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    doorHole.position.set(0, 1.25, 2.46);
    houseGroup.add(doorHole);

    // Dots
    const dotGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const dotMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    for(let i=0; i<15; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.4;
        const r = 5.8; 
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.cos(phi) * 0.7 + 4.0;
        const z = r * Math.sin(phi) * Math.sin(theta);
        
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.set(x, y, z);
        houseGroup.add(dot);
    }

    return houseGroup;
}

export function createBear(color, scale = 1) {
    const bearGroup = new THREE.Group();
    // Material with "Fur" (High roughness)
    const material = new THREE.MeshStandardMaterial({ 
        color: color,
        roughness: 1.0, 
        metalness: 0.0,
    });
    
    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.8, 1.2, 2, 16);
    const body = new THREE.Mesh(bodyGeo, material);
    body.position.y = 1.0; body.castShadow = true;
    bearGroup.add(body);
    
    const bottomGeo = new THREE.SphereGeometry(1.2, 16, 16, 0, Math.PI*2, 0, Math.PI/2);
    const bottom = new THREE.Mesh(bottomGeo, material);
    bottom.rotation.x = Math.PI; bottom.position.y = 0;
    bearGroup.add(bottom);

    // Head
    const headGeo = new THREE.SphereGeometry(1.1, 32, 32);
    const head = new THREE.Mesh(headGeo, material);
    head.position.y = 2.6; head.castShadow = true;
    bearGroup.add(head);

    // Snout
    const snoutGeo = new THREE.SphereGeometry(0.45, 16, 16);
    const snout = new THREE.Mesh(snoutGeo, new THREE.MeshStandardMaterial({ color: 0xffeebb }));
    snout.scale.z = 0.8; snout.position.set(0, 2.5, 0.9);
    bearGroup.add(snout);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    nose.position.set(0, 2.7, 1.25);
    bearGroup.add(nose);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const earL = new THREE.Mesh(earGeo, material); earL.position.set(-0.9, 3.4, 0); bearGroup.add(earL);
    const earR = new THREE.Mesh(earGeo, material); earR.position.set(0.9, 3.4, 0); bearGroup.add(earR);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.35, 2.8, 0.95); bearGroup.add(eyeL);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.35, 2.8, 0.95); bearGroup.add(eyeR);

    // Arms
    const armGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.5, 16);
    const armL = new THREE.Mesh(armGeo, material); armL.rotation.z = Math.PI / 8; armL.position.set(-1.4, 1.5, 0); bearGroup.add(armL);
    const armR = new THREE.Mesh(armGeo, material); armR.rotation.z = -Math.PI / 8; armR.position.set(1.4, 1.5, 0); bearGroup.add(armR);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 16);
    const legL = new THREE.Mesh(legGeo, material); legL.position.set(-0.6, 0.6, 0.8); legL.rotation.x = -Math.PI / 2; bearGroup.add(legL);
    const legR = new THREE.Mesh(legGeo, material); legR.position.set(0.6, 0.6, 0.8); legR.rotation.x = -Math.PI / 2; bearGroup.add(legR);

    bearGroup.scale.set(scale, scale, scale);
    return bearGroup;
}

export function createHeart() {
    const x = 0, y = 0;
    const heartShape = new THREE.Shape();

    heartShape.moveTo( x + 5, y + 5 );
    heartShape.bezierCurveTo( x + 5, y + 5, x + 4, y, x, y );
    heartShape.bezierCurveTo( x - 6, y, x - 6, y + 7,x - 6, y + 7 );
    heartShape.bezierCurveTo( x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19 );
    heartShape.bezierCurveTo( x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7 );
    heartShape.bezierCurveTo( x + 16, y + 7, x + 16, y, x + 10, y );
    heartShape.bezierCurveTo( x + 7, y, x + 5, y + 5, x + 5, y + 5 );

    const geometry = new THREE.ExtrudeGeometry( heartShape, {
        depth: 2,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 2,
        bevelSize: 1,
        bevelThickness: 1
    } );

    const material = new THREE.MeshStandardMaterial({ 
        color: 0xff0000, 
        emissive: 0xaa0000,
        metalness: 0.5,
        roughness: 0.2
    });
    
    const mesh = new THREE.Mesh( geometry, material );
    mesh.scale.set(0.05, 0.05, 0.05); // Scale down
    mesh.rotation.z = Math.PI; // Flip cause shape is upside down usually or check
    mesh.rotation.x = Math.PI;
    return mesh;
}

export function createCouch() {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0x8f00ff, roughness: 0.8 }); // Purple couch

    // Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 1.5), material);
    base.castShadow = true;
    group.add(base);

    // Backrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(4, 1.5, 0.5), material);
    back.position.set(0, 1.25, -0.5);
    back.castShadow = true;
    group.add(back);

    // Armrests
    const armGeo = new THREE.BoxGeometry(0.5, 1.5, 1.5);
    const armL = new THREE.Mesh(armGeo, material);
    armL.position.set(-2.25, 0.25, 0);
    group.add(armL);

    const armR = new THREE.Mesh(armGeo, material);
    armR.position.set(2.25, 0.25, 0);
    group.add(armR);

    // Cushions
    const cushionGeo = new THREE.BoxGeometry(1.8, 0.3, 1.4);
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x7a00d6 });
    const c1 = new THREE.Mesh(cushionGeo, cushionMat);
    c1.position.set(-1, 0.65, 0);
    group.add(c1);
    const c2 = new THREE.Mesh(cushionGeo, cushionMat);
    c2.position.set(1, 0.65, 0);
    group.add(c2);

    return group;
}

export function createTV() {
    const group = new THREE.Group();
    
    // Screen (Black shiny)
    const screenGeo = new THREE.BoxGeometry(3, 1.8, 0.1);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.8 });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.y = 2;
    group.add(screen);

    // Bezel
    const bezelGeo = new THREE.BoxGeometry(3.2, 2.0, 0.05);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.set(0, 2, -0.05);
    group.add(bezel);

    // Stand
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, 1), bezelMat);
    stand.position.y = 0.5;
    group.add(stand);
    
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1), bezelMat);
    base.position.y = 0.05;
    group.add(base);

    return group;
}

// --- NEW ANIMALS ---

export function createMonkey(scale=1) {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.9 });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xffeebb });

    // Body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), material);
    body.position.y = 1;
    group.add(body);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), material);
    head.position.y = 2.4;
    group.add(head);

    // Face
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), faceMat);
    face.position.set(0, 2.5, 0.4);
    group.add(face);

    // Ears
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), material);
    const earL = ear.clone(); earL.position.set(-0.8, 2.5, 0); group.add(earL);
    const earR = ear.clone(); earR.position.set(0.8, 2.5, 0); group.add(earR);

    // Eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({color:0x000000}));
    const eyeL = eye.clone(); eyeL.position.set(-0.2, 2.6, 0.9); group.add(eyeL);
    const eyeR = eye.clone(); eyeR.position.set(0.2, 2.6, 0.9); group.add(eyeR);

    // Tail
    const tailGeo = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const tail = new THREE.Mesh(tailGeo, material);
    tail.rotation.x = Math.PI / 4;
    tail.position.set(0, 0.8, -1);
    group.add(tail);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createSheep(scale=1) {
    const group = new THREE.Group();
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x333333 });

    // Body (Cloud of spheres)
    const bodyMain = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), woolMat);
    bodyMain.position.y = 1.2;
    group.add(bodyMain);
    
    // Fluff
    for(let i=0; i<6; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.6,16,16), woolMat);
        p.position.set((Math.random()-0.5)*1.5, 1.2 + (Math.random()-0.5)*0.8, (Math.random()-0.5)*1.5);
        group.add(p);
    }

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), skinMat);
    head.position.set(0, 1.8, 0.8);
    group.add(head);

    // Legs
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 8), skinMat);
    const fl = leg.clone(); fl.position.set(-0.5, 0.5, 0.5); group.add(fl);
    const fr = leg.clone(); fr.position.set(0.5, 0.5, 0.5); group.add(fr);
    const bl = leg.clone(); bl.position.set(-0.5, 0.5, -0.5); group.add(bl);
    const br = leg.clone(); br.position.set(0.5, 0.5, -0.5); group.add(br);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createPenguin(scale=1) {
    const group = new THREE.Group();
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0xadd8e6 }); // Light blue
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });

    // Body (Capsule-ish)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 1.5, 4, 8), blueMat);
    body.position.y = 1.2; // Pivot at bottom roughly
    group.add(body);

    // Belly
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.2, 4, 8), whiteMat);
    belly.position.set(0, 1.2, 0.2);
    group.add(belly);

    // Beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 16), orangeMat);
    beak.rotation.x = Math.PI/2;
    beak.position.set(0, 1.8, 0.8);
    group.add(beak);

    // Feet
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.6), orangeMat);
    const fl = foot.clone(); fl.position.set(-0.3, 0.1, 0.3); group.add(fl);
    const fr = foot.clone(); fr.position.set(0.3, 0.1, 0.3); group.add(fr);

    // Eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), blackMat);
    const el = eye.clone(); el.position.set(-0.2, 2.0, 0.7); group.add(el);
    const er = eye.clone(); er.position.set(0.2, 2.0, 0.7); group.add(er);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createDog(color, glasses=false, scale=1) {
    const group = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: color, roughness: 1.0 });

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1.5), furMat);
    body.position.y = 0.8;
    group.add(body);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), furMat);
    head.position.set(0, 1.8, 0.8);
    group.add(head);

    // Ears (Floppy)
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.3), furMat);
    const el = ear.clone(); el.position.set(-0.55, 1.8, 0.8); group.add(el);
    const er = ear.clone(); er.position.set(0.55, 1.8, 0.8); group.add(er);

    // Legs
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), furMat);
    const fl = leg.clone(); fl.position.set(-0.3, 0.4, 0.5); group.add(fl);
    const fr = leg.clone(); fr.position.set(0.3, 0.4, 0.5); group.add(fr);
    const bl = leg.clone(); bl.position.set(-0.3, 0.4, -0.5); group.add(bl);
    const br = leg.clone(); br.position.set(0.3, 0.4, -0.5); group.add(br);
    
    // Tail
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.6), furMat);
    tail.position.set(0, 1.2, -0.8);
    tail.rotation.x = Math.PI / 4;
    group.add(tail);

    if (glasses) {
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        const glassGeo = new THREE.TorusGeometry(0.15, 0.05, 8, 16);
        const gl = new THREE.Mesh(glassGeo, frameMat); gl.position.set(-0.25, 1.9, 1.3); group.add(gl);
        const gr = new THREE.Mesh(glassGeo, frameMat); gr.position.set(0.25, 1.9, 1.3); group.add(gr);
    }

    group.scale.set(scale, scale, scale);
    return group;
}

export function createFuzzyDog(scale=1) {
    const group = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0 });

    // Just a ball of fluff
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16), furMat);
    body.position.y = 0.8;
    group.add(body);
    
    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), furMat);
    head.position.set(0, 1.4, 0.5);
    group.add(head);

    // Tiny legs
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.2), furMat);
    const fl = leg.clone(); fl.position.set(-0.4, 0.2, 0.4); group.add(fl);
    const fr = leg.clone(); fr.position.set(0.4, 0.2, 0.4); group.add(fr);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createReindeer(scale=1) {
    const group = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    
    // Body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.8, 16), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.5;
    group.add(body);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.6), furMat);
    head.position.set(0, 2.5, 1.2);
    group.add(head);

    // Antlers
    const antMat = new THREE.MeshStandardMaterial({ color: 0xdeb887 });
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8), antMat);
    const al = ant.clone(); al.position.set(-0.4, 3.2, 1.1); al.rotation.z = 0.5; group.add(al);
    const ar = ant.clone(); ar.position.set(0.4, 3.2, 1.1); ar.rotation.z = -0.5; group.add(ar);

    // Legs
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5), furMat);
    const fl = leg.clone(); fl.position.set(-0.4, 0.75, 0.7); group.add(fl);
    const fr = leg.clone(); fr.position.set(0.4, 0.75, 0.7); group.add(fr);
    const bl = leg.clone(); bl.position.set(-0.4, 0.75, -0.7); group.add(bl);
    const br = leg.clone(); br.position.set(0.4, 0.75, -0.7); group.add(br);

    // Sack
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.8), new THREE.MeshStandardMaterial({color: 0xff0000}));
    sack.position.set(0.6, 2.0, 0);
    group.add(sack);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createTurtle(scale=1) {
    const group = new THREE.Group();
    
    // Shell
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16, 0, Math.PI*2, 0, Math.PI/2), new THREE.MeshStandardMaterial({ color: 0x228b22 }));
    shell.position.y = 0.5;
    group.add(shell);
    
    // Body/Head/Legs
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x90ee90 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4), skinMat);
    head.position.set(0, 0.5, 1.2);
    group.add(head);

    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.25), skinMat);
    const fl = leg.clone(); fl.position.set(-0.8, 0.2, 0.8); group.add(fl);
    const fr = leg.clone(); fr.position.set(0.8, 0.2, 0.8); group.add(fr);
    const bl = leg.clone(); bl.position.set(-0.8, 0.2, -0.8); group.add(bl);
    const br = leg.clone(); br.position.set(0.8, 0.2, -0.8); group.add(br);

    group.scale.set(scale, scale, scale);
    return group;
}

export function createSign(text) {
    const group = new THREE.Group();
    
    // Post
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2), new THREE.MeshStandardMaterial({color: 0x5c4033}));
    post.position.y = 1;
    group.add(post);
    
    // Board
    const board = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 0.1), new THREE.MeshStandardMaterial({color: 0xdeb887}));
    board.position.y = 1.8;
    group.add(board);
    
    // Since we don't have font loading, we can't easily put text on texture in 1 go without canvas.
    // Let's rely on user imagination or floating html if requested, but requested "Signs".
    // I'll create a CanvasTexture.
    
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#deb887';
    ctx.fillRect(0,0,256,128);
    ctx.fillStyle = '#000000';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 70);
    
    const tex = new THREE.CanvasTexture(canvas);
    const textPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), new THREE.MeshBasicMaterial({map: tex, transparent: true}));
    textPlane.position.set(0, 1.8, 0.06);
    group.add(textPlane);

    return group;
}
