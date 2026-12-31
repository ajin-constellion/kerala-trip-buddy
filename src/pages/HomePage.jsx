import SeoHead from '../components/SeoHead'
import HeroSection from '../components/HeroSection'
import TopDestinations from '../components/TopDestinations'
import PopularTours from '../components/PopularTours'
import UpcomingEvents from '../components/UpcomingEvents'
import WhyKerala from '../components/WhyKerala'
import WhoWeAre from '../components/WhoWeAre'
import PartnersGrid from '../components/PartnersGrid'
import HowToBook from '../components/HowToBook'
import TestimonialsMarquee from '../components/TestimonialsMarquee'
import FaqSection from '../components/FaqSection'
import JournalSection from '../components/JournalSection'

export default function HomePage() {
  return (
    <>
      <SeoHead />
      <main>
        <HeroSection />
        <TopDestinations />
        <PopularTours />
        <UpcomingEvents />
        <WhyKerala />
        <WhoWeAre />
        <PartnersGrid />
        <HowToBook />
        <TestimonialsMarquee />
        <FaqSection />
        <JournalSection />
      </main>
    </>
  )
}
