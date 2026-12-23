import { useState } from 'react';
import { Button } from '../../../../../registry/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../../../registry/ui/dropdown-menu';
import '../component-pages.css';

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 6 4.5 4.5L12.5 6" />
    </svg>
  );
}

export function DropdownMenuFocusDemo() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [pinned, setPinned] = useState(false);
  const [archived, setArchived] = useState(false);
  const [lastAction, setLastAction] = useState('Active');

  return (
    <div className="cmp-demo-stack">
      <div ref={setHost} className="cmp-overlay-host" />
      <div className="cmp-demo-row">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Record actions
              <ChevronIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent container={host}>
            <DropdownMenuItem
              disabled={archived}
              onSelect={() => {
                setPinned(prev => {
                  const next = !prev;
                  setLastAction(next ? 'Pinned' : 'Active');
                  return next;
                });
              }}
            >
              {pinned ? 'Unpin' : 'Pin'}
            </DropdownMenuItem>
            <DropdownMenuItem disabled onSelect={() => {}}>
              Share (unavailable)
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLastAction('Duplicated')}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setArchived(prev => {
                  const next = !prev;
                  setLastAction(next ? 'Archived' : 'Restored');
                  return next;
                });
              }}
            >
              {archived ? 'Restore' : 'Archive'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="cmp-demo-status" role="status">
          State: {lastAction}{archived ? ' (Pin disabled)' : ''}
        </span>
      </div>
    </div>
  );
}
