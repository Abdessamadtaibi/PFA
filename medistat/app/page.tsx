import Image from "next/image";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import MissionSection from "@/components/MissionSection";
import PerimetreSection from "@/components/PerimetreSection";
import Footer from "@/components/footer";

export default function Home() {
  return (
      <div className="landing-page">
          <Navbar/>
          <Hero/>
          <MissionSection/>
          <PerimetreSection/>
          <Footer/>
      </div>
  );
}
