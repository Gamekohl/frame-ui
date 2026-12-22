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

export interface Entry {
  /** Folder name, e.g. `date-picker`. */
  slug: string;
  importPath: string;
  module?: string;
  primitives: Primitive[];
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

    return fs
      .readdirSync(types)
      .filter((file) => file.startsWith(prefix) && file.endsWith('.d.ts'))
      .map((file) => {
        const entry = file.slice(prefix.length, -'.d.ts'.length).replace(/^-/, '');
        return {
          slug: entry || name.split('/')[1],
          importPath: entry ? `${name}/${entry}` : name,
          ...readTypes(fs.readFileSync(path.join(types, file), 'utf8')),
        };
      })
      .filter((entry) => entry.primitives.length > 0);
  });
}

export function readTypes(text: string): Pick<Entry, 'module' | 'primitives'> {
  const source = ts.createSourceFile('types.d.ts', text, ts.ScriptTarget.Latest, true);
  const primitives: Primitive[] = [];
  let module: string | undefined;

  for (const node of source.statements) {
    if (!ts.isClassDeclaration(node) || !node.name) {
      continue;
    }

    const name = node.name.text;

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
          description: ts.getJSDocCommentsAndTags(node).map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? '').join(' ').trim(),
          inputs: [...readMembers(args[3], node), ...forwarded.inputs],
          outputs: [...readMembers(args[4], node), ...forwarded.outputs],
        });
      }
    }
  }

  return { module, primitives };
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

  return type.getText().replace(/import\("[^"]+"\)\./g, '').replace(/\s+/g, ' ');
}

function nameOf(name: ts.PropertyName): string {
  return ts.isStringLiteral(name) || ts.isIdentifier(name) ? name.text : name.getText();
}

function literalText(type: ts.TypeNode | undefined): string {
  return type && ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal) ? type.literal.text : '';
}
