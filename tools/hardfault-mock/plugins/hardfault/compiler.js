// Only called from the editor's Run buttons. No local identifiers in either request.
const godbolt = (() => {
  let selected;
  const passMarker = 'Passed: empty, full, FIFO order, wraparound and repeated reuse';
  async function request(path, signal, body) {
    const response = await fetch('https://godbolt.org/api/' + path, {
      method:body ? 'POST' : 'GET', signal, credentials:'omit',
      referrerPolicy:'no-referrer',redirect:'error',
      headers:{Accept:'application/json', ...(body ? {'Content-Type':'application/json'} : {})},
      body:body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
      if(response.status === 404) selected=undefined;
      if(response.status>=500){
        const err=new Error('Godbolt returned HTTP '+response.status);
        err.status=response.status;
        throw err;
      }
      throw new Error(response.status === 429 ? 'Godbolt is busy. Try again in a minute.' :
        'Godbolt returned HTTP '+response.status+'. Try again or download the tests.');
    }
    return response.json();
  }
  function lines(rows){
    return Array.isArray(rows) ? rows.map(r=>String(r.text ?? '').replace(/\x1b\[[0-9;]*[a-zA-Z]/g,'')).join('\n') : '';
  }
  function diagnostics(r){
    return [lines(r?.stdout),lines(r?.stderr)].filter(Boolean).join('\n');
  }
  function report(r,mode,compiler){
    const run=r?.execResult;
    const build=run?.buildResult;
    const log=[...new Set([diagnostics(r),diagnostics(build)].filter(Boolean))].join('\n');
    const failed=r?.code!==0 || (build && build.code!==0);
    const executed=!failed && run && run.didExecute!==false && Number.isInteger(run.code);
    const exit=executed ? run.code : null;
    let status;
    if (!Number.isInteger(r?.code)) status='service error';
    else if(failed) status='build error';
    else if(!executed) status='not run';
    else if(mode==='program') status='finished';
    else if(exit!==0) status='failed';
    else status=lines(run.stdout).split('\n').some(s=>s.trim()===passMarker) ? 'passed' : 'finished';
    const blocks=[diagnostics(run),log];
    if(status==='finished' && mode==='tests') blocks.unshift('No test completion message. The checks could not be verified.');
    if(status==='not run') blocks.unshift('Godbolt did not confirm execution. Check for a main function.');
    if(status==='service error') blocks.unshift('Unexpected response from Godbolt.');
    let output=blocks.filter(Boolean).join('\n\n') || (executed?'The program printed nothing.':'No diagnostics returned.');
    if(output.length>12000)output=output.slice(0,11970)+'\n[Output truncated]';
    return {mode,compiler,status,exit,output};
  }
  async function run(source,mode,signal){
    if(!selected){
      const list=await request('compilers/c?fields=id,name,supportsExecute',signal);
      const gcc=list.filter(c=>/^cg\d+$/.test(c.id) && c.supportsExecute!==false);
      selected=gcc.find(c=>c.id==='cg132') || gcc.sort((a,b)=>b.name.localeCompare(a.name,'en',{numeric:true}))[0];
      if(!selected) throw Error('Godbolt has no compatible C compiler available right now.');
    }
    const compiler=selected;
    const data=await request('compiler/'+compiler.id+'/compile', signal, {
      source,lang:'c',allowStoreCodeDebug:false,
      options:{userArguments:'-std=c11 -Wall -Wextra -O0'+(mode==='tests'?' -Wno-unused-parameter':''),
        compilerOptions:{skipAsm:false,executorRequest:false},
        filters:{execute:true,binary:false,commentOnly:true,directives:true,labels:true,intel:true,trim:true},
        executeParameters:{args:[],stdin:''},tools:[],libraries:[]}
    });
    return report(data,mode,String(compiler.name).slice(0,100));
  }
  return {run,report};
})();

const localCompiler = 'Clang 22 · wasm32';
function runInBrowser(source, mode, signal, progress){
  return new Promise((resolve,reject)=>{
    if(signal.aborted)return reject(new Error('Cancelled'));
    const worker=new Worker('/local-worker.js');
    let timer;
    function cleanup(){
      clearTimeout(timer);
      signal.removeEventListener('abort',cancel);
      worker.terminate();
    }
    function finish(status,exit,output){
      cleanup();
      if(output.length>11990) output=output.slice(0,11960)+'\n[Output truncated]';
      resolve({mode,status,exit,output,compiler:localCompiler});
    }
    function cancel(){cleanup();reject(new Error('Cancelled'));}
    signal.addEventListener('abort',cancel,{once:true});
    worker.onerror=()=>finish('service error',null,'Could not load the bundled compiler. Try a current browser with WebAssembly enabled.');
    worker.onmessage=({data:r})=>{
      if(r.ready){
        progress('Compiling and running C11 in this browser…');
        timer=setTimeout(()=>finish('stopped',null,'Stopped after 8 seconds. Check for a loop that never ends.'),8000);
        return;
      }
      if(r.trap)return finish('runtime error',null,'The program stopped during execution. WebAssembly reported “'+r.error+'”.');
      if(r.error)return finish('service error',null,'Browser execution stopped. '+r.error);
      if(r.errors)return finish('build error',null,r.errors);
      if(r.exit===null)return finish('not run',null,r.output||'Execution stopped before returning an exit status.');
      const complete=r.stdout.split('\n').some(s=>s.trim()==='Passed: empty, full, FIFO order, wraparound and repeated reuse');
      const status=mode==='program'?'finished':r.exit!==0?'failed':complete?'passed':'finished';
      const note=mode==='tests' && status==='finished'?'The test suite did not report completion.\n':'';
      finish(status,r.exit,note+(r.output || 'The program printed nothing.'));
    };
    worker.postMessage({source, mode});
  });
}
