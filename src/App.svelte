<script>
  import { exams } from './data/index.js'
  import { buildSession, scoreSession } from './lib/exam.js'
  import { loadHistory, removeResult, saveResult } from './lib/history.js'
  import { clearProgress, loadProgress, saveProgress } from './lib/progress.js'
  import { loadSeen, markSeen } from './lib/seen.js'
  import Exam from './components/Exam.svelte'
  import Results from './components/Results.svelte'
  import Start from './components/Start.svelte'
  import Stats from './components/Stats.svelte'

  const restored = loadProgress(exams)
  let session = $state.raw(restored?.session ?? null)
  let progress = $state.raw(restored?.state) // where the exam screen starts after a page reload
  let answers = $state.raw(restored?.state.finished ? restored.state.answers : null)
  let saved = $state(restored?.state.saved ?? null) // true or false after a mock exam, null when there was nothing to save
  let showStats = $state(false)
  let history = $state.raw([])

  function start(exam, mode) {
    answers = null
    progress = undefined
    const startedAt = Date.now()
    session = {
      exam,
      mode,
      startedAt,
      questions: buildSession(exam, mode, loadSeen()),
      deadline: mode === 'mock' ? startedAt + exam.minutes * 60_000 : null,
    }
    window.scrollTo(0, 0)
  }

  function finish(given, deadline, save) {
    answers = given
    saved = null
    if (save && session.mode === 'mock' && Object.values(given).some((selected) => selected.length > 0)) {
      const score = scoreSession(session.questions, given)
      // The time can run out while the page is closed.
      const finishedAt = new Date(Math.min(Date.now(), deadline)).toISOString()
      saved = saveResult({ examId: session.exam.id, startedAt: session.startedAt, finishedAt, ...score })
    }
    saveProgress(session, { finished: true, answers: given, saved })
    window.scrollTo(0, 0)
  }

  function openStats() {
    history = loadHistory()
    showStats = true
    window.scrollTo(0, 0)
  }

  function remove(result) {
    removeResult(result)
    history = loadHistory()
  }

  function home() {
    clearProgress()
    session = null
    showStats = false
    window.scrollTo(0, 0)
  }
</script>

<main class="mx-auto min-h-screen max-w-4xl p-4 sm:p-8">
  {#if showStats}
    <Stats {exams} {history} onremove={remove} onhome={home} />
  {:else if !session}
    <Start {exams} onstart={start} onstats={openStats} />
  {:else if !answers}
    <Exam
      {session}
      {progress}
      onprogress={(state) => saveProgress(session, state)}
      onseen={(ids) => markSeen(ids)}
      onfinish={finish}
    />
  {:else}
    <Results
      {session}
      {answers}
      {saved}
      onrestart={() => start(session.exam, session.mode)}
      onstats={openStats}
      onhome={home}
    />
  {/if}
</main>
