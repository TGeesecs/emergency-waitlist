/* main.js - Shared Application Logic */

const viewToggleBtn = document.getElementById('viewToggleBtn');
const patientView = document.getElementById('patient-view');
const adminView = document.getElementById('admin-view');

// Toggle between Patient and Admin View
viewToggleBtn.addEventListener('click', () => {
    if (patientView.classList.contains('hidden')) {
        // Show Patient
        patientView.classList.remove('hidden');
        adminView.classList.add('hidden');
    } else {
        // Show Admin
        patientView.classList.add('hidden');
        adminView.classList.remove('hidden');
        
        // Refresh admin data if function exists
        if (typeof fetchQueue === 'function') {
            fetchQueue();
        }
    }
});