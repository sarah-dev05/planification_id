/************************************************
 🔥 VARIABLES GLOBALES
*************************************************/
let editingId = null;       // Pour modifier un service
let serviceId = null;       // ID du service courant
let currentMonday = getMonday(new Date()); // Lundi de la semaine actuelle
let allEmployees = [];      // Liste globale des employés
let editingEmployeeId = null;

/************************************************
 📦 SERVICES (CRUD)
*************************************************/

// OUVRIR MODAL SERVICE
function openAddService() {
    document.getElementById("modalService").style.display = "flex";

    if (!editingId) {
        document.getElementById("serviceName").value = "";
        document.querySelector("#modalService h3").innerText = "Ajouter un service";
        document.getElementById("submitBtn").innerText = "Ajouter";
    } else {
        document.querySelector("#modalService h3").innerText = "Modifier le service";
        document.getElementById("submitBtn").innerText = "Modifier";
    }
}

// FERMER MODAL SERVICE
function closeModal() {
    document.getElementById("modalService").style.display = "none";
    document.getElementById("serviceName").value = "";
    document.getElementById("modalTitle").innerText = "Ajouter un service";
    document.getElementById("submitBtn").innerText = "Ajouter";
    editingId = null;
}

// AJOUT / MODIFICATION SERVICE
function addService() {
    let name = document.getElementById("serviceName").value.trim();
    if (!name) return alert("Nom obligatoire !");

    fetch("/Planif/php/add_service.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ nom: name })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            closeModal();
            loadServices();
        } else alert(data.message);
    })
    .catch(err => console.error(err));
}

function updateService() {
    let name = document.getElementById("serviceName").value.trim();
    if (!name) return alert("Nom obligatoire !");

    fetch("/Planif/php/update_service.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id: editingId, nom: name })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            closeModal();
            loadServices();
            editingId = null;
        } else alert(data.message);
    })
    .catch(err => console.error(err));
}

// EDIT SERVICE
function editService(id, nom) {
    editingId = id;
    document.getElementById("serviceName").value = nom;
    document.querySelector("#modalService h3").innerText = "Modifier le service";
    document.getElementById("modalService").style.display = "flex";
    document.getElementById("submitBtn").innerText = "Modifier";
}

// SUPPRIMER SERVICE
function deleteService(id) {
    if (!confirm("Supprimer ce service ?")) return;

    fetch("/Planif/php/delete_service.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id })
    })
    .then(res => res.text())
    .then(text => {
        try {
            let data = JSON.parse(text);
            if (data.success) loadServices();
            else alert(data.message);
        } catch(e) { console.error("Erreur JSON :", text); }
    })
    .catch(err => console.error(err));
}

// CHARGER SERVICES
function loadServices() {
    fetch("/Planif/php/get_service.php")
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById("servicesContainer");
        if (!container) return;

        container.innerHTML = "";

        data.forEach(service => {
            let div = document.createElement("div");
            div.className = "service-box";
            div.innerHTML = `
                <h3>${service.nom}</h3>
                <div class="actions">
                    <button class="edit">✏️</button>
                    <button class="delete">🗑️</button>
                </div>
            `;
            div.querySelector(".edit").onclick = e => { e.stopPropagation(); editService(service.id, service.nom); };
            div.querySelector(".delete").onclick = e => { e.stopPropagation(); deleteService(service.id); };
            div.onclick = () => openService(service.id, service.nom);

            container.appendChild(div);
        });
    })
    .catch(err => console.error("Erreur loadServices:", err));
}

// OUVRIR SERVICE DETAIL
function openService(id, nom) {
    localStorage.setItem("currentServiceName", nom); 
    window.location.href = "service_detail.html?id=" + id;
}

// NAVIGATION DETAIL SERVICE
function goToService(id, nom) {
    localStorage.setItem("currentServiceId", id);
    localStorage.setItem("currentServiceName", nom);
    window.location.href = "detail_service.html";
}

// HANDLER SUBMIT SERVICE
function handleService() {
    if (editingId) updateService();
    else addService();
}

// CHARGER TITRE SERVICE
function loadServiceTitle(id) {
    fetch("/Planif/php/get_service.php?id=" + id)
    .then(res => res.json())
    .then(data => {
        if (data && data.nom)
            document.getElementById("serviceTitle").innerText = "📦 " + data.nom;
    })
    .catch(err => console.error(err));
}


function loadServiceFilter() {
    const select = document.getElementById("serviceFilter");
    if(!select) return;

    fetch("/Planif/php/get_service.php")
    .then(res => res.json())
    .then(data => {
        data.forEach(service => {
            select.innerHTML += `<option value="${service.id}">${service.nom}</option>`;
        });
    });
}

/************************************************
 📅 DATE / SEMAINE
*************************************************/
function getMonday(date) {
    let d = new Date(date);
    let day = d.getDay();
    let diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

function formatDate(date) {
    return date.toLocaleDateString("fr-FR");
}

function formatISO(date) {
    return date.toISOString().split("T")[0];
}

// AFFICHER DATES DE LA SEMAINE
function setWeekDates() {
    let days = ["lun","mar","mer","jeu","ven","sam","dim"];
    for (let i = 0; i < 7; i++) {
        let d = new Date(currentMonday);
        d.setDate(d.getDate() + i);
        let el = document.getElementById(days[i]);
        if (el) el.innerText = days[i].toUpperCase() + " " + formatDate(d);
    }
}

// NAVIGATION SEMAINE
function nextWeek() {
    currentMonday.setDate(currentMonday.getDate() + 7);
    loadPlanning();
}

function prevWeek() {
    currentMonday.setDate(currentMonday.getDate() - 7);
    loadPlanning();
}

function filterByDate() {
    let date = document.getElementById("filterDate").value;
    if (!date) return;
    currentMonday = getMonday(new Date(date));
    loadPlanning();
}


/************************************************
 📊 PLANNING
*************************************************/

// CHARGER PLANNING
function loadPlanning() {
    if (!serviceId) return;
    let date = formatISO(currentMonday);

     fetch(`/Planif/php/get_service_planning.php?service_id=${serviceId}&date=${date}`)
    .then(res => res.json())
    .then(data => {
        setWeekDates();
        renderPlanning(data.employees || []);
    })
    .catch(err => console.error(err));
}

// RENDU TABLEAU PLANNING
function renderPlanning(employees) {
    let tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    employees.forEach(emp => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${emp.nom}</td>
            <td>${emp.fonction}</td>
            <td>${emp.horaire || ""}</td>
            <td>${emp.profil}</td>
            <td>${emp.contrat}</td>
            <td>${emp.agence}</td>
            <td class="percent">0%</td>
            ${createDayCells(emp)}
            <td>
                <button onclick="deleteRow(this)">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
        updatePercent(tr);
    });
}

// CREATION CELLULES PRESENCE
function createDayCells(emp) {
    let html = "";
    const statuts = ["OK", "ABS", "AM", "AT", "CP", "AI", "AC", "FOR", "Férié", "NB", "FM"];

    for (let i = 0; i < 7; i++) {
        const date = new Date(currentMonday);
        date.setDate(date.getDate() + i);
        const dateStr = formatISO(date);

        let value = emp.presence?.[dateStr] || "";

        html += `<td>
            <select onchange="savePresence(${emp.id}, '${dateStr}', this.value); updatePercent(this.closest('tr'));">
                <option value="">--</option>
                ${statuts.map(st => `<option value="${st}" ${value === st ? 'selected' : ''}>${st}</option>`).join("")}
            </select>
        </td>`;
    }

    return html;
}

// UPDATE % PRESENCE
function updatePercent(tr) {
    let selects = tr.querySelectorAll("td select");
    let percent = calculatePresence(selects);
    tr.querySelector(".percent").innerText = percent + "%";
}



function calculatePresence(selects) {
    let total = selects.length;
    let present = 0;

    selects.forEach(s => {
        if (["OK"].includes(s.value)) present++;
    });

    return total ? Math.round((present / total) * 100) : 0;
}



// AJOUT / SUPPRESSION LIGNE
function addRow() {
    let tbody = document.getElementById("tableBody");
    let tr = document.createElement("tr");
    tr.innerHTML = `
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td>${createContratSelect()}</td>
        <td>${createAgenceSelect()}</td>
        <td class="percent">0%</td>
        ${createDayCells({})}
        <td><button onclick="deleteRow(this)">🗑️</button></td>
    `;
    tbody.appendChild(tr);
}

function deleteRow(btn) {
    if (!confirm("Supprimer cette ligne ?")) return;
    btn.closest("tr").remove();
}


/************************************************
 💾 SAUVEGARDE
*************************************************/

function saveCell(el) {
    let row = el.closest("tr");
    updatePercent(row);

    let data = {
        nom: row.children[0].innerText,
        fonction: row.children[1].innerText,
        horaire: row.children[2].innerText,
        profil: row.children[3].innerText,
        contrat: row.children[4].querySelector("select")?.value || "",
        agence: row.children[5].querySelector("select")?.value || "",
    };

    let days = row.querySelectorAll("td select");
    let planning = [];
    days.forEach((select, index) => { planning.push({ dayIndex: index, value: select.value }); });

    fetch("/Planif/php/save_row.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ service_id: serviceId, employee: data, planning: planning })
    });
}

function savePresence(employee_id, date, statut) {
    fetch("/Planif/php/save_presence.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ employee_id, date, statut })
    })
    .then(res => res.json())
    .then(data => { if (!data.success) console.error(data.message); });
}

function loadPresence() {
    fetch("get_presence.php")
    .then(res => res.json())
    .then(data => {
        data.forEach(p => {
            let cell = document.querySelector(`[data-employee="${p.employee_id}"][data-date="${p.date}"]`);
            if(cell) cell.value = p.statut;
        });
    });
}


function loadPresencePage() {
    const date = document.getElementById("presenceDate").value 
        || new Date().toISOString().split("T")[0];

    const serviceId = document.getElementById("serviceFilter")?.value || "";

    let url = `/Planif/php/get_presence_full.php?date=${date}`;
    if(serviceId) url += `&service_id=${serviceId}`;

    fetch(url)
    .then(res => res.json())
    .then(data => {
        const tbody = document.getElementById("presenceBody");
        tbody.innerHTML = "";

        data.forEach(emp => {
            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${emp.nom}</td>
                <td>${emp.service_nom || ""}</td>
                <td>${emp.fonction || ""}</td>
                <td>${emp.statut || "-"}</td>
            `;

            tbody.appendChild(tr);
        });
    });
}


/************************************************
 🔍 EMPLOYES
*************************************************/
async function loadEmployees(serviceId) {
    try {
        let url = '/Planif/php/get_employees.php';
        if(serviceId) url += '?service_id=' + serviceId;

        const response = await fetch(url);
        const text = await response.text();
        
        let data;
        try {
            data = JSON.parse(text);
        } catch(e) {
            console.error("JSON invalide reçu :", text);
            return;
        }

        if (data.error) {
            console.error("Erreur PHP:", data.error);
            return;
        }

        allEmployees = data; // stocke globalement pour le filtre
        displayEmployees(data); // fonction pour remplir le tableau

    } catch (err) {
        console.error("Erreur loadEmployees:", err);
    }
}

function displayEmployees(employees){
    if(!Array.isArray(employees)) {
        console.error("Employees n'est pas un tableau :", employees);
        return;
    }

    const tbody = document.getElementById("employeesBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    employees.forEach(emp => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><img src="../images/${emp.photo || 'default_user.png'}" style="width:40px;height:40px;border-radius:5px;"></td>
            <td>${emp.nom || ""}</td>
            <td>${emp.fonction || ""}</td>
            <td>${emp.horaire || ""}</td>
            <td>${emp.profil || ""}</td>
            <td>${emp.contrat || ""}</td>
            <td>${emp.agence || ""}</td>
            <td>${emp.service_nom || ""}</td>
            <td>
                <button onclick="editEmployee(${emp.id})">✏️</button>
                <button onclick="deleteEmployee(${emp.id})">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterEmployees() {
    let search = document.getElementById("searchInput").value.toLowerCase();
    let contract = document.getElementById("contractFilter").value;
    let filtered = allEmployees.filter(emp => {
        let matchSearch = emp.nom.toLowerCase().includes(search);
        let matchContract = contract ? emp.contrat === contract : true;
        return matchSearch && matchContract;
    });
    displayEmployees(filtered);
}

function deleteEmployee(id) {
    if (!confirm("Supprimer cet employé ?")) return;

    if (id === undefined || id === null) {
        alert("ID employé invalide !");
        return;
    }

    fetch("/Planif/php/delete_employee.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ id })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            loadEmployees(); // recharge la liste
        } else {
            alert("Erreur suppression : " + data.message);
        }
    })
    .catch(err => console.error("Erreur fetch deleteEmployee :", err));
}

function loadServiceOptions() {
    fetch("/Planif/php/get_service.php")
    .then(res => res.json())
    .then(data => {
        const select = document.getElementById("employeeService");
        if (!select) return;

        select.innerHTML = `<option value="">Choisir un service</option>`;

        data.forEach(service => {
            select.innerHTML += `<option value="${service.id}">${service.nom}</option>`;
        });
    })
    .catch(err => console.error("Erreur loadServiceOptions:", err));
}


/************************************************
 🧑‍💼 MODAL EMPLOYE
*************************************************/


function closeModalEmployee() {
    const modal = document.getElementById("modalEmployee");
    if(modal) modal.style.display = "none";

    ["employeeName","employeeFonction","employeeProfil","employeeContrat","employeeAgence","employeePhoto"].forEach(idField => {
        const el = document.getElementById(idField);
        if(el) el.value = "";
    });

    const serviceSelect = document.getElementById("employeeServices");
    if(serviceSelect) for(let option of serviceSelect.options) option.selected = false;

    editingEmployeeId = null;

    const submitBtn = document.getElementById("submitEmployeeBtn");
    if(submitBtn) submitBtn.innerText = "Ajouter";

    const h3 = document.querySelector("#modalEmployee h3");
    if(h3) h3.innerText = "Ajouter un employé";
}


function openAddEmployee() {
    editingEmployeeId = null;

    ["employeeName","employeeFonction","employeeProfil","employeeContrat","employeeAgence"].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.value = "";
    });

    const serviceSelect = document.getElementById("employeeService");
    if(serviceSelect) serviceSelect.value = "";

    const photoInput = document.getElementById("employeePhotoInput");
    if(photoInput) photoInput.value = "";

    const preview = document.getElementById("previewPhoto");
    if(preview){
        preview.src = "";
        preview.style.display = "none";
    }

    document.getElementById("modalEmployeeTitle").innerText = "Ajouter un employé";
    document.getElementById("submitEmployeeBtn").innerText = "Ajouter";
    document.getElementById("modalEmployee").style.display = "flex";
}

function closeEmployeeModal() {
    document.getElementById("modalEmployee").style.display = "none";
}

function handleEmployee() {
    const nom = document.getElementById("employeeName").value.trim();
    if(!nom) return alert("Le nom est obligatoire !");

    const formData = new FormData();
    formData.append("id", editingEmployeeId || "");
    formData.append("nom", nom);
    formData.append("fonction", document.getElementById("employeeFonction").value.trim());
    formData.append("horaire", document.getElementById("employeeHoraire").value);
    formData.append("profil", document.getElementById("employeeProfil").value.trim());
    formData.append("contrat", document.getElementById("employeeContrat").value);
    formData.append("agence", document.getElementById("employeeAgence").value.trim());
    formData.append("service_id", document.getElementById("employeeService").value);

    const fileInput = document.getElementById("employeePhotoInput");
    if(fileInput && fileInput.files[0]){
        formData.append("photo", fileInput.files[0]); // le fichier réel
    }

    const url = editingEmployeeId ? "/Planif/php/update_employee.php" : "/Planif/php/add_employee.php";

    fetch(url, {
        method: "POST",
        body: formData // PAS de JSON
    })
    .then(res => res.json())
    .then(data => {
        if(data.success){
            closeEmployeeModal();
            loadEmployees();
        } else alert(data.message);
    })
    .catch(err => console.error(err));
}


function editEmployee(id) {
    fetch("/Planif/php/get_employee.php?id=" + id)
    .then(res => res.json())
    .then(emp => {
        editingEmployeeId = emp.id;

        document.getElementById("employeeName").value = emp.nom || "";
        document.getElementById("employeeFonction").value = emp.fonction || "";
        document.getElementById("employeeHoraire").value = emp.fonction || "";
        document.getElementById("employeeProfil").value = emp.profil || "";
        document.getElementById("employeeContrat").value = emp.contrat || "";
        document.getElementById("employeeAgence").value = emp.agence || "";
        document.getElementById("employeeService").value = emp.service_id || "";

        document.getElementById("modalEmployeeTitle").innerText = "Modifier l'employé";
        document.getElementById("submitEmployeeBtn").innerText = "Modifier";
        document.getElementById("modalEmployee").style.display = "flex";
    })
    .catch(err => console.error(err));
}



function getWeekNumber(date) {
    let d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    let dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    let yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    let weekNo = Math.ceil((((d - yearStart) / 86400000) + 1)/7);
    return weekNo;
}

/************************************************
 📤 EXPORT
*************************************************/
function exportExcel() {

    if (!serviceId) return alert("Aucun service sélectionné");

    let date = formatISO(currentMonday);

    fetch(`/Planif/php/get_service_planning.php?service_id=${serviceId}&date=${date}`)
    .then(res => res.json())
    .then(data => {

        let employees = data.employees || [];

        let days = [];
        for (let i = 0; i < 7; i++) {
            let d = new Date(currentMonday);
            d.setDate(d.getDate() + i);
            days.push(formatISO(d));
        }

        let headers = [
            "Nom", "Fonction", "Horaire", "Profil", "Contrat", "Agence", "%"
        ];

        days.forEach(d => headers.push(d));

        let rows = [headers];

        employees.forEach(emp => {

            let row = [
                emp.nom,
                emp.fonction,
                emp.horaire || "",
                emp.profil,
                emp.contrat,
                emp.agence
            ];

            let present = 0;

            days.forEach(d => {
                let val = emp.presence?.[d] || "";
                if (val === "OK") present++;
                row.push(val);
            });

            let percent = Math.round((present / 7) * 100);
            row.splice(6, 0, percent + "%");

            rows.push(row);
        });

        let wb = XLSX.utils.book_new();
        let ws = XLSX.utils.aoa_to_sheet(rows);

        // 🎨 STYLE HEADER (ligne 1)
        const range = XLSX.utils.decode_range(ws['!ref']);

        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell = ws[XLSX.utils.encode_cell({ r: 0, c: C })];
            if (!cell) continue;

            cell.s = {
                font: { bold: true, color: { rgb: "FFFFFF" } },
                fill: { fgColor: { rgb: "1E2A44" } }, // bleu foncé
                alignment: { horizontal: "center" }
            };
        }

        XLSX.utils.book_append_sheet(wb, ws, "Planning");

        let week = getWeekNumber(currentMonday);

        XLSX.writeFile(wb, `planning-S${week}.xlsx`);
    })
    .catch(err => console.error("Erreur export:", err));
}
function exportPDF() { let element = document.getElementById("serviceTable"); html2pdf().from(element).save("planning.pdf"); }

/************************************************
 🚀 INIT
*************************************************/
document.addEventListener("DOMContentLoaded", () => {
    loadServices();
    loadEmployees();
    loadServiceOptions();

    document.getElementById("searchInput")?.addEventListener("input", filterEmployees);
    document.getElementById("contractFilter")?.addEventListener("change", filterEmployees);

    const params = new URLSearchParams(window.location.search);
    serviceId = params.get("id");

    if(serviceId){
        setWeekDates();
        loadPlanning();
        let serviceName = localStorage.getItem("currentServiceName");
        if(serviceName) {
            const title = document.getElementById("serviceTitle");
            if(title) title.innerText = `📦 ${serviceName}`;
        }
    }
});



if(document.getElementById("presenceBody")){
    loadPresencePage();
    loadServiceFilter();

    document.getElementById("presenceDate")
        ?.addEventListener("change", loadPresencePage);

    document.getElementById("serviceFilter")
        ?.addEventListener("change", loadPresencePage);
}

// photos des employées :

const photoInput = document.getElementById("employeePhotoInput");
const preview = document.getElementById("previewPhoto");

if(photoInput){
    photoInput.addEventListener("change", function() {
        const file = this.files[0];
        if(file){
            const reader = new FileReader();
            reader.onload = function(e){
                preview.src = e.target.result;
                preview.style.display = "block";
            }
            reader.readAsDataURL(file);
        } else {
            preview.src = "";
            preview.style.display = "none";
        }
    });
}