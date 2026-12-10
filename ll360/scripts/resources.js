
const resourceContainer = document.querySelector("#resource-list");

let savedResources = JSON.parse(
    localStorage.getItem("ll360-saved-resources") || "[]"
);

let allResources = [];

async function loadResources() {
    if (!resourceContainer) return;

    try {
        const response = await fetch("data/resources.json");

        if (!response.ok) {
            throw new Error(`Unable to load resources: ${response.status}`);
        }

        allResources = await response.json();

        createResourceControls();
        displayResources(allResources);
        createResourceDialog();

    } catch (error) {
        resourceContainer.innerHTML =
            "<p>We could not load the resources at this time. Please try again later.</p>";

        console.error("Resource loading error:", error);
    }
}

function createResourceControls() {
    const categories = [...new Set(
        allResources.map((resource) => resource.category)
    )];

    const filterContainer = document.createElement("div");
    filterContainer.className = "resource-filters";

    filterContainer.innerHTML = `
        <label for="resource-filter">Filter resources:</label>
        <select id="resource-filter">
            <option value="all">All categories</option>
            ${categories.map((category) =>
        `<option value="${category}">${category}</option>`
    ).join("")}
        </select>
    `;

    resourceContainer.before(filterContainer);

    document.querySelector("#resource-filter").addEventListener("change", (event) => {
        const selectedCategory = event.target.value;

        const filteredResources = selectedCategory === "all"
            ? allResources
            : allResources.filter((resource) =>
                resource.category === selectedCategory
            );

        displayResources(filteredResources);
    });
}

function displayResources(resources) {
    resourceContainer.innerHTML = resources.map((resource) => {
        const isSaved = savedResources.includes(resource.id);

        return `
            <article class="resource-card">
                <p class="resource-category">${resource.category}</p>
                <h3>${resource.title}</h3>
                <p>${resource.description}</p>
                <p><strong>Provider:</strong> ${resource.provider}</p>

                <div class="resource-actions">
                    <button class="button button-primary details-button"
                        data-id="${resource.id}">
                        View details
                    </button>

                    <button class="save-button"
                        data-id="${resource.id}"
                        aria-pressed="${isSaved}">
                        ${isSaved ? "Saved" : "Save resource"}
                    </button>
                </div>
            </article>
        `;
    }).join("");

    resourceContainer.querySelectorAll(".details-button").forEach((button) => {
        button.addEventListener("click", () => {
            showResourceDetails(Number(button.dataset.id));
        });
    });

    resourceContainer.querySelectorAll(".save-button").forEach((button) => {
        button.addEventListener("click", () => {
            toggleSavedResource(Number(button.dataset.id));
        });
    });
}

function createResourceDialog() {
    if (document.querySelector("#resource-dialog")) return;

    const dialog = document.createElement("dialog");
    dialog.id = "resource-dialog";
    dialog.className = "resource-dialog";

    dialog.innerHTML = `
        <div class="dialog-content">
            <button class="dialog-close" aria-label="Close dialog">&times;</button>
            <div id="dialog-details"></div>
        </div>
    `;

    document.body.append(dialog);

    dialog.querySelector(".dialog-close").addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}

function showResourceDetails(id) {
    const resource = allResources.find((item) => item.id === id);

    if (!resource) return;

    const dialog = document.querySelector("#resource-dialog");
    const details = document.querySelector("#dialog-details");

    details.innerHTML = `
        <p class="resource-category">${resource.category}</p>
        <h2>${resource.title}</h2>
        <p>${resource.description}</p>
        <p><strong>Provider:</strong> ${resource.provider}</p>
        <p><strong>Format:</strong> ${resource.format}</p>
        <a href="${resource.url}" target="_blank" rel="noopener noreferrer">
            Visit original resource
        </a>
    `;

    dialog.showModal();
}

function toggleSavedResource(id) {
    if (savedResources.includes(id)) {
        savedResources = savedResources.filter(
            (savedId) => savedId !== id
        );
    } else {
        savedResources.push(id);
    }

    localStorage.setItem(
        "ll360-saved-resources",
        JSON.stringify(savedResources)
    );

    const selectedCategory =
        document.querySelector("#resource-filter")?.value || "all";

    const filteredResources = selectedCategory === "all"
        ? allResources
        : allResources.filter((resource) =>
            resource.category === selectedCategory
        );

    displayResources(filteredResources);
}

loadResources();
