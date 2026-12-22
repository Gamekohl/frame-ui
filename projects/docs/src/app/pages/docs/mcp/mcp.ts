import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';

@Component({
  selector: 'app-mcp-page',
  imports: [DocsCodeBlockComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mcp.html',
})
export class McpPage {
  protected readonly claudeCode = `claude mcp add frame-ui -- npx -y @frame-ui-ng/cli mcp`;

  protected readonly configCode = `{
  "mcpServers": {
    "frame-ui": {
      "command": "npx",
      "args": ["-y", "@frame-ui-ng/cli", "mcp"]
    }
  }
}`;

  protected readonly vsCodeCode = `{
  "servers": {
    "frame-ui": {
      "command": "npx",
      "args": ["-y", "@frame-ui-ng/cli", "mcp", "--cwd", "\${workspaceFolder}"]
    }
  }
}`;

  protected readonly tools = [
    {
      name: 'list_components',
      description: 'All components and charts that are installed in the project.',
    },
    {
      name: 'get_component',
      description: 'Import, selectors, inputs, outputs, and an example of one component.',
    },
    { name: 'list_blocks', description: 'The ready-made screens with a short description.' },
    { name: 'get_block', description: 'The full code of one screen.' },
  ];
}
