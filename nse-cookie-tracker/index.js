const puppeteer = require('puppeteer-extra');
const fs = require('fs');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

async function fetchCookiesAndSave() {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        defaultViewport: null,
    });

    try {
        const page = await browser.newPage();

        // Set headers to simulate real browser
        await page.setUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36");
        await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8' });

        // Load the page and wait until no network activity
        await page.goto('https://www.nseindia.com', {
            waitUntil: 'networkidle2',
            timeout: 60000,
        });

        // ✅ Wait 3 seconds for JavaScript-set cookies
        await new Promise(resolve => setTimeout(resolve, 3000));

        const cookies = await page.cookies();
        const cookieString = cookies.map(c => `${c.name}=${c.value}`).join('; ');

        if (cookieString.length > 500) {
            fs.writeFileSync('nse-cookie.txt', cookieString, 'utf8');
            console.log('✅ Cookie saved. Length:', cookieString.length);
        } else {
            console.warn('⚠️ Cookie too short or not fully loaded. Length:', cookieString.length);
        }

    } catch (error) {
        console.error('❌ Error fetching cookie:', error);
    } finally {
        await browser.close();
    }
}

// Run every 30 seconds
setInterval(fetchCookiesAndSave, 30000);

// Also run immediately
fetchCookiesAndSave();
