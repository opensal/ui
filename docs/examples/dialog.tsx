import { Button } from "@/components/opensal/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/opensal/ui/dialog"

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Close note</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave without saving?</DialogTitle>
          <DialogDescription>Your changes to this note will be lost.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="destructive" />}>Leave</DialogClose>
          <DialogClose render={<Button />}>Keep writing</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
