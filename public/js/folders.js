document.querySelectorAll(".editable").forEach((element) => {
  const url = element.dataset.url;
  let original = element.textContent.trim();

  element.addEventListener("dblclick", () => {
    element.contentEditable = true;
    element.focus();
  });

  element.addEventListener("blur", async () => {
    element.contentEditable = false;
    const value = element.textContent.trim();

    if (!value || value === original) {
      element.textContent = original;
      return;
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      });

      if (!res.ok) throw new Error(await res.text());
      original = value;
    } catch (err) {
      element.textContent = original;
      element.classList.includes("folder")
        ? alert("Could not rename folder.")
        : alert("Could not rename file.");
    }
  });

  element.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      element.blur();
    } else if (e.key === "Escape") {
      element.textContent = original;
      element.blur();
    }
  });
});

document.querySelectorAll("div.folder.icon-wrapper").forEach((element) => {
  element.addEventListener("dblclick", async () => {
    window.location.href = element.dataset.url;
  });
});
