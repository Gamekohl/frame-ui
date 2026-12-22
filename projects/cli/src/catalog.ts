import fs from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { packageFolder, readJson } from './workspace.js';

export interface Member {
  name: string;
  type: string;
  required: boolean;
}

export interface Primitive {
  name: string;
  description: string;
  selector: string;
  exportAs: string;
  inputs: Member[];
  outputs: Member[];
}

/** A service to inject or a function to call. */
export interface Helper {
  name: string;
  description: string;
  /** Public members of a service, or the signature of a function. */
  members: string[];
}

export interface Entry {
  /** Folder name, e.g. `date-picker`. */
  slug: string;
  importPath: string;
  module?: string;
  primitives: Primitive[];
  helpers: Helper[];
  /** Declarations of the types that the API mentions, e.g. `type FrChartCurve = …`. */
  types: string[];
  /** From the docs. Missing in packages that were published without examples. */
  example?: string;
}

/** Reads the API from the installed type definitions, so it always matches the version in use. */
export function readCatalog(cwd: string): Entry[] {
  const components = packageFolder(cwd, '@frame-ui-ng/components');

  if (!components) {
    throw new Error('@frame-ui-ng/components is not installed. Run "npx @frame-ui-ng/cli init" first.');
  }

  const folders = [components, packageFolder(cwd, '@frame-ui-ng/charts')].filter(
    (folder) => folder !== undefined,
  );

  return folders.flatMap((folder) => {
    const { name } = readJson<{ name: string }>(path.join(folder, 'package.json'));
    const prefix = name.slice(1).replace('/', '-');
    const types = path.join(folder, 'types');
    const examplesFile = path.join(folder, 'examples.json');
    const examples = fs.existsSync(examplesFile) ? readJson<Record<string, string>>(examplesFile) : {};
    // Shared by all files, since a component may use the types of another one.
    const declared = new Map<string, string>();

    return fs
      .readdirSync(types)
      .filter((file) => file.startsWith(prefix) && file.endsWith('.d.ts'))
      .map((file) => {
        const entry = file.slice(prefix.length, -'.d.ts'.length).replace(/^-/, '');
        const slug = entry || name.split('/')[1];
        return {
          slug,
          importPath: entry ? `${name}/${entry}` : name,
          example: examples[slug],
          ...readTypes(fs.readFileSync(path.join(types, file), 'utf8'), declared),
        };
      })
      .filter((entry) => entry.primitives.length > 0 || entry.helpers.length > 0)
      .map((entry) => ({ ...entry, types: usedTypes(entry, declared) }));
  });
}

/** Adds the type declarations of the file to `declared`. */
export function readTypes(
  text: string,
  declared: Map<string, string>,
): Pick<Entry, 'module' | 'primitives' | 'helpers'> {
  const source = ts.createSourceFile('types.d.ts', text, ts.ScriptTarget.Latest, true);
  const primitives: Primitive[] = [];
  const helpers: Helper[] = [];
  let module: string | undefined;

  for (const node of source.statements) {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      declared.set(node.name.text, node.getText().replace(/^(export |declare )+/, ''));
    }

    // The other exported functions are used by the components themselves.
    if (ts.isFunctionDeclaration(node) && /^(provideFrameUI|fr[A-Z]\w*)$/.test(node.name?.text ?? '')) {
      const signature = plainType(node).replace(/^export declare function /, '');
      helpers.push({ name: node.name!.text, description: describe(node), members: [signature] });
    }

    if (!ts.isClassDeclaration(node) || !node.name) {
      continue;
    }

    const name = node.name.text;

    if (node.members.some((member) => member.name && nameOf(member.name) === 'ɵprov')) {
      helpers.push({ name, description: describe(node), members: publicMembers(node) });
    }

    for (const member of node.members) {
      if (!ts.isPropertyDeclaration(member) || !member.type || !ts.isTypeReferenceNode(member.type)) {
        continue;
      }

      const declaration = member.type.typeName.getText();
      const args = member.type.typeArguments ?? [];

      if (declaration.endsWith('NgModuleDeclaration')) {
        module = name;
      } else if (/(Directive|Component)Declaration$/.test(declaration)) {
        const forwarded = args[8] ? hostDirectiveMembers(args[8]) : { inputs: [], outputs: [] };
        const selector = literalText(args[1]);

        if (!selector) {
          continue;
        }

        primitives.push({
          name,
          selector,
          exportAs: args[2] && ts.isTupleTypeNode(args[2]) ? args[2].elements.map(literalText).join(', ') : '',
          description: describe(node),
          inputs: [...readMembers(args[3], node), ...forwarded.inputs],
          outputs: [...readMembers(args[4], node), ...forwarded.outputs],
        });
      }
    }
  }

  return { module, primitives, helpers };
}

function describe(node: ts.Node): string {
  return ts.getJSDocCommentsAndTags(node).map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? '').join(' ').replace(/\s+/g, ' ').trim();
}

function publicMembers(node: ts.ClassDeclaration): string[] {
  return node.members
    .filter(
      (member) =>
        member.name &&
        !/^(ng[A-Z]|ɵ)/.test(nameOf(member.name)) &&
        !(ts.getCombinedModifierFlags(member) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)),
    )
    .map((member) => plainType(member).replace(/^readonly /, ''));
}

/** Source text on one line and without the paths of imported types. */
function plainType(node: ts.Node): string {
  return node.getText().replace(/import\("[^"]+"\)\./g, '').replace(/\s+/g, ' ').replace(/;$/, '');
}

function usedTypes({ primitives, helpers }: Pick<Entry, 'primitives' | 'helpers'>, declared: Map<string, string>): string[] {
  const used = new Set<string>();
  const visit = (text: string) => {
    for (const name of text.match(/\w+/g) ?? []) {
      const declaration = declared.get(name);

      if (declaration && !used.has(declaration)) {
        used.add(declaration);
        visit(declaration);
      }
    }
  };

  primitives.flatMap((item) => [...item.inputs, ...item.outputs]).forEach((member) => visit(member.type));
  helpers.flatMap((item) => item.members).forEach(visit);

  return [...used];
}

function readMembers(type: ts.TypeNode | undefined, owner: ts.ClassDeclaration): Member[] {
  if (!type || !ts.isTypeLiteralNode(type)) {
    return [];
  }

  return type.members.filter(ts.isPropertySignature).map((member) => {
    const property = nameOf(member.name);
    let name = property;
    let required = false;

    if (member.type && ts.isTypeLiteralNode(member.type)) {
      for (const detail of member.type.members.filter(ts.isPropertySignature)) {
        if (nameOf(detail.name) === 'alias') name = literalText(detail.type);
        if (nameOf(detail.name) === 'required') required = detail.type?.getText() === 'true';
      }
    } else {
      name = literalText(member.type) || property;
    }

    return { name, required, type: memberType(owner, property) };
  });
}

function hostDirectiveMembers(type: ts.TypeNode): { inputs: Member[]; outputs: Member[] } {
  const result = { inputs: [] as Member[], outputs: [] as Member[] };

  if (!ts.isTupleTypeNode(type)) {
    return result;
  }

  for (const directive of type.elements.filter(ts.isTypeLiteralNode)) {
    for (const part of directive.members.filter(ts.isPropertySignature)) {
      const key = nameOf(part.name);

      if ((key === 'inputs' || key === 'outputs') && part.type && ts.isTypeLiteralNode(part.type)) {
        result[key].push(
          ...part.type.members
            .filter(ts.isPropertySignature)
            .map((member) => ({ name: literalText(member.type), required: false, type: '' })),
        );
      }
    }
  }

  return result;
}

/** `InputSignal<"sm" | "md">` is shown as `"sm" | "md"`. */
function memberType(owner: ts.ClassDeclaration, property: string): string {
  // The change output of a model is not a member of its own.
  const member = [property, property.replace(/Change$/, '')]
    .map((name) => owner.members.find((item) => item.name && nameOf(item.name) === name))
    .find((item) => item !== undefined);

  if (!member || !ts.isPropertyDeclaration(member) || !member.type) {
    return '';
  }

  const type = ts.isTypeReferenceNode(member.type) || ts.isImportTypeNode(member.type) ? (member.type.typeArguments?.[0] ?? member.type) : member.type;

  return plainType(type);
}

function nameOf(name: ts.PropertyName): string {
  return ts.isStringLiteral(name) || ts.isIdentifier(name) ? name.text : name.getText();
}

function literalText(type: ts.TypeNode | undefined): string {
  return type && ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal) ? type.literal.text : '';
}
