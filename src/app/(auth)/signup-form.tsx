"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { customFetch, errorToast } from "@/lib/utils/clientUtils";
import { ClientSignupSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ButtonLoading } from "../../components/mods/button-mods";

export default function SignupForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const signupForm = useForm({
    resolver: zodResolver(ClientSignupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: ClientSignupSchema) {
    setLoading(true);
    try {
      const { result } = await customFetch({
        url: "/api/auth/signup",
        method: "post",
        values: values,
      });

      if (result.status === "success") {
        router.replace("/home");
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      errorToast((error as Error).message);
      setLoading(false);
    }
  }

  return (
    <Form {...signupForm}>
      <form onSubmit={signupForm.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={signupForm.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Name"
                  className="py-5"
                  autoComplete="name"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={signupForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="email"
                  placeholder="Email"
                  className="py-5"
                  autoComplete="email"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={signupForm.control}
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
              label="Signup"
              size={"default"}
            ></ButtonLoading>
          ) : (
            <Button className="w-full" type="submit">
              Signup
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
