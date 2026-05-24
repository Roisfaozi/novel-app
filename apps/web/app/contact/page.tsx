import { Button, Input } from "@app/ui";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - NovelHive",
  description: "Get in touch with the NovelHive team.",
  alternates: {
    canonical: "/contact",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ContactPage() {
  return (
    <div className="container py-12 md:py-24 max-w-2xl mx-auto">
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl mb-4">Contact Us</h1>
          <p className="text-lg text-muted-foreground">
            Have questions, feedback, or need support? We're here to help. Fill out the form below
            and we'll get back to you as soon as possible.
          </p>
        </div>

        <form className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-semibold">
              Name
            </label>
            <Input id="name" type="text" placeholder="Your name" required />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-semibold">
              Email
            </label>
            <Input id="email" type="email" placeholder="you@example.com" required />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="message" className="text-sm font-semibold">
              Message
            </label>
            <textarea
              id="message"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="How can we help you?"
              required
            />
          </div>
          <Button type="button" className="w-full md:w-auto">
            Send Message
          </Button>
        </form>
      </div>
    </div>
  );
}
