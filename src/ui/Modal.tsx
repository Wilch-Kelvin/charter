import type { CSSProperties, ReactNode } from 'react'
import { Icon } from './Icon'

export function CloseButton({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="icon-btn">
      <Icon n="x" s={20} />
    </button>
  )
}

interface FrameProps {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  /** Pinned under the scroll area (e.g. a Save button). */
  footer?: ReactNode
  /** Extra header content after the title. */
  aside?: ReactNode
}

/** A bottom sheet over the current screen. Tapping the backdrop closes it. */
export function Sheet({ title, onClose, children, footer }: FrameProps) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="handle" />
        <div className="mh">
          <div className="mh-title">{title}</div>
          <CloseButton onClick={onClose} />
        </div>
        <div className="mscroll" style={{ paddingTop: 12 }}>{children}</div>
        {footer && <div className="mfoot">{footer}</div>}
      </div>
    </div>
  )
}

/** A full-screen layer (register, drill picker, session detail). */
export function FullScreen({ title, onClose, children, footer, aside, back = false }: FrameProps & { back?: boolean }) {
  return (
    <div className="modal">
      <div className="fullscreen" role="dialog" aria-modal="true">
        <div className="mh" style={{ gap: 12 }}>
          {back && (
            <button onClick={onClose} className="back-btn" aria-label="Back">
              <Icon n="back" s={18} />
            </button>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>{typeof title === 'string' ? <div className="mh-title">{title}</div> : title}</div>
          {aside}
          {!back && <CloseButton onClick={onClose} />}
        </div>
        {children}
        {footer && <div className="mfoot">{footer}</div>}
      </div>
    </div>
  )
}

interface ChoiceProps<T extends string> {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label?: (value: T) => string
}

/** Segmented single choice (position, venue, competition...). */
export function Choice<T extends string>({ options, value, onChange, label = (v) => v }: ChoiceProps<T>) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={`seg-btn${value === o ? ' active' : ''}`}
          style={{ flex: 1 }}
        >
          {label(o)}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--txt2)' }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--txt)' }}>{title}</div>
      <div style={{ fontSize: 12, marginTop: 4 }}>{hint}</div>
    </div>
  )
}

interface FieldProps { label: string; children: ReactNode; style?: CSSProperties }

/** A labelled input. The <label> wraps the input so tapping the label focuses it. */
export function Field({ label, children, style }: FieldProps) {
  return (
    <label style={{ display: 'block', marginBottom: 12, ...style }}>
      <span className="lbl">{label}</span>
      {children}
    </label>
  )
}

/**
 * A labelled group of buttons. Not a <label>: a label around buttons would
 * forward a tap on the caption to the first button.
 */
export function Group({ label, children, style }: FieldProps) {
  return (
    <div role="group" aria-label={label} style={{ marginBottom: 12, ...style }}>
      <span className="lbl">{label}</span>
      {children}
    </div>
  )
}
