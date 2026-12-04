const quiz = document.getElementById("manual-quiz");
const results = document.getElementById("quiz-results");
quiz.addEventListener("input", () => { results.hidden = true; });
quiz.addEventListener("submit", event => {
  event.preventDefault();
  const scores = { guide: 0, "real-estate": 0, finance: 0 };
  for (const answer of new FormData(quiz).values()) scores[answer]++;
  const highest = Math.max(...Object.values(scores));
  const matches = Object.keys(scores).filter(key => scores[key] === highest);
  document.getElementById("match-heading").textContent = matches.length === 1 ? "Your manual match" : "Your goals match these manuals equally";
  for (const key of Object.keys(scores)) document.getElementById("match-" + key).hidden = !matches.includes(key);
  results.hidden = false;
  results.focus();
});
