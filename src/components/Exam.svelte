<script>
  import { untrack } from 'svelte'
  import { groupBySection, pointsFor, remainingSeconds, requiredCount, resumedDeadline } from '../lib/exam.js'
  import OptionReview from './OptionReview.svelte'
  import Verdict from './Verdict.svelte'

  // Browser translators replace text nodes, and Svelte then updates text that is no longer on the page.
  // So changing numbers have translate="no", and other changing text is rebuilt with {#key}.

  let { session, progress, onprogress, onseen, onfinish } = $props()
  const initial = untrack(() => progress) ?? {}

  let index = $state(initial.index ?? 0)
  let answers = $state(initial.answers ?? {})
  let flagged = $state(initial.flagged ?? {})
  let submitted = $state(initial.submitted ?? {})
  let deadline = $state(initial.deadline ?? untrack(() => session.deadline)) // null in practice
  let pausedAt = $state(initial.pausedAt ?? null)
  let now = $state(Date.now())
  let dialog

  const questions = $derived(session.questions)
  const question = $derived(questions[index])
  const sections = $derived(groupBySection(session.exam, questions))
  const required = $derived(requiredCount(question))
  const selected = $derived(answers[question.id] ?? [])
  const scenario = $derived(session.exam.scenarios?.[question.scenario])
  const isComplete = (q) => (answers[q.id]?.length ?? 0) === requiredCount(q)
  const incomplete = $derived(questions.filter((q) => !isComplete(q)).length)
  const seconds = $derived(deadline ? remainingSeconds(deadline, pausedAt ?? now) : null)
  const clock = $derived(
    seconds === null ? '' : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
  )

  function submitAnswer() {
    submitted[question.id] = true
    onseen([question.id])
  }

  function finish(save = true) {
    onseen(questions.filter((q) => !submitted[q.id]).map((q) => q.id))
    onfinish($state.snapshot(answers), deadline, save)
  }

  function togglePause() {
    now = Date.now()
    if (pausedAt === null) {
      pausedAt = now
      return
    }
    deadline = resumedDeadline(deadline, pausedAt, now)
    pausedAt = null
  }

  function result(q) {
    const points = pointsFor(q, answers[q.id])
    if (points === 1) return { color: 'btn-success', label: ', correct' }
    return points > 0 ? { color: 'btn-info', label: ', partly correct' } : { color: 'btn-error', label: ', wrong' }
  }

  function navClass(q) {
    if (flagged[q.id]) return 'btn-warning'
    if (submitted[q.id]) return result(q).color
    return isComplete(q) && 'btn-primary btn-soft'
  }

  function navLabel(q, i) {
    const state = submitted[q.id] ? result(q).label : isComplete(q) ? ', answered' : ''
    return `Question ${i + 1}${state}${flagged[q.id] ? ', flagged' : ''}`
  }

  $effect(() => onprogress($state.snapshot({ index, answers, flagged, submitted, deadline, pausedAt })))

  $effect(() => {
    if (!deadline || pausedAt !== null) return
    const timer = setInterval(() => {
      now = Date.now()
      if (remainingSeconds(deadline, now) > 0) return
      clearInterval(timer)
      finish()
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
    {#if deadline}
      <span class={['badge badge-lg tabular-nums', seconds < 600 && 'badge-error']} role="timer" translate="no">{clock}</span>
      <button class={['btn btn-sm', pausedAt !== null && 'btn-primary']} onclick={togglePause}>
        {#key pausedAt}<span>{pausedAt === null ? 'Pause' : 'Resume'}</span>{/key}
      </button>
    {/if}
    {#if pausedAt === null}
      <button class="btn btn-primary btn-sm" onclick={() => dialog.showModal()}>Finish exam</button>
    {/if}
  </div>
</header>

<progress class="progress mt-4 w-full" value={questions.length - incomplete} max={questions.length} aria-label="Answered"
></progress>

{#if pausedAt !== null}
  <section class="card card-border bg-base-100 mt-4" role="status">
    <div class="card-body">
      <h2 class="card-title">Exam paused</h2>
      <p>The timer is stopped and your answers are saved. You can close the browser or turn off the computer.</p>
      <p>Open this page again in the same browser and press Resume to continue.</p>
    </div>
  </section>
{:else}
  {#if scenario}
    {#key question.scenario}
      <details class="collapse-arrow bg-base-200 collapse mt-4" open>
        <summary class="collapse-title font-semibold">Scenario: {scenario.title}</summary>
        <div class="collapse-content">{scenario.text}</div>
      </details>
    {/key}
  {/if}

  <section class="card card-border bg-base-100 mt-4">
    <div class="card-body">
      <p class="flex gap-1 text-sm">
        <span>Question</span>
        <span translate="no">{index + 1} / {questions.length}</span>
      </p>
      {#if submitted[question.id]}
        {#key question.id}
          <h2 class="text-lg whitespace-pre-line">{question.text}</h2>
          <OptionReview exam={session.exam} {question} {selected} />
        {/key}
      {:else}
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
      {/if}
      <div role="status">
        {#if submitted[question.id]}
          {#key question.id}<Verdict {question} {selected} />{/key}
        {/if}
      </div>
      <div class="card-actions mt-4 justify-between">
        <button class="btn" disabled={index === 0} onclick={() => index--}>Previous</button>
        <button
          class={['btn btn-outline', flagged[question.id] && 'btn-warning']}
          aria-pressed={!!flagged[question.id]}
          onclick={() => (flagged[question.id] = !flagged[question.id])}
        >
          {#key !!flagged[question.id]}<span>{flagged[question.id] ? 'Flagged' : 'Flag for review'}</span>{/key}
        </button>
        {#if !submitted[question.id]}
          <button class="btn btn-primary" disabled={!isComplete(question)} onclick={submitAnswer}>Submit answer</button>
        {/if}
        {#if index < questions.length - 1}
          <button class={['btn', submitted[question.id] && 'btn-primary']} onclick={() => index++}>Next</button>
        {:else}
          <button class="btn btn-primary" onclick={() => dialog.showModal()}>Finish exam</button>
        {/if}
      </div>
    </div>
  </section>

  <nav class="mt-4 grid gap-4" aria-label="Questions">
    {#each sections as section (section.id)}
      <section>
        <h2 class="text-sm font-semibold">{section.title}</h2>
        <div class="mt-1 flex flex-wrap gap-1">
          {#each section.items as { question: q, index: i } (q.id)}
            <button
              translate="no"
              class={['btn btn-sm w-11', navClass(q), i === index && 'outline-2 outline-offset-1']}
              aria-current={i === index ? 'step' : undefined}
              aria-label={navLabel(q, i)}
              onclick={() => (index = i)}>{i + 1}</button
            >
          {/each}
        </div>
      </section>
    {/each}
  </nav>
{/if}

<dialog class="modal" bind:this={dialog}>
  <div class="modal-box">
    <h2 class="text-lg font-bold">Finish the exam?</h2>
    {#key incomplete}
      <p class="py-4">
        {incomplete === 0
          ? 'Every question is answered.'
          : `Not fully answered: ${incomplete} of ${questions.length}. Missing answers earn no points.`}
      </p>
    {/key}
    <div class="modal-action flex-wrap">
      <form method="dialog"><button class="btn">Keep working</button></form>
      {#if session.mode === 'mock'}
        <button class="btn" onclick={() => finish(false)}>Finish without statistics</button>
      {/if}
      <button class="btn btn-primary" onclick={() => finish()}>Finish exam</button>
    </div>
  </div>
</dialog>
