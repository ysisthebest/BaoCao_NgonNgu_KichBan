export default async function run(page) {
  await page.waitForSelector("#btn-columns-modal");
  const before = await page.evaluate(() => {
    const modal = document.getElementById("columns-dialog");
    const btn = document.getElementById("btn-columns-modal");
    const cs = modal ? getComputedStyle(modal) : null;
    return {
      hasModal: !!modal,
      inline: modal ? modal.getAttribute("style") : null,
      display: cs && cs.display,
      visibility: cs && cs.visibility,
      opacity: cs && cs.opacity,
      zIndex: cs && cs.zIndex,
      position: cs && cs.position,
      onclick: btn && btn.getAttribute("onclick"),
      fn: typeof window.openColumnsDialog
    };
  });

  await page.click("#btn-columns-modal");
  await page.waitForTimeout(400);

  const after = await page.evaluate(() => {
    const modal = document.getElementById("columns-dialog");
    const cs = getComputedStyle(modal);
    const rect = modal.getBoundingClientRect();
    const card = modal.querySelector(".custom-modal-card");
    const cardCs = card ? getComputedStyle(card) : null;
    const cardRect = card ? card.getBoundingClientRect() : null;
    const checks = [...modal.querySelectorAll("input[type=checkbox]")].map((el) => ({
      value: el.value,
      label: el.parentElement ? el.parentElement.innerText : ""
    }));
    return {
      inline: modal.getAttribute("style"),
      display: cs.display,
      visibility: cs.visibility,
      opacity: cs.opacity,
      zIndex: cs.zIndex,
      position: cs.position,
      rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
      cardDisplay: cardCs && cardCs.display,
      cardRect,
      checkCount: checks.length,
      checks,
      text: modal.innerText.slice(0, 400)
    };
  });

  return { before, after };
}
