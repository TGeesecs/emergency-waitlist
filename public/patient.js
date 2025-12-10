/* patient.js */

// State
let currentSelection = null;

// DOM Elements
const painRange = document.getElementById('painRange');
const btnToStep2 = document.getElementById('btn-to-step-2');
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const stepSuccess = document.getElementById('step-success');

// --- EVENT LISTENERS ---

// 1. Injury Selection Cards
document.querySelectorAll('.injury-card').forEach(card => {
    card.addEventListener('click', function() {
        // Visual selection
        document.querySelectorAll('.injury-card').forEach(c => c.classList.remove('selected'));
        this.classList.add('selected');
        
        // Logic
        currentSelection = this.dataset.injury;
        btnToStep2.disabled = false;
    });
});

// 2. Navigation (Step 1 -> Step 2)
btnToStep2.addEventListener('click', () => {
    step1.classList.add('hidden');
    step2.classList.remove('hidden');
    updatePainUI(painRange.value);
});

// 3. Back Buttons & Reset
document.getElementById('btn-back').addEventListener('click', resetWizard);
document.getElementById('btn-reset').addEventListener('click', resetWizard);

// 4. Pain Slider Live Updates
painRange.addEventListener('input', (e) => updatePainUI(e.target.value));

// 5. Submit Triage Form
document.getElementById('btn-submit').addEventListener('click', () => {
    if(!currentSelection) return;

    const data = {
        injury: currentSelection,
        pain: painRange.value
    };

    fetch('/api/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => {
        step2.classList.add('hidden');
        stepSuccess.classList.remove('hidden');
    })
    .catch(err => console.error('Error submitting:', err));
});

// --- HELPER FUNCTIONS ---

function resetWizard() {
    currentSelection = null;
    document.querySelectorAll('.injury-card').forEach(c => c.classList.remove('selected'));
    
    // Reset Slider Default
    painRange.value = 5;
    
    // Reset View
    stepSuccess.classList.add('hidden');
    step2.classList.add('hidden');
    step1.classList.remove('hidden');
    btnToStep2.disabled = true;
}

function updatePainUI(val) {
    const displayVal = document.getElementById('painVal');
    const displayText = document.getElementById('painText');
    
    displayVal.innerText = val;
    
    // Dynamic Colors
    if(val <= 3) {
        painRange.style.background = '#C8E6C9';
        displayText.innerText = 'Mild';
        displayText.style.color = 'var(--color-green)';
    } else if (val <= 7) {
        painRange.style.background = '#FFECB3';
        displayText.innerText = 'Moderate';
        displayText.style.color = 'var(--color-amber)';
    } else {
        painRange.style.background = '#FFCDD2';
        displayText.innerText = 'Severe';
        displayText.style.color = 'var(--color-red)';
    }
}