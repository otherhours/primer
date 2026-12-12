import { useState } from 'react';
import { Button } from '../../../registry/ui/button';
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '../../../registry/ui/popover';

export function Example() {
  // Keep the portal inside the same themed subtree as the trigger.
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setHost}>
      <Popover>
        <PopoverTrigger asChild><Button variant="outline">View details</Button></PopoverTrigger>
        <PopoverContent aria-label="View details" container={host}>
          <div className="primer-group">
            <strong>Project expenses</strong>
            <p>12 records · Past month</p>
            <PopoverClose asChild><Button variant="secondary">Done</Button></PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
