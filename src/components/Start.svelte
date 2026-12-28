<script>
  let { exams, onstart } = $props()
</script>

<h1 class="text-3xl font-bold">Claude Certification Trainer</h1>
<p class="mt-2">Pick an exam. Answers and explanations appear after you submit.</p>

<div class="mt-6 grid gap-4 sm:grid-cols-2">
  {#each exams as exam (exam.id)}
    <section class="card card-border bg-base-100">
      <div class="card-body">
        <h2 class="card-title">{exam.title} <span class="badge badge-neutral">{exam.code}</span></h2>
        <ul class="list-disc pl-5">
          <li>Mock: {exam.mockSize} questions, {exam.minutes} minutes</li>
          <li>Practice: 10 random questions, no time limit</li>
          <li>{exam.questions.length} questions in the bank</li>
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
