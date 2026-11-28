/*
 * Certificates
 *
 * Put the images (jpg, png or webp) in the assets/ folder, then add one line
 * for each of them below. The first line of a list is the front of the stack.
 * A field with an empty list shows nothing.
 *
 * Example:
 *   math: [
 *     { file: "assets/math-county-10.jpg", caption: "National Mathematics Olympiad, 1st Prize" },
 *   ],
 */
const CERTIFICATES = {
  math: [],
  coding: [],
  quantum: [],
  physics: [],
  chess: [],
};

(() => {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  const viewer = document.getElementById("viewer");
  const image = document.getElementById("viewer-image");
  const caption = document.getElementById("viewer-caption");
  let current = null;

  function drawStack(stack) {
    stack.button.replaceChildren(
      ...stack.items.slice(0, 3).map((item) => {
        const thumb = document.createElement("img");
        thumb.src = item.file;
        thumb.alt = item.caption;
        thumb.loading = "lazy";
        return thumb;
      })
    );
  }

  function show() {
    const item = current.stack.items[current.index];
    const total = current.stack.items.length;
    image.src = item.file;
    image.alt = item.caption;
    caption.textContent = `${item.caption} (${current.index + 1} of ${total})`;
    viewer.querySelectorAll("[data-move]").forEach((b) => { b.hidden = total < 2; });
  }

  function move(step) {
    const total = current.stack.items.length;
    current.index = (current.index + step + total) % total;
    show();
  }

  document.querySelectorAll(".certificates").forEach((box) => {
    const items = [...(CERTIFICATES[box.dataset.field] || [])];
    if (!items.length) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "stack";
    button.setAttribute("aria-label", `View ${box.dataset.field} certificates`);

    const hint = document.createElement("p");
    hint.className = "muted";
    hint.textContent = "Select to view certificates";

    const stack = { button, items };
    button.addEventListener("click", () => {
      current = { stack, index: 0 };
      show();
      viewer.showModal();
    });

    drawStack(stack);
    box.append(button, hint);
    box.hidden = false;
  });

  viewer.querySelectorAll("[data-move]").forEach((b) => {
    b.addEventListener("click", () => move(Number(b.dataset.move)));
  });
  viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  });

  // The last certificate viewed moves to the front of its stack.
  viewer.addEventListener("close", () => {
    const { stack, index } = current;
    stack.items.push(...stack.items.splice(0, index));
    drawStack(stack);
  });
})();
