const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info'};
const out=(b:unknown,status=200)=>new Response(JSON.stringify(b),{status,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 const u=await fetch(Deno.env.get('SUPABASE_URL')+'/auth/v1/user',{headers:{Authorization:req.headers.get('Authorization')??'',apikey:req.headers.get('apikey')??''}});
 const user=u.ok?await u.json():null;
 if(!user?.email||user.email!==Deno.env.get('ALLOWED_EMAIL'))return out({error:'refusé'},401);
 const{prompt}=await req.json();
 const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':Deno.env.get('ANTHROPIC_API_KEY')!,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:'claude-sonnet-5-6',max_tokens:3000,messages:[{role:'user',content:String(prompt).slice(0,40000)}]})});
 if(!r.ok)return out({error:'IA indisponible'},502);
 const d=await r.json();
 return out({text:d.content.map((c:{text?:string})=>c.text??'').join('')});
});
