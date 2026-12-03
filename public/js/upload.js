const fileInput = document.getElementById("files");
const statusText = document.getElementById("status");

const uploadFiles = async (data) => {
  statusText.textContent = "Uploading...";
  const url = document.querySelector(".upload.button").dataset.url;

  try {
    const res = await fetch(url, {
      method: "POST",
      body: data,
    });
    const result = await res.json().catch(() => ({}));

    if (!res.ok && res.status !== 207) {
      statusText.textContent = result.error ?? "Upload failed.";
      return;
    }

    statusText.textContent = result.failed
      ? `${result.saved} uploaded, ${result.failed} failed.`
      : "Upload complete!";
    location.reload();
  } catch (error) {
    console.error("Upload failed:", error);
    statusText.textContent = "Network error.";
  } finally {
    fileInput.value = "";
  }
};

fileInput.addEventListener("change", async () => {
  if (!fileInput.files.length) return;

  const formData = new FormData();
  for (const file of fileInput.files) formData.append("files", file);

  await uploadFiles(formData);
});

const uploadWrapper = document.querySelector(".folders-wrapper");
const uploadArea = document.querySelector(".folders-container");
uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadWrapper.classList.add("active");
});

uploadArea.addEventListener("dragleave", () => {
  uploadWrapper.classList.remove("active");
});

uploadArea.addEventListener("drop", async (e) => {
  e.preventDefault();
  uploadWrapper.classList.remove("active");

  const items = Array.from(e.dataTransfer.items);
  try {
    const files = await getFilesFromDataTransferItems(items);
    if (files.length === 0) return;

    const formData = new FormData();
    for (const { file, relativePath } of files) {
      formData.append("paths", relativePath);
      formData.append("files", file);
    }

    await uploadFiles(formData);
  } catch (error) {
    console.error("Drop failed:", error);
    statusText.textContent = "Could not read dropped files.";
  }
});

async function getFilesFromDataTransferItems(dataTransferItems) {
  const files = [];

  async function traverseHandle(handle, path = "") {
    if (handle.kind === "file") {
      const file = await handle.getFile();
      files.push({ file, relativePath: path });
    } else if (handle.kind === "directory") {
      let handles = [];

      for await (const child of handle.values()) {
        handles.push(child);
      }

      for (const childHandle of handles) {
        await traverseHandle(childHandle, `${path}${handle.name}/`);
      }
    }
  }

  async function traverseEntry(entry, path = "") {
    if (entry.isFile) {
      const file = await new Promise((resolve, reject) => {
        entry.file(resolve, reject);
      });
      files.push({ file, relativePath: path });
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      let entries = [];

      while (true) {
        const results = await new Promise((resolve, reject) => {
          dirReader.readEntries(resolve, reject);
        });

        if (!results.length) break;

        for (const entry of results) entries.push(entry);
      }

      for (const childEntry of entries) {
        await traverseEntry(childEntry, `${path}${entry.name}/`);
      }
    }
  }

  if (typeof dataTransferItems[0].getAsFileSystemHandle === "function") {
    const handles = [];

    for (const item of dataTransferItems) {
      if (item.kind === "file") handles.push(item.getAsFileSystemHandle());
    }
    for (const handle of await Promise.all(handles)) {
      if (handle) await traverseHandle(handle);
    }
  } else if (typeof dataTransferItems[0].webkitGetAsEntry === "function") {
    const entries = [];

    for (const item of dataTransferItems) {
      if (item.kind === "file") {
        const entry = item.webkitGetAsEntry();
        if (entry) entries.push(entry);
      }
    }

    for (const entry of entries) {
      await traverseEntry(entry);
    }
  }
  return files;
}
