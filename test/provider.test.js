import assert from "node:assert/strict";
import test from "node:test";
import { AiProvider } from "../src/ai/providers/base.js";

class SequenceProvider extends AiProvider {
  constructor(responses) {
    super("sequence");
    this.responses = Array.isArray(responses) ? responses : [responses];
    this.calls = 0;
  }

  async completeJson() {
    const response = this.responses[this.calls] || this.responses.at(-1);
    this.calls += 1;
    return JSON.stringify(response);
  }
}

const settings = {
  level: "B1",
  count: 2,
  topics: ["active_tenses"],
  sentenceTypes: ["affirmative"],
  exerciseTypes: ["multiple_choice"]
};

test("retries when provider returns too few generated tasks", async () => {
  const provider = new SequenceProvider([
    { title: "Practice", tasks: [task("1")] },
    { title: "Practice", tasks: [task("1"), task("2")] }
  ]);

  const result = await provider.generateExercises(settings);

  assert.equal(provider.calls, 2);
  assert.equal(result.tasks.length, 2);
});

test("trims generated tasks to requested count", async () => {
  const provider = new SequenceProvider({
    title: "Practice",
    tasks: [task("1"), task("2"), task("3")]
  });

  const result = await provider.generateExercises(settings);

  assert.equal(provider.calls, 1);
  assert.deepEqual(
    result.tasks.map((item) => item.id),
    ["1", "2"]
  );
});

test("retries write-sentence tasks without Russian prompt", async () => {
  const provider = new SequenceProvider([
    { title: "Practice", tasks: [writeTask("Write a negative passive sentence."), task("2")] },
    { title: "Practice", tasks: [writeTask("Эту машину не ремонтировали вчера."), task("2")] }
  ]);

  const result = await provider.generateExercises({
    ...settings,
    exerciseTypes: ["write_sentence", "multiple_choice"]
  });

  assert.equal(provider.calls, 2);
  assert.equal(result.tasks[0].prompt, "Эту машину не ремонтировали вчера.");
});

test("retries when provider returns exercise types outside selected settings", async () => {
  const provider = new SequenceProvider([
    { title: "Practice", tasks: [task("1"), writeTask("Эту машину не ремонтировали вчера.")] },
    {
      title: "Practice",
      tasks: [writeTask("Эту машину не ремонтировали вчера."), writeTask("Письмо не было отправлено утром.")]
    }
  ]);

  const result = await provider.generateExercises({
    ...settings,
    exerciseTypes: ["write_sentence"]
  });

  assert.equal(provider.calls, 2);
  assert.deepEqual(
    result.tasks.map((item) => item.type),
    ["write_sentence", "write_sentence"]
  );
});

test("retries multiple-choice tasks with Russian answer options", async () => {
  const provider = new SequenceProvider([
    {
      title: "Practice",
      tasks: [
        {
          ...task("1"),
          prompt: "Я ___ завтра в магазин.",
          options: ["иду", "пойду", "хожу", "ходил"],
          correctAnswer: "пойду"
        },
        task("2")
      ]
    },
    { title: "Practice", tasks: [task("1"), task("2")] }
  ]);

  const result = await provider.generateExercises(settings);

  assert.equal(provider.calls, 2);
  assert.equal(result.tasks[0].prompt, "He ____ every day.");
  assert.deepEqual(result.tasks[0].options, ["reads", "read", "reading", "is read"]);
});

test("marks empty answers wrong without calling AI and always explains them", async () => {
  const provider = new SequenceProvider({ results: [] });
  const result = await provider.checkAnswers({
    answers: [{ taskId: "1", value: "", task: task("1") }]
  });

  assert.equal(provider.calls, 0);
  assert.equal(result.results[0].correct, false);
  assert.equal(result.results[0].score, 0);
  assert.match(result.results[0].explanation, /No answer was provided/);
});

test("fills in a missing AI result and explanation", async () => {
  const provider = new SequenceProvider({ results: [] });
  const result = await provider.checkAnswers({
    answers: [{ taskId: "1", value: "reads", task: task("1") }]
  });

  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].correct, false);
  assert.ok(result.results[0].explanation);
});

test("does not accept an incorrect fix-error answer even when AI marks it correct", async () => {
  const provider = new SequenceProvider({
    results: [{ taskId: "fix-1", correct: true, score: 1, correctAnswer: "They have gone to the park.", explanation: "Верно." }]
  });
  const result = await provider.checkAnswers({
    answers: [{
      taskId: "fix-1",
      value: "They have went to the park",
      task: {
        type: "fix_error",
        correctAnswer: "They have gone to the park.",
        explanation: "После have нужна третья форма глагола: gone."
      }
    }]
  });

  assert.equal(result.results[0].correct, false);
  assert.equal(result.results[0].score, 0);
  assert.equal(result.results[0].correctAnswer, "They have gone to the park.");
  assert.match(result.results[0].explanation, /grammatical form/);
});

test("keeps the task correct answer and replaces Russian AI feedback with English", async () => {
  const provider = new SequenceProvider({
    results: [{ taskId: "1", correct: true, score: 1, correctAnswer: "будем иметь", explanation: "Ответ правильный." }]
  });
  const result = await provider.checkAnswers({
    answers: [{ taskId: "1", value: "will have", task: { ...task("1"), correctAnswer: "will have" } }]
  });

  assert.equal(result.results[0].correctAnswer, "will have");
  assert.doesNotMatch(result.results[0].explanation, /[А-Яа-яЁё]/);
  assert.ok(result.results[0].explanation);
});

function task(id) {
  const prompts = {
    "1": "He ____ every day.",
    "2": "Maya ____ the morning briefing each day.",
    "3": "Our new colleague ____ the reports before lunch."
  };
  return {
    id,
    type: "multiple_choice",
    topic: "active_tenses",
    sentenceType: "affirmative",
    instruction: "Choose.",
    prompt: prompts[id] || `The participant ${id} ____ the update each morning.`,
    options: ["reads", "read", "reading", "is read"],
    correctAnswer: "reads"
  };
}

function writeTask(prompt) {
  return {
    id: "write-1",
    type: "write_sentence",
    topic: "passive_tenses",
    sentenceType: "negative",
    instruction: "Напишите предложение на английском.",
    prompt,
    options: [],
    correctAnswer: "This car was not repaired yesterday."
  };
}
