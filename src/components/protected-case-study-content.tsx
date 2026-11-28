import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CaseStudyNavigation } from "@/components/case-study-navigation"
import { getCaseStudySectionId, type ProjectSection } from "@/data"

type LockedSection = { id: string; title: string; html: string }
type LockedPayload = { salt: string; iv: string; ct: string }

export function ProtectedCaseStudyContent({
  projectSlug,
  payloadUrl,
  navigation,
  lockedIds,
  firstLockedSectionId,
  gateTitle,
  gateDescription,
  richContentClassName = "",
  children,
}: {
  projectSlug: string
  payloadUrl: string
  navigation: ProjectSection[]
  lockedIds: string[]
  firstLockedSectionId: string
  gateTitle: string
  gateDescription: string
  richContentClassName?: string
  children: ReactNode
}) {
  const [lockedSections, setLockedSections] = useState<LockedSection[]>([])
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isUnlocking, setIsUnlocking] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [gateVisible, setGateVisible] = useState(true)
  const gateId = getCaseStudySectionId(projectSlug, "access")
  const passwordId = `case-study-password-${projectSlug}`
  const navigationSections = useMemo(() => navigation.map((section) => ({ ...section, body: "" })), [navigation])

  useEffect(() => {
    if (!unlocked) return
    document.getElementById(getCaseStudySectionId(projectSlug, firstLockedSectionId))?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }, [firstLockedSectionId, projectSlug, unlocked])

  function focusGate() {
    document.getElementById(gateId)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
    window.setTimeout(() => document.getElementById(passwordId)?.focus(), 250)
  }

  async function handleUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isUnlocking) return
    setError("")
    setIsUnlocking(true)
    try {
      if (!window.crypto?.subtle) throw new Error("Browser encryption unavailable")
      const response = await fetch(new URL(payloadUrl, document.baseURI), { cache: "no-store" })
      if (!response.ok) throw new Error("Protected content unavailable")
      const payload = await response.json() as LockedPayload
      if (!payload.salt || !payload.iv || !payload.ct) throw new Error("Protected content unavailable")
      const decode = (value: string) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0))
      const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"])
      const key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: decode(payload.salt), iterations: 600000, hash: "SHA-256" },
        base,
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"],
      )
      const sections = JSON.parse(new TextDecoder().decode(
        await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(payload.iv) }, key, decode(payload.ct)),
      )) as LockedSection[]
      setLockedSections(sections.map((section) => ({ ...section, html: sanitizeHtml(section.html) })))
      setUnlocked(true)
      setPassword("")
      window.setTimeout(() => setGateVisible(false), 320)
    } catch (unlockError) {
      const message = unlockError instanceof Error ? unlockError.message : ""
      setError(message === "Protected content unavailable"
        ? "Protected content could not be loaded. Check your connection and try again."
        : message === "Browser encryption unavailable"
          ? "This browser cannot unlock protected content."
          : "Incorrect password")
      setPassword("")
    } finally {
      setIsUnlocking(false)
    }
  }

  return <div className="project-layout">
    <CaseStudyNavigation
      projectSlug={projectSlug}
      sections={navigationSections}
      lockedIds={unlocked ? [] : lockedIds}
      onLockedClick={focusGate}
    />
    <div className="project-article-body">
      {children}
      {gateVisible && <UnlockGate
        gateId={gateId}
        passwordId={passwordId}
        gateTitle={gateTitle}
        gateDescription={gateDescription}
        password={password}
        setPassword={setPassword}
        error={error}
        onSubmit={handleUnlock}
        isExiting={unlocked}
        isUnlocking={isUnlocking}
      />}
      {unlocked && lockedSections.map((section) => <section
        className="vehicle-recovery-content-section"
        id={getCaseStudySectionId(projectSlug, section.id)}
        key={section.id}
      >
        <div className="section-heading"><h2>{section.title}</h2></div>
        <div className={`vehicle-recovery-rich-content ${richContentClassName}`} dangerouslySetInnerHTML={{ __html: section.html }} />
      </section>)}
    </div>
  </div>
}

function UnlockGate({
  gateId,
  passwordId,
  gateTitle,
  gateDescription,
  password,
  setPassword,
  error,
  onSubmit,
  isExiting,
  isUnlocking,
}: {
  gateId: string
  passwordId: string
  gateTitle: string
  gateDescription: string
  password: string
  setPassword: (value: string) => void
  error: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  isExiting: boolean
  isUnlocking: boolean
}) {
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const gate = document.getElementById(gateId)
    const input = document.getElementById(passwordId)
    if (!gate || !input) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        input.focus()
        observer.disconnect()
      }
    }, { threshold: .25 })
    observer.observe(gate)
    return () => observer.disconnect()
  }, [gateId, passwordId])

  return <section className={`case-study-gate${isExiting ? " is-exiting" : ""}`} id={gateId} aria-labelledby={`${passwordId}-title`}>
    <div className="case-study-skeleton" aria-hidden="true">
      <div className="case-study-skeleton-heading" />
      <div className="case-study-skeleton-copy" />
      <div className="case-study-skeleton-table"><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <div className="case-study-skeleton-image" />
      <div className="case-study-skeleton-copy short" />
    </div>
    <div className="case-study-scrim" aria-hidden="true" />
    <div className="case-study-gate-modal" role="dialog" aria-modal="true" aria-labelledby={`${passwordId}-title`}>
      <Card><CardContent><div className="case-study-gate-card">
        <span className="case-study-gate-icon" aria-hidden="true">🔒</span>
        <h2 id={`${passwordId}-title`}>{gateTitle}</h2>
        <p>{gateDescription}</p>
        <form onSubmit={onSubmit}>
          <label htmlFor={passwordId}>Password</label>
          <div className="case-study-password-field">
            <input id={passwordId} type={showPassword ? "text" : "password"} autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
          </div>
          <Button type="submit" disabled={isUnlocking}>{isUnlocking ? "Checking…" : "Unlock"}</Button>
          {error && <p className="case-study-gate-error" role="alert">{error}</p>}
        </form>
        <a className="case-study-back-button" href="index.html">Back to home</a>
      </div></CardContent></Card>
    </div>
  </section>
}

function sanitizeHtml(html: string) {
  const template = document.createElement("template")
  template.innerHTML = html
  template.content.querySelectorAll("script, style, iframe, object, embed").forEach((element) => element.remove())
  template.content.querySelectorAll("*").forEach((element) => [...element.attributes].forEach((attribute) => {
    if (attribute.name === "style" || attribute.name === "id" || attribute.name.startsWith("on")) element.removeAttribute(attribute.name)
    if ((attribute.name === "href" || attribute.name === "src") && /^\s*javascript:/i.test(attribute.value)) element.removeAttribute(attribute.name)
  }))
  return template.innerHTML
}
