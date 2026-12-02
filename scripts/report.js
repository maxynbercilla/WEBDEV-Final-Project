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
const maxPhotoSize = 5 * 1024 * 1024;
const reportsStorageKey = "suriReports";

// Use the visitor's local date so a report cannot be dated in the future.
const localToday = new Date();
localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset());
const todayValue = localToday.toISOString().slice(0, 10);
dateObservedInput.max = todayValue;
dateObservedInput.value = todayValue;

// Show a relevant optional detail prompt for categories that benefit from more context.
const categoryPrompts = {
  "Damaged facilities / waiting shed": {
    label: "What part of the facility is damaged?",
    placeholder: "e.g. broken bench, damaged roof, cracked structure",
    help: "Mention the affected part and whether the damage limits the use of the waiting area."
  },
  "Missing or damaged signs": {
    label: "What sign is missing or damaged?",
    placeholder: "e.g. missing route sign, unreadable stop marker",
    help: "If possible, describe the route, destination, or information that should appear on the sign."
  },
  "Lighting problems": {
    label: "Describe the lighting problem",
    placeholder: "e.g. streetlight is not working, waiting area is too dim",
    help: "Mention how many lights are affected and whether the area becomes difficult to see."
  },
  "Safety concerns": {
    label: "What safety concern did you observe?",
    placeholder: "e.g. obstructed pedestrian access, exposed wires",
    help: "Describe the potential hazard. For emergencies, contact the appropriate emergency services."
  },
  "Other issue": {
    label: "Additional issue details",
    placeholder: "Briefly identify the other concern",
    help: "Provide enough context for the issue to be understood."
  }
// Only the selected location method is visible and required.
// This function reads which option is checked, then updates the matching form fields.
const updateLocationMode = () => {
  const useMap = locationMapMode.checked;
  locationTextPanel.hidden = useMap;
  locationMapPanel.hidden = !useMap;
  locationTextInput.disabled = useMap;
  locationTextInput.required = !useMap;
  locationMapInput.disabled = !useMap;
  locationMapInput.required = useMap;
  // `setCustomValidity` sets a browser validation message; an empty string clears it.
  locationTextInput.setCustomValidity("");
  locationMapInput.setCustomValidity("");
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
// A `change` event runs when a form control's selected value changes.
locationTextMode.addEventListener("change", updateLocationMode);
locationMapMode.addEventListener("change", updateLocationMode);

descriptionInput.addEventListener("input", () => {
  characterCount.textContent = `${descriptionInput.value.length} / 500`;
});
// This function returns true for valid coordinates or a Google Maps link, and false otherwise.
const isValidMapLocation = (value) => {
  const trimmedValue = value.trim();
  const coordinates = trimmedValue.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);

photoInput.addEventListener("change", () => {
  const photo = photoInput.files[0];
  filePreview.textContent = photo ? `Selected: ${photo.name}` : "";
  photoInput.setCustomValidity("");
});
  if (coordinates) {
    const latitude = Number(coordinates[1]);
    const longitude = Number(coordinates[2]);
    return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
  }

const clearCustomError = (event) => event.target.setCustomValidity("");
reportForm.addEventListener("input", clearCustomError);
reportForm.addEventListener("change", clearCustomError);
  return /^https?:\/\/(?:maps\.app\.goo\.gl|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps)\//i.test(trimmedValue);
};

reportForm.addEventListener("submit", (event) => {
  // Handle the form with JavaScript instead of letting the browser reload the page.
  event.preventDefault();
  reportFormStatus.hidden = true;

  receivedDateInput.setCustomValidity(
    receivedDateInput.value > todayValue ? "The received date cannot be in the future." : ""
  );

  // `files` contains the files selected in a file input; `[0]` is the first one.
  const screenshot = screenshotInput.files[0];
  const screenshotIsValid = !screenshot || (
    // `includes` checks whether the allowed file-type list contains this file's type.
    ["image/png", "image/jpeg", "image/webp"].includes(screenshot.type) &&
    screenshot.size <= maxScreenshotSize
  );
  screenshotInput.setCustomValidity(screenshotIsValid ? "" : "Choose a PNG, JPG, or WebP image no larger than 10 MB.");

  dateObservedInput.setCustomValidity(
    dateObservedInput.value <= todayValue ? "" : "The date observed cannot be in the future."
  if (locationMapMode.checked && locationMapInput.value.trim()) {
    locationMapInput.setCustomValidity(
      isValidMapLocation(locationMapInput.value) ? "" : "Enter a Google Maps link or valid latitude and longitude."
  );
  } else {
    locationMapInput.setCustomValidity("");
  }

  reportForm.classList.add("was-validated");

  // `reportValidity` asks the browser to check the form and show any validation messages.
  if (!reportForm.reportValidity()) {
    return;
  }

  const reportNumber = `SR-${todayValue.replace(/-/g, "")}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const location = locationMapMode.checked ? locationMapInput.value.trim() : locationTextInput.value.trim();
  // An object groups the report's related information into named properties.
  const report = {
    reportNumber,
    status: "pending",
    category: reportForm.elements.category.selectedOptions[0].textContent,
    description: document.querySelector("#incident-description").value.trim(),
    suspiciousText: document.querySelector("#suspicious-text").value.trim(),
    screenshotName: screenshot ? screenshot.name : "",
    sender: document.querySelector("#sender").value.trim(),
    receivedDate: receivedDateInput.value,
    email: document.querySelector("#email-address").value.trim(),
    locationMode: locationMapMode.checked ? "map" : "text",
    location,
    submittedAt: new Date().toISOString(),
    verdict: ""
  };

  // `try` lets us handle errors that may occur while reading or writing browser storage.
  try {
    // `JSON.parse` converts saved JSON text into JavaScript data; `JSON.stringify` converts it back.
    const savedReports = JSON.parse(localStorage.getItem(reportsStorageKey) || "{}");
    savedReports[reportNumber] = report;
    localStorage.setItem(reportsStorageKey, JSON.stringify(savedReports));
    // The existing Track Report page reads the same local-storage collection.
    window.location.href = `track.html?report=${encodeURIComponent(reportNumber)}`;
  // `catch` runs if storage access or JSON conversion fails.
  } catch {
    reportFormStatus.textContent = "This browser could not save the report locally. Check browser storage settings and try again.";
    reportFormStatus.hidden = false;
  }
});

reportForm.addEventListener("input", (event) => {
  // Clear a previous custom error as soon as the user edits that field.
  event.target.setCustomValidity("");
});