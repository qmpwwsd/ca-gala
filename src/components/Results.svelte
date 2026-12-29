<script>
  import { isCorrect, scoreSession } from '../lib/exam.js'
  import { PASS_SCORE, isPassed, questionWeight, scaledScore } from '../lib/scaled.js'
  import OptionReview from './OptionReview.svelte'
  import Verdict from './Verdict.svelte'

  let { session, answers, saved, onrestart, onstats, onhome } = $props()
  let onlyWrong = $state(false)

  const score = $derived(scoreSession(session.questions, answers))
  const scaled = $derived(session.mode === 'mock' ? scaledScore(session.exam, score.domains) : null)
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

<h1 class="text-2xl font-bold">{session.exam.title}: {scaled === null ? `${score.percent}%` : `${scaled} of 1000`}</h1>
{#if scaled !== null}
  <p class="mt-1">
    <span class={['badge', isPassed(scaled) ? 'badge-success' : 'badge-error']}>{isPassed(scaled) ? 'Passed' : 'Not passed'}</span>
    The passing score is {PASS_SCORE}.
  </p>
{/if}
<p class="mt-1">{score.correct} of {score.total} points ({score.percent}%).</p>
{#if scaled !== null}
  <p class="mt-1 text-sm">
    This score uses the official domain weights. Anthropic does not publish its exact conversion, so the real score can differ.
  </p>
{/if}
{#if saved !== null}
  <p class="mt-1 text-sm">{saved ? 'Saved to your statistics.' : 'This result could not be saved in the browser.'}</p>
{:else if session.mode === 'mock'}
  <p class="mt-1 text-sm">Not saved to your statistics.</p>
{/if}

<div class="mt-4 flex gap-2">
  <button class="btn btn-primary" onclick={onrestart}>New attempt</button>
  <button class="btn" onclick={onstats}>Statistics</button>
  <button class="btn" onclick={onhome}>Main menu</button>
</div>

<div class="mt-6 overflow-x-auto">
  <table class="table">
    <thead><tr><th>Domain</th><th>Points</th><th>Score</th>{#if scaled !== null}<th>Weight</th><th>Per question</th>{/if}</tr></thead>
    <tbody>
      {#each Object.entries(session.exam.domains) as [id, domain] (id)}
        {#if score.domains[id]}
          <tr>
            <td>{domain.name}</td>
            <td class="tabular-nums">{score.domains[id].correct}/{score.domains[id].total}</td>
            <td class="tabular-nums">{score.domains[id].percent}%</td>
            {#if scaled !== null}
              <td class="tabular-nums">{domain.weight}%</td>
              <td class="tabular-nums">{questionWeight(session.exam, id, score.domains[id].total).toFixed(2)}%</td>
            {/if}
          </tr>
        {/if}
      {/each}
    </tbody>
  </table>
</div>

<label class="mt-6 flex items-center gap-2">
  <input type="checkbox" class="checkbox" bind:checked={onlyWrong} />
  Show only wrong and partly correct answers
</label>

{#each shown as { question, number, selected } (question.id)}
  <article class="card card-border bg-base-100 mt-4">
    <div class="card-body">
      <div class="flex flex-wrap items-center gap-2 text-sm">
        <span class="font-semibold">Question <span translate="no">{number}</span></span>
        <Verdict {question} {selected} />
        <span>{session.exam.domains[question.domain].name}</span>
      </div>
      {#if question.scenario}
        <p class="text-sm">Scenario: {session.exam.scenarios[question.scenario].title}</p>
      {/if}
      <h2 class="text-lg whitespace-pre-line">{question.text}</h2>
      <OptionReview exam={session.exam} {question} {selected} />
    </div>
  </article>
{/each}

<button class="btn mt-6" onclick={onhome}>Main menu</button>
