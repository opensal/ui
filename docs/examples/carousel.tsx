import { Carousel } from "@/components/opensal/ui/carousel"

export default function Example() {
  return (
    <Carousel label="Before your visit" className="w-80">
      {["Bring your medicines", "Arrive 10 minutes early", "Write down your questions"].map((text) => <div key={text} className="flex min-h-36 items-end bg-accent p-5 text-base font-semibold">{text}</div>)}
    </Carousel>
  )
}
