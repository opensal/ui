// What to press to bring each health app into the states the design shows. Named the same as in canvas-phone-apps.json.
const press = (name) => (p) => p.getByRole("button", { name }).first().click(), pick = (name) => (p) => p.getByRole("radio", { name }).first().click(), check = (name) => (p) => p.getByRole("checkbox", { name }).first().click(), flip = (n = 0) => (p) => p.getByRole("switch").nth(n).click()
export const STEPS = {
  "healthtoday, meals": [pick("Meals")], "healthtoday, more water": [press(/^Water/)], "healthtoday, medicine taken": [check(/Vitamin D/)],
  "healthsleep, deep only": [press(/^Deep/)], "healthconnect, nothing on": [flip(0), flip(1), flip(3)],
  "stepstoday, monday": [press(/^Mon/)], "stepswalk, paused": [press("Pause")],
  "cycletoday, day 14": [(p) => p.getByRole("button", { name: "Day 14", exact: true }).click()], "cyclelog, saved": [pick("Heavy"), check("Cramps"), press("Save today")], "cyclecalendar, a logged day": [press("19 December")], "cyclecalendar, an estimate": [press("30 December")],
  "dosetoday, very sick": [pick("Very sick"), press("Ask for a refill")], "doselog, last week's spot": [press(/^Left belly/)], "doselog, logged": [press("I took it")], "doseprogress, week 3": [press(/^Week 3,/)], "doseprogress, shared": [press("Share before my visit")],
  "foodtoday, carbs": [press(/^Carbs/)], "foodphoto, more rice": [press("More Rice")], "foodweek, tuesday": [press(/^Tuesday/)],
  "gymtoday, one done": [check(/^Biceps curl/)], "gymset, resting": [press("Set done")], "gymweek, legs, heavier": [press(/^Legs/), pick("Try 11 kg")],
  "classeshome, core, 20 minutes": [pick("20 min"), press(/^Core/)], "classesplay, easier": [(p) => p.getByRole("switch", { name: "Easier version" }).click()], "classesplay, next, paused": [press("Skip"), press("Pause")], "classesplan, one more day": [check("Friday")],
  "trailsfind, step-free": [pick("Step-free")], "trailswalk, next turn, shared": [press("Next turn"), flip()],
  "companionhome, one more": [check("Step outside"), (p) => p.waitForTimeout(900)], "companionmood, stormy": [pick("Stormy"), check("Sleep")], "companionmood, saved": [press("Save")],
  "meditationhome, focus": [pick("Focus")], "meditationsession, rain, no captions": [pick("Rain"), (p) => p.getByRole("switch", { name: "Captions" }).click()], "meditationsleep, rain, 15 minutes": [press(/^Play Rain/), pick("15 min")],
  "yogaclass, next pose": [press("Next pose")], "yogabuild, finished": [press(/^Add Child/)],
  "pharmacyhome, theo": [pick("Theo")], "pharmacyrefill, delivery ordered": [pick(/^Bring it/), press("Order my refill")], "pharmacypickup, picked up": [press("I am here")],
  "clinichome, theo": [pick("Theo")], "cliniccheckin, what to talk about": [press("Yes, all correct"), press("Nothing changed"), check("Sleep")], "cliniccheckin, done": [press("Yes, all correct"), press("Nothing changed"), press("Skip this")], "clinicvideo, in the call": [press("I am ready")],
}
