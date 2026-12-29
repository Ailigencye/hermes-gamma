import {ipcMain as ip,BrowserWindow as BW,WebContentsView as WV} from 'electron';
import {join as joinG,resolve as resolveG} from 'node:path';import {fileURLToPath as pathG} from 'node:url';
const dirG=joinG(process.resourcesPath,'app.asar.unpacked','dist');const onceG=new WeakSet();
ip.on('gamma31:start',(e,initial)=>{try{
 const host=e.sender,win=BW.fromWebContents(host),u=new URL(host.getURL());
 if(!win||win.webContents!==host||e.senderFrame!==host.mainFrame||u.protocol!=='file:'||u.searchParams.has('win')||u.searchParams.has('connecting')||resolveG(pathG(u)).toLowerCase()!==joinG(dirG,'index.html').toLowerCase()||onceG.has(host)||process.uptime()>35)return;
 onceG.add(host);const view=new WV({webPreferences:{preload:joinG(dirG,'gamma31-preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,partition:'gamma31',backgroundThrottling:false}}),wc=view.webContents;
 let done=false,active=false,last=Date.now(),pending=[initial];const send=m=>{if(!host.isDestroyed())host.send('gamma31:frame',m)};
 function bounds(){if(!done&&!win.isDestroyed()){let [width,height]=win.getContentSize();view.setBounds({x:0,y:0,width,height})}}
 function close(notify=true){if(done)return;done=true;clearInterval(timer);win.off('resize',bounds);win.off('closed',close);host.off('did-start-navigation',navigate);host.ipc.off('gamma31:state',forward);if(!win.isDestroyed())win.contentView.removeChildView(view);if(!wc.isDestroyed())wc.close();if(notify)send({failed:true})}
 function navigate(ev){if(ev.isMainFrame&&!ev.isSameDocument)close()}
 function forward(ev,m){if(done||ev.senderFrame!==host.mainFrame)return;if(m?.stop)return close(false);if(active)wc.send('gamma31:draw',m);else if(pending.length<48)pending.push(m)}
 const timer=setInterval(()=>{if(win.isDestroyed()||(!win.isMinimized()&&Date.now()-last>7000))close()},800);
 host.ipc.on('gamma31:state',forward);host.on('did-start-navigation',navigate);win.on('resize',bounds);win.once('closed',close);wc.once('render-process-gone',close);wc.once('destroyed',close);wc.setWindowOpenHandler(()=>({action:'deny'}));wc.on('will-navigate',e=>e.preventDefault());view.setBackgroundColor('#00000000');wc.on('context-menu',e=>e.preventDefault());wc.on('before-input-event',(e,i)=>{if(i.key==='Escape'){e.preventDefault();close()}});
 wc.ipc.on('gamma31:reply',(ev,m)=>{if(done||ev.senderFrame!==wc.mainFrame||!m)return;last=Date.now();if(m.failed)return close();if(m.aperture)return send({aperture:true});if(!['intro','wait','unfold','reveal','land','done'].includes(m.stage))return;
 send({stage:m.stage,age:m.age,d:m.d,stamp:m.stamp});if(m.stage==='done'){close(false);if(win.isFocused())host.focus()}});
 wc.loadFile(joinG(dirG,'gamma31.html')).then(()=>{if(done)return;if(wc.getOSProcessId()===host.getOSProcessId())return close();win.contentView.addChildView(view);bounds();active=true;for(const m of pending)wc.send('gamma31:draw',m);pending=[]}).catch(()=>close());
 }catch{if(!e.sender.isDestroyed())e.sender.send('gamma31:frame',{failed:true})}});