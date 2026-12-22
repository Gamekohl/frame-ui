# FrameUI CLI

Sets up FrameUI in an Angular 22 app and writes the code you would otherwise type by hand.

```sh
npx @frame-ui-ng/cli init
```

The full guide with examples is on [frame-ui.com/docs/cli](https://frame-ui.com/docs/cli).

Install it in the project to use the short name `frame`:

```sh
npm install --save-dev @frame-ui-ng/cli
npx frame doctor
```

## Commands

### `frame init`

Installs the packages, registers `provideFrameUI()`, loads the styles, and connects the Tailwind
colors if the app uses Tailwind CSS 4. Works with standalone and NgModule apps, CSS and Sass. It
replaces FrameUI 1, shows every change first, and can be run again at any time.

```sh
frame init --charts          # with @frame-ui-ng/charts
frame init --yes             # no questions, for scripts
frame init --dry-run         # only show the changes
```

### `frame add`

Copies ready-made screens into the app. The code is yours to change. Without a name it lists all
blocks; previews are on [frame-ui.com/blocks](https://frame-ui.com/blocks). Blocks use Tailwind CSS.
`analytics` also installs `@frame-ui-ng/charts`.

```sh
frame add login signup two-factor
frame add workspace-shell --path admin
```

### `frame generate`

Writes typed, validated, accessible components from a list of fields.

```sh
frame generate form  customers/customer --fields "name,email:email,plan:select:free/pro"
frame generate table customers/customer --fields "name,email:email,plan:select:free/pro"
frame generate modal customers/customer --fields "name,email:email,plan:select:free/pro"
```

| Kind    | What you get                                                                  |
| ------- | ----------------------------------------------------------------------------- |
| `form`  | Reactive form with labels, errors, a typed `submitted` output, and edit mode  |
| `table` | Search, sorting, pagination, and an empty state                               |
| `modal` | The form in a modal, opened with one typed function                           |

With the same fields, a saved modal value fits straight into the table.

Fields are written as `name:type` and are required unless `:optional` follows. Types: `text`
(default), `email`, `password`, `url`, `tel`, `number`, `textarea`, `select` (options separated by
`/`), `checkbox`, `switch`, and `date`.

### `frame styles`

Replaces the full stylesheet with a `frame-ui.css` that loads only the components the app imports.
`add`, `generate`, and `doctor --fix` keep it up to date; for everything else, run it before builds:

```json
"prebuild": "npx @frame-ui-ng/cli styles"
```

It reads the app and the libraries listed in `angular.json`.

### `frame info`

Shows the import, selectors, inputs, outputs, and services of a component, read from the installed
version, and an example. `frame info theme` shows `ThemeService` and `provideFrameUI()`.

```sh
frame info date-picker
```

### `frame doctor`

Checks versions, provider, and styles, and finds templates that use a FrameUI directive without
importing it. Angular does not report those: `<button frButton>` just stays unstyled. It also finds
buttons that lost their `frButton`, directives that do not exist, and CSS variables from FrameUI 1 that were renamed or removed. `--fix`
updates FrameUI 1, solves missing setup and imports, and renames the variables. It exits with an error when it finds a problem, so it can run in CI.

### `frame mcp`

Starts an MCP server, so AI tools can look up the installed components and the blocks. Your tool
starts it for you, for example in Claude Code:

```sh
claude mcp add frame-ui -- npx -y @frame-ui-ng/cli mcp
```

Other tools are covered on [frame-ui.com/docs/mcp](https://frame-ui.com/docs/mcp).

Run `npx @frame-ui-ng/cli help` for all options.
