// The website parts, as their docs examples show them.
import * as React from "react"

const examples = import.meta.glob<{ default: React.ComponentType }>("../../docs/examples/{code-block,example-frame,on-this-page,page-links,split-button,site-bar,opening-cards,timed-tabs,look-bar,device-frame,library-tile,flow-lines,site-footer,cookie-choice}.tsx", { eager: true })

export function Site() {
  return <main className="flex flex-col gap-10 p-6 text-sm">{Object.entries(examples).map(([path, m]) => { const name = /([^/]+)\.tsx$/.exec(path)![1]; return <section key={name} data-spec={name} className="flex justify-center"><m.default /></section> })}</main>
}
