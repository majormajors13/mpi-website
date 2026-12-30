/* global TextEncoder, btoa, atob, crypto, URL, console */
/** Optional generic receipt bridge. No owner UI/auth, contact identity, keys or subscription records. */
import source from './project-inquiry.mjs';
const enc=new TextEncoder(), b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const keyPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
async function fingerprint(msg,key){const bytes=decode(key);if(bytes.length!==32)throw Error('invalid key');const cryptoKey=await crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64(await crypto.subtle.sign('HMAC',cryptoKey,enc.encode(JSON.stringify(msg))));}
export default {async fetch(request,env){const u=new URL(request.url);if(env.MPI_RECEIPT_ENABLED!=='true'||!env.MPI_RECEIPT||!env.MPI_INQUIRY_FINGERPRINT_KEY||typeof env.MPI_EMAIL?.send!=='function'||request.method!=='POST'||!['/api/project-inquiry','/api/project-inquiry/'].includes(u.pathname))return source.fetch(request,env);
 const raw=request.headers.get('X-MPI-Inquiry-Id'),id=keyPattern.test(raw||'')?raw:crypto.randomUUID();const mail=env.MPI_EMAIL,rpc=env.MPI_RECEIPT;
 return source.fetch(request,{...env,MPI_EMAIL:{async send(message){let state;try{const fp=await fingerprint(message,env.MPI_INQUIRY_FINGERPRINT_KEY);state=await rpc.reserve(id,fp);if(!['reserved','accepted','pending','uncertain','conflict'].includes(state))throw Error('unknown state');}catch{console.warn('MPI optional inquiry receipt service unavailable; retaining original email path');return mail.send(message);}
 if(state==='accepted')return{messageId:'deduplicated'};if(state!=='reserved')throw Error('not safe to resend');let result;try{result=await mail.send(message);}catch(e){await rpc.uncertain(id).catch(()=>{});throw e;}if(!result?.messageId){await rpc.uncertain(id).catch(()=>{});return result;}try{if(await rpc.accept(id)!==true)throw Error('not accepted');}catch{console.warn('MPI email accepted; receipt service reconciliation needed');}return result;}}});
}};
