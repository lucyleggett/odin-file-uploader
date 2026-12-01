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
    console.log(res.body);
    statusText.textContent = "Upload complete!";
    location.reload();
  } catch (err) {
    console.error("Upload failed:", err);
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

const uploadArea = document.querySelector(".folders-container");
uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("active");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("active");
});

uploadArea.addEventListener("drop", async (e) => {
  e.preventDefault();
  uploadArea.classList.remove("active");

  const formData = new FormData();
  for (const file of e.dataTransfer.files) formData.append("files", file);

  await uploadFiles(formData);
});
