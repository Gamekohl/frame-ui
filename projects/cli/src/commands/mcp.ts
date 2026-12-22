import readline from 'node:readline';

import type { Options } from '../args.js';
import { blocks, listBlocks } from './add.js';
import { describeComponent, listComponents } from './info.js';
import { FRAME_VERSION } from './init.js';

// Newest first. Every version speaks the few messages used here in the same way.
const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

interface Request {
  id?: string | number | null;
  method?: string;
  params?: { protocolVersion?: string; name?: string; arguments?: Record<string, unknown> };
}

interface Tool {
  description: string;
  argument?: { name: string; description: string };
  run(value: string, options: Options): string;
}

const TOOLS: Record<string, Tool> = {
  list_components: {
    description:
      'Lists all FrameUI components and charts for Angular that are installed in this project, and the theme setup.',
    run: (_, options) => listComponents(options.cwd),
  },
  get_component: {
    description:
      'Shows how to use a FrameUI component: import, selectors, inputs, outputs, and services from the installed version, and an example. Call it before you write a template with the component.',
    argument: {
      name: 'name',
      description: 'Component, directive, or service, e.g. date-picker, FrButton, or FrToastService.',
    },
    run: (name, options) => describeComponent(options.cwd, name),
  },
  list_blocks: {
    description: 'Lists ready-made FrameUI screens such as login, analytics, or team members.',
    run: () => listBlocks(),
  },
  get_block: {
    description: 'Returns the full Angular component code of a ready-made FrameUI screen.',
    argument: { name: 'name', description: 'Name from list_blocks, e.g. login.' },
    run: (name) => {
      const block = blocks.find((item) => item.id === name);

      if (!block) {
        throw new Error(
          `Unknown block "${name}". Available: ${blocks.map((item) => item.id).join(', ')}.`,
        );
      }

      return `The layout uses Tailwind CSS 4. If the project does not have it, write that part as CSS.\n\n${block.code}`;
    },
  },
};

/** Model Context Protocol over stdio: one JSON message per line. Nothing else may be written to stdout. */
export async function runMcp(options: Options): Promise<void> {
  const send = (message: object) =>
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);

  for await (const line of readline.createInterface({ input: process.stdin })) {
    if (!line.trim()) {
      continue;
    }

    let request: Request | null;

    try {
      request = JSON.parse(line) as Request | null;
    } catch {
      send({ id: null, error: { code: -32700, message: 'Invalid JSON.' } });
      continue;
    }

    // Notifications have no id and get no answer.
    if (request?.id === undefined || request.id === null) {
      continue;
    }

    send({ id: request.id, ...answer(request, options) });
  }
}

function answer(
  { method, params }: Request,
  options: Options,
): { result: object } | { error: object } {
  switch (method) {
    case 'initialize': {
      const requested = params?.protocolVersion ?? '';

      return {
        result: {
          protocolVersion: PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0],
          capabilities: { tools: {} },
          serverInfo: { name: 'frame-ui', version: FRAME_VERSION },
        },
      };
    }
    case 'ping':
      return { result: {} };
    case 'tools/list':
      return {
        result: {
          tools: Object.entries(TOOLS).map(([name, { description, argument }]) => ({
            name,
            description,
            inputSchema: {
              type: 'object',
              properties: argument
                ? { [argument.name]: { type: 'string', description: argument.description } }
                : {},
              ...(argument ? { required: [argument.name] } : {}),
            },
            annotations: { readOnlyHint: true },
          })),
        },
      };
    case 'tools/call': {
      const name = params?.name ?? '';

      if (!Object.hasOwn(TOOLS, name)) {
        return { error: { code: -32602, message: `Unknown tool "${name}".` } };
      }

      return { result: callTool(TOOLS[name], params?.arguments ?? {}, options) };
    }
    default:
      return { error: { code: -32601, message: `Unknown method "${method}".` } };
  }
}

/** Mistakes in a call are results, so the model can read them and try again. */
function callTool(tool: Tool, args: Record<string, unknown>, options: Options): object {
  const text = (value: string) => [{ type: 'text', text: value }];

  try {
    const value = tool.argument ? args[tool.argument.name] : '';

    if (typeof value !== 'string' || (tool.argument && !value)) {
      throw new Error(`Pass "${tool.argument?.name}" as text.`);
    }

    return { content: text(tool.run(value, options)) };
  } catch (error) {
    return { content: text(error instanceof Error ? error.message : String(error)), isError: true };
  }
}
