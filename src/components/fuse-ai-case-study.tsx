import { ProjectCover } from "@/components/project-cover"
import { ProtectedCaseStudyContent } from "@/components/protected-case-study-content"
import { getCaseStudySectionId, type CaseStudy } from "@/data"
import { fuseAiContent } from "@/content/fuse-ai"

const navigation = [
  { id: "overview", title: "Overview", body: "" },
  { id: "results", title: "Results", body: "" },
  ...fuseAiContent.sections.map(({ id, title }) => ({ id, title, body: "" })),
]

export function FuseAiCaseStudy({ project }: { project: CaseStudy }) {
  const lockedIds = fuseAiContent.sections.map(({ id }) => id)

  return <article className="project-article fuse-ai-case-study">
    <a className="back-link" href="index.html#case-studies">Back to work</a>
    <div className="vehicle-recovery-hero" id={getCaseStudySectionId(project.slug, "overview")}>
      <p className="fuse-ai-eyebrow">Product case study · Motorq</p>
      <h1>{fuseAiContent.title}</h1>
      <p className="project-lede">{fuseAiContent.summary}</p>
      <div className="project-meta-grid">{fuseAiContent.meta.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="project-hero-cover"><ProjectCover project={project} index={1} /></div>
    </div>
    <ProtectedCaseStudyContent
      projectSlug={project.slug}
      payloadUrl="case-studies/fuse-ai/locked-payload.json"
      navigation={navigation}
      lockedIds={lockedIds}
      firstLockedSectionId={fuseAiContent.sections[0].id}
      gateTitle="The rest of the Fuse AI case study is protected"
      gateDescription="This project contains confidential company work. Enter the password to continue."
      richContentClassName="fuse-ai-rich-content"
    >
      <section id={getCaseStudySectionId(project.slug, "results")} className="vehicle-recovery-stats fuse-ai-stats" aria-label="Results">
        {fuseAiContent.stats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
      </section>
    </ProtectedCaseStudyContent>
  </article>
}
