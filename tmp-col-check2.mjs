export default async function run(page) {
  await page.waitForSelector("#btn-columns-modal");
  await page.waitForTimeout(800);

  const ancestors = await page.evaluate(() => {
    const modal = document.getElementById("columns-dialog");
    const chain = [];
    let el = modal;
    while (el) {
      const cs = getComputedStyle(el);
      chain.push({
        tag: el.tagName,
        id: el.id || "",
        cls: el.className && String(el.className).slice(0, 80),
        transform: cs.transform,
        filter: cs.filter,
        perspective: cs.perspective,
        contain: cs.contain,
        willChange: cs.willChange,
        overflow: cs.overflow,
        position: cs.position
      });
      el = el.parentElement;
    }
    return chain;
  });

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(200);
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.click("#btn-columns-modal");
  await page.waitForTimeout(300);

  const after = await page.evaluate(() => {
    const modal = document.getElementById("columns-dialog");
    const rect = modal.getBoundingClientRect();
    const card = modal.querySelector(".custom-modal-card").getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      innerHeight: window.innerHeight,
      display: getComputedStyle(modal).display,
      modal: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
      card: { x: card.x, y: card.y, w: card.width, h: card.height },
      inView: card.top >= 0 && card.bottom <= window.innerHeight
    };
  });

  const failed = [];
  page.on("response", () => {});
  return { scrollY, ancestors, after };
}
