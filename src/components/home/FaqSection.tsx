import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/Accordion';
import { FAQ_ITEMS } from '@/constants/homeContent';
import { SectionHeading } from './SectionHeading';

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-ink-strong/8">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
        <div className="lg:col-span-4">
          <SectionHeading
            title="Frequently asked questions"
            description="Skills, credits and sessions, answered"
          />
        </div>

        <Accordion type="single" collapsible className="lg:col-span-7 lg:col-start-6">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="rounded-none border-0 border-b border-ink-strong/10 bg-transparent px-0 data-[state=open]:border-ink-strong/10 data-[state=open]:bg-transparent"
            >
              <AccordionTrigger className="py-5 font-medium text-ink-strong hover:text-indigo-700 [&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:stroke-[1.5] [&>svg]:text-ink-faint">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl text-[15px] text-ink-soft">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
