"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import type { Destination } from "@/data/destinations";
import { LoadingScreen } from "./LoadingScreen";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { StatsSection } from "./StatsSection";
import { DestinationExplorer } from "./DestinationExplorer";
import { DestinationModal } from "./DestinationModal";
import { PakistanMap } from "./PakistanMap";
import { TripPlannerSection } from "./TripPlannerSection";
import { TipsCarousel } from "./TipsCarousel";
import { ChatbotWidget, type ChatbotHandle } from "./ChatbotWidget";

export function SafarnamaClientShell({ footer }: { footer: ReactNode }) {
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] =
    useState<Destination | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const chatRef = useRef<ChatbotHandle>(null);

  const askMusafir = useCallback((prompt: string) => {
    chatRef.current?.sendPrompt(prompt);
  }, []);

  return (
    <>
      <LoadingScreen />
      <Navbar onOpenChat={() => setChatOpen(true)} />

      <main id="main-content" className="flex-1">
        <HeroSection onOpenChat={() => setChatOpen(true)} />
        <StatsSection />
        <DestinationExplorer
          highlightedId={highlightedId}
          onHighlight={setHighlightedId}
          onSelectDestination={setSelectedDestination}
        />
        <PakistanMap
          highlightedId={highlightedId}
          onHighlight={setHighlightedId}
          onSelectDestination={setSelectedDestination}
        />
        <TripPlannerSection onSubmitPlan={askMusafir} />
        <TipsCarousel />
      </main>

      {footer}

      <DestinationModal
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
        onAskMusafir={askMusafir}
      />

      <ChatbotWidget
        ref={chatRef}
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
      />
    </>
  );
}
