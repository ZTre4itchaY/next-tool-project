"use client";


import { FormEvent, useState, useRef, useEffect, Suspense } from "react";

import { useChat } from "@ai-sdk/react";

function ChatComponent() {
  const lastRef = useRef<HTMLDivElement | null>(null)
  const [input, setInput] = useState("");
  const { messages, sendMessage, setMessages } = useChat()

  useEffect(() => {
    const memory = localStorage.getItem('my-chat-session')
    const memoryMessage = (memory && JSON.parse(memory)) || []
    console.log(memory, "memory")
    setMessages(memoryMessage)
  }, [setMessages])

  useEffect(() => {
    lastRef.current?.scrollIntoView( { behavior: 'smooth'} )
    localStorage.setItem('my-chat-session', JSON.stringify(messages));
  }, [messages])

  const handleClear = () => {
    console.log(456)
    localStorage.setItem('my-chat-session', '[]')
    setMessages([])
  }

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    sendMessage({ text: input })
    setInput("");
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-linear-to-b from-slate-950 via-blue-950 to-slate-950 px-4 py-8">
      <span className="shooting-star star-a" />
      <span className="shooting-star star-b" />
      <span className="shooting-star star-c" />
      <div className="mx-auto flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-300/25 bg-slate-900/75 shadow-[0_20px_50px_rgba(2,6,23,0.8),inset_0_0_0_1px_rgba(34,211,238,0.1)] backdrop-blur">
      <header className="flex items-start justify-between border-b border-blue-300/20 bg-blue-900/35 px-5 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-100">ZTre4itchaY的聊天机器人</h1>
          <p className="text-sm text-slate-300">我的第一个AI页面</p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          disabled={messages.length === 0}
          className="rounded-lg border border-cyan-300/40 bg-slate-900/80 px-3 py-1.5 text-sm text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.2)] transition hover:bg-blue-900/45 disabled:cursor-not-allowed disabled:opacity-50"
        >
          清除记录
        </button>
      </header>

        <section className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((msg, index) => (
            <div
              key={msg.id + index}
              className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "ml-auto border border-cyan-300/45 bg-cyan-400/20 text-cyan-50 shadow-[0_0_18px_rgba(34,211,238,0.2)] size-fit"
                  : "mr-auto border border-blue-300/25 bg-slate-800/85 text-slate-100"
              }`}
            >
              {msg.parts.map((part, index) => {
                if (part.type === "text") {
                  return <div key={`${msg.id}-${index}`}>{part.text}</div>;
                }
                return null;
              })}
            </div>
          ))}
          <div ref={lastRef}></div>
        </section>

        <form
          onSubmit={handleSend}
          className="flex gap-2 border-t border-blue-300/20 bg-slate-900/85 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入你的信息..."
            className="flex-1 rounded-lg border border-blue-300/25 bg-slate-800/90 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400/60"
          />
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.4)] transition hover:bg-cyan-400"
          >
            发送
          </button>
        </form>
      </div>
    </main>
  );
}


export default function ChatPage(){
  return <Suspense fallback={<div>Loading...</div>}><ChatComponent /></Suspense>
} 