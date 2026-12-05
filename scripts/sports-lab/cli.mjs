#!/usr/bin/env node
import {register} from 'node:module';
register('./loader.mjs',import.meta.url);
const {main}=await import('./main.mjs');
try{await main(process.argv.slice(2));}catch(error){console.error(`Sports lab: ${error.message}`);if(process.env.SPORTS_LAB_DEBUG)console.error(error.stack);process.exitCode=1;}
