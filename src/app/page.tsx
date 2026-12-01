import CinemaStage, { Track } from '@/components/CinemaStage';
import { Header } from '@/components/Chrome';
import { JourneyOrbit, JourneyOverlay } from '@/components/JourneyIndex';
import SideIndex from '@/components/SideIndex';
import * as S from '@/components/Sections';

export default function Home() {
  return (
    <>
      <a className="skip" href="#connect">Skip to the enquiry form</a>
      <CinemaStage />
      <Header />
      <SideIndex />
      <JourneyOrbit />
      <JourneyOverlay />
      <main>
        <S.Hero /><S.Journey /><S.Who /><S.Problems /><S.Serve /><S.Build /><S.Work />
        <S.Velocity /><S.Process /><S.Why /><S.Funnel /><S.Connect />
      </main>
      <Track />
    </>
  );
}
