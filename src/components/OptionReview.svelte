<script>
  import StudyLinks from './StudyLinks.svelte'

  let { exam, question, selected } = $props()
</script>

<ul class="mt-2 grid gap-2">
  {#each question.options as option, i (i)}
    <li
      class={[
        'rounded-box border p-3',
        option.correct ? 'border-success' : selected.includes(i) ? 'border-error' : 'border-base-300',
      ]}
    >
      <div class="flex flex-wrap gap-2">
        {#if option.correct}<span class="badge badge-success badge-sm">Correct answer</span>{/if}
        {#if selected.includes(i)}<span class="badge badge-neutral badge-sm">Your answer</span>{/if}
      </div>
      <p class="font-medium">{option.text}</p>
      <p class="mt-1 text-sm"><strong>{option.correct ? 'Why it is right:' : 'Why it is wrong:'}</strong> {option.why}</p>
    </li>
  {/each}
</ul>
<StudyLinks {exam} {question} />
