import { Facts, H2, List, P } from "../ui"
import { VisitsSwitch } from "../visits"

export const UPDATED = "December 31, 2026"
const MAIL = "support@clinikapi.com", Mail = () => <a className="font-semibold text-accent-foreground hover:underline" href={`mailto:${MAIL}`}>{MAIL}</a>
const text = "max-w-[68ch] text-base/6.5 text-pretty"
export default function Privacy() {
  return <>
    <P>{`Last updated ${UPDATED}.`}</P>
    <H2>Who we are</H2>
    <P>OpenSal UI is made by Bettar Platforms, Inc., a company incorporated in Delaware, United States, with its registered office at 8 The Green, Suite B, Dover, DE 19901, United States. “We” on this page means Bettar Platforms, Inc. We are the data controller for what this page describes.</P>
    <p className={text}>Write to <Mail /> about anything on this page, or by post to the address above.</p>
    <H2>What this page covers</H2>
    <P>This page is about the website opensal.dev, the MCP server at mcp.opensal.dev and the install tool. It is not about apps that other people build with the components. Whoever runs such an app decides what it collects, and should have a policy of their own.</P>
    <H2>Your choice</H2>
    <P>We count visits only if you allow it. Before you answer, and if you say no, no counting tool is loaded and no tracking cookie is set. The whole site works either way. You can change your mind here at any time.</P>
    <VisitsSwitch />
    <P>{"If your browser sends Global Privacy Control or Do Not Track, we take that as a no and don't ask."}</P>
    <H2>What we collect if you allow it</H2>
    <List items={[
      "Pages: which ones you open, when, for how long, and the site or search that brought you here.",
      "Clicks: what you press, such as a link or a copy button.",
      "Recordings: how a page looked as you moved, scrolled and clicked. Whatever you type, and any place the page repeats it, is hidden before it leaves your browser.",
      "Your device: browser, operating system, screen size, language and time zone.",
      "A rough place, such as a city or country, worked out from your internet address. The address itself is then thrown away, not stored with your visit.",
      "A random number that tells one browser from another. There is no account here, so it isn't tied to your name or email.",
    ]} />
    <P>We use it to see which pages help people, find what is broken or confusing, and decide what to build next. We don't use it for advertising, we don't sell it, and we don't share it with advertisers.</P>
    <H2>What stays on your device</H2>
    <Facts head={["Name", "What it is for"]} columns="md:grid-cols-[230px_minmax(0,1fr)]" rows={[
      { name: "cookies", cells: ["Your answer to the question, kept for 180 days so we don't ask on every page."] },
      { name: "theme, colors, typeface, pm, motion", cells: ["How you like the site: light or dark, its look, your package manager, and whether things move. They stay in your browser and are never sent to us."] },
      { name: "names with ph_ in them", cells: ["Only if you allow counting: a cookie and browser storage with the random number and the current visit. The cookie lasts up to 180 days. Saying no removes them."] },
    ]} />
    <H2>What happens without counting</H2>
    <P>Every website receives an internet address and a few details about the browser with each request. Our host, Cloudflare, uses them to deliver the pages and to stop abuse. We keep no log of our own.</P>
    <H2>The MCP server and the install tool</H2>
    <P>The MCP server answers questions about the library. It takes no account and no key, and we don't store or log what is asked. It counts requests per internet address for a short time in memory, to stop abuse.</P>
    <P>The install tool, `npx @opensal/ui@latest`, sends us nothing about you or your project. npm delivers it, and GitHub hosts the code. What they collect is in their own policies.</P>
    <P>Never put a real patient's details into a question to any of these. They don't need them, and every person on this site is made up.</P>
    <H2>Who handles it for us</H2>
    <Facts head={["Company", "What it does"]} rows={[
      { name: <span className="font-sans text-base/6">PostHog</span>, cells: ["Stores and shows the counted visits and recordings, on servers in the European Union. Only used if you allow it."] },
      { name: <span className="font-sans text-base/6">Cloudflare</span>, cells: ["Hosts the website and the MCP server, close to wherever you are."] },
    ]} />
    <P>We may also have to share information when the law requires it, or if the project or the company moves to a new owner. We are in the United States, so our team can see the counted visits from there.</P>
    <H2>How long we keep it</H2>
    <List items={["Recordings: 30 days.", "Counted visits: until the time our PostHog plan sets runs out, which is never more than seven years. You can ask us to delete yours sooner.", "Email you send us: as long as we need it to answer you, and to keep a record where the law asks for one."]} />
    <H2>Your rights</H2>
    <P>Wherever you live, you can ask what we have about you, and ask us to correct it, delete it, give you a copy, or stop using it. Saying no above stops new counting at once. It doesn't undo what was counted while you allowed it, so ask us if you want that gone.</P>
    <P>We don't know who you are from a visit, so tell us roughly when you came and from which place, or send the random number from the ph_ cookie. We answer within one month.</P>
    <H2>In the EU and the UK</H2>
    <P>We rely on your consent to count visits, and you can take it back at any time. For delivering the site and stopping abuse, and for answering email, we rely on our legitimate interests in running it safely. You can object to that, and you can complain to your national data protection authority.</P>
    <H2>In Africa</H2>
    <P>In Nigeria, the Nigeria Data Protection Act 2023 applies, and Bettar Platforms, Inc. is registered with the Nigeria Data Protection Commission. You can complain to the Commission at ndpc.gov.ng. We give everyone elsewhere in Africa the same rights, and any stronger right in your own law is yours too.</P>
    <H2>In Canada</H2>
    <P>We ask for your consent before we count a visit, and you can withdraw it. What is counted is handled outside Canada, in the European Union and the United States, under the laws there. You can complain to the Office of the Privacy Commissioner of Canada at priv.gc.ca.</P>
    <H2>In the United States</H2>
    <P>Several states give you the right to know, correct, delete and take a copy of what is held about you. We don't sell or share personal information for advertising, and nothing changes for you if you use a right. We follow Global Privacy Control.</P>
    <H2>Children</H2>
    <P>This site is for people who build software. It isn't meant for children under 13, and we don't knowingly collect anything from them. If you think a child sent us something, write to us and we will delete it.</P>
    <H2>Changes</H2>
    <P>When this page changes, the date at the top changes with it. If we ever want to collect more than you agreed to, we ask again first.</P>
    <H2>Contact</H2>
    <p className={text}><Mail /></p>
    <P>Bettar Platforms, Inc., 8 The Green, Suite B, Dover, DE 19901, United States</P>
  </>
}
