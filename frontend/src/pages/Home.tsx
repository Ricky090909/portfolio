import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Hero } from '../components/sections/Hero'
import { About } from '../components/sections/About'
import { DomainExpertise } from '../components/sections/DomainExpertise'
import { Skills } from '../components/sections/Skills'
import { Experience } from '../components/sections/Experience'
import { Projects } from '../components/sections/Projects'
import { SystemDesign } from '../components/sections/SystemDesign'
import { Delivery } from '../components/sections/Delivery'

export function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <DomainExpertise />
        <Skills />
        <Experience />
        <Projects />
        <SystemDesign />
        <Delivery />
      </main>
      <Footer />
    </>
  )
}
