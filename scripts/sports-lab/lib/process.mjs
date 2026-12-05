import {spawn} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
export async function command(executable,args,{cwd,timeoutMs=300000,log,env}={}) {
  let output='',stdout='',stderr='';const started=Date.now();
  const result=await new Promise(resolve=>{
    const child=spawn(executable,args,{cwd,env:env?{...process.env,...env}:process.env,stdio:['ignore','pipe','pipe'],detached:process.platform!=='win32'});
    let timedOut=false,settled=false;
    const timer=setTimeout(()=>{timedOut=true;try{if(process.platform!=='win32')process.kill(-child.pid,'SIGKILL');else child.kill('SIGKILL');}catch{}},timeoutMs);
    const collect=data=>{output+=data.toString();if(output.length>4000000)output=output.slice(-4000000);};
    child.stdout.on('data',data=>{stdout+=data;collect(data);});child.stderr.on('data',data=>{stderr+=data;collect(data);});
    const done=r=>{if(settled)return;settled=true;clearTimeout(timer);resolve(r);};
    child.on('error',e=>done({passed:false,error:String(e),exitCode:null}));
    child.on('close',code=>done({passed:code===0&&!timedOut,exitCode:code,timedOut}));
  });
  if(log){await mkdir(path.dirname(log),{recursive:true});await writeFile(log,output);}
  return {...result,durationMs:Date.now()-started,output,stdout,stderr};
}
