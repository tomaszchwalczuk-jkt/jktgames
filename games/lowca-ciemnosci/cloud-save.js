"use strict";
// Cloud save uses the existing first-party JKT Games sign-in; guest saves stay local.
// No automatic overwrite of a divergent cloud revision.
const cloud={supported:false,db:null,user:null,row:null,active:false,busy:false,timer:null,status:"Zapis lokalny",pendingOverwrite:false,refreshing:false,epoch:0};
const CLOUD_TABLE="jkt_dark_hunter_saves", CLOUD_LINK="dh.cloud.link.v1";
function cloudPayload(){return heroCloudPayload()}
function cloudSummary(row){
 const p=row?.state?.profile;if(!p)return "Brak zapisu na koncie.";
 const level=Math.max(1,Math.floor(Number(p.heroLevel)||1)),count=Array.isArray(p.cleared)?p.cleared.length:0;
 const countHeroes=1+(Array.isArray(row.state.heroes)?row.state.heroes.length:0);
 const wave=p.suspendedRun&&Number.isInteger(p.suspendedRun.wave)?" · fala "+p.suspendedRun.wave:"";
 const date=row.updated_at?new Date(row.updated_at).toLocaleString("pl-PL"):"";
 return "Chmura: "+countHeroes+" profili · główny poziom "+level+" · "+count+"/200 plansz"+wave+(date?" · "+date:"");
}
function cloudStatus(text){cloud.status=text;renderCloudStatus()}
function renderCloudStatus(){
 const sidebar=$("cloudSidebar");if(sidebar)sidebar.textContent=cloud.status;
 const status=$("cloudStatus");if(status)status.textContent=cloud.status;
 const detail=$("cloudDetails");if(detail)detail.textContent=cloud.user?cloudSummary(cloud.row):"";
 const upload=$("cloudUpload"),download=$("cloudDownload"),cancel=$("cloudCancel"),refresh=$("cloudRefresh"),login=$("cloudLogin");
 if(upload){upload.disabled=!cloud.user||cloud.busy||cloud.refreshing;upload.textContent=cloud.pendingOverwrite?"Potwierdź nadpisanie chmury":cloud.row?"Zapisz w chmurze":"Utwórz zapis na koncie"}
 if(download)download.disabled=!cloud.row||!cloud.user||cloud.busy||cloud.refreshing;
 if(cancel)cancel.hidden=!cloud.pendingOverwrite;
 if(refresh)refresh.disabled=cloud.busy||cloud.refreshing||!cloud.user;
 if(login)login.hidden=!!cloud.user;
}
function cloudPanel(){
 if(!cloud.supported)return "";
 return '<div class="panelbox cloud-panel"><h3>Zapis na koncie JKT Games</h3><p id="cloudStatus" role="status"></p><p id="cloudDetails"></p><a id="cloudLogin" class="btn secondary" href="../../#library">Zaloguj się na JKT Games</a><button class="btn full" id="cloudUpload" disabled>Utwórz zapis na koncie</button><button class="btn secondary full" id="cloudDownload" disabled>Wczytaj zapis z konta</button><button class="btn sub full" id="cloudCancel" hidden>Anuluj nadpisanie</button><button class="btn sub full" id="cloudRefresh" disabled>Odśwież stan chmury</button><small>Po pierwszym zapisaniu lub wczytaniu kolejne zmiany i punkty kontrolne synchronizują się automatycznie. Konflikt między urządzeniami wymaga wyboru.</small></div>';
}
function bindCloudPanel(){
 if(!cloud.supported)return;
 cloud.pendingOverwrite=false;
 buttonBind("cloudUpload",()=>manualCloudSave());
 buttonBind("cloudCancel",()=>{cloud.pendingOverwrite=false;cloudStatus("Anulowano nadpisanie.");});
 buttonBind("cloudDownload",()=>loadCloudSave());
 buttonBind("cloudRefresh",()=>refreshCloudRow(true));
 renderCloudStatus();
 if(cloud.user&&!cloud.busy)void refreshCloudRow(false);
}
function addCloudScript(src){
 return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=()=>reject(Error("Nie można pobrać obsługi konta."));document.head.append(s)});
}
async function initCloudSave(){
 cloud.supported=typeof location!=="undefined"&&["jktgames.pl","www.jktgames.pl"].includes(location.hostname);
 if(!cloud.supported)return;
 cloudStatus("Sprawdzam konto JKT Games…");
 try{
  if(!window.JKT_CONFIG)await addCloudScript("../../config.js?v=20261221-5");
  const cfg=window.JKT_CONFIG;
  if(!cfg||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.supabaseUrl)||typeof cfg.supabasePublishableKey!=="string")throw Error("Brak konfiguracji konta.");
  if(!window.supabase?.createClient)await addCloudScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1");
  cloud.db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{flowType:"pkce",persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:"jkt-auth-v1"}});
  cloud.db.auth.onAuthStateChange((event,session)=>{
   if(event==="SIGNED_OUT"){save(CLOUD_LINK,null);cloud.epoch++;clearTimeout(cloud.timer);cloud.user=null;cloud.row=null;cloud.active=false;cloud.pendingOverwrite=false;cloud.busy=false;cloud.refreshing=false;cloudStatus("Zapis lokalny · zaloguj się, aby używać chmury.");return}
   if(event==="SIGNED_IN"&&session?.user?.id!==cloud.user)setTimeout(()=>connectCloudAccount(),0);
  });
  await connectCloudAccount();
 }catch(e){cloudStatus("Zapis lokalny · nie można połączyć się z kontem.")}
}
async function connectCloudAccount(){
 const epoch=++cloud.epoch;clearTimeout(cloud.timer);cloud.active=false;cloud.row=null;cloud.user=null;cloud.busy=false;cloud.refreshing=false;
 try{
  const {data,error}=await cloud.db.auth.getSession();if(epoch!==cloud.epoch)return;
  if(error||!data?.session){cloudStatus("Zapis lokalny · zaloguj się, aby używać chmury.");return}
  const verified=await cloud.db.auth.getUser();if(epoch!==cloud.epoch)return;
  if(verified.error||!verified.data?.user?.id)throw Error("Niezweryfikowana sesja");
  cloud.user=verified.data.user.id;await refreshCloudRow(false);
  if(epoch!==cloud.epoch)return;
  const link=load(CLOUD_LINK,null);if(link&&link.user!==cloud.user)save(CLOUD_LINK,null);
  if(link?.user===cloud.user&&cloud.row&&link.revision===cloud.row.revision){
   cloud.active=true;cloudStatus("Zapis na koncie aktywny · automatyczna synchronizacja");scheduleCloudSave()
  }
 }catch(e){if(epoch===cloud.epoch)cloudStatus("Zapis lokalny · sesja konta niedostępna.")}
}
async function refreshCloudRow(explicit=false){
 if(!cloud.user||cloud.busy||cloud.refreshing)return;
 const uid=cloud.user,epoch=cloud.epoch;cloud.refreshing=true;renderCloudStatus();
 try{
  const {data,error}=await cloud.db.from(CLOUD_TABLE).select("state,revision,updated_at").eq("user_id",uid).maybeSingle();
  if(epoch!==cloud.epoch)return;if(error)throw error;
  if(cloud.active&&(!data||data.revision!==cloud.row?.revision)){cloud.active=false;cloud.pendingOverwrite=false;cloudStatus("Inne urządzenie zmieniło zapis. Wybierz wczytanie lub nadpisanie.")}
  cloud.row=data||null;
  if(!cloud.active)cloudStatus(cloud.row?"Zapis na koncie dostępny · wybierz zapis lub wczytanie.":"Zalogowano · zapisz bieżący postęp, aby włączyć synchronizację.");
  else if(explicit)cloudStatus("Zapis na koncie aktywny.");
 }catch(e){if(epoch===cloud.epoch){cloud.active=false;cloudStatus("Nie można odczytać chmury. Zapis lokalny pozostaje bezpieczny.")}}
 finally{if(epoch===cloud.epoch){cloud.refreshing=false;renderCloudStatus()}}
}
function scheduleCloudSave(){
 if(!cloud.active||!cloud.user||!cloud.db)return;
 clearTimeout(cloud.timer);cloud.timer=setTimeout(()=>{if(cloud.busy||cloud.refreshing){scheduleCloudSave();return}void writeCloudSave(false)},700);
}
async function manualCloudSave(){
 if(!cloud.user||cloud.busy||cloud.refreshing)return;
 if(cloud.row&&!cloud.active&&!cloud.pendingOverwrite){cloud.pendingOverwrite=true;cloudStatus("Potwierdź zastąpienie wszystkich profili na koncie zapisami z tego urządzenia.");return}
 cloud.pendingOverwrite=false;await writeCloudSave(true)
}
async function writeCloudSave(manual){
 if(!cloud.user||!cloud.db||cloud.busy||cloud.refreshing||(!manual&&!cloud.active))return false;
 const uid=cloud.user,epoch=cloud.epoch,revision=cloud.row?.revision;
 let state;
 try{const serialized=JSON.stringify(cloudPayload());if(serialized.length>2_000_000)throw Error("Zapis zbyt duży");state=JSON.parse(serialized);decodeHeroCloud(state)}
 catch(e){cloud.active=false;cloudStatus("Zapis nie spełnia wymagań chmury. Zachowano lokalną kopię.");return false}
 cloud.busy=true;renderCloudStatus();
 try{
  let response;
  if(revision==null){response=await cloud.db.from(CLOUD_TABLE).insert({user_id:uid,state,revision:1,updated_at:new Date().toISOString()}).select("revision,updated_at").single()}
  else{response=await cloud.db.from(CLOUD_TABLE).update({state,revision:revision+1,updated_at:new Date().toISOString()}).eq("user_id",uid).eq("revision",revision).select("revision,updated_at").maybeSingle()}
  if(epoch!==cloud.epoch||uid!==cloud.user)return false;
  if(response.error||!response.data){
   cloud.active=false;cloud.pendingOverwrite=false;cloud.busy=false;
   await refreshCloudRow();cloudStatus("Zapis nie został nadpisany. Sprawdź najnowszą wersję chmury i ponów ręcznie.");return false
  }
  cloud.row={...response.data,state};cloud.active=true;save(CLOUD_LINK,{user:uid,revision:cloud.row.revision});
  cloudStatus("✓ Zapisano na koncie · automatyczna synchronizacja");
  if(JSON.stringify(cloudPayload())!==JSON.stringify(state))scheduleCloudSave();
  return true
 }catch(e){if(epoch===cloud.epoch){cloud.active=false;cloudStatus("Błąd połączenia. Postęp jest zapisany lokalnie; ponów zapis do chmury.")}return false}
 finally{if(epoch===cloud.epoch){cloud.busy=false;renderCloudStatus()}}
}
function loadCloudSave(){
 if(!cloud.user||!cloud.row||cloud.busy||!canManage())return;
 // Explicit confirmation: cloud data replaces the local profile, which is backed up.
 if(!window.confirm("Wczytać wszystkie profile z konta? Dotychczasowe profile lokalne zostaną zachowane jako kopia bezpieczeństwa."))return;
 let candidate;try{candidate=decodeHeroCloud(cloud.row.state)}catch(e){cloudStatus("Zapis na koncie jest nieprawidłowy. Zachowano bieżącą grę.");return}
 if(!save("dh.profile.pre-import.v1",profile)){cloudStatus("Nie można utworzyć kopii bezpieczeństwa. Wczytanie anulowane.");return}
 cloud.active=false;
 if(!applyCloudHeroes(candidate,cloud.row.state.heroes===undefined)){cloudStatus("Nie można zapisać danych lokalnie. Wczytanie anulowane.");return}
 cloud.active=true;save(CLOUD_LINK,{user:cloud.user,revision:cloud.row.revision});cloudStatus("✓ Wczytano zapis z konta. Synchronizacja aktywna.");menu();toast("WCZYTANO ZAPIS Z KONTA")
}
