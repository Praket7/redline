/* Supabase Auth session bridge. Only publishable key; never store a password. */
(()=>{'use strict';
const URL='https://gudzbisvhrvmduvbtcrh.supabase.co',KEY='sb_publishable_2tdrLZcCTCBoqMuTgVDZxQ_Us-ZWKO1',STORE='redline159.auth',GUEST='redline159.guest';
let current=null,profile=null,status='checking',listeners=new Set(),pending=null,refreshTimer=0;
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'null')}catch{return null}};
function save(v){if(v)localStorage.setItem(STORE,JSON.stringify(v));else localStorage.removeItem(STORE);}
function notify(){for(const f of listeners)try{f(snapshot())}catch{}}
function snapshot(){return Object.freeze({status,authenticated:status==='authenticated',guest:status==='guest',user:current?.user?.id||null,profile});}
function token(){return status==='authenticated'&&current?.access_token&&current.expires_at>Date.now()/1000?current.access_token:null;}
async function request(path,{method='POST',body,access}={}){
 const response=await fetch(URL+path,{method,cache:'no-store',headers:{apikey:KEY,'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(12000)});
 const data=await response.json().catch(()=>null);
 if(!response.ok){const e=Error(data?.msg||data?.message||data?.error_description||'Account request failed');e.status=response.status;throw e;}return data;
}
async function auth(path,body,access,method){return request('/auth/v1/'+path,{body,access,method});}
async function rpc(name,body={},access=token()){return request('/rest/v1/rpc/'+name,{body,access});}
function clear(){clearTimeout(refreshTimer);current=null;profile=null;save(null);status='signedout';notify();}
async function accept(v){
 if(!v?.access_token||!v.refresh_token)throw Error('No Supabase session received');
 const user=await auth('user',undefined,v.access_token,'GET');
 const account=await rpc('redline_account_status_v128',{},v.access_token);
 if(!user?.id||user.is_anonymous||!user.email_confirmed_at||typeof account?.linked!=='boolean')throw Error('Verify your email before signing in.');
 current={access_token:v.access_token,refresh_token:v.refresh_token,expires_at:v.expires_at||Math.floor(Date.now()/1000)+(v.expires_in||3600),user:{id:user.id}};
 profile=account;save(current);status='authenticated';sessionStorage.removeItem(GUEST);schedule();notify();return snapshot();
}
function schedule(){clearTimeout(refreshTimer);if(current)refreshTimer=setTimeout(()=>restore(true),Math.max(5000,(current.expires_at-Date.now()/1000-60)*1000));}
async function restore(force=false){
 if(pending)return pending;
 pending=(async()=>{let v=read();if(!v?.refresh_token){current=null;profile=null;status=sessionStorage.getItem(GUEST)==='1'?'guest':'signedout';notify();return snapshot();}
 try{
  const restoreLocked=async()=>{v=read();if(!v?.refresh_token){clear();return snapshot();}
   if(force||!v.access_token||v.expires_at<Date.now()/1000+90)v=await auth('token?grant_type=refresh_token',{refresh_token:v.refresh_token});
   return accept(v);
  };
  return await(navigator.locks?navigator.locks.request('redline159-refresh',restoreLocked):restoreLocked());
 }catch(e){if([400,401,403].includes(e.status)){clear();}else{status='unavailable';current=null;profile=null;notify();}return snapshot();}})();
 try{return await pending;}finally{pending=null;}
}
async function signIn(email,password){try{return await accept(await auth('token?grant_type=password',{email,password}));}catch(e){clear();throw e;}}
async function signUp(email,password){const v=await auth('signup?redirect_to='+encodeURIComponent(location.origin+'/'),{email,password});if(v?.access_token)return accept(v);return {confirm:true};}
async function recover(email){await auth('recover?redirect_to='+encodeURIComponent(location.origin+'/'),{email});}
let recoveryToken=null;
async function consumeRedirect(){
 const hash=new URLSearchParams(location.hash.slice(1));if(!hash.has('access_token'))return false;
 history.replaceState(null,'',location.pathname+location.search);
 const v={access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token'),expires_in:Number(hash.get('expires_in'))||3600};
 if(hash.get('type')==='recovery'){recoveryToken=v;status='recovery';notify();return true;}
 try{await accept(v);}catch{clear();}return true;
}
async function updatePassword(password){if(!recoveryToken)throw Error('Open a fresh password reset link.');await auth('user',{password},recoveryToken.access_token,'PUT');const v=recoveryToken;recoveryToken=null;return accept(v);}
async function logout(){let a=token();try{if(a)await auth('logout?scope=local',{},a);}finally{sessionStorage.removeItem(GUEST);clear();}}
function guest(){if(status==='authenticated')throw Error('Sign out first.');sessionStorage.setItem(GUEST,'1');status='guest';notify();}
function leaveGuest(){sessionStorage.removeItem(GUEST);if(status==='guest'){status='signedout';notify();}}
const api={snapshot,token,restore,signIn,signUp,recover,updatePassword,logout,guest,leaveGuest,rpc,subscribe(f){listeners.add(f);return()=>listeners.delete(f)}};
window.REDLINE_SESSION159=api;
window.addEventListener('storage',e=>{if(e.key===STORE){if(!e.newValue){current=null;profile=null;status='signedout';notify();}else restore();}});
api.ready=(async()=>{if(!await consumeRedirect())await restore();return snapshot()})();
})();
