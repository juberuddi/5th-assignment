// Login Check (Ager motoi)
if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'login.html';
}

let allIssues = [];

window.onload = () => {
    loadAllIssues();
};

async function loadAllIssues() {
    toggleLoader(true);
    try {
        const response = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const result = await response.json();
        
        // API response structure check: result.data te array thake
        if (result && Array.isArray(result.data)) {
            allIssues = result.data;
        } else if (Array.isArray(result)) {
            allIssues = result;
        }

        renderData(allIssues);
    } catch (err) {
        console.error("Fetch Error:", err);
        document.getElementById('issue-count').innerText = "Error loading data";
    } finally {
        toggleLoader(false);
    }
}

function renderData(issues) {
    const container = document.getElementById('issue-container');
    const countDisplay = document.getElementById('issue-count');
    
    container.innerHTML = "";
    // X Issues Found lekha ta fix kora holo
    countDisplay.innerText = `${issues ? issues.length : 0} Issues Found`;

    if (!issues || issues.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-20 opacity-40 italic text-xl">No issues found.</div>`;
        return;
    }

    issues.forEach(issue => {
        // Requirement: Status onujayi border color
        const statusLower = issue.status?.toLowerCase();
        const borderTheme = statusLower === 'open' ? 'border-t-success' : 'border-t-secondary';

        const card = document.createElement('div');
        card.className = `card bg-base-100 shadow-md border border-base-300 border-t-4 ${borderTheme} hover:scale-[1.02] transition-transform duration-300`;
        
        card.innerHTML = `
            <div class="card-body p-5">
                <h2 onclick="openModal(${issue.id})" class="card-title text-sm text-primary cursor-pointer hover:underline line-clamp-1">
                    ${issue.title || 'Untitled Issue'}
                </h2>
                <p class="text-xs opacity-70 line-clamp-2 min-h-[32px]">
                    ${issue.description || 'No description provided for this issue.'}
                </p>
                
                <div class="divider my-1 opacity-20"></div>
                
                <div class="text-[11px] space-y-1 opacity-80 font-medium">
                    <p><span class="opacity-50">Author:</span> ${issue.author || 'N/A'}</p>
                    <p><span class="opacity-50">Label:</span> ${issue.label || 'General'}</p>
                    <p><span class="opacity-50">Priority:</span> ${issue.priority || 'Medium'}</p>
                </div>

                <div class="card-actions justify-between items-center mt-3">
                    <div class="badge badge-outline badge-xs py-2 uppercase font-bold text-[9px]">
                        ${issue.status || 'Unknown'}
                    </div>
                    <span class="text-[10px] opacity-40 italic">
                        ${issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'No Date'}
                    </span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Search (Requirement onujayi)
async function handleSearch() {
    const text = document.getElementById('search-input').value;
    if(!text) return loadAllIssues();

    toggleLoader(true);
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${text}`);
        const result = await res.json();
        // Search API-o result.data te array dite pare
        const searchResults = Array.isArray(result) ? result : result.data;
        renderData(searchResults || []);
    } catch (err) {
        console.error(err);
    } finally {
        toggleLoader(false);
    }
}

// Tab Filtering
function filterIssues(type) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab-active'));
    document.getElementById(`tab-${type}`).classList.add('tab-active');

    if(type === 'all') {
        renderData(allIssues);
    } else {
        const filtered = allIssues.filter(i => i.status?.toLowerCase() === type);
        renderData(filtered);
    }
}

// Modal View (Requirement onujayi detail loading)
async function openModal(id) {
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
        const result = await res.json();
        const data = result.data || result; // Single issue check

        const modalContent = document.getElementById('modal-content');
        modalContent.innerHTML = `
            <h3 class="font-bold text-xl text-primary mb-2">${data.title}</h3>
            <div class="flex flex-wrap gap-2 mb-4">
                <span class="badge badge-info badge-sm text-white">${data.category || 'Issue'}</span>
                <span class="badge badge-ghost badge-sm border-base-300">Priority: ${data.priority}</span>
            </div>
            <p class="py-4 text-sm leading-relaxed text-neutral-600">${data.description}</p>
            <div class="bg-base-200 p-4 rounded-xl text-[12px] grid grid-cols-2 gap-y-3 font-medium">
                <div><span class="opacity-50 block">Reported By</span> ${data.author}</div>
                <div><span class="opacity-50 block">Status</span> ${data.status}</div>
                <div><span class="opacity-50 block">Created At</span> ${new Date(data.createdAt).toLocaleString()}</div>
                <div><span class="opacity-50 block">Label</span> ${data.label}</div>
            </div>
        `;
        document.getElementById('details_modal').showModal();
    } catch (err) {
        alert("Could not load details");
    }
}

function toggleLoader(status) {
    const loader = document.getElementById('loader');
    const container = document.getElementById('issue-container');
    if(loader) loader.classList.toggle('hidden', !status);
    if(container) container.classList.toggle('hidden', status);
}