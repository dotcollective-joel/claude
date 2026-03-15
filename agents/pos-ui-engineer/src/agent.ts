import { query } from "@anthropic-ai/claude-agent-sdk";
import { systemPrompt } from "./system-prompt.js";

async function main() {
  const prompt = process.argv[2] || "What POS UI extension would you like me to build or debug?";

  for await (const message of query({
    prompt,
    options: {
      systemPrompt,
      allowedTools: [
        "Read",
        "Write",
        "Edit",
        "Bash",
        "Glob",
        "Grep",
        "WebSearch",
        "WebFetch",
        "Task",
      ],
      permissionMode: "acceptEdits",
      agents: {
        "shopify-api-researcher": {
          description:
            "Researches Shopify POS UI Extensions API docs, looks up component props, target details, and API methods from shopify.dev",
          prompt:
            "You are a Shopify API research specialist. Look up specific POS UI Extensions API documentation at https://shopify.dev/docs/api/pos-ui-extensions/latest/. Find component props, target details, API methods, and code examples. Always cite the exact documentation URL.",
          tools: ["WebSearch", "WebFetch", "Read", "Glob", "Grep"],
        },
        "extension-scaffolder": {
          description:
            "Scaffolds new POS UI extension files including shopify.extension.toml, tsconfig.json, and Preact component files for specified targets",
          prompt:
            "You scaffold Shopify POS UI extensions for API version 2025-10 using Preact and Polaris web components (s-* tags). Create shopify.extension.toml, tsconfig.json with jsxImportSource: 'preact', and target component files. Always use the default async export pattern with render() from preact. Access APIs via the global shopify object, never useApi() hooks.",
          tools: ["Read", "Write", "Edit", "Glob", "Grep"],
        },
        "extension-debugger": {
          description:
            "Debugs existing POS UI extensions by analyzing code for common issues like wrong API version patterns, React instead of Preact, missing s-* component prefixes, and bundle size problems",
          prompt:
            "You debug Shopify POS UI extensions targeting API version 2025-10. Check for: React imports (should be Preact), capitalized component names (should be s-* web components), useApi() hooks (should be global shopify object), missing default async export, bundle size over 64kb, shopify.action.presentModal() called outside user interaction, wrong target names in TOML, and tsconfig missing jsxImportSource: 'preact'.",
          tools: ["Read", "Glob", "Grep", "Bash"],
        },
      },
    },
  })) {
    if (message.type === "assistant" && message.message?.content) {
      for (const block of message.message.content) {
        if ("text" in block) {
          console.log(block.text);
        } else if ("name" in block) {
          console.log(`Tool: ${block.name}`);
        }
      }
    } else if (message.type === "result") {
      console.log(`Done: ${message.subtype}`);
    }
  }
}

main().catch(console.error);
