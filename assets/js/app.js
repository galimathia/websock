const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const titleElement = document.querySelector("#content-title");
const descriptionElement = document.querySelector("#content-description");
const galleryElement = document.querySelector("#content-gallery");
const errorElement = document.querySelector("#content-error");
const demoLinksElement = document.querySelector("#demo-links");

function showError(message) {
  titleElement.textContent = "Контент недоступен";
  descriptionElement.textContent = "";
  galleryElement.replaceChildren();
  errorElement.textContent = message;
}

function renderContent(content) {
  titleElement.textContent = content.title;
  descriptionElement.textContent = content.description;
  galleryElement.replaceChildren();

  content.images.forEach((item) => {
    const image = document.createElement("img");
    image.src = item.src;
    image.alt = item.alt;
    image.loading = "lazy";
    galleryElement.append(image);
  });
}

async function loadContent() {
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    titleElement.textContent = "Добавьте UUID в ссылку";
    descriptionElement.textContent =
      "Выберите один из примеров, чтобы загрузить JSON-файл с контентом.";
    demoLinksElement.hidden = false;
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
    renderContent(content);
  } catch (error) {
    console.error(error);
    showError("Не удалось загрузить контент для этого UUID.");
  }
}

loadContent();
