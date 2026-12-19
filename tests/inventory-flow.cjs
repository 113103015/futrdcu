// Open the existing three-layer inventory at the story-item list, without reading anything.
exports.openStoryItems = async page => {
    await page.locator('#inventory-btn').click();
    await page.getByRole('button', { name: /^✦ 重要劇情道具 \(/ }).click();
};
