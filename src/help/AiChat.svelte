<script lang="ts">
  // A look-alike AI chat app. It is deliberately generic, not any real product,
  // so it still makes sense when ChatGPT, Gemini and others change their design.
  import Icon from '../components/Icon.svelte';
  import { t } from '../i18n/index.svelte';
  import { INSTRUCTIONS_FILE_NAME } from '../lib/instructions';

  let {
    history = false,
    photo = false,
    file = false,
    text = '',
    caret = false,
    sent = null,
    reply = 'none',
    newChatTap,
    plusTap,
    fieldTap,
    sendTap,
    copyTap,
    shareTap
  }: {
    history?: boolean;
    photo?: boolean;
    file?: boolean;
    text?: string;
    caret?: boolean;
    sent?: { photo: boolean; file: boolean; text: string } | null;
    reply?: 'none' | 'typing' | 'done';
    newChatTap?: number;
    plusTap?: number;
    fieldTap?: number;
    sendTap?: number;
    copyTap?: number;
    shareTap?: number;
  } = $props();

  const code = '@@BEGIN ASSESSMENT\nFORMAT: 1\nTITLE: ...\n\n@@SECTION\nTYPE: MCQ\nQ: ...';
</script>

<div class="bar">
  <span class="ib" style="color:#0f8a6c"><Icon name="chat" size={15} /></span>
  <span class="grow">{t.help.demo.aiApp}</span>
  <span class="btn" style="min-height:22px;padding:2px 8px;font-size:10px" data-tap={newChatTap}><Icon name="edit" size={11} />{t.help.demo.newChat}</span>
</div>
<div class="body" style="overflow:hidden">
  {#if history}
    <span class="bubble lines" style="width:60%"><span class="line"></span></span>
    <span class="lines"><span class="line" style="--w:90%"></span><span class="line" style="--w:75%"></span><span class="line" style="--w:50%"></span></span>
  {/if}
  {#if sent}
    <div class="bubble pop" style="display:flex;flex-direction:column;gap:4px">
      <span class="chips">
        {#if sent.photo}<span class="thumb"></span>{/if}
        {#if sent.file}<span class="chip fname"><Icon name="file" size={10} />{INSTRUCTIONS_FILE_NAME}</span>{/if}
      </span>
      <span>{sent.text}</span>
    </div>
  {/if}
  {#if reply === 'typing'}
    <span class="dots"><i></i><i></i><i></i></span>
  {:else if reply === 'done'}
    <span class="pop">{t.help.demo.aiReply}</span>
    <div class="code pop">
      <div class="head"><span>text</span><span class="ib" data-tap={copyTap}><Icon name="clipboard" size={12} /></span></div>
      <pre>{code}</pre>
    </div>
    <span class="row muted"><span class="ib" data-tap={shareTap}><Icon name="share" size={12} /></span><span class="ib"><Icon name="refresh" size={12} /></span></span>
  {/if}
  {#if !history && !sent && reply === 'none'}
    <span class="grow" style="display:grid;place-items:center;color:var(--text-2)"><Icon name="chat" size={30} /></span>
  {/if}
</div>
<div class="composer">
  <span class="ib" style="background:var(--surface-2)" data-tap={plusTap}><Icon name="plus" size={13} /></span>
  <span class="field" data-tap={fieldTap}>
    {#if photo || file}
      <span class="chips">
        {#if photo}<span class="thumb pop"></span>{/if}
        {#if file}<span class="chip fname pop"><Icon name="file" size={10} />{INSTRUCTIONS_FILE_NAME}</span>{/if}
      </span>
    {/if}
    {#if text}<span class:caret>{text}</span>{:else}<span class="muted" class:caret>{t.help.demo.message}</span>{/if}
  </span>
  <span class="ib" style="background:var(--text);color:var(--bg)" data-tap={sendTap}><Icon name="send" size={13} /></span>
</div>
