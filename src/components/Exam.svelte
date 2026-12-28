<script>
  import { remainingSeconds, requiredCount } from '../lib/exam.js'

  let { session, onfinish } = $props()

  let index = $state(0)
  let answers = $state({})
  let flagged = $state({})
  let now = $state(Date.now())
  let dialog

  const questions = $derived(session.questions)
  const question = $derived(questions[index])
  const required = $derived(requiredCount(question))
  const selected = $derived(answers[question.id] ?? [])
  const scenario = $derived(session.exam.scenarios?.[question.scenario])
  const isComplete = (q) => (answers[q.id]?.length ?? 0) === requiredCount(q)
  const incomplete = $derived(questions.filter((q) => !isComplete(q)).length)
  const seconds = $derived(session.deadline ? remainingSeconds(session.deadline, now) : null)
  const clock = $derived(
    seconds === null ? '' : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
  )

  const submit = () => onfinish($state.snapshot(answers))

  $effect(() => {
    if (!session.deadline) return
    const timer = setInterval(() => {
      now = Date.now()
      if (remainingSeconds(session.deadline, now) > 0) return
      clearInterval(timer)
      submit()
    }, 1000)
    return () => clearInterval(timer)
  })

  function toggle(option) {
    if (required === 1) answers[question.id] = [option]
    else if (selected.includes(option)) answers[question.id] = selected.filter((i) => i !== option)
    else answers[question.id] = [...selected, option]
  }
</script>

<header class="flex flex-wrap items-center justify-between gap-2">
  <h1 class="text-xl font-bold">{session.exam.title}</h1>
  <div class="flex items-center gap-3">
    {#if session.deadline}
      <span class={['badge badge-lg tabular-nums', seconds < 600 && 'badge-error']} role="timer">{clock}</span>
    {/if}
    <button class="btn btn-primary btn-sm" onclick={() => dialog.showModal()}>Submit</button>
  </div>
</header>

<progress class="progress mt-4 w-full" value={questions.length - incomplete} max={questions.length} aria-label="Answered"
></progress>

{#if scenario}
  <details class="collapse-arrow bg-base-200 collapse mt-4" open>
    <summary class="collapse-title font-semibold">Scenario: {scenario.title}</summary>
    <div class="collapse-content">{scenario.text}</div>
  </details>
{/if}

<section class="card card-border bg-base-100 mt-4">
  <div class="card-body">
    <p class="text-sm">Question {index + 1} of {questions.length}</p>
    {#key question.id}
      <fieldset>
        <legend class="text-lg whitespace-pre-line">{question.text}</legend>
        <p class="mt-2 text-sm font-semibold">Select {required}.</p>
        <div class="mt-3 grid gap-2">
          {#each question.options as option, i (i)}
            <label class="card card-border hover:bg-base-200 has-checked:border-primary cursor-pointer">
              <span class="flex items-start gap-3 p-3">
                <input
                  type={required === 1 ? 'radio' : 'checkbox'}
                  class={required === 1 ? 'radio radio-primary' : 'checkbox checkbox-primary'}
                  name={question.id}
                  checked={selected.includes(i)}
                  disabled={required > 1 && selected.length >= required && !selected.includes(i)}
                  onchange={() => toggle(i)}
                />
                <span>{option.text}</span>
              </span>
            </label>
          {/each}
        </div>
      </fieldset>
    {/key}
    <div class="card-actions mt-4 justify-between">
      <button class="btn" disabled={index === 0} onclick={() => index--}>Previous</button>
      <button
        class={['btn btn-outline', flagged[question.id] && 'btn-warning']}
        aria-pressed={!!flagged[question.id]}
        onclick={() => (flagged[question.id] = !flagged[question.id])}
      >
        {flagged[question.id] ? 'Flagged' : 'Flag for review'}
      </button>
      <button class="btn" disabled={index === questions.length - 1} onclick={() => index++}>Next</button>
    </div>
  </div>
</section>

<nav class="mt-4 flex flex-wrap gap-1" aria-label="Questions">
  {#each questions as q, i (q.id)}
    <button
      class={[
        'btn btn-sm w-11',
        flagged[q.id] ? 'btn-warning' : isComplete(q) && 'btn-primary btn-soft',
        i === index && 'outline-2 outline-offset-1',
      ]}
      aria-current={i === index ? 'step' : undefined}
      aria-label={`Question ${i + 1}${isComplete(q) ? ', answered' : ''}${flagged[q.id] ? ', flagged' : ''}`}
      onclick={() => (index = i)}>{i + 1}</button
    >
  {/each}
</nav>

<dialog class="modal" bind:this={dialog}>
  <div class="modal-box">
    <h2 class="text-lg font-bold">Submit your answers?</h2>
    <p class="py-4">
      {incomplete === 0
        ? 'Every question is answered.'
        : `Not fully answered: ${incomplete} of ${questions.length}. Unanswered questions count as wrong.`}
    </p>
    <div class="modal-action">
      <form method="dialog"><button class="btn">Keep working</button></form>
      <button class="btn btn-primary" onclick={submit}>Submit</button>
    </div>
  </div>
</dialog>
