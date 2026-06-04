const chartData = {
  day: [38, 52, 47, 66, 72, 58, 81, 76, 92, 84, 88, 97],
  week: [62, 74, 69, 88, 91, 80, 94, 103, 116, 109, 121, 132],
  month: [48, 57, 63, 71, 79, 86, 93, 101, 112, 119, 126, 138]
};

const orders = [
  { id: "#AP-1048", user: "Олена Коваль", total: "₴3 420", status: "Оплачено", time: "10:42" },
  { id: "#AP-1047", user: "Марко Іванчук", total: "₴1 180", status: "В дорозі", time: "10:28" },
  { id: "#AP-1046", user: "Софія Левченко", total: "₴7 980", status: "Перевірка", time: "09:51" },
  { id: "#AP-1045", user: "Андрій Мельник", total: "₴940", status: "Оплачено", time: "09:22" },
  { id: "#AP-1044", user: "Ірина Савчук", total: "₴2 670", status: "В дорозі", time: "08:57" },
  { id: "#AP-1043", user: "Данило Романюк", total: "₴5 110", status: "Перевірка", time: "08:10" }
];

const activity = [
  { name: "Олена", event: "підтвердила оплату замовлення #AP-1048", time: "2 хв" },
  { name: "Марко", event: "змінив адресу доставки", time: "8 хв" },
  { name: "Софія", event: "надіслала запит у підтримку", time: "15 хв" },
  { name: "Ірина", event: "залишила відгук про продавця", time: "31 хв" }
];

const chart = document.querySelector("#ordersChart");
const segments = document.querySelectorAll(".segment");
const ordersTable = document.querySelector("#ordersTable");
const statusFilter = document.querySelector("#statusFilter");
const activityList = document.querySelector("#activityList");
const searchInput = document.querySelector("#searchInput");
const themeToggle = document.querySelector("#themeToggle");
const exportBtn = document.querySelector("#exportBtn");
const healthBtn = document.querySelector("#healthBtn");
const toast = document.querySelector("#toast");
const hubInfo = document.querySelector("#hubInfo");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderChart(range = "day") {
  const values = chartData[range];
  const max = Math.max(...values);
  chart.innerHTML = values
    .map((value, index) => {
      const height = Math.round((value / max) * 100);
      return `<button class="bar" type="button" style="height:${height}%" data-label="${index + 1}" aria-label="Період ${index + 1}: ${value} замовлень"></button>`;
    })
    .join("");

  chart.querySelectorAll(".bar").forEach((bar, index) => {
    bar.addEventListener("click", () => showToast(`Період ${index + 1}: ${values[index]} замовлень`));
  });
}

function statusClass(status) {
  if (status === "Оплачено") return "paid";
  if (status === "В дорозі") return "shipped";
  return "review";
}

function renderOrders() {
  const status = statusFilter.value;
  const query = searchInput.value.trim().toLowerCase();
  const filtered = orders.filter((order) => {
    const statusMatch = status === "all" || order.status === status;
    const queryMatch = `${order.id} ${order.user} ${order.total} ${order.status}`.toLowerCase().includes(query);
    return statusMatch && queryMatch;
  });

  ordersTable.innerHTML = filtered
    .map((order) => `
      <tr>
        <td>${order.id}</td>
        <td>${order.user}</td>
        <td>${order.total}</td>
        <td><span class="status ${statusClass(order.status)}">${order.status}</span></td>
        <td>${order.time}</td>
      </tr>
    `)
    .join("");

  if (!filtered.length) {
    ordersTable.innerHTML = `<tr><td colspan="5">Нічого не знайдено</td></tr>`;
  }
}

function renderActivity() {
  activityList.innerHTML = activity
    .map((item) => `
      <div class="activity-item">
        <div class="avatar">${item.name.slice(0, 1)}</div>
        <div>
          <strong>${item.name}</strong>
          <span>${item.event}</span>
        </div>
        <small class="activity-time">${item.time}</small>
      </div>
    `)
    .join("");
}

segments.forEach((segment) => {
  segment.addEventListener("click", () => {
    segments.forEach((button) => button.classList.remove("active"));
    segment.classList.add("active");
    renderChart(segment.dataset.range);
  });
});

document.querySelectorAll(".hub").forEach((hub) => {
  hub.addEventListener("click", () => {
    document.querySelectorAll(".hub").forEach((button) => button.classList.remove("active"));
    hub.classList.add("active");
    hubInfo.textContent = `${hub.dataset.hub}: завантаження складу ${hub.dataset.load}`;
  });
});

statusFilter.addEventListener("change", renderOrders);
searchInput.addEventListener("input", renderOrders);

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  showToast(document.body.classList.contains("dark") ? "Темну тему увімкнено" : "Світлу тему увімкнено");
});

exportBtn.addEventListener("click", () => {
  const rows = [...ordersTable.querySelectorAll("tr")].length;
  showToast(`Підготовлено експорт: ${rows} рядків`);
});

healthBtn.addEventListener("click", () => {
  showToast("Система працює стабільно, критичних інцидентів немає");
});

document.querySelectorAll(".moderation-list input").forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    showToast(checkbox.checked ? "Завдання позначено як виконане" : "Завдання повернуто в чергу");
  });
});

renderChart();
renderOrders();
renderActivity();
