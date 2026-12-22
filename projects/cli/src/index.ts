#!/usr/bin/env node
import { parseArgs } from './args.js';
import { applyPlan } from './changes.js';
import { runAdd } from './commands/add.js';
import { runDoctor } from './commands/doctor.js';
import { runGenerate } from './commands/generate.js';
import { runInfo } from './commands/info.js';
import { runInit } from './commands/init.js';
import { runMcp } from './commands/mcp.js';
import { runStyles, updateStyles } from './commands/styles.js';

const HELP = `FrameUI CLI. Run it with "npx @frame-ui-ng/cli <command>".

  init                              Install and connect FrameUI in an Angular app
  add [block...]                    Copy ready-made screens into the app, e.g. login signup
  generate form|table|modal <name> --fields <list>
                                    Write a typed form, table, or form modal
  styles                            Load only the CSS of the components in use
  info [component]                  Show imports, selectors, inputs, outputs, and services
  doctor [--fix]                    Find setup mistakes, missing imports, and old names
  mcp                               Serve component APIs and blocks to AI tools

Fields
  name:type[:options][:optional], separated by commas. Types: text (default), email,
  password, url, tel, number, textarea, select, checkbox, switch, date.
  Example: --fields "name,email:email,plan:select:free/pro,birthday:date:optional"

Options
  --project <name>                  Application in a workspace with several
  --cwd <path>                      Workspace folder
  --dry-run                         Show what would change
  --force                           Replace existing files (add, generate)
  --path <folder>                   Target folder, relative to src/app (add, generate)
  --package-manager <name>          npm, pnpm, yarn, or bun
  --skip-install                    Do not install packages
  -y, --yes                         Do not ask (init)
  --charts                          Include @frame-ui-ng/charts (init)
  --no-tokens                       Leave page and Tailwind colors alone (init)
`;

async function main(): Promise<void> {
  const { command, args, options } = parseArgs(process.argv.slice(2));

  switch (command) {
    case 'help':
      return console.log(HELP);
    case 'init': {
      const plan = await runInit(options);
      return plan ? applyPlan(plan, options) : console.log('Cancelled. Nothing was changed.');
    }
    case 'add':
      runAdd(args, options);
      return args.length > 0 && !options.dryRun ? updateStyles(options) : undefined;
    case 'generate':
    case 'g':
      applyPlan(runGenerate(args, options), options);
      return options.dryRun ? undefined : updateStyles(options);
    case 'styles':
      return runStyles(options);
    case 'info':
      return runInfo(args[0], options);
    case 'doctor':
      return runDoctor(options);
    case 'mcp':
      return runMcp(options);
    default:
      throw new Error(`Unknown command "${command}". Run "npx @frame-ui-ng/cli help".`);
  }
}

main().catch((error: unknown) => {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
