<script>
  import { pointsFor } from '../lib/exam.js'

  let { question, selected } = $props()

  const points = $derived(pointsFor(question, selected))
</script>

{#if points === 1}
  <span class="badge badge-success">Correct</span>
{:else if points > 0}
  <span class="badge badge-info">Partly correct: {Number(points.toFixed(2))} of 1 point</span>
{:else}
  <span class="badge badge-error">{selected.length ? 'Wrong' : 'Not answered'}</span>
{/if}
