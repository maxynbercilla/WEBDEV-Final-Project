
/* ========================================
   MANHATTAN REPORT SUBMISSION
======================================== */

const reportForm = document.querySelector("#report-form");

const dateObservedInput = document.querySelector("#date-observed");
const photoInput = document.querySelector("#report-photo");
const descriptionInput = document.querySelector("#incident-description");
const characterCount = document.querySelector("#character-count");

const categoryInput = document.querySelector("#report-category");
const categoryDetailWrap = document.querySelector("#category-detail-wrap");
const categoryDetailInput = document.querySelector("#category-detail");
const categoryDetailLabel = document.querySelector("#category-detail-label");
const categoryDetailHelp = document.querySelector("#category-detail-help");

const formStatus = document.querySelector("#report-form-status");
const filePreview = document.querySelector("#file-preview");

const locationTextMode = document.querySelector("#location-mode-text");
const locationMapMode = document.querySelector("#location-mode-map");
const locationTextPanel = document.querySelector("#location-text-panel");
const locationMapPanel = document.querySelector("#location-map-panel");
const locationTextInput = document.querySelector("#location-text");
const locationMapInput = document.querySelector("#location-map");

const maxPhotoSize = 5 * 1024 * 1024;
const reportsStorageKey = "manhattanReports";

// Set today's date as the maximum allowed date.
const localToday = new Date();
localToday.setMinutes(
    localToday.getMinutes() - localToday.getTimezoneOffset()
);

const todayValue = localToday.toISOString().slice(0, 10);

dateObservedInput.max = todayValue;
dateObservedInput.value = todayValue;


/* ========================================
   CATEGORY DETAILS
======================================== */

const categoryPrompts = {
    "Damaged facilities / waiting shed": {
        label: "What part of the facility is damaged?",
        placeholder: "e.g. broken bench, damaged roof, cracked structure",
        help: "Mention the affected part of the waiting area."
    },

    "Missing or damaged signs": {
        label: "What sign is missing or damaged?",
        placeholder: "e.g. missing route sign, unreadable stop marker",
        help: "Describe the route or information that should appear on the sign."
    },

    "Lighting problems": {
        label: "Describe the lighting problem",
        placeholder: "e.g. streetlight is not working",
        help: "Mention how many lights are affected."
    },

    "Safety concerns": {
        label: "What safety concern did you observe?",
        placeholder: "e.g. obstructed pedestrian access, exposed wires",
        help: "Describe the potential hazard."
    },

    "Other issue": {
        label: "Additional issue details",
        placeholder: "Briefly identify the other concern",
        help: "Provide enough context for the issue to be understood."
    }
};

categoryInput.addEventListener("change", () => {
    const prompt = categoryPrompts[categoryInput.value];

    categoryDetailWrap.hidden = !prompt;

    if (prompt) {
        categoryDetailLabel.textContent = prompt.label;
        categoryDetailInput.placeholder = prompt.placeholder;
        categoryDetailHelp.textContent = prompt.help;
    } else {
        categoryDetailInput.value = "";
    }
});


/* ========================================
   LOCATION MODE
======================================== */

// The current report.html does not contain the
// Google Maps input panel yet.
// Keep text location mode available.

const hasMapLocation =
    locationMapPanel && locationMapInput;

if (!hasMapLocation && locationMapMode) {
    locationMapMode.disabled = true;

    const mapLabel = document.querySelector(
        'label[for="location-mode-map"]'
    );

    if (mapLabel) {
        mapLabel.classList.add("disabled");
        mapLabel.setAttribute("aria-disabled", "true");
        mapLabel.title = "Google Maps input is not currently available.";
    }
}

const updateLocationMode = () => {
    const useMap = hasMapLocation && locationMapMode.checked;

    if (locationTextPanel) {
        locationTextPanel.hidden = useMap;
    }

    if (locationMapPanel) {
        locationMapPanel.hidden = !useMap;
    }

    locationTextInput.disabled = useMap;
    locationTextInput.required = !useMap;

    if (locationMapInput) {
        locationMapInput.disabled = !useMap;
        locationMapInput.required = useMap;
    }
};

locationTextMode.addEventListener("change", updateLocationMode);
locationMapMode.addEventListener("change", updateLocationMode);

updateLocationMode();


/* ========================================
   DESCRIPTION CHARACTER COUNTER
======================================== */

if (descriptionInput && characterCount) {
    descriptionInput.addEventListener("input", () => {
        characterCount.textContent =
            `${descriptionInput.value.length} / 500`;
    });
}


/* ========================================
   PHOTO VALIDATION
======================================== */

photoInput.addEventListener("change", () => {
    const photo = photoInput.files[0];

    if (filePreview) {
        filePreview.textContent = photo
            ? `Selected: ${photo.name}`
            : "";
    }

    const validPhoto = !photo || (
        ["image/jpeg", "image/png"].includes(photo.type) &&
        photo.size <= maxPhotoSize
    );

    photoInput.setCustomValidity(
        validPhoto
            ? ""
            : "Choose a JPG or PNG image no larger than 5 MB."
    );
});


/* ========================================
   GOOGLE MAPS VALIDATION
======================================== */

const isValidMapLocation = (value) => {
    const trimmedValue = value.trim();

    const coordinates = trimmedValue.match(
        /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/
    );

    if (coordinates) {
        const latitude = Number(coordinates[1]);
        const longitude = Number(coordinates[2]);

        return latitude >= -90 && latitude <= 90 &&
            longitude >= -180 && longitude <= 180;
    }

    return /^https?:\/\/(?:maps\.app\.goo\.gl|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps)\//i.test(trimmedValue);
};


/* ========================================
   CLEAR VALIDATION MESSAGES
======================================== */

reportForm.addEventListener("input", (event) => {
    event.target.setCustomValidity("");
});

reportForm.addEventListener("change", (event) => {
    event.target.setCustomValidity("");
});


/* ========================================
   THANK YOU CONFIRMATION
======================================== */

const showThankYouPage = (reportNumber) => {

    const reportLayout = reportForm.closest(".report-layout");

    // Update the hero section.
    const heroEyebrow = document.querySelector(".report-eyebrow");
    const heroTitle = document.querySelector(".report-hero-title");
    const heroCopy = document.querySelector(".report-hero-copy");
    const heroNote = document.querySelector(".hero-note");

    if (heroEyebrow) {
        heroEyebrow.innerHTML =
            '<i class="bi bi-check-circle-fill me-2"></i> Submission received';
    }

    if (heroTitle) {
        heroTitle.textContent = "Thank you for speaking up.";
    }

    if (heroCopy) {
        heroCopy.textContent =
            "Your report has been successfully submitted. Thank you for helping make public transportation stops safer and better for everyone.";
    }

    if (heroNote) {
        heroNote.hidden = true;
    }

    document.title = "Report Submitted | Manhattan Citizen Reporting";

    const trackUrl =
        `track.html?report=${encodeURIComponent(reportNumber)}`;

    // Replace the entire form layout with the confirmation.
    reportLayout.parentElement.innerHTML = `

        <section class="submission-success mx-auto"
                 aria-labelledby="success-title"
                 style="max-width: 760px;">

            <div class="bg-white border rounded-4 shadow-sm
                        text-center p-4 p-md-5">

                <div class="d-flex justify-content-center mb-4">

                    <div class="rounded-circle d-flex
                                align-items-center justify-content-center"
                         style="
                            width: 76px;
                            height: 76px;
                            background: #E5F2EA;
                            color: #286044;
                            font-size: 2.5rem;
                         ">

                        <i class="bi bi-check-lg"
                           aria-hidden="true"></i>

                    </div>

                </div>

                <p class="text-uppercase fw-bold mb-2"
                   style="
                      color: #24577A;
                      font-size: .8rem;
                      letter-spacing: .1em;
                   ">

                    Report successfully submitted

                </p>

                <h2 id="success-title"
                    class="mb-3"
                    style="
                        color: var(--ink, #182D3D);
                        font-family: 'Space Grotesk', sans-serif;
                        font-size: clamp(1.7rem, 4vw, 2.3rem);
                    ">

                    Thank you for your report!

                </h2>

                <p class="text-secondary mb-4 mx-auto"
                   style="max-width: 510px; line-height: 1.7;">

                    Your concern has been recorded and is now
                    awaiting review. Keep your reference number
                    so you can check your report's progress anytime.

                </p>

                <div class="p-4 rounded-3 mb-4"
                     style="
                        background: #EEF4F9;
                        border: 1px solid #D8E2EA;
                    ">

                    <p class="text-uppercase fw-bold mb-2"
                       style="
                          color: #607487;
                          font-size: .75rem;
                          letter-spacing: .08em;
                       ">

                        Your reference number

                    </p>

                    <h3 id="success-reference"
                        class="fw-bold mb-3"
                        style="
                            color: #24577A;
                            font-family: 'Space Grotesk', sans-serif;
                            font-size: clamp(1.25rem, 4vw, 1.8rem);
                            overflow-wrap: anywhere;
                        ">

                        ${reportNumber}

                    </h3>

                    <button type="button"
                            class="btn btn-outline-primary btn-sm"
                            id="copy-reference">

                        <i class="bi bi-copy me-2"></i>
                        Copy reference number

                    </button>

                    <p class="small text-secondary mt-3 mb-0"
                       id="copy-status"
                       role="status"
                       aria-live="polite">

                        Save this number for future reference.

                    </p>

                </div>

                <div class="d-flex flex-column flex-sm-row
                            justify-content-center gap-3">

                    <a href="${trackUrl}"
                       class="btn btn-primary px-4 py-3">

                        <i class="bi bi-search me-2"></i>
                        Track My Report

                    </a>

                    <a href="index.html#home"
                       class="btn btn-outline-secondary px-4 py-3">

                        <i class="bi bi-house me-2"></i>
                        Return Home

                    </a>

                </div>

                <p class="small text-secondary mt-4 mb-0">

                    MANHATTAN CITIZEN REPORTING

                </p>

            </div>

        </section>

    `;

    // Copy reference number.
    const copyButton = document.querySelector("#copy-reference");
    const copyStatus = document.querySelector("#copy-status");

    copyButton.addEventListener("click", async () => {

        try {
            await navigator.clipboard.writeText(reportNumber);

            copyButton.innerHTML =
                '<i class="bi bi-check2 me-2"></i> Copied!';

            copyStatus.textContent =
                "Reference number copied successfully.";

        } catch (error) {

            // Fallback for browsers without Clipboard API access.
            const temporaryInput = document.createElement("textarea");

            temporaryInput.value = reportNumber;
            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";

            document.body.appendChild(temporaryInput);

            temporaryInput.select();

            const copied = document.execCommand("copy");

            temporaryInput.remove();

            if (copied) {
                copyButton.innerHTML =
                    '<i class="bi bi-check2 me-2"></i> Copied!';

                copyStatus.textContent =
                    "Reference number copied successfully.";
            } else {
                copyStatus.textContent =
                    "Please copy your reference number manually.";
            }
        }

    });

};


/* ========================================
   SUBMIT AND SAVE REPORT
======================================== */

reportForm.addEventListener("submit", (event) => {

    event.preventDefault();

    formStatus.hidden = true;

    // Validate date.
    dateObservedInput.setCustomValidity(
        dateObservedInput.value > todayValue
            ? "The date observed cannot be in the future."
            : ""
    );

    // Validate photo.
    const photo = photoInput.files[0];

    const validPhoto = !photo || (
        ["image/jpeg", "image/png"].includes(photo.type) &&
        photo.size <= maxPhotoSize
    );

    photoInput.setCustomValidity(
        validPhoto
            ? ""
            : "Choose a JPG or PNG image no larger than 5 MB."
    );

    // Validate map location if the map field exists.
    if (
        hasMapLocation &&
        locationMapMode.checked &&
        locationMapInput.value.trim()
    ) {
        locationMapInput.setCustomValidity(
            isValidMapLocation(locationMapInput.value)
                ? ""
                : "Enter a valid Google Maps link or latitude and longitude."
        );
    }

    reportForm.classList.add("was-validated");

    if (!reportForm.reportValidity()) {
        return;
    }

    // Generate reference number.
    const reportNumber =
        `MH-${todayValue.replace(/-/g, "")}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const location = locationMapMode.checked && hasMapLocation
        ? locationMapInput.value.trim()
        : locationTextInput.value.trim();

    // Prepare report data.
    const report = {

        reportNumber,

        status: "pending",

        category: categoryInput.selectedOptions[0].textContent.trim(),

        severity: document.querySelector("#severity").value,

        description: descriptionInput
            ? descriptionInput.value.trim()
            : "",

        categoryDetail: categoryDetailInput.value.trim(),

        sender: document.querySelector("#full-name").value.trim(),

        email: document.querySelector("#email-address").value.trim(),

        location,

        receivedDate: dateObservedInput.value,

        observedTime: document.querySelector("#time-observed").value,

        locationMode: locationMapMode.checked && hasMapLocation
            ? "map"
            : "text",

        screenshotName: photo ? photo.name : "",

        submittedAt: new Date().toISOString(),

        verdict: ""

    };

    // Save report to localStorage.
    try {

        const savedReports = JSON.parse(
            localStorage.getItem(reportsStorageKey) || "{}"
        );

        savedReports[reportNumber] = report;

        localStorage.setItem(
            reportsStorageKey,
            JSON.stringify(savedReports)
        );

        // Show Thank You confirmation instead of redirecting.
        showThankYouPage(reportNumber);

    } catch (error) {

        formStatus.textContent =
            "Unable to save your report. Please check your browser storage and try again.";

        formStatus.hidden = false;

    }

});
