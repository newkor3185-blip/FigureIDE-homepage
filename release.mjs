// Build links only for a complete, published FigureIDE desktop release.
const repository = "newkor3185-blip/FigureIDE";
export const endpoint = "https://api.github.com/repos/" + repository + "/releases/latest";
const base = "https://github.com/" + repository + "/releases/";
const packages = {
  windows: "Windows-x64.zip",
  silicon: "macOS-AppleSilicon.zip",
  intel: "macOS-Intel.zip",
  linux: "Linux-x86_64.tar.gz",
};

export function downloads(release) {
  const tag = release.tag_name;
  if (release.draft !== false || release.prerelease !== false ||
      !/^figureide-v[0-9]+\.[0-9]+\.[0-9]+$/.test(tag)) {
    throw new Error("Not a stable FigureIDE release");
  }
  const version = tag.slice("figureide-".length);
  const files = { checksums: "SHA256SUMS" };
  for (const [key, suffix] of Object.entries(packages)) {
    files[key] = "FigureIDE-" + version + "-" + suffix;
  }
  const links = { notes: base + "tag/" + tag };
  for (const [key, name] of Object.entries(files)) {
    const url = base + "download/" + tag + "/" + name;
    if (!release.assets.some(a => a.name === name && a.state === "uploaded" &&
        a.size > 0 && a.browser_download_url === url)) {
      throw new Error("Missing release asset " + name);
    }
    links[key] = url;
  }
  return { version, links };
}

export async function refresh(page) {
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Release lookup failed");
  const { version, links } = downloads(await response.json());
  for (const element of page.querySelectorAll("[data-release]")) {
    element.href = links[element.dataset.release];
  }
  for (const label of page.querySelectorAll("[data-version]")) {
    label.textContent = version;
  }
}
