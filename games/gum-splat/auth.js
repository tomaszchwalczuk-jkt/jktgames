'use strict';
(async()=>{
 const gate=document.getElementById('authGate'),message=document.getElementById('gateMessage'),menu=document.getElementById('menu');
 const deny=s=>{menu.hidden=true;gate.hidden=false;message.textContent=s;};
 try{
  const c=window.JKT_CONFIG;if(!c?.supabaseUrl||!window.supabase?.createClient)throw Error('Nie można połączyć się z JKT Games. Wróć do portalu i spróbuj ponownie.');
  const db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'jkt-auth-v1'}});
  const {data,error}=await db.auth.getUser();if(error||!data?.user){deny('Zaloguj się na JKT Games przez Google, aby zagrać.');return}
  const uid=data.user.id;
  const rpc=async(action,payload={})=>{const {data,error}=await db.rpc('jkt_splat_api',{p_action:action,p_payload:payload});if(error)throw Error(error.message);return data};
  let profile;try{profile=await rpc('profile_get')}catch{deny('Ta gra jest dostępna tylko dla zatwierdzonych kont JKT Games. Poproś administratora o dostęp.');return}
  let queue=Promise.resolve();let pendingProfile=null;let saveTimer=0;
  function flush(){const value=pendingProfile;if(!value)return;pendingProfile=null;queue=queue.catch(()=>{}).then(()=>rpc('profile_save',{profile:value})).catch(()=>{console.warn('Nie udało się zapisać profilu w chmurze.');if(!pendingProfile)pendingProfile=value;clearTimeout(saveTimer);saveTimer=setTimeout(flush,4000)})}
  window.JKT_SPLAT=Object.freeze({userId:uid,profile:profile||{},rpc,saveProfile(value){pendingProfile=JSON.parse(JSON.stringify(value));clearTimeout(saveTimer);saveTimer=setTimeout(flush,180)}});
  let allowed=true;const revoke=()=>{if(!allowed)return;allowed=false;location.replace('../../#library')};
  db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(session&&session.user.id!==uid))revoke()});
  setInterval(async()=>{try{await rpc('profile_get')}catch(e){if(/dostępu|permission|JWT|token/i.test(e.message))revoke()}},30000);
  const script=document.createElement('script');script.src='game.js?v=1';script.onload=()=>{gate.hidden=true;menu.hidden=false;};script.onerror=()=>deny('Nie udało się wczytać gry. Odśwież stronę.');document.head.append(script);
 }catch(e){deny(e.message||'Nie udało się sprawdzić dostępu.')}
})();
