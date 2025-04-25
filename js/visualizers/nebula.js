import * as THREE from 'three';

// Storage for visualizer components
let nebulaClouds = [];

// VISUALIZER 5: Nebula cloud
export function createNebulaVisualizer(group) {
    nebulaClouds = createNebulaCloud(group);
    return nebulaClouds;
}

function createNebulaCloud(group) {
    const nebulaGroup = new THREE.Group();
    const particles = [];
    
    // Create several cloud clusters
    for (let c = 0; c < 5; c++) {
        const clusterSize = 300 + Math.random() * 300;
        const baseX = (Math.random() - 0.5) * 100;
        const baseY = (Math.random() - 0.5) * 100;
        const baseZ = (Math.random() - 0.5) * 100;
        
        // Choose a color theme for this cluster
        const baseHue = Math.random();
        
        // Create a particle system for each cluster
        const cloudGeometry = new THREE.BufferGeometry();
        const cloudVertices = [];
        const cloudColors = [];
        
        const particleCount = 500;
        
        for (let i = 0; i < particleCount; i++) {
            // Random position within cluster
            const offset = Math.random() * clusterSize;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            const x = baseX + offset * Math.sin(phi) * Math.cos(theta);
            const y = baseY + offset * Math.sin(phi) * Math.sin(theta);
            const z = baseZ + offset * Math.cos(phi);
            
            cloudVertices.push(x, y, z);
            
            // Varied colors based on cluster theme
            const hue = (baseHue + Math.random() * 0.1) % 1.0;
            const saturation = 0.6 + Math.random() * 0.4;
            const lightness = 0.5 + Math.random() * 0.5;
            
            const color = new THREE.Color().setHSL(hue, saturation, lightness);
            cloudColors.push(color.r, color.g, color.b);
        }
        
        cloudGeometry.setAttribute('position', new THREE.Float32BufferAttribute(cloudVertices, 3));
        cloudGeometry.setAttribute('color', new THREE.Float32BufferAttribute(cloudColors, 3));
        
        const cloudMaterial = new THREE.PointsMaterial({
            size: 2 + Math.random() * 3,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const cloud = new THREE.Points(cloudGeometry, cloudMaterial);
        cloud.userData.positions = cloudVertices;
        cloud.userData.baseX = baseX;
        cloud.userData.baseY = baseY;
        cloud.userData.baseZ = baseZ;
        cloud.userData.pulseFactor = 0.2 + Math.random() * 0.3;
        cloud.userData.pulseSpeed = 0.01 + Math.random() * 0.02;
        cloud.userData.pulseOffset = Math.random() * Math.PI * 2;
        cloud.userData.rotSpeed = (Math.random() - 0.5) * 0.003;
        
        nebulaGroup.add(cloud);
        particles.push(cloud);
    }
    
    group.add(nebulaGroup);
    return particles;
}

// Update the Nebula visualizer
export function updateNebulaVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel } = audioData;
    
    nebulaClouds.forEach(cloud => {
        if (!cloud || !cloud.userData || !cloud.material) return;
        
        // Gentle rotation
        cloud.rotation.y += cloud.userData.rotSpeed;
        cloud.rotation.x += cloud.userData.rotSpeed * 0.5;
        
        // Pulsating effect
        let pulseFactor;
        if (bassLevel) {
            pulseFactor = 1 + (bassLevel * 0.5 + midLevel * 0.5) * cloud.userData.pulseFactor;
        } else {
            pulseFactor = 1 + Math.sin(Date.now() * cloud.userData.pulseSpeed + cloud.userData.pulseOffset) * cloud.userData.pulseFactor;
        }
        
        cloud.scale.set(pulseFactor, pulseFactor, pulseFactor);
        
        // Update colors with audio
        if (trebleLevel) {
            cloud.material.size = 2 + trebleLevel * 8;
            cloud.material.opacity = 0.3 + bassLevel * 0.7;
        }
    });
}