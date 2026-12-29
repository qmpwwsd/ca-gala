<script>
  import { pages, questions } from '../data/study-links.json'

  let { exam, question } = $props()

  // Looked up by id, so an exam that was started before a link changed still gets it.
  const links = $derived((questions[question.id] ?? []).map((url) => ({ url, title: pages[url] })))
  // No page explains some judgment questions. The exam guide at least shows what the domain covers.
  const shown = $derived(links.length ? links : [{ url: exam.guide, title: `Official exam guide: ${exam.title} (PDF)` }])
</script>

<div class="mt-3 text-sm">
  <p class="font-semibold">Study more on the official site</p>
  <ul class="mt-1 list-disc pl-5">
    {#each shown as { url, title } (url)}
      <li><a class="link" href={url} target="_blank" rel="noreferrer">{title}</a></li>
    {/each}
  </ul>
</div>
