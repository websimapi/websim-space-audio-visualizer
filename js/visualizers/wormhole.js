import * as THREE from 'three';

// Storage for visualizer components
let wormholeRings = [];
let wormholeParticles = [];
let wormholeCore;

// VISUALIZER 3: Enhanced Wormhole tunnel
export function createWormholeVisualizer(group) {
    // Create the main tunnel rings
    wormholeRings = createWormhole(group);
    
    // Create particles flowing through the tunnel
    wormholeParticles = createWormholeParticles(group);
    
    // Create central core beam
    wormholeCore = createWormholeCore(group);
    
    return { rings: wormholeRings, particles: wormholeParticles, core: wormholeCore };
}

// Create central energy beam
function createWormholeCore(group) {
    const coreGroup = new THREE.Group();
    
    // Central beam
    const beamGeometry = new THREE.CylinderGeometry(1, 1, 200, 16, 1);
    const beamMaterial = new THREE.MeshBasicMaterial({
        color: 0xaaddff,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
    });
    
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.rotation.x = Math.PI / 2;
    coreGroup.add(beam);
    
    // Pulsing light source
    const lightGeometry = new THREE.SphereGeometry(2, 16, 16);
    const lightMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });
    
    const light = new THREE.Mesh(lightGeometry, lightMaterial);
    coreGroup.add(light);
    
    // Add an actual light
    const pointLight = new THREE.PointLight(0xaaddff, 2, 100);
    coreGroup.add(pointLight);
    
    group.add(coreGroup);
    return coreGroup;
}

// Create particles flowing through the wormhole
function createWormholeParticles(group) {
    const particles = [];
    const particleCount = 300;
    
    // Create a geometry for the particles
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        // Position in a cylinder shape
        const theta = Math.random() * Math.PI * 2;
        const radius = 20 + Math.random() * 30;
        const z = -100 + Math.random() * 200; // Spread along tunnel
        
        positions[i3] = Math.cos(theta) * radius;
        positions[i3 + 1] = Math.sin(theta) * radius;
        positions[i3 + 2] = z;
        
        // Color gradient based on z position
        const progress = (z + 100) / 200;
        const hue = 0.6 + progress * 0.2; // Blue to purple gradient
        const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
        
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
        
        // Varied sizes
        sizes[i] = 1 + Math.random() * 2;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // Create material with shaders for better looking particles
    const particleMaterial = new THREE.PointsMaterial({
        size: 1.5,
        transparent: true,
        opacity: 0.8,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    particleSystem.userData = {
        positions: positions.slice(),
        speeds: Array(particleCount).fill().map(() => 1 + Math.random() * 2)
    };
    
    group.add(particleSystem);
    particles.push(particleSystem);
    
    return particles;
}

function createWormhole(group) {
    const wormholeGroup = new THREE.Group();
    const rings = [];
    const ringCount = 60; // More rings for smoother tunnel
    
    for (let i = 0; i < ringCount; i++) {
        const progress = i / ringCount;
        const z = -100 + progress * 200; // Spread from -100 to 100
        
        // Modulate radius for tunnel shape - wider in middle
        const tunnelShape = Math.sin(progress * Math.PI);
        const radius = 40 + tunnelShape * 15;
        
        // Create ring with more subdivisions
        const ringGeometry = new THREE.TorusGeometry(radius, 0.6, 16, 128);
        
        // Enhanced color gradient from blue to purple to pink
        const hue = 0.6 + progress * 0.2; 
        const saturation = 0.8;
        const lightness = 0.4 + tunnelShape * 0.2;
        const color = new THREE.Color().setHSL(hue, saturation, lightness);
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.z = z;
        ring.userData.baseZ = z;
        ring.userData.baseRadius = radius;
        ring.userData.speed = 1 + Math.random() * 0.5;
        ring.userData.rotSpeed = 0.01 + Math.random() * 0.01;
        ring.userData.phase = Math.random() * Math.PI * 2;
        
        wormholeGroup.add(ring);
        rings.push(ring);
    }
    
    group.add(wormholeGroup);
    return rings;
}

// Update the Wormhole visualizer
export function updateWormholeVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel, beatDetected } = audioData;
    
    // Rotate the entire wormhole
    group.rotation.z += 0.002 + midLevel * 0.01;
    
    // Update wormhole core
    if (wormholeCore) {
        // Pulse beam with bass
        const beamScale = 1 + bassLevel * 2;
        wormholeCore.children[0].scale.set(beamScale, 1, beamScale);
        
        // Pulse center light with treble
        const lightScale = 1 + trebleLevel * 3;
        wormholeCore.children[1].scale.set(lightScale, lightScale, lightScale);
        
        // Change colors based on audio
        const hue = (Date.now() * 0.0001 + bassLevel * 0.3) % 1.0;
        const saturation = 0.7 + midLevel * 0.3;
        const lightness = 0.6 + trebleLevel * 0.4;
        
        wormholeCore.children[0].material.color.setHSL(hue, saturation, lightness);
        wormholeCore.children[1].material.color.setHSL(hue, saturation, lightness);
        
        // Update point light
        if (wormholeCore.children[2] && wormholeCore.children[2].isPointLight) {
            wormholeCore.children[2].color.setHSL(hue, saturation, lightness);
            wormholeCore.children[2].intensity = 1 + bassLevel * 5;
        }
    }
    
    // Update rings
    wormholeRings.forEach((ring, index) => {
        if (!ring || !ring.userData) return;
        
        // Move rings forward with audio-reactive speed
        const speed = ring.userData.speed * (1 + bassLevel * 8);
        ring.position.z += speed;
        
        // Reset position when it gets too close
        if (ring.position.z > 100) {
            ring.position.z = -100;
            
            // Randomize properties for variety
            ring.userData.rotSpeed = 0.01 + Math.random() * 0.01;
            ring.userData.phase = Math.random() * Math.PI * 2;
        }
        
        // Rotate the ring
        ring.rotation.z += ring.userData.rotSpeed * (1 + midLevel);
        
        // Distort ring based on audio
        const time = Date.now() * 0.001;
        const pulseFactor = 1 + Math.sin(time + ring.userData.phase) * 0.1;
        const audioPulse = 1 + (beatDetected ? bassLevel * 0.3 : 0);
        const finalScale = pulseFactor * audioPulse;
        
        ring.scale.set(finalScale, finalScale, 1);
        
        // Color change based on frequencies
        if (ring.material) {
            // Calculate position in tunnel (0-1)
            const normalizedPos = (ring.position.z + 100) / 200;
            
            // Create color gradients that move with audio
            const hue = (0.6 + normalizedPos * 0.2 + time * 0.05) % 1.0;
            const saturation = 0.7 + bassLevel * 0.3;
            const lightness = 0.4 + trebleLevel * 0.4;
            
            ring.material.color.setHSL(hue, saturation, lightness);
            
            // Opacity varies with mid frequencies
            ring.material.opacity = 0.5 + midLevel * 0.5;
        }
    });
    
    // Update particles flowing through the wormhole
    wormholeParticles.forEach(particleSystem => {
        if (!particleSystem || !particleSystem.userData) return;
        
        const positions = particleSystem.geometry.attributes.position.array;
        const originalPositions = particleSystem.userData.positions;
        const speeds = particleSystem.userData.speeds;
        
        for (let i = 0; i < positions.length; i += 3) {
            const particleIndex = i / 3;
            
            // Move particles forward faster with bass
            const speed = speeds[particleIndex] * (1 + bassLevel * 5);
            positions[i + 2] += speed;
            
            // Reset position when it gets to the end of tunnel
            if (positions[i + 2] > 100) {
                positions[i + 2] = -100;
                
                // Reset to a new random position in the cylinder
                const theta = Math.random() * Math.PI * 2;
                const radius = 20 + Math.random() * 30;
                
                positions[i] = Math.cos(theta) * radius;
                positions[i + 1] = Math.sin(theta) * radius;
                
                // Update color based on new position
                const colorAttribute = particleSystem.geometry.attributes.color;
                if (colorAttribute && colorAttribute.array) {
                    const progress = 0; // Start of tunnel
                    const hue = 0.6 + progress * 0.2 + Math.random() * 0.1;
                    const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
                    
                    colorAttribute.array[i] = color.r;
                    colorAttribute.array[i + 1] = color.g;
                    colorAttribute.array[i + 2] = color.b;
                    colorAttribute.needsUpdate = true;
                }
            }
            
            // Update color based on current position
            const colorAttribute = particleSystem.geometry.attributes.color;
            if (colorAttribute && colorAttribute.array) {
                const progress = (positions[i + 2] + 100) / 200;
                const time = Date.now() * 0.0002;
                
                // Shifting colors with time and audio
                const hue = (0.6 + progress * 0.2 + time + midLevel * 0.2) % 1.0;
                const saturation = 0.7 + bassLevel * 0.3;
                const lightness = 0.5 + trebleLevel * 0.3;
                
                const color = new THREE.Color().setHSL(hue, saturation, lightness);
                
                colorAttribute.array[i] = color.r;
                colorAttribute.array[i + 1] = color.g;
                colorAttribute.array[i + 2] = color.b;
                colorAttribute.needsUpdate = true;
            }
            
            // Make particles spiral around the tunnel center
            const time = Date.now() * 0.001;
            const spiralFactor = 0.02 + bassLevel * 0.05;
            const z = positions[i + 2];
            const normalizedZ = (z + 100) / 200; // 0-1 range
            
            // Calculate current radius
            const currentX = positions[i];
            const currentY = positions[i + 1];
            const currentRadius = Math.sqrt(currentX * currentX + currentY * currentY);
            
            // Calculate new angle with spiral motion
            const currentAngle = Math.atan2(currentY, currentX);
            const newAngle = currentAngle + spiralFactor;
            
            // Update position
            positions[i] = Math.cos(newAngle) * currentRadius;
            positions[i + 1] = Math.sin(newAngle) * currentRadius;
        }
        
        // Update the geometry
        particleSystem.geometry.attributes.position.needsUpdate = true;
        
        // Update particle size with treble
        if (particleSystem.material) {
            particleSystem.material.size = 1.5 + trebleLevel * 3;
            particleSystem.material.opacity = 0.6 + midLevel * 0.4;
        }
    });
}