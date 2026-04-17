import { authService } from './services/auth.js';
import { patientService } from './services/patient.js';
import { exportToCSV } from './utils/export.js';

// State Management
let currentPage = 1;
const itemsPerPage = 10;
let searchTerm = '';
let deletingId = null;

// DOM Elements
const patientList = document.getElementById('patientList');
const searchInput = document.getElementById('searchInput');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const showingText = document.getElementById('showingText');
const patientModal = document.getElementById('patientModal');
const deleteModal = document.getElementById('deleteModal');
const patientForm = document.getElementById('patientForm');
const totalPatientsEl = document.getElementById('totalPatients');
const todayPatientsEl = document.getElementById('todayPatients');

// --- Initialization ---

async function init() {
    await authService.checkAuth();
    loadDashboardData();
    setupEventListeners();
}

async function loadDashboardData() {
    try {
        const stats = await patientService.getStats();
        totalPatientsEl.textContent = stats.total;
        todayPatientsEl.textContent = stats.today;

        const offset = (currentPage - 1) * itemsPerPage;
        const { data, count } = await patientService.getPatients({
            searchTerm,
            limit: itemsPerPage,
            offset
        });

        renderPatients(data);
        updatePagination(count);
    } catch (error) {
        console.error('Error loading data:', error);
        if (error.code === 'PGRST301' || error.message?.includes('JWT') || error.message?.includes('not authenticated')) {
            alert('Your session has expired. Please log in again.');
            authService.logout();
        } else {
            alert('Failed to load data: ' + error.message);
        }
    }
}

function renderPatients(patients) {
    patientList.innerHTML = '';
    
    if (patients.length === 0) {
        patientList.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 3rem;">No patients found.</td></tr>`;
        return;
    }

    patients.forEach(patient => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td data-label="Patient ID"><span class="badge badge-id">${patient.patient_id}</span></td>
            <td data-label="Name" style="font-weight: 600;">${patient.name}</td>
            <td data-label="Aadhar ID" class="mobile-expandable">${patient.aadhar_id || 'N/A'}</td>
            <td data-label="Phone" class="mobile-expandable">${patient.phone}</td>
            <td data-label="Issue" class="mobile-expandable" style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${patient.issue || 'N/A'}</td>
            <td data-label="Visit Date" class="mobile-expandable">${new Date(patient.visit_date).toLocaleDateString()}</td>
            <td data-label="Actions" class="mobile-expandable">
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary btn-sm edit-btn" data-id="${patient.id}" style="padding: 0.4rem;">
                        <ion-icon name="create-outline"></ion-icon>
                    </button>
                    <button class="btn btn-secondary btn-sm delete-btn" style="color: #ef4444; padding: 0.4rem;" data-id="${patient.id}">
                        <ion-icon name="trash-outline"></ion-icon>
                    </button>
                </div>
            </td>
        `;

        // Mobile: clicking the row toggles expansion
        tr.addEventListener('click', (e) => {
            // Don't toggle if clicking on buttons
            if (e.target.closest('.edit-btn') || e.target.closest('.delete-btn')) return;
            // Only toggle on mobile
            if (window.innerWidth <= 640) {
                tr.classList.toggle('expanded');
            }
        });

        patientList.appendChild(tr);
    });

    // Attach row events
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            openEditModal(btn.dataset.id, patients.find(p => p.id === btn.dataset.id));
        };
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            closeModal(); 
            deletingId = btn.dataset.id;
            // Reset delete confirmation
            const checkbox = document.getElementById('confirmDeleteCheckbox');
            checkbox.checked = false;
            document.getElementById('confirmDeleteBtn').disabled = true;
            deleteModal.classList.remove('hidden');
        };
    });

    // Toggle Delete Button based on checkbox
    document.getElementById('confirmDeleteCheckbox').onchange = (e) => {
        document.getElementById('confirmDeleteBtn').disabled = !e.target.checked;
    };
}

function updatePagination(total) {
    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, total);
    showingText.textContent = `Showing ${total ? start : 0} to ${end} of ${total} entries`;
    
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = end >= total;
}

// --- Event Handlers ---

function setupEventListeners() {
    // Search with debounce
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            searchTerm = e.target.value;
            currentPage = 1;
            loadDashboardData();
        }, 500);
    });

    // Pagination
    prevPageBtn.onclick = () => { if (currentPage > 1) { currentPage--; loadDashboardData(); } };
    nextPageBtn.onclick = () => { currentPage++; loadDashboardData(); };

    // Export
    document.getElementById('exportBtn').onclick = async () => {
        const data = await patientService.getAllPatientsForExport();
        exportToCSV(data);
    };

    // Logout
    document.getElementById('logoutBtn').onclick = () => authService.logout();
    const mobileLogout = document.getElementById('mobileLogout');
    if (mobileLogout) mobileLogout.onclick = () => authService.logout();

    // Theme
    document.getElementById('themeToggle').onclick = () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    // Add Patient Form
    document.getElementById('openAddModal').onclick = () => {
        document.getElementById('modalTitle').textContent = 'Add New Patient';
        patientForm.reset();
        document.getElementById('editPatientId').value = '';
        patientModal.classList.remove('hidden');
    };

    patientForm.onsubmit = async (e) => {
        e.preventDefault();
        const id = document.getElementById('editPatientId').value;
        const patientData = {
            name: document.getElementById('patientName').value,
            aadhar_id: document.getElementById('patientAadhar').value,
            phone: document.getElementById('patientPhone').value,
            issue: document.getElementById('patientIssue').value,
            has_consent: document.getElementById('patientConsent').checked
        };

        try {
            if (id) {
                await patientService.updatePatient(id, patientData);
            } else {
                await patientService.createPatient(patientData);
            }
            closeModal();
            loadDashboardData();
        } catch (error) {
            alert('Error saving patient: ' + error.message);
        }
    };

    // Delete Confirmation
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        if (deletingId) {
            try {
                await patientService.deletePatient(deletingId);
                closeDeleteModal();
                loadDashboardData();
            } catch (error) {
                alert('Error deleting patient: ' + error.message);
            }
        }
    };
}

// --- Helper Functions ---

function openEditModal(id, patient) {
    document.getElementById('modalTitle').textContent = 'Edit Patient Details';
    document.getElementById('editPatientId').value = id;
    document.getElementById('patientName').value = patient.name;
    document.getElementById('patientAadhar').value = patient.aadhar_id || '';
    document.getElementById('patientPhone').value = patient.phone;
    document.getElementById('patientIssue').value = patient.issue || '';
    document.getElementById('patientConsent').checked = patient.has_consent || false;
    patientModal.classList.remove('hidden');
}

window.closeModal = () => {
    patientModal.classList.add('hidden');
};

window.closeDeleteModal = () => {
    deleteModal.classList.add('hidden');
    deletingId = null;
};

// Start the app
init();

// Load theme preference early
const savedTheme = localStorage.getItem('theme');
if (savedTheme) document.body.setAttribute('data-theme', savedTheme);
