import { zodResolver } from '@hookform/resolvers/zod';
import { Info, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  topic: z.string().trim().min(3, 'Please enter a short subject'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  function onSubmit(values: ContactFormValues) {
    toast.success(`Thank you, ${values.name}. Your message has been validated.`, {
      description: 'Backend contact delivery will be connected in a later phase.',
    });
    reset();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Support</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Contact SkillBridge
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Have feedback on skill categories, platform features, or community guidelines? Send a note
          below.
        </p>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p>
          <strong>STEP 01 Notice:</strong> This form demonstrates client-side React Hook Form + Zod
          validation. Server-side support ticketing will be added in an upcoming release.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-800">
              Your Name
            </label>
            <Input
              id="contact-name"
              placeholder="Alex Morgan"
              className="mt-1.5"
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-800">
              Email Address
            </label>
            <Input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              className="mt-1.5"
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="contact-topic" className="block text-sm font-semibold text-slate-800">
            Subject
          </label>
          <Input
            id="contact-topic"
            placeholder="Category suggestion or platform question"
            className="mt-1.5"
            {...register('topic')}
          />
          {errors.topic && <p className="mt-1 text-xs text-rose-600">{errors.topic.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-800">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            placeholder="Share your feedback or question..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:border-indigo-600"
            {...register('message')}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" disabled={isSubmitting}>
          <Send className="h-4 w-4" />
          Send Message
        </Button>
      </form>
    </div>
  );
}
