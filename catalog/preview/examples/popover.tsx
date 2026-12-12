import { Button } from '../../../registry/ui/button';
import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from '../../../registry/ui/popover';

export function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline">View details</Button></PopoverTrigger>
      <PopoverContent aria-label="View details">
        <div className="primer-group">
          <strong>Project expenses</strong>
          <p>12 records · Past month</p>
          <PopoverClose asChild><Button variant="secondary">Done</Button></PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
