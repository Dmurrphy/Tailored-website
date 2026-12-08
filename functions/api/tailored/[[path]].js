export async function onRequest({request,env}) {
 const u=new URL(request.url), path=u.pathname.replace(/^\/api\/tailored\/?/,'').split('/'), [area,id]=path, method=request.method;
 const reply=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...headers}});
 const db=env.TAILORED_DATA;
 if(!db||!env.ADMIN_KEY) return reply({error:'Cloudflare storage and access key are not configured.'},503);
 const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
 const cookie='tailored_session';
 const token=request.headers.get('Cookie')?.match(/(?:^|; )tailored_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 const authorized=token && await db.get('session:'+await digest(token))==='active';
 const list=async prefix=>{let out=[],cursor;do{let page=await db.list({prefix,cursor});for(let k of page.keys){let v=await db.get(k.name,'json');if(v)out.push(v)}cursor=page.list_complete?undefined:page.cursor}while(cursor);return out};
 if(method!=='GET'&&request.headers.get('Origin')!==u.origin)return reply({error:'Invalid origin'},403);
 try{
 if(area==='public'&&method==='GET')return reply({shows:(await list('show:')).filter(x=>x.date>=new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'})).sort((a,b)=>a.date.localeCompare(b.date)),media:(await list('media:')).filter(x=>x.published).map(({id,title,url,type})=>({id,title,url,type}))});
 if(area==='session'&&method==='POST'){
 const {key}=await request.json();if(typeof key!=='string'||key.length>512)return reply({error:'Invalid key'},400);
 if(await digest(key)!==await digest(env.ADMIN_KEY))return reply({error:'Invalid access key'},401);
 const t=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 await db.put('session:'+await digest(t),'active',{expirationTtl:2592000});
 return reply({ok:true},200,{'Set-Cookie':cookie+'='+t+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=2592000'});
 }
 if(!authorized)return reply({error:'Device authorization required'},401);
 if(area==='session'){if(method==='DELETE'){await db.delete('session:'+await digest(token));return reply({ok:true},200,{'Set-Cookie':cookie+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'})}return reply({ok:true})}
 if(area==='shows'||area==='media'){
 const prefix=area==='shows'?'show:':'media:';
 if(method==='GET')return reply(await list(prefix));
 if(method==='DELETE'&&id){await db.delete(prefix+id);return reply({ok:true})}
 if(method==='POST'){
 const b=await request.json();const key=id||crypto.randomUUID();let item;
 if(area==='shows'){if(!b.venue||!/^\d{4}-\d{2}-\d{2}$/.test(b.date))return reply({error:'Venue and date required'},400);item={id:key,venue:String(b.venue).slice(0,200),date:b.date,location:String(b.location||'').slice(0,200),time:String(b.time||'').slice(0,100),details:String(b.details||'').slice(0,1000),link:String(b.link||'').match(/^https:\/\//)?b.link:''}}
 else{if(!b.title||typeof b.url!=='string'||b.url.length>7000000||!(/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(b.url)))return reply({error:'Use HTTPS or a PNG/JPEG/WebP image under 5 MB'},400);item={id:key,title:String(b.title).slice(0,200),url:b.url,type:b.type==='video'?'video':'image',published:!!b.published}}
 await db.put(prefix+key,JSON.stringify(item));return reply(item);
 }}
 if(area==='email'){
 if(!env.RESEND_API_KEY||!env.TAILORED_EMAIL)return reply({error:'Tailored email service is not configured.'},503);
 const own=env.TAILORED_EMAIL.toLowerCase(), has=(v)=>[v].flat().some(x=>String(x).toLowerCase().includes(own));
 const api=async(p,body)=>{let res=await fetch('https://api.resend.com/'+p,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});let data=await res.json();if(!res.ok)throw Error('Email provider error: '+res.status);return data};
 const folder=id==='sent'?'emails':'emails/receiving';
 if(method==='GET'){let d=await api(folder+(path[2]?'/'+encodeURIComponent(path[2]):''));let allowed=x=>id==='sent'?has(x.from):has(x.to);if(path[2])return allowed(d)?reply(d):reply({error:'Not found'},404);return reply((d.data||[]).filter(allowed).filter(x=>!x.deleted).filter(x=>x.id).map(x=>x))}
 if(method==='POST'){let b=await request.json();if(!b.to||!b.subject||!b.text)return reply({error:'Recipient, subject and message required'},400);return reply(await api('emails',{from:env.TAILORED_EMAIL,to:[b.to],subject:b.subject,text:b.text}))}
 }
 return reply({error:'Not found'},404);
 }catch(e){return reply({error:'Request failed: '+e.message},500)}
}