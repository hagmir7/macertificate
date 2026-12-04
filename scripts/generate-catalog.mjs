import {mkdirSync,writeFileSync} from 'node:fs';
const fields=[['title',25,34,247,20,700,'primary'],['subtitle',25,59,247,8,400,'text'],['recipient',25,79,247,24,400,'primary'],['message',40,107,217,9,400,'text'],['issuer',37,155,90,9,700,'text'],['date',170,155,90,9,400,'text']].map(([key,x,y,w,size,weight,color])=>({key,x,y,w,size,weight,color,align:'center'}));
const styles=[['classic','Classic Gold','#a07836'],['modern','Modern Sage','#477565'],['minimal','Quiet Ink','#344b62'],['botanical','Rose & Paper','#a95e73']];
const types=['appreciation','excellence','participation','graduation','attendance','achievement'];
const catalog=types.flatMap(tool=>styles.map(([style,name,primary])=>({slug:`${tool}-${style}`,category:'certificates',tool,type:'free',style,name:`${name}`,page:{size:'A4',orientation:'landscape'},theme:{primary,text:'#344039'},fields})));
for(const [tool,name,rows,columns] of [['weekly','Weekly Planner',8,7],['monthly','Monthly Planner',6,7],['school','School Timetable',9,6]])catalog.push({slug:`${tool}-sage`,category:tool==='school'?'timetables':'planners',tool,type:'grid',style:'modern',name,page:{size:'A4',orientation:'landscape'},theme:{primary:'#477565',text:'#344039'},fields,grid:{rows,columns}});
mkdirSync('shared',{recursive:true});writeFileSync('shared/templates.json',JSON.stringify(catalog,null,2)+'\n');
