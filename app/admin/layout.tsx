import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — #MOSOPE'27",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-porcelain font-sans text-berry">
      {children}
    </div>
  );
}
