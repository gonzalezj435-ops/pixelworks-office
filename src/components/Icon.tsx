export type IconKey =
  | "floors"
  | "agents"
  | "tasks"
  | "mail"
  | "calendar"
  | "exit"
  | "close"
  | "check"
  | "cross"
  | "arrow"
  | "spark"
  | "send";

export function Icon({
  name,
  size = 16,
  className
}: {
  name: IconKey;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      {name === "floors" && (
        <>
          <rect x="2" y="3" width="12" height="2" />
          <rect x="2" y="7" width="10" height="2" />
          <rect x="2" y="11" width="12" height="2" />
        </>
      )}
      {name === "agents" && (
        <>
          <rect x="4" y="4" width="8" height="7" />
          <rect x="5" y="6" width="2" height="2" fill="#0d1522" />
          <rect x="9" y="6" width="2" height="2" fill="#0d1522" />
          <rect x="7" y="2" width="2" height="2" />
          <rect x="3" y="12" width="10" height="2" />
          <rect x="2" y="13" width="2" height="1" />
          <rect x="12" y="13" width="2" height="1" />
        </>
      )}
      {name === "tasks" && (
        <>
          <rect x="2" y="3" width="3" height="3" />
          <rect x="2" y="7" width="3" height="3" />
          <rect x="2" y="11" width="3" height="3" />
          <rect x="7" y="4" width="7" height="1" />
          <rect x="7" y="8" width="7" height="1" />
          <rect x="7" y="12" width="5" height="1" />
        </>
      )}
      {name === "mail" && (
        <>
          <rect x="2" y="4" width="12" height="9" />
          <rect x="3" y="5" width="10" height="1" fill="#0d1522" />
          <rect x="4" y="6" width="1" height="1" fill="#0d1522" />
          <rect x="11" y="6" width="1" height="1" fill="#0d1522" />
          <rect x="5" y="7" width="1" height="1" fill="#0d1522" />
          <rect x="10" y="7" width="1" height="1" fill="#0d1522" />
          <rect x="6" y="8" width="1" height="1" fill="#0d1522" />
          <rect x="9" y="8" width="1" height="1" fill="#0d1522" />
          <rect x="7" y="9" width="2" height="1" fill="#0d1522" />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="2" y="3" width="12" height="11" />
          <rect x="3" y="5" width="10" height="8" fill="#0d1522" />
          <rect x="4" y="2" width="1" height="3" />
          <rect x="11" y="2" width="1" height="3" />
          <rect x="5" y="7" width="2" height="2" />
          <rect x="9" y="7" width="2" height="2" />
          <rect x="5" y="10" width="2" height="2" />
          <rect x="9" y="10" width="2" height="2" />
        </>
      )}
      {name === "exit" && (
        <>
          <rect x="2" y="2" width="2" height="12" />
          <rect x="2" y="2" width="7" height="2" />
          <rect x="2" y="12" width="7" height="2" />
          <rect x="7" y="7" width="5" height="2" />
          <rect x="10" y="5" width="2" height="6" />
          <rect x="11" y="4" width="2" height="1" />
          <rect x="13" y="3" width="1" height="2" />
          <rect x="11" y="11" width="2" height="1" />
          <rect x="13" y="11" width="1" height="2" />
        </>
      )}
      {name === "close" && (
        <>
          <rect x="3" y="3" width="2" height="2" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="7" y="7" width="2" height="2" />
          <rect x="9" y="9" width="2" height="2" />
          <rect x="11" y="11" width="2" height="2" />
          <rect x="11" y="3" width="2" height="2" />
          <rect x="9" y="5" width="2" height="2" />
          <rect x="5" y="9" width="2" height="2" />
          <rect x="3" y="11" width="2" height="2" />
        </>
      )}
      {name === "check" && (
        <>
          <rect x="3" y="8" width="2" height="2" />
          <rect x="5" y="10" width="2" height="2" />
          <rect x="7" y="8" width="2" height="2" />
          <rect x="9" y="6" width="2" height="2" />
          <rect x="11" y="4" width="2" height="2" />
        </>
      )}
      {name === "cross" && (
        <>
          <rect x="4" y="4" width="2" height="2" />
          <rect x="6" y="6" width="2" height="2" />
          <rect x="8" y="8" width="2" height="2" />
          <rect x="10" y="10" width="2" height="2" />
          <rect x="10" y="4" width="2" height="2" />
          <rect x="8" y="6" width="2" height="2" />
          <rect x="6" y="8" width="2" height="2" />
          <rect x="4" y="10" width="2" height="2" />
        </>
      )}
      {name === "arrow" && (
        <>
          <rect x="3" y="7" width="8" height="2" />
          <rect x="9" y="5" width="2" height="2" />
          <rect x="9" y="9" width="2" height="2" />
          <rect x="11" y="4" width="2" height="9" transform="translate(-1 0)" opacity="0" />
        </>
      )}
      {name === "spark" && (
        <>
          <rect x="7" y="2" width="2" height="12" />
          <rect x="3" y="6" width="10" height="2" />
          <rect x="5" y="4" width="2" height="2" />
          <rect x="9" y="4" width="2" height="2" />
        </>
      )}
      {name === "send" && (
        <>
          <rect x="2" y="4" width="12" height="2" />
          <rect x="4" y="6" width="10" height="2" />
          <rect x="6" y="8" width="8" height="2" />
          <rect x="4" y="10" width="6" height="2" />
        </>
      )}
    </svg>
  );
}
