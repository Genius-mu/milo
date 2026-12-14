import { I18nProvider } from '@/lib/i18n'
import ScrollEngine from '@/components/ScrollEngine'
import SoundDirector from '@/components/SoundDirector'
import SpoonCursor from '@/components/ui/SpoonCursor'
import StageLoader from '@/components/StageLoader'
import Intro from '@/components/ui/Intro'
import Nav from '@/components/ui/Nav'
import Hero from '@/components/sections/Hero'
import Pour from '@/components/sections/Pour'
import Inside from '@/components/sections/Inside'
import ActivGo from '@/components/sections/ActivGo'
import Grain from '@/components/sections/Grain'
import Quality from '@/components/sections/Quality'
import Since from '@/components/sections/Since'
import World from '@/components/sections/World'
import Champions from '@/components/sections/Champions'
import Range from '@/components/sections/Range'
import YourWay from '@/components/sections/YourWay'
import Tomorrow from '@/components/sections/Tomorrow'
import Build from '@/components/sections/Build'
import Footer from '@/components/sections/Footer'

export default function Page() {
  return (
    <I18nProvider>
      <Intro />
      <StageLoader />
      <Nav />
      <main id="content" tabIndex={-1}>
        <Hero />
        <Pour />
        <Inside />
        <ActivGo />
        <Grain />
        <Quality />
        <Since />
        <World />
        <Champions />
        <Range />
        <YourWay />
        <Tomorrow />
        <Build />
        <Footer />
      </main>
      <ScrollEngine />
      <SoundDirector />
      <SpoonCursor />
    </I18nProvider>
  )
}
