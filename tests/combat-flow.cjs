// Drive the real combat buttons when older regression flows need a win or a defeat.
exports.fight = async (page, outcome = 'win') => {
    for (let turn = 0; turn < 35; turn++) {
        const active = await page.evaluate(() => !!gameState.battle);
        if (!active) {
            await page.evaluate(() => { while (tutorialVisible) closeTutorial(); });
            return;
        }
        const button = page.locator(outcome === 'lose' ? '#combat-defend' : '#combat-attack');
        await button.click();
        await page.waitForTimeout(300);
    }
    throw new Error('Combat did not finish within 35 turns');
};
