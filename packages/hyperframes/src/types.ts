export type MessageType = "goal" | "thinking" | "task" | "action" | "system";
export type TaskStatus = "started" | "executing" | "completed" | "final" | "";

export interface Message {
  type: MessageType;
  value: string;
  info?: string | null;
  taskId?: string;
  status?: TaskStatus;
}

export interface AgentSession {
  name: string;
  goal: string;
  messages: Message[];
  createdAt?: string;
}

export interface RenderOptions {
  input?: string;
  output?: string;
  title?: string;
  theme?: "dark" | "light";
}
