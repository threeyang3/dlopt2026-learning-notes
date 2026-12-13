import { createContext, useEffect, useState, type ReactNode } from "react";
import { headingSlug } from "../content/heading-slug";

type ReadingSteps = Record<string, number | undefined>;
export const proofId = (question: string) => "proof-" + headingSlug(question);

export const ProofMode = createContext<{
  active?: string;
  steps: ReadingSteps;
  diagrams: Record<string, boolean>;
  toggleDiagrams: (id: string) => void;
  select: (id: string, step: number | undefined) => void;
  reset: () => void;
}>({
  steps: {},
  diagrams: {},
  toggleDiagrams: () => {},
  select: () => {},
  reset: () => {},
});

// Each proof can be read separately without moving another proof further up
// the page. Keep diagrams mounted so navigating steps preserves their values.
export function ProofModeProvider({
  children,
  active,
}: {
  children: ReactNode;
  active?: string;
}) {
  const [steps, setSteps] = useState<ReadingSteps>({});
  const [diagrams, setDiagrams] = useState<Record<string, boolean>>({});
  function toggleDiagrams(id: string) {
    setDiagrams((old) => ({ ...old, [id]: !old[id] }));
  }
  function reset() {
    setSteps({});
    setDiagrams({});
  }
  useEffect(() => {
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  function select(id: string, step: number | undefined) {
    setSteps((old) => ({ ...old, [id]: step }));
  }
  return (
    <ProofMode.Provider
      value={{ active, steps, diagrams, toggleDiagrams, select, reset }}
    >
      {children}
    </ProofMode.Provider>
  );
}
