<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Role & Page Association</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/axios/1.6.2/axios.min.js"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
    <style>
        .checkbox-wrapper {
            display: flex;
            justify-content: center;
            align-items: center;
        }
    </style>
</head>
<body class="bg-gray-50 font-sans text-gray-700">
    <div class="min-h-screen">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
            <div class="px-8 py-4">
                <h1 class="text-xl font-semibold text-gray-800">Role & Page Association</h1>
                <nav class="text-sm text-gray-500 mt-1">
                    Access Control <span class="mx-1">•</span> Role & Page Association
                </nav>
            </div>
        </header>

        <main class="p-8">
            <div class="bg-white rounded-lg shadow border border-gray-200 p-6">
                
                <!-- Filters -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <!-- Role Selector -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Role Name</label>
                        <div class="relative">
                            <select id="role-select" class="block w-full text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border p-2 appearance-none bg-white">
                                <option value="" disabled selected>Please select</option>
                            </select>
                            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <i class="fas fa-chevron-down text-xs"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Module Selector -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Module Name</label>
                        <div class="relative">
                            <select id="module-select" class="block w-full text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border p-2 appearance-none bg-white" disabled>
                                <option value="all">Check All</option>
                            </select>
                             <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <i class="fas fa-chevron-down text-xs"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Permission Table -->
                <div class="overflow-x-auto border rounded-md border-gray-200">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th scope="col" class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider w-16">ID</th>
                                <th scope="col" class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider w-1/4">Module</th>
                                <th scope="col" class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider w-1/4">Sub Module</th>
                                <th scope="col" class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Pages</th>
                                <th scope="col" class="px-6 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-24">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="permissions-body" class="bg-white divide-y divide-gray-200">
                            <tr>
                                <td colspan="5" class="px-6 py-10 text-center text-gray-500">
                                    Please select a role to view permissions.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>
        </main>
    </div>

    <!-- Toast -->
    <div id="toast" class="fixed bottom-4 right-4 z-50 transform translate-y-full transition-transform duration-300">
        <div class="bg-gray-800 text-white px-6 py-3 rounded shadow-lg flex items-center">
            <span id="toast-message" class="mr-2"></span>
        </div>
    </div>

    <script>
        const API_URL = '/api/v1';
        // Auto-login logic for demo purposes, or use existing token
        let token = localStorage.getItem('auth_token');
        let allData = null; // Store fetched data
        let currentRole = null;

        document.addEventListener('DOMContentLoaded', async () => {
            if (!token) {
                // For dev convenience, auto-login if no token
                try {
                    const res = await axios.post(`${API_URL}/login`, { email: 'admin@gmail.com', password: 'password' });
                    token = res.data.token;
                    localStorage.setItem('auth_token', token);
                } catch (e) {
                    showToast('Login failed', 'error');
                    return;
                }
            }
            
            loadData();
        });

        async function loadData() {
            try {
                const res = await axios.get(`${API_URL}/permissions/role-page-assosiations`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                allData = res.data;
                initFilters();
            } catch (err) {
                showToast('Failed to load data', 'error');
            }
        }

        function initFilters() {
            const roleSelect = document.getElementById('role-select');
            const moduleSelect = document.getElementById('module-select');

            // Populate Roles
            allData.roles.forEach(role => {
                const opt = document.createElement('option');
                opt.value = role.id;
                opt.textContent = role.name;
                roleSelect.appendChild(opt);
            });

            // Populate Modules
            allData.modules.forEach(mod => {
                const opt = document.createElement('option');
                opt.value = mod.id;
                opt.textContent = mod.display_name || mod.name;
                moduleSelect.appendChild(opt);
            });

            // Listeners
            roleSelect.addEventListener('change', (e) => {
                currentRole = allData.roles.find(r => r.id == e.target.value);
                moduleSelect.disabled = false;
                renderTable();
            });

            moduleSelect.addEventListener('change', () => {
                renderTable();
            });
        }

        function renderTable() {
            if (!currentRole) return;

            const tbody = document.getElementById('permissions-body');
            const selectedModuleId = document.getElementById('module-select').value;
            
            tbody.innerHTML = '';

            let modulesToRender = allData.modules;
            if (selectedModuleId && selectedModuleId !== 'all') {
                modulesToRender = modulesToRender.filter(m => m.id == selectedModuleId);
            }

            if (modulesToRender.length === 0) {
                 tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">No permissions found.</td></tr>';
                 return;
            }

            modulesToRender.forEach(module => {
                // Calculate total rows for this module based on pages
                // Only count submodules that actually have pages, because we only render rows for pages
                const moduleTotalRows = module.submodules.reduce((acc, sub) => acc + sub.pages.length, 0);
                
                if (moduleTotalRows === 0) return; // Skip empty modules

                let isModuleFirstRow = true;

                module.submodules.forEach(submodule => {
                    if (submodule.pages.length === 0) return; // Skip empty submodules

                    const subTotalRows = submodule.pages.length;
                    let isSubFirstRow = true;

                    submodule.pages.forEach(page => {
                        const tr = document.createElement('tr');
                        tr.className = 'hover:bg-gray-50';

                        // 1. ID / Module Column (Rowspan)
                        if (isModuleFirstRow) {
                            // ID
                            const tdId = document.createElement('td');
                            tdId.className = 'px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-100 align-top';
                            tdId.rowSpan = moduleTotalRows;
                            tdId.textContent = module.id;
                            tr.appendChild(tdId);

                            // Module Name + Checkbox
                            const tdMod = document.createElement('td');
                            tdMod.className = 'px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-100 align-top';
                            tdMod.rowSpan = moduleTotalRows;
                            
                            const modDiv = document.createElement('div');
                            modDiv.className = 'flex items-start';
                            const modCheck = document.createElement('input');
                            modCheck.type = 'checkbox';
                            modCheck.className = 'mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2';
                            modCheck.onclick = (e) => toggleModule(module.id, e.target.checked);
                            // Check if all pages in this module are checked for this role
                            modCheck.checked = isModuleFullyChecked(module);

                            const modLabel = document.createElement('span');
                            modLabel.textContent = module.display_name || module.name;
                            
                            modDiv.append(modCheck, modLabel);
                            tdMod.appendChild(modDiv);
                            tr.appendChild(tdMod);

                            isModuleFirstRow = false;
                        }

                        // 2. SubModule Column (Rowspan)
                        if (isSubFirstRow) {
                            const tdSub = document.createElement('td');
                            tdSub.className = 'px-6 py-4 whitespace-nowrap text-sm text-gray-700 border-r border-gray-100 align-top';
                            tdSub.rowSpan = subTotalRows;

                            const subDiv = document.createElement('div');
                            subDiv.className = 'flex items-start';
                            
                            const subCheck = document.createElement('input');
                            subCheck.type = 'checkbox';
                            subCheck.className = 'mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2';
                            subCheck.onclick = (e) => toggleSubModule(submodule.id, e.target.checked);
                            subCheck.checked = isSubModuleFullyChecked(submodule);

                            const subLabel = document.createElement('span');
                            subLabel.textContent = submodule.display_name || submodule.name;

                            subDiv.append(subCheck, subLabel);
                            tdSub.appendChild(subDiv);
                            tr.appendChild(tdSub);

                            isSubFirstRow = false;
                        }

                        // 3. Page Name
                        const tdPage = document.createElement('td');
                        tdPage.className = 'px-6 py-4 whitespace-nowrap text-sm text-gray-600';
                        tdPage.textContent = page.name; // + ` (${page.method_name})`;
                        tr.appendChild(tdPage);

                        // 4. Action (Checkbox)
                        const tdAction = document.createElement('td');
                        tdAction.className = 'px-6 py-4 whitespace-nowrap text-center';
                        
                        const actionCheck = document.createElement('input');
                        actionCheck.type = 'checkbox';
                        actionCheck.className = 'h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded';
                        actionCheck.checked = currentRole.page_ids.includes(page.id);
                        actionCheck.onchange = (e) => updatePermission(page.id, e.target.checked);
                        
                        tdAction.appendChild(actionCheck);
                        tr.appendChild(tdAction);

                        tbody.appendChild(tr);
                    });
                });
            });
        }

        async function updatePermission(pageId, allowed) {
            if (!currentRole) return;

            // Optimistic UI Update
            if (allowed) {
                if (!currentRole.page_ids.includes(pageId)) currentRole.page_ids.push(pageId);
            } else {
                currentRole.page_ids = currentRole.page_ids.filter(id => id !== pageId);
            }

            try {
                await axios.post(`${API_URL}/permissions/update`, {
                    role_id: currentRole.id,
                    page_id: pageId,
                    allowed: allowed
                }, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                showToast('Permission updated', 'success');
                renderTable(); // Re-render to update parent checkboxes
            } catch (err) {
                showToast('Failed to save', 'error');
                // Revert
                if (allowed) currentRole.page_ids = currentRole.page_ids.filter(id => id !== pageId);
                else currentRole.page_ids.push(pageId);
                renderTable();
            }
        }

        async function toggleModule(moduleId, checked) {
            const module = allData.modules.find(m => m.id === moduleId);
            if (!module) return;

            // Gather all page IDs
            const pageIds = [];
            module.submodules.forEach(sub => {
                sub.pages.forEach(p => pageIds.push(p.id));
            });

            await bulkUpdate(pageIds, checked);
        }

        async function toggleSubModule(subId, checked) {
            // Find submodule across all modules
            let submodule = null;
            for (const mod of allData.modules) {
                const found = mod.submodules.find(s => s.id === subId);
                if (found) {
                    submodule = found;
                    break;
                }
            }
            if (!submodule) return;

            const pageIds = submodule.pages.map(p => p.id);
            await bulkUpdate(pageIds, checked);
        }

        async function bulkUpdate(pageIds, allowed) {
             if (!currentRole) return;

             // Optimistic Update
             pageIds.forEach(pid => {
                 if (allowed) {
                     if (!currentRole.page_ids.includes(pid)) currentRole.page_ids.push(pid);
                 } else {
                     currentRole.page_ids = currentRole.page_ids.filter(id => id !== pid);
                 }
             });
             renderTable(); // Update UI

             try {
                 await axios.post(`${API_URL}/permissions/bulk-update`, {
                    role_id: currentRole.id,
                    page_ids: pageIds,
                    allowed: allowed
                }, { headers: { 'Authorization': `Bearer ${token}` } });
                 showToast('Permissions updated', 'success');
             } catch (e) {
                 showToast('Failed to update permissions', 'error');
                 // Revert optimistic update if needed, but for bulk it's complex. 
                 // Simple reload might be better on error.
                 loadData(); 
             }
        }

        function isModuleFullyChecked(module) {
            if (!currentRole) return false;
            // Check if all pages in submodules are in currentRole.page_ids
            for (const sub of module.submodules) {
                if (!isSubModuleFullyChecked(sub)) return false;
            }
            return true;
        }

        function isSubModuleFullyChecked(submodule) {
            if (!currentRole) return false;
            if (submodule.pages.length === 0) return false;
            return submodule.pages.every(p => currentRole.page_ids.includes(p.id));
        }

        function showToast(message, type) {
             const toast = document.getElementById('toast');
             const msg = document.getElementById('toast-message');
             msg.textContent = message;
             
             const toastDiv = toast.firstElementChild;
             if (type === 'error') {
                 toastDiv.classList.remove('bg-gray-800');
                 toastDiv.classList.add('bg-red-600');
             } else {
                 toastDiv.classList.remove('bg-red-600');
                 toastDiv.classList.add('bg-gray-800');
             }

             toast.classList.remove('translate-y-full');
             setTimeout(() => {
                 toast.classList.add('translate-y-full');
             }, 3000);
        }
    </script>
</body>
</html>
