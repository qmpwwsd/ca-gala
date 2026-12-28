<script>
  import { exams } from './data/index.js'
  import { buildSession, scoreSession } from './lib/exam.js'
  import { loadHistory, saveResult } from './lib/history.js'
  import { loadSeen, markSeen } from './lib/seen.js'
  import Exam from './components/Exam.svelte'
  import Results from './components/Results.svelte'
  import Start from './components/Start.svelte'
  import Stats from './components/Stats.svelte'

  let session = $state.raw(null)
  let answers = $state.raw(null)
  let saved = $state(null) // true or false after a mock exam, null when there was nothing to save
  let showStats = $state(false)

  function start(exam, mode) {
    answers = null
    session = {
      exam,
      mode,
      questions: buildSession(exam, mode, loadSeen()),
      deadline: mode === 'mock' ? Date.now() + exam.minutes * 60_000 : null,
    }
    window.scrollTo(0, 0)
  }

  function finish(given) {
    answers = given
    saved = null
    if (session.mode === 'mock' && Object.values(given).some((selected) => selected.length > 0)) {
      const score = scoreSession(session.questions, given)
      saved = saveResult({ examId: session.exam.id, finishedAt: new Date().toISOString(), ...score })
    }
    window.scrollTo(0, 0)
  }

  function openStats() {
    showStats = true
    window.scrollTo(0, 0)
  }

  function home() {
    session = null
    showStats = false
    window.scrollTo(0, 0)
  }
</script>

<main class="mx-auto min-h-screen max-w-4xl p-4 sm:p-8">
  {#if showStats}
    <Stats {exams} history={loadHistory()} onhome={home} />
  {:else if !session}
    <Start {exams} onstart={start} onstats={openStats} />
  {:else if !answers}
    <Exam {session} onseen={(ids) => markSeen(ids)} onfinish={finish} />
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
