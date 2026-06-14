const config = window.YALI_CONFIG;
const API = "https://cloud-api.yandex.net/v1/disk/public/resources/download";

const icons = {
  presentation:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 3v2h12V7H6Zm0 4v2h8v-2H6Z"/></svg>',
  video:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm14 0 4 3v6l-4 3V6Z"/></svg>',
  plans:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z"/></svg>',
  calculator:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 4v2h2V6H9Zm4 0v2h2V6h-2ZM9 11v2h2v-2H9Zm4 0v2h2v-2h-2ZM9 15v2h6v-2H9Z"/></svg>',
  documents:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V8h3.5L13 3.5ZM8 11h8v2H8v-2Zm0 4h8v2H8v-2Z"/></svg>',
  folder:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z"/></svg>',
};

const sheet = document.getElementById("sheet");
const sheetTitle = document.getElementById("sheetTitle");
const sheetList = document.getElementById("sheetList");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

async function getDownloadUrl(path) {
  const params = new URLSearchParams({
    public_key: config.publicKey,
    path,
  });
  const response = await fetch(`${API}?${params.toString()}`);
  const data = await response.json();
  if (!response.ok || !data.href) {
    throw new Error(data.message || "Не удалось получить ссылку");
  }
  return data.href;
}

function openUrl(url, viewer) {
  if (viewer === "pdf") {
    window.open(
      `https://docviewer.yandex.ru/?url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer",
    );
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

async function openFile(path, viewer) {
  const button = document.activeElement;
  if (button instanceof HTMLButtonElement) {
    button.disabled = true;
  }
  try {
    const url = await getDownloadUrl(path);
    openUrl(url, viewer);
  } catch (error) {
    showToast(error.message || "Файл временно недоступен");
  } finally {
    if (button instanceof HTMLButtonElement) {
      button.disabled = false;
    }
  }
}

function openFolder() {
  window.open(config.diskRoot, "_blank", "noopener,noreferrer");
}

function openLink(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function closeSheet() {
  sheet.hidden = true;
  document.body.classList.remove("sheet-open");
}

function openSheet(title, items) {
  sheetTitle.textContent = title;
  sheetList.replaceChildren();

  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sheet-item";
    button.textContent = item.label;
    button.addEventListener("click", () => {
      closeSheet();
      openFile(item.path, item.viewer);
    });
    sheetList.appendChild(button);
  });

  sheet.hidden = false;
  document.body.classList.add("sheet-open");
}

function handleButtonClick(buttonConfig) {
  switch (buttonConfig.type) {
    case "link":
      openLink(buttonConfig.url);
      break;
    case "file":
      openFile(buttonConfig.path, buttonConfig.viewer);
      break;
    case "folder":
      openFolder();
      break;
    case "group":
      openSheet(buttonConfig.label, buttonConfig.items);
      break;
    default:
      showToast("Раздел в разработке");
  }
}

function renderHero() {
  const hero = document.getElementById("hero");
  hero.innerHTML = `
    <img class="hero__image" src="${config.hero.image}" alt="${config.title}" />
    <div class="hero__overlay"></div>
    <div class="hero__content">
      <p class="hero__eyebrow">Апарт-отель · Ялта</p>
      <h1 class="hero__title">${config.title}</h1>
      <p class="hero__subtitle">${config.tagline}</p>
      <div class="hero__stats">
        ${config.hero.stats
          .map(
            (stat) => `
          <div class="hero__stat">
            ${stat.label ? `<span class="hero__stat-label">${stat.label}</span>` : ""}
            <span class="hero__stat-value">${stat.value}</span>
          </div>
        `,
          )
          .join("")}
      </div>
      <a class="btn btn--gold" href="${config.telegram}" target="_blank" rel="noopener noreferrer">
        Оставить заявку
      </a>
    </div>
  `;
}

function renderFacts() {
  const root = document.getElementById("facts");
  root.replaceChildren();
  config.facts.forEach((item) => {
    const card = document.createElement("div");
    card.className = "fact-card";
    const valueMarkup = item.stars
      ? `<span class="fact-card__stars" aria-label="${item.stars} звезды">${"★".repeat(item.stars)}</span>`
      : `<span class="fact-card__value">${item.value}</span>`;
    card.innerHTML = `
      ${valueMarkup}
      <span class="fact-card__label">${item.label}</span>
    `;
    root.appendChild(card);
  });
}

function renderAbout() {
  document.getElementById("aboutTitle").textContent = config.about.title;
  document.getElementById("aboutText").textContent = config.about.text;

  const grid = document.getElementById("aboutFeatures");
  grid.replaceChildren();
  config.about.features.forEach((item) => {
    const card = document.createElement("div");
    card.className = "feature-card";
    card.innerHTML = `
      <h3 class="feature-card__title">${item.title}</h3>
      <p class="feature-card__text">${item.text}</p>
    `;
    grid.appendChild(card);
  });
}

function renderHighlights() {
  const root = document.getElementById("highlights");
  root.replaceChildren();
  config.highlights.forEach((item) => {
    const block = document.createElement("article");
    block.className = "highlight";
    block.innerHTML = `
      <span class="highlight__num">${item.num}</span>
      <h3 class="highlight__title">${item.title}</h3>
      <p class="highlight__text">${item.text}</p>
    `;
    root.appendChild(block);
  });
}

function renderInvestments() {
  const root = document.getElementById("investments");
  root.replaceChildren();

  config.investments.forEach((item) => {
    const card = document.createElement("article");
    card.className = "investment";
    card.innerHTML = `
      <div class="investment__head">
        <span class="investment__badge">Лот ${item.num}</span>
        <span class="investment__unit">${item.unit}</span>
      </div>
      <img class="investment__plan" src="${item.image}" alt="Планировка ${item.unit}" />
      <div class="investment__meta">
        <div>
          <span class="investment__label">Площадь</span>
          <span class="investment__value">${item.area}</span>
        </div>
        <div>
          <span class="investment__label">Вид</span>
          <span class="investment__value">${item.view}</span>
        </div>
      </div>
      <p class="investment__price">${item.price}</p>
      <p class="investment__note">${item.note}</p>
      <a class="btn btn--dark btn--compact" href="${config.telegram}" target="_blank" rel="noopener noreferrer">
        Забронировать
      </a>
    `;
    root.appendChild(card);
  });
}

function renderInfrastructure() {
  const root = document.getElementById("infrastructure");
  root.replaceChildren();
  config.infrastructure.items.forEach((item, index) => {
    const block = document.createElement("div");
    block.className = "infra-card";
    block.innerHTML = `
      <span class="infra-card__num">0${index + 1}</span>
      <h3 class="infra-card__title">${item.title}</h3>
      <p class="infra-card__text">${item.text}</p>
    `;
    root.appendChild(block);
  });
}

function renderLocation() {
  document.getElementById("locationTitle").textContent = config.location.title;
  document.getElementById("locationAddress").textContent = config.location.address;

  const grid = document.getElementById("locationGrid");
  grid.replaceChildren();
  config.location.times.forEach((item) => {
    const block = document.createElement("div");
    block.className = "location-item";
    block.innerHTML = `
      <span class="location-item__time">${item.time}</span>
      <span class="location-item__place">${item.place}</span>
    `;
    grid.appendChild(block);
  });

  document.getElementById("mapBtn").addEventListener("click", () => openLink(config.mapUrl));
}

function renderPayment() {
  document.getElementById("paymentTitle").textContent = config.payment.title;
  const root = document.getElementById("paymentList");
  root.replaceChildren();
  config.payment.items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "payment-card";
    card.innerHTML = `
      <h3 class="payment-card__title">${item.title}</h3>
      <p class="payment-card__text">${item.text}</p>
    `;
    root.appendChild(card);
  });
}

function renderButtons() {
  const root = document.getElementById("buttons");
  root.replaceChildren();

  config.buttons.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "link-btn";
    button.innerHTML = `
      <span class="link-btn__icon">${icons[item.icon] || icons.folder}</span>
      <span>
        <span class="link-btn__label">${item.label}</span>
        <span class="link-btn__hint">${item.hint || ""}</span>
      </span>
      <span class="link-btn__chevron" aria-hidden="true">›</span>
    `;
    button.addEventListener("click", () => handleButtonClick(item));
    root.appendChild(button);
  });
}

function initPage() {
  document.title = `${config.title} — апарт-отель в Ялте`;
  document.getElementById("materialsTitle").textContent = config.materialsTitle;
  document.getElementById("footerAddress").textContent = config.address;

  document.getElementById("ctaBtn").href = config.telegram;
  document.getElementById("telegramBtn").href = config.telegram;
  document.getElementById("telegramBtn").textContent = "@DmitryErmakov23";

  document.getElementById("openPlansBtn").addEventListener("click", () => {
    const plansButton = config.buttons.find((item) => item.id === "plans-files");
    if (plansButton) {
      handleButtonClick(plansButton);
    }
  });

  document.getElementById("sheetBackdrop").addEventListener("click", closeSheet);
  document.getElementById("sheetClose").addEventListener("click", closeSheet);

  renderHero();
  renderFacts();
  renderAbout();
  renderHighlights();
  renderInvestments();
  renderInfrastructure();
  renderLocation();
  renderPayment();
  renderButtons();
}

initPage();
