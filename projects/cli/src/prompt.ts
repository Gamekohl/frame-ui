import { on } from 'node:events';
import { stdin as input, stdout as output } from 'node:process';
import readline from 'node:readline';

export interface PromptChoice<T extends string> {
  value: T;
  label: string;
  description?: string;
  /** Letter that selects the choice. */
  key?: string;
}

interface Keypress {
  name?: string;
  ctrl?: boolean;
  sequence?: string;
}

const colorEnabled = output.isTTY && !process.env['NO_COLOR'];
const ansi = {
  bold: (text: string) => color('1', text),
  cyan: (text: string) => color('36', text),
  dim: (text: string) => color('2', text),
  green: (text: string) => color('32', text),
};

export class PromptSession {
  private renderedLines = 0;
  private rawModeEnabled = false;
  private inputResumed = false;

  async select<T extends string>(
    question: string,
    choices: Array<PromptChoice<T>>,
    defaultValue: T,
  ): Promise<T> {
    if (choices.length === 0) {
      throw new Error('Prompt requires at least one choice.');
    }

    let selectedIndex = choices.findIndex(
      (choice) => choice.value === defaultValue,
    );
    selectedIndex = selectedIndex >= 0 ? selectedIndex : 0;

    this.startKeypressInput();

    try {
      this.renderChoices(question, choices, selectedIndex);

      // Keeps every key, also when several arrive at once.
      for await (const [, key] of on(input, 'keypress') as AsyncIterable<[string, Keypress]>) {
        if (key.ctrl && key.name === 'c') {
          throw new Error('Prompt cancelled.');
        }

        if (key.name === 'up' || key.sequence === 'k') {
          selectedIndex = wrapIndex(selectedIndex - 1, choices.length);
        } else if (key.name === 'down' || key.sequence === 'j') {
          selectedIndex = wrapIndex(selectedIndex + 1, choices.length);
        } else if (isNumberKey(key)) {
          const numberIndex = Number.parseInt(key.sequence ?? '', 10) - 1;
          selectedIndex = choices[numberIndex] ? numberIndex : selectedIndex;
        } else if (key.name === 'return' || key.name === 'enter') {
          break;
        } else {
          const letterIndex = choices.findIndex((choice) => choice.key && choice.key === key.name);
          selectedIndex = letterIndex >= 0 ? letterIndex : selectedIndex;
        }

        this.renderChoices(question, choices, selectedIndex);
      }

      this.renderFinalSelection(question, choices[selectedIndex].label);
      return choices[selectedIndex].value;
    } finally {
      this.stopKeypressInput();
    }
  }

  async confirm(question: string, defaultValue: boolean): Promise<boolean> {
    return (
      (await this.select(
        question,
        [
          {
            value: 'yes',
            label: 'Yes',
            description: 'Apply the planned changes.',
            key: 'y',
          },
          {
            value: 'no',
            label: 'No',
            description: 'Leave files unchanged.',
            key: 'n',
          },
        ],
        defaultValue ? 'yes' : 'no',
      )) === 'yes'
    );
  }

  close(): void {
    this.stopKeypressInput();
    this.clearRenderedPrompt();
  }

  private startKeypressInput(): void {
    readline.emitKeypressEvents(input);
    input.resume();
    this.inputResumed = true;

    if (input.isTTY && !this.rawModeEnabled) {
      input.setRawMode(true);
      this.rawModeEnabled = true;
    }
  }

  private stopKeypressInput(): void {
    if (input.isTTY && this.rawModeEnabled) {
      input.setRawMode(false);
      this.rawModeEnabled = false;
    }

    if (this.inputResumed) {
      input.pause();
      this.inputResumed = false;
    }
  }

  private renderChoices<T extends string>(
    question: string,
    choices: Array<PromptChoice<T>>,
    selectedIndex: number,
  ): void {
    this.clearRenderedPrompt();

    const lines = [
      '',
      `${ansi.cyan('?')} ${ansi.bold(question)}`,
      ...choices.map((choice, index) => {
        const selected = index === selectedIndex;
        const marker = selected ? ansi.green('>') : ' ';
        const label = selected ? ansi.green(choice.label) : choice.label;
        const description = choice.description
          ? ` ${ansi.dim(choice.description)}`
          : '';

        return `  ${marker} ${label}${description}`;
      }),
      `  ${ansi.dim('Use arrow keys to move, Enter to select.')}`,
    ];

    output.write(`${lines.join('\n')}\n`);
    this.renderedLines = lines.length;
  }

  private renderFinalSelection(question: string, label: string): void {
    this.clearRenderedPrompt();
    output.write(`${ansi.green('✓')} ${question} ${ansi.green(label)}\n`);
  }

  private clearRenderedPrompt(): void {
    if (this.renderedLines === 0) {
      return;
    }

    output.write(`\x1b[${this.renderedLines}A\x1b[0J`);
    this.renderedLines = 0;
  }
}

function color(code: string, text: string): string {
  return colorEnabled ? `\x1b[${code}m${text}\x1b[0m` : text;
}

function wrapIndex(index: number, length: number): number {
  return (index + length) % length;
}

function isNumberKey(key: Keypress): boolean {
  if (!key.sequence || key.sequence.length !== 1) {
    return false;
  }

  const value = Number.parseInt(key.sequence, 10);
  return Number.isInteger(value) && value > 0;
}
