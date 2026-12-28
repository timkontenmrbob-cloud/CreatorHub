import { Landing } from "@/components/landing/landing";
import { getLandingData } from "@/lib/landing-data";

export default async function HomePage() {
  const { content, rewards } = await getLandingData();
  return <Landing content={content} rewards={rewards} />;
}
