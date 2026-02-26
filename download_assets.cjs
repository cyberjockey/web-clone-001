const fs = require('fs');
const https = require('https');
const path = require('path');
const { URL } = require('url');

const targetDir = path.join(__dirname, 'public', 'assets');

if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        if (fs.existsSync(dest)) return resolve(dest); // Skip if exists
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                // Handle redirect just in case
                return downloadFile(response.headers.location, dest).then(resolve).catch(reject);
            }
            if (response.statusCode !== 200) {
                return reject(new Error(`Status ${response.statusCode}`));
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => { });
            reject(err);
        });
    });
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    // Match up to quotes, spaces, or closing parenthesis
    const regex = /https:\/\/cdn\.sanity\.io\/(images|files)\/[^"'\s)]+/g;
    const matches = content.match(regex);
    if (!matches) return;

    const uniqueUrls = [...new Set(matches)];

    for (let url of uniqueUrls) {
        // sometimes URL has trailing `)` if it wasn't caught correctly, but we excluded it.
        try {
            const urlObj = new URL(url);
            let filename = path.basename(urlObj.pathname);

            if (!filename.includes('.')) {
                let fm = urlObj.searchParams.get('fm') || 'jpg';
                filename += `.${fm}`;
            }

            const destPath = path.join(targetDir, filename);
            console.log(`Downloading ${filename}`);
            await downloadFile(url, destPath);

            // Replace globally
            const urlRegex = new RegExp(escapeRegExp(url), 'g');
            content = content.replace(urlRegex, `/assets/${filename}`);

        } catch (e) {
            console.error(`Failed to download ${url}: ${e.message}`);
        }
    }

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated assets in ${filePath}`);
}

async function main() {
    const filesToProcess = [
        path.join(__dirname, 'src', 'data.json'),
        path.join(__dirname, 'src', 'pages', 'Home.jsx'),
        path.join(__dirname, 'src', 'components', 'HeroCylinder.jsx'),
        path.join(__dirname, 'src', 'components', 'FooterFigure.jsx')
    ];

    for (const file of filesToProcess) {
        if (fs.existsSync(file)) {
            await processFile(file);
        }
    }
}

main().catch(console.error);
