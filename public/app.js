const state = {
  schema: null,
  exerciseSet: null,
  results: null,
  promptHistory: [],
  exerciseProvider: null
};

const labels = {
  active_tenses: "Все активные времена",
  future_forms: "Будущее: will, going to, Present Continuous и др.",
  passive_tenses: "Все пассивные времена",
  future_in_the_past: "Future in the past",
  modal_verbs: "Модальные глаголы",
  prepositions: "Предлоги",
  conjunctions: "Союзы",
  interjections: "Междометия",
  conditionals: "Условные предложения",
  reported_speech: "Косвенная речь",
  articles_nouns: "Существительные и артикли",
  adjectives_adverbs: "Прилагательные и наречия",
  verb_patterns: "Глагольные конструкции",
  questions_structure: "Вопросы и структура",
  advanced_syntax: "Продвинутый синтаксис",
  present_simple: "Present Simple",
  present_continuous: "Present Continuous",
  present_perfect: "Present Perfect",
  present_perfect_continuous: "Present Perfect Continuous",
  past_simple: "Past Simple",
  past_continuous: "Past Continuous",
  past_perfect: "Past Perfect",
  past_perfect_continuous: "Past Perfect Continuous",
  future_simple: "Future Simple",
  future_continuous: "Future Continuous",
  future_perfect: "Future Perfect",
  future_perfect_continuous: "Future Perfect Continuous",
  present_simple_passive: "Present Simple Passive",
  present_continuous_passive: "Present Continuous Passive",
  present_perfect_passive: "Present Perfect Passive",
  past_simple_passive: "Past Simple Passive",
  past_continuous_passive: "Past Continuous Passive",
  past_perfect_passive: "Past Perfect Passive",
  future_simple_passive: "Future Simple Passive",
  future_perfect_passive: "Future Perfect Passive",
  modal_passive: "Modal Passive",
  would_future: "would + verb",
  was_were_going_to: "was/were going to",
  was_were_to: "was/were to",
  was_were_about_to: "was/were about to",
  future_in_past_continuous: "would be doing",
  future_in_past_perfect: "would have done",
  will: "will",
  be_going_to: "be going to",
  present_continuous_future: "Present Continuous для будущего",
  present_simple_timetable: "Present Simple для расписаний",
  be_about_to: "be about to",
  be_to: "be to",
  future_continuous_arrangement: "Future Continuous для договоренностей",
  can: "can / could / be able to",
  could: "could",
  may: "may / might",
  might: "might",
  must: "must / have to / mustn't",
  have_to: "have to",
  should: "should / ought to",
  ought_to: "ought to",
  need_to: "need to / needn't",
  need_modal: "need как модальный",
  neednt: "needn't",
  mustnt: "mustn't",
  had_better: "had better",
  would_rather: "would rather / would sooner",
  would: "would",
  shall: "shall для предложений и вопросов",
  modals_deduction: "must be / can't be",
  modal_perfect: "should have / could have",
  advanced_modals: "advanced modals",
  prepositions_place: "Место: in, on, at, near",
  prepositions_time: "Время: in, on, at, by, until",
  prepositions_movement: "Движение: to, into, onto, through",
  prepositions_direction: "Направление: from, toward, across, along",
  prepositions_reason: "Причина/цель: for, because of, due to",
  prepositions_agent: "Исполнитель/инструмент: by, with",
  prepositions_dependence: "Зависимые предлоги",
  prepositional_phrases: "Предложные фразы",
  coordinating_conjunctions: "Сочинительные: and, but, or, so",
  subordinating_time: "Время: when, while, before, after",
  subordinating_reason: "Причина: because, since, as",
  subordinating_condition: "Условие: if, unless, provided that",
  subordinating_contrast: "Контраст: although, though, whereas",
  subordinating_purpose: "Цель/следствие: so that, in order that",
  correlative_conjunctions: "Парные: either...or, neither...nor",
  conjunctive_adverbs: "Связующие наречия: however, therefore",
  interjections_surprise: "Удивление: wow, oh, really",
  interjections_pain: "Боль: ouch, ow",
  interjections_relief: "Облегчение: phew, whew",
  interjections_greeting: "Приветствие: hi, hello, hey",
  interjections_agreement: "Согласие: yes, okay, sure",
  interjections_disagreement: "Несогласие: no, nope",
  interjections_attention: "Внимание: hey, listen",
  interjections_hesitation: "Пауза/сомнение: um, er, well",
  affirmative: "Утвердительные",
  negative: "Негативные",
  questions: "Вопросы",
  imperative: "Повелительные предложения",
  multiple_choice: "Выбор из вариантов",
  fill_blank: "Вписать слово или слова",
  write_sentence: "Полностью написать на английском",
  fix_error: "Исправить ошибку",
  transform_sentence: "Трансформация предложений",
  word_order: "Составить из слов",
  cloze_text: "Пропуски в тексте",
  translation: "Перевод"
};

const form = document.querySelector("#settingsForm");
const exerciseForm = document.querySelector("#exerciseForm");
const emptyState = document.querySelector("#emptyState");
const checkButton = document.querySelector("#checkButton");
const generateButton = document.querySelector("#generateButton");
const exerciseTitle = document.querySelector("#exerciseTitle");
const exerciseMeta = document.querySelector("#exerciseMeta");
const results = document.querySelector("#results");
const providerStatus = document.querySelector("#providerStatus");
const providerSelect = document.querySelector("#provider");
const settingsPanel = document.querySelector("#settingsPanel");
const settingsToggle = document.querySelector("#settingsToggle");
const practiceToggle = document.querySelector("#practiceToggle");
const practiceBody = document.querySelector("#practiceBody");

init();

settingsToggle.addEventListener("click", () => {
  const collapsed = settingsPanel.classList.toggle("is-collapsed");
  settingsToggle.setAttribute("aria-expanded", String(!collapsed));
  settingsToggle.textContent = collapsed ? "Показать" : "Свернуть";
});

practiceToggle.addEventListener("click", () => {
  const collapsed = practiceBody.toggleAttribute("hidden");
  practiceToggle.setAttribute("aria-expanded", String(!collapsed));
  practiceToggle.textContent = collapsed ? "Развернуть" : "Свернуть";
});

async function init() {
  try {
    const [schema, providers] = await Promise.all([apiGet("/api/schema"), apiGet("/api/providers")]);
    state.schema = schema;
    renderCatalog("topics", schema.grammarTopics, true);
    renderCatalog("sentenceTypes", schema.sentenceTypes, true);
    renderCatalog("exerciseTypes", schema.exerciseTypes, true);
    renderProvider(providers);
    applyLevelPreset(document.querySelector("#level").value);
  } catch (error) {
    showToast(error.message);
  }
}

document.querySelector("#level").addEventListener("change", (event) => {
  applyLevelPreset(event.target.value);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(generateButton, true, "Создаю...");
  results.innerHTML = "";

  try {
    const settings = readSettings();
    const exerciseSet = await apiPost("/api/exercises/generate", settings);
    state.exerciseSet = exerciseSet;
    state.exerciseProvider = settings.provider;
    state.results = null;
    renderExercise(exerciseSet);
  } catch (error) {
    showToast(error.message);
  } finally {
    setBusy(generateButton, false, "Создать упражнение");
  }
});

checkButton.addEventListener("click", async () => {
  if (!state.exerciseSet) return;
  checkButton.disabled = true;
  checkButton.textContent = "Проверяю...";
  results.innerHTML = "";

  try {
    const answers = collectAnswers();
    const localResults = checkLocalAnswers(answers);
    const aiAnswers = answers.filter((answer) => !localResults.some((item) => item.taskId === answer.taskId));
    const aiResults = aiAnswers.length
      ? (await apiPost("/api/exercises/check", { provider: state.exerciseProvider, answers: aiAnswers })).results
      : [];
    state.results = { results: [...localResults, ...aiResults] };
    renderResults(state.results.results);
  } catch (error) {
    showToast(error.message);
  } finally {
    checkButton.disabled = false;
    checkButton.textContent = "Проверить";
  }
});

function renderCatalog(containerId, items, checked) {
  const container = document.querySelector(`#${containerId}`);
  container.innerHTML = items
    .map(
      (item) => `
        <label class="check-item">
          <input type="checkbox" name="${containerId}" value="${item.id}" ${checked ? "checked" : ""}>
          <span>${escapeHtml(labels[item.id] || item.label)}</span>
        </label>
      `
    )
    .join("");

  if (containerId === "topics") {
    renderSubtopicControls(container, items);
  }
}

function renderSubtopicControls(container, topics) {
  const groups = state.schema?.grammarSubtopics || {};
  for (const topic of topics) {
    const subtopics = groups[topic.id];
    if (!subtopics?.length) continue;

    const topicInput = container.querySelector(`input[value="${cssEscape(topic.id)}"]`);
    const item = topicInput?.closest(".check-item");
    if (!item) continue;

    const group = document.createElement("div");
    group.className = "subchoice-group";
    group.dataset.topic = topic.id;
    group.innerHTML = `
      <button class="subchoice-toggle" type="button" aria-expanded="false">
        <span class="subchoice-toggle-label">Развернуть</span>
        <span class="subchoice-count" data-total="${subtopics.length}">${subtopics.length}/${subtopics.length}</span>
      </button>
      <div class="subchoice-body" hidden>
        ${subtopics
          .map(
            (subtopic) => `
              <label class="subchoice-item">
                <input type="checkbox" name="subtopics.${topic.id}" value="${escapeHtml(subtopic.id)}" checked>
                <span>${escapeHtml(labels[subtopic.id] || subtopic.label)}</span>
              </label>
            `
          )
          .join("")}
      </div>
    `;

    item.insertAdjacentElement("afterend", group);
    syncSubchoiceGroup(topicInput, group);
    updateSubchoiceState(topicInput, group);

    topicInput.addEventListener("change", () => {
      const checked = topicInput.checked;
      group.querySelectorAll('input[type="checkbox"]').forEach((input) => {
        input.checked = checked;
      });
      syncSubchoiceGroup(topicInput, group);
      updateSubchoiceState(topicInput, group);
    });
    group.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      input.addEventListener("change", () => updateSubchoiceState(topicInput, group));
    });
    group.querySelector(".subchoice-toggle").addEventListener("click", () => {
      const body = group.querySelector(".subchoice-body");
      const expanded = body.hasAttribute("hidden");
      body.toggleAttribute("hidden", !expanded);
      const toggle = group.querySelector(".subchoice-toggle");
      toggle.setAttribute("aria-expanded", String(expanded));
      group.querySelector(".subchoice-toggle-label").textContent = expanded ? "Свернуть" : "Развернуть";
    });
  }
}

function applyLevelPreset(level) {
  const preset = state.schema?.grammarLevelPresets?.[level];
  if (!preset) return;

  const presetTopics = new Set(preset.topics);
  document.querySelectorAll('input[name="topics"]').forEach((input) => {
    input.checked = presetTopics.has(input.value);
    input.indeterminate = false;
    const group = document.querySelector(`.subchoice-group[data-topic="${cssEscape(input.value)}"]`);
    if (group) syncSubchoiceGroup(input, group);
  });

  document.querySelectorAll('input[name^="subtopics."]').forEach((input) => {
    const topic = input.name.slice("subtopics.".length);
    const selected = new Set(preset.subtopics?.[topic] || []);
    input.checked = selected.has(input.value);
  });

  document.querySelectorAll('input[name="topics"]').forEach((input) => {
    const group = document.querySelector(`.subchoice-group[data-topic="${cssEscape(input.value)}"]`);
    if (group) updateSubchoiceState(input, group);
  });
}

function renderProvider(providers) {
  const available = providers.available.filter((item) => item.id !== "mock");
  providerSelect.innerHTML = available.map((item) => `
    <option value="${escapeHtml(item.id)}" ${item.id === providers.active ? "selected" : ""} ${item.configured ? "" : "disabled"}>
      ${escapeHtml(item.label)}${item.configured ? "" : " — нужен ключ"}
    </option>
  `).join("");

  const fallback = available.find((item) => item.configured);
  if (!providerSelect.selectedOptions[0] || providerSelect.selectedOptions[0].disabled) {
    providerSelect.value = fallback?.id || "";
  }
  updateProviderStatus(providers);
  providerSelect.addEventListener("change", () => updateProviderStatus(providers));
}

function updateProviderStatus(providers) {
  const selected = providers.available.find((item) => item.id === providerSelect.value);
  providerStatus.textContent = selected
    ? `AI: ${selected.label} · ${selected.defaultModel || "default"}`
    : "AI не настроен";
}

function readSettings() {
  const topics = [...document.querySelectorAll('input[name="topics"]')]
    .filter((input) => {
      const group = document.querySelector(`.subchoice-group[data-topic="${cssEscape(input.value)}"]`);
      return group
        ? group.querySelector('input[type="checkbox"]:checked')
        : input.checked;
    })
    .map((input) => input.value);
  return {
    level: document.querySelector("#level").value,
    count: Number(document.querySelector("#count").value),
    provider: providerSelect.value,
    topics,
    subtopics: readSubtopics(topics),
    sentenceTypes: checkedValues("sentenceTypes"),
    exerciseTypes: checkedValues("exerciseTypes"),
    avoidPrompts: state.promptHistory
  };
}

function readSubtopics(topics) {
  return Object.fromEntries(
    topics.map((topic) => [topic, checkedValues(`subtopics.${topic}`)])
  );
}

function checkedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
}

function syncSubchoiceGroup(topicInput, group) {
  const enabled = topicInput.checked || topicInput.indeterminate;
  group.classList.toggle("is-disabled", !enabled);
  group.querySelectorAll("input").forEach((input) => {
    input.disabled = !enabled;
  });
}

function updateSubchoiceState(topicInput, group) {
  const inputs = [...group.querySelectorAll('input[type="checkbox"]')];
  const selected = inputs.filter((input) => input.checked).length;
  const total = inputs.length;

  topicInput.checked = selected > 0;
  topicInput.indeterminate = selected > 0 && selected < total;
  group.classList.toggle("is-empty", selected === 0);
  group.classList.toggle("is-partial", selected > 0 && selected < total);
  group.classList.toggle("is-complete", selected === total);
  group.querySelector(".subchoice-count").textContent = `${selected}/${total}`;
  syncSubchoiceGroup(topicInput, group);
}

function renderExercise(exerciseSet) {
  emptyState.style.display = "none";
  checkButton.disabled = false;
  exerciseTitle.textContent = exerciseSet.title || "Упражнение";
  exerciseMeta.textContent = `${exerciseSet.tasks.length} заданий`;

  exerciseForm.innerHTML = exerciseSet.tasks.map(renderTask).join("");
  state.promptHistory = [
    ...exerciseSet.tasks.map((task) => task.prompt),
    ...state.promptHistory
  ].filter(Boolean).slice(0, 80);
}

function renderTask(task, index) {
  const answer = task.type === "multiple_choice" ? renderOptions(task) : renderTextarea(task);
  return `
    <article class="task-card" data-task-id="${escapeHtml(task.id)}">
      <div class="task-top">
        <span class="badge">${index + 1}</span>
        <span class="badge">${escapeHtml(labels[task.type] || task.type)}</span>
        <span class="badge">${escapeHtml(labels[task.topic] || task.topic)}</span>
      </div>
      <h3>${escapeHtml(task.instruction)}</h3>
      <p>${escapeHtml(task.prompt)}</p>
      ${answer}
    </article>
  `;
}

function renderOptions(task) {
  return `
    <div class="options">
      ${task.options
        .map(
          (option) => `
            <label class="option-item">
              <input type="radio" name="${escapeHtml(task.id)}" value="${escapeHtml(option)}">
              <span>${escapeHtml(option)}</span>
            </label>
          `
        )
        .join("")}
    </div>
  `;
}

function renderTextarea(task) {
  return `<textarea name="${escapeHtml(task.id)}" placeholder="Ваш ответ"></textarea>`;
}

function collectAnswers() {
  return state.exerciseSet.tasks.map((task) => {
    const input =
      task.type === "multiple_choice"
        ? document.querySelector(`input[name="${cssEscape(task.id)}"]:checked`)
        : document.querySelector(`textarea[name="${cssEscape(task.id)}"]`);

    return {
      taskId: task.id,
      value: input?.value || "",
      task
    };
  });
}

function checkLocalAnswers(answers) {
  return answers
    .filter((answer) => ["multiple_choice", "fix_error"].includes(answer.task?.type) || !normalize(answer.value))
    .map((answer) => {
      const empty = !normalize(answer.value);
      const correct = !empty && normalizeExact(answer.value) === normalizeExact(answer.task.correctAnswer);
      return {
        taskId: answer.taskId,
        correct,
        score: correct ? 1 : 0,
        correctAnswer: answer.task.correctAnswer,
        explanation: empty
          ? "No answer was provided. Select an option or enter an answer, then check the exercise again."
          : correct
          ? `Correct. ${englishTaskExplanation(answer.task) || "The required grammatical form is used correctly."}`
          : `The correct answer is: ${answer.task.correctAnswer}. ${englishTaskExplanation(answer.task)}`
      };
    });
}

function renderResults(items) {
  const byId = new Map(items.map((item) => [item.taskId, item]));
  const ordered = state.exerciseSet.tasks.map((task) => byId.get(task.id)).filter(Boolean);
  const total = ordered.reduce((sum, item) => sum + Number(item.score || 0), 0);
  const percent = ordered.length ? Math.round((total / ordered.length) * 100) : 0;

  results.innerHTML = `
    <h2>Результат: ${percent}%</h2>
    ${ordered
      .map(
        (item, index) => `
          <div class="result-row ${item.correct ? "correct" : "wrong"}">
            <strong>${index + 1}. ${item.correct ? "Верно" : "Нужно поправить"} - ${Math.round(
          item.score * 100
        )}%</strong>
            <div>Ответ: ${escapeHtml(item.correctAnswer || "вариант зависит от формулировки")}</div>
            <div>${escapeHtml(item.explanation || "Комментарий к ответу отсутствует.")}</div>
          </div>
        `
      )
      .join("")}
  `;
}

async function apiGet(url) {
  const response = await fetch(url);
  return readApiResponse(response);
}

async function apiPost(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return readApiResponse(response);
}

async function readApiResponse(response) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function setBusy(button, busy, label) {
  button.disabled = busy;
  button.querySelector("span").textContent = label;
}

function showToast(message) {
  results.innerHTML = `<div class="toast">${escapeHtml(message)}</div>`;
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeExact(value) {
  return normalize(value).replace(/\s+/g, " ").replace(/[.!?]+$/, "");
}

function englishTaskExplanation(task) {
  const explanation = String(task?.explanation || "").trim();
  return /[А-Яа-яЁё]/.test(explanation) ? "" : explanation;
}

function cssEscape(value) {
  return CSS.escape(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
