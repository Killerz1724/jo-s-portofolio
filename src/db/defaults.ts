import type {
  CareerRecord,
  CvDocumentRecord,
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

export const defaultCvDocuments: CvDocumentRecord[] = [
  {
    id: 1,
    name: "Default Portfolio CV",
    slug: "default-cv",
    fileName: "CV_Tejo_Rifqi_Hananto",
    publishedUrl: defaultProfile.cvUrl,
    publishedAt: epoch,
    createdAt: epoch,
    updatedAt: epoch,
    data: {
      header: {
        fullName: "Tejo Rifqi Hananto",
        phone: "081313568703",
        email: "rifqihananto50@gmail.com",
        linkedinDisplay: "linkedin.com/in/tejo-rifqi-h-56760620a",
        linkedinUrl:
          "https://www.linkedin.com/in/tejo-rifqi-hananto-56760620a",
        githubUrl: "https://github.com/Killerz1724",
        websiteUrl: "https://tejofolio.xyz",
        location: "Kabupaten Sleman, Daerah Istimewa Yogyakarta",
        summary:
          "As a Biomedical Engineering fresh graduate with a strong passion for Machine Learning, Computer Science, and IT, I am eager to explore the intersection of technology and healthcare. My academic background and analytical mindset equip me to tackle challenges and innovate in these fields. I aim to leverage my interdisciplinary skills to develop impactful solutions that improve lives through advanced technology",
      },
      sectionVisibility: {
        education: true,
        work: true,
        projects: true,
        organisation: true,
        skillsAndOther: true,
      },
      education: [
        {
          id: "edu-its",
          institution: "Institut Teknologi Sepuluh Nopember",
          location: "Surabaya",
          degree: "Bachelor of Biomedical Engineering, 3.47/4.00",
          dateRange: "Sep 2020 - Sep 2024",
          included: true,
          bullets: [
            {
              id: "edu-its-1",
              text: "Project : Classification of Alzheimer's Disease using TimeDistributed-Inception-ResNet with 3D MRI Images and Implementation of Bluetooth in a Web-based Phonocardiogram to Reduce Droplet Transmission among Medical Personnel",
              included: true,
            },
            {
              id: "edu-its-2",
              text: "Actively participates in more than 10+ campus events, such as competitions, webinars, and skills training workshops",
              included: true,
            },
            {
              id: "edu-its-3",
              text: "Compete on a National Student Science Week Competition",
              included: true,
            },
          ],
        },
      ],
      workExperiences: [
        {
          id: "work-sea-lab",
          sourceCareerSlug: "sea-lab",
          organization: "Sea Labs Indonesia",
          location: "Jakarta(on-site)",
          role: "Internship Bootcamp",
          dateRange: "Feb 2025 – July 2025",
          description:
            "Labs Bootcamp is a four-months focused training program covering the software engineering fundamentals, best coding practices on common tech stacks and tools used in the enterprise development centre, as well as near-the-job training through simulated projects by the end of the internship.",
          included: true,
          bullets: [
            {
              id: "work-sea-lab-1",
              text: "Learned and developed dynamic responsive web interfaces using React, TypeScript, and Tailwind CSS, also learned about using modern frameworks like Nextjs in the project",
              included: true,
            },
            {
              id: "work-sea-lab-2",
              text: "Integrated RESTful APIs to handle real-time data, ensuring seamless communication between the backend and frontend",
              included: true,
            },
            {
              id: "work-sea-lab-3",
              text: "Have learned about optimizing frontend by monitoring performance using tools like lighthouse and bundle analyzer",
              included: true,
            },
            {
              id: "work-sea-lab-4",
              text: "Learned and Built backend APIs with Golang, focusing on clean architecture and efficient data handling",
              included: true,
            },
            {
              id: "work-sea-lab-5",
              text: "Worked with databases using PostgreSQL to design and query relational data models",
              included: true,
            },
          ],
        },
        {
          id: "work-forsikatel",
          sourceCareerSlug: "freelance-forsikatel",
          organization: "FORSIKATEL",
          location: "Remote",
          role: "Frontend Developer (Freelance)",
          dateRange: "Feb 2025 - Mar 2025",
          description:
            'FORSIKATEL is "Forum Silaturahmi Istri Karyawan Telkom dan anak Perusahaan", basically an internal personal group within Telkom',
          included: true,
          bullets: [
            {
              id: "work-forsikatel-1",
              text: "Collaborated with a team to develop a Quran recitation report web application",
              included: true,
            },
            {
              id: "work-forsikatel-2",
              text: "Implemented and integrated a RESTful API for the registration page using Formik for form handling and submission",
              included: true,
            },
            {
              id: "work-forsikatel-3",
              text: "Developed a circular progress bar that dynamically updates based on backend data",
              included: true,
            },
            {
              id: "work-forsikatel-4",
              text: "Embedded YouTube videos into the application",
              included: true,
            },
            {
              id: "work-forsikatel-5",
              text: "Integrated a carousel using Framer Motion for smooth animations",
              included: true,
            },
          ],
        },
        {
          id: "work-bangkit",
          sourceCareerSlug: "bangkit-ml",
          organization: "Bangkit Academy",
          location: "Bandung(Remote)",
          role: "Machine Learning Cohort",
          dateRange: "Feb 2023 - Jul 2023",
          description:
            "Program that sharpen individual learning and a team-based final project. 5 months program engaging in asynchronous classes via Dicoding Academy and Coursera, with access to expert consultation through discussion forums. The program offers a Machine Learning focused material, capstone project, and preparation for global certification exams upon completion.",
          included: true,
          bullets: [
            {
              id: "work-bangkit-1",
              text: "Achieved the TensorFlow Developer Certificate",
              included: true,
            },
            {
              id: "work-bangkit-2",
              text: "Help designed a Nutrition Monitor AI-based app as part of a team-based project.",
              included: true,
            },
            {
              id: "work-bangkit-3",
              text: "Scraping Nutrition value food as datasets",
              included: true,
            },
          ],
        },
      ],
      featuredProjects: [
        {
          id: "proj-tejoflow",
          sourceProjectSlug: "tejoflow-app",
          title: "Tejoflow App",
          subtitle: "Full-Stack Web Application",
          dateRange: "Aug 2025 - Sep 2025",
          description:
            "Tejoflow is the smart, modern e-wallet designed to keep your finances flowing with ease. Whether you’re checking your balance, tracking expenses, or transferring money, Tejoflow gives you full control in one sleek app.",
          included: true,
          bullets: [
            {
              id: "proj-tejoflow-1",
              text: "Built a full-stack web application using Next.js, Golang, and PostgreSQL in one month.",
              included: true,
            },
            {
              id: "proj-tejoflow-2",
              text: "Implemented server-side actions for authentication and transactions, including login, registration, top-up, and transfers.",
              included: true,
            },
            {
              id: "proj-tejoflow-3",
              text: "Developed Next.js middleware to secure and protect routes.",
              included: true,
            },
            {
              id: "proj-tejoflow-4",
              text: "Enhanced user experience by integrating Redux Persist, such as ensuring consistent transaction queries across pages.",
              included: true,
            },
            {
              id: "proj-tejoflow-5",
              text: "Automated daily exchange rate refresh with a Golang cron scheduler.",
              included: true,
            },
            {
              id: "proj-tejoflow-6",
              text: "Integrated Supabase cloud storage to support profile image uploads directly from Golang.",
              included: true,
            },
            {
              id: "proj-tejoflow-7",
              text: "Deployed application using Docker on a VPS, ensuring scalability and reliability in a production environment.",
              included: true,
            },
          ],
        },
      ],
      compactProjects: [
        {
          id: "cproj-forsikatel",
          sourceProjectSlug: null,
          title: "Quran Recitation Report Web Forsikatel",
          url: "github.com/Bismillah-Cuan-2/forsikatel-frontend/tree/dev",
          included: true,
        },
        {
          id: "cproj-nufochild",
          sourceProjectSlug: null,
          title: "NufoChild App",
          url: "github.com/NufoChild/NufoChild",
          included: true,
        },
        {
          id: "cproj-bmi",
          sourceProjectSlug: null,
          title: "BMI Calculator Web",
          url: "github.com/revou-fundamental-course/28-oct-24-Killerz1724",
          included: true,
        },
        {
          id: "cproj-daily-list",
          sourceProjectSlug: null,
          title: "Daily-List-App",
          url: "github.com/Killerz1724/Daily-List-Ap",
          included: true,
        },
        {
          id: "cproj-keeper",
          sourceProjectSlug: "keeper-app",
          title: "Keeper App ReactJS",
          url: "github.com/Killerz1724/Keeper-App",
          included: true,
        },
      ],
      organisations: [
        {
          id: "org-hmtb",
          organization: "Himpunan Mahasiswa Teknik Biomedik",
          location: "Surabaya",
          role: "Head of Media and Information",
          dateRange: "Mar 2022 - Dec 2023",
          description:
            "A student-led organization that represents and supports students within the department.",
          included: true,
          bullets: [
            {
              id: "org-hmtb-1",
              text: "Led a team of 7 developers and executed social media focused strategies to enhance organizational. Achieve overall of 97.41% Departement target performance(50+ Number of post and 1.64% Engagement Rate on Instagram)",
              included: true,
            },
          ],
        },
      ],
      hardSkills: [
        "Nextjs",
        "ReactJs",
        "Typescript",
        "Tailwind",
        "Golang",
        "PostgresSQL",
        "Python",
        "Tensorflow",
      ],
      certifications: [
        {
          id: "cert-google-it",
          title: "Google IT Automation With Python",
          issuer: "Coursera",
          year: "2023",
          included: true,
        },
        {
          id: "cert-tf",
          title: "Tensorflow Developer Certificate",
          issuer: "Tensorflow",
          year: "2023",
          included: true,
        },
        {
          id: "cert-bangkit",
          title: "Machine Learning",
          issuer: "Bangkit Academy",
          year: "2023",
          included: true,
        },
        {
          id: "cert-revou",
          title: "Certificate Attendance of Intro to Software Engineering",
          issuer: "RevoU",
          year: "2024",
          included: true,
        },
      ],
      customOtherRows: [],
    },
  },
];
