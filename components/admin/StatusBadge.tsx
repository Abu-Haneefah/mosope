export function StatusBadge({
  variant,
  label,
}: {
  variant: "pending" | "confirmed" | "cancelled";
  label: string;
}) {
  const styles =
    variant === "pending"
      ? "bg-petal text-plum"
      : variant === "confirmed"
        ? "bg-sage-soft text-berry"
        : "bg-mist text-plum-deep";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-wide uppercase ${styles}`}
    >
      {label}
    </span>
  );
}
