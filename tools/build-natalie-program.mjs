// Run with Node 24 and an installed Natalie web checkout. Pass its web directory
// as the optional first argument. No changes are made to that checkout.
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';

const base=fileURLToPath(new URL('../',import.meta.url));
const web=resolve(process.argv[2]||join(base,'../natalie/web'));
const require=createRequire(join(web,'package.json'));
const {build}=await import(pathToFileURL(require.resolve('vite')));
const entry=join(web,'src/portfolio-program.tsx').replaceAll('\\','/');
const program=`
import {createRoot} from 'react-dom/client'
import './tokens.css'
import StackWizard from './stackmix/engine/StackWizard'
import {getState,set2} from './stackmix/engine/store'
const root=document.querySelector('#root')
createRoot(root).render(<StackWizard/>)
new ResizeObserver(()=>{
  parent.postMessage({type:'natalie-program-size',height:Math.ceil(root.getBoundingClientRect().height)+64},'*')
}).observe(root)

// Keep the app's drag behavior and offer single-unit arrow keys in the article.
function describe(){
  const rows=getState().snap.step2.rows
  root.querySelectorAll('.apu').forEach((track,i)=>{
    const row=rows[i], knob=track.querySelector('.knob')
    const props={role:'slider',tabindex:'0','aria-label':row.name+' area in square meters',
      'aria-valuemin':row.min,'aria-valuemax':row.max,'aria-valuenow':row.areaPerUnit}
    for(const [key,val] of Object.entries(props))knob.setAttribute(key,val)
  })
  root.querySelectorAll('.cstep input').forEach((el,i)=>el.setAttribute('aria-label',rows[i].name+' count'))
  root.querySelectorAll('.ptype input').forEach((el,i)=>el.setAttribute('aria-label','Unit type '+(i+1)))
  root.querySelector('.tin')?.setAttribute('aria-label','Target net floor area')
}
new MutationObserver(describe).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['value']})
root.addEventListener('keydown',e=>{
  if(!e.target.matches('.apu .knob'))return
  const i=[...root.querySelectorAll('.apu .knob')].indexOf(e.target)
  const rows=getState().snap.step2.rows, row=rows[i]
  const next={ArrowLeft:row.areaPerUnit-1,ArrowDown:row.areaPerUnit-1,ArrowRight:row.areaPerUnit+1,ArrowUp:row.areaPerUnit+1,Home:row.min,End:row.max}[e.key]
  if(next===undefined)return
  e.preventDefault()
  set2({rows:rows.map((r,j)=>i===j?{...r,areaPerUnit:Math.max(r.min,Math.min(r.max,next))}:r)})
})
`;
const bundle=await build({
  root:web,configFile:false,publicDir:false,logLevel:'error',
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{
    name:'article-program',enforce:'pre',
    resolveId(id){
      if(id.endsWith('portfolio-program.tsx'))return entry;
      if(id==='./StackingStep')return '\0no-host-step';
    },
    load(id){
      if(id.endsWith('portfolio-program.tsx'))return program;
      if(id==='\0no-host-step')return 'export default function StackingStep(){return null}';
    },
    transform(code,id){
      // Use an installed Helvetica face. Keep desktop OTF files out of the portfolio.
      if(!id.endsWith('.css'))return;
      return code.replace(/url\('[^']*HELVETICANEUELTSTD-([A-Z]+)\.OTF'\) format\('opentype'\)/g,
        (_,face)=>"local('HelveticaNeueLTStd-"+face[0]+face[1].toLowerCase()+"'),local('Helvetica Neue'),local('Arial')");
    }
  }],
  build:{write:false,assetsInlineLimit:Infinity,cssCodeSplit:false,minify:true,
    lib:{entry,formats:['iife'],name:'ProgramExample'}}
});
const {output}=Array.isArray(bundle)?bundle[0]:bundle;
const script=output.find(f=>f.type==='chunk').code;
const css=output.find(f=>f.fileName.endsWith('.css')).source;
if(/webview|stackGeometry|postIntent|stackGenerate|stackSolve|apiKey/i.test(script)||/opentype|\.otf/i.test(css))
  throw Error('Unexpected host dependency or desktop font in article build');
const read=file=>readFileSync(join(web,file),'utf8');
const notices=['node_modules/react/LICENSE','node_modules/react-dom/LICENSE','node_modules/scheduler/LICENSE',
  'src/fonts/Archivo-LICENSE.txt','src/fonts/GeistMono-LICENSE.txt'].map(read).join('\n');
const html=`<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:">
<title>Natalie · Unit Stack · Program</title>
<!--${notices.replaceAll('--','- -')}-->
<style>${css}
html,body{height:auto;background:transparent;overflow:hidden}
body{padding:32px;width:856px;min-height:0}
.ptype input{font-weight:500}
#root{height:auto;border:1px solid var(--popup-border);border-radius:var(--card-radius);box-shadow:var(--card-shadow);overflow:hidden;background:var(--bg-popup)}
.win{border:0;box-shadow:none;border-radius:0}
.win-head{padding-block:13px}
.win-body{overflow:visible}
.knob:focus-visible{outline:2px solid white;outline-offset:2px}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style>
<div id="root"></div><script>${script.replaceAll('</script','<\\/script')}</script></html>`;
writeFileSync(join(base,'concepts/natalie-program.html'),html);
console.log('Program example built',html.length);
