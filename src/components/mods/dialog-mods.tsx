import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { ScrollArea } from "../ui/scroll-area";
import { ButtonLoading } from "./button-mods";

type CustomDialogProps =
  | {
      dialogType: "delete";
      isOpen: boolean;
      setIsOpen: (value: boolean) => void;
      isLoading: boolean;
      onDelete: () => void;
      dialogTitle: string;
      dialogDescription: string;
    }
  | {
      dialogType: "confirm";
      isOpen: boolean;
      setIsOpen: (value: boolean) => void;
      isLoading: boolean;
      onConfirm: () => void;
      onConfirmLabel: string;
      dialogTitle: string;
      dialogDescription: string;
    };

export function CustomDialog(props: CustomDialogProps) {
  return (
    <Dialog open={props.isOpen} onOpenChange={props.setIsOpen}>
      <DialogContent
        onInteractOutside={(e) => {
          if (props.isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (props.isLoading) e.preventDefault();
        }}
      >
        <DialogHeader className="space-y-2">
          <DialogTitle>{props.dialogTitle}</DialogTitle>
          <DialogDescription>{props.dialogDescription}</DialogDescription>
        </DialogHeader>

        {props.dialogType === "confirm" ? (
          <DialogFooter>
            {props.isLoading ? (
              <ButtonLoading label={props.onConfirmLabel}></ButtonLoading>
            ) : (
              <>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant={"default"}
                  type="button"
                  onClick={props.onConfirm}
                >
                  {props.onConfirmLabel}
                </Button>
              </>
            )}
          </DialogFooter>
        ) : (
          <DialogFooter>
            {props.isLoading ? (
              <ButtonLoading label="Delete"></ButtonLoading>
            ) : (
              <>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant={"destructive"}
                  type="button"
                  onClick={props.onDelete}
                >
                  Delete
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Modal({
  isOpen,
  setIsOpen,
  title,
  children,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <ScrollArea className="w-full h-80">{children}</ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
