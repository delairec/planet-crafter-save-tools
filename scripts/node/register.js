import {registerHooks} from 'node:module';
import {load, resolve} from './hooks.js';

registerHooks({resolve, load});
