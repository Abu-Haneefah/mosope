import { HeartLoader } from "@/components/HeartLoader";

export default function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-porcelain">
      <HeartLoader label="Loading dashboard..." />
    </div>
  );
}
