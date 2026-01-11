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
import { ClientLoginSchema } from "@/lib/validators/clientsSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ButtonLoading } from "../../components/mods/button-mods";

export default function LoginForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const loginForm = useForm({
    resolver: zodResolver(ClientLoginSchema),
    defaultValues: {
      email: "john@example.com",
      password: "halo12345",
    },
  });

  async function onSubmit(values: ClientLoginSchema) {
    setLoading(true);
    try {
      const { result } = await customFetch({
        url: "/api/auth/login",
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
    <Form {...loginForm}>
      <form onSubmit={loginForm.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={loginForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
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
        <FormField
          control={loginForm.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Password"
                  autoComplete="current-password"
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
              label="Login"
              size={"default"}
            ></ButtonLoading>
          ) : (
            <Button className="w-full" type="submit">
              Login
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
