import { useState } from 'react'
import Header from '../header'
import Footer from '../footer'
import Hero from './Hero'
import Categories from './Categories'
import HowItWorks from './HowItWorks'
import TopTools from './ToolsTops'
import NewTools from './newtools'

export default function HomePage() {
  const [ModeAccom, setModeAccom] = useState(false)

  return (
    <>
      <Header />
      <main>
        <Hero setModeAccom={setModeAccom} />
        <HowItWorks />
        <TopTools />
        <NewTools />
        <Categories modeAccom={ModeAccom} setModeAccom={setModeAccom} />
      </main>
      <Footer />
    </>
  )
}
