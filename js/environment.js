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
    
    // Regular stars
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true
    });

    const starsVertices = [];
    for (let i = 0; i < 15000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    
    // Enhanced nebula background
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaColors = [];
    const nebulaVertices = [];
    
    // Create colorful nebula particles with more varied colors
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 800;
        const y = (Math.random() - 0.5) * 800;
        const z = (Math.random() - 0.5) * 800;
        nebulaVertices.push(x, y, z);
        
        // More varied cosmic colors
        const colorChoice = Math.random();
        let r, g, b;
        
        if (colorChoice < 0.33) {
            // Blue/purple hues
            r = Math.random() * 0.3;
            g = Math.random() * 0.3;
            b = 0.5 + Math.random() * 0.5;
        } else if (colorChoice < 0.66) {
            // Red/orange hues
            r = 0.5 + Math.random() * 0.5;
            g = Math.random() * 0.3;
            b = Math.random() * 0.2;
        } else {
            // Green/teal hues
            r = Math.random() * 0.2;
            g = 0.4 + Math.random() * 0.6;
            b = 0.3 + Math.random() * 0.3;
        }
        
        nebulaColors.push(r, g, b);
    }
    
    nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
    nebulaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nebulaColors, 3));
    
    const nebulaMaterial = new THREE.PointsMaterial({
        size: 4,
        transparent: true,
        opacity: 0.6,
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
    const ambientLight = new THREE.AmbientLight(0x222244, 0.5);
    scene.add(ambientLight);
    
    // Main directional light (like a sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(100, 100, 100);
    scene.add(directionalLight);
    
    // Point light in the center
    const pointLight = new THREE.PointLight(0x3366ff, 1.5, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    // Add some colored lights for atmosphere
    const redLight = new THREE.PointLight(0xff3333, 0.8, 100);
    redLight.position.set(-50, -20, -30);
    scene.add(redLight);
    
    const blueLight = new THREE.PointLight(0x3333ff, 0.8, 100);
    blueLight.position.set(50, 20, 30);
    scene.add(blueLight);
}