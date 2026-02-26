const fs = require('fs');
const path = require('path');

const files = [
    'src/data.json',
    'src/pages/Home.jsx',
    'src/components/HeroCylinder.jsx',
    'src/components/FooterFigure.jsx'
];

files.forEach(f => {
    let p = path.join(__dirname, f);
    if (!fs.existsSync(p)) return;
    let content = fs.readFileSync(p, 'utf8');

    // Reverse the bad replacement: `/assets/z4rfkkmu.jpg` -> `https://cdn.sanity.io/files/z4rfkkmu`
    // OR `https://cdn.sanity.io/images/z4rfkkmu` depending on the file
    // The previous script turned BOTH instances into `/assets/z4rfkkmu.jpg`

    // First convert all `/assets/z4rfkkmu.jpg` -> `https://cdn.sanity.io/files/z4rfkkmu` temporarily
    content = content.replace(/\/assets\/z4rfkkmu\.jpg/g, 'https://cdn.sanity.io/files/z4rfkkmu');

    // Now any `.jpg`, `.png`, `.webp`, `.svg` needs to be mapped to `images` not `files`
    content = content.replace(/https:\/\/cdn\.sanity\.io\/files\/z4rfkkmu\/production\/([^"'\s]+?\.(jpg|png|webp|svg|jpeg))/g, 'https://cdn.sanity.io/images/z4rfkkmu/production/$1');

    // Images sometimes don't have extensions in sanity CDN URLs until the query param?
    // Actually Sanity image URLs DO have extensions in the slug: `filename-512x512.jpg`
    // Let's verify: In data.json, we saw "https://cdn.sanity.io/images/z4rfkkmu/production/195250563f03d6423593b63f7e35ba5d30964671-568x568.jpg". Yes, they do have extensions!

    // Are there any URLs with NO extension that is an image?
    // Let's also replace `images` if it has `?w=` or `?fm=`
    content = content.replace(/https:\/\/cdn\.sanity\.io\/files\/z4rfkkmu\/production\/([^"'\s]+?\?.*)/g, 'https://cdn.sanity.io/images/z4rfkkmu/production/$1');

    fs.writeFileSync(p, content, 'utf8');
    console.log(`Repaired ${f}`);
});
