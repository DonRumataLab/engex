import { exerciseTypes, grammarTopics, sentenceTypes } from "./schema.js";

export function buildGeneratePrompt(settings, feedback = "") {
  return [
    "Create English grammar practice tasks for Russian-speaking learners.",
    "Return only valid JSON. Do not include markdown.",
    "The JSON shape must be:",
    JSON.stringify({
      title: "string",
      tasks: [
        {
          id: "string",
          type: "multiple_choice | fill_blank | write_sentence | fix_error | transform_sentence | word_order | cloze_text | translation",
          topic: "string",
          sentenceType: "string",
          instruction: "short Russian instruction",
          prompt: "task text",
          options: ["only for multiple_choice"],
          correctAnswer: "string",
          explanation: "short English explanation"
        }
      ]
    }),
    `Level: ${settings.level}.`,
    `Task count: ${settings.count}. Return exactly ${settings.count} tasks, no fewer and no more.`,
    feedback ? `Important correction from the previous attempt: ${feedback}` : "",
    `Allowed grammar topic IDs: ${settings.topics.join(", ")}.`,
    `Allowed grammar topic labels: ${labels(settings.topics, grammarTopics)}.`,
    `Selected grammar subtopics: ${formatSubtopics(settings.subtopics)}.`,
    `Allowed sentence type IDs: ${settings.sentenceTypes.join(", ")}.`,
    `Allowed sentence type labels: ${labels(settings.sentenceTypes, sentenceTypes)}.`,
    `Allowed exercise type IDs: ${settings.exerciseTypes.join(", ")}.`,
    `Allowed exercise type labels: ${labels(settings.exerciseTypes, exerciseTypes)}.`,
    `Use this batch's scenario palette: ${(settings.scenarioThemes || []).join(", ")}.`,
    settings.avoidPrompts?.length
      ? `Do not repeat or lightly paraphrase these recent prompts: ${JSON.stringify(settings.avoidPrompts)}.`
      : "There are no previous prompts for this session yet.",
    "Use natural, modern English. Avoid obscure vocabulary.",
    "Make every task feel like a different real-life situation. Vary people, places, actions, objects, time references, vocabulary, and sentence openings.",
    "Avoid generic textbook cliches about being a doctor, reading a book, going to the park, or doing something every day unless the selected grammar absolutely requires that context.",
    "Do not reuse the same main noun, profession, activity, or setting in more than one task in the batch.",
    "For multiple_choice, fill_blank, and fix_error tasks, the task prompt, answer options, and correctAnswer must be in English only.",
    "Never put Russian words or Russian answer options inside prompt, options, or correctAnswer for multiple_choice, fill_blank, or fix_error tasks.",
    "Bad example: prompt 'Я ___ завтра в магазин.' with options ['иду','пойду']. Good example: prompt 'I ___ to the store tomorrow.' with options ['go','will go','went','have gone'].",
    "For write_sentence tasks, the prompt must be a clear Russian sentence or Russian idea that the learner should translate into English.",
    "Russian is allowed only in instruction and in prompts that explicitly require Russian source text.",
    "The topic field must be one of the allowed grammar topic IDs exactly.",
    "The sentenceType field must be one of the allowed sentence type IDs exactly.",
    "The type field must be one of the allowed exercise type IDs exactly.",
    "For multiple_choice tasks, include exactly 4 options and one correctAnswer matching one option.",
    "For multiple_choice tasks, all 4 options must be English words or English phrases.",
    "For fill_blank tasks, use one or two blanks marked as ___.",
    "For write_sentence tasks, instruction must say in Russian that the learner should write the given Russian sentence in English; correctAnswer must be a complete English sentence.",
    "For fix_error tasks, include one grammatical mistake in an English sentence.",
    "For transform_sentence tasks, ask in Russian to transform one English sentence into another form, such as active to passive or direct speech to reported speech. The prompt must contain the source English sentence and the required transformation.",
    "For word_order tasks, provide scrambled English words in the prompt and ask in Russian to make a correct English sentence.",
    "For cloze_text tasks, provide a short English text with 2-4 blanks marked as ___ and ask the learner to fill all gaps.",
    "For translation tasks, prompt must clearly say whether to translate from Russian to English or English to Russian. Prefer Russian to English for Russian-speaking learners.",
    "For imperative sentenceType, generate commands, requests, warnings, invitations, or instructions.",
    "Use sentenceType questions for all question forms. Specific question kinds such as Yes/No, Wh-, negative, indirect, and tag questions are controlled only by the selected questions_structure grammar subtopics.",
    "The explanation must always be in English, grammatically accurate, and mention the key signal word or structure when relevant.",
    "Mix the selected categories and scenario themes as evenly as possible."
  ].join("\n");
}

export function buildCheckPrompt(checkRequest) {
  return [
    "Check English grammar exercise answers for Russian-speaking learners.",
    "Return only valid JSON. Do not include markdown.",
    "The JSON shape must be:",
    JSON.stringify({
      results: [
        {
          taskId: "string",
          correct: true,
          score: 1,
          correctAnswer: "string",
          explanation: "short English explanation"
        }
      ]
    }),
    "Use strict grammar checking, but accept natural equivalent answers for free-form tasks.",
    "For multiple_choice, compare the answer with correctAnswer exactly after trimming.",
    "For fix_error, the learner's correction must match correctAnswer grammatically. Never mark it correct when a verb form or other grammatical form differs from correctAnswer.",
    "The correct boolean, score, correctAnswer, and explanation must agree with each other. If the learner answer differs grammatically from correctAnswer, correct must be false and score must be 0.",
    "For every answer below, return one result with score from 0 to 1.",
    "Every result must contain a useful, non-empty English explanation, including correct answers.",
    "All feedback and explanations must be in English. Never translate correctAnswer into Russian.",
    "Explain in English why the answer is correct or incorrect and name the relevant grammar rule briefly.",
    JSON.stringify(checkRequest.answers)
  ].join("\n");
}

function labels(ids, catalog) {
  const byId = new Map(catalog.map((item) => [item.id, item.label]));
  return ids.map((id) => byId.get(id) || id).join(", ");
}

function formatSubtopics(subtopics = {}) {
  const entries = Object.entries(subtopics);
  if (!entries.length) return "use all selected topic coverage.";
  return entries.map(([topic, values]) => `${topic}: ${values.join(", ")}`).join("; ");
}
