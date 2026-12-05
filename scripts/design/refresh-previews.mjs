// Run test:experiences first. These are local development screens, never live-site evidence.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
const previews={tennis:'jiku-tennis',jiku:'jiku-fitness',form:'form-pickleball',baseball:'ar-baseball',slicer:'ar-slicer',asl:'asl-hero',orbitap:'arcade-runner','sports-empty':'bio-tactical'};
await mkdir('public/previews/development',{recursive:true});
for(const [source,target] of Object.entries(previews)){
 await sharp(`.artifacts/design/browser/${source}-1440.png`).webp({quality:86}).toFile(`public/previews/development/${target}.webp`);
}
