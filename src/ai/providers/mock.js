import { AiProvider } from "./base.js";

export class MockProvider extends AiProvider {
  constructor() {
    super("mock");
  }

  async generateExercises(settings) {
    const tasks = Array.from({ length: settings.count }, (_, index) => {
      const type = settings.exerciseTypes[index % settings.exerciseTypes.length];
      const topic = settings.topics[index % settings.topics.length];
      const sentenceType = settings.sentenceTypes[index % settings.sentenceTypes.length];
      return makeTask(index + 1, type, topic, sentenceType);
    });

    return { title: "Grammar practice", tasks };
  }

  async checkAnswers(checkRequest) {
    return {
      results: checkRequest.answers.map((answer) => {
        const expected = String(answer.task?.correctAnswer || "").trim().toLowerCase();
        const actual = String(answer.value || "").trim().toLowerCase();
        const correct = expected && actual === expected;
        return {
          taskId: answer.taskId,
          correct,
          score: correct ? 1 : 0,
          correctAnswer: answer.task?.correctAnswer || "",
          explanation: correct
            ? "Correct. The answer matches the expected form."
            : "Check the verb form, word order, and the required grammatical structure."
        };
      })
    };
  }
}

function makeTask(number, type, topic, sentenceType) {
  const common = {
    id: `task-${number}`,
    type,
    topic,
    sentenceType,
    explanation: "This task practises the selected grammar topic."
  };

  if (type === "multiple_choice") {
    return {
      ...common,
      instruction: "Выберите правильный вариант.",
      prompt: "By this time tomorrow, she ___ the report.",
      options: ["will finish", "will have finished", "finishes", "has finished"],
      correctAnswer: "will have finished"
    };
  }

  if (type === "fill_blank") {
    return {
      ...common,
      instruction: "Впишите недостающее слово или слова.",
      prompt: "If I had known, I ___ have called you earlier.",
      options: [],
      correctAnswer: "would"
    };
  }

  if (type === "fix_error") {
    return {
      ...common,
      instruction: "Исправьте ошибку в предложении.",
      prompt: "She don't like waiting for buses.",
      options: [],
      correctAnswer: "She doesn't like waiting for buses."
    };
  }

  return {
    ...common,
    instruction: "Напишите предложение на английском.",
    prompt: "Напишите вопрос с хвостиком: Он уже закончил работу, не так ли?",
    options: [],
    correctAnswer: "He has already finished the work, hasn't he?"
  };
}
