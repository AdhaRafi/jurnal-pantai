import type { CSSProperties, MouseEventHandler } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'

export interface ArrowFillButtonProps {
  btnText: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  direction?: 'down' | 'right'
  bgColor?: string
  textColor?: string
  fillBgColor?: string
  fillTextColor?: string
  arrowColor?: string
  className?: string
}

export default function ArrowFillButton({
  btnText,
  onClick,
  direction = 'down',
  bgColor = '#FAF2D5',
  textColor = '#22302E',
  fillBgColor = '#BC4736',
  fillTextColor = '#FAF2D5',
  arrowColor = '#FAF2D5',
  className = '',
}: ArrowFillButtonProps) {
  const Icon = direction === 'down' ? ArrowDown : ArrowRight

  const cssVars = {
    '--btn-bg': bgColor,
    '--btn-text': textColor,
    '--btn-fill-bg': fillBgColor,
    '--btn-fill-text': fillTextColor,
    '--btn-arrow': arrowColor,
    '--icon-circle': '36px',
    '--icon-right': '7px',
    '--circle-inset-y': 'calc((100% - var(--icon-circle)) / 2)',
  } as CSSProperties

  const primaryExitClass =
    direction === 'down'
      ? 'group-hover:translate-y-[75%] group-hover:scale-0'
      : 'group-hover:translate-x-[75%] group-hover:scale-0'

  const secondaryStartClass =
    direction === 'down'
      ? '-translate-x-1/2 -translate-y-[165%] scale-0 group-hover:-translate-y-1/2 group-hover:scale-100'
      : '-translate-x-[165%] -translate-y-1/2 scale-0 group-hover:-translate-x-1/2 group-hover:scale-100'

  return (
    <button
      type="button"
      onClick={onClick}
      style={cssVars}
      className={`group relative inline-flex h-[50px] w-fit items-center justify-center overflow-hidden rounded-full border border-[var(--btn-bg)] bg-[var(--btn-bg)] pl-6 pr-[calc(var(--icon-circle)+var(--icon-right)+18px)] font-sans text-[0.9rem] font-medium leading-none tracking-[0.01em] whitespace-nowrap text-[var(--btn-text)] shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-[border-color,transform] duration-[450ms] ease-[cubic-bezier(0.785,0.135,0.15,0.86)] hover:border-[var(--btn-fill-bg)] active:scale-[0.98] motion-reduce:transition-none ${className}`}
    >
      {/* Base resting label */}
      <span className="relative z-[1] pb-px">{btnText}</span>

      {/* Expanding circular fill originating from the right icon badge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute z-[2] rounded-full bg-[var(--btn-fill-bg)] transition-[inset] duration-[450ms] ease-[cubic-bezier(0.785,0.135,0.15,0.86)] inset-[var(--circle-inset-y)_var(--icon-right)_var(--circle-inset-y)_calc(100%-var(--icon-right)-var(--icon-circle))] group-hover:inset-0 motion-reduce:transition-none"
      />

      {/* Clipped duplicate label that recolors cleanly along the expanding circle edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] flex items-center pl-6 pr-[calc(var(--icon-circle)+var(--icon-right)+18px)] pb-px text-[var(--btn-fill-text)] transition-[clip-path] duration-[450ms] ease-[cubic-bezier(0.785,0.135,0.15,0.86)] [clip-path:inset(var(--circle-inset-y)_var(--icon-right)_var(--circle-inset-y)_calc(100%-var(--icon-right)-var(--icon-circle))_round_9999px)] group-hover:[clip-path:inset(0_0_0_0_round_9999px)] motion-reduce:transition-none"
      >
        {btnText}
      </span>

      {/* Right circular arrow badge with dual fly-out / fly-in arrow choreography */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[var(--icon-right)] top-1/2 z-[3] h-[var(--icon-circle)] w-[var(--icon-circle)] -translate-y-1/2 overflow-hidden rounded-full text-[var(--btn-arrow)]"
      >
        <Icon
          strokeWidth={1.9}
          className={`absolute left-1/2 top-1/2 h-[17px] w-[17px] -translate-x-1/2 -translate-y-1/2 origin-center transition-transform duration-[450ms] ease-[cubic-bezier(0.785,0.135,0.15,0.86)] motion-reduce:transition-none ${primaryExitClass}`}
        />
        <Icon
          strokeWidth={1.9}
          className={`absolute left-1/2 top-1/2 h-[17px] w-[17px] origin-center transition-transform duration-[450ms] ease-[cubic-bezier(0.785,0.135,0.15,0.86)] motion-reduce:transition-none ${secondaryStartClass}`}
        />
      </span>
    </button>
  )
}
