import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/Accordion';
import { FAQ_ITEMS } from '@/constants/homeContent';

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
          Common Questions
        </p>
        <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Everything you need to know about exchanging skills, credits, and peer sessions on
          SkillBridge.
        </p>
      </div>

      <Accordion type="single" collapsible className="mt-10 space-y-3">
        {FAQ_ITEMS.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
