"use client";

import { ButtonLoading } from "@/components/mods/button-mods";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { customFetch, errorToast, successToast } from "@/lib/utils/clientUtils";
import { ClientEditProfileSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function EditPassword() {
  const [loading, setLoading] = useState(false);

  const editForm = useForm({
    resolver: zodResolver(ClientEditProfileSchema),
    defaultValues: {
      password: "",
    },
  });

  async function onSubmit(values: ClientEditProfileSchema) {
    setLoading(true);
    try {
      const { result } = await customFetch({
        url: "/api/auth/me",
        method: "patch",
        values: values,
      });

      if (result.status === "success") {
        successToast(result.message);
        editForm.reset();
        setLoading(false);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      errorToast((error as Error).message);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-md font-medium">Password</h2>
      <Form {...editForm}>
        <form onSubmit={editForm.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={editForm.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Password"
                    autoComplete="new-password"
                    className="py-5"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="mt-8">
            {loading ? (
              <ButtonLoading
                className="w-full"
                label="Save"
                size={"default"}
              ></ButtonLoading>
            ) : (
              <Button className="w-full" type="submit">
                Save
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
