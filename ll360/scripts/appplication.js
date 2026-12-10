
const submissionContainer = document.querySelector("#submission-details");

if (submissionContainer) {
    const params = new URLSearchParams(window.location.search);

    if (!params.has("fullname") || !params.has("email")) {
        submissionContainer.innerHTML = `
            <p>No enquiry information was submitted.
            Please use the contact form to send an enquiry.</p>
        `;
    } else {
        const fields = [
            ["Full name", "fullname"],
            ["Email address", "email"],
            ["Phone number", "phone"],
            ["Area of interest", "interest"],
            ["Message", "message"]
        ];

        const submittedValues = fields.map(([label, key]) => {
            return {
                label,
                value: params.get(key) || "Not provided"
            };
        });

        submissionContainer.innerHTML = submittedValues.map((item) => `
            <div class="submission-item">
                <h2>${item.label}</h2>
                <p>${escapeHTML(item.value)}</p>
            </div>
        `).join("");
    }
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (character) => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}
