"use client";

import { ButtonLoading } from "@/components/mods/button-mods";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  ClientAddorDeleteCollaborationSchema,
  ClientAddCommentSchema,
  ClientAddorEditIssueSchema,
  ClientAddOrEditProjectSchema,
} from "@/lib/validators/clientsSchema";
import { UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { capitalize } from "@/lib/utils/clientUtils";
import { Textarea } from "../ui/textarea";
import { CollaboratorOutput } from "@/lib/definitions/types/collaborationsType";
import { ItemActions } from "../ui/item";
import { ScrollArea } from "../ui/scroll-area";
import { RefObject } from "react";
import { CollaboratorCard, EmptyCard } from "./cards/card-server";

export function ProjectAddOrEditForm({
  open,
  setOpen,
  form,
  onSubmit,
  isLoading,
  isAddForm,
  onDelete,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddOrEditProjectSchema>;
  onSubmit: (values: ClientAddOrEditProjectSchema) => void;
  isLoading: boolean;
  isAddForm: boolean;
  onDelete?: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) {
          form.reset();
        }
      }}
    >
      <DialogContent
        onInteractOutside={(e) => {
          if (isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isLoading) e.preventDefault();
        }}
        className="sm:max-w-[425px] space-y-2"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {isAddForm ? "Create a project" : "Edit a project"}
              </DialogTitle>
              <DialogDescription></DialogDescription>
            </DialogHeader>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Project name"
                      className="py-5"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              {isLoading ? (
                <ButtonLoading label="Save"></ButtonLoading>
              ) : (
                <>
                  <DialogClose asChild>
                    {isAddForm ? (
                      <Button variant="outline">Cancel</Button>
                    ) : (
                      <Button variant="destructive" onClick={onDelete}>
                        Delete
                      </Button>
                    )}
                  </DialogClose>
                  <Button type="submit">Save</Button>
                </>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

const priority = ["low", "medium", "high"];
const status = ["open", "in progress", "closed"];

export function IssueAddOrEditForm({
  open,
  setOpen,
  form,
  onSubmit,
  isLoading,
  isAddForm,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddorEditIssueSchema>;
  onSubmit: (values: ClientAddorEditIssueSchema) => void;
  isLoading: boolean;
  isAddForm: boolean;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) {
          form.reset();
        }
      }}
    >
      <DialogContent
        onInteractOutside={(e) => {
          if (isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isLoading) e.preventDefault();
        }}
        className="sm:max-w-[425px] space-y-2 p-2"
      >
        <ScrollArea className="w-full h-80 p-4">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5 px-2.5"
            >
              <DialogHeader>
                <DialogTitle>
                  {isAddForm ? "Create an issue" : "Edit an issue"}
                </DialogTitle>
                <DialogDescription></DialogDescription>
              </DialogHeader>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Issue title"
                        className="py-5"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        className="resize-none h-40"
                        placeholder="Issue description"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div
                className={`mb-10 grid ${
                  isAddForm
                    ? "grid-cols-1"
                    : "max-[375px]:grid-cols-1 grid-cols-2 gap-8"
                }`}
              >
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="">Issue priority</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col"
                        >
                          {priority.map((p) => (
                            <FormItem
                              key={p}
                              className="flex items-center gap-3"
                            >
                              <FormControl>
                                <RadioGroupItem value={p} />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {capitalize(p)}
                              </FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {!isAddForm && (
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="space-y-1">
                        <FormLabel>Issue status</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col"
                          >
                            {status.map((s) => (
                              <FormItem
                                key={s}
                                className="flex items-center gap-3"
                              >
                                <FormControl>
                                  <RadioGroupItem value={s} />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {capitalize(s)}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <DialogFooter>
                {isLoading ? (
                  <ButtonLoading label="Save"></ButtonLoading>
                ) : (
                  <>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">Save</Button>
                  </>
                )}
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export function CommentForm({
  open,
  setOpen,
  form,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddCommentSchema>;
  onSubmit: (values: ClientAddCommentSchema) => void;
  isLoading: boolean;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) {
          form.reset();
        }
      }}
    >
      <DialogContent
        onInteractOutside={(e) => {
          if (isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isLoading) e.preventDefault();
        }}
        className="sm:max-w-[425px] space-y-2"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Post a comment</DialogTitle>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      rows={5}
                      className="resize-none h-40"
                      placeholder="Post your comments..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              {isLoading ? (
                <ButtonLoading label="Post"></ButtonLoading>
              ) : (
                <>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Post</Button>
                </>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export function CollaboratorForm({
  open,
  setOpen,
  form,
  onSubmit,
  isLoading,
  collaborator,
  emailToDelete,
  onDelete,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  form: UseFormReturn<ClientAddorDeleteCollaborationSchema>;
  onSubmit: (values: ClientAddorDeleteCollaborationSchema) => void;
  isLoading: boolean;
  collaborator?: CollaboratorOutput[];
  emailToDelete: RefObject<string | null>;
  onDelete: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) {
          form.reset();
        }
      }}
    >
      <DialogContent
        onInteractOutside={(e) => {
          if (isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isLoading) e.preventDefault();
        }}
        className="sm:max-w-[425px] space-y-2"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Add a collaborator</DialogTitle>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="mb-6">
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Email"
                      className="py-5"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mb-6">
              {isLoading ? (
                <ButtonLoading label="Save"></ButtonLoading>
              ) : (
                <>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save</Button>
                </>
              )}
            </DialogFooter>
            <h4 className="font-semibold">
              Collaborators{" "}
              {collaborator !== undefined && collaborator.length > 0
                ? `(${collaborator.length})`
                : ""}
            </h4>

            <ScrollArea className="h-28 sm:h-40">
              {collaborator !== undefined && collaborator.length > 0 ? (
                collaborator?.map((c) => (
                  <CollaboratorCard key={c.email} collaborator={c}>
                    <ItemActions className="">
                      <Button
                        type="button"
                        size="sm"
                        variant="link"
                        className="text-red-500 p-0"
                        aria-label="Invite"
                        onClick={() => {
                          emailToDelete.current = c.email;
                          onDelete();
                        }}
                      >
                        Delete
                      </Button>
                    </ItemActions>
                  </CollaboratorCard>
                ))
              ) : (
                <EmptyCard variant="collaborators"></EmptyCard>
              )}
            </ScrollArea>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
