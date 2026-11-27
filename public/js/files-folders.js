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

async function deleteItem(element) {
  const url = element.dataset.url;

  try {
    const res = await fetch(`${url}/delete`, {
      method: "POST",
    });
    console.log("response", res.status, res.ok);
    if (!res.ok) throw new Error(await res.text());
    (element.closest(".folder-container") ?? element).remove();
  } catch (err) {
    console.error("Delete failed:", err);
    element.style.transform = "";
    alert("Could not delete.");
  }
}

const deleteArea = document.querySelector(".delete-area");
const DRAG_THRESHOLD = 5;

document.querySelectorAll(".draggable").forEach((element) => {
  element.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".editable")) return; // don't drag from the name

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;

    const overDeleteArea = (x, y) => {
      const r = deleteArea.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };

    const onMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        dragging = true;
        element.classList.add("dragging");
      }

      element.style.transform = `translate(${dx}px, ${dy}px)`;
      deleteArea.classList.toggle(
        "active",
        overDeleteArea(e.clientX, e.clientY),
      );
    };

    const finish = async (e, cancelled) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      deleteArea.classList.remove("active");

      if (!dragging) return;
      element.classList.remove("dragging");

      const droppedOnDelete =
        !cancelled && overDeleteArea(e.clientX, e.clientY);

      if (
        droppedOnDelete &&
        window.confirm("Delete this? Folders will lose all their contents.")
      ) {
        await deleteItem(element);
      } else {
        element.style.transform = "";
      }
    };

    const onUp = (e) => finish(e, false);
    const onCancel = (e) => finish(e, true);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  });
});
