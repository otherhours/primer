import {createTerminal} from '../src/terminal.mjs';
const ui = createTerminal({color:process.argv.includes('--color') ? 'truecolor' : undefined,unicode:true,columns:Math.min(process.stdout.columns || 64,80)});
console.log(ui.panel('INKLINE / Workspace',['One language. Every surface.','Theme: '+ui.theme]));
console.log(ui.table(['TASK','STATE','DURATION'],[['Build tokens','Ready','24ms'],['Validate contrast','Passed','12ms'],['Sync Supernova','Not connected','—']]));
console.log(ui.status('Tokens generated.','success'));
console.log(ui.status('Supernova credentials are not configured.','warning'));
console.log(ui.progress(3,4,{label:'Build'}));
