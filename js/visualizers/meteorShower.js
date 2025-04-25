import * as THREE from 'three';

// Storage for visualizer components
let meteors = [];

// VISUALIZER 6: Meteor shower
export function createMeteorShowerVisualizer(group) {
    meteors = createMeteorShower(group);
    return meteors;
}

function createMeteorShower(group) {
    const meteorGroup = new THREE.Group();
    const meteors = [];
    
    for (let i = 0; i < 200; i++) {
        // Create meteor trail
        const trailLength = 5 + Math.random() * 15;
        const trailGeometry = new THREE.CylinderGeometry(0.1, 0.3, trailLength, 8, 1);
        
        // Rotate to align with movement direction
        trailGeometry.rotateX(Math.PI / 2);
        
        // Color from white-hot to colorful tail
        const meteorMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
            transparent: true,
            opacity: 0.7
        });
        
        const meteor = new THREE.Mesh(trailGeometry, meteorMaterial);
        
        // Random starting position high up
        meteor.position.x = (Math.random() - 0.5) * 400;
        meteor.position.y = 200 + Math.random() * 200;
        meteor.position.z = (Math.random() - 0.5) * 400;
        
        // Setup movement parameters
        meteor.userData.speed = 1 + Math.random() * 3;
        meteor.userData.active = false;
        meteor.userData.activationThreshold = Math.random() * 0.7;
        meteor.userData.directionX = (Math.random() - 0.5) * 0.3;
        meteor.userData.directionZ = (Math.random() - 0.5) * 0.3;
        
        meteorGroup.add(meteor);
        meteors.push(meteor);
    }
    
    group.add(meteorGroup);
    return meteors;
}

// Update the Meteor Shower visualizer
export function updateMeteorShowerVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel } = audioData;
    
    meteors.forEach(meteor => {
        if (!meteor || !meteor.userData || !meteor.material) return;
        
        // Only activate some meteors based on audio threshold or randomly
        if (bassLevel) {
            if (!meteor.userData.active && bassLevel > meteor.userData.activationThreshold) {
                meteor.userData.active = true;
                
                // Reset to top position
                meteor.position.x = (Math.random() - 0.5) * 400;
                meteor.position.y = 200 + Math.random() * 200;
                meteor.position.z = (Math.random() - 0.5) * 400;
            }
        } else {
            // Random activation without audio
            if (!meteor.userData.active && Math.random() < 0.01) {
                meteor.userData.active = true;
                
                // Reset to top position
                meteor.position.x = (Math.random() - 0.5) * 400;
                meteor.position.y = 200 + Math.random() * 200;
                meteor.position.z = (Math.random() - 0.5) * 400;
            }
        }
        
        // Move active meteors
        if (meteor.userData.active) {
            meteor.position.y -= meteor.userData.speed;
            meteor.position.x += meteor.userData.directionX * meteor.userData.speed;
            meteor.position.z += meteor.userData.directionZ * meteor.userData.speed;
            
            // Deactivate when out of view
            if (meteor.position.y < -200) {
                meteor.userData.active = false;
            }
            
            // Modulate meteor properties with audio
            if (meteor.material) {
                meteor.userData.speed = 1 + (bassLevel || 0.1) * 10;
                meteor.material.opacity = 0.5 + (trebleLevel || 0.1) * 0.5;
                
                // Color based on audio intensity
                if (meteor.material.color) {
                    const hue = ((midLevel || 0.3) + 0.2) % 1.0;
                    meteor.material.color.setHSL(hue, 0.8, 0.6);
                }
            }
        }
    });
}