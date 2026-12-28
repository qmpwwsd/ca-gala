<script>
  let { exams, onstart, onstats } = $props()
</script>

<div class="flex flex-wrap items-center justify-between gap-2">
  <h1 class="text-3xl font-bold">Claude Certification Trainer</h1>
  <button class="btn" onclick={onstats}>Statistics</button>
</div>
<p class="mt-2">Pick an exam. Each start draws new random questions. You see the right answer and the reasons after each question and again at the end.</p>

<div class="mt-6 grid gap-4 sm:grid-cols-2">
  {#each exams as exam (exam.id)}
    <section class="card card-border bg-base-100">
      <div class="card-body">
        <h2 class="card-title">{exam.title} <span class="badge badge-neutral">{exam.code}</span></h2>
        <ul class="list-disc pl-5">
          <li>Mock: {exam.mockSize} questions, {exam.minutes} minutes</li>
          <li>Practice: 10 random questions, no time limit</li>
          <li>{exam.questions.length} questions in the bank</li>
          <li><a class="link" href={exam.guide} target="_blank" rel="noreferrer">Official exam guide (PDF)</a></li>
        </ul>
        <div class="card-actions mt-2">
          <button class="btn btn-primary" onclick={() => onstart(exam, 'mock')}>Start mock exam</button>
          <button class="btn" onclick={() => onstart(exam, 'practice')}>Practice 10</button>
        </div>
      </div>
    </section>
  {/each}
</div>

<p class="mt-6 text-sm">
  These are original practice questions based on the public exam guides. They are not real exam questions.
</p>
