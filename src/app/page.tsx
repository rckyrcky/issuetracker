import { cookies } from "next/headers";
import LoginForm from "./(auth)/login-form";
import SignupForm from "./(auth)/signup-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ToastOnce from "@/components/mods/toast-once";

export default async function Home() {
  const cookie = await cookies();
  const message = cookie.get("message")?.value;

  return (
    <section className="flex flex-col items-center justify-center min-h-[calc(100dvh-2rem)] space-y-8 max-w-[576px] mx-auto">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">IssueTracker</h1>
        <span className="text-sm italic">Tracks your issues effortlessly</span>
      </div>

      <ToastOnce message={message}></ToastOnce>
      <Tabs defaultValue="login" className="w-3/4 space-y-6">
        <TabsList className="mx-auto w-fit px-2 py-6">
          <TabsTrigger className="p-4 cursor-pointer" value="signup">
            Signup
          </TabsTrigger>
          <TabsTrigger className="p-4 cursor-pointer" value="login">
            Login
          </TabsTrigger>
        </TabsList>
        <TabsContent value="signup">
          <SignupForm></SignupForm>
        </TabsContent>
        <TabsContent value="login">
          <LoginForm></LoginForm>
        </TabsContent>
      </Tabs>
    </section>
  );
}
