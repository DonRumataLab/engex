import assert from "node:assert/strict";
import test from "node:test";
import {
  buildGrammarLevelPreset,
  normalizeExerciseSet,
  normalizeGenerateRequest,
  sentenceTypes,
  validateGeneratedExerciseSet
} from "../src/ai/schema.js";

test("keeps only general sentence forms in sentence types", () => {
  assert.deepEqual(
    sentenceTypes.map((item) => item.id),
    ["affirmative", "negative", "questions", "imperative"]
  );
});

test("normalizes generation settings", () => {
  const settings = normalizeGenerateRequest({
    level: "B2",
    count: 100,
    topics: ["active_tenses", "unknown"],
    subtopics: { active_tenses: ["present_simple", "bad_tense"] },
    sentenceTypes: ["affirmative", "imperative"],
    exerciseTypes: ["multiple_choice", "transform_sentence", "word_order", "cloze_text", "translation"]
  });

  assert.equal(settings.level, "B2");
  assert.equal(settings.count, 30);
  assert.deepEqual(settings.topics, ["active_tenses"]);
  assert.deepEqual(settings.subtopics.active_tenses, ["present_simple"]);
  assert.deepEqual(settings.sentenceTypes, ["affirmative", "imperative"]);
  assert.deepEqual(settings.exerciseTypes, [
    "multiple_choice",
    "transform_sentence",
    "word_order",
    "cloze_text",
    "translation"
  ]);
});

test("requires selections", () => {
  assert.throws(
    () =>
      normalizeGenerateRequest({
        topics: [],
        sentenceTypes: ["affirmative"],
        exerciseTypes: ["multiple_choice"]
      }),
    /grammar topic/
  );
});

test("defaults subtopics to full catalog when no subtopics are selected", () => {
  const settings = normalizeGenerateRequest({
    topics: ["modal_verbs"],
    sentenceTypes: ["affirmative"],
    exerciseTypes: ["multiple_choice"]
  });

  assert.ok(settings.subtopics.modal_verbs.includes("can"));
  assert.ok(settings.subtopics.modal_verbs.includes("must"));
  assert.ok(settings.subtopics.modal_verbs.includes("should"));
});

test("normalizes preposition, conjunction, and interjection subtopics", () => {
  const settings = normalizeGenerateRequest({
    topics: ["prepositions", "conjunctions", "interjections"],
    subtopics: {
      prepositions: ["prepositions_time", "bad_preposition"],
      conjunctions: ["subordinating_condition"],
      interjections: ["interjections_surprise"]
    },
    sentenceTypes: ["affirmative"],
    exerciseTypes: ["multiple_choice"]
  });

  assert.deepEqual(settings.subtopics.prepositions, ["prepositions_time"]);
  assert.deepEqual(settings.subtopics.conjunctions, ["subordinating_condition"]);
  assert.deepEqual(settings.subtopics.interjections, ["interjections_surprise"]);
});

test("preserves a partial subtopic selection", () => {
  const settings = normalizeGenerateRequest({
    topics: ["active_tenses"],
    subtopics: { active_tenses: ["present_simple", "past_simple"] },
    sentenceTypes: ["affirmative"],
    exerciseTypes: ["multiple_choice"]
  });

  assert.deepEqual(settings.subtopics.active_tenses, ["present_simple", "past_simple"]);
});

test("builds cumulative grammar presets by level", () => {
  const a2 = buildGrammarLevelPreset("A2");
  const b1 = buildGrammarLevelPreset("B1");

  assert.ok(a2.subtopics.active_tenses.includes("present_simple"));
  assert.ok(a2.subtopics.active_tenses.includes("past_continuous"));
  assert.ok(!a2.subtopics.active_tenses.includes("past_perfect"));

  assert.ok(b1.subtopics.active_tenses.includes("present_simple"));
  assert.ok(b1.subtopics.active_tenses.includes("past_continuous"));
  assert.ok(b1.subtopics.active_tenses.includes("past_perfect"));
  assert.ok(!b1.subtopics.active_tenses.includes("future_perfect"));
});

test("constrains generated task metadata to selected settings", () => {
  const exerciseSet = normalizeExerciseSet(
    {
      title: "Practice",
      tasks: [
        {
          id: "1",
          type: "bad_type",
          topic: "active_t",
          sentenceType: "bad_sentence",
          instruction: "Choose.",
          prompt: "He ___ every day.",
          options: ["read", "reads"],
          correctAnswer: "reads"
        }
      ]
    },
    {
      topics: ["active_tenses"],
      sentenceTypes: ["affirmative"],
      exerciseTypes: ["multiple_choice"]
    }
  );

  assert.equal(exerciseSet.tasks[0].type, "multiple_choice");
  assert.equal(exerciseSet.tasks[0].topic, "active_tenses");
  assert.equal(exerciseSet.tasks[0].sentenceType, "affirmative");
});

test("deduplicates generated options case-insensitively", () => {
  const exerciseSet = normalizeExerciseSet({
    tasks: [
      {
        type: "multiple_choice",
        instruction: "Choose.",
        prompt: "He ___.",
        options: ["read", "reads", "READ", "reads"],
        correctAnswer: "reads"
      }
    ]
  });

  assert.deepEqual(exerciseSet.tasks[0].options, ["read", "reads"]);
});

test("strips choice prefixes from generated multiple-choice answers and prompt", () => {
  const exerciseSet = normalizeExerciseSet({
    tasks: [
      {
        type: "multiple_choice",
        instruction: "Choose.",
        prompt: "He ____ a book last night.\nA) reads\nB) read",
        options: ["reads", "read"],
        correctAnswer: "B) read"
      }
    ]
  });

  assert.equal(exerciseSet.tasks[0].prompt, "He ____ a book last night.");
  assert.equal(exerciseSet.tasks[0].correctAnswer, "read");
});

test("makes duplicate AI task IDs unique", () => {
  const duplicate = {
    id: "task-1",
    type: "multiple_choice",
    instruction: "Choose.",
    prompt: "He ___ a doctor.",
    options: ["is", "was", "has", "works"],
    correctAnswer: "is"
  };
  const exerciseSet = normalizeExerciseSet({ tasks: [duplicate, duplicate, { ...duplicate, id: "task-1-2" }] });

  assert.deepEqual(
    exerciseSet.tasks.map((task) => task.id),
    ["task-1", "task-1-2", "task-1-2-2"]
  );
});

test("preserves recent prompts and rejects repeated generated prompts", () => {
  const settings = normalizeGenerateRequest({
    topics: ["active_tenses"],
    sentenceTypes: ["affirmative"],
    exerciseTypes: ["multiple_choice"],
    count: 1,
    avoidPrompts: ["She is reading by the window."]
  });
  const exerciseSet = normalizeExerciseSet({
    tasks: [{
      id: "1",
      type: "multiple_choice",
      instruction: "Choose.",
      prompt: "  She is reading by the window. ",
      options: ["is reading", "reads", "read", "has read"],
      correctAnswer: "is reading"
    }]
  }, settings);

  assert.deepEqual(settings.avoidPrompts, ["She is reading by the window."]);
  assert.match(validateGeneratedExerciseSet(exerciseSet, settings), /repeats a prompt/);
});
