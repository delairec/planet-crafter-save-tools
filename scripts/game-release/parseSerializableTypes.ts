const ATTRIBUTE = /^\[(.+)\]$/;
const TYPE_DECLARATION = /^(?:\w+ )*(?:class|struct) (\w+)(?: : (.+))?/;
const FIELD_DECLARATION = /^((?:(?:public|private|static|const|readonly|event) )*)([^(){}=]+) @?(\w+)(?:;| = )/;
const UNSERIALIZED_MODIFIERS = ['static', 'const', 'readonly', 'event'];

export interface SerializableType {
  name: string;
  baseTypes: string[];
  fields: Record<string, string>;
}

interface Declaration {
  content: string;
  indentation: number;
  attributes: string[];
}

function readDeclarations(source: string): Declaration[] {
  const declarations: Declaration[] = [];
  let attributes: string[] = [];
  for (const line of source.split('\n')) {
    const content = line.trimStart();
    const attribute = ATTRIBUTE.exec(content);
    if (attribute !== null) {
      attributes.push(attribute[1]);
      continue;
    }
    declarations.push({content, indentation: line.length - content.length, attributes});
    attributes = [];
  }
  return declarations;
}

function isSerialized(modifiers: string[], attributes: string[]): boolean {
  return (modifiers.includes('public') || attributes.includes('SerializeField'))
    && !attributes.includes('NonSerialized')
    && !modifiers.some(modifier => UNSERIALIZED_MODIFIERS.includes(modifier));
}

function readSerializedField({content, attributes}: Declaration): Record<string, string> {
  const field = FIELD_DECLARATION.exec(content);
  if (field === null) {
    return {};
  }
  const [, modifiers, type, name] = field;
  return isSerialized(modifiers.split(' '), attributes) ? {[name]: type} : {};
}

export function parseSerializableTypes(source: string): SerializableType[] {
  const serializableTypes: SerializableType[] = [];
  const latestTypeByIndentation = new Map<number, SerializableType>();
  for (const declaration of readDeclarations(source)) {
    const {content, indentation, attributes} = declaration;
    const typeDeclaration = TYPE_DECLARATION.exec(content);
    if (typeDeclaration === null) {
      Object.assign(latestTypeByIndentation.get(indentation - 1)?.fields ?? {}, readSerializedField(declaration));
      continue;
    }
    const [, name, baseTypes] = typeDeclaration;
    const type = {name, baseTypes: baseTypes?.split(', ') ?? [], fields: {}};
    latestTypeByIndentation.set(indentation, type);
    if (attributes.includes('Serializable')) {
      serializableTypes.push(type);
    }
  }
  return serializableTypes;
}
