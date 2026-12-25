const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const titleElement = document.querySelector("#content-title");
const descriptionElement = document.querySelector("#content-description");
const galleryElement = document.querySelector("#content-gallery");
const errorElement = document.querySelector("#content-error");
const README_URL =
  "https://github.com/galimathia/websock/blob/main/README.md";

function showError(message) {
  titleElement.textContent = "Контент недоступен";
  descriptionElement.textContent = "";
  galleryElement.replaceChildren();
  errorElement.textContent = message;
}

function createImage(item) {
  const image = document.createElement("img");
  image.src = item.src;
  image.alt = item.alt;
  image.loading = "eager";
  image.decoding = "async";
  return image;
}

function createMarqueeRow(row, index) {
  const rowElement = document.createElement("section");
  const trackElement = document.createElement("div");
  const firstGroup = document.createElement("div");
  const secondGroup = document.createElement("div");
  const thirdGroup = document.createElement("div");

  rowElement.className = "marquee-row";
  rowElement.dataset.direction = row.direction;
  rowElement.style.setProperty("--duration", `${row.duration}s`);
  rowElement.setAttribute("aria-label", `Движущаяся строка ${index + 1}`);

  trackElement.className = "marquee-track";
  firstGroup.className = "marquee-group";
  secondGroup.className = "marquee-group";
  thirdGroup.className = "marquee-group";
  secondGroup.setAttribute("aria-hidden", "true");
  thirdGroup.setAttribute("aria-hidden", "true");

  row.images.forEach((item) => {
    firstGroup.append(createImage(item));
  });

  row.images.forEach((item) => {
    const duplicate = createImage(item);
    duplicate.alt = "";
    secondGroup.append(duplicate);
  });

  row.images.forEach((item) => {
    const duplicate = createImage(item);
    duplicate.alt = "";
    thirdGroup.append(duplicate);
  });

  trackElement.append(firstGroup, secondGroup, thirdGroup);
  rowElement.append(trackElement);
  return rowElement;
}

function applyGradient(colors) {
  const gradient = `linear-gradient(135deg, ${colors.join(", ")})`;
  document.body.style.setProperty("--gradient", gradient);
}

function renderContent(content) {
  titleElement.textContent = content.title;
  descriptionElement.textContent = content.description;
  galleryElement.replaceChildren();
  applyGradient(content.colors);

  content.rows.forEach((row, index) => {
    galleryElement.append(createMarqueeRow(row, index));
  });
}

function validateContent(content) {
  const validColors =
    Array.isArray(content.colors) &&
    content.colors.length >= 2 &&
    content.colors.every((color) => typeof color === "string");

  const validRows =
    Array.isArray(content.rows) &&
    content.rows.length > 0 &&
    content.rows.every(
      (row) =>
        Array.isArray(row.images) &&
        row.images.length > 0 &&
        row.images.every(
          (image) =>
            typeof image.src === "string" && typeof image.alt === "string",
        ),
    );

  if (!validColors || !validRows) {
    throw new Error("JSON-файл содержит неверную структуру");
  }
}

async function loadContent() {
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    window.location.replace(README_URL);
    return;
  }

  if (!UUID_PATTERN.test(id)) {
    showError("UUID в ссылке имеет неверный формат.");
    return;
  }

  try {
    const response = await fetch(`./assets/data/${id}.json`);

    if (!response.ok) {
      throw new Error(`Файл контента не найден (${response.status})`);
    }

    const content = await response.json();
    validateContent(content);
    renderContent(content);
  } catch (error) {
    console.error(error);
    showError("Не удалось загрузить контент для этого UUID.");
  }
}

loadContent();
