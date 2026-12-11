/**
 * The scan screen's icons: simple line drawings that take the text colour,
 * so one icon works on the dark panel and on the light one.
 */

type IconProps = { className?: string };

/** The shared frame: a 24-unit square, round line ends, coloured by the text colour. */
function Icon({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

/** A camera: for "Take a photo". */
export function CameraIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </Icon>
  );
}

/** A page with a folded corner: for "Choose photos or a PDF", and pages taken. */
export function PageIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 15h6M9 18h4" />
    </Icon>
  );
}

/** A plus: for "Add a page". */
export function PlusIcon(props: IconProps) {
  return <Icon {...props}><path d="M12 5v14M5 12h14" /></Icon>;
}

/** A cross: for removing a page. */
export function CrossIcon(props: IconProps) {
  return <Icon {...props}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
}

/** An arrow pointing left: for going back to the choice. */
export function BackIcon(props: IconProps) {
  return <Icon {...props}><path d="M15 5l-7 7 7 7" /></Icon>;
}
