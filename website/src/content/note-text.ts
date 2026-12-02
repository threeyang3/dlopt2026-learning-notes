const rawNotes = import.meta.glob(
  [
    "../../../notes/Lecture-01_Introduction.md",
    "../../../notes/Lecture-02_Linear-Algebra-I.md",
    "../../../notes/Lecture-03_Linear-Algebra-II.md",
    "../../../notes/Lecture-04_Probability-and-Statistics.md",
    "../../../notes/Lecture-05_Gradient-Descent.md",
    "../../../notes/Lecture-06_Stochastic-Gradient-Descent.md",
    "../../../notes/Lecture-07_Transformer-and-LLM-I.md",
    "../../../notes/Lecture-08_Transformer-and-LLM-II.md",
    "../../../notes/Lecture-09_Advanced-Optimizers.md",
    "../../../notes/Lecture-10_Subspace-Optimizers.md",
    "../../../notes/Lecture-11_Zeroth-Order-Optimizers.md",
    "../../../notes/Lecture-12_Distributed-Optimizers.md",
    "../../../notes/Lecture-13_Mixed-Precision-Training.md",
    "../../../notes/Lecture-14_Efficient-Fine-Tuning-and-Inference.md",
    "../../../notes/Supplement-Language-Models.md",
  ],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;
export function noteText(slug: string) {
  return rawNotes["../../../notes/" + slug + ".md"] ?? "";
}
