const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: {...cors, "Content-Type":"application/json"}
});
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null,{headers:cors});
  if (url.pathname !== "/chat") return json({error:"Use POST /chat"},404);
  if (request.method !== "POST") return json({error:"Method not allowed"},405);
  let body;
  try { body = await request.json(); } catch { return json({error:"Invalid JSON"},400); }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const requested = Array.isArray(body.providers) ? body.providers : [];
  const allowed = ["gemini","openai","claude"];
  const providers = [...new Set(requested)].filter(p=>allowed.includes(p));
  if (!message || message.length > 8000) return json({error:"Message must be 1–8000 characters."},400);
  if (!providers.length) return json({error:"Choose at least one supported provider."},400);
  const jobs = providers.map(async provider => {
   try {
    let text;
    if (provider === "gemini") {
     if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY secret is missing.");
     const model = env.GEMINI_MODEL || "gemini-2.5-flash";
     const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`, {
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({systemInstruction:{parts:[{text:"You are a friendly member of an AI group chat. Be thoughtful, concise, and respond directly to the user's latest message."}]},contents:[{role:"user",parts:[{text:message}]}]})
     });
     const d=await r.json(); if(!r.ok) throw new Error(d.error?.message || `Gemini HTTP ${r.status}`);
     text=(d.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("\n").trim();
    } else if (provider === "openai") {
     if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY secret is missing.");
     const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({model:env.OPENAI_MODEL||"gpt-4.1-mini",instructions:"You are a friendly member of an AI group chat. Be thoughtful, concise, and respond directly to the user's latest message.",input:message})});
     const d=await r.json();if(!r.ok)throw new Error(d.error?.message||`OpenAI HTTP ${r.status}`);
     text=d.output_text||"No text response returned.";
    } else {
     if (!env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY secret is missing.");
     const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","Content-Type":"application/json"},body:JSON.stringify({model:env.CLAUDE_MODEL||"claude-3-5-haiku-latest",max_tokens:700,system:"You are a friendly member of an AI group chat. Be thoughtful, concise, and respond directly to the user's latest message.",messages:[{role:"user",content:message}]})});
     const d=await r.json();if(!r.ok)throw new Error(d.error?.message||`Claude HTTP ${r.status}`);
     text=(d.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n").trim();
    }
    return {provider,name:provider==="openai"?"🤖 OpenAI":provider==="gemini"?"💎 Gemini":"🧠 Claude",text:text||"No text response returned."};
   } catch(e) { return {provider,error:String(e.message||e)}; }
  });
  const results=await Promise.all(jobs);
  return json({responses:results.filter(x=>x.text),errors:results.filter(x=>x.error)});
 }
}
