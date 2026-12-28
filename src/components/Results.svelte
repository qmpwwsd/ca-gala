<script>
  import { isCorrect, scoreSession } from '../lib/exam.js'
  import { PASS_PERCENT, isPassed } from '../lib/history.js'
  import OptionReview from './OptionReview.svelte'

  let { session, answers, saved, onrestart, onstats, onhome } = $props()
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
  {isPassed(score) ? `You reached the ${PASS_PERCENT}% practice target.` : `The practice target is ${PASS_PERCENT}%.`}
</p>
<p class="mt-1 text-sm">The real exam reports a scaled score, so this percentage does not predict a pass.</p>
{#if saved !== null}
  <p class="mt-1 text-sm">{saved ? 'Saved to your statistics.' : 'This result could not be saved in the browser.'}</p>
{/if}

<div class="mt-4 flex gap-2">
  <button class="btn btn-primary" onclick={onrestart}>New attempt</button>
  <button class="btn" onclick={onstats}>Statistics</button>
  <button class="btn" onclick={onhome}>Main menu</button>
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
      <OptionReview {question} {selected} />
    </div>
  </article>
{/each}

<button class="btn mt-6" onclick={onhome}>Main menu</button>
