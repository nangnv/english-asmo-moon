// Cloud sync (browser). Without a signed-in family account (local preview offline, old host) the app
// keeps working on localStorage only. Moon's device writes; a parent's device shows the cloud copy read-only.
const SYNC_KEY='moonie-sync-v1';
const cloud={mode:'checking',role:null,email:'',updatedAt:0,dirty:false,timer:null,rewards:[],ready:[],error:''};
try{const m=JSON.parse(localStorage.getItem(SYNC_KEY)||'{}');cloud.updatedAt=Number(m.updatedAt)||0;cloud.dirty=Boolean(m.dirty);}catch{}
function syncMeta(){try{localStorage.setItem(SYNC_KEY,JSON.stringify({updatedAt:cloud.updatedAt,dirty:cloud.dirty}));}catch{}}
async function cloudFetch(path,opts={}){const res=await fetch(path,{...opts,headers:opts.body?{'Content-Type':'application/json'}:{},signal:AbortSignal.timeout(20000)});let data={};try{data=await res.json();}catch{}if(!res.ok){const e=Error(data.error||'Máy chủ chưa trả lời. Thử lại sau nhé.');e.status=res.status;e.data=data;throw e;}return data;}
const isParentView=()=>cloud.mode==='cloud'&&cloud.role==='parent';
function syncPush(){if(cloud.mode!=='cloud'||cloud.role!=='child')return;cloud.dirty=true;syncMeta();clearTimeout(cloud.timer);cloud.timer=setTimeout(pushNow,1200);}
function addGenerated(list){for(const q of list||[])if(validQuestion(q)&&!BANK.some(x=>x.id===q.id))BANK.push(q);}
async function pushNow(){
 if(cloud.role!=='child'||!cloud.dirty)return;
 try{const d=await cloudFetch('/api/state',{method:'PUT',body:JSON.stringify({state:{...state,draft:null},baseUpdatedAt:cloud.updatedAt})});cloud.updatedAt=d.updatedAt;cloud.dirty=false;syncMeta();refreshRewards();}
 catch(e){if(e.status===409&&e.data?.current?.state){addGenerated(e.data.current.state.generated);state=mergeStates(state,e.data.current.state);cloud.updatedAt=e.data.current.updatedAt;save();}else{cloud.error=e.message;}}
}
async function refreshRewards(){if(cloud.mode!=='cloud')return;try{const d=await cloudFetch('/api/rewards');cloud.rewards=d.rewards||[];cloud.ready=d.ready||[];if(page==='rewards'&&!session)render();else nav();}catch{}}
async function cloudInit(){
 try{const me=await cloudFetch('/api/me');cloud.mode='cloud';cloud.role=me.role;cloud.email=me.email;}catch{cloud.mode='local';render();return;}
 try{
  const remote=await cloudFetch('/api/state');
  if(cloud.role==='parent'){if(remote.state){addGenerated(remote.state.generated);state=remote.state;state.draft=null;}cloud.updatedAt=remote.updatedAt;}
  else if(!remote.state){if(state.sessions.length)modal('Đưa tiến độ lên tài khoản?','<p>Máy này có '+state.sessions.length+' phiên học chưa nằm trong tài khoản Moonie. Đưa lên để bố mẹ theo dõi và học tiếp trên máy khác?</p>','<button class="btn" id="sync-upload">Đưa lên</button><button class="btn secondary" data-action="close">Để sau</button>');$('#sync-upload')&&($('#sync-upload').onclick=()=>{closeModal();cloud.updatedAt=0;syncPush();});}
  else{addGenerated(remote.state.generated);const merged=mergeStates(state,remote.state);const changed=JSON.stringify({...merged,draft:null})!==JSON.stringify({...remote.state,draft:null});state=merged;cloud.updatedAt=remote.updatedAt;try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{}if(changed)syncPush();}
 }catch(e){cloud.error=e.message;}
 render();refreshRewards();
}
