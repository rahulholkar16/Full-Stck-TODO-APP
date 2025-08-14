const input = document.querySelector("#task-input");
const addBtn = document.querySelector("#add-btn");
const task_lists = document.querySelector(".task-list");

function renderTodos(todos) {
    task_lists.innerHTML = "";
    todos.forEach((element) => {
        let li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = element.id;
        li.innerHTML = `
            <span>${element.title}</span>
            <div class="task-buttons">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
                <button class="save-btn" style="display:none;">Save</button>
            </div>
        `;
        task_lists.appendChild(li);
    });
}

// Load from localStorage on page load
const stored = localStorage.getItem("MyTodo");
if (stored) {
    renderTodos(JSON.parse(stored));
}

// Add Todo
addBtn.addEventListener("click", async () => {
    if (input.value.trim() === "") {
        alert("Input field empty!");
        return;
    }
    const title = input.value;
    const response = await fetch("/add", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });
    const result = await response.json();
    renderTodos(result);
    localStorage.setItem("MyTodo", JSON.stringify(result));
    input.value = "";
});

// Edit / Save / Delete using event delegation
task_lists.addEventListener("click", async (e) => {
    const target = e.target;
    const li = target.closest("li");
    const id = li.dataset.id;
    
    // EDIT
    if (target.classList.contains("edit-btn")) {
        const span = li.querySelector("span");
        const saveBtn = li.querySelector(".save-btn");
        span.innerHTML = `<input type="text" id="task-input" value="${span.textContent}" />`;
        target.style.display = "none";
        saveBtn.style.display = "inline-block";
    }

    // SAVE
    if (target.classList.contains("save-btn")) {
        const inputField = li.querySelector("input");
        const newTitle = inputField.value;
        const res = await fetch(`/edit/${id}`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ newTitle }),
        });
        if (res.ok) {
            const todos = await res.json();
            renderTodos(todos);
            localStorage.setItem("MyTodo", JSON.stringify(todos));
        }
    }

    // DELETE
    if (target.classList.contains("delete-btn")) {
        const res = await fetch(`/delete/${id}`, {
            method: "DELETE",
            credentials: "include",
        });
        if (res.ok) {
            const todos = await res.json();
            renderTodos(todos);
            localStorage.setItem("MyTodo", JSON.stringify(todos));
        }
    }
});
