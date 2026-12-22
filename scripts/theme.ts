// Copies engine design templates into site/ without ever replacing an existing file.
// Usage: node scripts/theme.ts init | node scripts/theme.ts generate <name>...
import { constants } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import {
  DESIGN_TEMPLATES,
  STARTER_TEMPLATES,
  type DesignTemplateName,
} from '../src/design/templates.ts';

const engineRoot = path.resolve(import.meta.dirname, '..');
const names = DESIGN_TEMPLATES.map((template) => template.name);

function fail(code: string, message: string, exitCode: number): never {
  console.error(`${code}: ${message}`);
  process.exit(exitCode);
}

function isTemplateName(name: string): name is DesignTemplateName {
  return (names as string[]).includes(name);
}

async function copyTemplate(name: DesignTemplateName, root: string) {
  const template = DESIGN_TEMPLATES.find((item) => item.name === name)!;
  const target = path.join(root, template.target);
  const writeFailed = (error: unknown): never =>
    fail('WRITE_FAILED', `could not write ${template.target}: ${(error as Error).message}`, 1);
  await mkdir(path.dirname(target), { recursive: true }).catch(writeFailed);
  try {
    await copyFile(path.join(engineRoot, template.source), target, constants.COPYFILE_EXCL);
    console.log(`created  ${template.target}`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') writeFailed(error);
    console.log(`exists   ${template.target} (kept)`);
  }
}

async function main(args: string[]) {
  const [command, ...rest] = args;
  let selected: DesignTemplateName[];
  if (command === 'init' && rest.length === 0) {
    selected = STARTER_TEMPLATES;
  } else if (command === 'generate' && rest.length > 0) {
    const unknown = rest.filter((name) => !isTemplateName(name));
    if (unknown.length > 0) {
      fail(
        'UNKNOWN_TEMPLATE',
        `unknown template ${unknown.map((name) => `"${name}"`).join(', ')}; use one of: ${names.join(', ')}`,
        2
      );
    }
    selected = rest as DesignTemplateName[];
  } else {
    fail(
      'USAGE',
      `use "theme:init" or "theme:generate <name>" with one of: ${names.join(', ')}`,
      2
    );
  }
  for (const name of selected) {
    await copyTemplate(name, process.cwd());
  }
}

await main(process.argv.slice(2));
