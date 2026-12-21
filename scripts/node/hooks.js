import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {transformSync} from 'esbuild';

/** @import {LoadFnOutput, ResolveFnOutput} from 'node:module' */

const SOURCE_EXTENSIONS = ['', '.ts', '.js'];

/**
 * @param {string} specifier
 * @param {{parentURL?: string}} context
 * @param {(specifier: string, context: object) => ResolveFnOutput} nextResolve
 * @returns {ResolveFnOutput}
 */
export function resolve(specifier, context, nextResolve) {
  if (!specifier.startsWith('.') || !context.parentURL) {
    return nextResolve(specifier, context);
  }

  for (const extension of SOURCE_EXTENSIONS) {
    const candidate = new URL(specifier + extension, context.parentURL).href;

    if (existsSync(fileURLToPath(candidate))) {
      return nextResolve(candidate, context);
    }
  }

  return nextResolve(specifier, context);
}

/**
 * @param {string} url
 * @param {object} context
 * @param {(url: string, context: object) => LoadFnOutput} nextLoad
 * @returns {LoadFnOutput}
 */
export function load(url, context, nextLoad) {
  if (!url.endsWith('.ts')) {
    return nextLoad(url, context);
  }

  const typeScriptSource = readFileSync(fileURLToPath(url), 'utf8');
  const {code} = transformSync(typeScriptSource, {loader: 'ts', format: 'esm', sourcefile: fileURLToPath(url)});

  return {format: 'module', shortCircuit: true, source: code};
}
