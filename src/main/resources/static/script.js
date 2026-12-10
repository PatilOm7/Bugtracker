// ==============================
// CONFIGURATION
// ==============================

const BASE_URL = "http://localhost:8080/api/bugs";

const token = localStorage.getItem("token");
const username = localStorage.getItem("username");
const role = localStorage.getItem("role");

// Redirect to login if token not found
if (!token) {
    window.location.href = "index.html";
}

// Welcome message
document.getElementById("welcomeText").innerHTML =
    "Welcome, <b>" + username + "</b>";

// Stores all bugs
let allBugs = [];

// Used while editing
let editingBugId = null;


// ==============================
// LOAD BUGS
// ==============================

async function loadBugs() {

    try {

        const response = await fetch(BASE_URL, {

            headers: {
                Authorization: "Bearer " + token
            }

        });

        if (response.status === 401 || response.status === 403) {

            logout();
            return;

        }

        allBugs = await response.json();

        updateDashboard(allBugs);

        renderBugs(allBugs);

    }
    catch (error) {

        console.error(error);

        alert("Unable to load bugs.");

    }

}



// ==============================
// DASHBOARD
// ==============================

function updateDashboard(bugs) {

    document.getElementById("totalBugs").textContent =
        bugs.length;

    document.getElementById("openBugs").textContent =
        bugs.filter(b => b.status === "OPEN").length;

    document.getElementById("progressBugs").textContent =
        bugs.filter(b => b.status === "IN_PROGRESS").length;

    document.getElementById("resolvedBugs").textContent =
        bugs.filter(b => b.status === "RESOLVED").length;

    document.getElementById("closedBugs").textContent =
        bugs.filter(b => b.status === "CLOSED").length;

    document.getElementById("criticalBugs").textContent =
        bugs.filter(b => b.priority === "CRITICAL").length;

}



// ==============================
// RENDER BUGS
// ==============================

function renderBugs(bugs) {

    const bugList = document.getElementById("bugList");

    bugList.innerHTML = "";

    if (bugs.length === 0) {

        bugList.innerHTML =
            "<h3>No Bugs Found</h3>";

        return;
    }

    bugs.forEach(bug => {

        let priorityClass = "";

        switch (bug.priority) {

            case "LOW":
                priorityClass = "low";
                break;

            case "MEDIUM":
                priorityClass = "medium";
                break;

            case "HIGH":
                priorityClass = "high";
                break;

            case "CRITICAL":
                priorityClass = "critical-priority";
                break;
        }

        let statusClass = "";

        switch (bug.status) {

            case "OPEN":
                statusClass = "open";
                break;

            case "IN_PROGRESS":
                statusClass = "progress";
                break;

            case "RESOLVED":
                statusClass = "resolved";
                break;

            case "CLOSED":
                statusClass = "closed";
                break;

        }

        let deleteButton = "";

        if (role === "ADMIN") {

            deleteButton =
                `<button class="delete-btn"
                    onclick="deleteBug(${bug.id})">
                    Delete
                 </button>`;

        }

        bugList.innerHTML += `

        <div class="bug-card">

            <h3>🐞 ${bug.title}</h3>

            <p>${bug.description}</p>

            <br>

            <span class="badge ${priorityClass}">
                ${bug.priority}
            </span>

            <span class="badge ${statusClass}">
                ${bug.status}
            </span>

            <br><br>

            <p>

                <strong>Created By :</strong>

                ${bug.createdBy ? bug.createdBy.username : "Unknown"}

            </p>

            <div class="actions">

                <button
                    class="edit-btn"
                    onclick="editBug(${bug.id})">

                    Edit

                </button>

                ${deleteButton}

            </div>

        </div>

        `;

    });

}// ==============================
// SAVE BUG (CREATE / UPDATE)
// ==============================

async function saveBug() {

    if (editingBugId == null) {
        createBug();
    } else {
        updateBug();
    }

}


// ==============================
// CREATE BUG
// ==============================

async function createBug() {

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;

    if (title === "" || description === "") {

        alert("Please fill all fields.");
        return;

    }

    try {

        const response = await fetch(BASE_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json",
                "Authorization": "Bearer " + token

            },

            body: JSON.stringify({

                title,
                description,
                priority,
                status

            })

        });

        if (response.ok) {

            clearForm();

            loadBugs();

        } else {

            alert("Failed to create bug.");

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

    }

}



// ==============================
// EDIT BUG
// ==============================

function editBug(id) {

    const bug = allBugs.find(b => b.id === id);

    if (!bug) return;

    editingBugId = id;

    document.getElementById("bugId").value = id;
    document.getElementById("title").value = bug.title;
    document.getElementById("description").value = bug.description;
    document.getElementById("priority").value = bug.priority;
    document.getElementById("status").value = bug.status;

    document.getElementById("saveBtn").innerText = "Update Bug";

    document.getElementById("formTitle").innerText = "Update Bug";

    window.scrollTo({

        top: 0,
        behavior: "smooth"

    });

}



// ==============================
// UPDATE BUG
// ==============================

async function updateBug() {

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;

    try {

        const response = await fetch(`${BASE_URL}/${editingBugId}`, {

            method: "PUT",

            headers: {

                "Content-Type": "application/json",
                "Authorization": "Bearer " + token

            },

            body: JSON.stringify({

                title,
                description,
                priority,
                status

            })

        });

        if (response.ok) {

            editingBugId = null;

            clearForm();

            document.getElementById("saveBtn").innerText = "Add Bug";

            document.getElementById("formTitle").innerText =
                "Report New Bug";

            loadBugs();

        } else {

            alert("Update failed.");

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

    }

}



// ==============================
// DELETE BUG
// ==============================

async function deleteBug(id) {

    const ok = confirm("Delete this bug?");

    if (!ok) return;

    try {

        const response = await fetch(`${BASE_URL}/${id}`, {

            method: "DELETE",

            headers: {

                "Authorization": "Bearer " + token

            }

        });

        if (response.ok) {

            loadBugs();

        } else {

            alert("Delete failed.");

        }

    } catch (error) {

        console.error(error);

        alert("Server Error");

    }

}



// ==============================
// CLEAR FORM
// ==============================

function clearForm() {

    document.getElementById("bugId").value = "";

    document.getElementById("title").value = "";

    document.getElementById("description").value = "";

    document.getElementById("priority").value = "LOW";

    document.getElementById("status").value = "OPEN";

}// ==============================
// SEARCH BUG
// ==============================

function searchBug() {

    const keyword = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const filtered = allBugs.filter(bug => {

        return (
            bug.title.toLowerCase().includes(keyword) ||
            bug.description.toLowerCase().includes(keyword)
        );

    });

    renderBugs(filtered);

}



// ==============================
// FILTER BUGS
// ==============================

function filterBugs() {

    const priority =
        document.getElementById("filterPriority").value;

    const status =
        document.getElementById("filterStatus").value;

    let filtered = [...allBugs];

    if (priority !== "ALL") {

        filtered = filtered.filter(bug =>
            bug.priority === priority
        );

    }

    if (status !== "ALL") {

        filtered = filtered.filter(bug =>
            bug.status === status
        );

    }

    renderBugs(filtered);

}



// ==============================
// LOGOUT
// ==============================

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    window.location.href = "index.html";

}



// ==============================
// REFRESH DASHBOARD
// ==============================

function refreshDashboard() {

    updateDashboard(allBugs);

    renderBugs(allBugs);

}



// ==============================
// PAGE LOAD
// ==============================

window.onload = function () {

    loadBugs();

};



// ==============================
// ENTER KEY SUPPORT
// ==============================

document.addEventListener("keypress", function (e) {

    if (e.key === "Enter") {

        if (document.activeElement.id === "title" ||
            document.activeElement.id === "description") {

            saveBug();

        }

    }

});