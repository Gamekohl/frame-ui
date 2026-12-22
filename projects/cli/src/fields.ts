const TYPES = [
  'text',
  'email',
  'password',
  'url',
  'tel',
  'number',
  'textarea',
  'select',
  'checkbox',
  'switch',
  'date',
] as const;

export type FieldType = (typeof TYPES)[number];

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  options: string[];
  required: boolean;
}

export function parseFields(input: string | undefined): Field[] {
  if (!input?.trim()) {
    throw new Error(
      'Pass the fields, for example --fields "name,email:email,plan:select:free/pro,birthday:date:optional".',
    );
  }

  const fields = input.split(',').map((part) => parseField(part.trim()));
  const duplicate = fields.find((field, index) => fields.findIndex((other) => other.name === field.name) !== index);

  if (duplicate) {
    throw new Error(`The field "${duplicate.name}" is listed twice.`);
  }

  return fields;
}

function parseField(text: string): Field {
  const [name, ...rest] = text.split(':').map((part) => part.trim());

  if (!/^[a-z]\w*$/i.test(name)) {
    throw new Error(`"${name}" is not a valid field name. Use letters and digits, e.g. firstName.`);
  }

  const optional = rest.at(-1) === 'optional';
  const [type = 'text', options = '', ...extra] = optional ? rest.slice(0, -1) : rest;

  if (!TYPES.includes(type as FieldType)) {
    throw new Error(`Unknown type "${type}" for ${name}. Available: ${TYPES.join(', ')}.`);
  }

  const choices = options.split('/').filter(Boolean);

  if ((type === 'select') !== choices.length > 0 || extra.length > 0 || /['\\`\r\n<>{}@]/.test(options)) {
    throw new Error(
      type === 'select'
        ? `${name} needs plain options, for example ${name}:select:open/closed.`
        : `Cannot read "${text}". Use name:type or name:type:optional.`,
    );
  }

  return { name, label: labelOf(name), type: type as FieldType, options: choices, required: !optional };
}

/** `firstName`, `first-name`, and `first_name` become `First name`. */
export function labelOf(name: string): string {
  const text = words(name).join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function kebabCase(name: string): string {
  return words(name).join('-');
}

export function pascalCase(name: string): string {
  return words(name).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('');
}

function words(name: string): string[] {
  return name.replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase().split(/[\s_-]+/).filter(Boolean);
}
