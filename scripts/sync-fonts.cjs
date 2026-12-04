const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const dir=path.join(root,'shared/fonts');fs.mkdirSync(dir,{recursive:true});
for(const font of require('../shared/fonts.json'))for(const name of [font.regular,font.bold]){
 const publicFile=path.join(root,'web/public/fonts',name);
 if(fs.existsSync(publicFile))fs.copyFileSync(publicFile,path.join(dir,name));
 else if(fs.existsSync(path.join(dir,name)))fs.copyFileSync(path.join(dir,name),publicFile);
 else throw Error(`Missing font: ${name}`);
}
fs.writeFileSync(path.join(root,'web/styles/document-fonts.css'),require('../shared/fonts.json').flatMap(font=>[[font.regular,400],[font.bold,700]].map(([name,weight])=>`@font-face {font-family:"${font.family}";src:url("/fonts/${name}") format("truetype");font-style:normal;font-weight:${weight};font-display:swap;}`)).join('\n')+'\n');
for(const name of ['Tajawal-OFL.txt','Lateef-OFL.txt','lato-OFL.txt','LICENSE.txt'])fs.copyFileSync(path.join(root,'web/public/fonts',name),path.join(dir,name));
