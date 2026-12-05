import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
// Test-only loader: imports the actual game's TS modules; never copies detectors.
export async function resolve(specifier,context,next) {
  try{return await next(specifier,context);}catch(error){
    if(specifier.startsWith('.')&&!/\.[a-z]+$/i.test(specifier))for(const ext of ['.ts','.tsx','.mjs','.js'])try{return await next(specifier+ext,context);}catch{}
    throw error;
  }
}
export async function load(url,context,next) {
  if(url.startsWith('file:')&&/\.tsx?$/.test(url)) {
    const source=await readFile(fileURLToPath(url),'utf8');
    return {format:'module',shortCircuit:true,source:ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}}).outputText};
  }
  return next(url,context);
}
