import { CodeBlock, CommandLine } from "@/components/opensal/site/code-block"

const POTASSIUM = `import { Status } from "@/components/opensal/clinical/status"

export function Potassium() {
  return <Status kind="critical" />
}`

export default function Example() {
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-4">
      <CodeBlock label="Potassium" className="w-full" mark={[4]} code={[{ name: "potassium.tsx", code: POTASSIUM }, { name: "sample.ts", code: `export const potassium = 6.2` }]} />
      <CommandLine>npx @opensal/ui@latest add status</CommandLine>
    </div>
  )
}
