<script>
  import { exams } from './data/index.js'
  import { buildSession } from './lib/exam.js'
  import Exam from './components/Exam.svelte'
  import Results from './components/Results.svelte'
  import Start from './components/Start.svelte'

  let session = $state.raw(null)
  let answers = $state.raw(null)

  function start(exam, mode) {
    answers = null
    session = {
      exam,
      mode,
      questions: buildSession(exam, mode),
      deadline: mode === 'mock' ? Date.now() + exam.minutes * 60_000 : null,
    }
    window.scrollTo(0, 0)
  }

  function finish(given) {
    answers = given
    window.scrollTo(0, 0)
  }
</script>

<main class="mx-auto min-h-screen max-w-4xl p-4 sm:p-8">
  {#if !session}
    <Start {exams} onstart={start} />
  {:else if !answers}
    <Exam {session} onfinish={finish} />
  {:else}
    <Results {session} {answers} onrestart={() => start(session.exam, session.mode)} onhome={() => (session = null)} />
  {/if}
</main>
