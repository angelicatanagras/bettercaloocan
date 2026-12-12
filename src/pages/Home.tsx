import Hero from '../components/sections/Hero';
import StatsBar from '../components/sections/StatsBar';
import BudgetSection from '../components/home/BudgetSection';
import ServicesSection from '../components/home/ServicesSection';
import ZoneSelectorSection from '../components/home/ZoneSelectorSection';
import HistorySection from '../components/home/HistorySection';
import LeadershipSection from '../components/home/LeadershipSection';
import SEO from '../components/SEO';

const Home: React.FC = () => {
  return (
    <>
      <SEO
        title="Home"
        description="Official website of your local government. Access government services, information, and resources."
        keywords="government, local government, services, public services, civic services"
      />
      <main className="flex-grow">
        <Hero />
        <StatsBar />
        <BudgetSection />
        <ServicesSection />
        <ZoneSelectorSection />
        <HistorySection />
        <LeadershipSection />
      </main>
    </>
  );
};

export default Home;
