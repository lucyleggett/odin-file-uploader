const fileInput = document.getElementById("files");
const statusText = document.getElementById("status");

fileInput.addEventListener("change", async () => {
  if (!fileInput.files.length) return;

  const formData = new FormData();
  for (const file of fileInput.files) formData.append("files", file);

  statusText.textContent = "Uploading...";
  const url = fileInput.closest("div.upload-container").dataset.url;

  try {
    const res = await fetch(url, {
      method: "POST",
      body: formData,
    });
    statusText.textContent = "Upload complete!";
    location.reload();
  } catch (err) {
    console.error("Upload failed:", err);
    statusText.textContent = "Network error.";
  } finally {
    fileInput.value = "";
  }
});
