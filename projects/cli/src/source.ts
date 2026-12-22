import ts from 'typescript';

export function parseSource(text: string): ts.SourceFile {
  return ts.createSourceFile('file.ts', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

export function addNamedImport(text: string, name: string, from: string): string {
  const source = parseSource(text);
  const imports = source.statements.filter(ts.isImportDeclaration);

  for (const statement of imports) {
    const bindings = statement.importClause?.namedBindings;

    if (
      (statement.moduleSpecifier as ts.StringLiteral).text !== from ||
      ts.isTypeOnlyImportDeclaration(statement.importClause ?? statement) ||
      !bindings ||
      !ts.isNamedImports(bindings)
    ) {
      continue;
    }

    if (bindings.elements.some((element) => element.name.text === name)) {
      return text;
    }

    const last = bindings.elements.at(-1);
    return last
      ? insert(text, last.getEnd(), `, ${name}`)
      : insert(text, bindings.getStart(source) + 1, ` ${name} `);
  }

  const quote = imports[0]?.moduleSpecifier.getText(source)[0] ?? "'";
  const line = `import { ${name} } from ${quote}${from}${quote};`;
  const last = imports.at(-1);

  return last ? insert(text, last.getEnd(), `\n${line}`) : `${line}\n\n${text}`;
}

/** Adds an entry to an array property such as `providers` or `imports`, creating it if needed. */
export function addToArrayProperty(
  text: string,
  object: ts.ObjectLiteralExpression,
  property: string,
  entry: string,
): string {
  const existing = findProperty(object, property);

  if (existing && !ts.isArrayLiteralExpression(existing.initializer)) {
    throw new Error(`Cannot add ${entry}: "${property}" is not a plain array.`);
  }

  if (!existing) {
    const last = object.properties.at(-1);
    const indent = last ? indentOf(text, last.getStart()) : '  ';
    const at = last ? last.getEnd() : object.getStart() + 1;
    const tail = last && object.properties.hasTrailingComma ? '' : last ? '' : ',';
    return insert(text, at, `${last ? ',' : ''}\n${indent}${property}: [${entry}]${tail}`);
  }

  const array = existing.initializer as ts.ArrayLiteralExpression;
  const last = array.elements.at(-1);

  if (!last) {
    return insert(text, array.getStart() + 1, entry);
  }

  const multiline = text.slice(array.getStart(), array.elements[0].getStart()).includes('\n');
  return insert(
    text,
    last.getEnd(),
    multiline ? `,\n${indentOf(text, array.elements[0].getStart())}${entry}` : `, ${entry}`,
  );
}

/** Object literals that hold application-wide providers. */
export function findProvidersObject(source: ts.SourceFile): ts.ObjectLiteralExpression | undefined {
  return findNode(source, (node): node is ts.ObjectLiteralExpression => {
    if (!ts.isObjectLiteralExpression(node)) {
      return false;
    }

    const parent = node.parent;

    if (ts.isVariableDeclaration(parent)) {
      return /ApplicationConfig/.test(parent.type?.getText(source) ?? '');
    }

    return (
      ts.isCallExpression(parent) &&
      ['NgModule', 'bootstrapApplication'].includes(parent.expression.getText(source))
    );
  });
}

export function findProperty(
  object: ts.ObjectLiteralExpression,
  name: string,
): ts.PropertyAssignment | undefined {
  return object.properties.find(
    (property): property is ts.PropertyAssignment =>
      ts.isPropertyAssignment(property) && property.name.getText() === name,
  );
}

export function findNode<T extends ts.Node>(
  root: ts.Node,
  matches: (node: ts.Node) => node is T,
): T | undefined {
  return matches(root)
    ? root
    : ts.forEachChild(root, (child) => findNode(child, matches));
}

function insert(text: string, at: number, value: string): string {
  return text.slice(0, at) + value + text.slice(at);
}

function indentOf(text: string, position: number): string {
  const line = text.slice(text.lastIndexOf('\n', position - 1) + 1, position);
  return line.match(/^\s*/)![0];
}
