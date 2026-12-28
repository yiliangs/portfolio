import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { works } from './research.mjs';

const origin = 'https://' + readFileSync('CNAME','utf8').trim();
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const author = { '@type':'Person', name:'Yiliang Shao', url:origin+'/', sameAs:['https://orcid.org/0009-0005-2472-4585','https://github.com/yiliangs'] };
const tag = (name, content) => `<meta name="${name}" content="${esc(content)}">`;
const link = ([name,url]) => `<a href="${esc(url)}">${esc(name)}</a>`;
const about = 'Papers, datasets and research software by Yiliang Shao on residential floor plans, façade modeling, architectural AI and timber structures.';

function head(title, summary, path, data, image) {
  const url = origin + path;
  return `<title>${esc(title)}</title>
<link rel="canonical" href="${url}">
${tag('description',summary)}
<meta property="og:type" content="${data['@type']==='ScholarlyArticle'?'article':'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:url" content="${url}">
${image ? '<meta property="og:image" content="'+origin+image+'">' : ''}
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',url,...data}).replaceAll('<','\\u003c')}</script>`;
}

function page(meta, body) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${meta}
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/research/style.css">
</head><body>
<header><a href="/">Yiliang Shao</a><a href="/research/">Research index</a></header>
<main>${body}</main>
<footer><a href="/cv.html">Curriculum vitae</a><a href="${author.sameAs[0]}">ORCID</a><a href="${author.sameAs[1]}">GitHub</a></footer>
</body></html>\n`;
}

function resolveWork(work, publications) {
  const entry = {...work, path:'/research/'+work.slug+'/'};
  if (work.paper) {
    const matches = publications.filter(p=>p.title.startsWith(work.paper));
    if (matches.length!==1) throw Error('Check the CV title for '+work.slug);
    entry.title = matches[0].title;
    entry.year = matches[0].year;
    if (!work.pdf) {
      const folder = 'assets/'+work.slug+'/';
      const files = readdirSync(folder).filter(f=>f.endsWith('.pdf'));
      if (files.length!==1) throw Error('Expected one paper in '+folder);
      entry.pdf = '/'+folder+files[0];
    }
  }
  return entry;
}

function article(w, related) {
  const image = w.image && '/assets/'+w.slug+'/'+w.image;
  const pdf = w.pdf && new URL(w.pdf,origin).href;
  const data = {
    '@type': w.paper ? 'ScholarlyArticle' : 'Dataset', name:w.title,
    author:w.authors.map(name=>name===author.name ? author : {'@type':'Person',name}),
    description:w.summary, identifier:w.doi, image:image && origin+image,
    ...(pdf ? {encoding:{'@type':'MediaObject',contentUrl:pdf,encodingFormat:'application/pdf'}} : {}),
    ...(w.slug==='resibench' ? {version:'1.0.0',creator:w.authors.map(name=>({'@type':'Person',name}))} : {}),
    inLanguage:'en',
    sameAs:w.doi ? 'https://doi.org/'+w.doi : undefined,
    subjectOf:w.links.map(([name,url])=>({'@type':'WebPage',name,url}))
  };
  const metadata = [head(w.title+' | Yiliang Shao',w.summary,w.path,data,image)];
  if (w.paper) {
    metadata.push(tag('citation_title',w.title), ...w.authors.map(a=>tag('citation_author',a)),
      tag('citation_date',w.year),tag('citation_pdf_url',pdf));
    if(w.doi) metadata.push(tag('citation_doi',w.doi));
  }
  const resources = w.pdf ? [[w.slug==='floor-types'?'Submission PDF':'Paper PDF',w.pdf],...w.links] : [...w.links];
  resources.push(['BibTeX',w.path+'cite.bib']);
  const key = w.doi ? 'https://doi.org/'+w.doi : w.slug==='floorcheck' ? w.links[0][1] : origin+w.path;
  return page(metadata.join('\n'),`<article>
<p class="meta">${esc(w.status)} · ${w.year}</p>
<h1>${esc(w.title)}</h1>
<p class="by">${w.authors.join(' · ')}</p>
<nav aria-label="Research resources">${resources.map(link).join('\n')}</nav>
<h2>${esc(w.question)}</h2>
<p>${esc(w.summary)}</p>
<p>${esc(w.finding)}</p>
${image ? '<img src="'+image+'" alt="'+esc(w.alt)+'">' : ''}
<p>${esc(w.use)}</p>
<aside><h3>Citation</h3><p>${w.authors.join(', ')} (${w.year}). <cite>${esc(w.title)}</cite>. ${esc(w.status)}. ${link([key,key])}</p></aside>
</article><p class="next">Related research · ${link([related.title,related.path])}</p>`);
}

export function buildResearch() {
  const {publications} = JSON.parse(readFileSync('cv.json','utf8'));
  const entries = works.map(w=>resolveWork(w,publications));
  const index = '/research/';
  const listing = entries.map(w=>`<li><span class="meta">${esc(w.label)} · ${w.year}</span>
<h2>${link([w.title,w.path])}</h2><p>${esc(w.question)}</p></li>`).join('\n');
  const intro = '<h1>Architectural computing</h1><p class="lead">'+about+'</p>';
  const meta = head('Architectural computing research | Yiliang Shao',about,index,{
    '@type':'CollectionPage',name:'Architectural computing',author,
    hasPart:entries.map(w=>({'@type':w.paper?'ScholarlyArticle':'Dataset',name:w.title,url:origin+w.path}))
  });
  mkdirSync('research',{recursive:true});
  writeFileSync('research/index.html',page(meta,intro+'<ol>'+listing+'</ol>'+
    '<aside><h3>Grasshopper tools</h3><p><a href="https://www.food4rhino.com/en/app/flywheel">Flywheel on Food4Rhino</a> includes tools for building massing, populating models and organizing data in Grasshopper.</p></aside>'));
  for (const w of entries) {
    const dir = w.path.slice(1);
    mkdirSync(dir,{recursive:true});
    writeFileSync(dir+'index.html',article(w,entries.find(p=>p.slug===w.related)));
    const citation = {
      title:'{'+w.title+'}', author:w.authors.join(' and '), year:w.year, note:w.status,
      ...(w.doi ? {doi:w.doi} : {}),
      url:w.doi ? 'https://doi.org/'+w.doi : w.links.find(([,u])=>u.startsWith('https://arxiv.org/abs/'))?.[1] || origin+w.path
    };
    const fields = Object.entries(citation).map(([name,value])=>'  '+name+' = {'+value+'}');
    writeFileSync(dir+'cite.bib', '@misc{'+w.authors[0].split(' ').at(-1)+w.year+w.slug+',\n'+fields.join(',\n')+'\n}\n');
  }
  const paths = ['/',index,...entries.map(w=>w.path)];
  writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    paths.map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
  writeFileSync('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
  return {
    head:head('Yiliang Shao | Architectural computing',about,'/',{'@type':'ProfilePage',mainEntity:author}),
    fallback:'<main class="reading"><div class="river-mast"><h1 class="river-name">Yiliang Shao</h1></div>'+
      '<div class="river-fallback"><a href="/research/">Research papers, software and datasets</a><ul>'+
      entries.map(w=>'<li>'+link([w.title,w.path])+'</li>').join('')+'</ul></div></main>'
  };
}
