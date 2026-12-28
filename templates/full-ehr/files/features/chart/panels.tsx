"use client"

import type * as React from "react"

import type { Panel } from "./context"
import * as Care from "./panels-care"
import * as Orders from "./panels-orders"
import * as Talk from "./panels-talk"

/** Opens the right panel. To add one: give it a name in context.tsx, and a line here. */
export function ChartPanel({ panel: p }: { panel: Panel }): React.ReactNode {
  switch (p.name) {
    case "act": return <Care.Act />
    case "problem": return <Care.EditProblem problem={p.problem} />
    case "resolve": return <Care.Resolve problem={p.problem} />
    case "allergy": return <Care.EditAllergy allergy={p.allergy} />
    case "history": return <Care.EditHistory />
    case "team-note": return <Care.TeamNote />
    case "team": return <Care.Team />
    case "details": return <Care.EditDetails />
    case "access": return <Care.Opened />
    case "may-know": return <Care.MayKnow />
    case "upload": return <Care.Upload />
    case "document": return <Care.Document document={p.document} />
    case "coverage": return <Care.Coverage />
    case "sign-note": return <Care.SignNote />
    case "addendum": return <Care.Addendum record={p.record} />
    case "template": return <Care.Template />
    case "phrase": return <Care.Phrase />
    case "draft": return <Care.Draft />
    case "summary": return <Care.VisitSummary />
    case "close": return <Care.CloseVisit />
    case "order": return <Orders.Order />
    case "warning": return <Orders.StopAndCheck item={p.item} />
    case "code": return <Orders.WhichProblem order={p.order} />
    case "sign-orders": return <Orders.SignOrders />
    case "sets": return <Orders.OrderSets />
    case "refill": return <Orders.Refill medicine={p.medicine} />
    case "refuse": return <Orders.RefuseRefill medicine={p.medicine} />
    case "dose": return <Orders.Prescribe medicine={p.medicine} />
    case "stop": return <Orders.StopMedicine medicine={p.medicine} />
    case "outside": return <Orders.Outside />
    case "pharmacy": return <Orders.ChoosePharmacy />
    case "vaccine": return <Orders.GiveVaccine />
    case "refer": return <Orders.Refer />
    case "share": return <Talk.Share />
    case "records": return <Talk.AskRecords />
    case "letter": return <Talk.Letter />
    case "handout": return <Talk.Handout />
    case "copy": return <Talk.Copy about={p.about} />
    case "task": return <Talk.Task />
    case "message": return <Talk.Message />
    case "call": return <Talk.Call />
    case "book": return <Talk.Book what={p.what} />
    case "appointment": return <Talk.Appointment appointment={p.appointment} />
    case "form": return <Talk.SendForm />
    case "answers": return <Talk.Answers />
    case "reminder": return <Talk.Reminder />
  }
}
