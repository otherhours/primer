import { useState, type ComponentProps } from 'react';
import { Button } from '../../../registry/ui/button';

type Options = Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'disabled' | 'loading'>;

export function Example(options: Options) {
  const [saved, setSaved] = useState(false);
  const remove = options.variant === 'destructive';
  return (
    <div className="primer-group">
      <Button {...options} onClick={() => setSaved(true)}>
        {remove ? 'Delete view' : 'Save view'}
      </Button>
      <small role="status" className="primer-subdued">
        {options.loading ? 'Working…' : options.disabled ? 'No view selected'
          : saved ? (remove ? 'View deleted' : 'View saved') : 'Changes stay in this preview'}
      </small>
    </div>
  );
}
