import type {
  CareerRecord,
  ProfileRecord,
  ProjectRecord,
  SkillCategoryRecord,
} from "./schema";

const epoch = new Date("2026-01-01T00:00:00.000Z");

export const defaultProfile: ProfileRecord = {
  id: 1,
  greeting: "Hello Comrade! I'm",
  fullName: "Tejo Rifqi Hananto",
  roleSubtitle: "Software Engineer — Full-Stack Web & Machine Learning",
  bio: "Biomedical Engineering graduate passionate about building reliable full-stack web applications and practical machine learning systems. Focused on clean architecture, responsive user experiences, and technology that improves everyday life.",
  photoUrl: "https://ik.imagekit.io/h8gwh0hf8/jo-s-portfolio/Tejo_2.png",
  cvUrl:
    "https://ik.imagekit.io/h8gwh0hf8/jo-s-portfolio/CV_Tejo%20Rifqi%20Hananto.pdf",
  proofChips: [
    { label: "Next.js & TypeScript", iconKey: null },
    { label: "Golang & PostgreSQL", iconKey: null },
    { label: "TensorFlow Certified", iconKey: "check" },
  ],
  linkedinUrl: "/linkedin",
  githubUrl: "https://github.com/Killerz1724",
  email: "rifqihananto50@gmail.com",
  whatsappUrl: "https://wa.me/6281313568703",
  updatedAt: epoch,
};

export const defaultSkillCategories: SkillCategoryRecord[] = [
  {
    id: 1,
    slug: "frontend-development",
    title: "Frontend Development",
    subtitle: "Responsive interfaces, state management, and modern web frameworks",
    iconKey: "code",
    skills: [
      { name: "React", iconUrl: "asset:react", isPrimary: true },
      { name: "Next.js", iconUrl: "asset:nextjs", isPrimary: true },
      { name: "TypeScript", iconUrl: "asset:typescript", isPrimary: true },
      { name: "Tailwind CSS", iconUrl: "asset:tailwind", isPrimary: true },
      { name: "Zustand", iconUrl: null, isPrimary: false },
      { name: "Redux", iconUrl: null, isPrimary: false },
      { name: "React Query", iconUrl: null, isPrimary: false },
      { name: "React Hook Form", iconUrl: null, isPrimary: false },
      { name: "Framer Motion", iconUrl: null, isPrimary: false },
      { name: "shadcn/ui", iconUrl: null, isPrimary: false },
    ],
    sortOrder: 0,
    isPublished: true,
    updatedAt: epoch,
  },
  {
    id: 2,
    slug: "backend-databases",
    title: "Backend & Databases",
    subtitle: "APIs, relational data modeling, authentication, and cloud storage",
    iconKey: "database",
    skills: [
      { name: "Golang", iconUrl: "asset:golang", isPrimary: true },
      { name: "PostgreSQL", iconUrl: "asset:postgresql", isPrimary: true },
      { name: "Gin", iconUrl: null, isPrimary: false },
      { name: "RESTful APIs", iconUrl: null, isPrimary: false },
      { name: "JWT Auth", iconUrl: null, isPrimary: false },
      { name: "Supabase", iconUrl: null, isPrimary: false },
    ],
    sortOrder: 1,
    isPublished: true,
    updatedAt: epoch,
  },
  {
    id: 3,
    slug: "machine-learning-data",
    title: "Machine Learning & Data",
    subtitle: "Deep learning models and data preparation pipelines",
    iconKey: "brain",
    skills: [
      { name: "TensorFlow", iconUrl: "asset:tensorflow", isPrimary: true },
      { name: "Python", iconUrl: null, isPrimary: false },
      { name: "Dataset Scraping", iconUrl: null, isPrimary: false },
    ],
    sortOrder: 2,
    isPublished: true,
    updatedAt: epoch,
  },
  {
    id: 4,
    slug: "devops-engineering-tools",
    title: "DevOps & Engineering Tools",
    subtitle: "Containerization, deployment, version control, and web performance",
    iconKey: "wrench",
    skills: [
      { name: "Docker", iconUrl: null, isPrimary: false },
      { name: "Nginx", iconUrl: null, isPrimary: false },
      { name: "Git & GitHub", iconUrl: null, isPrimary: false },
      { name: "Lighthouse", iconUrl: null, isPrimary: false },
    ],
    sortOrder: 3,
    isPublished: true,
    updatedAt: epoch,
  },
];

export const defaultCareers: CareerRecord[] = [
  {
    id: 1,
    slug: "sea-lab",
    title: "Software Engineering Bootcamp",
    position: "Trainee",
    logoUrl: "asset:sea-lab",
    logoAlt: "sea lab icon",
    startDate: "February 2025",
    endDate: "July 2025",
    description:
      "A four-month intensive training program covering software engineering fundamentals, enterprise best practices, common full-stack technologies, and near-the-job training through simulated team projects.",
    achievements: [
      "Built dynamic, responsive web interfaces using React, TypeScript, Tailwind CSS, and Next.js.",
      "Integrated RESTful APIs to handle real-time data flows between backend services and frontend views.",
      "Profiled and optimized frontend performance using Lighthouse and bundle analysis tools.",
      "Engineered backend REST APIs in Golang with a focus on clean architecture and maintainable data handling.",
      "Designed and queried relational schemas in PostgreSQL for transactional application features.",
    ],
    additionalSections: [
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
    documentations: [
      {
        caption: "Trainee and Trainer Documentation",
        link: "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/careers/sealabsbootcamp/fotbar.png",
      },
    ],
    relatedLinks: [],
    sortOrder: 0,
    isPublished: true,
    createdAt: epoch,
    updatedAt: epoch,
  },
  {
    id: 2,
    slug: "freelance-forsikatel",
    title: "Quran Recitation Report Web (Freelance)",
    position: "Frontend Developer",
    logoUrl: null,
    logoAlt: "freelance-icon",
    startDate: "February 2025",
    endDate: "March 2025",
    description:
      "A one-month freelance engagement focused on designing and developing a Quran recitation report web application.",
    achievements: [
      "Collaborated with a cross-functional team to deliver a Quran recitation report web application.",
      "Integrated RESTful APIs for user registration flows using Formik for form state and validation.",
      "Built a dynamic circular progress indicator driven by live backend progress data.",
      "Embedded curated YouTube learning content directly within the application interface.",
      "Implemented smooth carousel interactions and transitions using Framer Motion.",
    ],
    additionalSections: [],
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
    sortOrder: 1,
    isPublished: true,
    createdAt: epoch,
    updatedAt: epoch,
  },
  {
    id: 3,
    slug: "bangkit-ml",
    title: "Bangkit Academy: Machine Learning Path",
    position: "Machine Learning Cohort",
    logoUrl: "asset:bangkit",
    logoAlt: "bangkit logo",
    startDate: "February 2023",
    endDate: "July 2023",
    description:
      "A five-month career readiness program combining asynchronous Machine Learning coursework on Dicoding Academy and Coursera, mentor-led discussion forums, global certification preparation, and a team-based capstone project.",
    achievements: [
      "Earned the TensorFlow Developer Certificate.",
      "Co-designed an AI-based Nutrition Monitor application as part of a multidisciplinary capstone team.",
      "Scraped and prepared nutritional food value datasets to support model training.",
    ],
    additionalSections: [],
    tags: [
      { text: "TensorFlow", color: "orange" },
      { text: "Python", color: "darkBlue" },
    ],
    documentations: [],
    relatedLinks: [],
    sortOrder: 2,
    isPublished: true,
    createdAt: epoch,
    updatedAt: epoch,
  },
];

export const defaultProjects: ProjectRecord[] = [
  {
    id: 1,
    slug: "keeper-app",
    title: "Keeper App",
    thumbnailUrl:
      "https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/projects/keeper-app/Keeper_App_Home.png",
    description:
      "A lightweight note-taking web application built with React and JavaScript for quickly creating and organizing personal notes.",
    techStack: [
      { text: "React", color: "lightBlue" },
      { text: "JavaScript", color: "orange" },
      { text: "CSS", color: "darkBlue" },
    ],
    highlights: [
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
    liveLink: null,
    isLiveAvailable: true,
    sortOrder: 0,
    isPublished: true,
    createdAt: epoch,
    updatedAt: epoch,
  },
  {
    id: 2,
    slug: "tejoflow-app",
    title: "Tejoflow App",
    thumbnailUrl:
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
    highlights: [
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
        caption: "GitHub",
        link: "https://github.com/Killerz1724/E-wallett-app",
      },
    ],
    liveLink: "https://tejoflow.tejofolio.xyz/",
    isLiveAvailable: true,
    sortOrder: 1,
    isPublished: true,
    createdAt: epoch,
    updatedAt: epoch,
  },
];
