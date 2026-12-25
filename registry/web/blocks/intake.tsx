"use client"

import * as React from "react"

import { ANSWERS, INTAKE_STEPS, useIntake, type IntakeOptions } from "../../shared/blocks/intake"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input, Textarea } from "../ui/field"
import { SegmentedField } from "../ui/segmented"
import { DoneMark } from "./done"
import { Block, type BlockProps } from "./record-list"

type IntakeProps = Omit<BlockProps, "children" | "onSubmit"> & IntakeOptions

/** A few questions before a visit. "Not sure" is always an answer, and nothing is sent until the person has checked it. */
function Intake({ defaultAnswers, defaultStep, onSubmit, title = "Intake", ...props }: IntakeProps) {
  const f = useIntake({ defaultAnswers, defaultStep, onSubmit }), { answers: a, set, step } = f
  return (
    <Block title={title} {...props}>
      {f.done ? (
        <div role="status" className="flex flex-col gap-3.5 pt-3 pb-1"><DoneMark /><span><b className="text-lg/6 font-semibold">Sent to the clinic</b><br /><span className="text-muted-foreground">{f.doneText}</span></span><Button variant="secondary" className="self-start" onClick={f.restart}>Start again</Button></div>
      ) : (
        <>
          <ol className="grid grid-cols-4 gap-1.5">{INTAKE_STEPS.map((name, i) => <li key={name} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-1.5 text-[13px]/4.5"><span aria-hidden="true" className={cn("h-1 rounded-[2px]", i <= step ? "bg-primary" : "bg-border")} /><span className={cn(i !== step && "text-muted-foreground")}>{name}</span></li>)}</ol>
          {step === 0 && <>
            <Field><FieldLabel>Preferred name</FieldLabel><Input placeholder="What should we call you?" autoComplete="nickname" value={a.preferredName} onValueChange={(preferredName) => set({ preferredName })} /></Field>
            <Field><FieldLabel>Phone</FieldLabel><Input type="tel" autoComplete="tel" className="tabular-nums" value={a.phone} onValueChange={(phone) => set({ phone })} /></Field>
            <p className="text-muted-foreground">Your name and date of birth came from your booking.</p>
          </>}
          {step === 1 && <>
            <SegmentedField label="Do you have any allergies?" options={ANSWERS} value={a.hasAllergies} onValueChange={(hasAllergies) => set({ hasAllergies })} />
            {a.hasAllergies === "yes" && <><Field invalid={!!f.needsAllergy}><FieldLabel>What are you allergic to?</FieldLabel><Input placeholder="For example, penicillin" autoComplete="off" value={a.allergicTo} onValueChange={(allergicTo) => set({ allergicTo })} /><FieldError>{f.needsAllergy}</FieldError></Field><Field><FieldLabel>What happens?</FieldLabel><Input placeholder="For example, hives" autoComplete="off" value={a.reaction} onValueChange={(reaction) => set({ reaction })} /></Field></>}
            {a.hasAllergies === "unsure" && <Alert className="py-3">That is fine. Someone will go through it with you.</Alert>}
          </>}
          {step === 2 && <>
            <SegmentedField label="Do you take any medicines?" options={ANSWERS} value={a.takesMedicines} onValueChange={(takesMedicines) => set({ takesMedicines })} />
            {a.takesMedicines === "yes" && <Field><FieldLabel>List them, with the dose if you know it</FieldLabel><Textarea className="h-25.5" placeholder="Include vitamins and anything you buy yourself" value={a.medicines} onValueChange={(medicines) => set({ medicines })} /></Field>}
          </>}
          {step === 3 && <><b className="font-semibold">Check your answers</b><ul>{f.review.map((r) => <li key={r.question} className="flex items-center gap-3 border-t border-border py-3"><span className="min-w-0 flex-1"><span className="text-muted-foreground">{r.question}</span><br />{r.answer}</span><Button variant="link" size="link" aria-label={`Edit ${r.question.toLowerCase()}`} onClick={() => f.edit(r.step)}>Edit</Button></li>)}</ul></>}
          {f.needsAnswer && <Alert variant="destructive" className="py-3">Choose an answer to go on.</Alert>}
          {f.error && <Alert variant="destructive" title="Not sent." className="py-3">{f.error}</Alert>}
          <div className="flex justify-between gap-2"><Button variant="secondary" disabled={step === 0} onClick={f.back}>Back</Button><Button agentConfirm={f.last ? "Sends these answers to the clinic" : undefined} onClick={f.next}>{f.last ? "Send to clinic" : "Next"}</Button></div>
        </>
      )}
    </Block>
  )
}

export { Intake, type IntakeProps }
