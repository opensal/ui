"use client"

import { Accordion as BaseAccordion } from "@base-ui/react/accordion"

type AccordionProps = Omit<BaseAccordion.Root.Props<string>, "onValueChange"> & { onValueChange?: (value: string[]) => void }

function Accordion({ onValueChange, ...props }: AccordionProps) {
  return <BaseAccordion.Root data-slot="accordion" onValueChange={(value) => onValueChange?.(value as string[])} {...props} />
}

function AccordionItem(props: BaseAccordion.Item.Props) {
  return <BaseAccordion.Item data-slot="accordion-item" {...props} />
}

function AccordionHeader(props: BaseAccordion.Header.Props) {
  return <BaseAccordion.Header data-slot="accordion-header" {...props} />
}

function AccordionTrigger(props: BaseAccordion.Trigger.Props) {
  return <BaseAccordion.Trigger data-slot="accordion-trigger" {...props} />
}

function AccordionPanel(props: BaseAccordion.Panel.Props) {
  return <BaseAccordion.Panel data-slot="accordion-panel" {...props} />
}

export { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger }
