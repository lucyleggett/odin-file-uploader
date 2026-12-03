const statusInfo = document.getElementById("status");

const formatBytes = (n) => {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let i = -1;
  do {
    n /= 1024;
    i++;
  } while (n >= 1024 && i < units.length - 1);
  return `${n.toFixed(1)} ${units[i]}`;
};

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
        ? (statusInfo.textContent = "Could not rename folder")
        : (statusInfo.textContent = "Could not rename file");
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

document.querySelectorAll(".can-open").forEach((element) => {
  element.addEventListener("dblclick", (e) => {
    if (e.target.closest(".editable")) return;

    window.location.href = element.dataset.openurl;
  });
});

async function deleteItem(element) {
  const url = element.dataset.deleteurl;
  statusInfo.textContent = "Deleting...";

  try {
    const res = await fetch(url, {
      method: "POST",
    });
    if (!res.ok) throw new Error(await res.text());
    (element.closest(".folder-container") ?? element).remove();
    statusInfo.textContent = "Successfully deleted";
    setTimeout(() => {
      statusInfo.textContent = "";
    }, 1000);
  } catch (err) {
    console.error("Delete failed:", err);
    element.style.transform = "";
    statusInfo.textContent = "Delete failed";
  }
}

const deleteArea = document.querySelector(".delete.button");
const DRAG_THRESHOLD = 5;
let justDragged = false;

document.querySelectorAll(".draggable").forEach((element) => {
  element.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".editable")) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;

    const overDeleteArea = (x, y) => {
      const r = deleteArea.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };

    const NEAR_RADIUS = 200;
    const MIN_SCALE = 0.4;

    const scaleFor = (x, y) => {
      const r = deleteArea.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(x - cx, y - cy);

      if (dist >= NEAR_RADIUS) return 1;
      const t = dist / NEAR_RADIUS;
      return MIN_SCALE + (1 - MIN_SCALE) * t;
    };

    const onMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        dragging = true;
        element.classList.add("dragging");
        deleteArea.classList.toggle("active");
      }

      const scale = scaleFor(e.clientX, e.clientY);
      const box = element.getBoundingClientRect();
      element.style.transformOrigin = `${e.clientX - box.left}px ${e.clientY - box.top}px`;
      element.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;

      deleteArea.classList.toggle(overDeleteArea(e.clientX, e.clientY));
    };

    const finish = async (e, cancelled) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      deleteArea.classList.remove("active");

      if (!dragging) return;
      element.classList.remove("dragging");

      justDragged = true;
      setTimeout(() => (justDragged = false), 0);

      const droppedOnDelete =
        !cancelled && overDeleteArea(e.clientX, e.clientY);

      if (
        droppedOnDelete &&
        window.confirm("Delete this? Folders will lose all their contents.")
      ) {
        await deleteItem(element);
      } else {
        element.classList.add("returning");
        element.style.transform = "";
        element.style.transformOrigin = "";
        element.addEventListener(
          "transitionend",
          () => element.classList.remove("returning"),
          { once: true },
        );
      }
    };

    const onUp = (e) => finish(e, false);
    const onCancel = (e) => finish(e, true);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  });
});

document.querySelectorAll(".file-container").forEach((element) => {
  element.addEventListener("click", async (e) => {
    if (e.button !== 0 || e.target.closest(".editable")) return;
    if (justDragged) {
      justDragged = false;
      return;
    }

    const infoMenu = document.querySelector("#file-info");

    const fileEl = e.target.closest(".file-wrapper");
    if (!fileEl) return;

    const { name, resourcetype, filetype, size, created, cloudinaryurl } =
      fileEl.dataset;

    const rootName = name.split(".")[0];
    const date = new Date(created);
    const createdDateTime = date.toLocaleTimeString([], {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    infoMenu.querySelector(".info-name").textContent = name;
    infoMenu.querySelector(".info-type").textContent = filetype;
    infoMenu.querySelector(".info-size").textContent = formatBytes(size);
    infoMenu.querySelector(".info-created").textContent = createdDateTime;
    infoMenu.querySelector(".download").href =
      `https://res.cloudinary.com/vi92lf1o/${resourcetype}/fetch/fl_attachment:${rootName}/${cloudinaryurl}`;
    infoMenu.hidden = false;
  });
});

document.querySelector("#file-info .close").addEventListener("click", (e) => {
  e.preventDefault();

  const infoMenu = document.querySelector("#file-info");
  infoMenu.hidden = true;
});
