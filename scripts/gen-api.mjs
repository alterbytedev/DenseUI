// Writes docs/api.json: the props of every public component, read from the TypeScript types.
// Run: npm run build:api   (`npm run check` fails when the file is out of date)
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { meaning } from "../docs/meanings.mjs";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "registry/alterbyte");
const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !["cx.ts", "saved.ts", "csv.ts", "grid-edit.tsx"].includes(f)).sort();
const INTERNAL = new Set(["densityOf", "usePlace", "niceMax", "formatNumber", "formatAxis", "colored", "cellClass", "cellTitle"]);

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
const program = ts.createProgram(files.map((f) => path.join(dir, f)), config.options);
const checker = program.getTypeChecker();
const ours = (node) => path.resolve(node.getSourceFile().fileName).startsWith(dir + path.sep);
const text = (parts) => ts.displayPartsToString(parts).replace(/\s+/g, " ").trim();
const tidy = (s) => s.replace(/\s+/g, " ").trim();

function propsOf(owner, type, location, defaults = {}) {
  const all = checker.getPropertiesOfType(type);
  const props = all.filter((p) => p.declarations?.some(ours)).map((p) => {
    const decl = p.declarations.find(ours);
    const written = decl.type?.getText();
    return {
      name: p.name,
      type: tidy(written ?? checker.typeToString(checker.getTypeOfSymbolAtLocation(p, location), undefined, ts.TypeFormatFlags.NoTruncation)),
      required: !(p.flags & ts.SymbolFlags.Optional),
      default: defaults[p.name],
      doc: text(p.getDocumentationComment(checker)) || meaning(owner, p.name),
    };
  });
  return { props, more: all.length > props.length };
}

const api = {};
for (const file of files) {
  const source = program.getSourceFile(path.join(dir, file));
  const module = checker.getSymbolAtLocation(source);
  const entries = [];
  for (const symbol of module ? checker.getExportsOfModule(module) : []) {
    const decl = symbol.declarations?.[0];
    if (!decl || INTERNAL.has(symbol.name) || decl.getSourceFile() !== source) continue;
    const doc = text(symbol.getDocumentationComment(checker)) || undefined;
    if (ts.isFunctionDeclaration(decl)) {
      const param = decl.parameters[0];
      const defaults = {};
      if (param && ts.isObjectBindingPattern(param.name)) {
        for (const el of param.name.elements) if (el.initializer) defaults[(el.propertyName ?? el.name).getText()] = tidy(el.initializer.getText());
      }
      entries.push({ name: symbol.name, kind: "function", doc, ...(param ? propsOf(symbol.name, checker.getTypeAtLocation(param), param, defaults) : { props: [], more: false }) });
    } else if (ts.isTypeAliasDeclaration(decl) && !symbol.name.endsWith("Props")) {
      const type = checker.getTypeAtLocation(decl);
      if (!type.isUnion()) entries.push({ name: symbol.name, kind: "type", doc, ...propsOf(symbol.name, type, decl) });
    } else if (ts.isVariableDeclaration(decl) && /^[A-Z][a-z]/.test(symbol.name)) {
      entries.push({ name: symbol.name, kind: "part", doc, props: [], more: true });
    }
  }
  api[file.replace(/\.tsx?$/, "")] = entries;
}
writeFileSync(path.join(root, "docs/api.json"), JSON.stringify(api, null, 1) + "\n");
console.log(`docs/api.json: ${Object.values(api).flat().length} exports from ${files.length} files`);
