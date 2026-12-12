import { useState } from 'react';
import { Button } from '../../../registry/ui/button';
import { Input } from '../../../registry/ui/input';
import {
  Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose,
} from '../../../registry/ui/dialog';

export function Example() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Project expenses');
  return (
    <div className="primer-group">
      <strong>{name}</strong>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button variant="outline">Rename view</Button></DialogTrigger>
        <DialogContent>
          <DialogTitle>Rename view</DialogTitle>
          <DialogDescription>Choose a name for the sidebar.</DialogDescription>
          <form className="primer-group" onSubmit={event => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get('name')).trim());
            setOpen(false);
          }}>
            <label className="primer-field">
              View name
              <Input name="name" defaultValue={name} required pattern=".*\S.*" />
            </label>
            <div className="primer-toolbar">
              <Button type="submit">Save name</Button>
              <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
