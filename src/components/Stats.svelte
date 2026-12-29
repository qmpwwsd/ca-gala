<script>
  import { summarize } from '../lib/history.js'
  import { PASS_SCORE, isPassed } from '../lib/scaled.js'

  // Removing a result changes text on a page that may be translated, so that text is rebuilt with {#key} (see Exam.svelte).

  let { exams, history, onremove, onhome } = $props()
  let dialog
  let chosen = $state.raw(null) // the result to remove: { exam, attempt }

  const stats = $derived(summarize(history, exams))
  const date = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

  function ask(exam, attempt) {
    chosen = { exam, attempt }
    dialog.showModal()
  }
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
  <h1 class="text-2xl font-bold">Statistics</h1>
  <button class="btn" onclick={onhome}>Main menu</button>
</div>
<p class="mt-1 text-sm">Mock exams only. Scores run from 100 to 1000 and use the official domain weights. Passed means {PASS_SCORE} or more.</p>

<h2 class="mt-6 text-xl font-bold">All certifications</h2>
<dl class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
  {#each [
    ['Mock exams', stats.overall.count],
    ['Passed', stats.overall.passed],
    ['Average', stats.overall.average ?? '–'],
    ['Best', stats.overall.best ?? '–'],
    ['Certifications passed', `${stats.overall.examsPassed} of ${exams.length}`],
  ] as [label, value] (label)}
    <div class="card card-border p-3">
      <dt class="text-sm">{label}</dt>
      {#key value}<dd class="text-xl font-bold tabular-nums">{value}</dd>{/key}
    </div>
  {/each}
</dl>

<h2 class="mt-8 text-xl font-bold">By certification</h2>
{#if stats.overall.count === 0}
  <p class="mt-2">No results yet. Finish a mock exam and it appears here.</p>
{/if}
{#each stats.perExam as { exam, count, passed, average, best, last, sections, attempts } (exam.id)}
  <section class="card card-border mt-4">
    <div class="card-body">
      <h3 class="card-title">{exam.title} <span class="badge badge-neutral">{exam.code}</span></h3>
      {#if count === 0}
        <p>No mock exam finished yet.</p>
      {:else}
        {#key attempts}<p>Passed {passed} of {count}. Last {last}, average {average}, best {best}.</p>{/key}
        <details>
          <summary class="cursor-pointer font-semibold">Sections, weakest first</summary>
          <table class="table table-sm mt-2">
            <thead><tr><th>Section</th><th>Points</th><th>Score</th></tr></thead>
            <tbody>
              {#each sections as section (section.name)}
                {#key attempts}
                  <tr>
                    <td>{section.name}</td>
                    <td class="tabular-nums">{section.correct}/{section.total}</td>
                    <td class="tabular-nums">{section.percent}%</td>
                  </tr>
                {/key}
              {/each}
            </tbody>
          </table>
        </details>
        <details>
          <summary class="cursor-pointer font-semibold">{#key count}<span>Previous results ({count})</span>{/key}</summary>
          <div class="overflow-x-auto">
            <table class="table table-sm mt-2">
              <thead><tr><th>Date</th><th>Points</th><th>Correct</th><th>Score</th><th>Result</th><th></th></tr></thead>
              <tbody>
                {#each attempts as attempt (attempt.finishedAt)}
                  <tr>
                    <td>{date(attempt.finishedAt)}</td>
                    <td class="tabular-nums">{attempt.correct}/{attempt.total}</td>
                    <td class="tabular-nums">{attempt.percent}%</td>
                    <td class="tabular-nums">{attempt.scaled}</td>
                    <td>
                      <span class={['badge badge-sm whitespace-nowrap', isPassed(attempt.scaled) ? 'badge-success' : 'badge-error']}>
                        {isPassed(attempt.scaled) ? 'Passed' : 'Not passed'}
                      </span>
                    </td>
                    <td>
                      <button
                        class="btn btn-xs"
                        aria-label={`Remove the result of ${date(attempt.finishedAt)}`}
                        onclick={() => ask(exam, attempt)}>Remove</button
                      >
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </details>
      {/if}
    </div>
  </section>
{/each}

<dialog class="modal" bind:this={dialog}>
  <div class="modal-box">
    <h2 class="text-lg font-bold">Remove this result?</h2>
    {#key chosen}
      {#if chosen}
        <p class="py-4">
          {chosen.exam.title}, {date(chosen.attempt.finishedAt)}, score {chosen.attempt.scaled}. This cannot be undone.
        </p>
      {/if}
    {/key}
    <form method="dialog" class="modal-action">
      <button class="btn">Keep</button>
      <button class="btn btn-error" onclick={() => onremove(chosen.attempt)}>Remove</button>
    </form>
  </div>
</dialog>
