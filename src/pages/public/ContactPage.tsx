import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';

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

  // There is no delivery endpoint yet, so be upfront that nothing was sent.
  function onSubmit(values: ContactFormValues) {
    toast(`Thanks, ${values.name}`, {
      description: 'This form does not send messages yet, so this one was not delivered',
    });
    reset();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-balance text-ink-strong sm:text-[2.75rem] sm:tracking-[-0.02em]">
          Contact SkillBridge
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
          Have feedback on categories, features or community guidelines? Send us a note
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-10 space-y-5 rounded-2xl border border-ink-strong/8 bg-paper-card p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact-name">Your name</Label>
            <Input
              id="contact-name"
              placeholder="Alex Morgan"
              className="mt-1.5"
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          <div>
            <Label htmlFor="contact-email">Email address</Label>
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
          <Label htmlFor="contact-topic">Subject</Label>
          <Input
            id="contact-topic"
            placeholder="Category suggestion or platform question"
            className="mt-1.5"
            {...register('topic')}
          />
          {errors.topic && <p className="mt-1 text-xs text-rose-600">{errors.topic.message}</p>}
        </div>

        <div>
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="Share your feedback or question"
            className="mt-1.5"
            {...register('message')}
          />
          {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-faint">Message delivery is not switched on yet</p>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            Send message
          </Button>
        </div>
      </form>
    </div>
  );
}
