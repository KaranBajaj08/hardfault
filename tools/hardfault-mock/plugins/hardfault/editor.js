'use strict';
const get = id => document.getElementById(id);
const key = location.hash.slice(1);
const code = get('code');
let revision = -1, dirty = false, stopped = false, busy = false, review = false;
let savedTimer, poll, generation = 0;
const statusText = text => { get('status').textContent = text; };
const hint = text => { get('hint').textContent = text; };
async function post(path,body={}) {
  const res = await fetch('/'+path, {method:'POST',headers:{'Content-Type':'application/json','X-Room':key},body:JSON.stringify(body)});
  if (!res.ok) throw Error(res.status === 409 ? 'Another tab changed the code. Download your copy and reload.' : 'Room unavailable. Reopen the link from ChatGPT.');
  return res.json();
}
const engine=get('engine');
function describeEngine(){
  const local=engine.value==='local';
  get('privacy').textContent=local?'Clang runs here in your browser. No code is sent to Godbolt.':
    'Godbolt receives your code and any bundled tests. If the service fails, this browser will try Clang instead.';
  if(get('resultTitle').textContent==='Output')get('compiler').textContent=local?'C11 · wasm32':'C11 · x86-64';
}
engine.value='local';
engine.onchange=describeEngine;
describeEngine();
let activeRun=null;
function controls(){
  for(const id of ['tests','program'])get(id).disabled = !!activeRun || stopped || dirty || review || revision<0 || !code.value.trim();
  get('mark').disabled = !!activeRun || stopped || revision<0;
  engine.disabled=stopped || !!activeRun;
  get('stop').hidden = !activeRun;
  code.readOnly=stopped || !!activeRun;
}
function showReport(r){
  const labels={'passed':'Tests passed','failed':'Tests failed','build error':'Compilation failed',
    'finished':'Program finished','service error':'Service unavailable','not run':'Did not run','stopped':'Stopped','runtime error':'Runtime error'};
  const title = get('resultTitle');
  title.textContent=labels[r.status]+(r.exit===null?'':' · exit '+r.exit);
  title.dataset.tone=r.status==='passed'||(r.mode==='program' && r.exit===0)?'success':'error';
  get('compiler').textContent=r.compiler+' · source revision '+r.source_revision;
  get('output').textContent=r.output;
  get('output').scrollTop=0;
}
async function runCode(mode){
  if(stopped || dirty || review || activeRun || revision<0 || !code.value.trim())return;
  const request=new AbortController();
  activeRun=request;
  controls();
  const source=code.value, base=revision;
  const label=mode==='tests'?'Running tests…':'Running C…';
  get('resultTitle').textContent=label;
  get('resultTitle').dataset.tone='';
  let local=engine.value==='local';
  const progress=text=>{get('output').textContent=text;};
  get('compiler').textContent=local?localCompiler:'Godbolt · C11';
  progress(local?'Loading the bundled Clang compiler…':'Compiling revision '+base+' on x86-64 Linux…');
  let timeout=setTimeout(()=>request.abort('timeout'),30000);
  let result;
  try{
    let program=source;
    if(mode==='tests'){
      const res=await fetch('/checks.c',{signal:request.signal});
      if(!res.ok)throw Error('Could not load the test harness.');
      program+='\n'+await res.text();
    }
    let fallback='';
    if(!local){
      try{
        result=await godbolt.run(program,mode,request.signal);
      }catch(err){
        if(request.signal.aborted || !(err.status>=500 || err instanceof TypeError))throw err;
        fallback=(err.status?'Godbolt returned HTTP '+err.status:'Godbolt was unreachable')+'. Switched to browser Clang (wasm32).';
        engine.value='local';
        local=true;
        describeEngine();
        get('compiler').textContent=localCompiler;
        progress(fallback+' Loading Clang…');
        clearTimeout(timeout);
        timeout=setTimeout(()=>request.abort('timeout'),30000);
      }
    }
    if(local){
      result=await runInBrowser(program,mode,request.signal,progress);
      if(fallback)result.output=(fallback+'\n\n'+result.output).slice(0,12000);
    }
  }catch(err){
    const cancel=request.signal.aborted && request.signal.reason!=='timeout';
    const output=local?(cancel?'Stopped the browser compiler.':request.signal.aborted?'The browser compiler timed out.':err.message):cancel?'Stopped waiting for Godbolt. The remote request may already have started.':
      request.signal.aborted?'Godbolt timed out. Try again or use Download C + tests.':
      err instanceof TypeError || err instanceof SyntaxError?'Could not reach Godbolt. Check your connection or download the tests.':err.message;
    result={mode,status:cancel?'stopped':'service error',exit:null,compiler:local?localCompiler:'Godbolt',output};
  }finally{
    clearTimeout(timeout);
  }
  try{
    get('stop').hidden=true;
    // Let a state poll that began before the click finish before committing a result.
    while(busy && !stopped)await new Promise(resolve=>setTimeout(resolve,30));
    if(stopped)return;
    if(revision!==base || dirty || code.value!==source){
      get('resultTitle').textContent='Source changed · run again';
      get('output').textContent='Discarded the earlier result.';
      return;
    }
    const s=await post('result',{base,result});
    if(stopped)return;
    revision=s.revision;
    statusText('Saved · revision '+revision);
    showReport(s.last_run);
    paint(s);
    hint('Code and output are ready for ChatGPT. Say “check now” if a watch isn’t active.');
  }catch(err){
    if(!stopped){
      showReport({...result,source_revision:base});
      lock('Output could not be shared. '+err.message);
    }
  }finally{
    activeRun=null;
    controls();
  }
}
get('tests').onclick=()=>runCode('tests');
get('program').onclick=()=>runCode('program');
get('stop').onclick=()=>activeRun?.abort('cancel');

function lines(){
  get('numbers').textContent = code.value.split('\n').map((_,i)=>i+1).join('\n');
  get('numbers').scrollTop = code.scrollTop;
}
function lock(reason){
  stopped = true;
  activeRun?.abort('closed');
  controls();
  clearInterval(poll);
  clearTimeout(savedTimer);
  code.readOnly = true;
  get('mark').disabled = true;
  get('watch').textContent = 'Watch off';
  get('watch').classList.remove('active');
  statusText('Editing stopped');
  hint(reason);
}
function paint(s){
  const clock = n => String(n).padStart(2,'0');
  get('clock').textContent = clock(Math.floor(s.elapsed_seconds/60))+':'+clock(s.elapsed_seconds%60)+' / 15:00';
  get('watch').classList.toggle('active',s.watching);
  get('watch').textContent = s.watching ? 'Watch active' : 'On request';
  get('seen').textContent = s.seen < 0 ? 'No code read yet.' : 'Last revision returned to ChatGPT: '+s.seen;
  if(s.question) get('question').textContent = s.question;
  if(s.finished) lock('Interview finished. Your code is frozen. Download it or discard this room.');
}
async function sync(){
  if (busy || stopped || activeRun) return;
  busy = true;
  const first = revision < 0, save = !first && (dirty || review);
  const before = generation, marked = review;
  if(save) review = false;
  try{
    const s = save ? await post('save',{code:code.value,base:revision,review:marked}) : await post('state',{summary:!first});
    if(stopped)return;
    if(first){
      code.value = s.code;
      if(s.last_run)showReport(s.last_run);
      lines();
      for(const el of [code,get('mark'),get('download'),get('close')]) el.disabled = false;
    } else if(!save && revision !== s.revision){
      lock('A different tab saved an edit. Download your copy before reloading.');
      return;
    }
    revision = s.revision;
    if(save && before === generation) dirty = false;
    if(!dirty)statusText('Saved · revision '+revision);
    paint(s);
    if(marked && !s.finished)hint('Review marked at revision '+revision+'. If no watch is active, say “check now” in ChatGPT.');
  }catch(err){
    lock('Connection lost. '+err.message+' If necessary, copy your text before closing.');
  }finally{
    busy = false;
    controls();
    if(review && !stopped) void sync();
  }
}
code.oninput = ()=>{
  if (!dirty) {
    get('resultTitle').textContent='Output';
    get('resultTitle').dataset.tone='';
    describeEngine();
    get('output').textContent='Code changed. Run again to see updated results.';
    hint('ChatGPT can read the latest saved code. Previous results have been cleared.');
  }
  dirty=true; controls(); generation++; lines(); statusText('Saving…');
  clearTimeout(savedTimer);
  savedTimer=setTimeout(sync,450);
};
code.onscroll = ()=>{get('numbers').scrollTop = code.scrollTop;};
code.onkeydown = e=>{
  if(e.key==='Tab' && !e.shiftKey && !code.readOnly){
    e.preventDefault();
    code.setRangeText('    ',code.selectionStart,code.selectionEnd,'end');
    code.oninput();
  }
};
get('mark').onclick = ()=>{review=true;controls();void sync();};
get('download').onclick = async ()=>{
  try{
    const r = await fetch('/checks.c');
    if(!r.ok) throw Error();
    const url = URL.createObjectURL(new Blob([code.value,'\n',await r.text()],{type:'text/plain'}));
    const a = document.createElement('a');
    a.href=url; a.download='ring-test.c'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }catch{hint('The server is offline. Copy your code directly from the editor.');}
};
get('close').onclick = async ()=>{
  if(!confirm('Discard your local code and close this room? Your ChatGPT conversation will remain.'))return;
  try{
    await post('discard');
    lock('Room discarded. Start another interview in ChatGPT when ready.');
    code.value=''; lines(); get('output').textContent=''; get('resultTitle').textContent='Closed'; get('compiler').textContent=''; get('close').disabled=get('download').disabled=true;
    get('question').textContent='Room closed.'; get('seen').textContent='';
    history.replaceState(null,'','/');
  }catch{lock('Room unavailable.');}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
poll = setInterval(sync,1000);
void sync();
