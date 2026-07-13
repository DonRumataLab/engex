import { buildCheckPrompt, buildGeneratePrompt } from "../prompts.js";
import { extractJsonObject } from "../json.js";
import {
  normalizeCheckResult,
  normalizeExerciseSet,
  validateGeneratedExerciseSet,
  validateRawExerciseSet
} from "../schema.js";

export class AiProvider {
  constructor(name) {
    this.name = name;
  }

  async generateExercises(settings) {
    let feedback = "";

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const raw = await this.completeJson(buildGeneratePrompt(settings, feedback));
      const rawExerciseSet = extractJsonObject(raw);
      const rawValidationError = validateRawExerciseSet(rawExerciseSet, settings);
      const exerciseSet = normalizeExerciseSet(rawExerciseSet, settings);
      const validationError = rawValidationError || validateGeneratedExerciseSet(exerciseSet, settings);

      if (!validationError) {
        return {
          ...exerciseSet,
          tasks: exerciseSet.tasks.slice(0, settings.count)
        };
      }

      feedback = `${validationError} Generate exactly ${settings.count} tasks and follow the JSON contract.`;
    }

    throw new Error("AI did not generate the requested number of tasks. Please try again.");
  }

  async checkAnswers(checkRequest) {
    const unanswered = checkRequest.answers.filter((answer) => !String(answer.value || "").trim());
    const answered = checkRequest.answers.filter((answer) => String(answer.value || "").trim());
    const normalized = answered.length
      ? normalizeCheckResult(extractJsonObject(await this.completeJson(buildCheckPrompt({ answers: answered }))))
      : { results: [] };
    const byId = new Map(normalized.results.map((item) => [item.taskId, item]));

    return {
      results: checkRequest.answers.map((answer) => {
        if (unanswered.includes(answer)) {
          return {
            taskId: answer.taskId,
            correct: false,
            score: 0,
            correctAnswer: String(answer.task?.correctAnswer || ""),
            explanation: "No answer was provided. Enter an answer and check the exercise again."
          };
        }

        if (answer.task?.type === "fix_error") {
          const expected = normalizeExact(answer.task?.correctAnswer);
          const actual = normalizeExact(answer.value);
          const correct = Boolean(expected) && actual === expected;
          return {
            taskId: answer.taskId,
            correct,
            score: correct ? 1 : 0,
            correctAnswer: String(answer.task?.correctAnswer || ""),
            explanation: correct
              ? `Correct. ${englishTaskExplanation(answer.task) || "The grammatical error was corrected properly."}`
              : `The answer does not match the grammatically correct form. ${englishTaskExplanation(answer.task) || "Check the grammatical form that needs to be changed."}`
          };
        }

        const result = byId.get(answer.taskId);
        return {
          taskId: answer.taskId,
          correct: Boolean(result?.correct),
          score: Number(result?.score || 0),
          correctAnswer: String(answer.task?.correctAnswer || result?.correctAnswer || ""),
          explanation: englishResultExplanation(result, answer)
        };
      })
    };
  }

  async completeJson() {
    throw new Error("Provider must implement completeJson.");
  }
}

function normalizeExact(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "");
}

function englishTaskExplanation(task) {
  const explanation = String(task?.explanation || "").trim();
  return containsCyrillic(explanation) ? "" : explanation;
}

function englishResultExplanation(result, answer) {
  const explanation = String(result?.explanation || "").trim();
  if (explanation && !containsCyrillic(explanation)) return explanation;

  const taskExplanation = englishTaskExplanation(answer.task);
  if (result?.correct) {
    return taskExplanation || "Correct. The answer uses the required grammatical form.";
  }
  return taskExplanation || "The answer needs correction. Compare it with the expected grammatical form.";
}

function containsCyrillic(value) {
  return /[А-Яа-яЁё]/.test(String(value || ""));
}
