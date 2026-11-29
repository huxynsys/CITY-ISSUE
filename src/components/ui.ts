/**
 * Shared class strings for the look described in .kiro/steering/design.md.
 * Plain strings, not components. Theme tokens only: no raw colours or pixel values.
 */

// Pressable things move 2px on hover and 4px when pressed. Disabled and reduced-motion users get no movement.
const press = [
  'transition',
  'hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-hard-sm',
  'active:translate-x-1 active:translate-y-1 active:shadow-none',
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none aria-busy:disabled:opacity-100',
  'disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:active:translate-x-0 disabled:active:translate-y-0',
  'motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0',
  'motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0',
].join(' ')

const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border-2 border-ink px-5 font-semibold shadow-hard'

/** The one main action of a view. Dark green, black on hover. */
export const primaryButton = `${buttonBase} ${press} bg-brand text-on-brand hover:bg-ink disabled:hover:bg-brand`

/** Every other action. Off-white with a black border. */
export const secondaryButton = `${buttonBase} ${press} bg-surface text-ink hover:bg-soft disabled:hover:bg-surface`

/** Inline text link. */
export const textLink = 'text-brand underline underline-offset-2 hover:text-ink hover:decoration-2'

/** Text input, select and textarea. Add aria-invalid="true" to show the error border. */
export const field = [
  'min-h-11 w-full rounded-card border-2 border-ink bg-surface px-3 transition hover:bg-soft',
  'disabled:cursor-not-allowed disabled:border-dashed disabled:bg-canvas disabled:text-muted',
  'aria-[invalid=true]:border-danger',
].join(' ')

/** Flat panel. Add padding where it is used (p-4 or p-6). */
export const staticCard = 'rounded-card border border-line bg-surface'

/** A card that is one link. Add padding where it is used. */
export const linkedCard = `block rounded-card border-2 border-ink bg-surface shadow-hard ${press} hover:bg-soft`

/** Frame for the three maps and for photos. */
export const mediaFrame = 'rounded-card border-2 border-ink'

/** Header navigation item, and the extra classes for the current page. */
export const navItem = 'flex min-h-11 items-center rounded-pill px-4 font-semibold transition hover:bg-soft'
export const navItemCurrent = 'bg-ink text-surface hover:bg-ink'
