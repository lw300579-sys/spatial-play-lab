import { readFile, mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const manifest = JSON.parse(await readFile('docs/design/product-art-manifest.json', 'utf8'));
await mkdir('public/product-art', {recursive:true});
for (const entry of manifest) {
  const source = entry.output.match(/as (\/[^\n]+\.png) by default/)[1];
  await sharp(source).resize({width:1440,withoutEnlargement:true}).webp({quality:84,effort:6}).toFile(`public/product-art/${entry.key}.webp`);
}
const names = {'jiku-tennis':'tennis','jiku-fitness':'boxing','form-pickleball':'form','ar-baseball':'baseball','ar-slicer':'slicer','asl-hero':'asl','arcade-runner':'orbitap','bio-tactical':'sports'};
const alt = {tennis:'Illustration of a tennis racket and lime ball over a green court',boxing:'Illustration of coral boxing gloves facing cream training mitts',form:'Illustration of a pickleball paddle and orange ball',baseball:'Illustration of a stitched baseball and wooden bat over a diamond',slicer:'Illustration of sliced citrus and watermelon in motion',asl:'Illustration of an open clay hand beside a practice notebook',orbitap:'Illustration of orbiting balls sweeping through coral arches',sports:'Illustration of a court connected to spatial replay panels'};
let games = await readFile('src/data/games.ts','utf8');
games = games.replace('caption?: string;\n    src:', 'caption?: string;\n    screenshot?: string;\n    src:');
for (const [id,key] of Object.entries(names)) {
  games = games.replace(new RegExp(`src: "/previews/development/${id}\\.webp",\\n      caption: "[^"]*",\\n      alt: "[^"]*",\\n      aspectRatio: "[^"]*"`),`src: "/product-art/${key}.webp",\n      screenshot: "/previews/development/${id}.webp",\n      caption: "Product illustration",\n      alt: "${alt[key]}",\n      aspectRatio: "3/2"`);
}
await writeFile('src/data/games.ts',games);
let viewer = await readFile('src/components/hero/product-viewer.tsx','utf8');
for(const [id,key] of Object.entries(names)) viewer=viewer.replaceAll(`/previews/development/${id}.webp`,`/product-art/${key}.webp`);
viewer=viewer.replace('AR Baseball rival and play menu',alt.baseball).replace('Jiku camera setup and positioning guide',alt.boxing).replace('Sports film room empty-state development preview',alt.sports).replace('className="object-contain"','className="object-cover"').replace('Local design preview /','Product illustration /');
await writeFile('src/components/hero/product-viewer.tsx',viewer);
let card=await readFile('src/components/game-card/game-card.tsx','utf8');
card=card.replace('className="object-contain"','className="object-cover"');
card=card.replace('{proof && <>','{project.preview.screenshot && <a className="project-capture-link" href={project.preview.screenshot} target="_blank" rel="noopener noreferrer">View actual app screenshot ↗</a>}\n          {proof && <>');
await writeFile('src/components/game-card/game-card.tsx',card);
// Case studies keep their real screenshots. Only the editorial index uses artwork.
let flagships=await readFile('src/components/flagships/flagship-showcase.tsx','utf8');
flagships=flagships.replace('src={caseStudy.preview.src}', 'src={caseStudy.slug === "jiku" ? "/product-art/boxing.webp" : caseStudy.slug === "ar-baseball" ? "/product-art/baseball.webp" : "/product-art/sports.webp"}').replace('alt={caseStudy.preview.alt}', 'alt={`Product illustration for ${caseStudy.title}`}').replace('className="object-contain"','className="object-cover"').replace('· Design preview','· Illustration');
await writeFile('src/components/flagships/flagship-showcase.tsx',flagships);
let css=await readFile('src/app/globals.css','utf8');
css=css.replace('.viewer-image { position: relative; aspect-ratio: 16/11;', '.viewer-image { position: relative; aspect-ratio: 3/2;');
css+='\n.project-capture-link { display: inline-block; padding: 12px 0; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }\n';
await writeFile('src/app/globals.css',css);
