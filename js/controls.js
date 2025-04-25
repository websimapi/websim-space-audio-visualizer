// UI controls for visualizer selection
export function setupVisualizerControls(visualizerGroups) {
    // Define visualizer buttons
    const buttons = {
        'visualizer1': 'main',
        'visualizer2': 'supernova',
        'visualizer3': 'wormhole',
        'visualizer4': 'galaxy',
        'visualizer5': 'nebula',
        'visualizer6': 'meteorShower'
    };
    
    // Add event listeners to buttons
    Object.entries(buttons).forEach(([buttonId, groupName]) => {
        const button = document.getElementById(buttonId);
        button.addEventListener('click', () => {
            // Hide all visualizers
            Object.values(visualizerGroups).forEach(group => {
                group.visible = false;
            });
            
            // Show the selected visualizer
            visualizerGroups[groupName].visible = true;
            
            // Update button styles
            document.querySelectorAll('.visualizer-controls button').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');
        });
    });
    
    // Show all button
    document.getElementById('showAll').addEventListener('click', () => {
        Object.values(visualizerGroups).forEach(group => {
            group.visible = true;
        });
        
        document.querySelectorAll('.visualizer-controls button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById('showAll').classList.add('active');
    });
}