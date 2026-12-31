<script lang="ts">
  import { onMount } from 'svelte';
  import TopBar from '../components/TopBar.svelte';
  import * as repo from '../storage/repo';
  import BackupPanel from '../components/BackupPanel.svelte';
  import Icon from '../components/Icon.svelte';
  import { app, changeSettings, languagePicker } from '../lib/app.svelte';
  import { lang, languageOf } from '../i18n/index.svelte';
  import { install, promptInstall } from '../pwa/install.svelte';
  import type { MotionSetting, ThemeSetting } from '../storage/db';
  import { t } from '../i18n/index.svelte';

  let status = $state<{ persisted: boolean; usage: number | null } | null>(null);
  const version = __APP_VERSION__.replace(/\.0$/, ''); // 2.1.0 is shown as 2.1

  async function refreshStatus() {
    status = await repo.storageStatus();
  }

  onMount(refreshStatus);

  const themes: ThemeSetting[] = ['system', 'light', 'dark'];
  const motions: MotionSetting[] = ['full', 'reduced', 'off'];
</script>

<TopBar title={t.settings.title} backTo="#/" />

<div class="page">
  <h2>{t.settings.language}</h2>
  <button class="card langrow" onclick={() => (languagePicker.open = true)}>
    <Icon name="globe" />
    <span class="grow" lang={lang.code}>{languageOf(lang.code).native}</span>
    <Icon name="next" size={20} />
  </button>

  <h2>{t.settings.appearance}</h2>
  <div class="card">
    <p class="label">{t.settings.theme}</p>
    <div class="segmented" role="group" aria-label={t.settings.theme}>
      {#each themes as th (th)}
        <button aria-pressed={app.profile?.settings.theme === th} onclick={() => changeSettings({ theme: th })}>{t.settings.themes[th]}</button>
      {/each}
    </div>
    <p class="label">{t.settings.motion}</p>
    <div class="segmented" role="group" aria-label={t.settings.motion}>
      {#each motions as m (m)}
        <button aria-pressed={app.profile?.settings.motion === m} onclick={() => changeSettings({ motion: m })}>{t.settings.motions[m]}</button>
      {/each}
    </div>
  </div>

  <h2>{t.settings.storage}</h2>
  <div class="card">
    {#if status}
      <p>{status.persisted ? t.settings.persisted : t.settings.notPersisted}</p>
      {#if status.usage !== null}<p class="muted">{t.settings.used((status.usage / 1048576).toFixed(1))}</p>{/if}
    {/if}
    <p class="muted">{t.settings.clearWarning}</p>
    <BackupPanel onrestored={refreshStatus} />
  </div>

  <h2>{t.settings.install}</h2>
  <div class="card">
    {#if install.installed}
      <p>{t.settings.installed}</p>
    {:else if install.canPrompt}
      <p>{t.home.installHint}</p>
      <button class="btn primary" onclick={promptInstall}>{t.home.install}</button>
    {:else}
      <p>{t.home.installHint}</p>
      <p class="muted">{t.settings.iosInstall}</p>
    {/if}
  </div>

  <h2>{t.settings.privacy}</h2>
  <div class="card"><p>{t.settings.privacyText}</p></div>

  <h2>{t.settings.about}</h2>
  <div class="card about">
    <img src="./icons/logo.png" alt="" width="48" height="48" />
    <div>
      <strong>{t.appName}</strong>
      <p class="muted">{t.settings.version(version)}</p>
    </div>
  </div>
</div>

<style>
  h2 {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-2);
    margin: 24px 4px 8px;
  }
  .card p {
    margin: 0 0 8px;
  }
  .card p:last-child {
    margin-bottom: 0;
  }
  .label {
    font-weight: 600;
    margin: 4px 0 8px !important;
  }
  .segmented + .label {
    margin-top: 16px !important;
  }
  .langrow {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    font: inherit;
    font-weight: 600;
    color: inherit;
    text-align: start;
    min-height: 56px;
  }
  .grow {
    flex: 1;
  }
  .about {
    display: flex;
    gap: 14px;
    align-items: center;
  }
</style>
