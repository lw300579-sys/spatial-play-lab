import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {files,readJSON,within} from './io.mjs';
export async function review(config,{port=0}={}) {
  const catalog=new Map();for(const file of await files(config.corpus))if(file.endsWith('.session.json')){const s=await readJSON(file);catalog.set(s.id,{file,session:s});}
  const ui=await readFile(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../ui/review.html'));
  const server=http.createServer(async(req,res)=>{
    try{
      if(req.method!=='GET'){res.writeHead(405);res.end();return;}
      const u=new URL(req.url,'http://localhost');res.setHeader('Cache-Control','no-store');
      if(u.pathname==='/'){res.setHeader('Content-Type','text/html');res.end(ui);return;}
      if(u.pathname==='/catalog'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify([...catalog.values()].map(({session:s})=>({id:s.id,sport:s.sport,kind:s.source.kind,split:s.split,review:s.annotations.status}))));return;}
      const item=catalog.get(u.searchParams.get('id'));if(!item){res.writeHead(404);res.end('Unknown session');return;}
      if(u.pathname==='/session'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(item.session));return;}
      if(u.pathname==='/media'&&item.session.source.mediaPath) {
        const file=await within(config.corpus,item.session.source.mediaPath),info=await stat(file);let a=0,b=info.size-1;
        const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);if(range){a=Number(range[1]);b=range[2]?Math.min(b,Number(range[2])):b;if(a>b||a>=info.size){res.writeHead(416);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${a}-${b}/${info.size}`);}
        res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Type','video/mp4');res.setHeader('Content-Length',b-a+1);createReadStream(file,{start:a,end:b}).pipe(res);return;
      }
      res.writeHead(404);res.end();
    }catch(e){res.writeHead(500);res.end(String(e));}
  });
  await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));console.log(`Review recordings locally: http://127.0.0.1:${server.address().port}`);return server;
}
