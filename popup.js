document.getElementById("analyzeBtn").addEventListener("click", async () => {

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  chrome.scripting.executeScript(
    {
      target: { tabId: tab.id },
      function: readPageText
    },
    (results) => {
      const text = results[0].result;

      const role = extractRole(text);
      const visa = checkVisa(text);

      document.getElementById("output").innerText =
        "Role: " + role + "\n" +
        "Sponsor Friendly: " + visa;
    }
  );
});

function readPageText() {
  return document.body.innerText;
}

/* -------- HELPERS -------- */

function extractRole(text) {
  const jobKeywords = [
    "engineer",
    "developer",
    "analyst",
    "scientist",
    "intern",
    "manager",
    "consultant",
    "associate",
    "specialist",
    "lead",
    "architect"
  ];

  const lines = text
    .split("\n")
    .map(l => l.trim().toLowerCase())
    .filter(l => l.length > 5);

  for (let line of lines) {
    for (let word of jobKeywords) {
      if (line.includes(word)) {
        return line
          .split(" ")
          .slice(0, 10)
          .join(" ")
          .replace(/\b\w/g, c => c.toUpperCase());
      }
    }
  }

  return "Not found";
}

function checkVisa(text) {
  const lower = text.toLowerCase();

  const negative = [
    "no sponsorship",
    "without sponsorship",
    "must be authorized to work",
    "no visa sponsorship",
    "usc only",
    "citizens only",
    "no h1b"
  ];

  const positive = [
    "visa sponsorship",
    "opt",
    "cpt",
    "h1b",
    "sponsorship available"
  ];

  for (let word of negative) {
    if (lower.includes(word)) return "NO, This is not sponsor-friendly.";
  }

  for (let word of positive) {
    if (lower.includes(word)) return "YES, Go for it!";
  }

  return "UNCLEAR ⚠️";
}
