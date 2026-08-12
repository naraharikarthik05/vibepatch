import { DashboardContent } from "@/components/dashboard-content";
import { getDashboardData } from "@/lib/db";

export default async function DashboardPage() {
  const { repositories, prFixes, scans } = await getDashboardData();

  return (
    <DashboardContent
      repositories={repositories}
      prFixes={prFixes}
      scans={scans}
    />
  );
}
