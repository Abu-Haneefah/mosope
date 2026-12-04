"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { SmoothScroll } from "./SmoothScroll";
import { PetalRain } from "./PetalRain";
import { Hero } from "./Hero";
import { Countdown } from "./Countdown";
import { OurStory } from "./OurStory";
import { Details } from "./Details";
import { Timeline } from "./Timeline";
import { GiftsSummary } from "./GiftsSummary";
import { ShareSection } from "./ShareSection";
import { DuaSection } from "./DuaSection";
import { Footer } from "./Footer";
import { AddToCalendar } from "./AddToCalendar";

export function LandingClient() {
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <PetalRain />
      <main className="flex-1 overflow-x-clip">
        <Hero onOpenCalendar={() => setCalendarOpen(true)} />
        <Countdown onOpenCalendar={() => setCalendarOpen(true)} />
        <OurStory />
        <Details />
        <Timeline />
        <GiftsSummary />
        <ShareSection />
        <DuaSection />
      </main>
      <Footer />
      <AddToCalendar
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
    </MotionConfig>
  );
}
