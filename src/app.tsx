import { useState, type FormEvent } from "react"
import { Check, Mail, Send, Sparkles } from "lucide-react"
import { getCaseStudySectionId, getCaseStudySections, site } from "@/data"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, ButtonLink } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ProjectCover } from "@/components/project-cover"
import { SectionHeading } from "@/components/section-heading"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WorldHero, WorldMap } from "@/components/world-map"
import { CaseStudyNavigation } from "@/components/case-study-navigation"
import { VehicleRecoveryCaseStudy } from "@/components/vehicle-recovery-case-study"
import { FuseAiCaseStudy } from "@/components/fuse-ai-case-study"

const projectGroups = [
  { category: "live" as const, title: "Live projects" },
  { category: "concept" as const, title: "Concept exploration projects" },
]

export function HomePage() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div id="top"><SiteHeader /></div>
    <main id="main">
      <WorldHero />
      <WorldMap />
      <section className="container-shell section-block work-section" id="case-studies" aria-labelledby="work-title">
        <div className="section-topline"><SectionHeading title="Selected work" description={site.caseStudiesIntro} id="work-title" /><span className="section-count">01 - 03</span></div>
        {projectGroups.map((group) => <div className="project-group" key={group.category}>
          <h3 className="project-group-title">{group.title}</h3>
          <div className="projects-grid">{site.caseStudies.filter((project) => project.category === group.category).map((project, index) => <Card className="project-card" key={project.slug}>
            <a className="project-cover-link" href={`project.html?slug=${encodeURIComponent(project.slug)}`} aria-label={`View ${project.title} case study`}><ProjectCover project={project} index={index} /></a>
            <CardContent className="project-card-content"><div className="project-card-meta"><span>{String(index + 1).padStart(2, "0")} / Case study</span></div><h3>{project.title}</h3><p>{project.summary}</p><div className="badge-row">{project.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div><a className="project-link" href={`project.html?slug=${encodeURIComponent(project.slug)}`}>Read case study</a></CardContent>
          </Card>)}</div>
        </div>)}
        <div className="project-group" id="explorations">
          <h3 className="project-group-title">Other explorations</h3>
          <div className="explorations-grid">{site.explorations.map((item, index) => {
            const project = { title: item.title, image: "" }
            return <a className="exploration-item" href={item.url} key={item.title}><div className="exploration-cover"><ProjectCover project={project} index={index} square /></div><div className="exploration-label"><span><strong>{item.title}</strong><small>{item.tag}</small></span></div></a>
          })}</div>
        </div>
      </section>
      <section className="container-shell section-block approach-section" id="approach" aria-labelledby="approach-title">
        <div className="section-topline"><SectionHeading title="From the first question to the lasting detail." description="A practical, end-to-end approach to building products people can rely on." id="approach-title" /></div>
        <div className="mt-[2.4rem] grid grid-cols-3 gap-4 max-[680px]:mt-[1.7rem] max-[680px]:grid-cols-1 max-[680px]:gap-3">
          <Card className="border-border/80"><CardContent className="p-[1.3rem]"><span className="font-mono text-[.68rem] text-primary">01</span><h3 className="mt-[1.2rem] font-sans text-[1.02rem] font-bold tracking-[-.035em]">Understand the why</h3><p className={approachText}>Align on the user, the problem, and the outcome before choosing the tools.</p><div className="badge-row mt-4!"><Badge className="text-[.61rem]!">Discovery</Badge><Badge className="text-[.61rem]!">Product thinking</Badge></div></CardContent></Card>
          <Card className="border-border/80"><CardContent className="p-[1.3rem]"><span className="font-mono text-[.68rem] text-primary">02</span><h3 className="mt-[1.2rem] font-sans text-[1.02rem] font-bold tracking-[-.035em]">Build for the real world</h3><p className={approachText}>Connect usable interfaces with dependable APIs and considered system design.</p><div className="badge-row mt-4!"><Badge className="text-[.61rem]!">Full-stack</Badge><Badge className="text-[.61rem]!">Backend systems</Badge></div></CardContent></Card>
          <Card className="border-border/80"><CardContent className="p-[1.3rem]"><span className="font-mono text-[.68rem] text-primary">03</span><h3 className="mt-[1.2rem] font-sans text-[1.02rem] font-bold tracking-[-.035em]">Ship, learn, improve</h3><p className={approachText}>Take ownership through production, listen to feedback, and keep making it better.</p><div className="badge-row mt-4!"><Badge className="text-[.61rem]!">Delivery</Badge><Badge className="text-[.61rem]!">Iteration</Badge></div></CardContent></Card>
        </div>
      </section>
      <ContactSection />
      <section className="container-shell now-section" id="now" aria-labelledby="now-title"><Card className="now-card"><CardContent className="now-content"><div className="now-icon"><Sparkles size={19} /></div><div className="now-copy"><h2 id="now-title">{site.feature.title}</h2><p>{site.feature.text}</p></div><ButtonLink href={site.feature.url} variant="outline">{site.feature.linkLabel}</ButtonLink></CardContent></Card></section>
    </main>
    <SiteFooter />
  </>
}

const approachText = "mt-[.45rem] min-h-14 text-[.79rem] leading-[1.7] text-muted-foreground max-[680px]:min-h-0"
const fieldClass = "w-full rounded-[.55rem] border border-input bg-background px-[.8rem] py-[.7rem] text-[.8rem] text-foreground outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground/70 focus:border-ring focus:ring-[3px] focus:ring-ring/15"

function ContactSection() {
  const [message, setMessage] = useState("")
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()
    const note = String(form.get("message") ?? "").trim()
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`)
    const body = encodeURIComponent(`${note}\n\nFrom: ${name} (${email})`)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
    setMessage("Your email app should open with your message ready to send.")
    event.currentTarget.reset()
  }
  return <section className="container-shell section-block grid grid-cols-[.85fr_1.15fr] items-start gap-16 max-[900px]:grid-cols-2 max-[900px]:gap-8 max-[680px]:grid-cols-1 max-[680px]:gap-[1.6rem]" id="contact" aria-labelledby="contact-title">
    <div className="pt-[.35rem]"><SectionHeading title="Have a good problem to solve?" description="Tell me a little about what you're working on. I'd love to hear from you." id="contact-title" /><a className="mt-6 inline-flex items-center gap-2 text-[.82rem] font-semibold text-accent-foreground underline-offset-4 hover:underline" href={`mailto:${site.email}`}><Mail size={16} /> {site.email}</a></div>
    <Card className="border-border"><CardContent className="p-[1.4rem]"><form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="grid gap-[.4rem]"><label className="text-xs font-semibold" htmlFor="contact-name">Your name</label><input className={fieldClass} id="contact-name" name="name" autoComplete="name" placeholder="Alex Morgan" minLength={2} required /></div>
      <div className="grid gap-[.4rem]"><label className="text-xs font-semibold" htmlFor="contact-email">Email address</label><input className={fieldClass} id="contact-email" name="email" type="email" autoComplete="email" placeholder="alex@company.com" required /></div>
      <div className="grid gap-[.4rem]"><label className="text-xs font-semibold" htmlFor="contact-message">What are you thinking about?</label><textarea className={cn(fieldClass, "min-h-24 resize-y")} id="contact-message" name="message" placeholder="A quick note about your project, idea, or question..." rows={4} minLength={10} required /></div>
      <div className="flex flex-wrap items-center gap-[.8rem]"><Button type="submit">Prepare email <Send size={15} /></Button><span className="text-[.65rem] text-muted-foreground">Opens your email app - no data is stored here.</span></div>
      <p className="flex items-center gap-[.4rem] text-xs text-[hsl(153_50%_35%)] dark:text-[hsl(153_55%_60%)]" role="status" aria-live="polite">{message && <><Check size={15} /> {message}</>}</p>
    </form></CardContent></Card>
  </section>
}

export function ProjectPage() {
  const slug = new URLSearchParams(window.location.search).get("slug")
  const project = site.caseStudies.find((item) => item.slug === slug)
  const sections = getCaseStudySections(project?.sections)
  const title = project ? `${project.title} | ${site.name}` : `Case study not found | ${site.name}`
  document.title = title
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (description) description.content = project?.summary ?? site.description
  const socialTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
  if (socialTitle) socialTitle.content = title
  const socialDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]')
  if (socialDescription) socialDescription.content = project?.summary ?? site.description
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div id="top"><SiteHeader /></div>
    <main id="main" className="container-shell project-main">
      {project?.slug === "vehicle-recovery-console" ? <VehicleRecoveryCaseStudy project={project} /> : project?.slug === "fuse-ai" ? <FuseAiCaseStudy project={project} /> : project ? <article className="project-article">
        <a className="back-link" href="index.html#case-studies">All case studies</a>
        <h1>{project.title}</h1><p className="project-lede">{project.summary}</p>
        <div className="project-hero-cover"><ProjectCover project={project} index={site.caseStudies.indexOf(project)} /></div>
        {sections.length > 0 ? <div className="project-layout"><CaseStudyNavigation projectSlug={project.slug} sections={sections} /><div className="project-article-body">{sections.map((section) => <section id={getCaseStudySectionId(project.slug, section.id)} key={section.id}><h2>{section.title}</h2><p>{section.body}</p></section>)}<ProjectNextCard /></div></div> : <div className="project-article-body"><ProjectNextCard /></div>}
      </article> : <Card className="not-found-card"><CardContent><h1>That case study isn't here.</h1><p>The link may be outdated. Head back to the selected work to find another project.</p><ButtonLink href="index.html#case-studies">Back to selected work</ButtonLink></CardContent></Card>}
    </main>
    <SiteFooter />
  </>
}

function ProjectNextCard() {
  return <Card className="project-next"><CardContent><div><span className="project-next-label">Have a similar challenge?</span><h2>Let's make it clearer.</h2></div><ButtonLink href={`mailto:${site.email}`}>Start a conversation</ButtonLink></CardContent></Card>
}
