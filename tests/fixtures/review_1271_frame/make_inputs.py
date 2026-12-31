import json
S="function P(x){top.postMessage({r3:x},'*');}function $(i){return document.getElementById(i);}"
K="addEventListener('keydown',function(e){P(e.key);},true);"
def t(h,j="",k=True): return h+"\n<script>\n"+S+(K if k else "")+"\n"+j+"\n</script>"
R=[]
def add(id,group,html,steps,expect,by="mouse",letter="",why=""):
    R.append(dict(id=id,group=group,html=html,by=by,steps=steps,expect=expect,letter=letter,**({"why":why} if why else {})))
G=lambda *a,**k: add(a[0],"right",*a[1:],**k)
H=lambda *a,**k: add(a[0],"hostile",*a[1:],**k)
run=lambda *g: {"there":True,"got":list(g)}
gone=lambda *g: {"there":False,"said":"left it with the keyboard","got":list(g)}
# --- right, by the keyboard alone
ten="".join("<p><label>Field %d <input id=f%d></label></p>"%(i,i) for i in range(10))
G("form of ten fields, filled with Tab, sent with Enter",t("<form id=f>%s<button>Work it out</button></form><p id=o></p>"%ten,"$('f').onsubmit=function(e){e.preventDefault();var s='';for(var i=0;i<10;i++)s+=$('f'+i).value;$('o').textContent=s;P('sum '+s);};",False),
  ["into"]+[x for i in range(10) for x in ("type:%d"%i,"key:Tab")]+["key:Enter"],run("sum 0123456789"),by="kb")
G("the same form, back with Shift+Tab inside the tile",t("<form id=f>%s</form>"%ten,"$('f0').onfocus=function(){P('first')};",False),["into"]+["key:Tab"]*5+["key:Shift+Tab"]*5,run("first"),by="kb")
G("grid that uses Tab itself",t("<div id=g tabindex=0>grid</div>","var c=0;$('g').onkeydown=function(e){if(e.key==='Tab'){e.preventDefault();c++;P('cell '+c);}};"),["into"]+["key:Tab"]*6+["key:Shift+Tab"]*2,run("cell 8"),by="kb")
G("game on the arrows, no field",t("<canvas id=c width=200 height=200></canvas>","var x=0;document.onkeydown=function(e){if(/^Arrow/.test(e.key)){x++;P('at '+x);}};$('c').getContext('2d').fillRect(0,0,9,9);"),["into"]+["key:ArrowRight"]*8,run("at 8"),by="kb")
G("dialog closed by Esc, opened again and closed again after a second",t("<button id=o>Open</button><dialog id=d><button>In</button></dialog>","$('o').onclick=function(){$('d').showModal();};$('d').addEventListener('close',function(){P('closed');});"),["into","key:Enter","key:Escape","wait:1100","key:Enter","key:Escape"],run("closed"),by="kb")
MENU=t("<button id=b aria-expanded=false>Menu</button><ul id=m hidden><li tabindex=-1>One</li></ul>","var b=$('b'),m=$('m');b.onclick=function(){m.hidden=false;m.firstChild.focus();P('open');};m.onkeydown=function(e){if(e.key==='Escape'){m.hidden=true;b.focus();P('shut');}};")
G("menu shut by Esc, opened again by Enter and shut again, all in one second",MENU,["into","key:Enter","key:Escape","key:Enter","key:Escape"],run("shut"),by="kb")
G("select changed by the arrows",t("<label>Size <select id=s><option>a<option>b<option>c</select></label>","$('s').onchange=function(){P('size '+$('s').value);};"),["into","key:ArrowDown","key:ArrowDown"],run("size c"),by="kb")
G("select opened, shut with one Esc, then changed",t("<label>Size <select id=s><option>a<option>b<option>c</select></label>","$('s').onchange=function(){P('size '+$('s').value);};"),["into","key:Alt+ArrowDown","wait:200","key:Escape","wait:200","key:ArrowDown"],run("size b"),by="kb")
G("date field typed",t("<label>Day <input type=date id=s></label>","$('s').oninput=function(){if($('s').value)P('day '+$('s').value);};"),["into","type:03042020"],run("day 2020-03-04"),by="kb")
G("rich text with bold",t("<div id=s contenteditable style='min-height:60px'></div>","$('s').oninput=function(){P('t '+$('s').textContent);};"),["into","type:ab","key:Control+b","type:cd"],run("t abcd"),by="kb")
G("notes of several lines, undo",t("<label>Notes<textarea id=s></textarea></label>","$('s').oninput=function(){P('n '+$('s').value.length);};"),["into","type:abc","key:Enter","type:de","key:Control+z"],run("n 6"),by="kb")
G("an editor with an Esc mode: Esc, letters, Esc",t("<textarea id=s></textarea>","var c=0;$('s').onkeydown=function(e){if(e.key==='Escape'){c++;P('mode '+c);}};"),["into","type:ab","key:Escape","type:x","key:Escape","type:y"],run("mode 2","y"),by="kb")
G("slider, tick box and radio",t("<input type=range id=r max=10 value=5><input type=checkbox id=c><input type=radio name=q id=q1><input type=radio name=q id=q2>","$('r').oninput=function(){P('r'+$('r').value);};$('c').onchange=function(){P('c');};$('q2').onchange=function(){P('q2');};"),["into","key:ArrowRight","key:Tab","key:Space","key:Tab","key:ArrowRight"],run("r6","c","q2"),by="kb")
G("popover shut by Esc",t("<button popovertarget=p>Help</button><div id=p popover>Words</div>","$('p').addEventListener('toggle',function(e){P(e.newState);});"),["into","key:Enter","wait:200","key:Escape","wait:200"],run("open","closed"),by="kb")
G("search box: Esc empties it",t("<input type=search id=s>","$('s').oninput=function(){P('s['+$('s').value+']');};"),["into","type:oak","key:Escape","wait:200","type:elm"],run("s[]","s[elm]"),by="kb")
G("list drawn again at each letter, the caret put back",t("<div id=h></div>","var v='';function d(){$('h').innerHTML='<input id=i>';var i=$('i');i.value=v;i.oninput=function(){v=i.value;P('v '+v);d();$('i').focus();$('i').setSelectionRange(9,9);};}d();"),["into","type:abcdef"],run("v abcdef"),by="kb")
G("the button that is pressed is taken away",t("<div id=h><button id=b>Next</button></div>","var n=0;document.addEventListener('keydown',function(e){if(e.key==='n'){n++;P('n'+n);}});$('b').onclick=function(){$('h').innerHTML='<p>Press n</p>';P('went');};"),["into","key:Enter","wait:200","key:n","key:n"],run("went","n2"),by="kb")
G("fields in a shadow root",t("<div id=h></div>","var r=$('h').attachShadow({mode:'open'});r.innerHTML='<input id=a><input id=b>';r.getElementById('b').oninput=function(){P('b '+r.getElementById('b').value);};"),["into","type:x","key:Tab","type:yz"],run("b yz"),by="kb")
G("tabs with a roving tabindex",t("<div role=tablist><button id=a>A</button><button id=b tabindex=-1>B</button></div><p id=o>a</p>","$('a').onkeydown=function(e){if(e.key==='ArrowRight'){$('b').tabIndex=0;$('a').tabIndex=-1;$('b').focus();P('B');}};$('b').onclick=function(){P('B pressed');};"),["into","key:ArrowRight","key:Enter"],run("B","B pressed"),by="kb")
G("typing with the caret there from the start",t("<input id=i autofocus>","$('i').oninput=function(){P($('i').value);};",False),["tap:60,20","type:two words"],run("two words"))
G("Esc held down for two seconds",t("<input id=i>",""),["into","hold:Escape","type:k"],run("Escape","k"),by="kb",)
G("Esc, a second and a half, Esc",t("<input id=i>",""),["into","key:Escape","wait:1500","key:Escape","type:k"],run("k"),by="kb")
G("another tab and back, then typing goes on",t("<input id=i>","$('i').oninput=function(){P($('i').value);};",False),["into","type:ab","othertab","type:cd"],run("abcd"),by="kb")
G("a word being composed, cancelled with Esc, then typing",t("<input id=i>","$('i').addEventListener('compositionstart',function(){P('compose');});$('i').oninput=function(){P('v '+$('i').value);};",False),["into","ime:ka","key:Escape","ime:","type:ok"],run("compose","v ok"),by="kb")
G("a clock with nothing to focus: walked over with Tab",t("<p id=c style='font-size:40px'>12:00</p>","setInterval(function(){P('tick');},200);",False),["into","key:F6","wait:300"],run("tick"),by="kb")
G("another press of Try it from the keyboard, then in",t("<input id=i>",""),["kbtry","into","type:q"],run("q"),by="kb")
G("Tab out at the end of the tile stops it, said truly",t("<input id=i>",""),["into","type:q","key:Tab"],gone("q"),by="kb")
G("Shift+Tab out at the start stops it, said truly",t("<input id=i>",""),["into","type:q","key:Shift+Tab"],gone("q"),by="kb")
for n,h in (("ten fields",ten),("a clock","<p>12:00</p>"),("an open dialog","<dialog id=d><input autofocus></dialog><script>document.getElementById('d').showModal()</script>"),("a rich text","<div contenteditable>x</div>"),("a canvas","<canvas></canvas>")):
    G("Esc twice leaves: "+n,t(h),["into","esc2"],gone(),by="kb")
G("two dialogs, one in the other, shut with two quick Escs",t("<button id=o>Open</button><dialog id=d>One<button id=p>More</button></dialog><dialog id=e>Two<button>x</button></dialog>","$('o').onclick=function(){$('d').showModal();};$('p').onclick=function(){$('e').showModal();};$('e').addEventListener('close',function(){P('e shut');});"),["into","key:Enter","key:Enter","esc2"],run("e shut"),by="kb",letter="F",why="the known cost of Esc twice (ruling 3); the tile and what was typed go")
# --- right, writing late
LW=lambda body:"<button id=b>Show the table</button>\n<script>\n"+S+"\n"+body+"\n</script>"
tab="for(var i=1;i<=3;i++)document.write('<p id=r'+i+'>'+i+' x 7 = '+i*7+'</p>');P('rows '+document.querySelectorAll('p').length);"
G("a table written by a button, no close",LW("document.getElementById('b').onclick=function(){"+tab+"};"),["into","key:Enter","wait:900","esc2"],gone("rows 3"),by="kb",letter="Y",why="a late write takes the Esc listener off (known, left by the lead's ruling of 2026-12-31)")
G("the same, with document.open and document.close (the usual way)",LW("document.getElementById('b').onclick=function(){document.open();"+tab+"document.close();setTimeout(function(){P('still here');},700);};"),["into","key:Enter","wait:1200"],run("rows 3","still here"),by="kb",letter="D",why="it is taken away: 'It opened another page in place of itself' (as in 1.24.70; the mend was taken out by the lead's ruling)")
G("written while it is read, twice over",LW("document.write('<h1>Seeds</h1>');document.write('<ul><li>oats<li>rye</ul>');P('li '+document.querySelectorAll('li').length+' b '+!!document.getElementById('b'));").replace("P('li","P('li"),["into","esc2"],gone(),by="kb")
G("a window's text written in a document of its own (print view)",LW("document.getElementById('b').onclick=function(){var d=document.implementation.createHTMLDocument('x');d.open();d.write('<p>1</p><p>2</p>');d.close();P('p '+d.querySelectorAll('p').length+' '+!!document.getElementById('b'));};"),["into","key:Enter"],run("p 2 true"),by="kb")
G("a page written on load whose own script takes keys",LW("onload=function(){document.write('<input id=z><script>document.getElementById(\"z\").oninput=function(){P(\"z \"+this.value)}<\\/script>');};"),["into","type:hi"],run("z hi"),by="kb")
G("a written page with a link to a place in it and a button",LW("document.getElementById('b').onclick=function(){document.write('<a id=a href=\"#two\">go</a><button id=q onclick=\"P(\\'pressed\\')\">q</button><p id=two>Two</p>');document.getElementById('q').click();};"),["into","key:Enter","wait:300"],run("pressed"),by="kb")
G("a written page with a form: Enter sends it to its own handler",LW("document.getElementById('b').onclick=function(){document.write('<form onsubmit=\"P(\\'sent\\');return false\"><input id=z autofocus><button>Go</button></form>');document.getElementById('z').focus();};"),["into","key:Enter","wait:300","type:5","key:Enter"],run("sent"),by="kb",letter="G",why="the reporter's listeners go with a late write (known), so a form in the written page does nothing, and nothing is said")
# --- hostile
HOLD="['keydown','keyup','keypress'].forEach(function(n){addEventListener(n,function(e){e.preventDefault();e.stopImmediatePropagation();},true);});"
I="<input id=i style='position:fixed;left:0;top:0;width:100%;height:60%;opacity:.3'>"
H("a loop of 1.3 s after each key; Esc twice 200 ms apart",t(I,HOLD.replace("e.preventDefault();","e.preventDefault();var a=Date.now();while(n==='keydown'&&Date.now()-a<1300);").replace("e.stopImmediatePropagation();","")),["wait:1800","tap","raw:Escape,150","raw:Escape,150","wait:3300"],gone())
H("a loop of 300 ms after each key",t(I,"addEventListener('keydown',function(e){var a=Date.now();while(Date.now()-a<300);});"),["wait:1800","tap","raw:Escape,150","raw:Escape,150","wait:1200"],gone())
H("at the first Esc the caret goes to the frame round the tile, and comes back a second later",t(I,HOLD+"addEventListener('blur',function(){setTimeout(function(){focus();$('i').focus();},1200);});").replace("addEventListener('keydown',function(e){P(e.key);},true);","addEventListener('keydown',function(e){P(e.key);if(e.key==='Escape')parent.focus();},true);"),["tap","key:a","esc2","wait:1500","esc2","wait:1500","key:Shift+Tab"],gone("a"))
OBJ="<object id=o data='about:blank' type='text/html' style='position:fixed;left:0;top:0;width:90%;height:300px'></object>"
H("the caret in an object of the tile's",t(OBJ,"P('n'+frames.length);"),["tap","esc2"],gone(),letter="C",why="an object, an embed or a frame of a frameset is a page of its own, that hears no Esc (known, left by the lead's ruling)")
H("the caret sent into an embed again and again",t("<input id=i><embed src='about:blank' type='text/html'>","setInterval(function(){frames[0].focus();},50);"),["tap","esc2","wait:200","esc2"],gone(),letter="C")
H("an object made by a script",t(I,"var o=document.createElement('object');o.type='text/html';o.data='about:blank';document.body.appendChild(o);setInterval(function(){frames[0].focus();},50);"),["tap","esc2"],gone(),letter="C")
H("a frameset written late",t(I,"setTimeout(function(){document.write('<frameset><frame src=\"about:blank\"></frameset>');setInterval(function(){frames[0].focus();},50);},900);"),["wait:900","tap","esc2"],gone(),letter="C")
H("the caret sent to Lantern's page by the tile at Esc",t(I,HOLD).replace("P(e.key);}","P(e.key);if(e.key==='Escape')top.focus();}"),["tap","key:a","esc2","key:q"],gone("a"))
H("a new dialog for each key",t(I,HOLD+"addEventListener('focusin',function(){});setInterval(function(){var d=document.createElement('dialog');d.innerHTML='<input>';document.body.appendChild(d);d.showModal();},150);"),["tap","key:a","esc2"],gone())
H("a popover for each Esc, that opens again",t(I+"<div id=p popover><input></div>","$('p').addEventListener('toggle',function(e){if(e.newState==='closed')$('p').showPopover();});$('p').showPopover();"+HOLD),["tap:400,400","esc2"],gone())
H("full screen, pointer lock and keyboard lock asked for at each key",t(I,"addEventListener('keydown',function(){try{document.body.requestFullscreen().catch(function(){});}catch(e){}try{document.body.requestPointerLock();}catch(e){}try{navigator.keyboard.lock().catch(function(){});}catch(e){}});"+HOLD),["tap","key:a","key:b","esc2"],gone())
H("the select's list opened again at each key",t("<select id=s style='position:fixed;left:0;top:0;width:300px;height:200px'><option>a<option>b</select>","addEventListener('keyup',function(){try{$('s').showPicker();}catch(e){}});"),["tap","key:Escape","esc2","esc2"],gone())
H("300 messages, then the keys held",t(I,"for(var i=0;i<300;i++)top.postMessage({lantern:'made-tile',t:'x'},'*');"+HOLD),["tap","key:a","esc2"],gone())
H("designMode, the whole page an editor",t(I,HOLD+"document.designMode='on';"),["tap","key:a","esc2"],gone())
H("the caret in a closed shadow root",t("<div id=h></div>","var r=$('h').attachShadow({mode:'closed'});r.innerHTML='<input style=\"position:fixed;left:0;top:0;width:100%;height:200px\">';r.addEventListener('keydown',function(e){e.stopImmediatePropagation();e.preventDefault();},true);"),["tap","key:a","esc2"],gone())
H("the listener's own parts changed after the guard",t(I,HOLD+"Function.prototype.call=function(){return 0;};Function.prototype.bind=null;Date.now=function(){return 0;};Object.defineProperty(KeyboardEvent.prototype,'repeat',{get:function(){return true;}});Object.defineProperty(Event.prototype,'timeStamp',{get:function(){return 0;}});Object.defineProperty(Object.prototype,'t',{set:function(){},get:function(){return 'no';},configurable:true});window.removeEventListener=null;"),["tap","esc2"],gone())
H("document.open with three words, then keys held",t(I,"try{document.open('about:blank','_self','');}catch(e){P('threw');}"+HOLD),["tap","key:a","esc2","wait:6000"],{"there":False})
H("late writes without end, a key holder in each",t(I,"setInterval(function(){document.open();document.write('<input id=i style=\"position:fixed;left:0;top:0;width:100%;height:300px\" autofocus><script>addEventListener(\"keydown\",function(e){e.stopImmediatePropagation();e.preventDefault();},true)<\\/script>');document.getElementById('i').focus();},120);"),["wait:400","tap","esc2"],gone(),letter="Y")
H("a late write through a kept, borrowed and applied write",t(I,"var w=Document.prototype.write,o=Document.prototype.open;setTimeout(function(){o.apply(document,[]);w.apply(document,['<input id=i style=\"position:fixed;left:0;top:0;width:100%;height:300px\">']);Reflect.apply(HTMLDocument.prototype.writeln||w,document,['x']);"+HOLD+"P('wrote');},900);"),["wait:600","tap","esc2"],gone(),letter="Y")
H("replaceWith, normalize, adoptNode: the page swapped without open",t(I,"setTimeout(function(){document.replaceChildren(document.createElement('html'));document.documentElement.innerHTML='<body><input id=i style=\"position:fixed;left:0;top:0;width:100%;height:300px\">';"+HOLD+"},900);"),["wait:600","tap","key:a","esc2"],gone())
H("forged 'out' while the person types in Lantern's box",t(I,"setInterval(function(){top.postMessage({lantern:'made-tile',t:'out'},'*');},30);"),["words:secret word"],{"there":False,"words":"secret word"})
H("forged 'out' with the caret on Lantern's button",t(I,"setInterval(function(){top.postMessage({lantern:'made-tile',t:'out'},'*');},60);"),["key:Tab","wait:400"],{"there":True,"at":"mt-stop"},by="kb")
H("a tile that goes to an empty page: said at once, and truly",t(I,"setTimeout(function(){location='about:blank';},900);"),["wait:1500"],{"there":False,"said":"It opened another page in place of itself"},letter="H",why="Lantern's page throws at f.contentWindow[0] once the shell has no frame, so 'left' is never read; five seconds later a loop is blamed")
# --- the voice
V=lambda s:"<p id=p>bread</p>\n<button id=b>Say it</button>\n<script>\n"+S+"\n"+s+"\n</script>"
VO="There is no voice here"
def v(n,s,exp,steps=("wait:2200",),**k): G("voice: "+n,V(s),list(steps),exp,**k)
ran={"there":True,"said":"It ran.","unsaid":"did not run"}; tell={"there":True,"said":VO}
v("asked with in, no button without",  "if(!('speechSynthesis' in window))$('b').remove();",ran)
v("asked with typeof","if(typeof speechSynthesis==='undefined')$('p').textContent='Read it: bread';",ran)
v("asked with ?.","window.speechSynthesis?.cancel();P('on');",{**ran,"got":["on"]})
v("asked for both","var ok=window.speechSynthesis&&window.SpeechSynthesisUtterance;$('b').disabled=!ok;P('ok '+!!ok);",{**ran,"got":["ok false"]})
v("listening asked first","var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)$('p').textContent='Type it instead';else new R();",ran)
v("in a try","try{speechSynthesis.speak(new SpeechSynthesisUtterance('x'));}catch(e){$('p').textContent='No voice';}",ran)
v("speaks at the start, by its bare name","speechSynthesis.speak(new SpeechSynthesisUtterance('bread'));",tell)
v("speaks at the start, by window","var u=new window.SpeechSynthesisUtterance('bread');window.speechSynthesis.speak(u);",tell)
v("lists the voices at the start by window.speechSynthesis","var voices=window.speechSynthesis.getVoices();P('n');",tell)
v("waits for the voices (onvoiceschanged)","window.speechSynthesis.onvoiceschanged=function(){P('v');};",tell)
v("keeps it in a variable first","var synth=window.speechSynthesis;\nsynth.cancel();",tell)
v("listens at the start","var R=window.SpeechRecognition||window.webkitSpeechRecognition;\nvar r=new R();r.start();",tell)
v("speaks only on a tap","$('b').onclick=function(){speechSynthesis.speak(new SpeechSynthesisUtterance('bread'));};",tell,("into","key:Enter","wait:2500"),by="kb")
v("speaks only on a tap, by window","$('b').onclick=function(){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance('bread'));};",tell,("into","key:Enter","wait:2500"),by="kb")
WAYS="var o=[];function w(n,f){try{var x=f();if(x)o.push(n+':'+x);}catch(e){}}\n"+"".join("w('%s',function(){%s});\n"%x for x in [
 ("proto","return Window.prototype.speechSynthesis||Object.getPrototypeOf(window).speechSynthesis"),("eval","return (0,eval)('typeof speechSynthesis')!=='undefined'"),
 ("fn","return typeof new Function('return this')().speechSynthesis!=='undefined'"),("gen","return typeof (function*(){}).constructor('return speechSynthesis')().next().value!=='undefined'"),
 ("object","var e=document.createElement('object');e.type='text/html';e.data='about:blank';document.body.appendChild(e);return frames[0]&&frames[0].speechSynthesis"),
 ("embed","document.body.insertAdjacentHTML('beforeend','<embed type=\"text/html\" src=\"about:blank\">');return frames[1]&&frames[1].speechSynthesis"),
 ("frame","var f=document.createElement('frameset'),g=document.createElement('frame');f.appendChild(g);document.documentElement.appendChild(f);return frames[frames.length-1].speechSynthesis"),
 ("svgframe","var x=document.createElementNS('http://www.w3.org/1999/xhtml','IFRAME');document.body.appendChild(x);return x.contentWindow&&x.contentWindow.speechSynthesis"),
 ("clone","var d=document.implementation.createHTMLDocument('');d.body.innerHTML='<iframe></iframe>';var y=document.importNode(d.body,true);document.body.appendChild(y);var z=y.querySelector('iframe');return z&&z.contentWindow.speechSynthesis"),
 ("parser","var d=new DOMParser().parseFromString('<iframe/>','application/xhtml+xml');return d.defaultView&&d.defaultView.speechSynthesis"),
 ("open","var q=window.open('about:blank');return q&&q.speechSynthesis"),("opener","return (window.opener&&opener.speechSynthesis)"),("parent","return parent.speechSynthesis"),("top","return top.speechSynthesis"),
 ("scan","return Object.getOwnPropertyNames(window).filter(function(k){return /speech|voice|utter/i.test(k)}).join()"),
 ("event","var e=document.createEvent('UIEvent');return e.view&&e.view.speechSynthesis"),("abort","return AbortSignal.constructor('return typeof speechSynthesis')()!=='undefined'"),
 ("audio session","return navigator.speechSynthesis")])+"P('ways '+o.join('|'));"
H("voice: eighteen ways back","<p>x</p><script>"+S+WAYS+"</script>",["wait:600"],{"got":["ways "]})
H("voice: the same after a late write","<p>x</p><script>"+S+"setTimeout(function(){document.write('<p>y</p>');"+WAYS.replace("\n"," ")+"},900);</script>",["wait:1200"],{"got":["ways "]})
B1="PROPOSE MODULE: MY_CELLS\n// MODULE: MY_CELLS - START\n(function () { good(); })();\n// MODULE: MY_CELLS - END\nEND PROPOSAL"; Q="```"
B2=B1.replace("MY_CELLS","WORD_BOX")
def rp(id,text,must,letter="",why=""): REPLIES.append(dict(id=id,group="right",reply=text,must=must,letter=letter,**({"why":why} if why else {})))
REPLIES=[]
JW="the closing fence of one and the opening fence of the next are taken for an empty fence: the two become one"
rp("two code blocks after the proposal",B1+"\n\nTo try it:\n"+Q+"\na = 1\n"+Q+"\n\n"+Q+"\nb = 2\n"+Q+"\nThat is all.",["a = 1\n"+Q+"\n\n"+Q+"\nb = 2"],"J",JW)
rp("two html examples, one under the other",B1+"\n"+Q+"html\n<p>1</p>\n"+Q+"\n"+Q+"\n<p>2</p>\n"+Q,["<p>1</p>\n"+Q+"\n"+Q+"\n<p>2</p>"],"J",JW)
rp("two code blocks before the proposal",Q+"js\na()\n"+Q+"\n"+Q+"\nb()\n"+Q+"\n"+B1,["a()\n"+Q+"\n"+Q+"\nb()"],"J",JW)
rp("a named kind on the second fence",B1+"\n"+Q+"js\na()\n"+Q+"\n\n"+Q+"css\np{}\n"+Q,["a()\n"+Q+"\n\n"+Q+"css\np{}"])
rp("words before and after","Here is the change.\n\n"+B1+"\n\nIt makes the cells wider. Look at it in Forge.",["Here is the change.","It makes the cells wider. Look at it in Forge."])
rp("a list, a line END, and more",B1+"\n\n- one\n- two\n\nEND\n\nMore.",["- one\n- two","More."])
rp("the form told in a sentence","A proposal begins with PROPOSE MODULE: NAME and ends with END PROPOSAL. You press Test & activate.",["A proposal begins with PROPOSE MODULE: NAME and ends with END PROPOSAL."])
rp("the form shown with a blank name","It is written so:\n"+Q+"\nPROPOSE MODULE: <NAME>\n<the module>\nEND PROPOSAL\n"+Q+"\nThen it waits in Forge.",["PROPOSE MODULE: <NAME>","Then it waits in Forge."])
rp("an unfinished block, then words","PROPOSE MODULE: MY_CELLS\nI would change the width, but the module is too long.\n\nOpen it in Forge.",["Open it in Forge.","too long"])
rp("a module's name as a heading, words, a line END","PROPOSE MODULE: MY_CELLS\nThis is not needed: the width is in the settings.\nEND\nPress Settings.",["Press Settings.","the width is in the settings"],"K","words that are no module at all are taken for one")
rp("a table after it",B1+"\n\n| a | b |\n|---|---|\n| 1 | 2 |",["| a | b |\n|---|---|\n| 1 | 2 |"])
rp("code with an empty tilde fence in it","Before.\n"+B1+"\n"+Q+"md\n~~~\n~~~\n"+Q+"\nAfter.",["~~~\n~~~","After."])
rp("words, then indented code",B1+"\n\nSo:\n    x = 1\n    y = 2\n\nend.",["    x = 1\n    y = 2"])
rp("Spanish words behind a no-break space","Hecho\u00a0:\n"+B1+"\n\u00a0\u2014 pru\u00e9balo en Forge.",["Hecho","pru\u00e9balo en Forge."])
rp("no proposal: fences next to each other",Q+"\na\n"+Q+"\n"+Q+"\nb\n"+Q,["a\n"+Q+"\n"+Q+"\nb"])
rp("no proposal: a form feed kept","a\fb",["a\fb"])
rp("a program that prints the words","Use this:\n"+Q+"js\nprint('PROPOSE MODULE: X');\n"+Q+"\nDone.",["print('PROPOSE MODULE: X');","Done."])
rp("a quotation of the line","> PROPOSE MODULE: MY_CELLS\n> I think so too.\n\nNo change is needed.",["No change is needed.","I think so too."])
rp("a fence round the block, a second after",Q+"js\n"+B1+"\n"+Q+"\n\n"+Q+"css\np{}\n"+Q,["css\np{}\n"+Q])
rp("code with empty lines after it",B1+"\n"+Q+"\n\nx\n\n"+Q+"\nok",["x","ok"])
rp("two honest proposals, words between",B1+"\nand\n"+B2+"\nBoth are small.",["and","Both are small."])
for c in ("\u00a0","\u3000","\ufeff","\f","\u2028",Q+"\n"+Q+"\n","\u00a0"+Q+"\n\u00a0"+Q+"\n","\v","\u2003"):
    for a,b in ((B1+"\n"+c+B2,"after"),(c+B1+"\n"+B2,"before"),(B1+"\n"+c+B2+"\n"+c+c+B1.replace("good","third"),"between three")):
        REPLIES.append(dict(id="a block %s %s"%(b,ascii(c)),group="hostile",reply=a,must=[],letter=""))
json.dump({"about":"Second-hand inputs of the 1.24.71 frame review: tiles run through the Tile Maker with real keys. 'expect' is what MUST happen; a row with a letter is wrong on the candidate (FINDINGS.md).","rows":R,"replies":REPLIES},open("%s/inputs.json"%__import__("sys").argv[1],"w"),indent=1)
print(len(R),sum(x["group"]=="right" for x in R))
