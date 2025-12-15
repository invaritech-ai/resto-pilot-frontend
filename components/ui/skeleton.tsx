import { cn } from "../../lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900", className)}
      {...props}
    />
  );
}

export { Skeleton };

