import { defaultLocale, familyOffer } from "@kapesko/i18n";
import { FAQ } from "../components/FAQ";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { Invite } from "../components/Invite";
import { Learning } from "../components/Learning";
import { Footer, Header } from "../components/Navigation";
import { Pricing } from "../components/Pricing";

export function Homepage() {
  const offer = familyOffer(defaultLocale);

  return (
    <>
      <Header />
      <main id="main">
        <Hero offer={offer} />
        <HowItWorks />
        <Pricing offer={offer} />
        <Learning />
        <FAQ offer={offer} />
        <Invite offer={offer} />
      </main>
      <Footer />
    </>
  );
}
