// Supabase Edge Function: supabase/functions/ai-chat/index.ts
// Setup: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   |   supabase functions deploy ai-chat
// API key sirf yahan (server par) rehti hai, browser code mein kabhi nahi.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const SYSTEM = "You are the CareConnect AI Assistant. Give clear, plain-language general health information. You do not diagnose or replace a doctor. For severe symptoms (chest pain, trouble breathing, stroke signs) tell the user to call emergency services (115) immediately. Keep answers short and kind.";
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const { messages } = await req.json();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 700, system: SYSTEM,
      messages: messages.slice(-20).map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 4000) })) }),
  });
  const d = await r.json();
  return new Response(JSON.stringify({ reply: d.content?.[0]?.text ?? 'Sorry, I could not answer right now.' }), { headers: { ...cors, 'content-type': 'application/json' } });
});
