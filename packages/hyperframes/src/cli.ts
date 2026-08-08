#!/usr/bin/env node
import { Command } from "commander";
import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";
import { renderSessionToHtml } from "./render";
import type { AgentSession, RenderOptions } from "./types";

const program = new Command();

program
  .name("hyperframes")
  .description("Render AgentGPT agent sessions as static HTML frames")
  .version("1.0.0");

program
  .command("render")
  .description("Render an agent session to HTML")
  .option("-i, --input <file>", "Input JSON file (default: reads from stdin or frames.json)")
  .option("-o, --output <file>", "Output HTML file (default: stdout)")
  .option("-t, --title <title>", "Override the session title")
  .action(async (opts: RenderOptions) => {
    try {
      const session = await readSession(opts.input);
      if (opts.title) {
        session.name = opts.title;
      }

      const html = renderSessionToHtml(session);

      if (opts.output) {
        const outPath = path.resolve(process.cwd(), opts.output);
        fs.writeFileSync(outPath, html, "utf8");
        process.stderr.write(`✓ Rendered ${session.messages.length} frames → ${outPath}\n`);
      } else {
        process.stdout.write(html);
      }
    } catch (err) {
      process.stderr.write(`Error: ${(err as Error).message}\n`);
      process.exit(1);
    }
  });

async function readSession(inputFile?: string): Promise<AgentSession> {
  // 1. Explicit --input flag
  if (inputFile) {
    const abs = path.resolve(process.cwd(), inputFile);
    return parseSessionFile(abs);
  }

  // 2. stdin if it's being piped (and has data)
  if (!process.stdin.isTTY) {
    const raw = await readStdin();
    if (raw.trim()) {
      return parseSessionJson(raw);
    }
  }

  // 3. Default file frames.json in cwd
  const defaultFile = path.resolve(process.cwd(), "frames.json");
  if (fs.existsSync(defaultFile)) {
    return parseSessionFile(defaultFile);
  }

  // 4. Demo session when nothing is provided
  process.stderr.write("No input provided — rendering demo session.\n");
  return getDemoSession();
}

function parseSessionFile(filePath: string): AgentSession {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  return parseSessionJson(raw);
}

function parseSessionJson(raw: string): AgentSession {
  const parsed = JSON.parse(raw) as unknown;

  // Support both a bare messages array and a full session object
  if (Array.isArray(parsed)) {
    return {
      name: "Agent",
      goal: "Unknown goal",
      messages: parsed as AgentSession["messages"],
    };
  }

  const obj = parsed as Record<string, unknown>;
  if (!obj.messages || !Array.isArray(obj.messages)) {
    throw new Error('Input JSON must have a "messages" array or be a messages array directly');
  }

  return {
    name: (obj.name as string) || "Agent",
    goal: (obj.goal as string) || "Unknown goal",
    messages: obj.messages as AgentSession["messages"],
    createdAt: obj.createdAt as string | undefined,
  };
}

function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({ input: process.stdin });
    const chunks: string[] = [];
    rl.on("line", (line) => chunks.push(line));
    rl.on("close", () => resolve(chunks.join("\n")));
    rl.on("error", reject);
  });
}

function getDemoSession(): AgentSession {
  return {
    name: "ResearchGPT",
    goal: "Create a comprehensive report of the Nike company",
    createdAt: new Date().toISOString(),
    messages: [
      { type: "goal", value: "Create a comprehensive report of the Nike company" },
      { type: "thinking", value: "" },
      { type: "task", status: "started", value: "Research Nike's founding and history" },
      { type: "task", status: "started", value: "Analyze Nike's current product lines" },
      { type: "task", status: "started", value: "Examine Nike's financial performance" },
      { type: "task", status: "started", value: "Investigate Nike's marketing strategies" },
      {
        type: "task",
        status: "completed",
        value: "Research Nike's founding and history",
        info: "Nike was founded in 1964 by Bill Bowerman and Phil Knight as Blue Ribbon Sports. It officially became Nike, Inc. in 1971, named after the Greek goddess of victory. The iconic Swoosh logo was designed by Carolyn Davidson for just $35. Nike went public in 1980 and has since grown to become the world's largest supplier of athletic shoes and apparel.",
      },
      { type: "thinking", value: "" },
      {
        type: "task",
        status: "completed",
        value: "Analyze Nike's current product lines",
        info: "Nike's product portfolio spans footwear (running, basketball, training, lifestyle), apparel, equipment, and accessories. Key sub-brands include Jordan Brand, Nike Pro, and Nike Golf. The Direct-to-Consumer (DTC) segment via Nike.com and Nike apps has grown significantly, representing over 40% of total revenue.",
      },
      {
        type: "task",
        status: "completed",
        value: "Examine Nike's financial performance",
        info: "For FY2023, Nike reported revenues of $51.2B (+10% YoY), with gross margin of 43.5%. North America remains the largest market at ~42% of revenue. Nike's digital business grew 24% YoY.",
      },
      {
        type: "task",
        status: "completed",
        value: "Investigate Nike's marketing strategies",
        info: "Nike's marketing centers on athlete endorsements (LeBron James, Serena Williams, Cristiano Ronaldo), the 'Just Do It' campaign (1988–present), and community-driven storytelling. Nike spends ~10% of revenue on demand creation, leveraging social media, immersive retail experiences, and member-exclusive drops.",
      },
      {
        type: "task",
        status: "final",
        value: "All tasks completed. Nike report assembled successfully.",
      },
      {
        type: "system",
        value:
          "Agent completed all tasks. The comprehensive Nike report covers history, products, financials, and marketing strategy.",
      },
    ],
  };
}

program.parse(process.argv);
