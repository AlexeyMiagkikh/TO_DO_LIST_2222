const $ = (s) => document.querySelector(s);

const list = $("#list");
const inp = $("#inp");
const stats = $("#stats");
const tabs = $("#tabs");

const KEY = "todo_simple_v1";

let state = {
  f: "all",     // filter: all | active | done
  items: [],    // [{ id, text, done }]
};

const uid = () =>
  Math.random().toString(16).slice(2) + Date.now().toString(16);

const save = () => {
  localStorage.setItem(KEY, JSON.stringify(state));
};

const load = () => {
  try {
    state = JSON.parse(localStorage.getItem(KEY)) || state;
  } catch {
    // ignore corrupted storage
  }
};

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (m) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[m];
  });
}

function filteredItems() {
  return state.items.filter((t) => {
    if (state.f === "all") return true;
    if (state.f === "done") return t.done;
    return !t.done; // active
  });
}

function render() {
  const items = filteredItems();

  list.innerHTML = items
    .map(
      (t) => `
        <li class="item ${t.done ? "done" : ""}" data-id="${t.id}">
          <div class="chk" data-a="toggle" title="Toggle done"></div>

          <div class="txt" data-a="edit" title="Double-click to edit">
            ${escapeHtml(t.text)}
          </div>

          <div class="actions">
            <button class="icon" data-a="edit" title="Edit">✎</button>
            <button class="icon danger" data-a="del" title="Delete">🗑</button>
          </div>
        </li>
      `
    )
    .join("");

  const total = state.items.length;
  const done = state.items.filter((x) => x.done).length;

  stats.textContent = `${total} tasks • ${done} completed`;
}

function addTask(text) {
  const t = text.trim();
  if (!t) return;

  state.items.unshift({
    id: uid(),
    text: t,
    done: false,
  });

  inp.value = "";
  save();
  render();
}

function act(id, action) {
  const i = state.items.findIndex((x) => x.id === id);
  if (i < 0) return;

  if (action === "toggle") {
    state.items[i].done = !state.items[i].done;
  }

  if (action === "del") {
    state.items.splice(i, 1);
  }

  if (action === "edit") {
    const v = prompt("Edit task:", state.items[i].text);
    if (v !== null && v.trim()) {
      state.items[i].text = v.trim();
    }
  }

  save();
  render();
}

/* UI events */
$("#add").onclick = () => addTask(inp.value);

inp.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask(inp.value);
});

tabs.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-f]");
  if (!b) return;

  state.f = b.dataset.f;

  tabs.querySelectorAll("button").forEach((x) => {
    x.classList.toggle("on", x === b);
  });

  save();
  render();
});

list.addEventListener("click", (e) => {
  const li = e.target.closest(".item");
  if (!li) return;

  const a = e.target.closest("[data-a]")?.dataset.a;
  if (!a) return;

  act(li.dataset.id, a);
});

list.addEventListener("dblclick", (e) => {
  const li = e.target.closest(".item");
  if (!li) return;

  act(li.dataset.id, "edit");
});

$("#clear").onclick = () => {
  state.items = state.items.filter((x) => !x.done);
  save();
  render();
};

/* init */
load();
render();
