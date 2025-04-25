import * as THREE from 'three';

// Storage for visualizer components
let supernovaParticles = [];
let supernovaCoreLight;
let supernovaShockwave;

// VISUALIZER 2: Enhanced Supernova explosion effect
export function createSupernovaVisualizer(group) {
    // Create supernova core light
    supernovaCoreLight = createSupernovaCore(group);
    
    // Create particle system
    supernovaParticles = createSupernova(group);
    
    // Create shockwave effect
    supernovaShockwave = createSupernovaShockwave(group);
    
    return { particles: supernovaParticles, core: supernovaCoreLight, shockwave: supernovaShockwave };
}

// Create central light core of the supernova
function createSupernovaCore(group) {
    // Create a point light at the center
    const light = new THREE.PointLight(0xffffff, 2, 100);
    light.position.set(0, 0, 0);
    
    // Add a glowing sphere to represent the core
    const coreGeometry = new THREE.SphereGeometry(1.5, 32, 32);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });
    
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    light.add(core);
    
    // Add a larger, more subtle glow
    const glowGeometry = new THREE.SphereGeometry(3, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
    });
    
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    light.add(glow);
    
    group.add(light);
    return light;
}

// Create expanding shockwave effect
function createSupernovaShockwave(group) {
    const shockwaves = [];
    
    // Create multiple shockwave rings that expand outward
    for (let i = 0; i < 3; i++) {
        const geometry = new THREE.RingGeometry(0.1, 0.5, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xaaddff,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        
        const ring = new THREE.Mesh(geometry, material);
        ring.rotation.x = Math.PI / 2;
        
        ring.userData = {
            active: false,
            size: 0,
            maxSize: 30 + Math.random() * 30,
            speed: 0.5 + Math.random() * 0.5,
            delay: i * 1000 // stagger the shockwaves
        };
        
        group.add(ring);
        shockwaves.push(ring);
    }
    
    return shockwaves;
}

function createSupernova(group) {
    const particles = [];
    const particleCount = 2000;
    
    // Create varied particle types
    for (let i = 0; i < particleCount; i++) {
        // Determine particle type based on position - inner particles are larger and brighter
        const innerRegion = Math.random() < 0.3;
        
        // Generate various particle sizes and geometries
        let particleGeometry;
        if (innerRegion) {
            // Sphere for inner particles
            particleGeometry = new THREE.SphereGeometry(0.2 + Math.random() * 0.2, 8, 8);
        } else {
            // Tetrahedron or Octahedron for outer particles
            if (Math.random() < 0.5) {
                particleGeometry = new THREE.TetrahedronGeometry(0.15 + Math.random() * 0.15, 0);
            } else {
                particleGeometry = new THREE.OctahedronGeometry(0.15 + Math.random() * 0.15, 0);
            }
        }
        
        // Create particles with various colors
        const hue = Math.random();
        const saturation = 0.7 + Math.random() * 0.3;
        const luminance = 0.6 + Math.random() * 0.4;
        const color = new THREE.Color().setHSL(hue, saturation, luminance);
        
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        
        // Set initial positions
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const radius = innerRegion ? Math.random() * 3 : 3 + Math.random() * 3;
        
        particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
        particle.position.y = radius * Math.sin(phi) * Math.sin(theta);
        particle.position.z = radius * Math.cos(phi);
        
        // Store direction and properties for expansion
        particle.userData.dirX = particle.position.x;
        particle.userData.dirY = particle.position.y;
        particle.userData.dirZ = particle.position.z;
        particle.userData.speed = 0.1 + Math.random() * 0.4;
        particle.userData.rotationSpeed = Math.random() * 0.05;
        particle.userData.delay = Math.random() * 100;
        particle.userData.hue = hue;
        particle.userData.decay = 0.999; // Particle energy decay
        particle.userData.energy = 1.0;  // Full energy at start
        particle.userData.innerRegion = innerRegion;
        
        // Random rotation
        particle.rotation.x = Math.random() * Math.PI * 2;
        particle.rotation.y = Math.random() * Math.PI * 2;
        particle.rotation.z = Math.random() * Math.PI * 2;
        
        group.add(particle);
        particles.push(particle);
    }
    
    return particles;
}

// Update the Supernova visualizer
export function updateSupernovaVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel, rawBass, beatDetected } = audioData;
    
    // Rotate the whole group slowly
    group.rotation.y += 0.002;
    group.rotation.x = Math.sin(Date.now() / 5000) * 0.2;
    
    // Update core light
    if (supernovaCoreLight) {
        // Pulse the intensity based on bass
        const targetIntensity = 1.5 + bassLevel * 8;
        supernovaCoreLight.intensity += (targetIntensity - supernovaCoreLight.intensity) * 0.1;
        
        // Change color with frequency
        const hue = (Date.now() * 0.0001 + bassLevel * 0.3) % 1.0;
        const saturation = 0.5 + midLevel * 0.5;
        const lightness = 0.5 + bassLevel * 0.5;
        
        supernovaCoreLight.color.setHSL(hue, saturation, lightness);
        
        // Update core size
        if (supernovaCoreLight.children.length > 0) {
            const core = supernovaCoreLight.children[0];
            const targetScale = 1 + bassLevel * 2;
            core.scale.set(targetScale, targetScale, targetScale);
            
            if (core.material) {
                core.material.color.setHSL(hue, saturation, lightness);
            }
            
            // Update glow
            if (supernovaCoreLight.children.length > 1) {
                const glow = supernovaCoreLight.children[1];
                const glowScale = 1 + bassLevel * 4;
                glow.scale.set(glowScale, glowScale, glowScale);
                
                if (glow.material) {
                    glow.material.color.setHSL((hue + 0.1) % 1.0, saturation * 0.8, lightness);
                    glow.material.opacity = 0.3 + bassLevel * 0.7;
                }
            }
        }
    }
    
    // Update shockwave on beat detection
    if (supernovaShockwave && beatDetected && rawBass > 0.6) {
        // Activate a shockwave
        for (const shockwave of supernovaShockwave) {
            if (!shockwave.userData.active) {
                shockwave.userData.active = true;
                shockwave.userData.size = 0;
                
                // Vary color on each beat
                const hue = Math.random();
                shockwave.material.color.setHSL(hue, 0.7, 0.5);
                
                break; // Only activate one per beat
            }
        }
    }
    
    // Update all shockwaves
    supernovaShockwave.forEach(shockwave => {
        if (shockwave.userData.active) {
            // Expand the shockwave
            shockwave.userData.size += shockwave.userData.speed * (1 + bassLevel * 2);
            
            // Update scale and opacity
            const scale = shockwave.userData.size;
            shockwave.scale.set(scale, scale, scale);
            
            // Fade in then out
            const progress = shockwave.userData.size / shockwave.userData.maxSize;
            shockwave.material.opacity = Math.sin(progress * Math.PI) * 0.5; 
            
            // Reset when it gets too large
            if (shockwave.userData.size > shockwave.userData.maxSize) {
                shockwave.userData.active = false;
                shockwave.material.opacity = 0;
            }
        }
    });
    
    // Update particles
    supernovaParticles.forEach(particle => {
        if (!particle || !particle.userData) return;
        
        // Contract/expand based on bass
        let expansionFactor = 1;
        if (bassLevel) {
            expansionFactor = 0.1 + bassLevel * 100 * particle.userData.energy;
        } else {
            expansionFactor = 10 + Math.sin(Date.now() / 1000) * 10;
        }
        
        // Calculate position with more dynamic motion
        const speedFactor = particle.userData.innerRegion ? 0.03 : 0.05;
        const targetX = particle.userData.dirX * expansionFactor;
        const targetY = particle.userData.dirY * expansionFactor;
        const targetZ = particle.userData.dirZ * expansionFactor;
        
        // Smooth movement with audio-reactive speed
        const moveSpeed = speedFactor * (1 + bassLevel);
        particle.position.x += (targetX - particle.position.x) * moveSpeed;
        particle.position.y += (targetY - particle.position.y) * moveSpeed;
        particle.position.z += (targetZ - particle.position.z) * moveSpeed;
        
        // Rotation of particles
        particle.rotation.x += particle.userData.rotationSpeed;
        particle.rotation.y += particle.userData.rotationSpeed;
        
        // Update color with audio and time
        if (particle.material) {
            // Energy decay over time
            particle.userData.energy *= particle.userData.decay;
            
            // Brightness based on energy and audio
            const intensity = (bassLevel * 0.5 + trebleLevel * 0.5) * particle.userData.energy;
            particle.material.opacity = 0.2 + (intensity || 0.5) * 0.8;
            
            // Dynamic color
            const time = Date.now() / 10000;
            const hue = (particle.userData.hue + time) % 1.0;
            const saturation = 0.5 + (midLevel || 0.5) * 0.5;
            const lightness = 0.5 + (intensity || 0.5) * 0.5;
            
            if (particle.material.color) {
                particle.material.color.setHSL(hue, saturation, lightness);
            }
            
            // Add subtle trails to particles with emissive glow
            if (beatDetected && Math.random() < 0.1) {
                // Create trail effect on beat
                const trailGeometry = new THREE.SphereGeometry(0.1, 8, 8);
                const trailMaterial = new THREE.MeshBasicMaterial({
                    color: particle.material.color.clone(),
                    transparent: true,
                    opacity: 0.5,
                    blending: THREE.AdditiveBlending
                });
                
                const trail = new THREE.Mesh(trailGeometry, trailMaterial);
                trail.position.copy(particle.position);
                trail.userData = { decay: 0.95, life: 1.0 };
                
                // Add to the group
                group.add(trail);
                
                // Add to particles array for updates
                supernovaParticles.push(trail);
            }
            
            // Remove dead particles
            if (particle.userData.energy < 0.01) {
                group.remove(particle);
                supernovaParticles = supernovaParticles.filter(p => p !== particle);
            }
        }
    });
}