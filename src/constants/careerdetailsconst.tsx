import bangkitLogo from "@/assets/bangkit-logo.png";
import seaLabIcon from "@/assets/seo-logo.png";
import { coloursTagSelection } from "@/components/SkillTag";
import { StaticImageData } from "next/image";

export type AddtionalSection = {
  titleSection: string;
  content: string[];
}[];

type careersType = {
  id: number;
  description: string;
  alt: string;
  src?: StaticImageData;
  title: string;
  position: string;
  achivements: string[];
  documentations?: {
    caption: string;
    link: string;
  }[];
  relatedLinks?: {
    caption?: string;
    link: string;
    embededLink?: boolean;
  }[];
  additionalSection?: AddtionalSection;
  tags: {
    text: string;
    color: (typeof coloursTagSelection)[number];
  }[];
  duration: {
    start: string;
    end: string;
  };
  pathName: string;
};

export const Careers: careersType[] = [
  {
    id: 1,
    alt: "sea lab icon",
    src: seaLabIcon,
    title: "Software Engineering Bootcamp",
    description:
      "A four-month intensive training program covering software engineering fundamentals, enterprise best practices, common full-stack technologies, and near-the-job training through simulated team projects.",
    position: "Trainee",
    achivements: [
      "Built dynamic, responsive web interfaces using React, TypeScript, Tailwind CSS, and Next.js.",
      "Integrated RESTful APIs to handle real-time data flows between backend services and frontend views.",
      "Profiled and optimized frontend performance using Lighthouse and bundle analysis tools.",
      "Engineered backend REST APIs in Golang with a focus on clean architecture and maintainable data handling.",
      "Designed and queried relational schemas in PostgreSQL for transactional application features.",
    ],
    documentations: [
      {
        caption: "Trainee and Trainer Documentation",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/sealabsbootcamp/fotbar.png",
      },
    ],
    additionalSection: [
      {
        titleSection: "Frontend Tech Stack & Libraries",
        content: [
          "Managed authentication forms (login and registration) with react-hook-form.",
          "Built reusable UI components with shadcn/ui, including an Embla-powered promotion carousel.",
          "Handled server-state fetching and caching with React Query.",
          "Implemented global client state management (such as shopping cart workflows) with Zustand.",
          "Structured HTTP requests and API error handling using Axios.",
          "Integrated user feedback notifications (success, error, and warning states) with react-toastify.",
        ],
      },
      {
        titleSection: "Backend Tech Stack & Libraries",
        content: [
          "Developed backend services in Golang.",
          "Managed relational persistence with PostgreSQL.",
          "Built REST API routing and middleware using the Gin framework.",
          "Secured protected endpoints with JWT authentication.",
        ],
      },
    ],
    tags: [
      { text: "Golang", color: "darkBlue" },
      { text: "Tailwind CSS", color: "lightBlue" },
      { text: "TypeScript", color: "darkBlue" },
      { text: "React", color: "lightBlue" },
      { text: "Next.js", color: "red" },
    ],
    duration: { start: "February 2025", end: "July 2025" },
    pathName: "sea-lab",
  },
  {
    id: 2,
    alt: "freelance-icon",
    position: "Frontend Developer",
    achivements: [
      "Collaborated with a cross-functional team to deliver a Quran recitation report web application.",
      "Integrated RESTful APIs for user registration flows using Formik for form state and validation.",
      "Built a dynamic circular progress indicator driven by live backend progress data.",
      "Embedded curated YouTube learning content directly within the application interface.",
      "Implemented smooth carousel interactions and transitions using Framer Motion.",
    ],
    description:
      "A one-month freelance engagement focused on designing and developing a Quran recitation report web application.",
    tags: [
      { text: "Tailwind CSS", color: "lightBlue" },
      { text: "TypeScript", color: "darkBlue" },
      { text: "React", color: "lightBlue" },
    ],
    documentations: [
      {
        caption: "Login Page",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/forsikatel/loginPage.png",
      },
      {
        caption: "Dashboard Page",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/forsikatel/dashboardPage.png",
      },
      {
        caption: "Hadist Page",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/forsikatel/hadistPage.png",
      },
      {
        caption: "Recap Page",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/forsikatel/rekapPage.png",
      },
    ],
    relatedLinks: [
      {
        link: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7308149490744471553?collapsed=1",
        embededLink: true,
      },
      {
        caption: "GitHub Repository",
        link: "https://github.com/Bismillah-Cuan-2/forsikatel-frontend/tree/dev",
      },
    ],
    title: "Quran Recitation Report Web (Freelance)",
    duration: { start: "February 2025", end: "March 2025" },
    pathName: "freelance-forsikatel",
  },
  {
    id: 3,
    alt: "bangkit logo",
    src: bangkitLogo,
    position: "Machine Learning Cohort",
    achivements: [
      "Earned the TensorFlow Developer Certificate.",
      "Co-designed an AI-based Nutrition Monitor application as part of a multidisciplinary capstone team.",
      "Scraped and prepared nutritional food value datasets to support model training.",
    ],
    description:
      "A five-month career readiness program combining asynchronous Machine Learning coursework on Dicoding Academy and Coursera, mentor-led discussion forums, global certification preparation, and a team-based capstone project.",
    tags: [
      { text: "TensorFlow", color: "orange" },
      { text: "Python", color: "darkBlue" },
    ],
    title: "Bangkit Academy: Machine Learning Path",
    duration: { start: "February 2023", end: "July 2023" },
    pathName: "bangkit-ml",
  },
];
