import { useState } from 'react';
import { Button } from '../../../registry/ui/button';
import { CommandPalette } from '../../../registry/ui/command-palette';

export function Example() {
  const [view, setView] = useState('All records');
  return (
    <div className="primer-group">
      <CommandPalette
        trigger={<Button variant="outline">Commands</Button>}
        commands={['All records', 'Private', 'Starred', 'Archived'].map(label => ({
          id: label, label: 'Show ' + label, keywords: 'view', disabled: label === 'Private',
          onSelect: () => setView(label),
        }))}
      />
      <small role="status">Current view · {view}</small>
    </div>
  );
}
