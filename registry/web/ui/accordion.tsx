"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive, AccordionHeader, AccordionItem as ItemPrimitive, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"

import { ChevronDownIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive>) {
  return <AccordionPrimitive {...props} className={cn("text-sm", className as string)} />
}

type AccordionItemProps = { value: string; title: React.ReactNode; className?: string; children: React.ReactNode }

function AccordionItem({ value, title, className, children }: AccordionItemProps) {
  return (
    <ItemPrimitive value={value} className={cn("not-first:border-t not-first:border-border", className)}>
      <AccordionHeader>
        <AccordionTrigger className="group/accordion flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 text-left text-sm font-semibold outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring">
          {title}
          <Icon icon={ChevronDownIcon} className="transition-transform group-aria-expanded/accordion:rotate-180 motion-reduce:transition-none" />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel className="text-muted-foreground"><div className="pb-4">{children}</div></AccordionPanel>
    </ItemPrimitive>
  )
}

export { Accordion, AccordionItem, type AccordionItemProps }
