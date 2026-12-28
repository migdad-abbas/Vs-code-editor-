'use strict';
/* VS Code Editor — personal offline Android build */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const CAMERA_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
const TRASH_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
const GLOBE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
const DOWNLOAD_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>';
const SAVE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>';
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
    {label:'AI Chat',hint:'Gemini / Custom API',action:()=>openView('ai')},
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
    {label:'Run Online',hint:'online',action:runOnlineCurrent},
    {sep:true},
    {label:'Open Browser',action:openBrowserHome},
    {label:'CodeSnap',action:openCodeSnap},
  ],
  terminal:()=>[
    {label:'New Terminal',action:()=>{ showPanel('terminal'); setTermMode('workspace'); const i=$('#ws-term-input'); if(i) i.focus(); }},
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
      title:'VS Code by Migdad Abbas 2.1',
      text:'Made by Migdad Abbas.\nPersonal offline Android build.\n\nPython (Pyodide) and PHP (php-wasm 8.3) run inside the app. Download language packs once in Extensions, then they work offline. C#/Rust/Kotlin/Ruby run online.\n\nAI Chat (sparkle icon): free Gemini with your own free key, optional paid Claude, Custom API (OpenAI-compatible, your own key), and remote MCP tools.\n\nWorkspace Terminal: type commands (help, ls, cd, run main.py…) on your project files. Code checker marks errors with a red line and lists them in Problems before you run.\n\nMenus: File · Edit · Selection · View · Go · Run · Terminal · Help — tap any menu at the top.',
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
function showModal({title,text='',input=null,ok='OK',cancel='Cancel',extra=null}){
  return new Promise(res=>{
    modalResolve=res;
    $('#modal-title').textContent=title; $('#modal-text').textContent=text;
    const extraBtn=$('#modal-extra');
    if(extra){ extraBtn.textContent=extra; extraBtn.classList.remove('hidden'); }
    else extraBtn.classList.add('hidden');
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
$('#modal-extra').onclick=()=>closeModal('extra');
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
        '<span class="row-actions"><button data-act="rename" title="Rename">✎</button><button data-act="delete" title="Delete" aria-label="Delete">'+TRASH_SVG+'</button></span>';
      row.onclick=e=>{
        const actBtn=e.target.closest?e.target.closest('[data-act]'):null; const act=actBtn&&actBtn.dataset.act;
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
      if(typeof scheduleCheck==='function') scheduleCheck(path);
      clearTimeout(models[path]._dt);
      models[path]._dt=setTimeout(()=>{ dirty.delete(path); renderTabs(); },900);
    });
  }
  editor.setModel(models[path]);
  editor.focus();
  if(typeof scheduleCheck==='function') scheduleCheck(path);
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
  $('#sidebar').classList.toggle('ai-wide',view==='ai');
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
  if(which==='terminal'){ if(typeof initWorkspaceTerminal==='function') initWorkspaceTerminal(); if(termMode==='ssh') ensureTerminal(); }
  if(editor) setTimeout(()=>editor.layout(),30);
}
$$('#panel-tabs button[data-panel]').forEach(b=>b.onclick=()=>showPanel(b.dataset.panel));
$('#btn-close-panel').onclick=()=>{ $('#bottom-panel').classList.add('hidden'); if(editor) setTimeout(()=>editor.layout(),30); };
$('#btn-clear-output').onclick=()=>{ $('#output').innerHTML=''; runStatusSpan=null; };
/* Drag the handle on the panel's top edge to resize OUTPUT/TERMINAL/
   PROBLEMS. Height persists; double-tap toggles tall/restore. */
(function initPanelResize(){
  const panel=$('#bottom-panel'),handle=$('#panel-resize');
  if(!panel||!handle) return;
  const KEY='vscode-panel-height';
  const clamp=h=>Math.round(Math.min(Math.max(180,window.innerHeight-190),Math.max(110,h)));
  const apply=h=>{ panel.style.height=clamp(h)+'px'; if(editor) editor.layout(); if(typeof fitTerminal==='function') fitTerminal(); };
  try{ const saved=parseInt(localStorage.getItem(KEY),10); if(saved>0) apply(saved); }catch(e){}
  let startY=0,startH=0,dragging=false,lastTap=0,restoreH=0;
  handle.addEventListener('pointerdown',e=>{
    const now=Date.now();
    if(now-lastTap<380){ /* double-tap: tall <-> restore */
      lastTap=0;
      if(panel.offsetHeight>window.innerHeight*0.6){ apply(restoreH||Math.round(window.innerHeight*0.42)); }
      else{ restoreH=panel.offsetHeight; apply(window.innerHeight-190); }
      try{ localStorage.setItem(KEY,String(panel.offsetHeight)); }catch(_){}
      e.preventDefault(); return;
    }
    lastTap=now; dragging=true; startY=e.clientY; startH=panel.offsetHeight;
    handle.classList.add('dragging');
    try{ handle.setPointerCapture(e.pointerId); }catch(_){}
    e.preventDefault();
  });
  handle.addEventListener('pointermove',e=>{ if(dragging) apply(startH+(startY-e.clientY)); });
  const end=()=>{ if(!dragging) return; dragging=false; handle.classList.remove('dragging');
    try{ localStorage.setItem(KEY,String(panel.offsetHeight)); }catch(_){} };
  handle.addEventListener('pointerup',end);
  handle.addEventListener('pointercancel',end);
  window.addEventListener('resize',()=>{ if(panel.style.height&&!panel.classList.contains('hidden')&&panel.offsetHeight>0) apply(panel.offsetHeight); });
  window.__panelResize={apply,clamp};
})();
/* Top menus are wired at the end of this file (Menu bar section). */

/* Transient run status ("Compiling…"): shown while a program runs and
   removed as soon as real program output arrives — never a permanent
   log line. Output shows the program's own output only. */
let runStatusSpan=null;
function clearRunStatus(){ if(runStatusSpan){ runStatusSpan.remove(); runStatusSpan=null; } }
function setRunStatus(text){
  clearRunStatus(); if(!text) return;
  const o=$('#output');
  runStatusSpan=document.createElement('span');
  runStatusSpan.className='sys run-status';
  runStatusSpan.textContent=text+'\n';
  o.appendChild(runStatusSpan); o.scrollTop=o.scrollHeight;
}
function out(text,cls){
  clearRunStatus();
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
    dismissSplash();
  },function(err){
    dismissSplash();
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
async function ensurePyodide(){
  if(pyodide) return pyodide;
  if(!pyLoading){
    setRunStatus('Loading Python…');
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
  catch(e){ pyLoading=null; throw e; }
  $('#runtime-status').textContent='Python ready (Pyodide, stdlib only).';
  return pyodide;
}
async function runPython(code,path){
  showPanel('output');
  try{ await ensurePyodide(); }
  catch(e){ outLine('Python runtime failed to load: '+e.message,'err'); return; }
  setRunStatus('Running…');
  try{
    /* Fresh globals per run so classes/functions/variables from a previous
       run never leak into the next one (imports stay cached, input() stays). */
    const freshGlobals=pyodide.toPy({__name__:'__main__'});
    try{ await pyodide.runPythonAsync(code,{globals:freshGlobals}); }
    finally{ freshGlobals.destroy(); }
    clearRunStatus();
  }catch(e){
    outLine(String(e.message||e),'err');
  }
}

let phpRuntime=null,phpLoading=null,phpHasRun=false;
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
async function ensurePhp(){
  if(phpRuntime) return phpRuntime;
  if(!phpLoading){
    setRunStatus('Loading PHP…');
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
  catch(e){ phpLoading=null; throw e; }
  $('#runtime-status').textContent='PHP 8.3 ready (php-wasm).';
  return phpRuntime;
}
async function runPhp(code,path,opts){
  opts=opts||{};
  showPanel('output');
  const address=phpAddress(path);
  /* Always show the run in the integrated Browser, starting with a loading page.
     The result replaces the loading entry so Back does not return to it.
     From the workspace terminal, output stays in the terminal instead. */
  if(!opts.terminal) showPreview(phpLoadingPage(path),address,{replace:!!opts.replaceHistory});
  try{ await ensurePhp(); }
  catch(e){
    outLine('PHP runtime failed to load: '+e.message,'err');
    if(!opts.terminal) showPreview(phpErrorPage('PHP runtime failed to load: '+e.message,path),address,{replace:true});
    return;
  }
  setRunStatus('Running…');
  phpRuntime._out=''; phpRuntime._err='';
  try{
    /* php-wasm keeps one PHP process alive: classes/functions/constants from
       a previous run persist and redeclare on the next run ("Cannot declare
       class Greeter..."). refresh() recreates the PHP module, so every run
       after the first starts from a clean state. */
    if(phpHasRun) await phpRuntime.refresh();
    phpHasRun=true;
    phpRuntime._out=''; phpRuntime._err='';
    await phpRuntime.run(code);
    const output=phpRuntime._out, errors=phpRuntime._err;
    if(errors) out(errors.endsWith('\n')?errors:errors+'\n','err');
    if(output) out(output+(output.endsWith('\n')?'':'\n'));
    clearRunStatus();
    if(!opts.terminal) showPreview(phpResultPage(output,errors,path),address,{replace:true});
  }catch(e){
    if(phpRuntime._out) out(phpRuntime._out);
    if(phpRuntime._err) out(phpRuntime._err,'err');
    const message=String(e.message||e);
    outLine('PHP error: '+message,'err');
    const partial=phpRuntime._out||'';
    const detail=(phpRuntime._err?phpRuntime._err+'\n':'')+message;
    if(!opts.terminal) showPreview(partial?phpResultPage(partial,detail,path):phpErrorPage(detail,path),address,{replace:true});
  }
}

function runJs(code,path){
  showPanel('output');
  const fakeConsole={
    log:(...a)=>outLine(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ')),
    error:(...a)=>outLine(a.map(String).join(' '),'err'),
    warn:(...a)=>outLine(a.map(String).join(' ')),
  };
  try{
    new Function('console','"use strict";\n'+code)(fakeConsole);
  }catch(e){ outLine(String(e.stack||e),'err'); }
}

async function runCurrent(){
  const path=state.active;
  if(path==='welcome'){ toast('Open a file first, then press Run'); return; }
  /* Code checker: warn about errors BEFORE executing, with exact line. */
  if(typeof checkBeforeRun==='function'){
    const proceed=await checkBeforeRun(path);
    if(!proceed) return;
  }
  await runFile(path);
}
async function runFile(path,opts){
  opts=opts||{};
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
    await runPhp(code,path,opts);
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
    if(typeof setTermMode==='function') setTermMode('ssh');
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

/* Splash: show at least ~1.4s, dismiss when editor ready or after 3s max */
const __splashStart=Date.now();
let __splashDone=false;
function dismissSplash(){
  if(__splashDone) return; __splashDone=true;
  const wait=Math.max(0,1400-(Date.now()-__splashStart));
  setTimeout(()=>{
    const s=$('#splash'); if(!s) return;
    s.classList.add('splash-hide');
    setTimeout(()=>{ s.remove(); },600);
  },wait);
}
setTimeout(dismissSplash,3000);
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
      setRunStatus('Loading SQLite…');
      sqlLoading=(async()=>{
        await loadScript('packs/sql/sql-wasm.js');
        const SQL=await initSqlJs({locateFile:f=>'packs/sql/'+f});
        return new SQL.Database();
      })();
    }
    try{ sqlDb=await sqlLoading; }catch(e){ sqlLoading=null; outLine('SQL failed to load: '+e.message,'err'); return; }
  }
  setRunStatus('Running…');
  try{
    const results=sqlDb.exec(code);
    clearRunStatus();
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
    setRunStatus('Loading Lua…');
    luaLoading=loadScript('packs/lua/fengari-web.js');
  }
  try{ await luaLoading; }catch(e){ luaLoading=null; outLine('Lua failed to load: '+e.message,'err'); return; }
  setRunStatus('Running…');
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
      clearRunStatus();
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
    setRunStatus('Loading TypeScript…');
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
/* wasm-clang echoes every toolchain command through hostWrite. Keep only
   the program's own output plus real compiler diagnostics (error/warning
   lines with their source excerpt and caret). */
function isToolchainLine(line){
  const s=line.trim();
  if(!s) return true;
  if(/^(error|warning|note):/.test(s)) return false;
  if(/:\d+:\d+:\s*(fatal\s+)?(error|warning|note):/.test(s)) return false;
  if(/^(clang|wasm-ld|ld):\s*(error|warning)/.test(s)) return false;
  if(/undefined (symbol|reference)/.test(s)) return false;
  if(/^>\s*(Fetching|Compiling|wasm-ld|clang|lld|test\.wasm\b)/.test(s)) return true;
  if(/Fetching and compiling|Compiling test\.wasm/.test(s)) return true;
  if(/-ferror-limit|-fmessage-length|-fcolor-diagnostics|-stack-size=|-Llib\/wasm32-wasi|lib\/wasm32-wasi\/|wasm-ld|-lc\+\+|-lcanvas/.test(s)) return true;
  if(/^\/lib\/clang\//.test(s)) return true;
  if(/\btest\.(o|wasm|cc)\b/.test(s)&&/clang|lld|-o\s/.test(s)) return true;
  return false;
}
function filterToolchainText(text){
  const lines=String(text).split('\n');
  const kept=[]; let started=false,diagLeft=0;
  for(const line of lines){
    const isDiag=/:\d+:\d+:\s*(fatal\s+)?(error|warning|note):/.test(line)||/^(clang|wasm-ld|ld):\s*(error|warning)/.test(line.trim())||/undefined (symbol|reference)/.test(line);
    if(isDiag){ kept.push(line); started=true; diagLeft=2; continue; }
    if(diagLeft>0&&line.trim()){ kept.push(line); diagLeft--; continue; }
    if(isToolchainLine(line)){ if(started&&line.trim()==='') kept.push(line); continue; }
    kept.push(line); started=true;
  }
  while(kept.length&&kept[kept.length-1].trim()==='') kept.pop();
  return kept.length?kept.join('\n')+'\n':'';
}
window.__filterToolchainText=filterToolchainText;
let clangApi=null,clangLoading=null,clangHostWrite=null;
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
      setRunStatus('Compiling…');
      clangLoading=(async()=>{
        await loadScript('packs/clang/shared.js');
        const API=new Function('return API')();
        const api=new API({
          readBuffer:async f=>{ const r=await fetch(f); if(!r.ok) throw new Error('Missing '+f); return r.arrayBuffer(); },
          compileStreaming:async f=>{ const r=await fetch(f); if(!r.ok) throw new Error('Missing '+f); return WebAssembly.compile(await r.arrayBuffer()); },
          hostWrite:s=>{ if(clangHostWrite) clangHostWrite(s); },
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
  setRunStatus('Compiling…');
  /* Buffer hostWrite into lines, drop toolchain chatter, print the rest.
     A trailing partial line (program output without newline) flushes at end. */
  let buf='',shownDiag=false;
  const emit=chunk=>{
    const clean=filterToolchainText(chunk);
    if(clean){ if(/error:/.test(clean)) shownDiag=true; out(clean); }
  };
  clangHostWrite=s=>{
    buf+=stripAnsi(s);
    let i;
    while((i=buf.indexOf('\n'))>=0){ emit(buf.slice(0,i+1)); buf=buf.slice(i+1); }
  };
  try{
    clangApi.memfs.setStdinStr(stdin);
    await clangApi.compileLinkRun(code);
    if(buf) emit(buf);
    clearRunStatus();
  }catch(e){
    if(buf) emit(buf);
    clearRunStatus();
    if(!shownDiag) outLine('Compile/run error: '+(e.message||e),'err');
  }finally{ clangHostWrite=null; }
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
      setRunStatus('Loading Go…');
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
  setRunStatus('Running…');
  const origLog=console.log,origErr=console.error;
  console.log=(...a)=>outLine(a.map(String).join(' '));
  console.error=(...a)=>outLine(a.map(String).join(' '),'err');
  try{
    const result=window.yaegi.eval(code);
    if(result&&result.success===false) outLine('Go error: '+result.error,'err');
    else clearRunStatus();
  }catch(e){ outLine('Go error: '+(e.message||e),'err'); }
  finally{ console.log=origLog; console.error=origErr; }
}
window.__javaOutput=function(text,error){ out(text,error?'err':undefined); };
window.__javaDone=function(ok){ clearRunStatus(); };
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
  setRunStatus('Compiling…');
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
    const ok=await showModal({title:'Run Online',text:'Online run sends ONLY this file\'s code to an external server (Wandbox/Piston) to execute it. Your other project files are not sent. Local packs run offline and send nothing.\n\nContinue?',ok:'Run Online',cancel:'Cancel'});
    if(!ok) return;
    localStorage.setItem('vscode-online-notice','1');
  }
  showPanel('output');
  const stdin=await stdinPrompt(code,['scanf','cin','Scanner','readLine','input(','gets','fmt.Scan','read_line','Console.ReadLine']);
  setRunStatus('Running online…');
  let lastError='';
  if(cfg.wandbox){
    try{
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
        clearRunStatus();
        return;
      }
      lastError='Wandbox HTTP '+resp.status+(text?' — '+text.slice(0,120):'');
    }catch(e){
      lastError=e.name==='AbortError'?'Wandbox timed out (90s)':'Wandbox unreachable: '+e.message;
    }
    setRunStatus('Running online…');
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
      clearRunStatus();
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
let snapGradient=0,snapCustomColors=null;
try{ const savedSnap=JSON.parse(localStorage.getItem('vscode-snap-colors')||'null');
  if(savedSnap){ if(Array.isArray(savedSnap.custom)&&savedSnap.custom.length===2) snapCustomColors=savedSnap.custom;
    if(Number.isInteger(savedSnap.preset)) snapGradient=Math.min(SNAP_GRADIENTS.length-1,Math.max(0,savedSnap.preset)); }
}catch(e){}
function snapGradientColors(){ return snapCustomColors||SNAP_GRADIENTS[snapGradient]; }
function saveSnapColors(){ try{ localStorage.setItem('vscode-snap-colors',JSON.stringify({custom:snapCustomColors,preset:snapGradient})); }catch(e){} }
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
  const {path,code,lines,startLine}=src;
  window.__lastSnap=src;
  const sub=$('#codesnap-subtitle');
  if(sub) sub.textContent='';
  /* Editable snap title: changes only the image, never the real file.
     Reset to the file name when a different file is snapped. */
  const titleInput=$('#snap-title');
  const baseName=path.split('/').pop();
  if(titleInput&&titleInput.dataset.path!==path){ titleInput.value=baseName; titleInput.dataset.path=path; }
  const snapTitle=(titleInput&&titleInput.value.trim())||baseName;
  const lang=langOf(path);
  const padding=parseInt($('#snap-padding').value,10)||40;
  const showLines=$('#snap-lines').checked;
  const scale=2;
  /* Auto-fit: measure the longest line for real, shrink the font for very
     long lines, and widen the card so no code is ever clipped. */
  const canvas0=$('#codesnap-canvas');
  const mctx=canvas0.getContext('2d');
  const fontStack='"Cascadia Code",Consolas,monospace';
  let fontSize=15;
  mctx.font=fontSize+'px '+fontStack;
  let longest=Math.max(0,...lines.map(l=>mctx.measureText(l).width));
  const gutter=showLines?56:18, rightPad=20, maxCodeWidth=1500;
  if(gutter+longest+rightPad>maxCodeWidth&&longest>0){
    fontSize=Math.max(8.5,Math.floor(15*(maxCodeWidth-gutter-rightPad)/longest*2)/2);
    mctx.font=fontSize+'px '+fontStack;
    longest=Math.max(0,...lines.map(l=>mctx.measureText(l).width));
  }
  const lineHeight=Math.round(fontSize*1.47);
  const codeWidth=Math.ceil(Math.max(420,gutter+longest+rightPad+4));
  const titleHeight=44;
  const codeHeight=lines.length*lineHeight+28;
  window.__lastSnapRender={title:snapTitle,fontSize,codeWidth,longestPx:Math.round(longest),gutter,gradient:snapGradientColors().slice()};
  const width=codeWidth+padding*2;
  const height=titleHeight+codeHeight+padding*2;
  const canvas=canvas0;
  canvas.width=width*scale; canvas.height=height*scale;
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  const grad=ctx.createLinearGradient(0,0,width,height);
  grad.addColorStop(0,snapGradientColors()[0]);
  grad.addColorStop(1,snapGradientColors()[1]);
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
  ctx.fillStyle='#cccccc'; ctx.textAlign='center';
  let titleFont=13;
  ctx.font=titleFont+'px sans-serif';
  const titleAvail=w-150;
  while(titleFont>10&&ctx.measureText(snapTitle).width>titleAvail){ titleFont-=0.5; ctx.font=titleFont+'px sans-serif'; }
  let titleText=snapTitle;
  while(titleText.length>4&&ctx.measureText(titleText).width>titleAvail) titleText=titleText.slice(0,-2)+'…';
  ctx.fillText(titleText,x+w/2,y+titleHeight/2+4.5);
  ctx.textAlign='left';
  ctx.font=fontSize+'px '+fontStack;
  let tokenLines=null;
  try{ tokenLines=monaco.editor.tokenize(code,lang); }catch(e){}
  lines.forEach((line,i)=>{
    const ly=y+titleHeight+24+i*lineHeight;
    let lx=x+gutter;
    if(showLines){
      ctx.fillStyle='#858585'; ctx.textAlign='right';
      ctx.fillText(String(startLine+i),x+gutter-12,ly);
      ctx.textAlign='left';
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
  if(!snapCustomColors&&i===snapGradient) b.classList.add('on');
  b.onclick=()=>{
    snapGradient=parseInt(b.dataset.grad,10);
    snapCustomColors=null; saveSnapColors();
    $('#snap-color1').value=SNAP_GRADIENTS[snapGradient][0];
    $('#snap-color2').value=SNAP_GRADIENTS[snapGradient][1];
    $$('.snap-gradients .grad').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    renderCodeSnap();
  };
});
(function initSnapColors(){
  const c1=$('#snap-color1'),c2=$('#snap-color2');
  if(!c1||!c2) return;
  const cur=snapGradientColors(); c1.value=cur[0]; c2.value=cur[1];
  const onPick=()=>{
    snapCustomColors=[c1.value,c2.value]; saveSnapColors();
    $$('.snap-gradients .grad').forEach(x=>x.classList.remove('on'));
    renderCodeSnap();
  };
  c1.addEventListener('input',onPick);
  c2.addEventListener('input',onPick);
})();
$('#snap-lines').onchange=renderCodeSnap;
$('#snap-title').addEventListener('input',renderCodeSnap);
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
  div.innerHTML='<b>'+CAMERA_SVG+'CodeSnap</b><span class="pack-badge builtin">Installed</span>'+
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
    toast(text?('Selected '+text.length+' characters — Copy, Cut, CodeSnap or Done'):'Nothing selected — tap further from the start');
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

/* ---------- v1.9: AI Chat (Gemini free / Claude paid) + MCP tools ----------
   Keys and MCP tokens are stored ONLY in this device's localStorage and
   sent only to the chosen provider / MCP server. No key is built in. */
(function initAi(){
  const AI_LS='vscode-ai-v1';
  let ai={provider:'gemini',geminiKey:'',claudeKey:'',
    geminiModel:'gemini-3.5-flash-lite',claudeModel:'claude-sonnet-5-6',
    customBase:'',customKey:'',customModel:'',servers:[]};
  try{ const saved=JSON.parse(localStorage.getItem(AI_LS)||'null'); if(saved) ai=Object.assign(ai,saved); }catch(e){}
  ai.servers=Array.isArray(ai.servers)?ai.servers:[];
  const sessions={}; /* server index -> Mcp-Session-Id (memory only) */
  let history=[];    /* {role:'user'|'assistant', text} plain-text turns */
  let busy=false;
  const codeBlocks=[];

  function saveAi(){ try{ localStorage.setItem(AI_LS,JSON.stringify(ai)); }catch(e){ toast('Could not save AI settings: '+e.message); } }
  const msgsEl=()=>$('#ai-messages');

  /* ----- chat rendering ----- */
  function renderRich(text){
    const parts=String(text).split(/```/);
    let html='';
    parts.forEach((part,i)=>{
      if(i%2===1){
        const nl=part.indexOf('\n');
        const code=nl>=0?part.slice(nl+1):part;
        const idx=codeBlocks.push(code.replace(/\n$/,''))-1;
        html+='<pre><code>'+esc(code.replace(/\n$/,''))+'</code></pre>'
          +'<div class="ai-code-actions"><button data-ai-insert="'+idx+'">Insert into editor</button>'
          +'<button class="copy" data-ai-copy="'+idx+'">Copy</button></div>';
      }else{
        html+=esc(part)
          .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
          .replace(/`([^`\n]+)`/g,'<code>$1</code>')
          .replace(/\n/g,'<br>');
      }
    });
    return html;
  }
  function addMsg(kind,text){
    const box=msgsEl(); if(!box) return null;
    const div=document.createElement('div');
    div.className='ai-msg '+kind;
    const who=kind==='user'?'You':kind==='assistant'?(ai.provider==='claude'?'Claude':ai.provider==='custom'?'Custom API':'Gemini')
      :kind==='tool'?'MCP tool':'AI';
    div.innerHTML='<div class="ai-who">'+who+'</div><div class="ai-body">'
      +(kind==='tool'||kind==='error'?esc(text).replace(/\n/g,'<br>'):renderRich(text))+'</div>';
    box.appendChild(div); box.scrollTop=box.scrollHeight;
    return div;
  }
  function addTyping(){
    const div=addMsg('assistant','');
    if(div) div.querySelector('.ai-body').innerHTML='<span class="ai-typing">Thinking…</span>';
    return div;
  }
  function setMsg(div,text){
    if(!div) return;
    div.querySelector('.ai-body').innerHTML=renderRich(text);
    const box=msgsEl(); if(box) box.scrollTop=box.scrollHeight;
  }
  msgsEl().addEventListener('click',async e=>{
    const ins=e.target.closest('[data-ai-insert]'), cp=e.target.closest('[data-ai-copy]');
    if(cp){ await clipboardWrite(codeBlocks[+cp.dataset.aiCopy]||''); toast('Code copied'); return; }
    if(!ins) return;
    const code=codeBlocks[+ins.dataset.aiInsert]||'';
    if(!editor||state.active==='welcome'){ toast('Open a file first, then Insert'); return; }
    const sel=editor.getSelection();
    editor.executeEdits('ai-insert',[{range:sel,text:code,forceMoveMarkers:true}]);
    editor.focus(); save(); toast('Inserted into '+state.active.split('/').pop());
  });

  /* ----- context from the editor ----- */
  function editorContext(){
    if(!editor||!state.active||state.active==='welcome') return null;
    const model=editor.getModel(); if(!model) return null;
    const sel=editor.getSelection();
    const selected=sel&&!sel.isEmpty()?model.getValueInRange(sel):'';
    if(selected) return {path:state.active,kind:'selected code',code:selected.slice(0,16000)};
    const whole=model.getValue();
    return {path:state.active,kind:whole.length>16000?'file (first part)':'whole file',
      code:whole.slice(0,16000)};
  }
  function refreshContextLine(){
    const el=$('#ai-context'); if(!el) return;
    const ctx=editorContext();
    el.textContent=ctx?('Context sent with your message: '+ctx.path+' ('+ctx.kind+')')
      :'Open a file and its code is sent as context. Select code to send only the selection.';
  }
  setInterval(()=>{ if(currentView==='ai'&&sidebarOpen) refreshContextLine(); },1200);

  /* ----- settings UI ----- */
  function syncSettingsUi(){
    $('#ai-provider').value=ai.provider;
    $('#ai-gemini-key').value=ai.geminiKey||'';
    $('#ai-claude-key').value=ai.claudeKey||'';
    $('#ai-gemini-model').value=ai.geminiModel;
    $('#ai-claude-model').value=ai.claudeModel;
    $('#ai-custom-base').value=ai.customBase||'';
    $('#ai-custom-key').value=ai.customKey||'';
    $('#ai-custom-model').value=ai.customModel||'';
    $('#ai-gemini-settings').classList.toggle('hidden',ai.provider!=='gemini');
    $('#ai-claude-settings').classList.toggle('hidden',ai.provider!=='claude');
    $('#ai-custom-settings').classList.toggle('hidden',ai.provider!=='custom');
  }
  $('#ai-provider').onchange=e=>{ ai.provider=e.target.value; saveAi(); syncSettingsUi(); };
  $('#ai-gemini-key').oninput=e=>{ ai.geminiKey=e.target.value.trim(); saveAi(); };
  $('#ai-claude-key').oninput=e=>{ ai.claudeKey=e.target.value.trim(); saveAi(); };
  $('#ai-gemini-model').onchange=e=>{ ai.geminiModel=e.target.value; saveAi(); };
  $('#ai-claude-model').onchange=e=>{ ai.claudeModel=e.target.value; saveAi(); };
  const toggleShow=(btn,input)=>{ btn.onclick=()=>{
    const show=input.type==='password'; input.type=show?'text':'password';
    btn.textContent=show?'Hide':'Show'; }; };
  toggleShow($('#ai-gemini-show'),$('#ai-gemini-key'));
  toggleShow($('#ai-claude-show'),$('#ai-claude-key'));
  toggleShow($('#ai-custom-show'),$('#ai-custom-key'));
  $('#ai-custom-base').oninput=e=>{ ai.customBase=e.target.value.trim(); saveAi(); };
  $('#ai-custom-key').oninput=e=>{ ai.customKey=e.target.value.trim(); saveAi(); };
  $('#ai-custom-model').oninput=e=>{ ai.customModel=e.target.value.trim(); saveAi(); };
  const CUSTOM_PRESETS={
    openai:{base:'https://api.openai.com/v1',model:'gpt-4o-mini'},
    deepseek:{base:'https://api.deepseek.com/v1',model:'deepseek-chat'},
    openrouter:{base:'https://openrouter.ai/api/v1',model:'openai/gpt-4o-mini'},
    groq:{base:'https://api.groq.com/openai/v1',model:'llama-3.3-70b-versatile'},
    ollama:{base:'http://127.0.0.1:11434/v1',model:'llama3.1'}
  };
  $('#ai-custom-preset').onchange=e=>{
    const preset=CUSTOM_PRESETS[e.target.value];
    if(!preset) return;
    ai.customBase=preset.base; ai.customModel=preset.model; saveAi(); syncSettingsUi();
    $('#ai-custom-preset').value=e.target.value;
    toast('Example filled in — paste your key, check the model name, then Test connection');
  };
  $('#ai-custom-test').onclick=async()=>{
    const status=$('#ai-custom-status');
    status.className='hint'; status.textContent='Testing…';
    try{
      const reply=await callCustom('Reply with the single word: OK',true);
      status.className='hint ok';
      status.textContent='Connection works. Model replied: '+String(reply).slice(0,80);
    }catch(e){
      status.className='hint err';
      status.textContent=e.message;
    }
  };
  $('#ai-remove-key').onclick=()=>{
    if(ai.provider==='gemini'){ ai.geminiKey=''; $('#ai-gemini-key').value=''; }
    else if(ai.provider==='claude'){ ai.claudeKey=''; $('#ai-claude-key').value=''; }
    else{ ai.customKey=''; $('#ai-custom-key').value=''; }
    saveAi(); toast('Saved key removed from this phone');
  };
  $('#ai-get-key').onclick=()=>{
    const url='https://aistudio.google.com/apikey';
    if(window.Android&&Android.openExternal) Android.openExternal(url);
    else window.open(url,'_blank');
    toast('Create the free key there, copy it, then paste it here');
  };
  $('#ai-clear').onclick=()=>{ history=[]; msgsEl().innerHTML=''; welcomeMsg(); };

  function welcomeMsg(){
    const ready=ai.provider==='custom'?(ai.customBase&&ai.customModel)
      :ai.provider==='claude'?!!ai.claudeKey:!!ai.geminiKey;
    addMsg('assistant','Hi Migdad. I can explain, fix and generate code for the open file.\n\n'
      +(ready?'Your AI settings are saved. Ask me anything below.'
        :'Open **AI Settings** above: paste a free Gemini key, a paid Claude key, or your own Custom API (OpenAI-compatible) Base URL + key + model. Keys stay on this phone.'));
  }

  /* ----- MCP client (remote Streamable HTTP) ----- */
  let rpcId=0;
  async function mcpRequest(server,method,params,isNotification){
    const headers={'Content-Type':'application/json',
      'Accept':'application/json, text/event-stream',
      'MCP-Protocol-Version':'2025-03-26'};
    if(server.token) headers['Authorization']='Bearer '+server.token;
    const idx=ai.servers.indexOf(server);
    if(sessions[idx]) headers['Mcp-Session-Id']=sessions[idx];
    const body={jsonrpc:'2.0',method,params:params||{}};
    if(!isNotification) body.id=++rpcId;
    let res;
    try{
      res=await fetchWithTimeout(server.url,{method:'POST',headers,body:JSON.stringify(body)},30000);
    }catch(e){
      throw new Error('Cannot reach the MCP server. Check the URL and your internet. '
        +'Some servers block browser/app access (CORS) — those cannot be used from the phone.');
    }
    const sid=res.headers.get('mcp-session-id')||res.headers.get('Mcp-Session-Id');
    if(sid&&idx>=0) sessions[idx]=sid;
    const text=await res.text();
    if(isNotification){ if(res.status>=400) throw new Error('MCP server error '+res.status); return null; }
    if(res.status===401||res.status===403)
      throw new Error('MCP server refused the connection ('+res.status+'). It probably needs an auth token.');
    let data=null;
    const ctype=(res.headers.get('content-type')||'').toLowerCase();
    if(ctype.includes('text/event-stream')||text.startsWith('event:')||text.startsWith('data:')){
      for(const line of text.split(/\r?\n/)){
        if(line.startsWith('data:')){
          try{ const parsed=JSON.parse(line.slice(5).trim());
            if(parsed&&(parsed.result!==undefined||parsed.error)) data=parsed; }catch(e){}
        }
      }
    }else if(text.trim()){
      try{ data=JSON.parse(text); }catch(e){}
    }
    if(!res.ok&&!data) throw new Error('MCP server error '+res.status+(text?': '+text.slice(0,200):''));
    if(!data) throw new Error('MCP server sent an empty or unreadable reply.');
    if(data.error) throw new Error('MCP error: '+((data.error&&data.error.message)||JSON.stringify(data.error)));
    return data.result;
  }
  async function mcpConnect(server){
    server.status='Connecting…'; server.statusErr=false; renderServers();
    try{
      await mcpRequest(server,'initialize',{protocolVersion:'2025-03-26',capabilities:{},
        clientInfo:{name:'VS Code by Migdad Abbas',version:'2.1'}});
      try{ await mcpRequest(server,'notifications/initialized',{},true); }catch(e){}
      const listed=await mcpRequest(server,'tools/list',{});
      const tools=(listed&&listed.tools)||[];
      const prev={}; (server.tools||[]).forEach(t=>{ prev[t.name]=t.enabled; });
      server.tools=tools.map(t=>({name:t.name,description:t.description||'',
        inputSchema:t.inputSchema||{type:'object',properties:{}},
        enabled:prev[t.name]!==false}));
      server.status='Connected — '+server.tools.length+' tool(s)';
      server.statusErr=false;
    }catch(e){
      server.status=e.message; server.statusErr=true;
    }
    saveAi(); renderServers();
  }
  async function mcpCall(server,toolName,args){
    const result=await mcpRequest(server,'tools/call',{name:toolName,arguments:args||{}});
    let text='';
    if(result&&Array.isArray(result.content))
      text=result.content.map(c=>c.type==='text'?c.text:JSON.stringify(c)).join('\n');
    if(result&&result.structuredContent) text+=(text?'\n':'')+JSON.stringify(result.structuredContent);
    if(!text) text=JSON.stringify(result||{});
    return {text:text.slice(0,12000),isError:!!(result&&result.isError)};
  }
  function renderServers(){
    const list=$('#mcp-list'); if(!list) return;
    list.innerHTML='';
    ai.servers.forEach((server,idx)=>{
      const div=document.createElement('div'); div.className='mcp-server';
      let html='<b>'+esc(server.name)+'</b><div class="mcp-url">'+esc(server.url)+'</div>'
        +'<div class="mcp-status'+(server.statusErr?' err':'')+'">'+esc(server.status||'Not connected yet')+'</div>';
      (server.tools||[]).forEach((t,ti)=>{
        html+='<label class="mcp-tool"><input type="checkbox" data-mcp-tool="'+idx+':'+ti+'"'
          +(t.enabled?' checked':'')+'><span>'+esc(t.name)
          +(t.description?'<small>'+esc(t.description.slice(0,160))+'</small>':'')+'</span></label>';
      });
      html+='<div class="mcp-actions"><button class="pack-btn" data-mcp-connect="'+idx+'">Reconnect</button>'
        +'<button class="pack-btn remove" data-mcp-remove="'+idx+'">Remove</button></div>';
      div.innerHTML=html; list.appendChild(div);
    });
    list.querySelectorAll('[data-mcp-tool]').forEach(cb=>cb.onchange=()=>{
      const [si,ti]=cb.dataset.mcpTool.split(':').map(Number);
      ai.servers[si].tools[ti].enabled=cb.checked; saveAi();
    });
    list.querySelectorAll('[data-mcp-connect]').forEach(b=>b.onclick=()=>mcpConnect(ai.servers[+b.dataset.mcpConnect]));
    list.querySelectorAll('[data-mcp-remove]').forEach(b=>b.onclick=()=>{
      ai.servers.splice(+b.dataset.mcpRemove,1); saveAi(); renderServers(); toast('MCP server removed');
    });
  }
  $('#mcp-add').onclick=async()=>{
    const name=$('#mcp-name').value.trim(), url=$('#mcp-url').value.trim(),
      token=$('#mcp-token').value.trim();
    if(!url){ toast('Paste the MCP server URL first'); return; }
    if(!/^https?:\/\//i.test(url)){ toast('URL must start with https://'); return; }
    const server={name:name||url.replace(/^https?:\/\//,'').split('/')[0],
      url,token,tools:[],status:'',statusErr:false};
    ai.servers.push(server); saveAi(); renderServers();
    $('#mcp-name').value=''; $('#mcp-url').value=''; $('#mcp-token').value='';
    await mcpConnect(server);
  };

  /* enabled MCP tools, with provider-safe names mapped back to servers */
  function enabledTools(){
    const out=[];
    ai.servers.forEach((server,si)=>{
      (server.tools||[]).forEach(t=>{
        if(!t.enabled) return;
        const safe=('mcp'+si+'_'+t.name).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,64);
        out.push({safe,server,tool:t});
      });
    });
    return out;
  }
  function sanitizeSchema(schema){
    if(!schema||typeof schema!=='object') return {type:'object',properties:{}};
    if(schema.anyOf||schema.oneOf||schema.allOf){
      const first=(schema.anyOf||schema.oneOf||schema.allOf)[0];
      return sanitizeSchema(Object.assign({},first,{description:schema.description||(first&&first.description)}));
    }
    const out={};
    const type=Array.isArray(schema.type)?schema.type.find(t=>t!=='null'):schema.type;
    out.type=['string','number','integer','boolean','array','object'].includes(type)?type:'string';
    if(schema.description) out.description=String(schema.description).slice(0,500);
    if(Array.isArray(schema.enum)&&schema.enum.length) out.enum=schema.enum.slice(0,50).map(String);
    if(out.type==='object'){
      out.properties={};
      const props=schema.properties||{};
      Object.keys(props).slice(0,40).forEach(k=>{ out.properties[k]=sanitizeSchema(props[k]); });
      if(Array.isArray(schema.required))
        out.required=schema.required.filter(k=>out.properties[k]);
    }
    if(out.type==='array') out.items=sanitizeSchema(schema.items||{type:'string'});
    return out;
  }

  /* ----- provider calls ----- */
  function friendlyError(status,bodyText,provider){
    let detail='';
    try{ const j=JSON.parse(bodyText);
      detail=(j.error&&(j.error.message||j.error.status))||''; }catch(e){}
    if(status===400&&/api key/i.test(detail))
      return 'The API key looks wrong. Check the key in AI Settings and paste it again.';
    if(status===401||status===403)
      return provider==='custom'
        ?'The API key was refused ('+status+'). Check the key, and that it belongs to this Base URL/provider.'
        :'The key was refused ('+status+'). It may be wrong, deleted, or (for Claude) out of credit.';
    if(status===429)
      return provider==='gemini'
        ?'Free daily limit reached for this model. Wait for the daily reset, or switch to Flash-Lite in AI Settings for more requests.'
        :'Rate limit reached. Wait a little and try again.';
    if(status===404) return provider==='custom'
      ?'Not found (404). Check the Base URL (it usually ends with /v1) and that the model name exists for this provider.'
      :'That model is not available for your key. Pick another model in AI Settings.';
    return 'Request failed ('+status+')'+(detail?': '+detail:'');
  }
  const SYSTEM='You are the AI assistant inside "VS Code by Migdad Abbas", a phone code editor. '
    +'Answer briefly and practically. When you give code, put it in a fenced code block with the language name. '
    +'Reply in the same language the user writes in (Arabic or English). '
    +'If MCP tools are available and useful, call them; never invent tool results.';

  async function callGemini(promptText){
    const tools=enabledTools();
    const contents=history.slice(-16).map(h=>({role:h.role==='assistant'?'model':'user',
      parts:[{text:h.text}]}));
    contents.push({role:'user',parts:[{text:promptText}]});
    for(let round=0;round<6;round++){
      const body={systemInstruction:{parts:[{text:SYSTEM}]},contents};
      if(tools.length) body.tools=[{functionDeclarations:tools.map(t=>({
        name:t.safe,description:(t.tool.description||t.tool.name).slice(0,500),
        parameters:sanitizeSchema(t.tool.inputSchema)}))}];
      let res;
      try{
        res=await fetchWithTimeout(
          'https://generativelanguage.googleapis.com/v1beta/models/'+ai.geminiModel+':generateContent',
          {method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':ai.geminiKey},
           body:JSON.stringify(body)},90000);
      }catch(e){ throw new Error('No internet connection, or Google did not answer. Check your connection and try again.'); }
      const text=await res.text();
      if(!res.ok) throw new Error(friendlyError(res.status,text,'gemini'));
      let data; try{ data=JSON.parse(text); }catch(e){ throw new Error('Google sent an unreadable reply.'); }
      const cand=data.candidates&&data.candidates[0];
      const parts=(cand&&cand.content&&cand.content.parts)||[];
      const calls=parts.filter(p=>p.functionCall);
      if(!calls.length){
        const answer=parts.filter(p=>p.text).map(p=>p.text).join('').trim();
        if(answer) return answer;
        throw new Error('The model returned an empty answer. Try again or pick another model.');
      }
      /* keep the model turn exactly as received (thought signatures included) */
      contents.push(cand.content);
      const responses=[];
      for(const part of calls){
        const call=part.functionCall;
        const match=tools.find(t=>t.safe===call.name);
        let resultText,isError=false;
        if(!match){ resultText='Unknown tool: '+call.name; isError=true; }
        else{
          addMsg('tool','Running '+match.server.name+' → '+match.tool.name+' …');
          try{ const r=await mcpCall(match.server,match.tool.name,call.args||{});
            resultText=r.text; isError=r.isError;
            addMsg('tool',(isError?'Tool error: ':'Tool done: ')+match.tool.name);
          }catch(e){ resultText=e.message; isError=true;
            addMsg('tool','Tool failed: '+match.tool.name+' — '+e.message); }
        }
        const fr={name:call.name,response:isError?{error:resultText}:{result:resultText}};
        if(call.id) fr.id=call.id;
        responses.push({functionResponse:fr});
      }
      contents.push({role:'user',parts:responses});
    }
    throw new Error('Stopped after several tool rounds. Ask again to continue.');
  }

  async function callClaude(promptText){
    const tools=enabledTools();
    const messages=history.slice(-16).map(h=>({role:h.role,content:h.text}));
    messages.push({role:'user',content:promptText});
    for(let round=0;round<6;round++){
      const body={model:ai.claudeModel,max_tokens:4096,system:SYSTEM,messages};
      if(tools.length) body.tools=tools.map(t=>({name:t.safe,
        description:(t.tool.description||t.tool.name).slice(0,500),
        input_schema:sanitizeSchema(t.tool.inputSchema)}));
      let res;
      try{
        res=await fetchWithTimeout('https://api.anthropic.com/v1/messages',
          {method:'POST',headers:{'Content-Type':'application/json','x-api-key':ai.claudeKey,
            'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
           body:JSON.stringify(body)},90000);
      }catch(e){ throw new Error('No internet connection, or Anthropic did not answer. Check your connection and try again.'); }
      const text=await res.text();
      if(!res.ok) throw new Error(friendlyError(res.status,text,'claude'));
      let data; try{ data=JSON.parse(text); }catch(e){ throw new Error('Anthropic sent an unreadable reply.'); }
      const blocks=data.content||[];
      const toolUses=blocks.filter(b=>b.type==='tool_use');
      if(!toolUses.length){
        const answer=blocks.filter(b=>b.type==='text').map(b=>b.text).join('').trim();
        if(answer) return answer;
        throw new Error('The model returned an empty answer. Try again.');
      }
      messages.push({role:'assistant',content:blocks});
      const results=[];
      for(const use of toolUses){
        const match=tools.find(t=>t.safe===use.name);
        let resultText,isError=false;
        if(!match){ resultText='Unknown tool: '+use.name; isError=true; }
        else{
          addMsg('tool','Running '+match.server.name+' → '+match.tool.name+' …');
          try{ const r=await mcpCall(match.server,match.tool.name,use.input||{});
            resultText=r.text; isError=r.isError;
            addMsg('tool',(isError?'Tool error: ':'Tool done: ')+match.tool.name);
          }catch(e){ resultText=e.message; isError=true;
            addMsg('tool','Tool failed: '+match.tool.name+' — '+e.message); }
        }
        results.push({type:'tool_result',tool_use_id:use.id,content:resultText,is_error:isError});
      }
      messages.push({role:'user',content:results});
    }
    throw new Error('Stopped after several tool rounds. Ask again to continue.');
  }

  /* Custom API: any OpenAI-compatible endpoint, user's own key.
     POST {base}/chat/completions with Bearer key; MCP tools in
     OpenAI function-calling format. */
  function customEndpoint(){
    let base=(ai.customBase||'').trim().replace(/\/+$/,'');
    if(!base) throw new Error('Enter the Base URL in AI Settings (Custom API), e.g. https://api.openai.com/v1');
    if(!/^https?:\/\//i.test(base)) throw new Error('Base URL must start with https:// (or http:// for a local Ollama).');
    if(base.endsWith('/chat/completions')) return base;
    return base+'/chat/completions';
  }
  async function callCustom(promptText,isTest){
    const endpoint=customEndpoint();
    if(!ai.customModel) throw new Error('Enter the model name in AI Settings (Custom API), e.g. gpt-4o-mini or deepseek-chat.');
    const tools=isTest?[]:enabledTools();
    const messages=[{role:'system',content:SYSTEM}];
    if(!isTest) history.slice(-16).forEach(h=>messages.push({role:h.role,content:h.text}));
    messages.push({role:'user',content:promptText});
    for(let round=0;round<6;round++){
      const body={model:ai.customModel,messages};
      if(isTest) body.max_tokens=16;
      if(tools.length) body.tools=tools.map(t=>({type:'function',function:{
        name:t.safe,description:(t.tool.description||t.tool.name).slice(0,500),
        parameters:sanitizeSchema(t.tool.inputSchema)}}));
      const headers={'Content-Type':'application/json'};
      if(ai.customKey) headers['Authorization']='Bearer '+ai.customKey;
      let res;
      try{
        res=await fetchWithTimeout(endpoint,{method:'POST',headers,body:JSON.stringify(body)},90000);
      }catch(e){
        throw new Error('Cannot reach '+endpoint+'. Check the Base URL and your internet. '
          +'Some providers block app/browser access (CORS); a local Ollama must allow this origin (OLLAMA_ORIGINS) and be reachable from the phone.');
      }
      const text=await res.text();
      if(!res.ok) throw new Error(friendlyError(res.status,text,'custom'));
      let data; try{ data=JSON.parse(text); }
      catch(e){ throw new Error('The API sent an unreadable reply — is this really an OpenAI-compatible endpoint?'); }
      const msg=data.choices&&data.choices[0]&&data.choices[0].message;
      if(!msg) throw new Error('The API reply had no choices/message — check the Base URL and model.');
      const toolCalls=msg.tool_calls||[];
      if(!toolCalls.length){
        const answer=String(msg.content||'').trim();
        if(answer) return answer;
        throw new Error('The model returned an empty answer. Try again or check the model name.');
      }
      messages.push(msg);
      for(const call of toolCalls){
        const fn=call.function||{};
        const match=tools.find(t=>t.safe===fn.name);
        let resultText,isError=false;
        if(!match){ resultText='Unknown tool: '+fn.name; isError=true; }
        else{
          addMsg('tool','Running '+match.server.name+' → '+match.tool.name+' …');
          let args={};
          try{ args=JSON.parse(fn.arguments||'{}'); }catch(e){}
          try{ const r=await mcpCall(match.server,match.tool.name,args);
            resultText=r.text; isError=r.isError;
            addMsg('tool',(isError?'Tool error: ':'Tool done: ')+match.tool.name);
          }catch(e){ resultText=e.message; isError=true;
            addMsg('tool','Tool failed: '+match.tool.name+' — '+e.message); }
        }
        messages.push({role:'tool',tool_call_id:call.id,content:resultText});
      }
    }
    throw new Error('Stopped after several tool rounds. Ask again to continue.');
  }

  /* ----- send flow ----- */
  async function send(userText){
    userText=(userText||'').trim();
    if(!userText||busy) return;
    const key=ai.provider==='gemini'?ai.geminiKey
      :ai.provider==='claude'?ai.claudeKey:ai.customKey;
    addMsg('user',userText);
    if(ai.provider==='custom'&&(!ai.customBase||!ai.customModel)){
      addMsg('error','Custom API is not set up yet. Open AI Settings above and fill in Base URL, API key and model name, then press Test connection. The key is saved only on this phone.');
      $('#ai-settings').open=true;
      return;
    }
    if(!key&&ai.provider!=='custom'){
      addMsg('error',ai.provider==='gemini'
        ?'No Gemini key yet. Open AI Settings above, tap "Get free Gemini key", create a free key and paste it here. It is saved only on this phone.'
        :'No Claude key yet. Paste a paid Claude API key in AI Settings, or switch the provider back to Gemini (Free).');
      $('#ai-settings').open=true;
      return;
    }
    if(!localStorage.getItem('vscode-ai-notice')){
      const ok=await showModal({title:'Before you send',
        text:'Your message and the current file/selection code are sent to '
          +(ai.provider==='gemini'?'Google (Gemini)'
            :ai.provider==='claude'?'Anthropic (Claude)'
            :'your Custom API endpoint ('+(ai.customBase||'')+')')
          +', and MCP tool calls go to the MCP servers you added. Your API key stays on this phone and is sent only to the provider. Do not send passwords or secrets in code.',
        ok:'Send',cancel:'Cancel'});
      if(!ok) return;
      localStorage.setItem('vscode-ai-notice','1');
    }
    const ctx=editorContext();
    const promptText=ctx
      ?userText+'\n\n--- Context: '+ctx.path+' ('+ctx.kind+') ---\n```\n'+ctx.code+'\n```'
      :userText;
    busy=true; $('#ai-send').disabled=true;
    const typing=addTyping();
    try{
      const answer=ai.provider==='gemini'?await callGemini(promptText)
        :ai.provider==='claude'?await callClaude(promptText)
        :await callCustom(promptText);
      setMsg(typing,answer);
      history.push({role:'user',text:userText},{role:'assistant',text:answer});
      history=history.slice(-24);
    }catch(e){
      typing.remove();
      addMsg('error',e.message);
    }finally{
      busy=false; $('#ai-send').disabled=false;
    }
  }
  $('#ai-send').onclick=()=>{ const v=$('#ai-input').value; $('#ai-input').value=''; send(v); };
  $('#ai-input').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#ai-send').click(); }
  });
  $$('#ai-quick button').forEach(b=>b.onclick=()=>{
    const kind=b.dataset.aiQuick;
    if(kind==='explain') send('Explain this code simply, step by step.');
    else if(kind==='fix') send('Find errors or problems in this code and give me the fixed code in a code block.');
    else{
      const input=$('#ai-input');
      input.value='Generate code that ';
      input.focus();
      toast('Finish the sentence, then press Send');
    }
  });

  syncSettingsUi(); renderServers(); refreshContextLine(); welcomeMsg();
  window.__ai={send,mcpConnect,enabledTools,callCustom,getState:()=>ai};
})();

/* ============================================================
   v2.0 — Code checker (diagnostics before execution) + lightbulb
   Live as-you-type (debounced) and on Run pre-check. Red squiggle
   at the exact error location, Problems panel, status-bar count,
   and a VS Code-style lightbulb in the gutter with quick fixes.
   Checking never executes user code.
   ============================================================ */
const diagByPath=new Map();       /* path -> [{line,col,endCol,message,severity,hint,fix}] */
const diagTimers={};
let diagSeq=0;

function diagLineCol(code,index){
  index=Math.max(0,Math.min(index,code.length));
  const before=code.slice(0,index);
  const line=before.split('\n').length;
  const col=index-before.lastIndexOf('\n');
  return {line,col};
}
/* Blank out strings/comments (keeping positions/newlines) so bracket
   checks do not count brackets inside them. Reports unterminated ones. */
function scanStrip(code,opts){
  opts=opts||{};
  const lineComments=opts.lineComments||['//'];
  const blockComments=opts.blockComments!==false;
  const quotes=opts.quotes||['"',"'",'`'];
  const triple=!!opts.triple;
  const out=code.split('');
  const errors=[];
  const blank=(a,b)=>{ for(let i=a;i<b&&i<out.length;i++) if(out[i]!=='\n') out[i]=' '; };
  let i=0;
  while(i<code.length){
    const two=code.substr(i,2);
    if(blockComments&&two==='/*'){
      const end=code.indexOf('*/',i+2);
      if(end<0){ const p=diagLineCol(code,i);
        errors.push({line:p.line,col:p.col,message:'Unterminated comment — missing */',hint:'Add */ to close the comment.'});
        blank(i,code.length); break; }
      blank(i,end+2); i=end+2; continue;
    }
    let lc=null;
    for(const m of lineComments){ if(code.startsWith(m,i)){ lc=m; break; } }
    if(lc){
      let end=code.indexOf('\n',i); if(end<0) end=code.length;
      blank(i,end); i=end; continue;
    }
    const ch=code[i];
    if(triple&&(code.startsWith('"""',i)||code.startsWith("'''",i))){
      const q=code.substr(i,3); const end=code.indexOf(q,i+3);
      if(end<0){ const p=diagLineCol(code,i);
        errors.push({line:p.line,col:p.col,message:'Unterminated string — missing '+q,hint:'Close the string with '+q+'.'});
        blank(i,code.length); break; }
      blank(i,end+3); i=end+3; continue;
    }
    if(quotes.includes(ch)){
      let j=i+1,closed=false;
      while(j<code.length){
        if(code[j]==='\\'){ j+=2; continue; }
        if(code[j]===ch){ closed=true; j++; break; }
        if(code[j]==='\n'&&ch!=='`') break;
        j++;
      }
      if(!closed){ const p=diagLineCol(code,i);
        errors.push({line:p.line,col:p.col,message:'Unterminated string — missing closing '+ch,hint:'Add the closing '+ch+' on this line.'});
        blank(i,j); i=j; continue; }
      blank(i,j); i=j; continue;
    }
    i++;
  }
  return {clean:out.join(''),errors};
}
function bracketErrors(clean,code){
  const pairs={')':'(',']':'[','}':'{'};
  const openers={'(' :')','[':']','{':'}'};
  const stack=[]; const errors=[];
  for(let i=0;i<clean.length;i++){
    const ch=clean[i];
    if(openers[ch]) stack.push({ch,i});
    else if(pairs[ch]){
      if(!stack.length||stack[stack.length-1].ch!==pairs[ch]){
        const p=diagLineCol(code,i);
        errors.push({line:p.line,col:p.col,message:"Unexpected '"+ch+"' — no matching '"+pairs[ch]+"'",
          hint:"Remove this '"+ch+"' or add the missing '"+pairs[ch]+"' before it."});
        if(errors.length>=5) return errors;
      }else stack.pop();
    }
  }
  for(const s of stack.slice(-5)){
    const p=diagLineCol(code,s.i);
    const close=openers[s.ch];
    errors.push({line:p.line,col:p.col,message:"Missing closing '"+close+"' for the '"+s.ch+"' on this line",
      hint:"Add '"+close+"' to close it.",
      fix:{kind:'append-eof',text:close,label:"Add missing '"+close+"'"}});
  }
  return errors;
}
function checkJson(code){
  try{ JSON.parse(code); return []; }
  catch(e){
    const msg=String(e.message||e);
    const m=msg.match(/position\s+(\d+)/i);
    let line=1,col=1;
    if(m){ const p=diagLineCol(code,parseInt(m[1],10)); line=p.line; col=p.col; }
    return [{line,col,message:'JSON error: '+msg,
      hint:'Check commas, quotes and brackets near this spot.'}];
  }
}
function checkHtml(code){
  const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  const errors=[]; const stack=[];
  const noComments=code.replace(/<!--[\s\S]*?-->/g,m=>m.replace(/[^\n]/g,' '));
  const re=/<\/?([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let m;
  while((m=re.exec(noComments))){
    const tag=m[1].toLowerCase();
    const isClose=m[0].startsWith('</');
    const selfClose=m[3]==='/'||voidTags.has(tag);
    if(tag==='script'||tag==='style'){
      if(!isClose&&!selfClose){
        const closeIdx=noComments.toLowerCase().indexOf('</'+tag,re.lastIndex);
        if(closeIdx<0){ const p=diagLineCol(code,m.index);
          errors.push({line:p.line,col:p.col,message:'Unclosed <'+tag+'> tag',
            hint:'Add </'+tag+'>.',
            fix:{kind:'append-eof',text:'\n</'+tag+'>',label:'Add </'+tag+'>'}});
          break;
        }
        re.lastIndex=closeIdx; /* the close tag itself is handled next round */
        stack.push({tag,index:m.index});
        continue;
      }
    }
    if(isClose){
      if(voidTags.has(tag)) continue;
      if(stack.length&&stack[stack.length-1].tag===tag){ stack.pop(); continue; }
      const idx=stack.map(s=>s.tag).lastIndexOf(tag);
      const p=diagLineCol(code,m.index);
      if(idx>=0){
        const unclosed=stack.slice(idx+1);
        unclosed.forEach(s=>{ const sp=diagLineCol(code,s.index);
          errors.push({line:sp.line,col:sp.col,message:'Unclosed <'+s.tag+'> tag',
            hint:'Add </'+s.tag+'> before </'+tag+'>.',
            fix:{kind:'insert-before-line',line:p.line,text:'</'+s.tag+'>\n',label:'Insert </'+s.tag+'>'}});
        });
        stack.length=idx;
      }else{
        errors.push({line:p.line,col:p.col,message:'Closing </'+tag+'> has no opening <'+tag+'>',
          hint:'Remove </'+tag+'> or add the opening tag.'});
      }
    }else if(!selfClose){
      stack.push({tag,index:m.index});
    }
    if(errors.length>=8) break;
  }
  for(const s of stack.slice(-5)){
    if(errors.some(e=>e.line===diagLineCol(code,s.index).line&&e.message.includes('<'+s.tag+'>'))) continue;
    const p=diagLineCol(code,s.index);
    errors.push({line:p.line,col:p.col,message:'Unclosed <'+s.tag+'> tag',
      hint:'Add </'+s.tag+'> at the end.',
      fix:{kind:'append-eof',text:'\n</'+s.tag+'>',label:'Add </'+s.tag+'>'}});
  }
  return errors;
}
function checkCss(code){
  const {clean,errors}=scanStrip(code,{lineComments:[],quotes:['"',"'"]});
  const errs=errors.concat(bracketErrors(clean,code));
  /* declaration without colon inside a rule:  color red; */
  const lines=clean.split('\n'); let depth=0;
  lines.forEach((ln,idx)=>{
    const t=ln.trim();
    const opens=(ln.match(/\{/g)||[]).length, closes=(ln.match(/\}/g)||[]).length;
    if(depth>0&&t&&!t.startsWith('@')&&!t.includes('{')&&!t.includes('}')
       &&/^[a-zA-Z-]+\s+[^:;{}]+;?$/.test(t)&&!t.includes(':')){
      errs.push({line:idx+1,col:ln.indexOf(t)+1,
        message:"CSS declaration is missing ':' — '"+t.replace(/;$/,'')+"'",
        hint:"Write it like: "+t.split(/\s+/)[0]+": value;",
        fix:{kind:'css-colon',line:idx+1,label:"Add ':' after the property"}});
    }
    depth+=opens-closes;
  });
  return errs;
}
function checkPythonBasic(code){
  const {clean,errors}=scanStrip(code,{lineComments:['#'],quotes:['"',"'"],triple:true});
  const errs=errors.concat(bracketErrors(clean,code));
  const lines=code.split('\n'); const cleanLines=clean.split('\n');
  let prevIndent=0, prevWasBlock=false, prevLineNo=0;
  lines.forEach((ln,idx)=>{
    const raw=ln; const t=raw.trim();
    if(!t||t.startsWith('#')) return;
    const indent=raw.match(/^[ \t]*/)[0];
    if(indent.includes('\t')&&indent.includes(' ')){
      errs.push({line:idx+1,col:1,message:'Indentation mixes tabs and spaces',
        hint:'Use spaces only (4 per level).'});
    }
    const width=indent.replace(/\t/g,'    ').length;
    if(prevWasBlock&&width<=prevIndent){
      errs.push({line:idx+1,col:1,message:'IndentationError: expected an indented block after line '+prevLineNo,
        hint:'Indent this line (4 spaces) — it belongs to the block above.',
        fix:{kind:'indent-line',line:idx+1,label:'Indent this line'}});
    }else if(width>prevIndent&&!prevWasBlock&&prevLineNo>0&&!/[(,\[{\\]$/.test((cleanLines[prevLineNo-1]||'').trim())){
      errs.push({line:idx+1,col:1,message:'IndentationError: unexpected indent',
        hint:'This line is indented but the line above does not open a block. Remove the extra spaces.',
        fix:{kind:'dedent-line',line:idx+1,label:'Remove extra indent'}});
    }
    const ct=(cleanLines[idx]||'').trim();
    if(/^(def|class|if|elif|else|for|while|try|except|finally|with)\b/.test(ct)
       &&!ct.endsWith(':')&&!ct.endsWith('\\')&&!/[(,\[]$/.test(ct)
       &&bracketErrors(cleanLines.slice(0,idx+1).join('\n'),code).length===0){
      errs.push({line:idx+1,col:raw.trimEnd().length+1,
        message:"SyntaxError: expected ':' at the end of this line",
        hint:"Add ':' at the end.",
        fix:{kind:'append-line',line:idx+1,text:':',label:"Add ':'"}});
    }
    if(/^(return|break|continue|pass|raise)\s*:/.test(ct)){
      errs.push({line:idx+1,col:1,message:'SyntaxError: invalid syntax',hint:'Remove the colon.'});
    }
    prevIndent=width; prevLineNo=idx+1;
    prevWasBlock=ct.endsWith(':');
  });
  return errs;
}
function phpSegments(code){
  if(!code.includes('<?')) return code;
  const out=code.split('').map(c=>c==='\n'?'\n':' ');
  const re=/<\?(?:php|=)?([\s\S]*?)(?:\?>|$)/g; let m;
  while((m=re.exec(code))){
    const start=m.index+m[0].indexOf(m[1]);
    for(let i=0;i<m[1].length;i++) out[start+i]=m[1][i];
  }
  return out.join('');
}
function checkPhpBasic(code){
  const php=phpSegments(code);
  const {clean,errors}=scanStrip(php,{lineComments:['//','#'],quotes:['"',"'",'`']});
  const errs=errors.concat(bracketErrors(clean,code));
  /* missing semicolon: statement line ending in ) ] } or a value, next line starts a new statement */
  const lines=clean.split('\n');
  for(let i=0;i<lines.length-1;i++){
    const t=lines[i].trim(); const next=lines[i+1].trim();
    if(!t||!next) continue;
    if(/[;{}:,]$/.test(t)) continue;
    if(/^(if|else|elseif|for|foreach|while|function|class|try|catch|finally|switch|case|default|namespace|use|declare|abstract|final|public|private|protected|static)\b/.test(t)) continue;
    if(!/(\$[\w]+|echo|print|return|[\w]+::|->|\+\+|--)/.test(t)) continue;
    if(/^[})\].,+\-*\/%]/.test(next)) continue;
    if(/^(else|elseif|catch|finally)\b/.test(next)) continue;
    if(!/(\$|echo|print|return|if|for|while|function|class|}|[a-zA-Z_][\w]*\s*\()/.test(next)) continue;
    errs.push({line:i+1,col:lines[i].trimEnd().length+1,
      message:"Parse error: expected ';' at the end of this line",
      hint:"Add ';' at the end of line "+(i+1)+".",
      fix:{kind:'append-line',line:i+1,text:';',label:"Add ';'"}});
    if(errs.length>=8) break;
  }
  return errs;
}
function checkGeneric(code,lang){
  const lineComments=(lang==='sql')?['--']:['//'];
  const {clean,errors}=scanStrip(code,{lineComments,quotes:['"',"'",'`']});
  const errs=errors.concat(bracketErrors(clean,code));
  if(lang==='lua'){
    const opens=(clean.match(/\b(function|if|for|while|do)\b/g)||[]).length;
    const ends=(clean.match(/\bend\b/g)||[]).length;
    if(opens>ends) errs.push({line:code.split('\n').length,col:1,
      message:"Missing 'end' — "+opens+" block(s) opened, "+ends+" closed",
      hint:"Add 'end' to close the block.",
      fix:{kind:'append-eof',text:'\nend',label:"Add 'end'"}});
  }
  return errs;
}
function checkJsSync(code){
  const {clean,errors}=scanStrip(code,{lineComments:['//'],quotes:['"',"'",'`']});
  const errs=errors.concat(bracketErrors(clean,code));
  try{ new Function(code); }
  catch(e){
    if(!errs.length){
      /* find the line by parsing growing prefixes is unreliable; use
         common-pattern scan, else point at the last non-empty line */
      let line=0;
      const lines=code.split('\n');
      const bad=/^\s*(const|let|var)\s*[=;,)]|^\s*[=;]\s*$|\(\s*\)\s*=>\s*\{?\s*$|^\s*function\s*\(/;
      for(let i=0;i<lines.length;i++){ if(bad.test(lines[i])){ line=i+1; break; } }
      if(!line){ for(let i=lines.length-1;i>=0;i--){ if(lines[i].trim()){ line=i+1; break; } } }
      errs.push({line:line||1,col:1,message:'SyntaxError: '+String(e.message||e),
        hint:'Check this line for a missing bracket, comma or operator.'});
    }
  }
  return errs;
}
/* ---- v2.1 undefined-name diagnostics (static, never executes) ---- */
function levenshtein(a,b){
  const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
  let prev=Array.from({length:n+1},(_,i)=>i);
  for(let i=1;i<=m;i++){ const cur=[i];
    for(let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=cur; }
  return prev[n];
}
function didYouMean(name,candidates){
  if(name.length<3) return null;
  let best=null,bestScore=1e9;
  for(const c of candidates){
    if(c===name) continue;
    const d=levenshtein(name.toLowerCase(),c.toLowerCase());
    const score=d-(c.toLowerCase().startsWith(name.toLowerCase().slice(0,3))?0.5:0);
    if(score<bestScore){ bestScore=score; best=c; }
  }
  return (best&&levenshtein(name.toLowerCase(),best.toLowerCase())<=Math.max(2,Math.floor(name.length/2)))?best:null;
}
const PY_BUILTINS=new Set(('print len range str int float bool list dict set tuple type input open abs min max sum sorted enumerate zip map filter any all isinstance issubclass hasattr getattr setattr delattr repr round id hash iter next reversed slice bytes bytearray complex ord chr hex oct bin format vars dir help object super property staticmethod classmethod Exception ValueError TypeError KeyError IndexError RuntimeError StopIteration NameError AttributeError ImportError ZeroDivisionError FileNotFoundError OSError IOError NotImplementedError AssertionError True False None Ellipsis NotImplemented __name__ __file__ __doc__ __builtins__ self cls').split(' '));
function checkPythonUndefined(code){
  const {clean}=scanStrip(code,{lineComments:['#'],quotes:['"',"'"],triple:true});
  const defined=new Set(PY_BUILTINS);
  let uncertain=/\b(exec|eval|globals|locals|vars)\s*\(/.test(clean)||/from\s+[\w.]+\s+import\s+\*/.test(clean);
  const addList=s=>{ (s||'').split(',').forEach(part=>{
    const m=part.trim().match(/^(?:\*\*?)?([A-Za-z_]\w*)/); if(m) defined.add(m[1]);
    const as=part.match(/\bas\s+([A-Za-z_]\w*)/); if(as) defined.add(as[1]); }); };
  let m;
  const reImport=/^\s*import\s+(.+)$/gm;
  while((m=reImport.exec(clean))) m[1].split(',').forEach(p=>{
    const as=p.match(/\bas\s+([A-Za-z_]\w*)/);
    const first=p.trim().match(/^([A-Za-z_]\w*)/);
    if(as) defined.add(as[1]); else if(first) defined.add(first[1]); });
  const reFrom=/^\s*from\s+[\w.]+\s+import\s+\(?([^)\n]+)\)?/gm;
  while((m=reFrom.exec(clean))) addList(m[1]);
  const reDef=/\b(?:def|class)\s+([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?/g;
  while((m=reDef.exec(clean))){ defined.add(m[1]);
    if(m[2]) m[2].split(',').forEach(p=>{ const pm=p.trim().match(/^(?:\*\*?)?([A-Za-z_]\w*)/); if(pm) defined.add(pm[1]); }); }
  const reLambda=/\blambda\s+([^:]*):/g;
  while((m=reLambda.exec(clean))) addList(m[1]);
  const reFor=/\bfor\s+([A-Za-z_][\w,\s()]*?)\s+in\b/g;
  while((m=reFor.exec(clean))) addList(m[1].replace(/[()]/g,''));
  const reAs=/\bas\s+([A-Za-z_]\w*)/g;
  while((m=reAs.exec(clean))) defined.add(m[1]);
  const reGlobal=/\b(?:global|nonlocal)\s+([\w,\s]+)/g;
  while((m=reGlobal.exec(clean))) addList(m[1]);
  const reWalrus=/([A-Za-z_]\w*)\s*:=/g;
  while((m=reWalrus.exec(clean))) defined.add(m[1]);
  /* assignment targets at line start / after ; (incl. tuple, annotated, augmented) */
  clean.split('\n').forEach(ln=>{
    ln.split(';').forEach(seg=>{
      const am=seg.match(/^\s*([A-Za-z_][\w,\s()[\]]*?)\s*(?::[^=]+)?(?:\+=|-=|\*=|\/=|%=|\/\/=|\*\*=|=(?!=))/);
      if(am&&!/^\s*(if|elif|while|return|assert)\b/.test(seg)) addList(am[1].replace(/[()[\]]/g,''));
    });
  });
  const keywords=new Set('and or not in is if elif else for while def class return yield lambda import from as pass break continue try except finally with raise assert del global nonlocal await async True False None match case'.split(' '));
  const errs=[]; const reported=new Set();
  const reName=/[A-Za-z_]\w*/g;
  while((m=reName.exec(clean))){
    const name=m[0],idx=m.index;
    if(keywords.has(name)||defined.has(name)) continue;
    const before=clean.slice(Math.max(0,idx-12),idx);
    if(/\.\s*$/.test(before)) continue;                       /* attribute */
    if(/\b(?:def|class)\s+$/.test(before)) continue;          /* definition name */
    const after=clean.slice(idx+name.length,idx+name.length+3);
    if(/^\s*=(?!=)/.test(after)) continue;                    /* kwarg / target */
    if(/^\s*:/.test(after)&&/^\s*$/.test(clean.slice(clean.lastIndexOf('\n',idx)+1,idx))) continue;
    if(reported.has(name)) continue;
    reported.add(name);
    const p=diagLineCol(code,idx);
    const suggestion=didYouMean(name,[...defined]);
    const fixes=[];
    if(suggestion) fixes.push({kind:'replace-range',line:p.line,col:p.col,endCol:p.col+name.length,
      text:suggestion,label:"Change to '"+suggestion+"'"});
    fixes.push({kind:'prepend-stub',name,label:"Define function '"+name+"'"});
    errs.push({line:p.line,col:p.col,endCol:p.col+name.length,
      severity:uncertain?'warning':'error',
      message:"Name '"+name+"' is not defined",
      hint:suggestion?("Did you mean '"+suggestion+"'? Python has no '"+name+"'.")
        :("'"+name+"' is not defined or imported in this file."),
      fix:fixes[0],fixes});
    if(errs.length>=10) break;
  }
  return errs;
}
const JS_GLOBALS=new Set(('window document console Math JSON Object Array String Number Boolean Promise Symbol BigInt Date RegExp Error Map Set WeakMap WeakSet Reflect Proxy Intl parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI setTimeout setInterval clearTimeout clearInterval fetch alert confirm prompt localStorage sessionStorage navigator location history URL URLSearchParams FormData Blob File FileReader Image Audio Event CustomEvent HTMLElement Element Node requestAnimationFrame cancelAnimationFrame getComputedStyle atob btoa structuredClone queueMicrotask undefined NaN Infinity globalThis module require process exports Buffer __dirname __filename').split(' '));
function checkJsUndefined(code){
  const {clean}=scanStrip(code,{lineComments:['//'],quotes:['"',"'",'`']});
  const defined=new Set(JS_GLOBALS);
  let m;
  const addNames=s=>{ (s||'').replace(/[{}[\]]/g,' ').split(',').forEach(part=>{
    const mm=part.trim().match(/(?:^|:|\.\.\.)\s*([A-Za-z_$][\w$]*)\s*(?:=.*)?$/);
    if(mm) defined.add(mm[1]); }); };
  const reDecl=/\b(?:var|let|const)\s+([^;\n]+)/g;
  while((m=reDecl.exec(clean))){
    m[1].split(/,(?![^({[]*[)}\]])/).forEach(seg=>{
      const mm=seg.trim().match(/^([A-Za-z_$][\w$]*)/);
      if(mm) defined.add(mm[1]); else addNames(seg.split('=')[0]); });
  }
  const reFn=/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)?\s*\(([^)]*)\)/g;
  while((m=reFn.exec(clean))){ if(m[1]) defined.add(m[1]); addNames(m[2]); }
  const reClass=/\bclass\s+([A-Za-z_$][\w$]*)/g;
  while((m=reClass.exec(clean))) defined.add(m[1]);
  const reArrow=/\(([^()]*)\)\s*=>/g;
  while((m=reArrow.exec(clean))) addNames(m[1]);
  const reArrow1=/(?:^|[(,=:\s])([A-Za-z_$][\w$]*)\s*=>/g;
  while((m=reArrow1.exec(clean))) defined.add(m[1]);
  const reCatch=/\bcatch\s*\(\s*([A-Za-z_$][\w$]*)/g;
  while((m=reCatch.exec(clean))) defined.add(m[1]);
  const reImport=/\bimport\s+(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?:\{([^}]*)\})?\s*(?:\*\s+as\s+([A-Za-z_$][\w$]*))?\s*from/g;
  while((m=reImport.exec(clean))){ if(m[1]) defined.add(m[1]); if(m[3]) defined.add(m[3]);
    if(m[2]) m[2].split(',').forEach(p=>{ const as=p.match(/\bas\s+([A-Za-z_$][\w$]*)/);
      const first=p.trim().match(/^([A-Za-z_$][\w$]*)/);
      if(as) defined.add(as[1]); else if(first) defined.add(first[1]); }); }
  const keywords=new Set('const let var function return if else for while do switch case default break continue new delete typeof instanceof in of class extends super this void yield await async static get set try catch finally throw import export from as'.split(' '));
  const errs=[]; const reported=new Set();
  const reName=/[A-Za-z_$][\w$]*/g;
  while((m=reName.exec(clean))){
    const name=m[0],idx=m.index;
    if(keywords.has(name)||defined.has(name)) continue;
    const before=clean.slice(Math.max(0,idx-14),idx);
    if(/\.\s*$/.test(before)) continue;
    if(/\b(?:function|class|var|let|const|typeof|new)\s+$/.test(before)) continue;
    const after=clean.slice(idx+name.length,idx+name.length+4);
    if(/^\s*:/.test(after)) continue;                          /* object key / label */
    const isCall=/^\s*\(/.test(after), isMember=/^\s*\./.test(after);
    if(reported.has(name)) continue;
    reported.add(name);
    const p=diagLineCol(code,idx);
    let suggestion=didYouMean(name,[...defined]);
    if(name==='printf') suggestion='console.log';
    const fixes=[];
    if(suggestion) fixes.push({kind:'replace-range',line:p.line,col:p.col,endCol:p.col+name.length,
      text:suggestion,label:"Change to '"+suggestion+"'"});
    errs.push({line:p.line,col:p.col,endCol:p.col+name.length,
      severity:(isCall||isMember)?'error':'warning',
      message:"'"+name+"' is not defined",
      hint:suggestion?("Did you mean '"+suggestion+"'?")
        :("'"+name+"' is not declared in this file."),
      fix:fixes[0],fixes});
    if(errs.length>=10) break;
  }
  return errs;
}
const PHP_BUILTINS=new Set(('echo print printf sprintf fprintf count strlen substr strpos str_replace strtolower strtoupper trim ltrim rtrim explode implode in_array array_push array_pop array_merge array_keys array_values array_map array_filter sort rsort usort isset empty unset is_array is_string is_int is_numeric intval floatval strval json_encode json_decode date time mktime strtotime rand mt_rand min max abs round floor ceil sqrt pow number_format htmlspecialchars htmlentities strip_tags nl2br ucfirst lcfirst str_repeat strrev strcmp preg_match preg_replace preg_split file_get_contents file_put_contents file_exists is_dir mkdir rmdir unlink scandir fopen fclose fread fwrite fgets header session_start session_destroy setcookie defined define constant function_exists class_exists method_exists get_class gettype var_dump print_r die exit include require include_once require_once list array new clone instanceof global static fn match throw try catch finally switch case default break continue return function class interface trait extends implements public private protected abstract final const namespace use as if elseif else endif while endwhile for endfor foreach endforeach do echo').split(' '));
function checkPhpUndefined(code,path){
  const php=phpSegments(code);
  const {clean}=scanStrip(php,{lineComments:['//','#'],quotes:['"',"'",'`']});
  const definedFns=new Set(PHP_BUILTINS);
  const collectFns=src=>{ let mm; const re=/\bfunction\s+([A-Za-z_]\w*)\s*\(/g;
    while((mm=re.exec(src))) definedFns.add(mm[1].toLowerCase()); };
  collectFns(clean);
  try{ Object.keys(state.files).forEach(fp=>{
    if(fp!==path&&/\.php$/i.test(fp)) collectFns(phpSegments(state.files[fp])); }); }catch(e){}
  const errs=[]; const reported=new Set();
  let m; const reCall=/(?<![\w$>:\-])([A-Za-z_]\w*)\s*\(/g;
  while((m=reCall.exec(clean))){
    const name=m[1],low=name.toLowerCase();
    if(definedFns.has(low)||reported.has(low)) continue;
    const before=clean.slice(Math.max(0,m.index-12),m.index);
    if(/\b(?:function|new|class)\s+$/.test(before)) continue;
    reported.add(low);
    const p=diagLineCol(code,m.index);
    const suggestion=didYouMean(low,[...definedFns].filter(f=>f.length>2));
    const fixes=[];
    if(suggestion) fixes.push({kind:'replace-range',line:p.line,col:p.col,endCol:p.col+name.length,
      text:suggestion,label:"Change to '"+suggestion+"'"});
    errs.push({line:p.line,col:p.col,endCol:p.col+name.length,severity:'warning',
      message:"Function '"+name+"' is not defined",
      hint:suggestion?("Did you mean '"+suggestion+"'?")
        :("'"+name+"()' is not a PHP built-in and is not defined in this project."),
      fix:fixes[0],fixes});
    if(errs.length>=10) break;
  }
  /* undefined variables (basic, warning only) */
  if(!/\bextract\s*\(|\$\$/.test(clean)){
    const definedVars=new Set(['this','GLOBALS','_GET','_POST','_FILES','_COOKIE','_SESSION','_SERVER','_ENV','_REQUEST','argv','argc']);
    const addVar=n=>definedVars.add(n);
    let vm;
    const reAssign=/\$([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*(?:\.=|\+=|-=|\*=|\/=|%=|=(?![=>]))/g;
    while((vm=reAssign.exec(clean))) addVar(vm[1]);
    const reParams=/\bfunction\s*(?:[A-Za-z_]\w*)?\s*\(([^)]*)\)/g;
    while((vm=reParams.exec(clean))){ const pv=/\$([A-Za-z_]\w*)/g; let q;
      while((q=pv.exec(vm[1]))) addVar(q[1]); }
    const reForeach=/\bforeach\s*\([^)]*\bas\s+(?:\$([A-Za-z_]\w*)\s*=>\s*)?\$([A-Za-z_]\w*)/g;
    while((vm=reForeach.exec(clean))){ if(vm[1]) addVar(vm[1]); addVar(vm[2]); }
    const reMisc=/\b(?:global|static|catch\s*\([^)]*?)\s*\$([A-Za-z_]\w*)/g;
    while((vm=reMisc.exec(clean))) addVar(vm[1]);
    const reProp=/\b(?:public|private|protected|var)\s+(?:static\s+)?(?:\??[A-Za-z_][\w\\]*\s+)?\$([A-Za-z_]\w*)/g;
    while((vm=reProp.exec(clean))) addVar(vm[1]);
    const reUse=/\buse\s*\(([^)]*)\)/g;
    while((vm=reUse.exec(clean))){ const pv=/\$([A-Za-z_]\w*)/g; let q;
      while((q=pv.exec(vm[1]))) addVar(q[1]); }
    const reVar=/\$([A-Za-z_]\w*)/g; const seenVar=new Set();
    while((vm=reVar.exec(clean))){
      const name=vm[1];
      if(definedVars.has(name)||seenVar.has(name)) continue;
      const after=clean.slice(vm.index+name.length+1,vm.index+name.length+4);
      if(/^\s*(?:=(?![=>])|\.=|\+=|-=)/.test(after)) continue;
      seenVar.add(name);
      const p=diagLineCol(code,vm.index);
      errs.push({line:p.line,col:p.col,endCol:p.col+name.length+1,severity:'warning',
        message:"Variable $"+name+" may be undefined",
        hint:"$"+name+" is used before it is assigned in this file."});
      if(errs.length>=15) break;
    }
  }
  return errs;
}
function checkCodeSync(path,code){
  const ext=(path.split('.').pop()||'').toLowerCase();
  let errs=[];
  try{
    if(ext==='json') errs=checkJson(code);
    else if(ext==='html'||ext==='htm') errs=checkHtml(code);
    else if(ext==='css'||ext==='scss') errs=checkCss(code);
    else if(ext==='py'){ errs=checkPythonBasic(code); if(!errs.length) errs=checkPythonUndefined(code); }
    else if(ext==='php'||path.endsWith('.blade.php')){ errs=checkPhpBasic(code); if(!errs.length) errs=checkPhpUndefined(code,path); }
    else if(ext==='js'||ext==='mjs'){ errs=checkJsSync(code); if(!errs.length) errs=checkJsUndefined(code); }
    else if(ext==='ts') errs=checkGeneric(code,'typescript');
    else if(['c','cpp','cc','cxx','h','hpp','java','go','cs','rs','kt','kts','sql','lua','rb'].includes(ext))
      errs=checkGeneric(code,ext==='sql'?'sql':ext==='lua'?'lua':ext);
    else return [];
  }catch(e){ return []; }
  const seen=new Set();
  return errs.filter(e=>{
    const k=e.line+':'+e.col+':'+e.message;
    if(seen.has(k)) return false; seen.add(k); return true;
  }).slice(0,20).map(e=>({severity:'error',...e}));
}
/* Async precise checkers using bundled engines (compile/parse only). */
async function checkPythonPrecise(code){
  const py=await ensurePyodide();
  py.globals.set('__check_src',code);
  const out=await py.runPythonAsync([
    'import json, ast, builtins, difflib',
    '__res = []',
    'try:',
    '    __tree = ast.parse(__check_src)',
    'except SyntaxError as e:',
    '    __res = [{"line": e.lineno or 1, "col": e.offset or 1, "message": "SyntaxError: " + str(e.msg), "syntax": True}]',
    'else:',
    '    __defined = set(dir(builtins)) | {"__name__","__file__","__doc__","self","cls"}',
    '    __uncertain = False',
    '    for __n in ast.walk(__tree):',
    '        if isinstance(__n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):',
    '            __defined.add(__n.name)',
    '            if isinstance(__n, (ast.FunctionDef, ast.AsyncFunctionDef)):',
    '                for __a in list(__n.args.posonlyargs)+list(__n.args.args)+list(__n.args.kwonlyargs): __defined.add(__a.arg)',
    '                if __n.args.vararg: __defined.add(__n.args.vararg.arg)',
    '                if __n.args.kwarg: __defined.add(__n.args.kwarg.arg)',
    '        elif isinstance(__n, ast.arg): __defined.add(__n.arg)',
    '        elif isinstance(__n, ast.Name) and isinstance(__n.ctx, ast.Store): __defined.add(__n.id)',
    '        elif isinstance(__n, ast.Import):',
    '            for __al in __n.names: __defined.add(__al.asname or __al.name.split(".")[0])',
    '        elif isinstance(__n, ast.ImportFrom):',
    '            for __al in __n.names:',
    '                if __al.name == "*": __uncertain = True',
    '                else: __defined.add(__al.asname or __al.name)',
    '        elif isinstance(__n, ast.ExceptHandler) and __n.name: __defined.add(__n.name)',
    '        elif isinstance(__n, (ast.Global, ast.Nonlocal)): __defined.update(__n.names)',
    '        elif isinstance(__n, ast.Call) and isinstance(__n.func, ast.Name) and __n.func.id in ("exec","eval","globals","locals","vars"): __uncertain = True',
    '    __seen = set()',
    '    for __n in ast.walk(__tree):',
    '        if isinstance(__n, ast.Name) and isinstance(__n.ctx, ast.Load) and __n.id not in __defined and __n.id not in __seen:',
    '            __seen.add(__n.id)',
    '            __sug = difflib.get_close_matches(__n.id, sorted(__defined), n=1, cutoff=0.6)',
    '            __res.append({"line": __n.lineno, "col": __n.col_offset+1, "endCol": (__n.end_col_offset or __n.col_offset+len(__n.id))+1,',
    '                          "message": "Name \'" + __n.id + "\' is not defined", "name": __n.id,',
    '                          "suggestion": __sug[0] if __sug else None, "uncertain": __uncertain})',
    '__check_result = json.dumps(__res)',
    '__check_result'].join('\n'));
  return JSON.parse(out).map(e=>{
    if(e.syntax) return {severity:'error',hint:'Fix the syntax on this line.',...e};
    const fixes=[];
    if(e.suggestion) fixes.push({kind:'replace-range',line:e.line,col:e.col,endCol:e.endCol,
      text:e.suggestion,label:"Change to '"+e.suggestion+"'"});
    fixes.push({kind:'prepend-stub',name:e.name,label:"Define function '"+e.name+"'"});
    return {severity:e.uncertain?'warning':'error',line:e.line,col:e.col,endCol:e.endCol,
      message:e.message,
      hint:e.suggestion?("Did you mean '"+e.suggestion+"'? Python has no '"+e.name+"'.")
        :("'"+e.name+"' is not defined or imported in this file."),
      fix:fixes[0],fixes};
  });
}
async function checkPhpPrecise(code){
  await ensurePhp();
  if(phpHasRun) await phpRuntime.refresh();
  phpHasRun=true;
  phpRuntime._out=''; phpRuntime._err='';
  const b64=b64encodeUtf8(code);
  const lint='<?php\n'
    +'$src = base64_decode("'+b64+'");\n'
    +'try { token_get_all($src, TOKEN_PARSE); echo "[]"; }\n'
    +'catch (ParseError $e) { echo json_encode([["line"=>$e->getLine(),"message"=>"Parse error: ".$e->getMessage()]]); }';
  await phpRuntime.run(lint);
  const out=(phpRuntime._out||'').trim();
  const arr=JSON.parse(out.slice(out.indexOf('[')));
  return arr.map(e=>({severity:'error',line:e.line||1,col:1,message:e.message,
    hint:'Fix the PHP syntax on this line.'}));
}
async function checkTsWorker(path){
  if(!window.monaco||!monaco.languages.typescript) return null;
  const model=models[path]; if(!model) return null;
  const getWorker=path.endsWith('.ts')
    ?monaco.languages.typescript.getTypeScriptWorker
    :monaco.languages.typescript.getJavaScriptWorker;
  if(!getWorker) return null;
  const diags=await Promise.race([
    (async()=>{ const worker=await getWorker();
      const client=await worker(model.uri);
      return client.getSyntacticDiagnostics(model.uri.toString()); })(),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),3000))]);
  return (diags||[]).map(d=>{
    const pos=model.getPositionAt(d.start||0);
    const msg=typeof d.messageText==='string'?d.messageText
      :(d.messageText&&d.messageText.messageText)||'Syntax error';
    return {severity:'error',line:pos.lineNumber,col:pos.column,
      message:'SyntaxError: '+msg,hint:'Check this line.'};
  });
}
async function checkPath(path,opts){
  opts=opts||{};
  if(!path||path==='welcome'||state.files[path]===undefined) return [];
  const code=state.files[path];
  const ext=(path.split('.').pop()||'').toLowerCase();
  let errs=checkCodeSync(path,code);
  try{
    if(ext==='py'&&(opts.precise||pyodide)){
      const precise=await checkPythonPrecise(code);
      if(precise.some(e=>e.syntax)) errs=precise;
      else{
        const seen=new Set(precise.map(e=>e.line+':'+e.message));
        errs=precise.concat(errs.filter(e=>!seen.has(e.line+':'+e.message)
          &&!/expected ':'|unexpected indent|indented block/.test(e.message)));
      }
      /* keep quick-fix info from the basic checker when lines match */
      const basic=checkPythonBasic(code);
      errs=errs.map(e=>{ const b=basic.find(x=>x.line===e.line&&x.fix);
        return b?{...e,hint:b.hint,fix:b.fix}:e; });
    }else if(ext==='php'&&(opts.precise||phpRuntime)){
      const precise=await checkPhpPrecise(code);
      const basic=checkPhpBasic(code);
      if(precise.length){
        errs=precise.map(e=>{ const b=basic.find(x=>x.line===e.line&&x.fix);
          return b?{...e,hint:b.hint,fix:b.fix}:e; });
      }else{
        errs=errs.filter(e=>!/expected ';'/.test(e.message));
      }
    }else if((ext==='js'||ext==='mjs'||ext==='ts')&&opts.precise){
      const workerErrs=await checkTsWorker(path).catch(()=>null);
      if(workerErrs&&workerErrs.length) errs=workerErrs;
      else if(workerErrs&&!workerErrs.length&&ext==='ts') errs=[];
    }
  }catch(e){ /* precise checker unavailable: keep basic results */ }
  diagByPath.set(path,errs);
  applyMarkers(path);
  renderProblems();
  updateLightbulb();
  return errs;
}
function scheduleCheck(path){
  clearTimeout(diagTimers[path]);
  diagTimers[path]=setTimeout(()=>{ checkPath(path).catch(()=>{}); },600);
}
function applyMarkers(path){
  if(!window.monaco||!models[path]) return;
  const errs=diagByPath.get(path)||[];
  const model=models[path];
  monaco.editor.setModelMarkers(model,'migdad-checker',errs.map(e=>{
    const lineText=model.getLineContent(Math.min(e.line,model.getLineCount()))||'';
    const startCol=Math.max(1,Math.min(e.col||1,lineText.length+1));
    let endCol=e.endCol||Math.min(lineText.length+1,startCol+Math.max(1,(lineText.slice(startCol-1).match(/^[\w$]+/)||[''])[0].length||1));
    if(endCol<=startCol) endCol=startCol+1;
    return {severity:e.severity==='warning'?monaco.MarkerSeverity.Warning:monaco.MarkerSeverity.Error,
      message:e.message+(e.hint?'\n'+e.hint:''),
      startLineNumber:e.line,startColumn:startCol,
      endLineNumber:e.line,endColumn:endCol};
  }));
}
function allProblems(){
  const out=[];
  diagByPath.forEach((errs,path)=>errs.forEach(e=>out.push({path,...e})));
  return out.sort((a,b)=>a.path.localeCompare(b.path)||a.line-b.line);
}
function renderProblems(){
  const box=$('#problems'); if(!box) return;
  const probs=allProblems();
  const errCount=probs.filter(p=>p.severity!=='warning').length;
  const warnCount=probs.length-errCount;
  const sb=$('#sb-problems');
  if(sb) sb.textContent='ⓧ '+errCount+' ⚠ '+warnCount;
  const tab=document.querySelector('#panel-tabs button[data-panel="problems"]');
  if(tab) tab.textContent='PROBLEMS'+(probs.length?' ('+probs.length+')':'');
  if(!probs.length){
    box.innerHTML='<div class="problems-empty">No problems have been detected in the workspace.</div>';
    return;
  }
  box.innerHTML='';
  probs.forEach(p=>{
    const row=document.createElement('div');
    row.className='problem-row';
    const btn=document.createElement('button');
    btn.className='problem-item'+(p.severity==='warning'?' warn':'');
    btn.innerHTML='<span class="p-sev">'+(p.severity==='warning'?'⚠':'ⓧ')+'</span>'
      +'<span class="p-loc">'+esc(p.path)+' '+p.line+':'+(p.col||1)+'</span>'
      +'<span class="p-msg">'+esc(p.message)
      +(p.hint?'<span class="p-hint">'+esc(p.hint)+'</span>':'')+'</span>';
    btn.onclick=()=>jumpToProblem(p);
    row.appendChild(btn);
    const bulb=document.createElement('button');
    bulb.className='problem-bulb';
    bulb.title='Quick Fix';
    bulb.setAttribute('aria-label','Quick Fix for line '+p.line);
    bulb.innerHTML=BULB_SVG;
    bulb.onclick=()=>{
      jumpToProblem(p);
      setTimeout(()=>{ updateLightbulb(); toggleBulbMenu(true); },220);
    };
    row.appendChild(bulb);
    box.appendChild(row);
  });
}
function jumpToProblem(p){
  openFile(p.path);
  setTimeout(()=>{
    if(!editor) return;
    editor.revealLineInCenter(p.line);
    editor.setPosition({lineNumber:p.line,column:p.col||1});
    editor.focus();
    updateLightbulb();
  },60);
}
$('#sb-problems').onclick=()=>showPanel('problems');
/* Run pre-check: returns true to proceed */
async function checkBeforeRun(path){
  let errs=[];
  try{ errs=await checkPath(path,{precise:true}); }catch(e){ errs=diagByPath.get(path)||[]; }
  const errors=errs.filter(e=>e.severity!=='warning');
  if(!errors.length) return true;
  const first=errors[0];
  showPanel('problems');
  const choice=await showModal({
    title:'Code error found — line '+first.line,
    text:path.split('/').pop()+' line '+first.line+', col '+(first.col||1)+':\n'+first.message
      +(first.hint?'\n\n'+first.hint:'')
      +(errors.length>1?'\n\n('+(errors.length-1)+' more problem(s) in the Problems panel)':'')
      +'\n\nFix it first, or run anyway?',
    ok:'Run anyway',cancel:'Cancel',extra:'Fix with AI'});
  if(choice==='extra'){ fixWithAi(path,first); return false; }
  return choice===true;
}
function fixWithAi(path,problem){
  openView('ai');
  const text='Fix this error in '+path+' at line '+problem.line+': '+problem.message
    +'. Give me the corrected code in a code block.';
  if(window.__ai&&window.__ai.send) window.__ai.send(text);
  else toast('Open AI Chat and ask it to fix the error');
}
function explainWithAi(path,problem){
  openView('ai');
  const text='Explain this error simply: '+path+' line '+problem.line+': '+problem.message
    +'. Why does it happen and how do I fix it?';
  if(window.__ai&&window.__ai.send) window.__ai.send(text);
}
/* ---------- Lightbulb (Quick Fix), VS Code style ---------- */
const BULB_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>';
let bulbEl=null,bulbMenuEl=null,bulbProblem=null,bulbDecorations=[];
function ensureBulb(){
  if(bulbEl) return;
  bulbEl=document.createElement('button');
  bulbEl.id='quickfix-bulb';
  bulbEl.title='Quick Fix';
  bulbEl.setAttribute('aria-label','Quick Fix');
  bulbEl.innerHTML=BULB_SVG;
  bulbEl.classList.add('hidden');
  document.body.appendChild(bulbEl);
  bulbMenuEl=document.createElement('div');
  bulbMenuEl.id='quickfix-menu';
  bulbMenuEl.classList.add('hidden');
  document.body.appendChild(bulbMenuEl);
  bulbEl.addEventListener('click',e=>{ e.stopPropagation(); toggleBulbMenu(); });
  document.addEventListener('pointerdown',e=>{
    if(bulbMenuEl&&!bulbMenuEl.classList.contains('hidden')
       &&!bulbMenuEl.contains(e.target)&&e.target!==bulbEl&&!bulbEl.contains(e.target)){
      bulbMenuEl.classList.add('hidden');
    }
  });
}
function problemAtCursor(){
  if(!editor||!state.active||state.active==='welcome') return null;
  const errs=diagByPath.get(state.active)||[];
  if(!errs.length) return null;
  const pos=editor.getPosition(); if(!pos) return null;
  return errs.find(e=>e.line===pos.lineNumber)
      ||errs.find(e=>Math.abs(e.line-pos.lineNumber)<=1)
      ||null;
}
function updateLightbulb(){
  ensureBulb();
  const p=problemAtCursor();
  bulbProblem=p;
  if(!p||!editor){ bulbEl.classList.add('hidden'); bulbMenuEl.classList.add('hidden'); return; }
  const coords=editor.getScrolledVisiblePosition({lineNumber:p.line,column:1});
  const wrap=$('#monaco'); if(!coords||!wrap){ bulbEl.classList.add('hidden'); return; }
  const rect=wrap.getBoundingClientRect();
  if(coords.top<-10||coords.top>rect.height){ bulbEl.classList.add('hidden'); return; }
  bulbEl.style.left=(rect.left+2)+'px';
  bulbEl.style.top=(rect.top+coords.top-2)+'px';
  bulbEl.classList.remove('hidden');
}
function toggleBulbMenu(forceOpen){
  if(!bulbProblem) return;
  if(!forceOpen&&!bulbMenuEl.classList.contains('hidden')){ bulbMenuEl.classList.add('hidden'); return; }
  const p=bulbProblem,path=state.active;
  bulbMenuEl.innerHTML='';
  const head=document.createElement('div');
  head.className='qf-head';
  head.textContent='Line '+p.line+': '+p.message;
  bulbMenuEl.appendChild(head);
  const addItem=(label,fn,cls)=>{
    const b=document.createElement('button');
    b.className='qf-item '+(cls||'');
    b.textContent=label;
    b.onclick=()=>{ bulbMenuEl.classList.add('hidden'); fn(); };
    bulbMenuEl.appendChild(b);
  };
  const fixList=p.fixes&&p.fixes.length?p.fixes:(p.fix?[p.fix]:[]);
  fixList.forEach(fx=>addItem('Quick Fix: '+fx.label,()=>applyQuickFix(path,{...p,fix:fx}),'qf-fix'));
  addItem('Fix with AI',()=>fixWithAi(path,p));
  addItem('Explain error',()=>explainWithAi(path,p));
  addItem('Ignore',()=>{});
  const rect=bulbEl.getBoundingClientRect();
  bulbMenuEl.style.left=Math.min(rect.left+34,window.innerWidth-250)+'px';
  bulbMenuEl.style.top=Math.min(rect.bottom+6,window.innerHeight-240)+'px';
  bulbMenuEl.classList.remove('hidden');
}
function applyQuickFix(path,p){
  if(!p.fix||state.files[path]===undefined) return;
  const model=models[path];
  const fix=p.fix;
  const edit=(range,text)=>{
    if(model&&window.monaco){
      model.pushEditOperations([], [{range,text}], ()=>null);
      state.files[path]=model.getValue();
    }else{
      state.files[path]=text(state.files[path]);
    }
  };
  if(fix.kind==='append-line'){
    const lineText=model?model.getLineContent(fix.line):state.files[path].split('\n')[fix.line-1]||'';
    edit(new monaco.Range(fix.line,lineText.length+1,fix.line,lineText.length+1),fix.text);
  }else if(fix.kind==='append-eof'){
    const lines=state.files[path].split('\n');
    edit(new monaco.Range(lines.length,(lines[lines.length-1]||'').length+1,
      lines.length,(lines[lines.length-1]||'').length+1),fix.text);
  }else if(fix.kind==='insert-before-line'){
    edit(new monaco.Range(fix.line,1,fix.line,1),fix.text);
  }else if(fix.kind==='indent-line'){
    edit(new monaco.Range(fix.line,1,fix.line,1),'    ');
  }else if(fix.kind==='dedent-line'){
    const lineText=model?model.getLineContent(fix.line):'';
    const remove=Math.min(4,(lineText.match(/^ */)||[''])[0].length);
    if(remove) edit(new monaco.Range(fix.line,1,fix.line,remove+1),'');
  }else if(fix.kind==='replace-range'){
    edit(new monaco.Range(fix.line,fix.col,fix.line,fix.endCol),fix.text);
  }else if(fix.kind==='prepend-stub'){
    const ext=(path.split('.').pop()||'').toLowerCase();
    const stub=ext==='py'?('def '+fix.name+'(*args, **kwargs):\n    pass\n\n\n')
      :('function '+fix.name+'() {}\n\n');
    edit(new monaco.Range(1,1,1,1),stub);
  }else if(fix.kind==='css-colon'){
    const lineText=model?model.getLineContent(fix.line):'';
    const m=lineText.match(/^(\s*[a-zA-Z-]+)(\s+)/);
    if(m) edit(new monaco.Range(fix.line,m[1].length+1,fix.line,m[1].length+1+m[2].length),': ');
  }
  save(); renderTabs();
  toast('Quick fix applied');
  setTimeout(()=>{ checkPath(path).then(()=>updateLightbulb()); },80);
  if(editor) editor.focus();
}
(function initLightbulb(){
  ensureBulb();
  const hook=()=>{
    if(!editor){ setTimeout(hook,400); return; }
    editor.onDidChangeCursorPosition(()=>updateLightbulb());
    editor.onDidScrollChange(()=>updateLightbulb());
    editor.onDidChangeModel(()=>setTimeout(updateLightbulb,80));
    /* check the starting file once the editor is ready */
    if(state.active&&state.active!=='welcome') scheduleCheck(state.active);
    updateLightbulb();
  };
  hook();
  window.addEventListener('resize',()=>updateLightbulb());
})();
window.__diag={checkCodeSync,checkPath,getProblems:allProblems,
  getFor:path=>diagByPath.get(path)||[],applyQuickFix,updateLightbulb,
  bulbVisible:()=>!!(bulbEl&&!bulbEl.classList.contains('hidden'))};

/* ============================================================
   v2.0 — Workspace Terminal
   Type commands that operate on the project files in the app:
   help ls cd pwd mkdir touch cat echo cp mv rm tree open run
   python php node sql …  History (↑/↓ + buttons), Tab completion,
   Ctrl+C. This is a workspace terminal, NOT the Android OS shell;
   the SSH terminal (xterm) stays separate and unchanged.
   ============================================================ */
let termMode='workspace';        /* 'workspace' | 'ssh' */
let wsCwd='';                    /* '' = project root */
let wsHistory=[];
try{ wsHistory=JSON.parse(localStorage.getItem('vscode-term-history')||'[]'); }catch(e){ wsHistory=[]; }
let wsHistIdx=-1, wsRunning=false, wsCancelled=false, wsSqlMode=false, wsInitDone=false;
const WS_COMMANDS=['help','ls','cd','pwd','mkdir','touch','cat','echo','cp','mv','rm','tree',
  'clear','open','run','python','python3','php','node','js','sql','history','date','whoami','version','exit'];

function wsPromptText(){
  return '~/project'+(wsCwd?'/'+wsCwd:'')+(wsSqlMode?' sql>':' $');
}
function wsPrint(text,cls){
  const o=$('#ws-term-output'); if(!o) return;
  const span=document.createElement('span');
  if(cls) span.className=cls;
  span.textContent=text;
  o.appendChild(span);
  o.scrollTop=o.scrollHeight;
}
function wsPrintln(text,cls){ wsPrint((text??'')+'\n',cls); }
function setTermMode(mode){
  termMode=mode;
  $('#term-mode-workspace').classList.toggle('active',mode==='workspace');
  $('#term-mode-ssh').classList.toggle('active',mode==='ssh');
  $('#ws-terminal').classList.toggle('hidden',mode!=='workspace');
  $('#terminal').classList.toggle('hidden',mode!=='ssh');
  $('#extra-keys').classList.toggle('hidden',mode!=='ssh');
  $('#term-mode-note').textContent=mode==='workspace'
    ?'Project files only — not the Android OS shell'
    :'Real shell on your laptop/server via SSH';
  if(mode==='ssh'){ ensureTerminal(); setTimeout(()=>{ fitTerminal(); if(term) term.focus(); },80); }
  else{ initWorkspaceTerminal(); }
  if(editor) setTimeout(()=>editor.layout(),30);
}
function initWorkspaceTerminal(){
  const prompt=$('#ws-term-prompt');
  if(prompt) prompt.textContent=wsPromptText();
  if(wsInitDone) return;
  wsInitDone=true;
  wsPrintln('VS Code Editor — Workspace Terminal','sys');
  wsPrintln('Commands work on your project files in this app (not the Android OS). Type "help".','sys');
  wsPrintln('For a real shell on your laptop/server, use the SSH Terminal tab.','sys');
}
$('#term-mode-workspace').onclick=()=>setTermMode('workspace');
$('#term-mode-ssh').onclick=()=>setTermMode('ssh');

/* ----- path helpers over state.files / state.folders ----- */
function wsDirs(){
  const dirs=new Set(state.folders||[]);
  Object.keys(state.files).forEach(p=>{
    const parts=p.split('/');
    for(let i=1;i<parts.length;i++) dirs.add(parts.slice(0,i).join('/'));
  });
  return dirs;
}
function wsResolve(p){
  if(!p||p==='~'||p==='~/project') return '';
  if(p.startsWith('~/project/')) p=p.slice('~/project/'.length);
  else if(p.startsWith('~/')) p=p.slice(2);
  else if(p.startsWith('/')) p=p.replace(/^\/+/,'');
  else p=wsCwd?wsCwd+'/'+p:p;
  const out=[];
  p.split('/').forEach(part=>{
    if(!part||part==='.') return;
    if(part==='..') out.pop();
    else out.push(part);
  });
  return out.join('/');
}
function wsIsDir(p){ return p===''||wsDirs().has(p); }
function wsIsFile(p){ return state.files[p]!==undefined; }
function wsList(dir){
  const dirs=new Set(),files=[];
  const prefix=dir?dir+'/':'';
  wsDirs().forEach(d=>{
    if(dir===''&&!d.includes('/')) dirs.add(d);
    else if(dir&&d.startsWith(prefix)&&!d.slice(prefix.length).includes('/')) dirs.add(d.slice(prefix.length));
  });
  Object.keys(state.files).forEach(p=>{
    if(dir===''&&!p.includes('/')) files.push(p);
    else if(dir&&p.startsWith(prefix)&&!p.slice(prefix.length).includes('/')) files.push(p.slice(prefix.length));
  });
  return {dirs:[...dirs].sort(),files:files.sort()};
}
function wsSyncModel(path){
  if(models[path]&&models[path].getValue()!==state.files[path]){
    models[path].setValue(state.files[path]);
  }
  if(typeof scheduleCheck==='function') scheduleCheck(path);
}
function wsAfterFsChange(){
  save(); renderTree(); renderTabs();
}
/* ----- argument parsing (quotes respected) ----- */
function wsParse(line){
  const args=[]; let cur='',quote=null,started=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(quote){
      if(ch===quote) quote=null;
      else if(ch==='\\'&&quote==='"'&&i+1<line.length) cur+=line[++i];
      else cur+=ch;
    }else if(ch==='"'||ch==="'"){ quote=ch; started=true; }
    else if(/\s/.test(ch)){ if(started||cur){ args.push(cur); cur=''; started=false; } }
    else{ cur+=ch; started=true; }
  }
  if(started||cur) args.push(cur);
  return args;
}
/* Run a runner with Output captured into the workspace terminal. */
async function wsCapture(fn){
  const origOut=out,origOutLine=outLine,origShowPanel=showPanel,origSetStatus=setRunStatus;
  out=(text,cls)=>wsPrint(text,cls==='err'?'err':undefined);
  outLine=(text,cls)=>wsPrintln(text,cls==='err'?'err':undefined);
  showPanel=which=>{ if(which==='terminal') origShowPanel('terminal'); };
  setRunStatus=text=>{ if(text) wsPrintln(text,'sys'); };
  try{ await fn(); }
  finally{ out=origOut; outLine=origOutLine; showPanel=origShowPanel; setRunStatus=origSetStatus; }
}
async function wsRunFile(path,force){
  if(!wsIsFile(path)){ wsPrintln('run: no such file: '+path,'err'); return; }
  if(!force&&typeof checkPath==='function'){
    const errs=(await checkPath(path,{precise:true}).catch(()=>[]))
      .filter(e=>e.severity!=='warning');
    if(errs.length){
      wsPrintln(path+':'+errs[0].line+': '+(errs[0].message),'err');
      wsPrintln('Not run — fix the error (see Problems / lightbulb), or use: run --force '+path.split('/').pop(),'sys');
      return;
    }
  }
  await wsCapture(()=>runFile(path,{terminal:true}));
}
const WS_HELP=[
  'Workspace Terminal — commands for your project files:',
  '  help                 this list',
  '  ls [folder]          list files        cd <folder>   change folder (cd .. / cd ~)',
  '  pwd                  current folder    tree          project tree',
  '  mkdir <folder>       new folder        touch <file>  new empty file',
  '  cat <file>           show file         echo text > <file>   write file (>> appends)',
  '  cp <from> <to>       copy              mv <from> <to>      move/rename',
  '  rm <file>            delete file       rm -r <folder>      delete folder',
  '  open <file>          open in editor    clear         clear terminal',
  '  run <file>           run file (run --force <file> skips the error check)',
  '  python <file.py>     run Python        python -c "print(1)"',
  '  php <file.php>       run PHP           php -r "echo 1;"',
  '  php artisan route:list | serve | migrate',
  '  node <file.js>       run JavaScript    sql <file.sql> | sql  (SQL mode, exit to leave)',
  '  history              past commands     ↑ / ↓ recall, Tab completes names',
  'This terminal works on project files inside the app — it is not the Android OS shell.',
  'For a real shell, use the SSH Terminal tab (Remote - SSH).'
].join('\n');

async function wsExec(rawLine){
  const line=(rawLine||'').trim();
  wsPrintln(wsPromptText()+' '+rawLine,'cmd');
  if(!line) return;
  if(wsHistory[wsHistory.length-1]!==line){
    wsHistory.push(line); wsHistory=wsHistory.slice(-100);
    try{ localStorage.setItem('vscode-term-history',JSON.stringify(wsHistory)); }catch(e){}
  }
  wsHistIdx=-1;
  if(wsSqlMode&&line.toLowerCase()!=='exit'){
    wsRunning=true;
    try{ await wsCapture(()=>runSql(line,'query.sql')); }
    finally{ wsRunning=false; }
    return;
  }
  /* redirection: echo/cat ... > file  or  >> file */
  let redirect=null,append=false,cmdLine=line;
  const redir=line.match(/^(.*?)\s*(>>|>)\s*("[^"]+"|'[^']+'|\S+)\s*$/);
  if(redir&&/^(echo|cat)\b/.test(line)){
    cmdLine=redir[1]; append=redir[2]==='>>';
    redirect=wsResolve(redir[3].replace(/^["']|["']$/g,''));
  }
  const args=wsParse(cmdLine);
  const cmd=(args[0]||'').toLowerCase();
  const rest=args.slice(1);
  wsRunning=true; wsCancelled=false;
  try{
    switch(cmd){
      case 'help': wsPrintln(WS_HELP); break;
      case 'clear': $('#ws-term-output').innerHTML=''; break;
      case 'pwd': wsPrintln('/project'+(wsCwd?'/'+wsCwd:'')); break;
      case 'whoami': wsPrintln('migdad'); break;
      case 'date': wsPrintln(new Date().toString()); break;
      case 'version': wsPrintln('VS Code by Migdad Abbas 2.1 — Workspace Terminal'); break;
      case 'history': wsHistory.forEach((h,i)=>wsPrintln(String(i+1).padStart(4)+'  '+h)); break;
      case 'ls':{
        const target=wsResolve(rest[0]||'.');
        if(wsIsFile(target)){ wsPrintln(target.split('/').pop()); break; }
        if(!wsIsDir(target)){ wsPrintln('ls: no such folder: '+(rest[0]||target),'err'); break; }
        const {dirs,files}=wsList(target);
        const names=dirs.map(d=>d+'/').concat(files);
        wsPrintln(names.length?names.join('  '):'(empty)');
        break;
      }
      case 'cd':{
        const target=wsResolve(rest[0]||'~');
        if(!wsIsDir(target)){ wsPrintln('cd: no such folder: '+(rest[0]||''),'err'); break; }
        wsCwd=target;
        break;
      }
      case 'tree':{
        const walk=(dir,indent)=>{
          const {dirs,files}=wsList(dir);
          dirs.forEach(d=>{ wsPrintln(indent+d+'/'); walk(dir?dir+'/'+d:d,indent+'  '); });
          files.forEach(f=>wsPrintln(indent+f));
        };
        wsPrintln('.'); walk(wsCwd,'  ');
        break;
      }
      case 'mkdir':{
        if(!rest[0]){ wsPrintln('mkdir: missing folder name','err'); break; }
        const target=wsResolve(rest[0]);
        if(wsIsDir(target)||wsIsFile(target)){ wsPrintln('mkdir: already exists: '+rest[0],'err'); break; }
        state.folders=state.folders||[]; state.folders.push(target);
        wsAfterFsChange();
        break;
      }
      case 'touch':{
        if(!rest[0]){ wsPrintln('touch: missing file name','err'); break; }
        const target=wsResolve(rest[0]);
        if(!wsIsFile(target)){ state.files[target]=''; wsAfterFsChange(); wsSyncModel(target); }
        break;
      }
      case 'cat':{
        if(!rest[0]){ wsPrintln('cat: missing file name','err'); break; }
        const target=wsResolve(rest[0]);
        if(!wsIsFile(target)){ wsPrintln('cat: no such file: '+rest[0],'err'); break; }
        if(redirect!==null){
          state.files[redirect]=(append?(state.files[redirect]||''):'')+state.files[target];
          wsAfterFsChange(); wsSyncModel(redirect);
        }else wsPrint(state.files[target].endsWith('\n')||!state.files[target]
          ?state.files[target]:state.files[target]+'\n');
        break;
      }
      case 'echo':{
        const text=rest.join(' ');
        if(redirect!==null){
          state.files[redirect]=(append?(state.files[redirect]||''):'')+text+'\n';
          wsAfterFsChange(); wsSyncModel(redirect);
        }else wsPrintln(text);
        break;
      }
      case 'cp': case 'mv':{
        if(rest.length<2){ wsPrintln(cmd+': usage: '+cmd+' <from> <to>','err'); break; }
        const from=wsResolve(rest[0]); let to=wsResolve(rest[1]);
        if(wsIsDir(to)) to=to+'/'+from.split('/').pop();
        if(wsIsFile(from)){
          state.files[to]=state.files[from];
          if(cmd==='mv'&&to!==from){
            delete state.files[from];
            if(state.open.includes(from)) state.open[state.open.indexOf(from)]=to;
            if(state.active===from) state.active=to;
            if(models[from]){ models[to]=models[from]; delete models[from]; }
          }
          wsAfterFsChange(); wsSyncModel(to);
          if(state.active===to) activate(to);
        }else if(wsIsDir(from)&&from){
          const prefix=from+'/';
          Object.keys(state.files).filter(p=>p.startsWith(prefix)).forEach(p=>{
            state.files[to+'/'+p.slice(prefix.length)]=state.files[p];
            if(cmd==='mv') delete state.files[p];
          });
          state.folders=(state.folders||[]).filter(f=>f!==from&&!f.startsWith(prefix));
          if(cmd==='cp') state.folders.push(to);
          else{ state.folders.push(to); if(wsCwd===from) wsCwd=to; }
          wsAfterFsChange();
        }else wsPrintln(cmd+': no such file or folder: '+rest[0],'err');
        break;
      }
      case 'rm':{
        const recursive=rest.includes('-r')||rest.includes('-rf')||rest.includes('-fr');
        const name=rest.find(a=>!a.startsWith('-'));
        if(!name){ wsPrintln('rm: missing name','err'); break; }
        const target=wsResolve(name);
        if(wsIsFile(target)){
          delete state.files[target];
          if(models[target]){ models[target].dispose(); delete models[target]; }
          diagByPath.delete(target);
          if(state.open.includes(target)) closeTab(target);
          wsAfterFsChange(); renderProblems();
        }else if(wsIsDir(target)&&target){
          if(!recursive){ wsPrintln('rm: '+name+' is a folder — use rm -r '+name,'err'); break; }
          const prefix=target+'/';
          Object.keys(state.files).filter(p=>p.startsWith(prefix)).forEach(p=>{
            delete state.files[p];
            if(models[p]){ models[p].dispose(); delete models[p]; }
            diagByPath.delete(p);
          });
          state.folders=(state.folders||[]).filter(f=>f!==target&&!f.startsWith(prefix));
          state.open=state.open.filter(p=>p==='welcome'||state.files[p]!==undefined);
          if(!state.open.length) state.open=['welcome'];
          if(state.active.startsWith(prefix)) state.active=state.open[state.open.length-1];
          if(wsCwd===target||wsCwd.startsWith(prefix)) wsCwd='';
          wsAfterFsChange(); activate(state.active); renderProblems();
        }else wsPrintln('rm: no such file or folder: '+name,'err');
        break;
      }
      case 'open': case 'code':{
        if(!rest[0]){ wsPrintln('open: missing file name','err'); break; }
        const target=wsResolve(rest[0]);
        if(!wsIsFile(target)){ wsPrintln('open: no such file: '+rest[0],'err'); break; }
        openFile(target);
        break;
      }
      case 'run':{
        const force=rest.includes('--force');
        const name=rest.find(a=>!a.startsWith('-'));
        if(!name){ wsPrintln('run: usage: run <file>','err'); break; }
        await wsRunFile(wsResolve(name),force);
        break;
      }
      case 'python': case 'python3':{
        if(rest[0]==='-c'){
          const code=rest.slice(1).join(' ');
          await wsCapture(()=>runPython(code,'<terminal>'));
        }else if(rest[0]) await wsRunFile(wsResolve(rest[0]),rest.includes('--force'));
        else wsPrintln('python: usage: python <file.py>  or  python -c "print(1)"','err');
        break;
      }
      case 'php':{
        if(rest[0]==='-r'){
          let code=rest.slice(1).join(' ');
          if(!code.trim().startsWith('<?php')) code='<?php '+code;
          await wsCapture(()=>runPhp(code,'terminal.php',{terminal:true}));
        }else if(rest[0]==='artisan'){
          const sub=rest[1]||'';
          if(sub==='route:list'){
            const routes=Object.keys(state.files).filter(p=>p.endsWith('routes/web.php'));
            if(!routes.length){ wsPrintln('No Laravel routes file (routes/web.php) in this project.','err'); break; }
            wsPrintln('Method   URI');
            routes.forEach(rp=>{
              const src=state.files[rp];
              const re=/Route::(get|post|put|patch|delete|resource)\s*\(\s*['"]([^'"]+)['"]/g; let m;
              while((m=re.exec(src))) wsPrintln(m[1].toUpperCase().padEnd(9)+'/'+m[2].replace(/^\//,''));
            });
          }else if(sub==='serve'){
            const index=Object.keys(state.files).find(p=>p.endsWith('index.php')&&!isLaravelPhp(state.files[p],p));
            wsPrintln('Laravel framework does not run inside the app. Serving plain PHP preview instead:','sys');
            if(index) await wsRunFile(index,true);
            else wsPrintln('No plain index.php found to preview.','err');
          }else if(sub==='migrate'){
            wsPrintln('migrate needs a real Laravel + database server — export the project to a host for that.','err');
          }else wsPrintln('php artisan: supported here: route:list, serve, migrate','err');
        }else if(rest[0]) await wsRunFile(wsResolve(rest[0]),rest.includes('--force'));
        else wsPrintln('php: usage: php <file.php>  or  php -r "echo 1;"','err');
        break;
      }
      case 'node': case 'js':{
        if(rest[0]==='-e'){
          await wsCapture(async()=>runJs(rest.slice(1).join(' '),'<terminal>'));
        }else if(rest[0]) await wsRunFile(wsResolve(rest[0]),rest.includes('--force'));
        else wsPrintln('node: usage: node <file.js>','err');
        break;
      }
      case 'sql':{
        if(rest[0]){
          const target=wsResolve(rest[0]);
          if(wsIsFile(target)) await wsCapture(()=>runSql(state.files[target],target));
          else await wsCapture(()=>runSql(rest.join(' '),'query.sql'));
        }else{
          wsSqlMode=true;
          wsPrintln('SQL mode (SQLite pack). Type SQL statements, "exit" to leave.','sys');
        }
        break;
      }
      case 'exit':{
        if(wsSqlMode){ wsSqlMode=false; wsPrintln('Left SQL mode.','sys'); }
        else wsPrintln('Workspace terminal stays open — close the panel with ✕.','sys');
        break;
      }
      default:
        wsPrintln(cmd+': command not found in workspace terminal. Type "help".','err');
        wsPrintln('(For system commands like apt/nmap, connect via SSH Terminal.)','sys');
    }
  }catch(e){
    wsPrintln('Error: '+String(e.message||e),'err');
  }finally{
    wsRunning=false;
    const prompt=$('#ws-term-prompt');
    if(prompt) prompt.textContent=wsPromptText();
    const o=$('#ws-term-output'); if(o) o.scrollTop=o.scrollHeight;
  }
}
function wsComplete(input){
  const value=input.value;
  const parts=value.split(/\s+/);
  const last=parts[parts.length-1]||'';
  let candidates=[];
  if(parts.length<=1) candidates=WS_COMMANDS.filter(c=>c.startsWith(last));
  else{
    const slash=last.lastIndexOf('/');
    const dirPart=slash>=0?last.slice(0,slash+1):'';
    const base=slash>=0?last.slice(slash+1):last;
    const dir=wsResolve(dirPart||'.');
    if(wsIsDir(dir)){
      const {dirs,files}=wsList(dir);
      candidates=dirs.map(d=>dirPart+d+'/').concat(files.map(f=>dirPart+f))
        .filter(c=>c.startsWith(last));
    }
  }
  if(candidates.length===1){
    parts[parts.length-1]=candidates[0];
    input.value=parts.join(' ')+(candidates[0].endsWith('/')?'':' ');
  }else if(candidates.length>1){
    wsPrintln(wsPromptText()+' '+value,'cmd');
    wsPrintln(candidates.join('  '));
  }
}
function wsRecall(dir){
  const input=$('#ws-term-input'); if(!input||!wsHistory.length) return;
  if(wsHistIdx<0) wsHistIdx=wsHistory.length;
  wsHistIdx=Math.max(0,Math.min(wsHistory.length,wsHistIdx+dir));
  input.value=wsHistIdx>=wsHistory.length?'':wsHistory[wsHistIdx];
  input.focus();
}
(function initWsTerminalUi(){
  const input=$('#ws-term-input');
  if(!input) return;
  input.addEventListener('keydown',async e=>{
    if(e.key==='Enter'){
      const v=input.value; input.value='';
      await wsExec(v);
      input.focus();
    }else if(e.key==='ArrowUp'){ e.preventDefault(); wsRecall(-1); }
    else if(e.key==='ArrowDown'){ e.preventDefault(); wsRecall(1); }
    else if(e.key==='Tab'){ e.preventDefault(); wsComplete(input); }
    else if(e.key==='c'&&e.ctrlKey){ e.preventDefault(); wsInterrupt(); }
    else if(e.key==='l'&&e.ctrlKey){ e.preventDefault(); $('#ws-term-output').innerHTML=''; }
  });
  $('#ws-term-history').onclick=()=>wsRecall(-1);
  $('#ws-term-history-down').onclick=()=>wsRecall(1);
  $('#ws-term-tab').onclick=()=>{ wsComplete(input); input.focus(); };
  $('#ws-term-ctrlc').onclick=()=>wsInterrupt();
  $('#ws-term-output').addEventListener('click',()=>input.focus());
})();
function wsInterrupt(){
  if(wsRunning){
    wsCancelled=true;
    wsPrintln('^C','err');
    wsPrintln('(Interrupt sent. A long Python/PHP run may finish its current step first.)','sys');
  }else{
    const input=$('#ws-term-input');
    if(input&&input.value){ wsPrintln(wsPromptText()+' '+input.value+'^C','cmd'); input.value=''; }
  }
}
/* SSH extra keys also drive the workspace terminal when it is showing */
document.querySelectorAll('#extra-keys button').forEach(b=>{
  b.addEventListener('click',()=>{
    if(termMode!=='workspace') return;
    const k=b.dataset.key;
    if(k==='up') wsRecall(-1);
    else if(k==='down') wsRecall(1);
    else if(k==='tab'){ const i=$('#ws-term-input'); wsComplete(i); i.focus(); }
  });
});
window.__term={exec:wsExec,getCwd:()=>wsCwd,setMode:setTermMode,
  history:()=>wsHistory.slice(),
  output:()=>($('#ws-term-output')||{}).textContent||''};
