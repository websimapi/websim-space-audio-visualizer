import * as THREE from 'three';

// Storage for visualizer components
let wormholeRings = [];

// VISUALIZER 3: Wormhole tunnel
export function createWormholeVisualizer(group) {
    wormholeRings = createWormhole(group);
    return wormholeRings;
}

function createWormhole(group) {
    const wormholeGroup = new THREE.Group();
    const rings = [];
    const ringCount = 50;
    
    for (let i = 0; i < ringCount; i++) {
        const progress = i / ringCount;
        const radius = 50 - progress * 30;
        const ringGeometry = new THREE.TorusGeometry(radius, 0.5, 16, 100);
        
        // Color gradient from blue to purple
        const hue = 0.6 + progress * 0.1; 
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5);
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.z = -100 + i * 4;
        ring.userData.baseZ = ring.position.z;
        ring.userData.speed = 2 + Math.random();
        ring.userData.rotSpeed = 0.01 + Math.random() * 0.02;
        
        wormholeGroup.add(ring);
        rings.push(ring);
    }
    
    group.add(wormholeGroup);
    return rings;
}

// Update the Wormhole visualizer
export function updateWormholeVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel, beatDetected } = audioData;
    
    group.rotation.z += 0.002;
    
    wormholeRings.forEach(ring => {
        if (!ring || !ring.userData) return;
        
        // Move rings forward
        ring.position.z += ring.userData.speed;
        
        // Reset position when it gets too close
        if (ring.position.z > 100) {
            ring.position.z = -100;
        }
        
        // Rotate the ring
        ring.rotation.z += ring.userData.rotSpeed;
        
        // Modulate with audio
        if (ring.material) {
            const scaleFactor = 1 + midLevel * 0.5;
            ring.scale.set(scaleFactor, scaleFactor, 1);
            
            // Color change based on frequencies
            const hue = 0.6 + trebleLevel * 0.2;
            const saturation = 0.7 + bassLevel * 0.3;
            const lightness = 0.4 + midLevel * 0.6;
            
            if (ring.material.color) {
                ring.material.color.setHSL(hue, saturation, lightness);
            }
            ring.material.opacity = 0.5 + midLevel * 0.5;
            
            // Speed changes with beat
            ring.userData.speed = 2 + bassLevel * 8;
        }
    });
}