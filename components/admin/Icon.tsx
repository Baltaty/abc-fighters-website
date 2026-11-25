// Icônes de la police du site (pbb-icons), cf. app/admin/icons.css.
export type IconName = "angle-down" | "angle-left" | "angle-right" | "angle-top" | "arrow-down" | "arrow-left" | "arrow-right" | "arrow-top" | "ball" | "ball-plain" | "bell" | "burger" | "check" | "checklist" | "child" | "clock" | "close" | "dashboard" | "datasheet" | "date" | "dazn" | "download" | "eye" | "facebook" | "field" | "heart" | "instagram" | "jersey" | "linkedin" | "live" | "location" | "lock" | "logout" | "minus" | "paris" | "pbb-icon" | "pinterest" | "plus" | "profile" | "refresh" | "settings" | "shipping" | "shirt" | "skweek" | "spark" | "square-x-twitter" | "ticket" | "tiktok" | "time" | "trash" | "tv" | "twitter" | "user" | "whatsapp" | "whistle" | "wttj" | "youtube";

export function Icon({ name, className, label }: { name: IconName; className?: string; label?: string }) {
  return (
    <span
      className={`icon icon-${name}${className ? ` ${className}` : ""}`}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}
