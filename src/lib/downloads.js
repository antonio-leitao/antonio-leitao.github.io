export function packageNames(projects) {
  return [...new Set(projects.map((project) => project.pip).filter(Boolean))];
}

export async function fetchDownloadCount(name, options) {
  const response = await fetch(
    `https://img.shields.io/pepy/dt/${encodeURIComponent(name)}.json`,
    options,
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const { message } = await response.json();
  // Shields can return HTTP 200 with an error message in place of a count.
  if (typeof message !== "string" || !/^\d+(?:\.\d+)?[kMGTPE]?$/i.test(message)) {
    throw new Error("Invalid download count");
  }
  return message;
}
