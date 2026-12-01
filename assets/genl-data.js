/* NCA-GENL exam track: the KodeKloud course syllabus, mapped to this course.
 * Rendered by reference/nca-genl.html and listed on the hub (index.html).
 *   kk      true = finished on KodeKloud (update as you go)
 *   genl    slug of a GENL lesson in lessons/ that teaches this topic (written on request)
 *   main    main-course lesson numbers that also cover it (see assets/course-data.js)
 * When a GENL lesson is written, add it to `lessons` with ready: true and point its topic's `genl` at it. */
window.GENL = {
  exam: {
    name: "NVIDIA-Certified Associate: Generative AI LLMs",
    code: "NCA-GENL",
    url: "https://www.nvidia.com/en-us/learn/certification/generative-ai-llm-associate/",
    facts: "1 hour · 50–60 multiple-choice questions · $125 · valid 2 years",
    checked: "2026-10-26",
  },
  course: {
    title: "NVIDIA Generative AI LLMs Associate Certification",
    by: "KodeKloud",
    url: "https://learn.kodekloud.com/learn/courses/nvidia-generative-ai-llms-associate-certification",
    progress: "37 of 105 items (35%) on 27 Oct 2026",
  },

  lessons: [
    { n: 1, slug: "genl-0001-attention-heatmaps", ready: true, title: "Heat maps for attention weights", module: "Data Analysis", hours: 1 },
    { n: 2, slug: "genl-0002-demographic-bias", ready: true, title: "Visualizing demographic bias in training data", module: "Data Analysis", hours: 1 },
  ],

  modules: [
    { title: "Core Machine Learning and AI Knowledge", weight: 30, topics: [
      { title: "RAG architecture components", kk: true, main: [22] },
      { title: "Python package for text vectorization", kk: true },
      { title: "LLM evaluation metric for factual accuracy", kk: true, main: [3, 17] },
      { title: "Selecting embedding models for RAG", kk: true, main: [22] },
      { title: "Primary advantage of RAG vs a standalone LLM", kk: true },
      { title: "Purpose of few-shot examples in prompting", kk: true, main: [3] },
      { title: "Ensuring a chatbot uses specific documentation", kk: true },
      { title: "Preparing datasets for RAG systems", kk: true },
      { title: "Understanding the attention mechanism in transformers", kk: true, main: [5, 11], genl: "genl-0001-attention-heatmaps" },
      { title: "Prompt engineering for text summarization", kk: true, main: [3] },
      { title: "Balancing metrics for LLM production deployment", kk: true, main: [2, 3] },
      { title: "Selecting vector databases for RAG", kk: true, main: [22] },
      { title: "Defining foundation models (LLMs)", kk: true, main: [3, 5] },
      { title: "Advantage of LoRA vs full fine-tuning", kk: true, main: [3] },
      { title: "Python package for bag-of-words classification", kk: true },
    ]},
    { title: "Data Analysis", weight: 14, topics: [
      { title: "Model selection for imbalanced data (accuracy vs F1)", kk: true },
      { title: "Visualizing transformer attention weights", main: [5, 11], genl: "genl-0001-attention-heatmaps" },
      { title: "Visualizing demographic bias in training data", kk: true, genl: "genl-0002-demographic-bias" },
      { title: "Evaluating statistical significance of fine-tuning", main: [17] },
      { title: "Visualizing learned concepts in LLM representations", main: [22] },
      { title: "Visualizing correlations between LLM evaluation metrics", main: [17] },
      { title: "Visualizing the impact of context length on LLM accuracy", main: [19] },
    ]},
    { title: "Experimentation", weight: 22, topics: [
      { title: "Evaluating LLM quality without a single correct answer", main: [3] },
      { title: "Ensuring validity in A/B testing LLM prompts", main: [3] },
      { title: "Rigorous experimental design for zero-shot LLM testing", main: [3] },
      { title: "Reliable methodology for evaluating LLM hallucinations", main: [17] },
      { title: "Determining the optimal LLM context window size", main: [19] },
      { title: "Evaluating LLM bias across demographic groups" },
      { title: "Reliable human evaluation protocol for LLM outputs", main: [3] },
      { title: "Robust experimental control for measuring fine-tuning impact", main: [17] },
      { title: "Isolating the impact of training dataset size on LLM performance" },
      { title: "Reliable baseline for evaluating LLM task performance", main: [3] },
      { title: "Methodologically sound ablation study for LLMs", main: [17] },
      { title: "Rigorous statistical comparison of two LLMs", main: [17] },
    ]},
    { title: "Software Development", weight: 24, topics: [
      { title: "Monitoring high-throughput LLM production performance", main: [2, 27] },
      { title: "Python package for a RAG vector database", main: [22] },
      { title: "TensorRT technique for improving LLM inference latency", main: [14] },
      { title: "Software architecture for variable LLM workloads", main: [26] },
      { title: "Ensuring reliable performance in production LLM deployments", main: [27] },
      { title: "RAG component for determining document relevance", main: [22] },
      { title: "Reducing LLM memory footprint during deployment", main: [16] },
      { title: "Effective chunking strategy for RAG systems" },
      { title: "Python library for semantic similarity (LLM eval)", main: [22] },
      { title: "Software design principle for evolving LLM applications" },
      { title: "Managing GPU memory constraints for LLMs in Python", main: [6, 16] },
      { title: "Failure-handling pattern for high-availability LLM deployment", main: [26] },
    ]},
    { title: "Trustworthy AI", weight: 10, topics: [
      { title: "Minimizing bias in LLM fine-tuning" },
      { title: "RAG's role in LLM trustworthiness" },
      { title: "Demonstrating transparency in LLM deployment" },
      { title: "Data privacy best practices for LLMs", main: [3] },
      { title: "Protecting against prompt injection attacks" },
    ]},
  ],
};
