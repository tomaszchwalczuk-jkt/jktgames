'use strict';
(async()=>{
 const gate=document.getElementById('authGate'),message=document.getElementById('gateMessage'),menu=document.getElementById('menu'),begin=performance.now();
 const showError=s=>{message.textContent=s;document.getElementById('introReturn').hidden=false};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 setTimeout(()=>gate.classList.add('presenting'),950);
 // Public solo play remains available independently of sign-in.
 try{
  const c=window.JKT_CONFIG;
  if(c?.supabaseUrl&&window.supabase?.createClient){
   const db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'jkt-auth-v1'}});
   const {data}=await Promise.race([db.auth.getUser(),sleep(2200).then(()=>({data:null}))]);
   if(data?.user){
    const uid=data.user.id,rpc=async(action,payload={})=>{const {data,error}=await db.rpc('jkt_splat_api',{p_action:action,p_payload:payload});if(error)throw Error(error.message);return data};
    // Each win has a persistent per-match UUID, so retries cannot count it twice.
    const winKey='jkt-splat-wins-pending:'+uid;
    let pendingWins=new Set(),sendingWins=false,winTimer=0,winActive=true;
    try{const old=JSON.parse(localStorage.getItem(winKey)||'[]');if(Array.isArray(old))pendingWins=new Set(old.filter(id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id)))}catch{}
    function storeWins(){try{localStorage.setItem(winKey,JSON.stringify([...pendingWins]))}catch{}}
    async function flushWins(){
     if(sendingWins||!winActive)return;sendingWins=true;clearTimeout(winTimer);
     try{for(const match_id of [...pendingWins]){
      const {error}=await db.rpc('jkt_community_api',{p_action:'splat_win',p_payload:{game_id:'66a8f4cb-a680-4671-a33c-3af81a5c9b76',match_id}});
      if(error)throw error;pendingWins.delete(match_id);storeWins();
     }}catch(e){console.warn('Ranking:',e.message)}
     finally{sendingWins=false;if(winActive&&pendingWins.size)winTimer=setTimeout(flushWins,5000)}
    }
    window.JKT_SPLAT_RECORD_WIN=id=>{if(!winActive||!id)return;pendingWins.add(id);storeWins();void flushWins()};
    db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(session&&session.user.id!==uid)){winActive=false;clearTimeout(winTimer);location.replace('../../#library')}});
    window.addEventListener('online',flushWins);void flushWins();
    let profile=null;try{profile=await Promise.race([rpc('profile_get'),sleep(2400).then(()=>null)])}catch{}
    if(profile!==null){
     let queue=Promise.resolve(),pendingProfile=null,saveTimer=0;
     function flush(){const value=pendingProfile;if(!value)return;pendingProfile=null;queue=queue.catch(()=>{}).then(()=>rpc('profile_save',{profile:value})).catch(()=>{if(!pendingProfile)pendingProfile=value;clearTimeout(saveTimer);saveTimer=setTimeout(flush,4500)})}
     window.JKT_SPLAT=Object.freeze({userId:uid,profile:profile||{},rpc,saveProfile(value){pendingProfile=JSON.parse(JSON.stringify(value));clearTimeout(saveTimer);saveTimer=setTimeout(flush,180)}});
    }else window.JKT_SPLAT_GUEST_ID=uid;
   }
  }
 }catch(e){console.warn('Tryb lokalny:',e.message)}
 try{
  await sleep(Math.max(0,3200-(performance.now()-begin)));
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='game.js?v=4';script.onload=resolve;script.onerror=reject;document.head.append(script)});
  menu.hidden=false;gate.classList.add('leaving');setTimeout(()=>gate.hidden=true,450);
 }catch(e){showError('Nie udało się wczytać gry. Odśwież stronę.')}
})();
