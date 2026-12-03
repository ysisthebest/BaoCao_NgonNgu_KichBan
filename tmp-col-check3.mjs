export default async function run(page) {
  await page.waitForSelector("#product-table table");
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((r) => ({
      name: r.name,
      status: r.responseStatus || 0
    })).filter((r) => r.status >= 400 || r.status === 0)
  );

  await page.click("#btn-columns-modal");
  await page.waitForTimeout(200);
  const beforeCols = await page.evaluate(() =>
    [...document.querySelectorAll("#product-table thead th")].map((th) => th.innerText.trim())
  );
  await page.uncheck('#column-toggles input[value="Description"]');
  await page.waitForTimeout(600);
  const after = await page.evaluate(() => ({
    modalDisplay: getComputedStyle(document.getElementById("columns-dialog")).display,
    cols: [...document.querySelectorAll("#product-table thead th")].map((th) => th.innerText.trim()),
    saved: localStorage.getItem("product-columns")
  }));
  return { resources, beforeCols, after };
}
