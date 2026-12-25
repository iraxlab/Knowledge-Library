// node cover.js out.jpg "Title" "Author" "Sub" bg fg accent motif
const p=require('puppeteer-core');(async()=>{const [,,o,t,a,s,bg,fg,ac,m]=process.argv;
const M={rings:[...Array(7)].map((_,i)=>`<circle cx="283" cy="500" r="${30+i*22}" fill="none" stroke="${ac}" stroke-width="3"/>`).join(''),
sun:`<path d="M83 640a200 200 0 0 1 400 0z" fill="${ac}"/>`+[...Array(4)].map((_,i)=>`<rect x="83" y="${655+i*16}" width="400" height="5" fill="${ac}"/>`).join(''),
hand:`<path d="M283 420v230M205 480l78 60 78-60M205 580l78 60 78-60" stroke="${ac}" stroke-width="8" fill="none"/>`,
drop:`<path d="M283 420c70 100 100 140 100 185a100 100 0 0 1-200 0c0-45 30-85 100-185z" fill="none" stroke="${ac}" stroke-width="8"/>`,
none:''}[m]||'';
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const g=await b.newPage();await g.setViewport({width:566,height:800,deviceScaleFactor:1});
await g.setContent(`<body style="margin:0;width:566px;height:800px;background:${bg};color:${fg};font-family:Georgia,'DejaVu Serif',serif;position:relative"><svg style="position:absolute;inset:0" width="566" height="800">${M}<rect x="20" y="20" width="526" height="760" fill="none" stroke="${ac}" stroke-width="2"/></svg><div style="position:absolute;left:50px;right:50px;top:70px;text-align:center"><div style="font-size:${t.length>24?46:56}px;line-height:1.12;font-weight:bold">${t}</div><div style="font-size:20px;margin-top:20px;line-height:1.35">${s}</div></div><div style="position:absolute;left:0;right:0;bottom:45px;text-align:center;font-size:25px">${a}</div></body>`);
await g.screenshot({path:o,type:'jpeg',quality:88});await b.close()})()
