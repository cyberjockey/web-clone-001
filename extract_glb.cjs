const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    page.on('request', request => {
        const url = request.url();
        if (url.includes('.glb')) {
            console.log("FOUND GLB:", url);
        }
    });
    await page.goto('https://studiodialect.com/', { waitUntil: 'networkidle2' });

    // scroll to bottom to trigger lazy loading of footer 3d model
    await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
    });

    await new Promise(r => setTimeout(r, 5000));
    await browser.close();
})();
