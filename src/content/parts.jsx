import { useEffect, useRef, useState } from 'react'
import { contact } from '../data'

// Pieces shared by the desktop windows and the scroll chapters.

export const openProject = (project) => window.dispatchEvent(new CustomEvent('open-project', { detail: project }))

export function Technologies({ list }) {
  return list.length ? (
    <ul className="tech" aria-label="Technologies">
      {list.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  ) : (
    <p className="tech tech--none">Concept project, no technologies listed yet</p>
  )
}

export function GitHubLink({ url }) {
  return url ? (
    <a className="btn btn--quiet" href={url} target="_blank" rel="noreferrer">
      GitHub
    </a>
  ) : (
    <span className="btn btn--empty">GitHub link: to be added</span>
  )
}

// A native modal dialog: focus trapping and Escape come with it.
export function ProjectDialog() {
  const ref = useRef()
  const [project, setProject] = useState(null)
  useEffect(() => {
    const show = (e) => setProject(e.detail)
    window.addEventListener('open-project', show)
    return () => window.removeEventListener('open-project', show)
  }, [])
  useEffect(() => {
    if (project && !ref.current.open) ref.current.showModal()
  }, [project])

  return (
    <dialog ref={ref} className="sheet" onClose={() => setProject(null)} onClick={(e) => e.target === ref.current && ref.current.close()} aria-labelledby="sheet-title">
      {project && (
        <div className="sheet__body">
          <button className="sheet__close" aria-label="Close" onClick={() => ref.current.close()}>
            ×
          </button>
          <p className="chalk">{project.category}</p>
          <h2 id="sheet-title">{project.name}</h2>
          <p className="sheet__lead">{project.summary}</p>
          <p>{project.about}</p>
          <Technologies list={project.technologies} />
          <div className="actions">
            <GitHubLink url={project.github} />
          </div>
        </div>
      )}
    </dialog>
  )
}

// older copy route, for browsers that refuse the Clipboard API
function copyBySelection(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}

export function ContactActions() {
  const [copied, setCopied] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied('Email copied')
    } catch {
      setCopied(copyBySelection(contact.email) ? 'Email copied' : `Couldn’t copy. The address is ${contact.email}`)
    }
    setTimeout(() => setCopied(''), 2500)
  }
  return (
    <div>
      <div className="actions">
        <a className="btn btn--solid" href={`mailto:${contact.email}`}>
          Email me
        </a>
        <a className="btn" href={contact.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <button className="btn" onClick={copy}>
          Copy email
        </button>
      </div>
      <p className="copied" role="status">
        {copied}
      </p>
    </div>
  )
}
