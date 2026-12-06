const PATH='/__lead-desk-qa/';
const ORIGIN='https://majorproblemindustries.com';
const DEADLINE=1796597777758;
const PUB_DIGEST='0fee50410e62d78d94edf128b5a93ddd50b23b7f5f2760bc9e624577e313933f';
const encoder=new TextEncoder();
const fixture={name:'Pilot Website Example',email:'pilot-website@example.invalid',
  message:'Fictional pilot inquiry: request an assessment for air handler and duct replacement.'};
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
const page=(status,text)=>new Response(text,{status,headers});
async function allowed(value){
  if(!/^[A-Za-z0-9_-]{43,86}$/.test(value))return false;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
  let mismatch=0;
  for(let i=0;i<64;i++)mismatch|=hash.charCodeAt(i)^PUB_DIGEST.charCodeAt(i);
  return mismatch===0;
}
async function readBounded(request){
  if(request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded')return null;
  const reader=request.body?.getReader();if(!reader)return null;
  const bytes=new Uint8Array(512);let n=0;
  try{
    while(true){const {value,done}=await reader.read();if(done)break;
      if(n+value.length>bytes.length){await reader.cancel();return null;}
      bytes.set(value,n);n+=value.length;
    }
    return new URLSearchParams(new TextDecoder('utf8',{fatal:true}).decode(bytes.subarray(0,n)));
  }catch{return null;}finally{reader.releaseLock();}
}
export default{async fetch(request,env){
  const u=new URL(request.url);
  if(u.pathname!==PATH)return env.ASSETS.fetch(request);
  if(u.origin!==ORIGIN || u.search || Date.now()>=DEADLINE)return page(404,'Not found');
  const auth=(request.headers.get('Authorization')||'').match(/^Bearer ([A-Za-z0-9_-]{43,86})$/);
  if(!auth || !(await allowed(auth[1])))return page(404,'Not found');
  if(request.method==='GET'){
    const receipt='pilot-'+crypto.randomUUID().replaceAll('-','');
    return page(200,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MPI private inquiry QA</title>
      <h1>Major Problem Industries: private website test</h1>
      <p>This is a fictional-data-only validation. Do not enter customer information.</p>
      <form method="post" action="/__lead-desk-qa/"><input type="hidden" name="event" value="${receipt}">
      <p><label>Name <input name="name" required maxlength="60"></label></p>
      <p><label>Email <input name="email" required type="email" maxlength="80"></label></p>
      <p><label>What do you need help with? <textarea name="message" maxlength="170" required></textarea></label></p>
      <button>Submit test inquiry</button></form>`);
  }
  if(request.method!=='POST' || request.headers.get('Origin')!==ORIGIN)return page(403,'Blocked');
  const fields=await readBounded(request);
  const receipt=fields?.get('event')||'';
  if(!fields || [...fields].length!==4 || !/^pilot-[a-f0-9]{32}$/.test(receipt)
     || Object.keys(fixture).some(k=>fields.get(k)!==fixture[k]))return page(400,'Only the fictional test sample is accepted.');
  let status;
  try {
    const now=Math.floor(Date.now()/1000);
    const inserted=await env.PILOT_DB.prepare("INSERT INTO pilot_event(event_id,fixture,accepted_at,ready_at,expires_at) VALUES(?,'website-repair',?,?,?) ON CONFLICT(event_id) DO NOTHING")
      .bind(receipt,now,now,now+3600).run();
    if(inserted.meta.changes===1)status=201;
    else {
      const old=await env.PILOT_DB.prepare("SELECT fixture,expires_at FROM pilot_event WHERE event_id=?").bind(receipt).first();
      if(old?.fixture!=='website-repair'||old.expires_at<=now)return page(409,'Expired or conflicting receipt');
      status=200;
    }
  } catch {return page(502,'Test queue unavailable');}
  return page(status,`<!doctype html><html lang="en"><title>MPI private test result</title><h1>${status===201?'Test inquiry queued':'Duplicate suppressed'}</h1>`);
}};
