import { ProtectedCaseStudyContent } from "@/components/protected-case-study-content"
import { ProjectCover } from "@/components/project-cover"
import { getCaseStudySectionId, type CaseStudy } from "@/data"
import { vehicleRecoveryContent, vehicleRecoveryNavigation, type VehicleRecoveryBlock, type VehicleRecoverySection } from "@/content/vehicle-recovery"

const lockedIds = vehicleRecoveryNavigation.filter((section) => section.visibility === "locked").map((section) => section.id)

export function VehicleRecoveryCaseStudy({ project }: { project: CaseStudy }) {
  return <article className="project-article vehicle-recovery-case-study">
    <a className="back-link" href="index.html#case-studies">Back to work</a>
    <div className="vehicle-recovery-hero" id={getCaseStudySectionId(project.slug, "hero")}>
      <h1>{vehicleRecoveryContent.title}</h1>
      <p className="project-lede">{vehicleRecoveryContent.summary}</p>
      <div className="project-meta-grid">{vehicleRecoveryContent.meta.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="project-hero-cover"><ProjectCover project={project} index={0} /></div>
    </div>
    <ProtectedCaseStudyContent
      projectSlug={project.slug}
      payloadUrl="case-studies/vehicle-recovery/locked-payload.json"
      navigation={vehicleRecoveryNavigation.map(({ id, title }) => ({ id, title, body: "" }))}
      lockedIds={lockedIds}
      firstLockedSectionId="flow"
      gateTitle="The rest of this case study is protected"
      gateDescription="This project contains confidential company work. Enter the password to continue."
    >
        <section id={getCaseStudySectionId(project.slug, "stats")} className="vehicle-recovery-stats" aria-label="Results">
          {vehicleRecoveryContent.stats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
        </section>
        {vehicleRecoveryContent.sections.map((section) => <NativeVehicleSection key={section.id} projectSlug={project.slug} section={section} />)}
    </ProtectedCaseStudyContent>
  </article>
}

function NativeVehicleSection({ projectSlug, section }: { projectSlug: string; section: VehicleRecoverySection }) {
  return <section className="vehicle-recovery-content-section" id={getCaseStudySectionId(projectSlug, section.id)}>
    <div className="section-heading"><h2>{section.title}</h2></div>
    {section.lead && <p className="section-lead">{section.lead}</p>}
    <div className="vehicle-recovery-blocks">{section.blocks?.map((block, index) => <VehicleBlock block={block} key={`${section.id}-${index}`} />)}</div>
  </section>
}

function VehicleBlock({ block }: { block: VehicleRecoveryBlock }) {
  if (block.type === "subheading") return <h3>{block.text}</h3>
  if (block.type === "quote") return <blockquote>{block.text}{block.attribution && <cite>{block.attribution}</cite>}</blockquote>
  if (block.type === "list") return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
  if (block.type === "table") return <div className="vehicle-recovery-table-wrap"><table><thead><tr>{block.headers.map((header, index) => <th key={`${index}-${header}`}>{header}</th>)}</tr></thead><tbody>{block.rows.map((row, rowIndex) => <tr key={`${rowIndex}-${row[0]}`}>{row.map((cell, index) => index === 0 ? <th scope="row" key={`${index}-${cell}`}>{cell}</th> : <td key={`${index}-${cell}`}>{cell}</td>)}</tr>)}</tbody></table></div>
  return <p>{block.text}</p>
}
