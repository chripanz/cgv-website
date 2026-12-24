import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ArrowLeft(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
    </Svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </Svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 3.5h8l-.8 5 2.8 3.2v1.1H6v-1.1l2.8-3.2-.8-5Z" />
      <path d="M12 12.8v7.7" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.75a4 4 0 0 1 8 0v2.75" />
    </Svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </Svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.5-3.4 2.9-5.4 6-5.4s5.5 2 6 5.4" />
      <path d="M16 5.2a3.1 3.1 0 0 1 0 5.9M17.4 14.9c2.1.6 3.4 2.3 3.6 5.1" />
    </Svg>
  );
}

export function HeartHandshakeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 8.5 10.7 7.2a2.6 2.6 0 0 0-3.7 3.7l5 5 5-5a2.6 2.6 0 0 0-3.7-3.7L12 8.5Z" />
      <path d="M4 14.5 8.5 19M20 14.5 15.5 19" />
    </Svg>
  );
}

export function CommunityIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h8A2.5 2.5 0 0 1 17 6.5v4A2.5 2.5 0 0 1 14.5 13H9l-3.6 3v-3H6.5" />
      <path d="M17 9.5h.5A2.5 2.5 0 0 1 20 12v3.5h-1.4v2.8L15 16h-3.5" />
    </Svg>
  );
}

export function FileTextIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 3h7l4 4v14H7a1.5 1.5 0 0 1-1.5-1.5V4.5A1.5 1.5 0 0 1 7 3Z" />
      <path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2" />
    </Svg>
  );
}

export function LandmarkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m3 9 9-5 9 5H3ZM5 9v8M9.5 9v8M14.5 9v8M19 9v8M3 20h18M3 17h18" />
    </Svg>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 6.5C10.2 5 7.6 4.5 4 5v13c3.6-.5 6.2 0 8 1.5 1.8-1.5 4.4-2 8-1.5V5c-3.6-.5-6.2 0-8 1.5Z" />
      <path d="M12 6.5v13" />
    </Svg>
  );
}

export function MonitorIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16.5V20" />
    </Svg>
  );
}

export function GraduationCapIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m2.5 9.5 9.5-4.5 9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6.5 11.6V16c1.4 1.4 3.3 2.2 5.5 2.2s4.1-.8 5.5-2.2v-4.4M21.5 9.5V15" />
    </Svg>
  );
}

export function MegaphoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H8l6 4V5.5l-6 4H5.5A1.5 1.5 0 0 0 4 10Z" />
      <path d="M17.5 9a4 4 0 0 1 0 6M8 15.5 9.2 20" />
    </Svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </Svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </Svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3 5 5.7v5.4c0 4.3 2.8 7.9 7 9.9 4.2-2 7-5.6 7-9.9V5.7L12 3Z" />
      <path d="m9 11.8 2.2 2.2 4-4.2" />
    </Svg>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13 5h6v6M19 5l-8.5 8.5" />
      <path d="M18 14v3.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 17.5v-10A1.5 1.5 0 0 1 6.5 6H10" />
    </Svg>
  );
}

export function GitHubIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-4.82 0-0.84-0.37-1.59-0.94-2.18-0.12-0.2-0.22-0.41-0.29-0.63-.26-0.92-1.13-1.58-2.22-1.58-1.07 0-2.16 0.26-2.95 0.68-.37-0.14-0.77-0.24-1.19-0.38-2.27-0.42-4.7-0.71-7.17-0.85-0.62-0.03-1.24-0.06-1.87-0.06-1.39 0-2.73 0.1-4.06 0.28-1.37 0.18-2.73 0.49-3.99 0.92-1.01 0.34-1.95 0.82-2.76 1.46-0.29 0.22-0.46 0.57-0.46 0.93 0 0.34 0.08 0.66 0.16 0.96 0.46 1.67 1.78 2.78 3.64 3.26 0.21-0.41 0.33-0.87 0.33-1.36 0-0.29-0.05-0.57-0.11-0.84-0.02-0.1-0.06-0.2-0.12-0.3-0.28-0.93-1.16-1.54-2.24-1.57-0.36-0.01-0.71-0.02-1.06-0.05-1.42-0.11-2.84-0.27-4.24-0.55-0.3-0.06-0.59-0.16-0.87-0.28-0.59-0.28-1.11-0.64-1.57-1.07-0.18-0.16-0.32-0.36-0.44-0.58-0.18-0.32-0.28-0.69-0.28-1.09 0-0.4 0.05-0.77 0.12-1.12 0.12-0.62 0.39-1.19 0.76-1.67 0.4-0.5 0.88-0.93 1.44-1.26 0.2-0.12-0.27-0.31-0.47-0.42-0.73-0.4-1.47-0.79-2.18-1.18-0.26-0.15-0.52-0.31-0.77-0.48-0.33-0.22-0.64-0.47-0.92-0.74-0.1-0.1-0.19-0.22-0.26-0.34-0.08-0.12-0.14-0.25-0.18-0.39-0.04-0.13-0.05-0.27-0.05-0.41 0-0.22 0.04-0.42 0.1-0.62 0.1-0.43 0.26-0.84 0.49-1.21 0.23-0.36 0.5-0.68 0.79-0.96 0.17-0.17 0.29-0.38 0.36-0.6 0.09-0.32 0.12-0.66 0.12-1 0-0.33-0.04-0.64-0.11-0.94-0.06-0.25-0.16-0.47-0.27-0.68-0.15-0.3-0.33-0.57-0.54-0.8-0.07-0.07-0.12-0.15-0.18-0.23-0.21-0.28-0.43-0.52-0.68-0.71-0.08-0.06-0.16-0.13-0.24-0.19-0.3-0.23-0.61-0.42-0.94-0.56-0.14-0.06-0.29-0.11-0.43-0.17-0.39-0.18-0.79-0.33-1.2-0.43-0.13-0.03-0.27-0.06-0.4-0.08-0.39-0.06-0.78-0.09-1.17-0.09-0.4 0-0.78 0.04-1.17 0.1-0.12 0.02-0.23 0.06-0.35 0.1-0.31 0.1-0.6 0.24-0.87 0.4-0.11 0.06-0.21 0.14-0.31 0.22-0.34 0.28-0.63 0.62-0.87 0.98-0.08 0.12-0.13 0.26-0.18 0.4-0.05 0.14-0.08 0.28-0.08 0.43 0 0.33 0.04 0.64 0.11 0.94 0.06 0.25 0.16 0.47 0.27 0.68 0.15 0.3 0.33 0.57 0.54 0.8 0.07 0.07 0.12 0.15 0.18 0.23 0.21 0.28 0.43 0.52 0.68 0.71 0.08 0.06 0.16 0.13 0.24 0.19 0.3 0.23 0.61 0.42 0.94 0.56 0.14 0.06 0.29 0.11 0.43 0.17 0.39 0.18 0.79 0.33 1.2 0.43 0.13 0.03 0.27 0.06 0.4 0.08 0.39 0.06 0.78 0.09 1.17 0.09 0.4 0 0.78 0.04 1.17 0.1 0.12 0.02 0.23 0.06 0.35 0.1 0.31 0.1 0.6 0.24 0.87 0.4 0.11 0.06 0.21 0.14 0.31 0.22 0.34 0.28 0.63 0.62 0.87 0.98 0.08 0.12 0.13 0.26 0.18 0.4 0.05 0.14 0.08 0.28 0.08 0.43 0 0.33 0.04 0.64 0.11 0.94 0.06 0.25 0.16 0.47 0.27 0.68 0.15 0.3 0.33 0.57 0.54 0.8 0.07 0.07 0.12 0.15 0.18 0.23 0.21 0.28 0.43 0.52 0.68 0.71 0.08 0.06 0.16 0.13 0.24 0.19 0.3 0.23 0.61 0.42 0.94 0.56 0.14 0.06 0.29 0.11 0.43 0.17 0.39 0.18 0.79 0.33 1.2 0.43 0.13 0.03 0.27 0.06 0.4 0.08 0.39 0.06 0.78 0.09 1.17 0.09 0.4 0 0.78 0.04 1.17 0.1Z" />
    </Svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l.8 12.2A1.5 1.5 0 0 0 8.8 20.5h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M10 11v5.5M14 11v5.5" />
    </Svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />
    </Svg>
  );
}

export function DashboardIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </Svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8 12 3.5Z" />
      <path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />
    </Svg>
  );
}

export function NewspaperIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 5.5h13v13a2 2 0 0 0 2 2H5.5A1.5 1.5 0 0 1 4 19V5.5Z" />
      <path d="M17 8.5h3v10a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4" />
    </Svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m4 17 5-4.5 4 3.5 3-2.5 4.5 3.5" />
    </Svg>
  );
}

export function UserCogIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10" cy="8" r="3.2" />
      <path d="M4 20c.5-3.4 2.9-5.4 6-5.4 1 0 2 .2 2.8.6" />
      <circle cx="18" cy="16" r="2.2" />
      <path d="M18 11.8v1.2M18 19v1.2M21.3 13.9l-1 .6M15.7 17.5l-1 .6M21.3 18.1l-1-.6M15.7 14.5l-1-.6" />
    </Svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </Svg>
  );
}

export function ScrollTextIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 4h11a1.5 1.5 0 0 1 1.5 1.5v12A2.5 2.5 0 0 0 22 20H7.5A2.5 2.5 0 0 1 5 17.5V5" />
      <path d="M5 5a1.5 1.5 0 0 0-1.5 1.5V8H5M9 8.5h6.5M9 12h6.5M9 15.5h4" />
      <path d="M7 20h15" />
    </Svg>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10M15 8l4 4-4 4M19 12H9" />
    </Svg>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14.5 8.5h2.2V5.2h-2.4c-2.3 0-3.8 1.5-3.8 3.9v1.7H8.2v3.2h2.3V21h3.3v-7h2.5l.4-3.2h-2.9V9.3c0-.5.2-.8.7-.8Z" />
    </Svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}
