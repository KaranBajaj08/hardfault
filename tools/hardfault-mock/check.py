"""Self-test or standalone preview, independent of the ChatGPT app."""
import json,os,sys,subprocess,time,threading,urllib.request,urllib.error,secrets
from pathlib import Path
from urllib.parse import urlsplit
path=Path(__file__).resolve().parent/'plugins'/'hardfault'/'server.py'
if '--installed' in sys.argv:
    path=Path(sys.argv[sys.argv.index('--installed')+1])/'server.py'
p=subprocess.Popen([sys.executable,'-I','-B',str(path)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
seq=0
def rpc(method,params):
    global seq
    seq+=1
    p.stdin.write(json.dumps(dict(jsonrpc='2.0',method=method,id=seq,params=params))+'\n')
    p.stdin.flush()
    a=json.loads(p.stdout.readline())
    assert a['id']==seq and 'result' in a,a
    return a['result']
def call(name,fail=False,**kw):
    r=rpc("tools/call",dict(name=name,arguments=kw))
    assert r['isError']==fail,r
    return r['content'][0]['text'] if fail else json.loads(r['content'][0]['text'])
def main():
    rpc('initialize',dict(protocolVersion="2025-06-18",capabilities={},clientInfo=dict(name="hardfault-check",version="1.0")))
    p.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
    assert len(rpc('tools/list',{})['tools'])==6
    print('PASS · MCP handshake and six interview tools')
    start=call('start_interview',open_editor='--preview' in sys.argv)
    assert start['version']=='0.3.1'
    url=urlsplit(start['editor_url'])
    base='http://'+url.netloc
    if '--preview' in sys.argv:
        print('Local preview only. No AI attached. Open privately:',start['editor_url'],flush=True)
        input('Press Return to close the preview. ')
        return
    http=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    def send(endpoint,body=None,token=url.fragment,origin=base,expected=200):
        h={'Content-Type':'application/json','X-Room':token,'Origin':origin}
        try:
            with http.open(urllib.request.Request(base+endpoint,json.dumps(body or {}).encode(),h),timeout=4) as r:
                assert expected==200
                return json.load(r)
        except urllib.error.HTTPError as e:
            assert expected==e.code,(expected,e.code)
    for name in ['/','/room.css','/editor.js','/compiler.js','/checks.c','/local-worker.js','/clang/clang-wasm.global.js','/clang/runtime-manifest.v1.json']:
        with http.open(base+name,timeout=3) as r: assert len(r.read())>300
    for asset in ['clang.wasm.gz','lld.wasm.gz','memfs.wasm.gz','sysroot.tar.gz']:
        with http.open(base+'/clang/bin/'+asset,timeout=5) as r:
            raw=r.read()
            assert raw[:2]==bytes.fromhex('1f8b') and len(raw)>30000
    print('PASS · the bundled compiler, linker, headers and WebAssembly filesystem are available')
    send('/state',token="bad",expected=403)
    send('/state',origin='https://example.com',expected=403)
    data=send('/state')
    assert data['revision']==0 and data['code']==call('read_code')['code']
    print('PASS · local editor files, room key, origin and initial C code')
    marker='// check '+secrets.token_hex(5)
    def edit():
        for _ in range(60):
            if send('/state')['watching']:
                send('/save',dict(code=data['code']+marker,base=0))
                return
            time.sleep(.025)
    writer=threading.Thread(target=edit)
    writer.start()
    result=call('wait_for_edit',after=0,seconds=4)
    writer.join()
    assert result['revision']==1 and result['code'].endswith(marker)
    assert send('/state')['seen']==1
    send('/save',dict(code='obsolete',base=0),expected=409)
    assert call('wait_for_edit',after=1,seconds=1)['event']=='timeout'
    print('PASS · watch woke on the exact new comment, rejected a stale edit and timed out without edits')
    report = dict(mode='tests', status='failed', compiler='Clang 22 · wasm32', exit=1, output='Test failed')
    send('/result',dict(base=0,result=report),expected=409)
    send('/result',dict(base=1,result=dict(report,output='a'*12001)),expected=400)
    send('/result',dict(base=1,result=report),token='bad',expected=403)
    send('/result',dict(base=1,result=report))
    wake=call('wait_for_edit',after=1)
    assert wake['event']=='run result' and wake['last_run']['source_revision']==1
    assert wake['last_run']['origin'].startswith('Browser output')
    assert wake['last_run']['output']==report['output'] and wake['code']==result['code']
    assert call('read_code')['last_run']==wake['last_run']
    send('/save',dict(code=data['code'],base=2))
    assert call('read_code')['last_run'] is None
    send('/result',dict(base=1,result=report),expected=409)
    send('/result',dict(base=3,result=report))
    print('PASS · run results match the code, stale results rejected, editing clears output')
    call('ask_candidate',question='How will you handle wraparound?')
    assert 'wraparound' in send('/state')['question']
    send('/save',dict(code=data['code'],base=4,review=True))
    assert call('wait_for_edit',after=4)['event']=='review requested'
    call('finish_interview',revision=1,fail=True)
    final=call('finish_interview',revision=5)
    assert final['finished'] and final['last_run']['source_revision']==3
    send('/result',dict(base=5,result=report),expected=409)
    send('/save',dict(code='late',base=5),expected=409)
    assert call('discard_interview')['closed']
    send('/state',expected=410)
    assert call('start_interview')['editor_url']!=start['editor_url']
    send('/state',expected=403)
    print('PASS · question, review marker, finish, discard and old link rejection')
    print('Local checks passed. The ChatGPT conversation and voice require a separate desktop test.')
try:
    main()
finally:
    p.stdin.close()
    p.wait(timeout=5)
