const endpointInput = document.getElementById("endpoint");
const apiKeyInput = document.getElementById("apiKey");
const fileInput = document.getElementById("fileInput");
const urlInput = document.getElementById("urlInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const analyzeUrlBtn = document.getElementById("analyzeUrlBtn");
const resultsSection = document.getElementById("resultsSection");
const loading = document.getElementById("loading");

const fieldsSection = document.getElementById("fieldsSection");
const fieldsList = document.getElementById("fieldsList");

const tablesSection = document.getElementById("tablesSection");
const tablesContainer = document.getElementById("tablesContainer");

const textSection = document.getElementById("textSection");
const textContent = document.getElementById("textContent");

const errorsSection = document.getElementById("errorsSection");
const errorText = document.getElementById("errorText");

const modelId = "prebuilt-layout";   // change to your custom model if needed
const apiVersion = "2024-11-30";

// Tab switching
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.add("hidden"));
    tab.classList.add("active");
    document.getElementById(target).classList.remove("hidden");
  });
});

// Safe HTML escape
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorText.innerHTML = escapeHtml(message);
  errorsSection.classList.remove("hidden");
  resultsSection.classList.remove("hidden");
  loading.style.display = "none";
}

function clearResults() {
  fieldsList.innerHTML = "";
  tablesContainer.innerHTML = "";
  textContent.innerHTML = "";
  fieldsSection.classList.add("hidden");
  tablesSection.classList.add("hidden");
  textSection.classList.add("hidden");
  errorsSection.classList.add("hidden");
}

function showStructuredResult(json) {
  clearResults();
  loading.style.display = "none";

  const result = json.analyzeResult;
  if (!result) {
    showError("No analyzeResult in the response.");
    return;
  }

  // 1. Key–value pairs
  if (result.keyValuePairs && result.keyValuePairs.length > 0) {
    fieldsSection.classList.remove("hidden");
    result.keyValuePairs.forEach(pair => {
      const li = document.createElement("li");
      const key = pair.key?.content || "Unknown";
      const value = pair.value?.content || "—";
      li.innerHTML = `<strong>${escapeHtml(key)}</strong>: ${escapeHtml(value)}`;
      fieldsList.appendChild(li);
    });
  }

  // 2. Tables
  if (result.tables && result.tables.length > 0) {
    tablesSection.classList.remove("hidden");
    result.tables.forEach((table, tIdx) => {
      const tableEl = document.createElement("table");
      tableEl.setAttribute("aria-label", `Extracted table ${tIdx + 1}`);

      // Header row
      if (table.rows && table.rows[0]) {
        const headerRow = document.createElement("tr");
        table.rows[0].cells.forEach(cell => {
          const th = document.createElement("th");
          th.textContent = cell.content || "";
          headerRow.appendChild(th);
        });
        tableEl.appendChild(headerRow);
      }

      // Data rows
      for (let i = 1; i < table.rows.length; i++) {
        const tr = document.createElement("tr");
        const row = table.rows[i];
        row.cells.forEach(cell => {
          const td = document.createElement("td");
          td.textContent = cell.content || "";
          tr.appendChild(td);
        });
        tableEl.appendChild(tr);
      }

      tablesContainer.appendChild(tableEl);
    });
  }

  // 3. Extracted text per page
  const pages = result.pages || [];
  if (pages.length > 0) {
    textSection.classList.remove("hidden");
    const textDiv = document.createElement("div");
    pages.forEach((page, pIdx) => {
      const h = document.createElement("h4");
      h.textContent = `Page ${pIdx + 1}`;
      textDiv.appendChild(h);

      const p = document.createElement("p");
      p.textContent = page.lines ? page.lines.map(l => l.content).join(" ") : "";
      textDiv.appendChild(p);
    });
    textContent.appendChild(textDiv);
  }

  resultsSection.classList.remove("hidden");
}

// Analyze from file
analyzeBtn.addEventListener("click", async () => {
  const endpoint = endpointInput.value.trim();
  const apiKey = apiKeyInput.value.trim();
  const file = fileInput.files[0];

  if (!endpoint || !apiKey) {
    showError("Please enter both endpoint and API key.");
    return;
  }
  if (!file) {
    showError("Please select a file first.");
    return;
  }

  const url = `${endpoint}/documentintelligence/documentModels/${modelId}:analyze?api-version=${apiVersion}`;
  loading.style.display = "block";
  resultsSection.classList.remove("hidden");
  clearResults();

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": apiKey,
      },
      body: formData,
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`HTTP ${res.status}: ${txt}`);
    }

    const operationLocation = res.headers.get("Operation-Location");
    if (!operationLocation) {
      throw new Error("No Operation-Location header returned.");
    }

    const pollUrl = operationLocation;
    const poll = async () => {
      const pollRes = await fetch(pollUrl, {
        method: "GET",
        headers: { "Ocp-Apim-Subscription-Key": apiKey },
      });
      const json = await pollRes.json();

      if (json.status === "succeeded") {
        showStructuredResult(json);
      } else if (json.status === "failed") {
        showError("Recognition failed: " + (json.error?.message || JSON.stringify(json, null, 2)));
      } else {
        setTimeout(poll, 1000);
      }
    };

    await poll();
  } catch (err) {
    showError(err.message);
  }
});

// Analyze from URL
analyzeUrlBtn.addEventListener("click", async () => {
  const endpoint = endpointInput.value.trim();
  const apiKey = apiKeyInput.value.trim();
  const urlParam = urlInput.value.trim();

  if (!endpoint || !apiKey) {
    showError("Please enter both endpoint and API key.");
    return;
  }
  if (!urlParam) {
    showError("Please enter a document URL.");
    return;
  }

  const url = `${endpoint}/documentintelligence/documentModels/${modelId}:analyze?api-version=${apiVersion}`;
  loading.style.display = "block";
  resultsSection.classList.remove("hidden");
  clearResults();

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Ocp-Apim-Subscription-Key": apiKey,
      },
      body: JSON.stringify({ urlSource: urlParam }),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`HTTP ${res.status}: ${txt}`);
    }

    const operationLocation = res.headers.get("Operation-Location");
    if (!operationLocation) {
      throw new Error("No Operation-Location header returned.");
    }

    const pollUrl = operationLocation;
    const poll = async () => {
      const pollRes = await fetch(pollUrl, {
        method: "GET",
        headers: { "Ocp-Apim-Subscription-Key": apiKey },
      });
      const json = await pollRes.json();

      if (json.status === "succeeded") {
        showStructuredResult(json);
      } else if (json.status === "failed") {
        showError("Recognition failed: " + (json.error?.message || JSON.stringify(json, null, 2)));
      } else {
        setTimeout(poll, 1000);
      }
    };

    await poll();
  } catch (err) {
    showError(err.message);
  }
});