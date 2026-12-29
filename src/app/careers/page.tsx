import type { Metadata } from "next";
import CareersPage from "./CareersPage";

export const metadata: Metadata = {
  title: "Careers & Volunteer Opportunities – NBDABA Mumbai Boxing",
  description:
    "Explore career, internship and volunteer opportunities with North Bombay District Amateur Boxing Association and contribute to the future of boxing in Mumbai.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CareersRoute() {
  return <CareersPage />;
}
