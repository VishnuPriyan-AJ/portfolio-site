import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const vehicleRecoverySource = path.join(root, "case-studies", "vehicle-recovery", "source.html")
const fuseAiSource = path.join(root, "case-studies", "fuse-ai", "source.html")
const password = process.env.CASESTUDY_PASSWORD
const target = process.env.CASESTUDY_TARGET ?? "all"

if (!password) throw new Error("CASESTUDY_PASSWORD is required to build the protected case study.")
if (!["all", "vehicle-recovery", "fuse-ai"].includes(target)) {
  throw new Error("CASESTUDY_TARGET must be all, vehicle-recovery, or fuse-ai.")
}

if (target === "all" || target === "vehicle-recovery") {
  buildEncryptedSections(
    vehicleRecoverySource,
    path.join(root, "public", "case-studies", "vehicle-recovery", "locked-payload.json"),
    ["flow", "process", "product", "impact", "reflection", "next"],
  )
}
if (target === "all" || target === "fuse-ai") {
  buildEncryptedSections(
    fuseAiSource,
    path.join(root, "public", "case-studies", "fuse-ai", "locked-payload.json"),
    ["need", "approach", "build", "pilot", "impact", "next"],
    { preserveClasses: true },
  )
}

function buildEncryptedSections(sourcePath, outputPath, ids, options = {}) {
  const source = fs.readFileSync(sourcePath, "utf8")
  const sections = ids.map((id) => {
    const match = source.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</section>`, "i"))
    if (!match) throw new Error(`Missing locked section "${id}" in ${path.relative(root, sourcePath)}`)
    const headingMatch = match[1].match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)
    const title = stripTags(headingMatch?.[1] ?? id)
    const sectionBody = match[1]
      .replace(/<div[^>]*class="section-num"[^>]*>[\s\S]*?<\/div>/i, "")
      .replace(/<div[^>]*class="section-head"[^>]*>[\s\S]*?<\/div>/i, "")
      .replace(/<h2[^>]*>[\s\S]*?<\/h2>/i, "")
    return { id, title, html: sanitizeFragment(sectionBody, options) }
  })

  const salt = crypto.randomBytes(16)
  const iv = crypto.randomBytes(12)
  const key = crypto.pbkdf2Sync(password, salt, 600000, 32, "sha256")
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv)
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(sections), "utf8"), cipher.final(), cipher.getAuthTag()])
  const payload = {
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    ct: ciphertext.toString("base64"),
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, `${JSON.stringify(payload)}\n`, "utf8")
}

function sanitizeFragment(fragment, { preserveClasses = false } = {}) {
  return fragment
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\s(?:style|id|class|on[a-z]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, (attribute) => preserveClasses && /^class\s*=/i.test(attribute.trim()) ? attribute : "")
    .replace(/\s(?:href|src)=(["'])\s*javascript:[\s\S]*?\1/gi, "")
}

function stripTags(value) {
  return value.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim()
}
