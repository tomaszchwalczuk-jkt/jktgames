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
    let profile=null;try{profile=await Promise.race([rpc('profile_get'),sleep(2400).then(()=>null)])}catch{}
    if(profile!==null){
     let queue=Promise.resolve(),pendingProfile=null,saveTimer=0;
     function flush(){const value=pendingProfile;if(!value)return;pendingProfile=null;queue=queue.catch(()=>{}).then(()=>rpc('profile_save',{profile:value})).catch(()=>{if(!pendingProfile)pendingProfile=value;clearTimeout(saveTimer);saveTimer=setTimeout(flush,4500)})}
     window.JKT_SPLAT=Object.freeze({userId:uid,profile:profile||{},rpc,saveProfile(value){pendingProfile=JSON.parse(JSON.stringify(value));clearTimeout(saveTimer);saveTimer=setTimeout(flush,180)}});
     db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(session&&session.user.id!==uid))location.replace('../../#library')});
    }else window.JKT_SPLAT_GUEST_ID=uid;
   }
  }
 }catch(e){console.warn('Tryb lokalny:',e.message)}
 try{
  await sleep(Math.max(0,3200-(performance.now()-begin)));
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='game.js?v=3';script.onload=resolve;script.onerror=reject;document.head.append(script)});
  menu.hidden=false;gate.classList.add('leaving');setTimeout(()=>gate.hidden=true,450);
 }catch(e){showError('Nie udało się wczytać gry. Odśwież stronę.')}
})();
