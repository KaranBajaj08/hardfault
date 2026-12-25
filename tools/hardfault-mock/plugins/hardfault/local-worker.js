// One worker per run. Only the submitted C program is passed in. No room key.
'use strict';
importScripts('/clang/clang-wasm.global.js');
self.onmessage=async ({data})=>{
  try{
    const compiler=await self.clangWasm.createCompiler('c',{
      baseUrl:new URL('/clang/',self.location.href),std:null,
      fileName:'ring.c',compileArgs:['-std=c11','-O0','-Wall','-Wextra']
    });
    self.postMessage({ready:true});
    const r=await compiler.run(data.source,'');
    const exit=Number.isInteger(r.exitCode)?r.exitCode:null;
    self.postMessage({exit,errors:r.errors.join('\n').slice(0,12000),
      output:r.output.slice(0,12000),stdout:r.stdout.slice(0,12000)});
  }catch(e){
    // WASI can link an absent main to a trapping weak stub. Keep genuine
    // runtime traps separate from a missing entry point.
    const trap=e instanceof WebAssembly.RuntimeError;
    const missingMain=data.mode==='program' && trap &&
      (/undefined_weak:main\b/.test(e.stack||'') ||
       (e.message==='unreachable' && !/\bmain\s*\(/.test(data.source)));
    if(missingMain){
      self.postMessage({exit:null,output:'',stdout:'',
        errors:'Run C needs a main() function. Choose Run tests for the ring buffer exercise. It supplies main() for you.'});
    }else{
      self.postMessage({error:String(e?.message || e).slice(0,1200),trap});
    }
  }
};
