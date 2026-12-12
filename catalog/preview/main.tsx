import { createRoot } from 'react-dom/client';
import { Example as Button } from './examples/button';
import { Example as Input } from './examples/input';
import { Example as Select } from './examples/select';
import { Example as Dialog } from './examples/dialog';
import { Example as Popover } from './examples/popover';
import { Example as DropdownMenu } from './examples/dropdown-menu';
import { Example as CommandPalette } from './examples/command-palette';
import { Example as DataTable } from './examples/data-table';
import { Example as Workspace } from './examples/workspace';
import '../../registry/ui/foundation.css';
import './preview.css';

const params = new URLSearchParams(location.search);
const theme = params.get('theme');
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.primerTheme = theme;

const component = params.get('component') || 'workspace';
const state = params.get('state') || 'default';
const size = params.get('size');
const variant = params.get('variant');
const examples = {
  button: <Button
    variant={variant === 'outline' || variant === 'secondary' || variant === 'ghost'
      || variant === 'link' || variant === 'destructive' ? variant : 'default'}
    size={size === 'small' || size === 'large' ? size : 'base'}
    disabled={state === 'disabled'} loading={state === 'loading'} />,
  input: <Input state={state} />,
  select: <Select disabled={state === 'disabled'} />,
  dialog: <Dialog />,
  popover: <Popover />,
  'dropdown-menu': <DropdownMenu />,
  'command-palette': <CommandPalette />,
  'data-table': <DataTable empty={state === 'empty'} />,
  workspace: <Workspace />,
};

const root = createRoot(document.getElementById('root')!);
if (!Object.hasOwn(examples, component)) {
  root.render(<p>Unknown Primer component</p>);
} else if (component === 'workspace') {
  root.render(examples.workspace);
} else {
  document.title = component + ' · Primer preview';
  root.render(
    <main className="stage" data-example={component} aria-label={component + ' example'}>
      {examples[component as keyof typeof examples]}
    </main>,
  );
}
