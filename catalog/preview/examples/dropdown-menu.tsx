import { useState } from 'react';
import { Button } from '../../../registry/ui/button';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '../../../registry/ui/dropdown-menu';

export function Example() {
  const [pinned, setPinned] = useState(false);
  const [archived, setArchived] = useState(false);
  return (
    <div className="primer-group">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Record actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setPinned(!pinned)} disabled={archived}>
            {pinned ? 'Unpin' : 'Pin'}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setArchived(!archived)}>
            {archived ? 'Restore' : 'Archive'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <small role="status">{archived ? 'Archived' : pinned ? 'Pinned' : 'Active'}</small>
    </div>
  );
}
