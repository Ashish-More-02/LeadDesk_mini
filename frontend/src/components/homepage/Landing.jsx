import Header from "./Header";
import Hero from "./Hero";
import LeadForm from "./LeadForm";
import Benefits from "./Benefits";
import Faq from "./Faq";
import Footer from "./Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-page">
      <Header />

      <main>
        <Hero />
        <Benefits />

        {/* the form sits on a tinted band so it reads as the page's focal point */}
        <div className="border-y border-line bg-surface/25">
          <LeadForm />
        </div>

        <Faq />
      </main>

      <Footer />
    </div>
  );
}
