'use strict';
/* VS Code Editor — personal offline Android build */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const LS_KEY='vscode-android-v1';

const SEED_FILES={
'README.md':'# Welcome Project\n\nYour offline VS Code Editor.\n\n- Press Run on `main.py` to execute Python.\n- Press Run on `index.php` to execute PHP.\n- Press Run on `index.html` to preview the page.\n- Type `h` in an HTML file to see h1-h6 suggestions.\n',
'index.html':'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My Page</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Hello, Migdad!</h1>\n  <p>Edit me, then press Run ▶</p>\n  <button id="btn">Click me</button>\n  <script src="script.js"><\/script>\n</body>\n</html>\n',
'style.css':'body {\n  font-family: sans-serif;\n  background: #1e1e1e;\n  color: #eee;\n  text-align: center;\n  padding: 40px 16px;\n}\nh1 { color: #3794ff; }\nbutton {\n  background: #0e639c;\n  color: #fff;\n  border: none;\n  padding: 12px 22px;\n  border-radius: 6px;\n  font-size: 16px;\n}\n',
'script.js':'let count = 0;\ndocument.getElementById("btn").addEventListener("click", () => {\n  count++;\n  document.querySelector("p").textContent = "Clicked " + count + " time(s)";\n});\nconsole.log("script.js loaded");\n',
'main.py':'# Python runs inside the app (Pyodide)\nprint("Hello from Python!")\n\nfor i in range(1, 6):\n    print(i, "squared =", i * i)\n\nname = "Migdad"\nprint(f"Welcome, {name}")\n',
'index.php':'<?php\n// PHP runs inside the app (php-wasm 8.3)\nclass Greeter {\n    public function __construct(private string $name) {}\n    public function hello(): string {\n        return "Hello, " . $this->name . "!";\n    }\n}\n\n$g = new Greeter("Migdad");\necho $g->hello() . "\\n";\n\nforeach ([1, 2, 3, 4, 5] as $i) {\n    echo $i . " squared = " . ($i * $i) . "\\n";\n}\n\necho "PHP " . PHP_VERSION . "\\n";\n'
};

const TEMPLATES=[
 {id:'web',name:'HTML / CSS / JavaScript',desc:'Starter web page with style and script',files:{
   'web/index.html':'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Web App</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Web App</h1>\n  <p id="msg">Hello!</p>\n  <script src="script.js"><\/script>\n</body>\n</html>\n',
   'web/style.css':'body{font-family:sans-serif;margin:24px;background:#111;color:#eee}\nh1{color:#3794ff}\n',
   'web/script.js':'console.log("Hello from JavaScript");\n'}},
 {id:'bootstrap',name:'Bootstrap Page',desc:'Bootstrap 5 page (CDN link, needs internet to render styles)',files:{
   'bootstrap/index.html':'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Bootstrap</title>\n<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">\n</head>\n<body>\n<div class="container py-5">\n  <h1 class="mb-3">Hello, Bootstrap!</h1>\n  <div class="card"><div class="card-body">\n    <h5 class="card-title">Card title</h5>\n    <p class="card-text">Type class names and IntelliSense suggests Bootstrap classes.</p>\n    <button class="btn btn-primary">Primary</button>\n  </div></div>\n</div>\n<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"><\/script>\n</body>\n</html>\n'}},
 {id:'php',name:'PHP Page',desc:'Plain PHP that runs in the app',files:{
   'php/index.php':'<?php\n$title = "My PHP Page";\n$users = ["Migdad", "Ahmed", "Sara"];\necho "<h1>$title</h1>";\necho "<ul>";\nforeach ($users as $u) { echo "<li>$u</li>"; }\necho "</ul>";\n'}},
 {id:'python',name:'Python Script',desc:'Python that runs in the app',files:{
   'python/main.py':'def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        yield a\n        a, b = b, a + b\n\nprint(list(fib(10)))\n'}},
 {id:'laravel',name:'Laravel-style Files',desc:'routes + controller + Blade view (editing/export; framework does not run in-app)',files:{
   'laravel/routes/web.php':'<?php\n\nuse Illuminate\\Support\\Facades\\Route;\nuse App\\Http\\Controllers\\UserController;\n\nRoute::get("/", function () {\n    return view("welcome");\n});\n\nRoute::resource("users", UserController::class);\n',
   'laravel/app/Http/Controllers/UserController.php':'<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\User;\nuse Illuminate\\Http\\Request;\n\nclass UserController extends Controller\n{\n    public function index()\n    {\n        $users = User::latest()->paginate(10);\n        return view("users.index", compact("users"));\n    }\n\n    public function create()\n    {\n        return view("users.create");\n    }\n\n    public function store(Request $request)\n    {\n        $data = $request->validate([\n            "name" => "required|string|max:255",\n            "email" => "required|email|unique:users",\n        ]);\n        User::create($data);\n        return redirect()->route("users.index");\n    }\n}\n',
   'laravel/resources/views/welcome.blade.php':'<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Laravel</title></head>\n<body>\n  <h1>Welcome to Laravel</h1>\n  <a href="{{ route(\'users.index\') }}">Users</a>\n</body>\n</html>\n',
   'laravel/resources/views/users/index.blade.php':'@extends("layouts.app")\n\n@section("content")\n<h1>Users</h1>\n<ul>\n@foreach($users as $user)\n  <li>{{ $user->name }} — {{ $user->email }}</li>\n@endforeach\n</ul>\n@endsection\n'}}
];

let state;
try{ state=JSON.parse(localStorage.getItem(LS_KEY)); }catch(e){ state=null; }
if(!state || !state.files){
  state={files:{...SEED_FILES},folders:[],open:['welcome','index.html'],active:'welcome',
    settings:{wrap:false,minimap:false,font:14,theme:'vs-dark'},ssh:{host:'',port:22,user:''}};
}
state.folders=state.folders||[]; state.settings=Object.assign({wrap:false,minimap:false,font:14,theme:'vs-dark'},state.settings);
let saveTimer=null;
function save(){ clearTimeout(saveTimer); saveTimer=setTimeout(()=>{ try{localStorage.setItem(LS_KEY,JSON.stringify(state));}catch(e){toast('Storage full: '+e.message);} },250); }

let editor=null, models={}, currentView='explorer', sidebarOpen=true;
const dirty=new Set();

function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.remove('hidden'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.add('hidden'),2600); }
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* Top menus are bound FIRST, before any heavy init, so a later init
   failure can never leave File/Edit/... dead. Actions resolve at tap time. */
let __errShown=false;
window.addEventListener('error',e=>{
  if(__errShown) return; __errShown=true;
  try{ toast('Error: '+((e&&e.message)||'unknown')); }catch(_){}
});
let openMenuName=null;
const MENUS={
  file:()=>[
    {label:'New File',action:newFile},
    {label:'New Folder',action:newFolder},
    {label:'Open File…',hint:'from phone',action:()=>$('#phone-file-input').click()},
    {sep:true},
    {label:'Save',hint:'in app',action:()=>{ save(); toast(state.active==='welcome'?'Nothing to save':'Saved in app: '+state.active.split('/').pop()); }},
    {label:'Save As / Download File',action:saveCurrentToDownloads},
    {label:'Download Project ZIP',action:()=>$('#btn-export-zip').click()},
    {sep:true},
    {label:'Close Editor',action:()=>{ if(state.active==='welcome') toast('Welcome tab stays open'); else closeTab(state.active); }},
  ],
  edit:()=>[
    {label:'Undo',action:()=>edAction('undo')},
    {label:'Redo',action:()=>edAction('redo')},
    {sep:true},
    {label:'Cut',action:()=>menuCopy(true)},
    {label:'Copy',action:()=>menuCopy(false)},
    {label:'Paste',action:menuPaste},
    {sep:true},
    {label:'Find',action:()=>edAction('actions.find')},
    {label:'Replace',action:()=>edAction('editor.action.startFindReplaceAction')},
    {sep:true},
    {label:'Select All',action:selectAllCode},
  ],
  selection:()=>[
    {label:'Select All',action:selectAllCode},
    {label:'Expand Selection',action:()=>edAction('editor.action.smartSelect.expand')},
    {label:'Shrink Selection',action:()=>edAction('editor.action.smartSelect.shrink')},
    {sep:true},
    {label:'Add Next Occurrence',action:()=>edAction('editor.action.addSelectionToNextFindMatch')},
    {label:'Select All Occurrences',action:()=>edAction('editor.action.selectHighlights')},
    {sep:true},
    {label:'Copy Line Down',action:()=>edAction('editor.action.copyLinesDownAction')},
    {label:'Move Line Down',action:()=>edAction('editor.action.moveLinesDownAction')},
    {label:'Move Line Up',action:()=>edAction('editor.action.moveLinesUpAction')},
  ],
  view:()=>[
    {label:'Explorer',action:()=>openView('explorer')},
    {label:'Search',action:()=>openView('search')},
    {label:'Extensions / Languages',action:()=>openView('extensions')},
    {label:'Templates',action:()=>openView('templates')},
    {label:'Browser',action:openBrowserHome},
    {sep:true},
    {label:'Terminal',action:()=>showPanel('terminal')},
    {label:'Output',action:()=>showPanel('output')},
    {label:'Problems',action:()=>showPanel('problems')},
    {sep:true},
    {label:'Toggle Word Wrap',checked:state.settings.wrap,action:()=>{
      state.settings.wrap=!state.settings.wrap;
      $('#set-wrap').checked=state.settings.wrap; save(); applySettings();
      toast('Word Wrap '+(state.settings.wrap?'on':'off'));
    }},
    {label:'Toggle Minimap',checked:state.settings.minimap,action:()=>{
      state.settings.minimap=!state.settings.minimap;
      $('#set-minimap').checked=state.settings.minimap; save(); applySettings();
    }},
    {label:'Toggle Full Screen',action:toggleAppFullscreen},
    {sep:true},
    {label:'Zoom In',hint:'font +',action:()=>zoomFont(1)},
    {label:'Zoom Out',hint:'font −',action:()=>zoomFont(-1)},
    {label:'Settings',action:()=>openView('settings')},
  ],
  go:()=>[
    {label:'Go to File…',action:goToFile},
    {label:'Go to Line…',action:goToLine},
    {label:'Go to Symbol…',action:goToSymbol},
    {sep:true},
    {label:'Welcome',action:()=>openFile('welcome')},
  ],
  run:()=>[
    {label:'Run Current File',hint:'▶',action:runCurrent},
    {label:'Run Online',hint:'🌐',action:runOnlineCurrent},
    {sep:true},
    {label:'Open Browser',action:openBrowserHome},
    {label:'CodeSnap',hint:'📷',action:openCodeSnap},
  ],
  terminal:()=>[
    {label:'New Terminal',action:()=>{ showPanel('terminal'); ensureTerminal(); toast('Terminal ready — connect via Remote - SSH'); }},
    {label:'Toggle Terminal',action:toggleTerminalPanel},
    {sep:true},
    {label:'Remote - SSH',action:()=>openView('ssh')},
    {label:'Output',action:()=>showPanel('output')},
  ],
  help:()=>[
    {label:'Welcome',action:()=>openFile('welcome')},
    {label:'Open README',action:()=>{
      if(state.files['README.md']!==undefined) openFile('README.md');
      else toast('README.md is not in this project');
    }},
    {sep:true},
    {label:'About VS Code Editor',action:()=>showModal({
      title:'VS Code Editor 1.5',
      text:'Personal offline Android build.\n\nPython (Pyodide) and PHP (php-wasm 8.3) run inside the app. Download language packs once in Extensions, then they work offline. C#/Rust/Kotlin/Ruby run online.\n\nMenus: File · Edit · Selection · View · Go · Run · Terminal · Help — tap any menu at the top.',
      ok:'OK'})},
  ],
};
let __lastMenuTap={name:'',at:0};
document.addEventListener('click',e=>{
  const t=e.target;
  const btn=(t&&t.closest)?t.closest('.menu-btn'):null;
  if(btn){
    e.stopPropagation();
    const now=Date.now();
    /* ignore ghost/double click synthesized by some WebViews */
    if(__lastMenuTap.name===btn.dataset.menu&&now-__lastMenuTap.at<400) return;
    __lastMenuTap={name:btn.dataset.menu,at:now};
    if(openMenuName===btn.dataset.menu) closeMenu();
    else openMenu(btn.dataset.menu,btn);
    return;
  }
  if(t&&t.closest&&t.closest('#command-center')){ goToFile(); }
});
document.addEventListener('pointerdown',e=>{
  if(!openMenuName) return;
  const t=e.target;
  if(t&&t.closest&&(t.closest('#menu-dropdown')||t.closest('.menu-bar'))) return;
  closeMenu();
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeMenu(); });


let modalResolve=null;
function showModal({title,text='',input=null,ok='OK',cancel='Cancel'}){
  return new Promise(res=>{
    modalResolve=res;
    $('#modal-title').textContent=title; $('#modal-text').textContent=text;
    const inp=$('#modal-input');
    if(input!==null){ inp.classList.remove('hidden'); inp.value=input; setTimeout(()=>{inp.focus();inp.select();},50); }
    else inp.classList.add('hidden');
    $('#modal-ok').textContent=ok; $('#modal-cancel').textContent=cancel;
    $('#modal').classList.remove('hidden');
  });
}
function closeModal(val){ $('#modal').classList.add('hidden'); if(modalResolve){const r=modalResolve;modalResolve=null;r(val);} }
$('#modal-ok').onclick=()=>{ const inp=$('#modal-input'); closeModal(inp.classList.contains('hidden')?true:inp.value); };
$('#modal-cancel').onclick=()=>closeModal(null);
$('#modal-input').addEventListener('keydown',e=>{ if(e.key==='Enter') $('#modal-ok').click(); });

const LANGS={html:'html',htm:'html',css:'css',scss:'scss',js:'javascript',mjs:'javascript',ts:'typescript',json:'json',php:'php',blade:'php',py:'python',java:'java',sql:'sql',md:'markdown',xml:'xml',yml:'yaml',yaml:'yaml',sh:'shell',lua:'lua',rb:'ruby',kt:'kotlin',kts:'kotlin',c:'c',cpp:'cpp',cs:'csharp',go:'go',rs:'rust',txt:'plaintext'};
const LANG_LABEL={html:'HTML',css:'CSS',javascript:'JavaScript',typescript:'TypeScript',json:'JSON',php:'PHP',python:'Python',java:'Java',sql:'SQL',markdown:'Markdown',plaintext:'Plain Text',xml:'XML',yaml:'YAML',shell:'Shell Script',lua:'Lua',ruby:'Ruby',kotlin:'Kotlin',scss:'SCSS',c:'C',cpp:'C++',csharp:'C#',go:'Go',rust:'Rust'};
function langOf(path){ if(path.endsWith('.blade.php')) return 'php'; const ext=(path.split('.').pop()||'').toLowerCase(); return LANGS[ext]||'plaintext'; }
const FILE_ICON={html:['<>','#e44d26'],css:['#','#3794ff'],js:['JS','#f1e05a'],ts:['TS','#3178c6'],json:['{}','#cbcb41'],php:['php','#a074c4'],py:['py','#3572A5'],java:['☕','#b07219'],sql:['DB','#e38c00'],md:['M↓','#519aba']};
function fileIcon(path){ if(path.endsWith('.blade.php')) return ['⚡','#f05340']; const ext=(path.split('.').pop()||'').toLowerCase(); return FILE_ICON[ext]||['🗎','#9e9e9e']; }

/* ---------- Explorer ---------- */
function buildTree(){
  const root={name:'',dirs:{},files:[]};
  const ensure=parts=>{ let n=root; for(const p of parts){ if(!n.dirs[p]) n.dirs[p]={name:p,dirs:{},files:[]}; n=n.dirs[p]; } return n; };
  state.folders.forEach(f=>ensure(f.split('/')));
  Object.keys(state.files).sort().forEach(path=>{ const parts=path.split('/'); const node=ensure(parts.slice(0,-1)); node.files.push(path); });
  return root;
}
function renderTree(){
  const tree=$('#file-tree'); tree.innerHTML='';
  const walk=(node,prefix,depth)=>{
    Object.keys(node.dirs).sort().forEach(d=>{
      const full=prefix?prefix+'/'+d:d;
      const row=document.createElement('div'); row.className='tree-row tree-folder';
      row.style.paddingLeft=(10+depth*14)+'px';
      row.innerHTML='<span class="fi" style="color:#dcb67a">🗀</span><span>'+esc(d)+'</span>';
      row.onclick=()=>{ state._selFolder=full; $$('.tree-row').forEach(r=>r.classList.remove('selected')); row.classList.add('selected'); };
      tree.appendChild(row);
      walk(node.dirs[d],full,depth+1);
    });
    node.files.forEach(path=>{
      const name=path.split('/').pop(); const [ic,color]=fileIcon(path);
      const row=document.createElement('div'); row.className='tree-row'+(state.active===path?' selected':'');
      row.style.paddingLeft=(10+depth*14)+'px';
      row.innerHTML='<span class="fi" style="color:'+color+'">'+esc(ic)+'</span><span>'+esc(name)+'</span>'+
        '<span class="row-actions"><button data-act="rename" title="Rename">✎</button><button data-act="delete" title="Delete">🗑</button></span>';
      row.onclick=e=>{
        const act=e.target.dataset&&e.target.dataset.act;
        if(act==='rename'){ renameFile(path); return; }
        if(act==='delete'){ deleteFile(path); return; }
        openFile(path);
        if(window.innerWidth<=640) setSidebar(false);
      };
      tree.appendChild(row);
    });
  };
  walk(buildTree(),'',0);
}
async function newFile(){
  const base=state._selFolder?state._selFolder+'/':'';
  const name=await showModal({title:'New File',text:'File name (you can include folders, e.g. src/app.js)',input:base+'untitled.txt',ok:'Create'});
  if(!name) return;
  const path=name.trim().replace(/^\/+/,'');
  if(!path) return;
  if(state.files[path]!==undefined){ toast('File already exists'); openFile(path); return; }
  state.files[path]=''; save(); renderTree(); openFile(path);
}
async function newFolder(){
  const name=await showModal({title:'New Folder',input:'new-folder',ok:'Create'});
  if(!name) return;
  const f=name.trim().replace(/^\/+|\/+$/g,'');
  if(f && !state.folders.includes(f)) state.folders.push(f);
  save(); renderTree();
}
async function renameFile(path){
  const name=await showModal({title:'Rename',input:path,ok:'Rename'});
  if(!name||name.trim()===path) return;
  const np=name.trim().replace(/^\/+/,'');
  if(state.files[np]!==undefined){ toast('That name already exists'); return; }
  state.files[np]=state.files[path]; delete state.files[path];
  state.open=state.open.map(p=>p===path?np:p);
  if(state.active===path) state.active=np;
  if(models[path]){ models[np]=models[path]; delete models[path]; monaco.editor.setModelLanguage(models[np],langOf(np)); }
  save(); renderTree(); renderTabs(); activate(state.active);
}
async function deleteFile(path){
  const ok=await showModal({title:'Delete file?',text:path+' will be deleted from the app.',ok:'Delete'});
  if(!ok) return;
  delete state.files[path];
  state.open=state.open.filter(p=>p!==path);
  if(models[path]){ models[path].dispose(); delete models[path]; }
  if(state.active===path) state.active=state.open[state.open.length-1]||'welcome';
  if(!state.open.length) state.open=['welcome'];
  save(); renderTree(); renderTabs(); activate(state.active);
}
$('#btn-new-file').onclick=newFile;
$('#btn-new-folder').onclick=newFolder;
$('#welcome-new').onclick=newFile;
$$('#welcome a[data-open]').forEach(a=>a.onclick=()=>openFile(a.dataset.open));
$('#btn-open-phone').onclick=()=>$('#phone-file-input').click();
$('#phone-file-input').addEventListener('change',async e=>{
  for(const f of e.target.files){
    try{ const text=await f.text(); state.files[f.name]=text; }catch(err){ toast('Could not read '+f.name); }
  }
  e.target.value=''; save(); renderTree(); toast('Opened from phone');
});

/* ---------- Tabs / editor ---------- */
function renderTabs(){
  const tabs=$('#tabs'); tabs.innerHTML='';
  state.open.forEach(path=>{
    const t=document.createElement('div'); t.className='tab'+(state.active===path?' active':'');
    const label=path==='welcome'?'Welcome':path.split('/').pop();
    const [ic,color]=path==='welcome'?['⌂','#3794ff']:fileIcon(path);
    t.innerHTML='<span style="color:'+color+';font-size:11px;font-weight:700">'+esc(ic)+'</span><span>'+esc(label)+'</span>'+
      (dirty.has(path)?'<span class="dot">●</span>':'<span class="x">✕</span>');
    t.onclick=e=>{
      if(e.target.classList.contains('x')){ closeTab(path); return; }
      activate(path);
    };
    tabs.appendChild(t);
  });
  const active=state.active;
  $('#breadcrumbs').textContent=active==='welcome'?'Welcome':active.split('/').join('  ›  ');
  const zf=$('#zen-file'); if(zf) zf.textContent=active==='welcome'?'Welcome':active.split('/').pop();
  $('#sb-lang').textContent=active==='welcome'?'Plain Text':(LANG_LABEL[langOf(active)]||langOf(active));
}
function closeTab(path){
  state.open=state.open.filter(p=>p!==path);
  if(!state.open.length) state.open=['welcome'];
  if(state.active===path) state.active=state.open[state.open.length-1];
  save(); renderTabs(); activate(state.active);
}
function openFile(path){
  if(path!=='welcome' && state.files[path]===undefined){ toast('File not found: '+path); return; }
  if(!state.open.includes(path)) state.open.push(path);
  activate(path);
}
function activate(path){
  state.active=path; save(); renderTabs(); renderTree();
  const welcome=$('#welcome');
  if(path==='welcome'){ welcome.classList.remove('hidden'); $('#monaco').style.visibility='hidden'; return; }
  welcome.classList.add('hidden'); $('#monaco').style.visibility='visible';
  if(!editor) return;
  if(!models[path]){
    models[path]=monaco.editor.createModel(state.files[path]??'',langOf(path),monaco.Uri.parse('file:///'+path));
    models[path].onDidChangeContent(()=>{
      state.files[path]=models[path].getValue();
      dirty.add(path); save(); renderTabs();
      clearTimeout(models[path]._dt);
      models[path]._dt=setTimeout(()=>{ dirty.delete(path); renderTabs(); },900);
    });
  }
  editor.setModel(models[path]);
  editor.focus();
}

/* ---------- Sidebar / panels ---------- */
function setSidebar(open){
  sidebarOpen=open;
  $('#sidebar').style.display=open?'':'none';
  if(editor) setTimeout(()=>editor.layout(),30);
}
function showView(view){
  if(currentView===view && sidebarOpen){ setSidebar(false); return; }
  currentView=view; setSidebar(true);
  $$('#activitybar button[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  $$('.sidebar-view').forEach(v=>v.classList.add('hidden'));
  $('#view-'+view).classList.remove('hidden');
  if(view==='ssh') ensureTerminal();
}
$$('#activitybar button[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
function showPanel(which){
  $('#bottom-panel').classList.remove('hidden');
  $$('#panel-tabs button[data-panel]').forEach(b=>b.classList.toggle('active',b.dataset.panel===which));
  $('#output').classList.toggle('hidden',which!=='output');
  $('#terminal-wrap').classList.toggle('hidden',which!=='terminal');
  $('#problems').classList.toggle('hidden',which!=='problems');
  if(which==='terminal') ensureTerminal();
  if(editor) setTimeout(()=>editor.layout(),30);
}
$$('#panel-tabs button[data-panel]').forEach(b=>b.onclick=()=>showPanel(b.dataset.panel));
$('#btn-close-panel').onclick=()=>{ $('#bottom-panel').classList.add('hidden'); if(editor) setTimeout(()=>editor.layout(),30); };
$('#btn-clear-output').onclick=()=>{ $('#output').innerHTML=''; };
/* Top menus are wired at the end of this file (Menu bar section). */

function out(text,cls){
  const o=$('#output');
  const span=document.createElement('span'); if(cls) span.className=cls;
  span.textContent=text; o.appendChild(span); o.scrollTop=o.scrollHeight;
}
function outLine(text,cls){ out((text??'')+'\n',cls); }

/* ---------- Monaco + IntelliSense ---------- */
function snippet(label,insert,detail,sort){
  return {label,kind:monaco.languages.CompletionItemKind.Snippet,insertText:insert,
    insertTextRules:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    detail:detail||'',sortText:sort||('5'+label)};
}
function keyword(label,detail,sort){
  return {label,kind:monaco.languages.CompletionItemKind.Keyword,insertText:label,detail:detail||'',sortText:sort||('6'+label)};
}
const HTML_TAGS=['div','span','p','a','img','ul','ol','li','table','thead','tbody','tr','td','th','form','input','button','label','select','option','textarea','section','article','header','footer','nav','main','aside','figure','figcaption','video','audio','source','canvas','iframe','br','hr','strong','em','small','pre','code','blockquote','details','summary','dialog','template','script','style','link','meta','title','head','body','html'];
const BOOTSTRAP_CLASSES=['container','container-fluid','row','col','col-md-6','col-md-4','col-md-3','col-12','btn','btn-primary','btn-secondary','btn-success','btn-danger','btn-warning','btn-outline-primary','card','card-body','card-title','card-text','navbar','navbar-brand','nav-link','form-control','form-label','form-select','form-check','alert','alert-success','alert-danger','badge','bg-primary','bg-dark','bg-light','text-center','text-white','text-muted','d-flex','d-grid','d-none','d-block','justify-content-center','align-items-center','gap-2','gap-3','mt-3','mb-3','mt-5','mb-5','p-3','p-5','py-5','px-3','w-100','h-100','rounded','shadow','border','table','table-striped','modal','dropdown','list-group','list-group-item','img-fluid','fw-bold','fs-1','fs-3','lead','display-4'];
const HTML_ATTRS=['class','id','href','src','alt','title','type','name','value','placeholder','style','width','height','method','action','for','required','disabled','checked','selected','readonly','maxlength','min','max','step','pattern','autocomplete','target','rel','loading','data-bs-toggle','data-bs-target','aria-label','role','onclick','onsubmit'];

function registerIntelliSense(){
  const htmlProvider={
    triggerCharacters:['<',' ','"','\'','='],
    provideCompletionItems(model,position){
      const line=model.getLineContent(position.lineNumber);
      const before=line.slice(0,position.column-1);
      const word=model.getWordUntilPosition(position);
      const range={startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:word.startColumn,endColumn:word.endColumn};
      const items=[];
      const classMatch=before.match(/class\s*=\s*"[^"]*$/);
      if(classMatch){
        BOOTSTRAP_CLASSES.forEach(c=>items.push({label:c,kind:monaco.languages.CompletionItemKind.Class,insertText:c,detail:'Bootstrap class',sortText:'1'+c,range}));
        return {suggestions:items};
      }
      const inTag=/<[^>]*$/.test(before) && !/<\/[^>]*$/.test(before);
      const afterSpace=/<[a-zA-Z][^>]*\s[\w-]*$/.test(before);
      if(inTag && afterSpace && !/^\s*<\/?[\w-]*$/.test(before.slice(before.lastIndexOf('<')))){
        HTML_ATTRS.forEach(a=>items.push({label:a,kind:monaco.languages.CompletionItemKind.Property,insertText:a+'="$0"',insertTextRules:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,detail:'attribute',sortText:'2'+a,range}));
        return {suggestions:items};
      }
      // Headings first — typing h or <h suggests h1..h6 at the top.
      // If the user already typed '<', the replacement range includes it
      // so accepting h1 gives <h1></h1>, never <<h1></h1>.
      const ltMatch=before.match(/<([\w-]*)$/);
      const lt=ltMatch?'':'<';
      for(let i=1;i<=6;i++){
        items.push({...snippet('h'+i,lt+'h'+i+'>$0</h'+i+'>','Heading '+i,'000'+i),range});
      }
      HTML_TAGS.forEach(t=>{
        const selfClose=['img','br','hr','input','meta','link','source'].includes(t);
        items.push({...snippet(t,selfClose?lt+t+' $0>':lt+t+'>$0</'+t+'>','<'+t+'>','1'+t),range});
      });
      items.push({...snippet('html5','<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>$1</title>\n</head>\n<body>\n  $0\n</body>\n</html>','HTML5 boilerplate','2html5'),range});
      items.push({...snippet('bootstrap-cdn','<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">','Bootstrap CSS','2bootstrap'),range});
      items.push({...snippet('container','<div class="container">\n  $0\n</div>','Bootstrap container','2container'),range});
      items.push({...snippet('card','<div class="card">\n  <div class="card-body">\n    <h5 class="card-title">$1</h5>\n    <p class="card-text">$2</p>\n    <a href="#" class="btn btn-primary">$3</a>\n  </div>\n</div>','Bootstrap card','2card'),range});
      items.push({...snippet('navbar','<nav class="navbar navbar-expand-lg bg-body-tertiary">\n  <div class="container-fluid">\n    <a class="navbar-brand" href="#">$1</a>\n  </div>\n</nav>','Bootstrap navbar','2navbar'),range});
      return {suggestions:items};
    }
  };
  monaco.languages.registerCompletionItemProvider('html',htmlProvider);

  const phpSnippets=[
    ['Route::get','Route::get(\'$1\', function () {\n    return view(\'$2\');\n});','Laravel route'],
    ['Route::post','Route::post(\'$1\', [$2Controller::class, \'store\']);','Laravel POST route'],
    ['Route::resource','Route::resource(\'$1\', $2Controller::class);','Laravel resource route'],
    ['view','return view(\'$1\', compact(\'$2\'));','Return Blade view'],
    ['redirect','return redirect()->route(\'$1\');','Redirect to route'],
    ['dd','dd($1);','Dump and die'],
    ['auth','auth()->user()','Current user'],
    ['DB::table','DB::table(\'$1\')->where(\'$2\', $3)->get()','Query builder'],
    ['eloquent','${1:User}::where(\'$2\', $3)->latest()->paginate(10)','Eloquent query'],
    ['@foreach','@foreach($${1:items} as $${2:item})\n  $0\n@endforeach','Blade foreach'],
    ['@if','@if($1)\n  $0\n@endif','Blade if'],
    ['@extends','@extends(\'$1\')','Blade extends'],
    ['@section','@section(\'$1\')\n  $0\n@endsection','Blade section'],
    ['@csrf','@csrf','Blade CSRF token'],
    ['function','function $1($2) {\n    $0\n}','PHP function'],
    ['class','class $1 {\n    public function __construct() {\n        $0\n    }\n}','PHP class'],
    ['foreach','foreach ($${1:items} as $${2:item}) {\n    $0\n}','PHP foreach'],
    ['echo','echo $1;','Print'],
    ['var_dump','var_dump($1);','Dump variable'],
  ];
  monaco.languages.registerCompletionItemProvider('php',{
    triggerCharacters:['@',':','>','$'],
    provideCompletionItems(model,position){
      const word=model.getWordUntilPosition(position);
      const range={startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:word.startColumn,endColumn:word.endColumn};
      const items=phpSnippets.map(([l,i,d],idx)=>({...snippet(l,i,d,'1'+String(idx).padStart(2,'0')+l),range}));
      const ltBefore=model.getLineContent(position.lineNumber).slice(0,position.column-1);
      const lt=/<[\w-]*$/.test(ltBefore)?'':'<';
      for(let i=1;i<=6;i++) items.push({...snippet('h'+i,lt+'h'+i+'>$0</h'+i+'>','Heading '+i,'000'+i),range});
      ['public','private','protected','static','return','new','namespace','use','try','catch','throw','extends','implements','interface','trait','match','fn','array','string','int','bool','null','true','false'].forEach(k=>items.push({...keyword(k,'PHP keyword'),range}));
      return {suggestions:items};
    }
  });

  const simple=(lang,list,triggers)=>{
    monaco.languages.registerCompletionItemProvider(lang,{
      triggerCharacters:triggers||['.'],
      provideCompletionItems(model,position){
        const word=model.getWordUntilPosition(position);
        const range={startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:word.startColumn,endColumn:word.endColumn};
        return {suggestions:list.map(([l,i,d],idx)=>({...snippet(l,i,d,'1'+String(idx).padStart(2,'0')+l),range}))};
      }
    });
  };
  const jsList=[
    ['console.log','console.log($1);','Log to console'],
    ['function','function $1($2) {\n  $0\n}','Function'],
    ['arrow','const $1 = ($2) => {\n  $0\n};','Arrow function'],
    ['querySelector','document.querySelector(\'$1\')','Select element'],
    ['getElementById','document.getElementById(\'$1\')','Select by id'],
    ['addEventListener','$1.addEventListener(\'$2\', () => {\n  $0\n});','Event listener'],
    ['fetch','fetch(\'$1\')\n  .then(r => r.json())\n  .then(data => { $0 });','Fetch API'],
    ['for','for (let i = 0; i < $1; i++) {\n  $0\n}','For loop'],
    ['forEach','$1.forEach(item => {\n  $0\n});','forEach'],
    ['if','if ($1) {\n  $0\n}','If statement'],
    ['class','class $1 {\n  constructor() {\n    $0\n  }\n}','Class'],
    ['async','async function $1() {\n  $0\n}','Async function'],
    ['setTimeout','setTimeout(() => {\n  $0\n}, $1);','setTimeout'],
    ['localStorage','localStorage.getItem(\'$1\')','Read storage'],
  ];
  simple('javascript',jsList); simple('typescript',jsList);
  simple('python',[
    ['print','print($1)','Print'],
    ['def','def $1($2):\n    $0','Function'],
    ['class','class $1:\n    def __init__(self):\n        $0','Class'],
    ['for','for $1 in $2:\n    $0','For loop'],
    ['if','if $1:\n    $0','If statement'],
    ['while','while $1:\n    $0','While loop'],
    ['try','try:\n    $1\nexcept Exception as e:\n    print(e)','Try/except'],
    ['input','input("$1")','Read input'],
    ['range','range($1)','Range'],
    ['len','len($1)','Length'],
    ['main','if __name__ == "__main__":\n    $0','Main guard'],
    ['import','import $1','Import module'],
    ['from','from $1 import $2','From import'],
    ['lambda','lambda $1: $2','Lambda'],
    ['listcomp','[$1 for $2 in $3]','List comprehension'],
  ]);
  simple('css',[
    ['flex-center','display: flex;\njustify-content: center;\nalign-items: center;','Center with flex'],
    ['grid','display: grid;\ngrid-template-columns: repeat($1, 1fr);\ngap: $2px;','CSS grid'],
    ['media','@media (max-width: $1px) {\n  $0\n}','Media query'],
    ['margin','margin: $1;','Margin'],
    ['padding','padding: $1;','Padding'],
    ['color','color: $1;','Text color'],
    ['background','background: $1;','Background'],
    ['font-size','font-size: $1px;','Font size'],
    ['border-radius','border-radius: $1px;','Rounded corners'],
    ['box-shadow','box-shadow: 0 2px 8px rgba(0,0,0,.3);','Shadow'],
  ],['-']);
  simple('sql',[
    ['select','SELECT $1 FROM $2 WHERE $3;','Select rows'],
    ['insert','INSERT INTO $1 ($2) VALUES ($3);','Insert row'],
    ['update','UPDATE $1 SET $2 = $3 WHERE $4;','Update rows'],
    ['delete','DELETE FROM $1 WHERE $2;','Delete rows'],
    ['create table','CREATE TABLE $1 (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  $2\n);','Create table'],
    ['join','SELECT * FROM $1 JOIN $2 ON $1.id = $2.$1_id;','Join tables'],
    ['group by','SELECT $1, COUNT(*) FROM $2 GROUP BY $1;','Group by'],
    ['order by','ORDER BY $1 DESC','Order by'],
  ],[' ']);
  simple('java',[
    ['main','public static void main(String[] args) {\n    $0\n}','Main method'],
    ['sout','System.out.println($1);','Print line'],
    ['class','public class $1 {\n    $0\n}','Class'],
    ['for','for (int i = 0; i < $1; i++) {\n    $0\n}','For loop'],
    ['if','if ($1) {\n    $0\n}','If statement'],
  ]);
}

function initMonaco(){
  require.config({paths:{vs:'monaco/vs'}});
  window.MonacoEnvironment={
    getWorkerUrl:function(moduleId,label){
      const map={json:'monaco/vs/language/json/jsonWorker.js',css:'monaco/vs/language/css/cssWorker.js',scss:'monaco/vs/language/css/cssWorker.js',html:'monaco/vs/language/html/htmlWorker.js',typescript:'monaco/vs/language/typescript/tsWorker.js',javascript:'monaco/vs/language/typescript/tsWorker.js'};
      return map[label]||'monaco/vs/base/worker/workerMain.js';
    }
  };
  require(['vs/editor/editor.main'],function(){
    /* Built-in HTML/CSS/JSON/TS language services run in a web worker;
       if that worker fails in the phone WebView, Monaco waits for it
       forever and our own suggestions stay stuck on "Loading...".
       Our providers cover these languages, so turn service completions off. */
    try{
      const noSvc={completionItems:false,hovers:false,documentHighlights:false,links:false,documentSymbols:false,rename:false,diagnostics:false,documentFormattingEdits:false,documentRangeFormattingEdits:false,foldingRanges:false,selectionRanges:false};
      if(monaco.languages.html&&monaco.languages.html.htmlDefaults) monaco.languages.html.htmlDefaults.setModeConfiguration(noSvc);
      if(monaco.languages.css&&monaco.languages.css.cssDefaults) monaco.languages.css.cssDefaults.setModeConfiguration(noSvc);
      if(monaco.languages.css&&monaco.languages.css.scssDefaults) monaco.languages.css.scssDefaults.setModeConfiguration(noSvc);
      if(monaco.languages.json&&monaco.languages.json.jsonDefaults) monaco.languages.json.jsonDefaults.setModeConfiguration(noSvc);
      if(monaco.languages.typescript){
        if(monaco.languages.typescript.typescriptDefaults&&monaco.languages.typescript.typescriptDefaults.setModeConfiguration) monaco.languages.typescript.typescriptDefaults.setModeConfiguration(noSvc);
        if(monaco.languages.typescript.javascriptDefaults&&monaco.languages.typescript.javascriptDefaults.setModeConfiguration) monaco.languages.typescript.javascriptDefaults.setModeConfiguration(noSvc);
      }
    }catch(e){}
    registerIntelliSense();
    Object.keys(packsState).forEach(id=>{ if(packInstalled(id)) registerPackSnippets(id); });
    editor=monaco.editor.create($('#monaco'),{
      value:'',language:'plaintext',theme:state.settings.theme,
      automaticLayout:true,
      wordWrap:state.settings.wrap?'on':'off',
      minimap:{enabled:state.settings.minimap},
      fontSize:state.settings.font,
      lineNumbers:'on',
      quickSuggestions:{other:true,comments:false,strings:true},
      quickSuggestionsDelay:0,
      suggestOnTriggerCharacters:true,
      snippetSuggestions:'top',
      wordBasedSuggestions:'off',
      suggestFontSize:16,
      suggestLineHeight:40,
      parameterHints:{enabled:true},
      acceptSuggestionOnEnter:'on',
      tabCompletion:'on',
      suggest:{showSnippets:true,showKeywords:true,showClasses:true,showFunctions:true,showVariables:true,showProperties:true,preview:true,selectionMode:'always',snippetsPreventQuickSuggestions:false,showWords:false},
      scrollBeyondLastLine:false,
      renderWhitespace:'selection',
      bracketPairColorization:{enabled:true},
      guides:{bracketPairs:true,indentation:true},
      padding:{top:8}
    });
    editor.onDidChangeCursorPosition(e=>{
      $('#sb-pos').textContent='Ln '+e.position.lineNumber+', Col '+e.position.column;
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Space,()=>{
      editor.trigger('keyboard','editor.action.triggerSuggest',{});
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS,()=>saveCurrentToDownloads());
    editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyA,()=>selectAllCode());
    let suggestTimer=null;
    editor.onDidChangeModelContent(e=>{
      if(window.__selectModeOn) return;
      const ch=e.changes&&e.changes[0];
      if(!ch||e.isFlush) return;
      if(ch.text.length!==1||!/[\w<@.:$"'=\- ]/.test(ch.text)) return;
      if(!editor.hasTextFocus()) return;
      clearTimeout(suggestTimer);
      suggestTimer=setTimeout(()=>{
        if(document.querySelector('.suggest-widget.visible')) return;
        try{ editor.trigger('typing','editor.action.triggerSuggest',{}); }catch(err){}
      },80);
    });
    activate(state.active);
  },function(err){
    $('#welcome').classList.remove('hidden');
    toast('Editor failed to load: '+(err&&err.message||err));
  });
}

/* ---------- Run / Preview ---------- */
let previewHtml='';
function showPreview(html,address){
  previewHtml=html;
  $('#preview-address').textContent=address||'http://127.0.0.1:8000/';
  $('#preview').classList.remove('hidden');
  const frame=$('#preview-frame');
  frame.srcdoc=html;
}
/* ---------- Full Screen (browser panel + whole app) ---------- */
let browserFullscreen=false,appFullscreen=false;
function applyImmersive(){
  if(window.Android&&Android.setFullscreen) Android.setFullscreen(browserFullscreen||appFullscreen);
}
function setBrowserFullscreen(on){
  browserFullscreen=!!on;
  $('#preview').classList.toggle('fullscreen',browserFullscreen);
  $('#preview-fs-exit').classList.toggle('hidden',!browserFullscreen);
  const b=$('#preview-fullscreen');
  if(b) b.title=browserFullscreen?'Exit Full Screen':'Full Screen';
  applyImmersive();
}
function updateZenBar(){
  const f=$('#zen-file');
  if(f) f.textContent=state.active==='welcome'?'Welcome':state.active.split('/').pop();
}
function toggleAppFullscreen(){
  appFullscreen=!appFullscreen;
  document.body.classList.toggle('zen',appFullscreen);
  $('#zen-bar').classList.toggle('hidden',!appFullscreen);
  if(appFullscreen){
    $('#bottom-panel').classList.add('hidden');
    updateZenBar();
  }
  applyImmersive();
  const b=$('#btn-app-fullscreen');
  if(b) b.textContent=appFullscreen?'⛶ Exit Full Screen':'⛶ Toggle Full Screen';
  if(editor) setTimeout(()=>{ editor.layout(); editor.focus(); },60);
  toast(appFullscreen?'Full Screen: code + Run bar only — tap ⛶ Exit':'Full Screen off');
}
$('#preview-fullscreen').onclick=()=>setBrowserFullscreen(!browserFullscreen);
$('#preview-fs-exit').onclick=()=>setBrowserFullscreen(false);
$('#btn-fullscreen').onclick=toggleAppFullscreen;
$('#btn-app-fullscreen').onclick=toggleAppFullscreen;
$('#zen-exit').onclick=()=>{ if(appFullscreen) toggleAppFullscreen(); };
$('#zen-run').onclick=()=>runCurrent();
$('#zen-select-all').onclick=()=>selectAllCode();
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&browserFullscreen) setBrowserFullscreen(false);
});
$('#preview-close').onclick=()=>{ setBrowserFullscreen(false); $('#preview').classList.add('hidden'); $('#preview-frame').srcdoc=''; };
$('#preview-back').onclick=()=>$('#preview-close').click();
$('#preview-reload').onclick=()=>{ $('#preview-frame').srcdoc=previewHtml; };

function inlineAssets(html,baseDir){
  const resolve=ref=>{
    if(/^(https?:|data:|#)/.test(ref)) return null;
    const clean=ref.replace(/^\.\//,'');
    const candidates=[baseDir?baseDir+'/'+clean:clean,clean];
    for(const c of candidates) if(state.files[c]!==undefined) return state.files[c];
    const found=Object.keys(state.files).find(p=>p.endsWith('/'+clean));
    return found?state.files[found]:null;
  };
  html=html.replace(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi,(m,href)=>{
    const css=resolve(href);
    return css!==null?'<style>\n'+css+'\n</style>':m;
  });
  html=html.replace(/<script[^>]+src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,(m,src)=>{
    const js=resolve(src);
    return js!==null?'<script>\n'+js.replace(/<\/script>/gi,'<\\/script>')+'\n<\/script>':m;
  });
  return html;
}

let pyodide=null,pyLoading=null;
function loadScript(src){
  return new Promise((res,rej)=>{
    const s=document.createElement('script'); s.src=src;
    s.onload=res; s.onerror=()=>rej(new Error('Failed to load '+src));
    document.head.appendChild(s);
  });
}
async function runPython(code,path){
  showPanel('output');
  if(!pyodide){
    if(!pyLoading){
      outLine('Loading Python runtime (Pyodide)… first run takes a few seconds.','sys');
      $('#runtime-status').textContent='Loading Python…';
      pyLoading=(async()=>{
        await loadScript('pyodide/pyodide.js');
        const py=await loadPyodide({indexURL:'pyodide/'});
        py.setStdout({batched:s=>outLine(s)});
        py.setStderr({batched:s=>outLine(s,'err')});
        py.globals.set('__js_input',msg=>{
          const v=window.prompt(msg||'Input:','');
          return v===null?'':v;
        });
        await py.runPythonAsync('import builtins\nbuiltins.input=lambda prompt="": __js_input(str(prompt))');
        return py;
      })();
    }
    try{ pyodide=await pyLoading; }
    catch(e){ pyLoading=null; outLine('Python runtime failed to load: '+e.message,'err'); return; }
    $('#runtime-status').textContent='Python ready (Pyodide, stdlib only).';
  }
  outLine('$ python '+path,'sys');
  try{
    await pyodide.runPythonAsync(code);
    outLine('[Process exited with code 0]','sys');
  }catch(e){
    outLine(String(e.message||e),'err');
    outLine('[Process exited with code 1]','sys');
  }
}

let phpRuntime=null,phpLoading=null;
/* PHP-in-Browser helpers (pure; unit-checked in Node) */
function phpAddress(path){ return 'http://127.0.0.1:8000/'+path; }
function isLaravelPhp(code,path){ return path.includes('laravel/')||code.includes('Illuminate'); }
function phpPageShell(title,inner){
  return '<!DOCTYPE html><html><head><meta charset="utf-8">'
    +'<meta name="viewport" content="width=device-width, initial-scale=1">'
    +'<title>'+esc(title)+'</title></head>'
    +'<body style="margin:0;background:#ffffff;color:#1a1a1a;font-family:ui-monospace,Menlo,Consolas,monospace">'
    +inner+'</body></html>';
}
function phpTextPage(text,path){
  return phpPageShell(path.split('/').pop(),
    '<pre style="margin:0;padding:20px;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.6">'
    +esc(text||'(no output)')+'</pre>');
}
function phpErrorPage(message,path){
  return phpPageShell(path.split('/').pop(),
    '<div style="padding:20px"><h2 style="font-family:sans-serif;color:#b00020;margin:0 0 12px">PHP error</h2>'
    +'<pre style="margin:0;white-space:pre-wrap;word-break:break-word;font-size:14px;line-height:1.6;color:#7a0016;background:#fff1f2;border:1px solid #fecdd3;border-radius:8px;padding:14px">'
    +esc(message)+'</pre></div>');
}
function phpLoadingPage(path){
  return phpPageShell(path.split('/').pop(),
    '<div style="padding:32px 20px;font-family:sans-serif;text-align:center;color:#444">'
    +'<div style="font-size:28px;margin-bottom:12px">⏳</div>'
    +'<p style="margin:0">Running '+esc(path.split('/').pop())+' …</p>'
    +'<p style="margin:8px 0 0;font-size:13px;color:#888">First PHP run loads the engine and takes a few seconds.</p></div>');
}
function phpResultPage(output,errors,path){
  const hasHtml=/<\/?(html|head|body|div|p|h[1-6]|ul|ol|li|table|thead|tbody|tr|td|th|span|a|br|hr|form|input|button|img|strong|em|b|i|pre|code|section|header|footer|nav|main|article|style|script|link|meta|title|label|select|option|textarea)\b[^>]*>/i.test(output||'');
  if(hasHtml){
    if(errors&&errors.trim()){
      return output+'<pre style="white-space:pre-wrap;word-break:break-word;color:#7a0016;background:#fff1f2;border-top:2px solid #fecdd3;padding:14px 20px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px">'
        +esc(errors)+'</pre>';
    }
    return output;
  }
  let text=output||'';
  if(errors&&errors.trim()) text+=(text&&!text.endsWith('\n')?'\n':'')+errors;
  return phpTextPage(text,path);
}
async function runPhp(code,path,opts){
  opts=opts||{};
  showPanel('output');
  const address=phpAddress(path);
  /* Always show the run in the integrated Browser, starting with a loading page.
     The result replaces the loading entry so Back does not return to it. */
  showPreview(phpLoadingPage(path),address,{replace:!!opts.replaceHistory});
  if(!phpRuntime){
    if(!phpLoading){
      outLine('Loading PHP runtime (php-wasm 8.3)… first run takes a few seconds.','sys');
      $('#runtime-status').textContent='Loading PHP…';
      phpLoading=(async()=>{
        const {PhpBase}=await import('./php/PhpBase.mjs');
        const php=new PhpBase(import('./php/php8.3-web.mjs'),{
          version:'8.3',autoTransaction:false,
          locateFile:p=>new URL('php/'+p,location.href).href
        });
        php._out=''; php._err='';
        php.addEventListener('output',e=>{ php._out+=e.detail[0]; });
        php.addEventListener('error',e=>{ php._err+=e.detail[0]; });
        await php.binary;
        return php;
      })();
    }
    try{ phpRuntime=await phpLoading; }
    catch(e){
      phpLoading=null;
      outLine('PHP runtime failed to load: '+e.message,'err');
      showPreview(phpErrorPage('PHP runtime failed to load: '+e.message,path),address,{replace:true});
      return;
    }
    $('#runtime-status').textContent='PHP 8.3 ready (php-wasm).';
  }
  outLine('$ php '+path,'sys');
  phpRuntime._out=''; phpRuntime._err='';
  try{
    await phpRuntime.run(code);
    const output=phpRuntime._out, errors=phpRuntime._err;
    if(errors) out(errors.endsWith('\n')?errors:errors+'\n','err');
    out(output?output+(output.endsWith('\n')?'':'\n'):'(no output)\n');
    outLine('[Result opened in Browser: '+address+']','sys');
    showPreview(phpResultPage(output,errors,path),address,{replace:true});
    outLine('[Process exited with code '+(errors&&errors.trim()?'1':'0')+']','sys');
  }catch(e){
    if(phpRuntime._out) out(phpRuntime._out);
    if(phpRuntime._err) out(phpRuntime._err,'err');
    const message=String(e.message||e);
    outLine('PHP error: '+message,'err');
    const partial=phpRuntime._out||'';
    const detail=(phpRuntime._err?phpRuntime._err+'\n':'')+message;
    showPreview(partial?phpResultPage(partial,detail,path):phpErrorPage(detail,path),address,{replace:true});
    outLine('[Process exited with code 1]','sys');
  }
}

function runJs(code,path){
  showPanel('output');
  outLine('$ node '+path,'sys');
  const fakeConsole={
    log:(...a)=>outLine(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ')),
    error:(...a)=>outLine(a.map(String).join(' '),'err'),
    warn:(...a)=>outLine(a.map(String).join(' ')),
  };
  try{
    new Function('console','"use strict";\n'+code)(fakeConsole);
    outLine('[Process exited with code 0]','sys');
  }catch(e){ outLine(String(e.stack||e),'err'); }
}

async function runCurrent(){
  const path=state.active;
  if(path==='welcome'){ toast('Open a file first, then press Run'); return; }
  const code=state.files[path]??'';
  const ext=(path.split('.').pop()||'').toLowerCase();
  if(ext==='html'||ext==='htm'){
    const dir=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
    showPreview(inlineAssets(code,dir),'http://127.0.0.1:8000/'+path);
  }else if(ext==='py'){
    await runPython(code,path);
  }else if(ext==='php'){
    if(isLaravelPhp(code,path)){
      showPanel('output');
      const msg='This is a Laravel file. The full Laravel framework and MySQL server do not run inside the app — use plain PHP files to run here, and export Laravel projects to a real host.';
      outLine(msg,'err');
      showPreview(phpErrorPage(msg,path),phpAddress(path));
      return;
    }
    await runPhp(code,path);
  }else if(ext==='js'||ext==='mjs'){
    runJs(code,path);
  }else if(ext==='css'){
    const index=Object.keys(state.files).find(p=>p.endsWith('index.html'));
    if(index){ const dir=index.includes('/')?index.slice(0,index.lastIndexOf('/')):''; showPreview(inlineAssets(state.files[index],dir),'http://127.0.0.1:8000/'+index); }
    else toast('Open an HTML file to preview');
  }else if(ext==='sql'){
    await runSql(code,path);
  }else if(ext==='lua'){
    await runLua(code,path);
  }else if(ext==='ts'){
    await runTypeScript(code,path);
  }else if(ext==='rb'){
    await runOnline(code,path,ext);
  }else if(ext==='c'||ext==='cpp'||ext==='cc'||ext==='cxx'){
    await runClang(code,path);
  }else if(ext==='java'){
    await runJava(code,path);
  }else if(ext==='go'){
    await runGo(code,path);
  }else if(['cs','rs','kt','kts'].includes(ext)){
    await runOnline(code,path,ext);
  }else{
    showPanel('output');
    outLine('Cannot run .'+ext+' files in the app yet. HTML, JavaScript, Python and PHP run here; SQL, Lua and TypeScript run after downloading their pack in Extensions / Languages.','err');
  }
}
$('#btn-run').onclick=runCurrent;
$('#btn-run2').onclick=runCurrent;

/* ---------- Templates / Search / Settings ---------- */
function renderTemplates(){
  const list=$('#template-list'); list.innerHTML='';
  TEMPLATES.forEach(t=>{
    const div=document.createElement('div'); div.className='template-item';
    div.innerHTML='<b>'+esc(t.name)+'</b><p>'+esc(t.desc)+'</p>';
    div.onclick=()=>{
      let first=null;
      Object.entries(t.files).forEach(([p,c])=>{
        if(state.files[p]===undefined) state.files[p]=c;
        if(!first) first=p;
      });
      save(); renderTree(); openFile(first);
      toast(t.name+' template added');
      if(window.innerWidth<=640) setSidebar(false);
    };
    list.appendChild(div);
  });
}
$('#search-input').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();
  const box=$('#search-results'); box.innerHTML='';
  if(q.length<2) return;
  let count=0;
  Object.entries(state.files).forEach(([path,content])=>{
    content.split('\n').forEach((line,i)=>{
      if(count>=60) return;
      if(line.toLowerCase().includes(q)){
        count++;
        const div=document.createElement('div'); div.className='search-hit';
        div.innerHTML='<div class="sf">'+esc(path)+':'+(i+1)+'</div><div class="sl">'+esc(line.trim())+'</div>';
        div.onclick=()=>{
          openFile(path);
          if(window.innerWidth<=640) setSidebar(false);
          setTimeout(()=>{ if(editor){ editor.revealLineInCenter(i+1); editor.setPosition({lineNumber:i+1,column:1}); editor.focus(); } },80);
        };
        box.appendChild(div);
      }
    });
  });
  if(!count) box.innerHTML='<p class="hint">No results.</p>';
});
function applySettings(){
  if(!editor) return;
  editor.updateOptions({
    wordWrap:state.settings.wrap?'on':'off',
    minimap:{enabled:state.settings.minimap},
    fontSize:state.settings.font
  });
  monaco.editor.setTheme(state.settings.theme);
}
$('#set-wrap').checked=state.settings.wrap;
$('#set-minimap').checked=state.settings.minimap;
$('#set-font').value=String(state.settings.font);
$('#set-theme').value=state.settings.theme;
$('#set-wrap').onchange=e=>{ state.settings.wrap=e.target.checked; save(); applySettings(); };
$('#set-minimap').onchange=e=>{ state.settings.minimap=e.target.checked; save(); applySettings(); };
$('#set-font').onchange=e=>{ state.settings.font=parseInt(e.target.value,10); save(); applySettings(); };
$('#set-theme').onchange=e=>{ state.settings.theme=e.target.value; save(); applySettings(); };
$('#btn-suggest').onclick=()=>{ if(editor){ editor.focus(); editor.trigger('keyboard','editor.action.triggerSuggest',{}); } };
$('#btn-reset').onclick=async()=>{
  const ok=await showModal({title:'Reset project?',text:'All files in the app will be replaced with the welcome project.',ok:'Reset'});
  if(!ok) return;
  state.files={...SEED_FILES}; state.folders=[]; state.open=['welcome','index.html']; state.active='welcome';
  Object.values(models).forEach(m=>m.dispose()); models={};
  save(); renderTree(); renderTabs(); activate('welcome'); toast('Project reset');
};

/* ---------- Save / Export via Android bridge ---------- */
function saveCurrentToDownloads(){
  const path=state.active;
  if(path==='welcome'){ toast('Open a file first'); return; }
  if(window.Android&&Android.saveFile) Android.saveFile(path.split('/').pop(),state.files[path]??'');
  else toast('Save is available in the Android app');
}
$('#btn-save-file').onclick=saveCurrentToDownloads;
$('#btn-export-zip').onclick=()=>{
  if(window.Android&&Android.exportZip) Android.exportZip(JSON.stringify(state.files));
  else toast('Export is available in the Android app');
};

/* ---------- Remote - SSH ---------- */
let term=null,termLoading=null,sshConnected=false,ctrlArmed=false;
function b64encodeUtf8(str){
  const bytes=new TextEncoder().encode(str);
  let bin=''; bytes.forEach(b=>bin+=String.fromCharCode(b));
  return btoa(bin);
}
function ensureTerminal(){
  if(term||termLoading) return termLoading;
  termLoading=(async()=>{
    const link=document.createElement('link'); link.rel='stylesheet'; link.href='xterm/xterm.css';
    document.head.appendChild(link);
    await loadScript('xterm/xterm.js');
    term=new Terminal({
      fontFamily:'"Cascadia Code",Consolas,monospace',fontSize:13,
      theme:{background:'#1e1e1e',foreground:'#cccccc',cursor:'#cccccc'},
      cursorBlink:true,scrollback:5000,convertEol:false
    });
    term.open($('#terminal'));
    term.writeln('VS Code Editor terminal');
    term.writeln('Connect with Remote - SSH (monitor icon) to open a shell.');
    fitTerminal();
    term.onData(data=>{
      if(ctrlArmed && data.length===1){
        const code=data.toUpperCase().charCodeAt(0)-64;
        if(code>=1&&code<=26) data=String.fromCharCode(code);
        ctrlArmed=false; $('#key-ctrl').classList.remove('on');
      }
      if(sshConnected&&window.Android&&Android.sshSend) Android.sshSend(b64encodeUtf8(data));
    });
    term.onResize(({cols,rows})=>{
      if(sshConnected&&window.Android&&Android.sshResize) Android.sshResize(cols,rows);
    });
    window.addEventListener('resize',fitTerminal);
  })();
  return termLoading;
}
function fitTerminal(){
  if(!term) return;
  const el=$('#terminal');
  const w=el.clientWidth,h=el.clientHeight;
  if(w<50||h<50) return;
  const cols=Math.max(20,Math.floor(w/7.8));
  const rows=Math.max(5,Math.floor(h/16.5));
  try{ term.resize(cols,rows); }catch(e){}
}
window.__sshData=function(b64){
  if(!term) return;
  const bin=atob(b64); const bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  term.write(bytes);
};
window.__sshStatus=function(status,message){
  const el=$('#ssh-status');
  if(status==='connected'){
    sshConnected=true;
    el.textContent='Connected: '+message;
    $('#btn-ssh-connect').classList.add('hidden');
    $('#btn-ssh-disconnect').classList.remove('hidden');
    $('#sb-ssh').classList.remove('hidden');
    $('#sb-ssh').textContent='SSH: '+message;
    showPanel('terminal');
    setTimeout(()=>{ fitTerminal(); if(term) term.focus(); },120);
    toast('SSH connected');
  }else if(status==='disconnected'){
    sshConnected=false;
    el.textContent=message||'Disconnected.';
    $('#btn-ssh-connect').classList.remove('hidden');
    $('#btn-ssh-disconnect').classList.add('hidden');
    $('#sb-ssh').classList.add('hidden');
    if(term) term.writeln('\r\n[SSH disconnected]');
  }else if(status==='error'){
    sshConnected=false;
    el.textContent='Error: '+message;
    $('#btn-ssh-connect').classList.remove('hidden');
    $('#btn-ssh-disconnect').classList.add('hidden');
    $('#sb-ssh').classList.add('hidden');
    showPanel('terminal');
    if(term) term.writeln('\r\n\x1b[31mSSH error: '+message+'\x1b[0m');
  }else{
    el.textContent=message;
  }
};
window.__sshHostKey=function(host,fingerprint,changed){
  const text=changed
    ? 'WARNING: the host key for '+host+' has CHANGED!\n\nNew fingerprint:\n'+fingerprint+'\n\nThis can mean the server was reinstalled — or someone is intercepting the connection. Accept only if you are sure.'
    : 'First connection to '+host+'.\n\nServer fingerprint:\n'+fingerprint+'\n\nAccept and remember this fingerprint?';
  showModal({title:changed?'Host key changed':'Verify host key',text,ok:'Accept',cancel:'Reject'}).then(ok=>{
    if(window.Android&&Android.sshHostKeyDecision) Android.sshHostKeyDecision(!!ok);
  });
};
$$('input[name="ssh-auth"]').forEach(r=>r.onchange=()=>{
  const key=document.querySelector('input[name="ssh-auth"]:checked').value==='key';
  $('#ssh-password-wrap').classList.toggle('hidden',key);
  $('#ssh-key-wrap').classList.toggle('hidden',!key);
});
$('#ssh-host').value=state.ssh.host||'';
$('#ssh-port').value=state.ssh.port||22;
$('#ssh-user').value=state.ssh.user||'';
$('#btn-ssh-connect').onclick=async()=>{
  const host=$('#ssh-host').value.trim();
  const port=parseInt($('#ssh-port').value,10)||22;
  const user=$('#ssh-user').value.trim();
  const auth=document.querySelector('input[name="ssh-auth"]:checked').value;
  const password=$('#ssh-password').value;
  const key=$('#ssh-key').value;
  const passphrase=$('#ssh-passphrase').value;
  if(!host||!user){ toast('Enter host and username'); return; }
  if(auth==='password'&&!password){ toast('Enter the password'); return; }
  if(auth==='key'&&!key.trim()){ toast('Paste the private key'); return; }
  if(!window.Android||!Android.sshConnect){ toast('SSH is available in the Android app'); return; }
  state.ssh={host,port,user}; save();
  await ensureTerminal();
  showPanel('terminal');
  if(term) term.writeln('\r\nConnecting to '+user+'@'+host+':'+port+' …');
  $('#ssh-status').textContent='Connecting…';
  Android.sshConnect(host,port,user,auth,password,key,passphrase);
  // Secrets live in memory only for the connection attempt
  $('#ssh-password').value=''; $('#ssh-passphrase').value='';
};
$('#btn-ssh-disconnect').onclick=()=>{
  if(window.Android&&Android.sshDisconnect) Android.sshDisconnect();
};
const KEY_SEQS={esc:'\x1b',tab:'\t',up:'\x1b[A',down:'\x1b[B',left:'\x1b[D',right:'\x1b[C',home:'\x1b[H',end:'\x1b[F',pgup:'\x1b[5~',pgdn:'\x1b[6~',pipe:'|',slash:'/',dash:'-',tilde:'~'};
$$('#extra-keys button').forEach(b=>b.onclick=()=>{
  const k=b.dataset.key;
  if(k==='ctrl'){
    ctrlArmed=!ctrlArmed; b.classList.toggle('on',ctrlArmed);
    if(term) term.focus();
    return;
  }
  const seq=KEY_SEQS[k];
  if(seq&&sshConnected&&window.Android&&Android.sshSend) Android.sshSend(b64encodeUtf8(seq));
  if(term) term.focus();
});

/* ---------- Back button / init ---------- */
window.__onBack=function(){
  if(window.__selectModeOn&&window.__exitSelectMode){ window.__exitSelectMode(); return true; }
  if(browserFullscreen){ setBrowserFullscreen(false); return true; }
  if(!$('#modal').classList.contains('hidden')){ closeModal(null); return true; }
  if(!$('#preview').classList.contains('hidden')){ $('#preview-close').click(); return true; }
  if(appFullscreen){ toggleAppFullscreen(); return true; }
  if(!$('#bottom-panel').classList.contains('hidden')){ $('#btn-close-panel').click(); return true; }
  if(sidebarOpen&&window.innerWidth<=640){ setSidebar(false); return true; }
  return false;
};
window.__toast=function(msg){ toast(msg); };

renderTree(); renderTabs(); renderTemplates();
if(window.innerWidth<=640) setSidebar(false);
initMonaco();

/* ---------- Language packs (download once, then offline) ---------- */
const CDN='https://cdn.jsdelivr.net/npm/';
const PACKS=[
 {id:'python',name:'Python',badge:'builtin',badgeText:'Built-in',desc:'Run Python with Pyodide (standard library). Already inside the app — works offline now.'},
 {id:'php',name:'PHP',badge:'builtin',badgeText:'Built-in',desc:'Run plain PHP 8.3 with php-wasm. Already inside the app — works offline now.'},
 {id:'sql',name:'SQL (SQLite)',badge:'run',badgeText:'Runs code',size:'~0.7 MB',desc:'Run SQL queries on a real SQLite database (sql.js) in the app.',
  files:[{url:CDN+'sql.js@1.13.0/dist/sql-wasm.js',path:'sql-wasm.js',size:49193},
         {url:CDN+'sql.js@1.13.0/dist/sql-wasm.wasm',path:'sql-wasm.wasm',size:659806}]},
 {id:'lua',name:'Lua',badge:'run',badgeText:'Runs code',size:'~0.2 MB',desc:'Run Lua scripts with the Fengari interpreter.',
  files:[{url:CDN+'fengari-web@0.1.4/dist/fengari-web.js',path:'fengari-web.js',size:219632}]},
 {id:'typescript',name:'TypeScript',badge:'run',badgeText:'Runs code',size:'~8.7 MB',desc:'Transpile TypeScript with the official compiler and run the JavaScript.',
  files:[{url:CDN+'typescript@5.9.3/lib/typescript.js',path:'typescript.js',size:9112572}]},
 {id:'clang',name:'C / C++',badge:'run',badgeText:'Runs code',size:'~60 MB',desc:'Compile and run single-file C/C++ with clang + lld (WebAssembly). First compile is slow; then it works offline.',
  files:[{url:'https://binji.github.io/wasm-clang/shared.js',path:'shared.js',size:23973},
         {url:'https://binji.github.io/wasm-clang/clang',path:'clang',size:31214472},
         {url:'https://binji.github.io/wasm-clang/lld',path:'lld',size:19490094},
         {url:'https://binji.github.io/wasm-clang/memfs',path:'memfs',size:345442},
         {url:'https://binji.github.io/wasm-clang/sysroot.tar',path:'sysroot.tar',size:9297920}],
  template:{'c/hello.c':'#include <stdio.h>\n\nint main(void) {\n    printf("Hello from C! %d\\n", 40 + 2);\n    return 0;\n}\n',
            'cpp/main.cpp':'#include <iostream>\n\nint main() {\n    std::cout << "Hello from C++!" << std::endl;\n    for (int i = 1; i <= 3; i++) std::cout << i * i << " ";\n    std::cout << std::endl;\n    return 0;\n}\n'}},
 {id:'java',name:'Java',badge:'run',badgeText:'Runs code',size:'~63 MB',desc:'Native AIDE-style: ECJ compiler + D8 dexer built into the app, your code runs on Android ART. Pack downloads android.jar once. Console programs; no Android app building.',
  files:[{url:'https://dl.google.com/android/repository/platform-34-ext7_r03.zip',path:'platform.zip',size:63180081,unzip:'android-34/android.jar',extractTo:'android.jar'}],
  template:{'java/Main.java':'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n        for (int i = 1; i <= 3; i++) System.out.print(i * i + " ");\n        System.out.println();\n    }\n}\n'}},
 {id:'go',name:'Go',badge:'run',badgeText:'Runs code',size:'~40 MB',desc:'Run simple Go programs with the Yaegi interpreter (WebAssembly).',
  files:[{url:CDN+'yaegi-wasm@1.0.2/src/wasm_exec.js',path:'wasm_exec.js',size:18375},
         {url:CDN+'yaegi-wasm@1.0.2/src/yaegi-browser.wasm',path:'yaegi-browser.wasm',size:39830837}],
  template:{'go/main.go':'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello from Go!", 40+2)\n\tfor i := 1; i <= 3; i++ {\n\t\tfmt.Println(i * i)\n\t}\n}\n'}},
 {id:'ruby',name:'Ruby',badge:'run',badgeText:'Run online',desc:'Run executes online (Wandbox) — needs internet. Syntax highlighting for .rb files works offline.'},
 {id:'csharp',name:'C#',badge:'run',badgeText:'Run online',size:'~30 KB',desc:'Syntax, snippets and a template offline. Run executes online (Wandbox) — needs internet.',
  files:[{url:CDN+'monaco-editor@0.52.2/min/vs/basic-languages/csharp/csharp.js',path:'csharp.js',size:30000}],
  template:{'csharp/Program.cs':'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        Console.WriteLine("Hello, C#!");\n    }\n}\n'}},
 {id:'rust',name:'Rust',badge:'run',badgeText:'Run online',size:'~30 KB',desc:'Syntax, snippets and a template offline. Run executes online (Wandbox) — needs internet.',
  files:[{url:CDN+'monaco-editor@0.52.2/min/vs/basic-languages/rust/rust.js',path:'rust.js',size:30000}],
  template:{'rust/main.rs':'fn main() {\n    println!("Hello, Rust!");\n}\n'}},
 {id:'kotlin',name:'Kotlin',badge:'run',badgeText:'Run online',size:'~20 KB',desc:'Syntax, snippets and a template offline. Run executes online — needs internet.',
  files:[{url:CDN+'monaco-editor@0.52.2/min/vs/basic-languages/kotlin/kotlin.js',path:'kotlin.js',size:20000}],
  template:{'kotlin/Main.kt':'fun main() {\n    println("Hello, Kotlin!")\n}\n'}},
];
const PACK_SNIPPETS={
 java:[['sout','System.out.println($1);'],['main','public static void main(String[] args) {\n    $0\n}'],['class','public class $1 {\n    $0\n}'],['fori','for (int i = 0; i < $1; i++) {\n    $0\n}']],
 c:[['printf','printf("$1\\n");'],['main','int main(void) {\n    $0\n    return 0;\n}'],['include','#include <$1>'],['for','for (int i = 0; i < $1; i++) {\n    $0\n}']],
 cpp:[['cout','std::cout << $1 << std::endl;'],['main','int main() {\n    $0\n    return 0;\n}'],['include','#include <$1>'],['vector','std::vector<$1> $2;']],
 csharp:[['cw','Console.WriteLine($1);'],['class','class $1\n{\n    $0\n}'],['foreach','foreach (var $1 in $2)\n{\n    $0\n}']],
 go:[['fmt.Println','fmt.Println($1)'],['func','func $1() {\n\t$0\n}'],['iferr','if err != nil {\n\treturn err\n}'],['for','for i := 0; i < $1; i++ {\n\t$0\n}']],
 rust:[['println','println!("$1");'],['fn','fn $1() {\n    $0\n}'],['let','let $1 = $2;'],['match','match $1 {\n    _ => $0,\n}']],
 kotlin:[['println','println($1)'],['fun','fun $1() {\n    $0\n}'],['val','val $1 = $2'],['when','when ($1) {\n    else -> $0\n}']],
};
let packsState={};
try{ packsState=JSON.parse(localStorage.getItem('vscode-packs')||'{}'); }catch(e){ packsState={}; }
const packProgress={};
function packInstalled(id){ return !!(packsState[id]&&packsState[id].installed); }
function fmtSize(bytes){
  if(!bytes) return '';
  if(bytes<1024) return bytes+' B';
  if(bytes<1024*1024) return (bytes/1024).toFixed(0)+' KB';
  return (bytes/1024/1024).toFixed(1)+' MB';
}
function renderPacks(){
  const list=$('#pack-list'); if(!list) return;
  list.innerHTML='';
  let total=0;
  PACKS.forEach(pack=>{
    const installed=packInstalled(pack.id);
    if(installed) total+=packsState[pack.id].size||0;
    const div=document.createElement('div'); div.className='pack-item';
    let html='<b>'+esc(pack.name)+'</b><span class="pack-badge '+pack.badge+'">'+esc(pack.badgeText)+'</span>'+
      '<p>'+esc(pack.desc)+(pack.size?' Download size: '+esc(pack.size)+'.':'')+'</p>';
    if(pack.badge==='builtin'){
      html+='<span class="hint" style="margin:0">✓ Installed in the app</span>';
    }else if(!pack.files){
      html+='<span class="hint" style="margin:0">Not available for download yet.</span>';
    }else if(installed){
      html+='<span class="hint" style="margin:0">✓ Installed ('+fmtSize(packsState[pack.id].size)+') — works offline</span><br>'+
        (pack.template?'<button class="pack-btn template" data-act="template">Add template</button>':'')+
        '<button class="pack-btn remove" data-act="remove">Remove</button>';
    }else if(packProgress[pack.id]!==undefined){
      html+='<span class="hint" style="margin:0">Downloading… '+packProgress[pack.id]+'%</span>'+
        '<div class="pack-progress"><div style="width:'+packProgress[pack.id]+'%"></div></div>';
    }else{
      html+='<button class="pack-btn" data-act="download">⬇ Download</button>';
    }
    div.innerHTML=html;
    div.querySelectorAll('button[data-act]').forEach(btn=>{
      btn.onclick=()=>{
        const act=btn.dataset.act;
        if(act==='download'){
          if(!window.Android||!Android.downloadPack){ toast('Downloads work in the Android app'); return; }
          packProgress[pack.id]=0; renderPacks();
          Android.downloadPack(pack.id,JSON.stringify(pack.files));
        }else if(act==='remove'){
          if(window.Android&&Android.removePack) Android.removePack(pack.id);
        }else if(act==='template'&&pack.template){
          let first=null;
          Object.entries(pack.template).forEach(([p,c])=>{
            if(state.files[p]===undefined) state.files[p]=c;
            if(!first) first=p;
          });
          save(); renderTree(); openFile(first); toast(pack.name+' template added');
          if(window.innerWidth<=640) setSidebar(false);
        }
      };
    });
    list.appendChild(div);
  });
  $('#pack-total').textContent=total?('Downloaded packs total: '+fmtSize(total)):'No downloaded packs yet.';
}
window.__packProgress=function(id,pct){ packProgress[id]=pct; renderPacks(); };
window.__packDone=function(id,ok,message){
  delete packProgress[id];
  if(ok){
    toast(id+' pack installed — works offline now');
    registerPackSnippets(id);
    const pack=PACKS.find(p=>p.id===id);
    const samples={'sql':{'sql/query.sql':'CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO users (name) VALUES (\'Migdad\'), (\'Sara\');\nSELECT * FROM users;\n'},
      'lua':{'lua/main.lua':'print("Hello from Lua!")\nfor i = 1, 3 do print(i, i * i) end\n'},
      'typescript':{'ts/main.ts':'const name: string = "Migdad";\nconsole.log("Hello, " + name);\n'}};
    const add=(pack&&pack.template)||samples[id];
    if(add){
      let first=null;
      Object.entries(add).forEach(([p,c])=>{ if(state.files[p]===undefined) state.files[p]=c; if(!first) first=p; });
      save(); renderTree(); if(first) openFile(first);
    }
  }
  else toast('Download failed: '+message);
  renderPacks();
};
window.__packsState=function(json){
  try{ packsState=JSON.parse(json); }catch(e){ packsState={}; }
  localStorage.setItem('vscode-packs',JSON.stringify(packsState));
  renderPacks();
  Object.keys(packsState).forEach(id=>{ if(packInstalled(id)) registerPackSnippets(id); });
};
const registeredPackSnippets=new Set();
function registerPackSnippets(id){
  if(registeredPackSnippets.has(id)||typeof monaco==='undefined') return;
  const list=PACK_SNIPPETS[id];
  if(!list) return;
  registeredPackSnippets.add(id);
  const lang=id==='c'?'cpp':id;
  monaco.languages.registerCompletionItemProvider(lang,{
    provideCompletionItems(model,position){
      const word=model.getWordUntilPosition(position);
      const range={startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:word.startColumn,endColumn:word.endColumn};
      return {suggestions:list.map(([label,insert],i)=>({
        label,kind:monaco.languages.CompletionItemKind.Snippet,insertText:insert,
        insertTextRules:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        detail:id+' pack snippet',sortText:'0'+i+label,range}))};
    }
  });
}
function needPack(id,name){
  showPanel('output');
  outLine(name+' pack is not downloaded yet. Open Extensions / Languages (squares icon), press Download once, then it works offline.','err');
  showView('extensions');
}

/* ---------- Pack runtimes: SQL / Lua / TypeScript ---------- */
let sqlDb=null,sqlLoading=null;
async function runSql(code,path){
  if(!packInstalled('sql')){ needPack('sql','SQL'); return; }
  showPanel('output');
  if(!sqlDb){
    if(!sqlLoading){
      outLine('Loading SQLite (sql.js)…','sys');
      sqlLoading=(async()=>{
        await loadScript('packs/sql/sql-wasm.js');
        const SQL=await initSqlJs({locateFile:f=>'packs/sql/'+f});
        return new SQL.Database();
      })();
    }
    try{ sqlDb=await sqlLoading; }catch(e){ sqlLoading=null; outLine('SQL failed to load: '+e.message,'err'); return; }
  }
  outLine('sqlite> '+path,'sys');
  try{
    const results=sqlDb.exec(code);
    if(!results.length){ outLine('OK — statement executed, no rows returned.'); }
    results.forEach(r=>{
      outLine(r.columns.join(' | '));
      outLine(r.columns.map(()=> '---').join(' | '));
      r.values.forEach(row=>outLine(row.map(v=>v===null?'NULL':String(v)).join(' | ')));
      outLine('('+r.values.length+' row'+(r.values.length===1?'':'s')+')');
    });
  }catch(e){ outLine('SQL error: '+e.message,'err'); }
}
let luaLoading=null;
async function runLua(code,path){
  if(!packInstalled('lua')){ needPack('lua','Lua'); return; }
  showPanel('output');
  if(!luaLoading){
    outLine('Loading Lua (Fengari)…','sys');
    luaLoading=loadScript('packs/lua/fengari-web.js');
  }
  try{ await luaLoading; }catch(e){ luaLoading=null; outLine('Lua failed to load: '+e.message,'err'); return; }
  outLine('$ lua '+path,'sys');
  const fengari=window.fengari;
  const {lua,lauxlib,lualib,to_luastring,to_jsstring}=fengari;
  const L=lauxlib.luaL_newstate();
  lualib.luaL_openlibs(L);
  const origLog=console.log,origErr=console.error;
  console.log=(...a)=>outLine(a.map(String).join('\t'));
  console.error=(...a)=>outLine(a.map(String).join('\t'),'err');
  try{
    const status=lauxlib.luaL_dostring(L,to_luastring(code));
    if(status!==lua.LUA_OK){
      const msg=lua.lua_tostring(L,-1);
      outLine('Lua error: '+(msg?to_jsstring(msg):'unknown'),'err');
    }else{
      outLine('[Process exited with code 0]','sys');
    }
  }finally{
    console.log=origLog; console.error=origErr;
    lua.lua_close(L);
  }
}
let tsLoading=null;
async function runTypeScript(code,path){
  if(!packInstalled('typescript')){ needPack('typescript','TypeScript'); return; }
  showPanel('output');
  if(!tsLoading){
    outLine('Loading TypeScript compiler…','sys');
    tsLoading=loadScript('packs/typescript/typescript.js');
  }
  try{ await tsLoading; }catch(e){ tsLoading=null; outLine('TypeScript failed to load: '+e.message,'err'); return; }
  const ts=window.ts;
  const result=ts.transpileModule(code,{
    compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None},
    reportDiagnostics:true
  });
  if(result.diagnostics&&result.diagnostics.length){
    result.diagnostics.forEach(d=>outLine(ts.flattenDiagnosticMessageText(d.messageText,'\n'),'err'));
  }
  runJs(result.outputText,path);
}

renderPacks();
if(window.Android&&Android.listPacks) Android.listPacks();

/* ---------- C/C++ (wasm-clang pack), Go (Yaegi pack), Java (native ECJ+D8) ---------- */
function stripAnsi(s){ return s.replace(/\x1b\[[0-9;]*m/g,''); }
async function stdinPrompt(code,patterns){
  if(!patterns.some(p=>code.includes(p))) return '';
  const v=await showModal({title:'Program input',text:'This program reads input. Type it here (one line):',input:'',ok:'Run'});
  return v===null?'':v+'\n';
}
let clangApi=null,clangLoading=null;
async function runClang(code,path){
  if(!packInstalled('clang')){
    const choice=await showModal({title:'C/C++ pack not downloaded',text:'Download the C/C++ pack (~60 MB) in Extensions / Languages to run offline, or run online now (needs internet, sends this file only).',ok:'Run Online',cancel:'Open Extensions'});
    if(choice) await runOnline(code,path,path.endsWith('.c')?'c':'cpp');
    else showView('extensions');
    return;
  }
  showPanel('output');
  const stdin=await stdinPrompt(code,['scanf','cin','getline','fgets','getchar']);
  if(!clangApi){
    if(!clangLoading){
      outLine('Loading clang/lld (first compile is slow)…','sys');
      clangLoading=(async()=>{
        await loadScript('packs/clang/shared.js');
        const API=new Function('return API')();
        const api=new API({
          readBuffer:async f=>{ const r=await fetch(f); if(!r.ok) throw new Error('Missing '+f); return r.arrayBuffer(); },
          compileStreaming:async f=>{ const r=await fetch(f); if(!r.ok) throw new Error('Missing '+f); return WebAssembly.compile(await r.arrayBuffer()); },
          hostWrite:s=>out(stripAnsi(s)),
          clang:'packs/clang/clang',lld:'packs/clang/lld',
          memfs:'packs/clang/memfs',sysroot:'packs/clang/sysroot.tar'
        });
        await api.ready;
        return api;
      })();
    }
    try{ clangApi=await clangLoading; }
    catch(e){ clangLoading=null; outLine('clang failed to load: '+e.message,'err'); return; }
  }
  outLine('$ clang '+path+' && ./a.out','sys');
  try{
    clangApi.memfs.setStdinStr(stdin);
    await clangApi.compileLinkRun(code);
    outLine('[Process exited]','sys');
  }catch(e){
    outLine('Compile/run error: '+(e.message||e),'err');
  }
}
let goLoading=null,goReady=false;
async function runGo(code,path){
  if(!packInstalled('go')){
    const choice=await showModal({title:'Go pack not downloaded',text:'Download the Go pack (~40 MB) in Extensions / Languages to run offline, or run online now (needs internet, sends this file only).',ok:'Run Online',cancel:'Open Extensions'});
    if(choice) await runOnline(code,path,'go');
    else showView('extensions');
    return;
  }
  showPanel('output');
  if(!goReady){
    if(!goLoading){
      outLine('Loading Go interpreter (Yaegi)…','sys');
      goLoading=(async()=>{
        await loadScript('packs/go/wasm_exec.js');
        const go=new Go();
        const result=await WebAssembly.instantiateStreaming(fetch('packs/go/yaegi-browser.wasm'),go.importObject)
          .catch(async()=>WebAssembly.instantiate(await (await fetch('packs/go/yaegi-browser.wasm')).arrayBuffer(),go.importObject));
        go.run(result.instance);
        await new Promise(r=>setTimeout(r,300));
        if(!window.yaegi||!window.yaegi.eval) throw new Error('Yaegi did not initialize');
      })();
    }
    try{ await goLoading; goReady=true; }
    catch(e){ goLoading=null; outLine('Go failed to load: '+e.message,'err'); return; }
  }
  outLine('$ go run '+path,'sys');
  const origLog=console.log,origErr=console.error;
  console.log=(...a)=>outLine(a.map(String).join(' '));
  console.error=(...a)=>outLine(a.map(String).join(' '),'err');
  try{
    const result=window.yaegi.eval(code);
    if(result&&result.success===false) outLine('Go error: '+result.error,'err');
    else outLine('[Process exited with code 0]','sys');
  }catch(e){ outLine('Go error: '+(e.message||e),'err'); }
  finally{ console.log=origLog; console.error=origErr; }
}
window.__javaOutput=function(text,error){ out(text,error?'err':undefined); };
window.__javaDone=function(ok){ outLine(ok?'[Process exited with code 0]':'[Process exited with code 1]','sys'); };
async function runJava(code,path){
  if(!packInstalled('java')){
    const choice=await showModal({title:'Java pack not downloaded',text:'Download the Java pack (~63 MB, android.jar) in Extensions / Languages to run natively offline, or run online now (needs internet, sends this file only).',ok:'Run Online',cancel:'Open Extensions'});
    if(choice) await runOnline(code,path,'java');
    else showView('extensions');
    return;
  }
  showPanel('output');
  const stdin=await stdinPrompt(code,['Scanner','readLine','BufferedReader']);
  if(!window.Android||!Android.runJava){ outLine('Java execution works in the Android app.','err'); return; }
  Android.runJava(path.split('/').pop(),code,stdin);
}

/* ---------- Online execution (Wandbox, Piston fallback) ---------- */
const ONLINE={
  rs:{name:'Rust',wandbox:'rust-1.85.1',piston:['rust','1.68.2']},
  cs:{name:'C#',wandbox:'mono-6.12.0.199',piston:['csharp','6.12.0']},
  kt:{name:'Kotlin',wandbox:null,piston:['kotlin','1.8.20']},
  kts:{name:'Kotlin',wandbox:null,piston:['kotlin','1.8.20']},
  rb:{name:'Ruby',wandbox:'ruby-3.3.11',piston:['ruby','3.0.1']},
  c:{name:'C',wandbox:'gcc-13.2.0-c',piston:['c','10.2.0']},
  cpp:{name:'C++',wandbox:'gcc-13.2.0',piston:['c++','10.2.0']},
  go:{name:'Go',wandbox:'go-1.23.12',piston:['go','1.16.2']},
  java:{name:'Java',wandbox:'openjdk-jdk-21+35',piston:['java','15.0.2']},
};
async function fetchWithTimeout(url,options,ms){
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),ms);
  try{ return await fetch(url,{...options,signal:ctrl.signal}); }
  finally{ clearTimeout(timer); }
}
async function runOnline(code,path,ext){
  const cfg=ONLINE[ext];
  if(!cfg){ showPanel('output'); outLine('Online run is not available for .'+ext,'err'); return; }
  if(!localStorage.getItem('vscode-online-notice')){
    const ok=await showModal({title:'🌐 Run Online',text:'Online run sends ONLY this file\'s code to an external server (Wandbox/Piston) to execute it. Your other project files are not sent. Local packs run offline and send nothing.\n\nContinue?',ok:'Run Online',cancel:'Cancel'});
    if(!ok) return;
    localStorage.setItem('vscode-online-notice','1');
  }
  showPanel('output');
  const stdin=await stdinPrompt(code,['scanf','cin','Scanner','readLine','input(','gets','fmt.Scan','read_line','Console.ReadLine']);
  outLine('🌐 Run Online — '+cfg.name+' ('+path+')','sys');
  let lastError='';
  if(cfg.wandbox){
    try{
      outLine('Sending to Wandbox…','sys');
      const resp=await fetchWithTimeout('https://wandbox.org/api/compile.json',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({compiler:cfg.wandbox,code,stdin})
      },90000);
      const text=await resp.text();
      let data=null; try{ data=JSON.parse(text); }catch(e){}
      if(resp.ok&&data){
        if(data.compiler_error) out(data.compiler_error.endsWith('\n')?data.compiler_error:data.compiler_error+'\n','err');
        if(data.program_output) out(data.program_output);
        if(data.program_error) out(data.program_error.endsWith('\n')?data.program_error:data.program_error+'\n','err');
        outLine('[Online process exited with code '+(data.status??'?')+']','sys');
        return;
      }
      lastError='Wandbox HTTP '+resp.status+(text?' — '+text.slice(0,120):'');
    }catch(e){
      lastError=e.name==='AbortError'?'Wandbox timed out (90s)':'Wandbox unreachable: '+e.message;
    }
    outLine(lastError+'. Trying Piston…','err');
  }
  try{
    const resp=await fetchWithTimeout('https://emkc.org/api/v2/piston/execute',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({language:cfg.piston[0],version:cfg.piston[1],
        files:[{name:path.split('/').pop(),content:code}],stdin})
    },60000);
    const data=await resp.json().catch(()=>null);
    if(resp.ok&&data&&data.run){
      if(data.compile&&data.compile.stderr) out(data.compile.stderr,'err');
      if(data.run.stdout) out(data.run.stdout);
      if(data.run.stderr) out(data.run.stderr,'err');
      outLine('[Online process exited with code '+data.run.code+']','sys');
      return;
    }
    const msg=data&&data.message?data.message:('HTTP '+resp.status);
    outLine('Online run failed: '+msg,'err');
    if(/whitelist/i.test(msg)) outLine('The public Piston API is whitelist-only now. Try again later, download the local pack if one exists, or use SSH to run on your laptop.','err');
  }catch(e){
    outLine('Online run failed: '+(e.name==='AbortError'?'timed out':e.message)+'. Check your internet connection.','err');
  }
}

/* ---------- Integrated Browser ---------- */
let previewHistory=[],previewIndex=-1,previewIsExternal=false,previewCurrentAddress='';
const origShowPreview=showPreview;
showPreview=function(html,address,opts){
  previewIsExternal=false;
  $('#preview-note').classList.add('hidden');
  origShowPreview(html,address);
  $('#preview-address').value=address||'http://127.0.0.1:8000/';
  previewCurrentAddress=$('#preview-address').value;
  const entry={type:'html',html,address:previewCurrentAddress};
  if(opts&&opts.replace&&previewIndex>=0){
    previewHistory[previewIndex]=entry;
  }else{
    previewHistory=previewHistory.slice(0,previewIndex+1);
    previewHistory.push(entry);
    previewIndex=previewHistory.length-1;
  }
};
/* Resolve a Browser address to a project file path, or null if it is not one.
   Accepts 127.0.0.1:8000/<path>, workspace://<path>, /<path>, and a bare
   filename/path matching a project file. */
function resolveBrowserPath(url){
  let candidate=String(url||'').trim();
  if(!candidate) return null;
  let local=false;
  const prefixes=['http://127.0.0.1:8000/','https://127.0.0.1:8000/','127.0.0.1:8000/',
    'http://localhost:8000/','https://localhost:8000/','localhost:8000/','workspace://'];
  for(const p of prefixes){
    if(candidate.toLowerCase().startsWith(p)){ candidate=candidate.slice(p.length); local=true; break; }
  }
  if(candidate.startsWith('/')){ candidate=candidate.slice(1); local=true; }
  candidate=candidate.split(/[?#]/)[0];
  try{ candidate=decodeURIComponent(candidate); }catch(e){}
  if(!candidate) return local?'':null;
  if(state.files[candidate]!==undefined) return candidate;
  if(!local&&candidate.includes('://')) return null;
  const matches=Object.keys(state.files).filter(p=>p.endsWith('/'+candidate)).sort();
  if(matches.length) return matches[0];
  return local?candidate:null;
}
function openBrowserHome(){
  const index=Object.keys(state.files).find(p=>p==='index.html')||Object.keys(state.files).find(p=>p.endsWith('/index.html'));
  if(index){
    const dir=index.includes('/')?index.slice(0,index.lastIndexOf('/')):'';
    showPreview(inlineAssets(state.files[index],dir),'http://127.0.0.1:8000/'+index);
  }else{
    showPreview('<body style="font-family:sans-serif;padding:24px"><h2>Browser</h2><p>No index.html in the project yet. Type a URL above, or create index.html and press Run.</p></body>','http://127.0.0.1:8000/');
  }
}
function navigateBrowser(url){
  url=String(url||'').trim();
  if(!url) return;
  const path=resolveBrowserPath(url);
  if(path!==null){
    if(path===''||state.files[path]===undefined){
      const missing=path||'index.html';
      showPreview(phpPageShell('404 Not Found',
        '<div style="padding:24px;font-family:sans-serif"><h2 style="margin:0 0 8px">404 Not Found</h2>'
        +'<p style="color:#555">No file <b>'+esc(missing)+'</b> in this project. '
        +'Try <b>127.0.0.1:8000/index.php</b> or <b>127.0.0.1:8000/index.html</b>.</p></div>'),
        'http://127.0.0.1:8000/'+missing);
      return;
    }
    const ext=(path.split('.').pop()||'').toLowerCase();
    if(ext==='php'){
      /* Executing, not showing source: latest saved code, result in Browser. */
      if(isLaravelPhp(state.files[path],path)){
        const msg='This is a Laravel file. The full Laravel framework and MySQL server do not run inside the app — use plain PHP files to run here, and export Laravel projects to a real host.';
        showPanel('output'); outLine(msg,'err');
        showPreview(phpErrorPage(msg,path),phpAddress(path));
      }else{
        runPhp(state.files[path],path);
      }
    }else if(ext==='html'||ext==='htm'){
      const dir=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
      showPreview(inlineAssets(state.files[path],dir),'http://127.0.0.1:8000/'+path);
    }else{
      showPreview(phpTextPage(state.files[path],path),'http://127.0.0.1:8000/'+path);
    }
    return;
  }
  if(!/^https?:\/\//i.test(url)) url='https://'+url;
  previewIsExternal=true;
  previewHtml='';
  previewCurrentAddress=url;
  $('#preview').classList.remove('hidden');
  $('#preview-note').classList.remove('hidden');
  $('#preview-address').value=url;
  $('#preview-frame').removeAttribute('srcdoc');
  $('#preview-frame').src=url;
  previewHistory=previewHistory.slice(0,previewIndex+1);
  previewHistory.push({type:'url',address:url});
  previewIndex=previewHistory.length-1;
}
$('#btn-browser').onclick=openBrowserHome;
$('#preview-home').onclick=openBrowserHome;
$('#preview-address').addEventListener('keydown',e=>{ if(e.key==='Enter') navigateBrowser(e.target.value); });
$('#preview-external').onclick=()=>{
  const url=$('#preview-address').value;
  if(window.Android&&Android.openExternal) Android.openExternal(url);
  else window.open(url,'_blank');
};
$('#preview-back').onclick=()=>{
  if(previewIndex>0){
    previewIndex--;
    const entry=previewHistory[previewIndex];
    if(entry.type==='html'){ previewIsExternal=false; $('#preview-note').classList.add('hidden'); origShowPreview(entry.html,entry.address); $('#preview-address').value=entry.address; previewCurrentAddress=entry.address; }
    else navigateBrowser(entry.address);
  }else{
    $('#preview-close').click();
  }
};
$('#preview-forward').onclick=()=>{
  if(previewIndex<previewHistory.length-1){
    previewIndex++;
    const entry=previewHistory[previewIndex];
    if(entry.type==='html'){ previewIsExternal=false; $('#preview-note').classList.add('hidden'); origShowPreview(entry.html,entry.address); $('#preview-address').value=entry.address; previewCurrentAddress=entry.address; }
    else navigateBrowser(entry.address);
  }
};
$('#preview-reload').onclick=()=>{
  if(previewIsExternal){ const f=$('#preview-frame'); f.src=f.src; return; }
  /* Reload re-runs project pages with the latest saved code. */
  const path=resolveBrowserPath(previewCurrentAddress);
  if(path&&state.files[path]!==undefined){
    const ext=(path.split('.').pop()||'').toLowerCase();
    if(ext==='php'&&!isLaravelPhp(state.files[path],path)){
      runPhp(state.files[path],path,{replaceHistory:true});
      return;
    }
    if(ext==='html'||ext==='htm'){
      const dir=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'';
      showPreview(inlineAssets(state.files[path],dir),previewCurrentAddress,{replace:true});
      return;
    }
  }
  $('#preview-frame').srcdoc=previewHtml;
};

/* ---------- CodeSnap ---------- */
const SNAP_GRADIENTS=[
  ['#667eea','#764ba2'],['#f093fb','#f5576c'],['#4facfe','#00f2fe'],
  ['#43e97b','#38f9d7'],['#fa709a','#fee140']
];
let snapGradient=0;
const TOKEN_COLORS=[
  [/keyword|storage|operator/, '#569cd6'],
  [/string/, '#ce9178'],
  [/number/, '#b5cea8'],
  [/comment/, '#6a9955'],
  [/type|class|interface|namespace/, '#4ec9b0'],
  [/function|method/, '#dcdcaa'],
  [/variable|parameter/, '#9cdcfe'],
  [/tag/, '#569cd6'],
  [/attribute/, '#9cdcfe'],
  [/regexp/, '#d16969'],
  [/constant/, '#4fc1ff'],
];
function tokenColor(type){
  for(const [re,color] of TOKEN_COLORS) if(re.test(type)) return color;
  return '#d4d4d4';
}
let capturedSnapSelection=null;
function captureSnapSelection(){
  try{
    if(!editor||state.active==='welcome') return;
    const sel=editor.getSelection();
    if(sel&&!sel.isEmpty()){
      capturedSnapSelection={path:state.active,
        startLine:sel.startLineNumber,startColumn:sel.startColumn,
        endLine:sel.endLineNumber,endColumn:sel.endColumn,
        text:editor.getModel().getValueInRange(sel),at:Date.now()};
    }
  }catch(e){}
}
function snapSource(){
  /* CodeSnap photographs ONLY the selected code — never the whole file
     unless the user explicitly selected all of it. */
  if(!editor||state.active==='welcome') return null;
  const path=state.active;
  let sel=null, raw=null;
  const cur=editor.getSelection();
  if(cur&&!cur.isEmpty()){
    sel={startLine:cur.startLineNumber,startColumn:cur.startColumn,endLine:cur.endLineNumber,endColumn:cur.endColumn};
    raw=editor.getModel().getValueInRange(cur);
  }else if(capturedSnapSelection&&capturedSnapSelection.path===path&&Date.now()-capturedSnapSelection.at<8000){
    sel=capturedSnapSelection; raw=capturedSnapSelection.text;
  }
  if(!sel||raw===null||raw==='') return null;
  let endLine=sel.endLine;
  if(sel.endColumn===1&&endLine>sel.startLine) endLine--; /* selection ending at line start excludes that line */
  const rawLines=raw.replace(/\t/g,'    ').split('\n');
  if(sel.endColumn===1&&rawLines.length>1&&rawLines[rawLines.length-1]==='') rawLines.pop();
  /* dedent common leading whitespace so the snap looks clean */
  const indents=rawLines.filter(l=>l.trim()).map(l=>l.match(/^ */)[0].length);
  const dedent=indents.length?Math.min(...indents):0;
  const lines=rawLines.map(l=>l.slice(dedent));
  const capped=lines.length>60;
  const shown=lines.slice(0,60);
  return {path,code:shown.join('\n'),rawCode:raw,lines:shown,selected:true,capped,
    startLine:sel.startLine,endLine};
}
function renderCodeSnap(){
  const src=snapSource();
  if(!src) return;
  const {path,code,lines,capped,startLine,endLine}=src;
  window.__lastSnap=src;
  const rangeLabel=startLine===endLine?('line '+startLine):('lines '+startLine+'-'+endLine);
  const sub=$('#codesnap-subtitle');
  if(sub) sub.textContent=path.split('/').pop()+' · '+rangeLabel;
  const lang=langOf(path);
  const padding=parseInt($('#snap-padding').value,10)||40;
  const showLines=$('#snap-lines').checked;
  const scale=2;
  const fontSize=15,lineHeight=22,charWidth=9.03;
  const maxLen=Math.max(20,...lines.map(l=>l.length));
  const codeWidth=Math.min(1100,Math.max(420,maxLen*charWidth+(showLines?52:24)));
  const titleHeight=44;
  const codeHeight=lines.length*lineHeight+28;
  const width=codeWidth+padding*2;
  const height=titleHeight+codeHeight+padding*2;
  const canvas=$('#codesnap-canvas');
  canvas.width=width*scale; canvas.height=height*scale;
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  const grad=ctx.createLinearGradient(0,0,width,height);
  grad.addColorStop(0,SNAP_GRADIENTS[snapGradient][0]);
  grad.addColorStop(1,SNAP_GRADIENTS[snapGradient][1]);
  ctx.fillStyle=grad; ctx.fillRect(0,0,width,height);
  // window card
  const x=padding,y=padding,w=codeWidth,h=titleHeight+codeHeight,r=12;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=28; ctx.shadowOffsetY=10;
  ctx.fillStyle='#1e1e1e';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.clip();
  ctx.fillStyle='#2d2d2d'; ctx.fillRect(x,y,w,titleHeight);
  ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{
    ctx.fillStyle=c; ctx.beginPath();
    ctx.arc(x+22+i*22,y+titleHeight/2,7,0,Math.PI*2); ctx.fill();
  });
  ctx.fillStyle='#cccccc'; ctx.font='13px sans-serif'; ctx.textAlign='center';
  ctx.fillText(path.split('/').pop()+' · '+rangeLabel+(capped?' (first 60 lines)':''),x+w/2,y+titleHeight/2+4.5);
  ctx.textAlign='left';
  ctx.font=fontSize+'px "Cascadia Code",Consolas,monospace';
  let tokenLines=null;
  try{ tokenLines=monaco.editor.tokenize(code,lang); }catch(e){}
  lines.forEach((line,i)=>{
    const ly=y+titleHeight+24+i*lineHeight;
    let lx=x+18;
    if(showLines){
      ctx.fillStyle='#858585'; ctx.textAlign='right';
      ctx.fillText(String(startLine+i),x+44,ly);
      ctx.textAlign='left';
      lx=x+56;
    }
    const tokens=tokenLines&&tokenLines[i];
    if(tokens&&tokens.length){
      tokens.forEach((tok,ti)=>{
        const start=tok.offset;
        const end=ti+1<tokens.length?tokens[ti+1].offset:line.length;
        const text=line.slice(start,end);
        if(!text) return;
        ctx.fillStyle=tokenColor(tok.type||'');
        ctx.fillText(text,lx,ly);
        lx+=ctx.measureText(text).width;
      });
    }else{
      ctx.fillStyle='#d4d4d4'; ctx.fillText(line,lx,ly);
    }
  });
  ctx.restore();
}
function openCodeSnap(){
  if(!snapSource()){
    window.__snapAfterSelect=true;
    if(window.__selectMode) window.__selectMode.enter();
    toast('Select code first — tap the start, then the end');
    return;
  }
  $('#codesnap').classList.remove('hidden');
  renderCodeSnap();
}
/* capture the selection on pointerdown, before the tap can collapse it */
['pointerdown','touchstart'].forEach(ev=>
  $('#btn-codesnap').addEventListener(ev,captureSnapSelection,{capture:true,passive:true}));
$('#btn-codesnap').onclick=openCodeSnap;
$('#codesnap-close').onclick=()=>$('#codesnap').classList.add('hidden');
$$('.snap-gradients .grad').forEach((b,i)=>{
  if(i===0) b.classList.add('on');
  b.onclick=()=>{
    snapGradient=parseInt(b.dataset.grad,10);
    $$('.snap-gradients .grad').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    renderCodeSnap();
  };
});
$('#snap-lines').onchange=renderCodeSnap;
$('#snap-padding').oninput=renderCodeSnap;
function snapPngBase64(){
  return $('#codesnap-canvas').toDataURL('image/png').split(',')[1];
}
$('#snap-save').onclick=()=>{
  const name='codesnap-'+Date.now()+'.png';
  if(window.Android&&Android.savePng) Android.savePng(snapPngBase64(),name);
  else toast('Save works in the Android app');
};
$('#snap-share').onclick=()=>{
  const name='codesnap-'+Date.now()+'.png';
  if(window.Android&&Android.sharePng) Android.sharePng(snapPngBase64(),name);
  else toast('Share works in the Android app');
};
// CodeSnap entry at top of Extensions panel
(function(){
  const list=$('#pack-list');
  const div=document.createElement('div'); div.className='pack-item';
  div.innerHTML='<b>📷 CodeSnap</b><span class="pack-badge builtin">Installed</span>'+
    '<p>Select code first (✂ Select), then CodeSnap photographs only the selected part with a gradient background. Save PNG or share. Works offline.</p>'+
    '<button class="pack-btn">Open CodeSnap</button>';
  ['pointerdown','touchstart'].forEach(ev=>
    div.querySelector('button').addEventListener(ev,captureSnapSelection,{capture:true,passive:true}));
  div.querySelector('button').onclick=openCodeSnap;
  list.parentNode.insertBefore(div,list);
})();
if(editor&&editor.addCommand){
  // registered after monaco init in practice via toolbar button
}

/* ---------- Top menu bar (File Edit Selection View Go Run Terminal Help) ---------- */
function needEditor(){
  if(!editor||state.active==='welcome'){ toast('Open a file first'); return false; }
  return true;
}
function edAction(id){ if(needEditor()){ editor.focus(); editor.trigger('menu',id,{}); } }
function openView(view){
  if(currentView===view&&sidebarOpen){ setSidebar(true); return; }
  showView(view);
}
async function clipboardWrite(text){
  try{ await navigator.clipboard.writeText(text); return true; }catch(e){}
  try{
    const ta=document.createElement('textarea');
    ta.value=text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    const ok=document.execCommand('copy'); ta.remove(); return ok;
  }catch(e){ return false; }
}
function selectionText(){
  if(!editor) return '';
  const model=editor.getModel(), sel=editor.getSelection();
  return (model&&sel)?model.getValueInRange(sel):'';
}
async function menuCopy(cut){
  if(!needEditor()) return;
  const text=selectionText();
  if(!text){ toast('Select some code first'); return; }
  if(!(await clipboardWrite(text))){ toast('Copy blocked — long-press the code to copy'); return; }
  if(cut) editor.executeEdits('menu',[{range:editor.getSelection(),text:''}]);
  editor.focus(); toast(cut?'Cut':'Copied');
}
async function menuPaste(){
  if(!needEditor()) return;
  try{
    const text=await navigator.clipboard.readText();
    if(text){ editor.executeEdits('menu',[{range:editor.getSelection(),text,forceMoveMarkers:true}]); toast('Pasted'); }
    editor.focus();
  }catch(e){ toast('Paste blocked — long-press in the editor and tap Paste'); }
}
function selectAllCode(){
  if(!needEditor()) return false;
  const model=editor.getModel();
  if(!model) return false;
  editor.setSelection(model.getFullModelRange());
  editor.revealLine(1);
  editor.focus();
  toast('Selected all ('+model.getLineCount()+' lines)');
  return true;
}
function zoomFont(delta){
  state.settings.font=Math.min(24,Math.max(10,(state.settings.font||14)+delta));
  const sel=$('#set-font');
  if([...sel.options].some(o=>parseInt(o.value,10)===state.settings.font)) sel.value=String(state.settings.font);
  save(); applySettings(); toast('Font size '+state.settings.font);
}
async function goToFile(){
  const files=Object.keys(state.files).sort();
  const name=await showModal({title:'Go to File',text:files.join('\n'),input:'',ok:'Open'});
  if(!name) return;
  const q=name.trim().toLowerCase(); if(!q) return;
  const hit=files.find(f=>f.toLowerCase()===q)
    ||files.find(f=>f.toLowerCase().endsWith('/'+q))
    ||files.find(f=>f.toLowerCase().includes(q));
  if(hit){ openFile(hit); if(window.innerWidth<=640) setSidebar(false); }
  else toast('No file matching: '+name.trim());
}
async function goToLine(){
  if(!needEditor()) return;
  const total=editor.getModel().getLineCount();
  const v=await showModal({title:'Go to Line',text:'Line number (1–'+total+')',input:'',ok:'Go'});
  const n=parseInt(v,10);
  if(!n) return;
  const line=Math.min(total,Math.max(1,n));
  editor.revealLineInCenter(line); editor.setPosition({lineNumber:line,column:1}); editor.focus();
}
async function goToSymbol(){
  if(!needEditor()) return;
  const lines=(state.files[state.active]||'').split('\n');
  const syms=[];
  lines.forEach((line,i)=>{
    const m=line.match(/(?:function|class|def|interface|enum)\s+([A-Za-z_$][\w$]*)/)
      ||line.match(/^\s*(?:public|private|protected|static|async|function|const|let|var)?\s*([A-Za-z_$][\w$]*)\s*(?:\(|=.*=>)/);
    if(m&&syms.length<40) syms.push({name:m[1],line:i+1});
  });
  if(!syms.length){ toast('No symbols found in this file'); return; }
  const name=await showModal({title:'Go to Symbol',text:syms.map(s=>s.name+'  —  line '+s.line).join('\n'),input:'',ok:'Go'});
  if(!name) return;
  const q=name.trim().toLowerCase();
  const hit=syms.find(s=>s.name.toLowerCase()===q)||syms.find(s=>s.name.toLowerCase().includes(q));
  if(hit){ editor.revealLineInCenter(hit.line); editor.setPosition({lineNumber:hit.line,column:1}); editor.focus(); }
  else toast('Symbol not found: '+name.trim());
}
function runOnlineCurrent(){
  const path=state.active;
  if(path==='welcome'){ toast('Open a file first, then press Run'); return; }
  const ext=(path.split('.').pop()||'').toLowerCase();
  if(ONLINE[ext]) runOnline(state.files[path]??'',path,ext);
  else toast('Run Online is for C/C++/Java/Go/C#/Rust/Kotlin/Ruby — this file runs locally with Run');
}
function toggleTerminalPanel(){
  const panel=$('#bottom-panel'), termVisible=!$('#terminal-wrap').classList.contains('hidden');
  if(!panel.classList.contains('hidden')&&termVisible){
    panel.classList.add('hidden'); if(editor) setTimeout(()=>editor.layout(),30);
  }else showPanel('terminal');
}

function closeMenu(){
  openMenuName=null;
  $('#menu-dropdown').classList.add('hidden');
  $$('.menu-btn').forEach(b=>b.classList.remove('open'));
}
function openMenu(name,btn){
  try{
    const dd=$('#menu-dropdown');
    if(dd.parentNode!==document.body) document.body.appendChild(dd);
    dd.innerHTML='';
    MENUS[name]().forEach(item=>{
      if(item.sep){ const sep=document.createElement('div'); sep.className='menu-sep'; dd.appendChild(sep); return; }
      const b=document.createElement('button');
      b.className='menu-item'; b.setAttribute('role','menuitem');
      b.innerHTML='<span class="check-mark">'+(item.checked?'✓':'')+'</span><span>'+esc(item.label)+'</span>'
        +(item.hint?'<span class="hint-key">'+esc(item.hint)+'</span>':'');
      b.onclick=()=>{ closeMenu(); setTimeout(()=>{ try{ item.action(); }catch(err){ toast('Error: '+(err&&err.message||err)); } },0); };
      dd.appendChild(b);
    });
    dd.classList.remove('hidden');
    dd.style.zIndex='9999';
    const bar=$('#titlebar').getBoundingClientRect();
    const r=btn.getBoundingClientRect();
    dd.style.top=Math.max(4,Math.min(bar.bottom+2,window.innerHeight-80))+'px';
    dd.style.left=Math.max(4,Math.min(r.left,window.innerWidth-dd.offsetWidth-4))+'px';
    openMenuName=name;
    $$('.menu-btn').forEach(b=>b.classList.toggle('open',b===btn));
  }catch(err){
    toast('Menu error: '+(err&&err.message||err));
  }
}


/* ---------- Select All: visible button + long-press touch toolbar ---------- */
(function(){
  const btn=$('#btn-select-all');
  if(btn) btn.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); selectAllCode(); });

  /* Ctrl+A / Cmd+A even if Monaco command routing misses it.
     Skip real text inputs outside the editor (search box, SSH fields...). */
  document.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey)||String(e.key).toLowerCase()!=='a') return;
    const t=e.target;
    const inEditor=t&&t.closest&&t.closest('#editor-wrap');
    const inField=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
    if(inField&&!inEditor) return;
    if(!editor||state.active==='welcome') return;
    e.preventDefault(); selectAllCode();
  },true);

  const wrap=$('#editor-wrap'), bar=$('#touch-toolbar');
  if(!wrap||!bar) return;
  if(bar.parentNode!==document.body) document.body.appendChild(bar);

  function hideTouchBar(){ bar.classList.add('hidden'); }
  function showTouchBar(x,y){
    bar.classList.remove('hidden');
    const w=bar.offsetWidth,h=bar.offsetHeight;
    bar.style.left=Math.max(4,Math.min(x-w/2,window.innerWidth-w-4))+'px';
    let top=y-h-14;
    if(top<4) top=y+18;
    bar.style.top=Math.max(4,Math.min(top,window.innerHeight-h-4))+'px';
  }
  function selectWordAt(x,y){
    try{
      if(!editor||state.active==='welcome') return;
      const target=editor.getTargetAtClientPoint(x,y);
      const pos=target&&target.position;
      if(!pos) return;
      const model=editor.getModel();
      const word=model&&model.getWordAtPosition(pos);
      if(word) editor.setSelection({startLineNumber:pos.lineNumber,startColumn:word.startColumn,
        endLineNumber:pos.lineNumber,endColumn:word.endColumn});
      else editor.setPosition(pos);
    }catch(err){}
  }

  bar.addEventListener('click',e=>{
    const b=e.target.closest?e.target.closest('[data-touch-action]'):null;
    if(!b) return;
    e.preventDefault(); e.stopPropagation();
    const act=b.dataset.touchAction;
    if(act==='select-all'){ selectAllCode(); if(window.__selectModeOn&&window.__syncSelectHandles) window.__syncSelectHandles(); /* keep bar open so Copy is one more tap */ }
    else if(act==='copy'){ hideTouchBar(); menuCopy(false); if(window.__exitSelectMode) window.__exitSelectMode(true); }
    else if(act==='cut'){ hideTouchBar(); menuCopy(true); if(window.__exitSelectMode) window.__exitSelectMode(true); }
    else if(act==='paste'){ hideTouchBar(); menuPaste(); if(window.__exitSelectMode) window.__exitSelectMode(true); }
    else if(act==='codesnap'){ captureSnapSelection(); hideTouchBar(); if(window.__exitSelectMode) window.__exitSelectMode(true); openCodeSnap(); }
    else if(act==='done'){ hideTouchBar(); if(window.__exitSelectMode) window.__exitSelectMode(true); }
  });
  /* don't let taps on the bar reach the editor / outside-close handlers */
  ['touchstart','touchend','pointerdown'].forEach(ev=>
    bar.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));

  document.addEventListener('pointerdown',e=>{
    if(bar.classList.contains('hidden')) return;
    const t=e.target;
    if(t&&t.closest&&t.closest('#touch-toolbar')) return;
    hideTouchBar();
  },true);

  let pressTimer=null,pressX=0,pressY=0,longPressed=false,lastTap={at:0,x:0,y:0};
  function cancelPress(){ if(pressTimer){ clearTimeout(pressTimer); pressTimer=null; } }
  wrap.addEventListener('touchstart',e=>{
    if(window.__selectModeOn) return;
    if(e.touches.length!==1){ cancelPress(); return; }
    const t=e.touches[0];
    pressX=t.clientX; pressY=t.clientY; longPressed=false;
    cancelPress();
    pressTimer=setTimeout(()=>{
      pressTimer=null; longPressed=true;
      selectWordAt(pressX,pressY);
      showTouchBar(pressX,pressY);
      if(navigator.vibrate) try{ navigator.vibrate(15); }catch(err){}
    },500);
  },{passive:true});
  wrap.addEventListener('touchmove',e=>{
    if(!pressTimer) return;
    const t=e.touches[0];
    if(t&&Math.hypot(t.clientX-pressX,t.clientY-pressY)>12) cancelPress();
  },{passive:true});
  wrap.addEventListener('touchend',e=>{
    if(window.__selectModeOn) return;
    const wasLong=longPressed;
    cancelPress();
    if(wasLong){ e.preventDefault(); longPressed=false; return; }
    /* double-tap: select the word + show the toolbar */
    const t=e.changedTouches&&e.changedTouches[0];
    if(!t) return;
    const now=Date.now();
    if(now-lastTap.at<350&&Math.hypot(t.clientX-lastTap.x,t.clientY-lastTap.y)<36){
      lastTap={at:0,x:0,y:0};
      selectWordAt(t.clientX,t.clientY);
      showTouchBar(t.clientX,t.clientY);
    }else lastTap={at:now,x:t.clientX,y:t.clientY};
  },{passive:false});
  wrap.addEventListener('touchcancel',cancelPress,{passive:true});
  /* Android long-press / right-click context menu -> our toolbar instead */
  wrap.addEventListener('contextmenu',e=>{
    if(window.__selectModeOn){ e.preventDefault(); return; }
    e.preventDefault();
    selectWordAt(e.clientX,e.clientY);
    showTouchBar(e.clientX,e.clientY);
  });
})();


/* ---------- Select mode: tap start, tap/drag end, handles, toolbar ---------- */
(function(){
  const btn=$('#btn-select'), wrap=$('#editor-wrap'), bar=$('#touch-toolbar');
  const handlesBox=$('#select-handles'), hStart=$('#handle-start'), hEnd=$('#handle-end');
  if(!btn||!wrap||!bar) return;
  let on=false, phase='start', anchor=null, endPos=null, downAt=null, dragging=null;
  window.__selectModeOn=false;

  function posAt(x,y){
    try{
      if(!editor) return null;
      const t=editor.getTargetAtClientPoint(x,y);
      return (t&&t.position)?{lineNumber:t.position.lineNumber,column:t.position.column}:null;
    }catch(e){ return null; }
  }
  function ordered(a,b){
    const cmp=(a.lineNumber-b.lineNumber)||(a.column-b.column);
    return cmp<=0?[a,b]:[b,a];
  }
  function applySelection(){
    if(!editor||!anchor||!endPos) return;
    const [s,e]=ordered(anchor,endPos);
    editor.setSelection({startLineNumber:s.lineNumber,startColumn:s.column,
      endLineNumber:e.lineNumber,endColumn:e.column});
    syncHandles();
  }
  function placeHandle(el,pos){
    if(!editor||!pos){ el.style.display='none'; return; }
    const vp=editor.getScrolledVisiblePosition(pos);
    const r=$('#monaco').getBoundingClientRect();
    if(!vp){ el.style.display='none'; return; }
    el.style.display='';
    el.style.left=(r.left+vp.left)+'px';
    el.style.top=(r.top+vp.top+vp.height)+'px';
  }
  function syncHandles(){
    if(!on||phase==='start'||!anchor){ handlesBox.classList.add('hidden'); return; }
    handlesBox.classList.remove('hidden');
    const [s,e]=ordered(anchor,endPos||anchor);
    placeHandle(hStart,s); placeHandle(hEnd,e);
  }
  window.__syncSelectHandles=syncHandles;
  function showBar(x,y){
    const done=bar.querySelector('[data-touch-action="done"]');
    if(done) done.classList.remove('hidden');
    bar.classList.remove('hidden');
    const w=bar.offsetWidth,h=bar.offsetHeight;
    bar.style.left=Math.max(4,Math.min(x-w/2,window.innerWidth-w-4))+'px';
    let top=y-h-56; if(top<4) top=y+44;
    bar.style.top=Math.max(4,Math.min(top,window.innerHeight-h-4))+'px';
  }
  function enter(){
    if(!needEditor()) return;
    on=true; window.__selectModeOn=true; phase='start'; anchor=null; endPos=null;
    btn.classList.add('on'); document.body.classList.add('select-mode');
    if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
    toast('Select: tap the start of the selection');
  }
  function exit(keepBarHidden){
    if(!on) return;
    on=false; window.__selectModeOn=false; phase='start'; anchor=null; endPos=null; dragging=null;
    btn.classList.remove('on'); document.body.classList.remove('select-mode');
    handlesBox.classList.add('hidden');
    const done=bar.querySelector('[data-touch-action="done"]');
    if(done) done.classList.add('hidden');
    if(keepBarHidden!==false) bar.classList.add('hidden');
  }
  window.__exitSelectMode=exit;
  window.__selectMode={enter,exit,isActive:()=>on,phase:()=>phase};
  btn.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); on?exit():enter(); });

  let finalizeTimer=null;
  function finalizeSelection(x,y){
    if(!on||phase==='start') return;
    phase='done'; applySelection();
    const sel=editor.getSelection();
    const text=sel?editor.getModel().getValueInRange(sel):'';
    if(window.__snapAfterSelect&&text){
      window.__snapAfterSelect=false;
      captureSnapSelection(); exit(true); openCodeSnap(); return;
    }
    showBar(x,y);
    toast(text?('Selected '+text.length+' characters — Copy, Cut, 📷 or Done'):'Nothing selected — tap further from the start');
  }
  wrap.addEventListener('touchstart',e=>{
    if(!on||e.touches.length!==1) return;
    const t=e.touches[0];
    downAt={x:t.clientX,y:t.clientY,at:Date.now()};
    if(phase==='end'||phase==='done'){
      const p=posAt(t.clientX,t.clientY);
      if(p){ endPos=p; applySelection(); }
      clearTimeout(finalizeTimer);
      const fx=t.clientX,fy=t.clientY;
      finalizeTimer=setTimeout(()=>{ if(on&&phase==='end') finalizeSelection(fx,fy); },450);
    }
  },{passive:true,capture:true});
  wrap.addEventListener('touchmove',e=>{
    if(!on||e.touches.length!==1) return;
    const t=e.touches[0];
    if(phase==='end'||phase==='done'){
      const p=posAt(t.clientX,t.clientY);
      if(p){ endPos=p; applySelection(); }
      clearTimeout(finalizeTimer);
      const fx=t.clientX,fy=t.clientY;
      finalizeTimer=setTimeout(()=>{ if(on&&phase==='end') finalizeSelection(fx,fy); },450);
      e.preventDefault();
    }
  },{passive:false,capture:true});
  wrap.addEventListener('touchend',e=>{
    if(!on) return;
    const t=e.changedTouches&&e.changedTouches[0];
    e.preventDefault(); e.stopPropagation();
    if(!t||!downAt) return;
    const moved=Math.hypot(t.clientX-downAt.x,t.clientY-downAt.y);
    const p=posAt(t.clientX,t.clientY);
    downAt=null;
    if(!p) return;
    if(phase==='start'){
      anchor=p; endPos=p; phase='end';
      editor.setPosition(p); applySelection();
      toast('Now tap (or drag to) the end of the selection');
    }else{
      endPos=p; clearTimeout(finalizeTimer); finalizeSelection(t.clientX,t.clientY);
    }
  },{passive:false,capture:true});

  /* draggable handles adjust start/end */
  function handleDrag(el,which){
    el.addEventListener('touchstart',e=>{ dragging=which; e.preventDefault(); e.stopPropagation(); },{passive:false});
    el.addEventListener('touchmove',e=>{
      if(dragging!==which) return;
      const t=e.touches[0]; if(!t) return;
      const p=posAt(t.clientX,t.clientY);
      if(p){
        const [s,en]=ordered(anchor,endPos);
        if(which==='start'){ anchor=p; endPos=en; } else { anchor=s; endPos=p; }
        phase='done'; applySelection();
      }
      e.preventDefault(); e.stopPropagation();
    },{passive:false});
    el.addEventListener('touchend',e=>{ dragging=null; e.preventDefault(); e.stopPropagation(); },{passive:false});
  }
  handleDrag(hStart,'start'); handleDrag(hEnd,'end');
  setInterval(()=>{ if(on&&phase!=='start') syncHandles(); },400);
})();
