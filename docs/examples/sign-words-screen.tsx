import { HowManyPicture, LessPainPicture, NeedlePicture, PersonPicture } from "@/components/opensal/main/sign-pictures"
import { SignWordsScreen } from "@/components/opensal/main/sign-words"
import { PEOPLE } from "@/components/opensal/shared/art/people"

const NOTHING = () => undefined

export default function Example() {
  return (
    <SignWordsScreen
      title="Your knee injection" detail="Example Clinic, for Rowan Sample"
      logo={<svg width={40} height={40} viewBox="0 0 36 36" aria-hidden="true"><rect width={36} height={36} rx={9} className="fill-primary" /><path d="M8 12.5h20M8 24h20" strokeWidth={1.5} strokeOpacity={0.45} className="stroke-primary-foreground" /><path d="M7 21l6-3 5 2 5-9 6 4" fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" /></svg>}
      // Words and numbers for the picture only. Use your own approved text.
      parts={[
        { id: "what", hue: "violet", title: "What happens", text: "A thin needle puts a steroid into your left knee. It takes about five minutes.", picture: (width) => <NeedlePicture width={width} label="A knee from the side, with a thin needle going into the space behind the kneecap" /> },
        { id: "help", hue: "green", title: "How it can help", text: "Less swelling and less pain, for weeks or months. For some people it does nothing.", picture: (width) => <LessPainPicture width={width} label="Pain goes down in the first weeks and stays lower for a while" values={[100, 94.7, 81, 52.6, 31.6, 23.2, 23.2, 28.4, 31.6, 33.7, 36.8]} from="Today" to="3 months" /> },
        { id: "wrong", hue: "amber", title: "What can go wrong", text: "Sore for a day or two. Your blood sugar may go up for some days. Rarely, an infection.", picture: (width) => <HowManyPicture width={width} label="Of 20 people, about 4 are sore for a day or two" count={4} note="About 4 in 20 are sore. Example number." /> },
        { id: "no", hue: "blue", title: "You can say no", text: "Exercise, tablets or waiting are other choices. You can change your mind until it is done.", picture: (width) => <PersonPicture width={width} label="A person, thinking it over" picture={PEOPLE.rowan} /> },
      ]}
      signer={{ name: "Rowan Sample", short: "Rowan" }} doctor="Dr. Test" date="28 December 2026" language="English" onLanguage={NOTHING} onReadAloud={NOTHING} onFullPaper={NOTHING}
      helper={{ title: "Need a person?", detail: "Nurse Demo is at the front desk", action: "Call her over", onCall: NOTHING }}
      onBack={NOTHING} onSign={NOTHING} onDecline={NOTHING}
    />
  )
}
