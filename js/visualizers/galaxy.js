import * as THREE from 'three';

// Storage for visualizer components
let galaxySystem;

// VISUALIZER 4: Spiral galaxy
export function createGalaxyVisualizer(group) {
    galaxySystem = createGalaxy(group);
    return galaxySystem;
}

function createGalaxy(group) {
    const galaxyGroup = new THREE.Group();
    const particles = [];
    const particleCount = 10000;
    
    // Create galaxy geometry
    const galaxyGeometry = new THREE.BufferGeometry();
    const galaxyVertices = [];
    const galaxyColors = [];
    
    for (let i = 0; i < particleCount; i++) {
        // Spiral distribution
        const armCount = 3;
        const armIndex = Math.floor(Math.random() * armCount);
        const armAngle = (2 * Math.PI / armCount) * armIndex;
        
        const progress = Math.random();
        const distance = 5 + progress * 80;
        const spread = 5 * Math.pow(progress, 0.5);
        const spiralFactor = 4;
        
        const angle = armAngle + progress * spiralFactor;
        
        const x = Math.cos(angle) * distance + (Math.random() - 0.5) * spread;
        const y = (Math.random() - 0.5) * spread * 0.3;
        const z = Math.sin(angle) * distance + (Math.random() - 0.5) * spread;
        
        galaxyVertices.push(x, y, z);
        
        // Color based on distance from center
        let r, g, b;
        if (progress < 0.3) {
            // Yellowish in the center
            r = 0.9 + Math.random() * 0.1;
            g = 0.8 + Math.random() * 0.2;
            b = 0.3 + Math.random() * 0.2;
        } else if (progress < 0.6) {
            // Bluish in the middle
            r = 0.2 + Math.random() * 0.4;
            g = 0.4 + Math.random() * 0.4;
            b = 0.8 + Math.random() * 0.2;
        } else {
            // Reddish on the outer arms
            r = 0.8 + Math.random() * 0.2;
            g = 0.2 + Math.random() * 0.2;
            b = 0.3 + Math.random() * 0.3;
        }
        
        galaxyColors.push(r, g, b);
    }
    
    galaxyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(galaxyVertices, 3));
    galaxyGeometry.setAttribute('color', new THREE.Float32BufferAttribute(galaxyColors, 3));
    
    const galaxyMaterial = new THREE.PointsMaterial({
        size: 0.8,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const galaxy = new THREE.Points(galaxyGeometry, galaxyMaterial);
    galaxyGroup.add(galaxy);
    
    // Store the original positions for animation
    galaxy.userData.origPositions = new Float32Array(galaxyVertices);
    
    group.add(galaxyGroup);
    return galaxyGroup;
}

// Update the Galaxy visualizer
export function updateGalaxyVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel, beatDetected } = audioData;
    
    // Make rotation respond to audio
    const baseRotationSpeed = 0.001;
    let rotationSpeed = baseRotationSpeed;
    
    if (bassLevel) {
        // Increase rotation on bass hits
        rotationSpeed = baseRotationSpeed + bassLevel * 0.01;
        
        // Add a sudden rotation boost on beat detection
        if (beatDetected) {
            group.rotation.y += 0.02 * bassLevel;
        }
    }
    
    group.rotation.y += rotationSpeed;
    
    // Tilt based on mid frequencies
    if (midLevel) {
        group.rotation.x = midLevel * 0.5;
    } else {
        group.rotation.x = Math.sin(Date.now() / 10000) * 0.2;
    }
    
    // Get the galaxy points
    if (galaxySystem.children && galaxySystem.children.length > 0) {
        const galaxy = galaxySystem.children[0];
        if (galaxy && galaxy.geometry && galaxy.geometry.attributes && 
            galaxy.geometry.attributes.position && galaxy.userData && galaxy.userData.origPositions) {
            
            const positions = galaxy.geometry.attributes.position.array;
            const origPositions = galaxy.userData.origPositions;
            
            // Color attribute for dynamic color change
            let colors = galaxy.geometry.attributes.color;
            if (colors && colors.array) {
                // Create wave effect
                let wavePhase = Date.now() * 0.001;
                if (beatDetected) {
                    // Reset wave phase on beat for ripple effect
                    wavePhase = 0;
                }
                
                // Animate points with audio
                for (let i = 0; i < positions.length && i < origPositions.length; i += 3) {
                    const index = Math.floor(i/3) % (bassLevel ? 128 : 1);
                    let distortFactor;
                    
                    // Calculate distance from center for wave effect
                    const x = origPositions[i];
                    const y = origPositions[i+1];
                    const z = origPositions[i+2];
                    const distFromCenter = Math.sqrt(x*x + y*y + z*z);
                    
                    // Apply audio distortion if available with more sensitivity
                    if (bassLevel) {
                        // Emphasize the effect by applying a power function
                        distortFactor = Math.pow(bassLevel, 1.5) * 1.5;
                        
                        // Add wave effect based on distance from center and bass
                        const waveFactor = Math.sin(distFromCenter * 0.1 - wavePhase) * bassLevel * 0.3;
                        distortFactor += waveFactor;
                        
                        // Update colors based on frequency bands and distance
                        const normDist = Math.min(1, distFromCenter / 100);
                        
                        // Map different frequency bands to RGB components
                        const r = 0.5 + bassLevel * 0.5 + (normDist * 0.5);
                        const g = 0.5 + midLevel * 0.5 - (normDist * 0.3);
                        const b = 0.5 + trebleLevel * 0.5 + (Math.sin(distFromCenter * 0.2) * 0.3);
                        
                        colors.array[i] = Math.max(0, Math.min(1, r));
                        colors.array[i+1] = Math.max(0, Math.min(1, g));
                        colors.array[i+2] = Math.max(0, Math.min(1, b));
                    } else {
                        // Gentle pulse if no audio
                        distortFactor = 0.1 + Math.sin(Date.now() / 1000 + distFromCenter * 0.1) * 0.1;
                    }
                    
                    // Calculate new position with more pronounced effect
                    positions[i] = origPositions[i] * (1 + distortFactor * 0.5);
                    positions[i+1] = origPositions[i+1] * (1 + distortFactor * 0.3);
                    positions[i+2] = origPositions[i+2] * (1 + distortFactor * 0.5);
                }
                
                // Update the geometry
                galaxy.geometry.attributes.position.needsUpdate = true;
                colors.needsUpdate = true;
                
                // Update particle size based on average audio level
                if (galaxy.material) {
                    const avgLevel = ((bassLevel || 0) + (midLevel || 0) + (trebleLevel || 0)) / 3;
                    galaxy.material.size = 0.8 + avgLevel * 1.5;
                    
                    // Make particles brighter on loud parts
                    galaxy.material.opacity = 0.6 + (avgLevel || 0.2) * 0.4;
                }
            }
        }
    }
}