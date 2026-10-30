import {createTerminal} from '../src/terminal.mjs';
const ui = createTerminal({color:process.argv.includes('--color') ? 'truecolor' : undefined,unicode:true,columns:Math.min(process.stdout.columns || 64,80)});
console.log(ui.panel('PRIMER / Workspace',['One language. Every surface.','Theme: '+ui.theme]));
console.log(ui.table(['TASK','STATE','DURATION'],[['Build tokens','Ready','24ms'],['Validate contrast','Passed','12ms'],['Check contract','2 warnings','9ms']]));
console.log(ui.status('Tokens generated.','success'));
console.log(ui.status('Deprecated names are still in use.','warning'));
console.log(ui.progress(3,4,{label:'Build'}));
