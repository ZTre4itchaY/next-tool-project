import Link from "next/link";

type ToolItem = {
  name: string;
  description: string;
  href: string;
  icon: string;
  badge: string;
};

const toolList: ToolItem[] = [
  {
    name: "AI 聊天助手",
    description: "多轮对话、自动保存记录，适合快速问答和灵感整理。",
    href: "/chat",
    icon: "🤖",
    badge: "已上线",
  },
  {
    name: "图片压缩工具",
    description: "快速压缩图片体积，适合上传前快速优化。",
    href: "/unzip",
    icon: "🖼️",
    badge: "已上线",
  },
  {
    name: "文本格式化",
    description: "一键整理 JSON / Markdown / 代码片段，提高可读性。",
    href: "#",
    icon: "📝",
    badge: "计划中",
  },
  {
    name: "时间戳转换",
    description: "支持秒、毫秒与日期时间互转，便于调试和日志排查。",
    href: "#",
    icon: "⏱️",
    badge: "计划中",
  },
  
];

export default function Home() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-linear-to-b from-slate-950 via-blue-950 to-slate-950 px-6 py-10">
      <span className="shooting-star star-a" />
      <span className="shooting-star star-b" />
      <span className="shooting-star star-c" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(148,163,184,0.22)_1px,transparent_1px)] bg-size-[22px_22px] opacity-35" />
      <section className="relative z-10 w-full max-w-5xl rounded-3xl border border-cyan-300/25 bg-slate-900/70 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.75),inset_0_0_0_1px_rgba(34,211,238,0.12)] backdrop-blur">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-blue-300/20 pb-6">
          <div>
            <p className="mb-2 inline-flex rounded-full bg-blue-400/15 px-3 py-1 text-xs font-semibold tracking-wide text-blue-200">
              TOOL HUB
            </p>
            <h1 className="text-3xl font-bold text-slate-100">我的小工具首页</h1>
            <p className="mt-2 text-sm text-slate-300">
              这里收录常用的小工具，点击卡片即可进入对应功能页面。
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-right shadow-[0_0_24px_rgba(34,211,238,0.15)]">
            <p className="text-xs text-blue-200">当前工具数量</p>
            <p className="text-2xl font-bold text-cyan-200">{toolList.length}</p>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {toolList.map((tool) => (
            <Link
              key={tool.name}
              href={tool.href}
              className="group rounded-2xl border border-blue-300/20 bg-slate-900/80 p-4 shadow-sm transition hover:-translate-y-1 hover:border-cyan-300/60 hover:shadow-[0_12px_30px_rgba(34,211,238,0.24)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/25 bg-blue-400/15 text-xl shadow-[0_0_16px_rgba(34,211,238,0.3)]">
                  {tool.icon}
                </span>
                <span className="rounded-full bg-blue-300/15 px-2.5 py-1 text-xs text-blue-100">
                  {tool.badge}
                </span>
              </div>
              <h2 className="mb-2 text-base font-semibold text-slate-100 group-hover:text-cyan-200">
                {tool.name}
              </h2>
              <p className="text-sm leading-6 text-slate-300">{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
