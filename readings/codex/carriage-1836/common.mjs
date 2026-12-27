import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
export const root = fileURLToPath(new URL('../../../', import.meta.url));
export const folder = root+'machines/carriage-1836/';
export const source = root+'readings/claude/';
export const model = JSON.parse(fs.readFileSync(source+'model.json'));
export function save(file, value) {
  fs.writeFileSync(new URL(file,import.meta.url), JSON.stringify(value,null,2)+'\n');
}
export const round = x=>+x.toFixed(5);
export const range = a=>[round(Math.min(...a)),round(Math.max(...a))];
