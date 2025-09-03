// app/page.tsx  (drop-in replacement)
"use client";
import { useState } from "react";
import { Agent } from "@voltagent/core";
import { VercelAIProvider } from "@voltagent/vercel-ai";
import { google } from "@ai-sdk/google";

const agent = new Agent({
  name: "geminiAgent",
  instructions: "You are a helpful assistant.",
  llm: new VercelAIProvider(),
  model: google("gemini-2.0-flash-exp"),
});

export default function Page() {
  const [msgs, setMsgs] = useState<{role:"user"|"assistant";content:string}[]>([]);
  const [input,setInput]=useState("");

  const send = async () => {
    if(!input.trim()) return;
    const u={role:"user",content:input} as const;
    setMsgs(p=>[...p,u]); setInput("");
    const s=await agent.streamText({messages:[...msgs,u]});
    let a="";
    setMsgs(p=>[...p,{role:"assistant",content:""}]);
    for await (const c of s.textStream){
      a+=c;
      setMsgs(p=>p.map((m,i)=>i===p.length-1?{...m,content:a}:m));
    }
  };

  return (
    <main className="max-w-xl mx-auto p-4 space-y-2">
      <h1 className="text-2xl font-bold">Gemini Bot</h1>
      <div className="border rounded h-96 overflow-y-scroll p-2">
        {msgs.map((m,i)=>(
          <div key={i}><b>{m.role}:</b> {m.content}</div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&send()}
          className="border px-2 flex-1"
          placeholder="Ask something..."
        />
        <button onClick={send} className="bg-blue-600 text-white px-4 rounded">Send</button>
      </div>
    </main>
  );
}