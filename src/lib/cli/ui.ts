import readline from "node:readline";

const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const BLUE = "\x1b[34m";
const CYAN = "\x1b[36m";

export const color = {
  bold: (s: string) => `${BOLD}${s}${RESET}`,
  dim: (s: string) => `${DIM}${s}${RESET}`,
  red: (s: string) => `${RED}${s}${RESET}`,
  green: (s: string) => `${GREEN}${s}${RESET}`,
  yellow: (s: string) => `${YELLOW}${s}${RESET}`,
  blue: (s: string) => `${BLUE}${s}${RESET}`,
  cyan: (s: string) => `${CYAN}${s}${RESET}`,
};

export function log(msg: string) {
  console.log(msg);
}

export function success(msg: string) {
  console.log(`${GREEN}✅ ${msg}${RESET}`);
}

export function error(msg: string) {
  console.error(`${RED}❌ ${msg}${RESET}`);
}

export function warn(msg: string) {
  console.warn(`${YELLOW}⚠️  ${msg}${RESET}`);
}

export function header(title: string) {
  console.log(`\n${BOLD}${CYAN}${title}${RESET}`);
  console.log(`${DIM}${"─".repeat(title.length + 4)}${RESET}`);
}

export function table(rows: string[][]) {
  if (rows.length === 0) return;
  const colWidths = rows[0].map((_, i) =>
    Math.max(...rows.map((r) => (r[i] || "").replace(/\x1b\[[0-9;]*m/g, "").length))
  );
  for (const row of rows) {
    const line = row
      .map((cell, i) => {
        const plainLen = cell.replace(/\x1b\[[0-9;]*m/g, "").length;
        return cell + " ".repeat(Math.max(0, colWidths[i] - plainLen));
      })
      .join("  ");
    console.log(`  ${line}`);
  }
}

export async function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(`${question} `, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export async function promptSecret(question: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(`${question} `);
    const rl = readline.createInterface({ input: process.stdin, terminal: false });
    // Disable echo
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    let input = "";
    const onData = (buf: Buffer) => {
      const char = buf.toString();
      if (char === "\n" || char === "\r" || char === "\u0004") {
        if (process.stdin.isTTY) process.stdin.setRawMode(false);
        process.stdin.removeListener("data", onData);
        rl.close();
        process.stdout.write("\n");
        resolve(input.trim());
      } else if (char === "\u007f" || char === "\b") {
        input = input.slice(0, -1);
      } else if (char === "\u0003") {
        process.exit(1);
      } else {
        input += char;
      }
    };
    process.stdin.on("data", onData);
    process.stdin.resume();
  });
}

export async function select(question: string, options: { label: string; value: string }[]): Promise<string> {
  log(`\n${question}\n`);
  options.forEach((o, i) => log(`  ${color.cyan(`${i + 1}.`)} ${o.label}`));
  const answer = await prompt(`\n${color.dim(">")} `);
  const idx = parseInt(answer, 10) - 1;
  if (idx >= 0 && idx < options.length) return options[idx].value;
  return options[0].value;
}
