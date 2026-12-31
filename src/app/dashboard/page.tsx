import AnimateOnScroll from "@/lib/AnimateOnScroll";
import clsx from "clsx";
import Career from "./Career";
import Headline from "./Headline";
import LatestCareer from "./LatestCareer";
import Projects from "./Projects";
import Skills from "./Skills";

export const revalidate = 60;

const Dashboard = () => {
  return (
    <div className={clsx("w-full flex flex-col items-center gap-20 lg:gap-28")}>
      <Headline />
      <AnimateOnScroll className="w-full">
        <LatestCareer />
      </AnimateOnScroll>
      <AnimateOnScroll className="w-full">
        <Skills />
      </AnimateOnScroll>
      <AnimateOnScroll className="w-full">
        <Career />
      </AnimateOnScroll>
      <AnimateOnScroll className="w-full">
        <Projects />
      </AnimateOnScroll>
    </div>
  );
};

export default Dashboard;
