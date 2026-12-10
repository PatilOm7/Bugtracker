const BASE_URL = "http://localhost:8080/api/bugs";
const token = localStorage.getItem("token");
const username = localStorage.getItem("username");

// If no token exists, kick the user back to login
if (!token) {
    window.location.href = "index.html";
}

document.getElementById("welcomeText").textContent = "Welcome, " + username;

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "index.html";
}

// Fetch and display all bugs
async function loadBugs() {
    try {
        const response = await fetch(BASE_URL, {
            headers: { "Authorization": "Bearer " + token }
        });

        if (response.status === 401 || response.status === 403) {
            logout(); // token expired or invalid
            return;
        }

        const bugs = await response.json();
        renderBugs(bugs);
    } catch (error) {
        console.error(error);
    }
}

function renderBugs(bugs) {
    const bugListDiv = document.getElementById("bugList");
    bugListDiv.innerHTML = "";

    bugs.forEach(bug => {
        const bugCard = document.createElement("div");
        bugCard.className = "bugCard";
        bugCard.innerHTML = `
            <h3>${bug.title}</h3>
            <p>${bug.description}</p>
            <p><strong>Priority:</strong> ${bug.priority} | <strong>Status:</strong> ${bug.status}</p>
            <button onclick="deleteBug(${bug.id})">Delete</button>
        `;
        bugListDiv.appendChild(bugCard);
    });
}

async function createBug() {
    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;

    try {
        const response = await fetch(BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title, description, priority, status })
        });

        if (response.ok) {
            document.getElementById("title").value = "";
            document.getElementById("description").value = "";
            loadBugs(); // refresh the list
        } else {
            alert("Failed to create bug.");
        }
    } catch (error) {
        console.error(error);
    }
}

async function deleteBug(id) {
    try {
        const response = await fetch(`${BASE_URL}/${id}`, {
            method: "DELETE",
            headers: { "Authorization": "Bearer " + token }
        });

        if (response.ok) {
            loadBugs(); // refresh the list
        } else {
            alert("Failed to delete bug.");
        }
    } catch (error) {
        console.error(error);
    }
}

// Load bugs as soon as the page opens
loadBugs();