import { coloursTagSelection } from "@/components/SkillTag";

export type ProjectType = {
  id: number;
  title: string;
  thumbnail: string;
  description: string;
  techStack: {
    text: string;
    color: (typeof coloursTagSelection)[number];
  }[];
  achieve: string[];
  features: string[];
  documentation: {
    caption: string;
    src: string;
    type: "video" | "image";
  }[];
  relatedLinks?: {
    caption?: string;
    link: string;
  }[];
  pathName: string;
}[];

export const Projects: ProjectType = [
  {
    id: 1,
    title: "Keeper App",
    thumbnail:
      "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/projects/keeper-app/Keeper_App_Home.png",
    description:
      "A lightweight note-taking web application built with React and JavaScript for quickly creating and organizing personal notes.",
    techStack: [
      { text: "React", color: "lightBlue" },
      { text: "JavaScript", color: "orange" },
      { text: "CSS", color: "darkBlue" },
    ],
    achieve: [
      "Built reusable React UI components with clean unidirectional data flow in JavaScript.",
      "Managed reactive note collections using React useState with immutable state updates.",
      "Structured object-based note state handling for reliable creation and instant rendering.",
    ],
    features: ["Create and save personal notes with instant UI updates"],
    documentation: [
      {
        caption: "Demonstration how to use",
        src: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/projects/keeper-app/KeeperAppDemo.webm",
        type: "video",
      },
    ],
    relatedLinks: [
      {
        caption: "GitHub",
        link: "https://github.com/Killerz1724/Keeper-App",
      },
    ],
    pathName: "keeper-app",
  },
  {
    id: 2,
    title: "Tejoflow App",
    thumbnail:
      "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/projects/ewallet-app/TejoflowLogo-Orange.png",
    description:
      "A full-stack e-wallet web application designed for seamless balance management, expense tracking, multi-currency exchange rates, and peer-to-peer transfers.",
    techStack: [
      { text: "Next.js", color: "red" },
      { text: "TypeScript", color: "darkBlue" },
      { text: "Redux", color: "purple" },
      { text: "shadcn/ui", color: "lightBlue" },
      { text: "Golang", color: "darkBlue" },
      { text: "Supabase", color: "green" },
    ],
    achieve: [
      "Architected a full-stack web application on the Next.js App Router using Server Actions for form handling.",
      "Implemented middleware-based route protection to secure authenticated user workflows.",
      "Configured predictable client state management and persistence with Redux and Redux Persist.",
      "Customized accessible, reusable UI components built with shadcn/ui.",
      "Integrated Golang scheduled background jobs using cron for automated backend routines.",
      "Built cloud-backed profile image uploads and asset management with Supabase Storage.",
    ],
    features: [
      "Account registration, login, and password reset workflows",
      "Custom profile picture upload backed by cloud storage",
      "Real-time balance overview with monthly income and expense tracking",
      "Multi-currency exchange rate conversion and lookup",
      "Peer-to-peer fund transfers between registered users",
      "Filterable transaction history log",
      "Wallet balance top-up workflow",
    ],
    documentation: [
      {
        caption: "Dashboard Display",
        src: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/projects/ewallet-app/dashboard-display.png",
        type: "image",
      },
    ],
    relatedLinks: [
      {
        caption: "Live Demo",
        link: "https://tejoflow.tejofolio.xyz/",
      },
      {
        caption: "GitHub",
        link: "https://github.com/Killerz1724/E-wallett-app",
      },
    ],
    pathName: "tejoflow-app",
  },
];
