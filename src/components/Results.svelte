<script>
  import { isCorrect, scoreSession } from '../lib/exam.js'

  const TARGET = 80

  let { session, answers, onrestart, onhome } = $props()
  let onlyWrong = $state(false)

  const score = $derived(scoreSession(session.questions, answers))
  const reviewed = $derived(
    session.questions.map((question, i) => ({
      question,
      number: i + 1,
      selected: answers[question.id] ?? [],
      right: isCorrect(question, answers[question.id]),
    })),
  )
  const shown = $derived(onlyWrong ? reviewed.filter((item) => !item.right) : reviewed)
</script>

<h1 class="text-2xl font-bold">{session.exam.title}: {score.percent}%</h1>
<p class="mt-1">
  {score.correct} of {score.total} correct.
  {score.percent >= TARGET ? `You reached the ${TARGET}% practice target.` : `The practice target is ${TARGET}%.`}
</p>
<p class="mt-1 text-sm">The real exam reports a scaled score, so this percentage does not predict a pass.</p>

<div class="mt-4 flex gap-2">
  <button class="btn btn-primary" onclick={onrestart}>New attempt</button>
  <button class="btn" onclick={onhome}>All exams</button>
</div>

<div class="mt-6 overflow-x-auto">
  <table class="table">
    <thead><tr><th>Domain</th><th>Correct</th><th>Score</th></tr></thead>
    <tbody>
      {#each Object.entries(session.exam.domains) as [id, domain] (id)}
        {#if score.domains[id]}
          <tr>
            <td>{domain.name}</td>
            <td class="tabular-nums">{score.domains[id].correct}/{score.domains[id].total}</td>
            <td class="tabular-nums">{score.domains[id].percent}%</td>
          </tr>
        {/if}
      {/each}
    </tbody>
  </table>
</div>

<label class="mt-6 flex items-center gap-2">
  <input type="checkbox" class="checkbox" bind:checked={onlyWrong} />
  Show only wrong answers
</label>

{#each shown as { question, number, selected, right } (question.id)}
  <article class="card card-border bg-base-100 mt-4">
    <div class="card-body">
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <span class="font-semibold">Question {number}</span>
        <span class={['badge', right ? 'badge-success' : 'badge-error']}>
          {right ? 'Correct' : selected.length ? 'Wrong' : 'Not answered'}
        </span>
        <span>{session.exam.domains[question.domain].name}</span>
      </div>
      {#if question.scenario}
        <p class="text-sm">Scenario: {session.exam.scenarios[question.scenario].title}</p>
      {/if}
      <h2 class="text-lg whitespace-pre-line">{question.text}</h2>
      <ul class="mt-2 grid gap-2">
        {#each question.options as option, i (i)}
          <li
            class={[
              'rounded-box border p-3',
              option.correct ? 'border-success' : selected.includes(i) ? 'border-error' : 'border-base-300',
            ]}
          >
            <div class="flex flex-wrap gap-2">
              {#if option.correct}<span class="badge badge-success badge-sm">Correct answer</span>{/if}
              {#if selected.includes(i)}<span class="badge badge-neutral badge-sm">Your answer</span>{/if}
            </div>
            <p class="font-medium">{option.text}</p>
            <p class="mt-1 text-sm"><strong>{option.correct ? 'Why it is right:' : 'Why it is wrong:'}</strong> {option.why}</p>
          </li>
        {/each}
      </ul>
    </div>
  </article>
{/each}
