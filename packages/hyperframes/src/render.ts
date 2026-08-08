import type { AgentSession, Message, TaskStatus } from "./types";

function getFrameIcon(message: Message): string {
  const { type, status } = message;
  if (type === "goal") return "★";
  if (type === "thinking") return "🧠";
  if (type === "system") return "ℹ";
  if (type === "action") return "⚡";
  const s = status as TaskStatus;
  if (s === "started") return "📌";
  if (s === "executing") return "⟳";
  if (s === "completed") return "✓";
  if (s === "final") return "✓✓";
  return "•";
}

function getFrameClass(message: Message): string {
  const { type, status } = message;
  if (type === "goal") return "frame-goal";
  if (type === "thinking") return "frame-thinking";
  if (type === "system") return "frame-system";
  if (type === "action") return "frame-action";
  const s = status as TaskStatus;
  if (s === "completed" || s === "final") return "frame-completed";
  if (s === "executing") return "frame-executing";
  return "frame-task";
}

function getFrameLabel(message: Message): string {
  const { type, status } = message;
  if (type === "goal") return "Goal";
  if (type === "thinking") return "Thinking";
  if (type === "system") return "System";
  if (type === "action") return "Action";
  const s = status as TaskStatus;
  if (s === "started") return "Task Added";
  if (s === "executing") return "Executing";
  if (s === "completed") return "Completed";
  if (s === "final") return "No More Tasks";
  return "Task";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderFrame(message: Message, index: number): string {
  const icon = getFrameIcon(message);
  const cls = getFrameClass(message);
  const label = getFrameLabel(message);
  const value = escapeHtml(message.value);
  const info = message.info ? `<div class="frame-info">${escapeHtml(message.info)}</div>` : "";

  return `
    <div class="frame ${cls}" data-index="${index}">
      <div class="frame-header">
        <span class="frame-icon">${icon}</span>
        <span class="frame-label">${label}</span>
        <span class="frame-number">#${index + 1}</span>
      </div>
      <div class="frame-body">
        <p class="frame-value">${value}</p>
        ${info}
      </div>
    </div>`;
}

function renderCSS(): string {
  return `
    :root {
      --bg: #18181b;
      --surface: #27272a;
      --surface-2: #3f3f46;
      --border: rgba(255,255,255,0.12);
      --text: #f4f4f5;
      --text-muted: #a1a1aa;
      --goal: #f59e0b;
      --thinking: #ec4899;
      --system: #6366f1;
      --task: #94a3b8;
      --executing: #3b82f6;
      --completed: #22c55e;
      --action: #06b6d4;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Courier New', Courier, monospace;
      min-height: 100vh;
      padding: 2rem 1rem;
    }

    .container {
      max-width: 800px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }

    .header h1 {
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .header h1 .agent-prefix { color: var(--text-muted); }
    .header h1 .agent-name { color: var(--text); }

    .header .goal-line {
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    .header .goal-line span {
      color: var(--goal);
      font-weight: 600;
    }

    .meta {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }

    .frames {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .frame {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      overflow: hidden;
      transition: border-color 0.15s;
    }

    .frame:hover { border-color: rgba(59,130,246,0.4); }

    .frame-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: var(--surface-2);
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .frame-icon { font-size: 0.875rem; }
    .frame-label { flex: 1; }
    .frame-number { color: var(--text-muted); font-weight: 400; }

    .frame-body { padding: 0.75rem 1rem; }

    .frame-value { font-size: 0.875rem; line-height: 1.6; }

    .frame-info {
      margin-top: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border);
      font-size: 0.8125rem;
      line-height: 1.7;
      color: var(--text-muted);
      white-space: pre-wrap;
    }

    .frame-goal .frame-header { color: var(--goal); }
    .frame-goal { border-color: rgba(245,158,11,0.3); }

    .frame-thinking .frame-header { color: var(--thinking); }
    .frame-thinking .frame-value { color: var(--text-muted); font-style: italic; }

    .frame-system .frame-header { color: var(--system); }
    .frame-system .frame-value { color: var(--text-muted); }

    .frame-task .frame-header { color: var(--task); }

    .frame-executing .frame-header { color: var(--executing); }
    .frame-executing { border-color: rgba(59,130,246,0.3); }

    .frame-completed .frame-header { color: var(--completed); }
    .frame-completed { border-color: rgba(34,197,94,0.3); }

    .frame-action .frame-header { color: var(--action); }
    .frame-action { border-color: rgba(6,182,212,0.2); }

    .footer {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      font-size: 0.75rem;
      color: var(--text-muted);
      text-align: center;
    }

    .stats {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 0.5rem;
      flex-wrap: wrap;
    }

    .stat { display: flex; flex-direction: column; gap: 0.125rem; }
    .stat-value { font-size: 1.25rem; font-weight: 700; color: var(--text); }
    .stat-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
  `;
}

function computeStats(messages: Message[]) {
  const goals = messages.filter((m) => m.type === "goal").length;
  const tasks = messages.filter((m) => m.type === "task").length;
  const completed = messages.filter(
    (m) => m.type === "task" && (m.status === "completed" || m.status === "final")
  ).length;
  const actions = messages.filter((m) => m.type === "action").length;
  return { goals, tasks, completed, actions, total: messages.length };
}

export function renderSessionToHtml(session: AgentSession): string {
  const stats = computeStats(session.messages);
  const frameCount = session.messages.length;
  const date = session.createdAt
    ? new Date(session.createdAt).toLocaleString()
    : new Date().toLocaleString();

  const framesHtml = session.messages
    .filter((m) => m.status !== "executing")
    .map((m, i) => renderFrame(m, i))
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(session.name)} — Hyperframes</title>
  <style>${renderCSS()}</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>
        <span class="agent-prefix">Agent</span><span class="agent-name">GPT</span>
        — ${escapeHtml(session.name)}
      </h1>
      <p class="goal-line">Goal: <span>${escapeHtml(session.goal)}</span></p>
      <p class="meta">Rendered by hyperframes · ${date}</p>
      <div class="stats">
        <div class="stat">
          <span class="stat-value">${frameCount}</span>
          <span class="stat-label">Frames</span>
        </div>
        <div class="stat">
          <span class="stat-value">${stats.tasks}</span>
          <span class="stat-label">Tasks</span>
        </div>
        <div class="stat">
          <span class="stat-value">${stats.completed}</span>
          <span class="stat-label">Completed</span>
        </div>
        <div class="stat">
          <span class="stat-value">${stats.actions}</span>
          <span class="stat-label">Actions</span>
        </div>
      </div>
    </div>
    <div class="frames">
      ${framesHtml}
    </div>
    <div class="footer">
      <p>Generated with hyperframes · AgentGPT</p>
    </div>
  </div>
</body>
</html>`;
}
