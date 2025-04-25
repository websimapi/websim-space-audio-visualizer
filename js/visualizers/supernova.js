import * as THREE from 'three';

// Storage for visualizer components
let supernovaParticles = [];

// VISUALIZER 2: Supernova explosion effect
export function createSupernovaVisualizer(group) {
    supernovaParticles = createSupernova(group);
    return supernovaParticles;
}

function createSupernova(group) {
    const particles = [];
    const particleCount = 1500;
    const particleGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    
    for (let i = 0; i < particleCount; i++) {
        // Create particles with various colors
        const hue = Math.random();
        const saturation = 0.7 + Math.random() * 0.3;
        const luminance = 0.6 + Math.random() * 0.4;
        const color = new THREE.Color().setHSL(hue, saturation, luminance);
        
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });
        
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        
        // Set initial positions close to center
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const radius = Math.random() * 5;
        
        particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
        particle.position.y = radius * Math.sin(phi) * Math.sin(theta);
        particle.position.z = radius * Math.cos(phi);
        
        // Store direction for expansion
        particle.userData.dirX = particle.position.x;
        particle.userData.dirY = particle.position.y;
        particle.userData.dirZ = particle.position.z;
        particle.userData.speed = 0.2 + Math.random() * 0.8;
        particle.userData.delay = Math.random() * 100;
        particle.userData.hue = hue;
        
        group.add(particle);
        particles.push(particle);
    }
    
    return particles;
}

// Update the Supernova visualizer
export function updateSupernovaVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel } = audioData;
    
    group.rotation.y += 0.002;
    group.rotation.x = Math.sin(Date.now() / 5000) * 0.2;
    
    supernovaParticles.forEach(particle => {
        if (!particle || !particle.userData) return;
        
        // Contract/expand based on bass
        let expansionFactor = 1;
        if (bassLevel) {
            expansionFactor = 0.1 + bassLevel * 80;
        } else {
            expansionFactor = 10 + Math.sin(Date.now() / 1000) * 10;
        }
        
        // Calculate position
        const targetX = particle.userData.dirX * expansionFactor;
        const targetY = particle.userData.dirY * expansionFactor;
        const targetZ = particle.userData.dirZ * expansionFactor;
        
        // Smooth movement
        particle.position.x += (targetX - particle.position.x) * 0.05;
        particle.position.y += (targetY - particle.position.y) * 0.05;
        particle.position.z += (targetZ - particle.position.z) * 0.05;
        
        // Update color with audio
        if (particle.material) {
            const intensity = bassLevel * 0.5 + trebleLevel * 0.5;
            particle.material.opacity = 0.2 + (intensity || 0.5) * 0.8;
            
            const hue = (particle.userData.hue + Date.now() / 10000) % 1.0;
            const saturation = 0.5 + (midLevel || 0.5) * 0.5;
            const lightness = 0.5 + (intensity || 0.5) * 0.5;
            
            if (particle.material.color) {
                particle.material.color.setHSL(hue, saturation, lightness);
            }
        }
    });
}