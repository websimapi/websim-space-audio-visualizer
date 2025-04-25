import * as THREE from 'three';

// Create groups for different visualizers
export function setupVisualizerGroups() {
    const visualizerGroups = {
        main: new THREE.Group(),              // Original planet + bars
        supernova: new THREE.Group(),         // Exploding particles
        wormhole: new THREE.Group(),          // Tunnel effect
        galaxy: new THREE.Group(),            // Spiral galaxy
        nebula: new THREE.Group(),            // Cloud-like nebula
        meteorShower: new THREE.Group()       // Falling meteors
    };

    // Add all groups to the scene
    Object.values(visualizerGroups).forEach(group => {
        scene.add(group);
        group.visible = false;  // Hide all initially
    });

    visualizerGroups.main.visible = true; // Main visualizer is visible by default
    
    return visualizerGroups;
}

// Add stars background
export function addStars() {
    const scene = globalThis.scene;
    
    // Regular stars with depth variation
    const starsGeometry = new THREE.BufferGeometry();
    const starsVertices = [];
    const starsColors = [];
    
    for (let i = 0; i < 15000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
        
        // Varied star colors
        const temp = Math.random();
        let r, g, b;
        
        if (temp < 0.2) {
            // Reddish stars (cooler)
            r = 0.9 + Math.random() * 0.1;
            g = 0.6 + Math.random() * 0.2;
            b = 0.5 + Math.random() * 0.2;
        } else if (temp < 0.5) {
            // Yellowish stars
            r = 0.9 + Math.random() * 0.1;
            g = 0.9 + Math.random() * 0.1;
            b = 0.6 + Math.random() * 0.3;
        } else if (temp < 0.8) {
            // White stars
            r = 0.9 + Math.random() * 0.1;
            g = 0.9 + Math.random() * 0.1;
            b = 0.9 + Math.random() * 0.1;
        } else {
            // Bluish stars (hotter)
            r = 0.6 + Math.random() * 0.2;
            g = 0.7 + Math.random() * 0.2;
            b = 0.9 + Math.random() * 0.1;
        }
        
        starsColors.push(r, g, b);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    starsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starsColors, 3));
    
    // Custom shader material for stars with size variation
    const starsMaterial = new THREE.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    
    // Enhanced nebula background with better colors
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaColors = [];
    const nebulaVertices = [];
    
    // Create colorful nebula particles with more varied colors
    for (let i = 0; i < 3000; i++) {
        const x = (Math.random() - 0.5) * 800;
        const y = (Math.random() - 0.5) * 800;
        const z = (Math.random() - 0.5) * 800;
        nebulaVertices.push(x, y, z);
        
        // More varied cosmic colors
        const colorChoice = Math.random();
        let r, g, b;
        
        if (colorChoice < 0.25) {
            // Blue/purple hues
            r = 0.1 + Math.random() * 0.3;
            g = 0.1 + Math.random() * 0.3;
            b = 0.5 + Math.random() * 0.5;
        } else if (colorChoice < 0.5) {
            // Red/orange hues
            r = 0.5 + Math.random() * 0.5;
            g = 0.1 + Math.random() * 0.3;
            b = 0.1 + Math.random() * 0.2;
        } else if (colorChoice < 0.75) {
            // Green/teal hues
            r = 0.1 + Math.random() * 0.2;
            g = 0.4 + Math.random() * 0.6;
            b = 0.3 + Math.random() * 0.4;
        } else {
            // Magenta/pink hues
            r = 0.5 + Math.random() * 0.5;
            g = 0.1 + Math.random() * 0.2;
            b = 0.5 + Math.random() * 0.5;
        }
        
        nebulaColors.push(r, g, b);
    }
    
    nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
    nebulaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nebulaColors, 3));
    
    const nebulaMaterial = new THREE.PointsMaterial({
        size: 6,
        transparent: true,
        opacity: 0.5,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });
    
    const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    scene.add(nebula);
}

// Add lighting to the scene
export function addLighting() {
    const scene = globalThis.scene;
    
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0x222244, 0.7);
    scene.add(ambientLight);
    
    // Main directional light (like a sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(100, 100, 100);
    scene.add(directionalLight);
    
    // Point light in the center
    const pointLight = new THREE.PointLight(0x3366ff, 2, 120);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    // Add more colorful lights for atmosphere
    const redLight = new THREE.PointLight(0xff3333, 1, 120);
    redLight.position.set(-50, -20, -30);
    scene.add(redLight);
    
    const blueLight = new THREE.PointLight(0x3333ff, 1, 120);
    blueLight.position.set(50, 20, 30);
    scene.add(blueLight);
    
    const greenLight = new THREE.PointLight(0x33ff66, 0.7, 100);
    greenLight.position.set(10, 50, -40);
    scene.add(greenLight);
    
    const purpleLight = new THREE.PointLight(0xaa33ff, 0.7, 100);
    purpleLight.position.set(-20, -50, 40);
    scene.add(purpleLight);
}