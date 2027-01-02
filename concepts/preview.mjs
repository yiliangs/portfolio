// Local review only. Expose the portal and public portfolio media, never the repository.
import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {extname} from 'node:path';

const types={'.js':'text/javascript', '.html':'text/html', '.css':'text/css',
  '.png':'image/png', '.jpg':'image/jpeg', '.mp4':'video/mp4', '.pdf':'application/pdf',
  '.svg':'image/svg+xml', '.gif':'image/gif', '.webp':'image/webp', '.woff2':'font/woff2'};
const port=Number(process.env.PORT||8816);
const host='127.0.0.1:'+port;
const root=new URL('../',import.meta.url);
createServer((req,res)=>{
  if(req.headers.host!==host || !['GET','HEAD'].includes(req.method))return res.writeHead(403).end();
  const path=req.url.split('?')[0];
  if(path==='/')return res.writeHead(302,{Location:'/concepts/index.html#ascii'}).end();
  const rollFiles=['/index.html','/cv.html','/favicon.svg','/parchment.js','/src/text-rippling.js','/vendor/three-0.160.0.module.min.js'];
  if(!rollFiles.includes(path)&&!/^\/(?:concepts\/[a-z-]+\.(?:css|js|html)|assets\/[\w-]+\/[\w.-]+\.(?:png|jpg|gif|webp|svg|mp4|pdf|woff2))$/.test(path))
    return res.writeHead(404).end();
  const file=new URL('.'+path,root);
  const info=statSync(file,{throwIfNoEntry:false});
  if(!info?.isFile())return res.writeHead(404).end();
  const size=info.size;
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  const start=range?Number(range[1]):0;
  const end=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
  res.writeHead(range?206:200,{'Cache-Control':'no-store','Content-Type':types[extname(path)],
    'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cross-Origin-Resource-Policy':'same-origin'});
  if(req.method==='HEAD')return res.end();
  createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Portfolio preview at http://'+host+'/concepts/index.html#ascii'));
