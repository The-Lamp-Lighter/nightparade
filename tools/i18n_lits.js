const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs');
const out=[];
for(const f of process.argv.slice(2)){
  let s=fs.readFileSync(f,'utf8');
  if(f.endsWith('.html')){const m=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).filter(x=>!x.includes('/*THREE*/'));s=m.join('\n;\n').replace('/*I18N*/','').replace(/\/\*ASSETS\*\/|\/\*SFX\*\//g,'0').replace('/*ADV*/','');}
  let ast;try{ast=acorn.parse(s,{ecmaVersion:'latest',allowReturnOutsideFunction:true})}catch(e){console.error(f,e.message);continue}
  walk.full(ast,n=>{
    if(n.type==='Literal'&&typeof n.value==='string')out.push(n.value);
    else if(n.type==='TemplateLiteral')for(const q of n.quasis)out.push((q.value.cooked??q.value.raw));
  });
}
process.stdout.write(JSON.stringify(out));
