import { useEffect, useState } from 'react';
import {
  initI18n,
  isLanguage,
  LANGUAGES,
  type Language,
  language,
  t,
} from '@/utils/i18n';
import {
  clearRepoNameCache,
  countCachedRepoNames,
  repoNameCache,
} from '@/utils/repoNameCache';
import {
  autoRedirectUuid,
  isPageButtonPosition,
  PAGE_BUTTON_POSITIONS,
  type PageButtonPosition,
  pageButtonPosition,
  reloadAfterReset,
  showBadge,
  showPageButton,
} from '@/utils/settings';
import { Shortcut } from './Shortcut';

const REPO_URL = 'https://github.com/tobiaswild/bitbucket-review-reset';
const PRIVACY_URL =
  'https://tobiaswild.github.io/bitbucket-review-reset/privacy';
const LINKS = [
  { href: REPO_URL, label: 'options.github' },
  { href: `${REPO_URL}/issues`, label: 'options.reportIssue' },
  { href: PRIVACY_URL, label: 'options.privacy' },
] as const;

function App() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [reload, setReload] = useState<boolean | null>(null);
  const [pageButton, setPageButton] = useState<boolean | null>(null);
  const [buttonPosition, setButtonPosition] =
    useState<PageButtonPosition | null>(null);
  const [badge, setBadge] = useState<boolean | null>(null);
  const [cachedCount, setCachedCount] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(
    null,
  );

  useEffect(() => {
    autoRedirectUuid.getValue().then(setEnabled);
    reloadAfterReset.getValue().then(setReload);
    showPageButton.getValue().then(setPageButton);
    pageButtonPosition.getValue().then(setButtonPosition);
    showBadge.getValue().then(setBadge);
    language.getValue().then(setSelectedLanguage);
    const refreshCount = () => countCachedRepoNames().then(setCachedCount);
    refreshCount();
    const unwatch = repoNameCache.watch(refreshCount);
    return () => unwatch();
  }, []);

  useEffect(() => {
    if (selectedLanguage) document.title = t('optionsTitle');
  }, [selectedLanguage]);

  async function toggle(value: boolean) {
    setEnabled(value);
    await autoRedirectUuid.setValue(value);
  }

  async function toggleReload(value: boolean) {
    setReload(value);
    await reloadAfterReset.setValue(value);
  }

  async function togglePageButton(value: boolean) {
    setPageButton(value);
    await showPageButton.setValue(value);
  }

  async function changeButtonPosition(value: PageButtonPosition) {
    setButtonPosition(value);
    await pageButtonPosition.setValue(value);
  }

  async function toggleBadge(value: boolean) {
    setBadge(value);
    await showBadge.setValue(value);
  }

  async function clearCache() {
    await clearRepoNameCache();
    setCachedCount(0);
  }

  async function changeLanguage(value: Language) {
    await language.setValue(value);
    await initI18n();
    setSelectedLanguage(value);
  }

  if (
    enabled === null ||
    reload === null ||
    pageButton === null ||
    buttonPosition === null ||
    badge === null ||
    cachedCount === null ||
    selectedLanguage === null
  ) {
    return <p className="text-muted">{t('loading')}</p>;
  }

  return (
    <div className="mx-auto max-w-xl py-8">
      <h1 className="mb-4 text-xl font-semibold">{t('options.heading')}</h1>
      <label className="flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={enabled}
          onChange={(event) => toggle(event.target.checked)}
        />
        <span>
          {t('options.autoRedirect')}
          <small className="block text-muted">
            {t('options.autoRedirectHelp', ['{uuid}'])}
          </small>
        </span>
      </label>
      <label className="mt-3 flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={reload}
          onChange={(event) => toggleReload(event.target.checked)}
        />
        <span>
          {t('options.reloadAfterReset')}
          <small className="block text-muted">
            {t('options.reloadAfterResetHelp')}
          </small>
        </span>
      </label>
      <label className="mt-3 flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={pageButton}
          onChange={(event) => togglePageButton(event.target.checked)}
        />
        <span>
          {t('options.showPageButton')}
          <small className="block text-muted">
            {t('options.showPageButtonHelp')}
          </small>
        </span>
      </label>
      <label className="mt-1 ml-5 flex items-center gap-2">
        <span>{t('options.pageButtonPosition')}</span>
        <select
          value={buttonPosition}
          disabled={!pageButton}
          onChange={(event) => {
            const { value } = event.target;
            if (isPageButtonPosition(value)) changeButtonPosition(value);
          }}
        >
          {PAGE_BUTTON_POSITIONS.map((position) => (
            <option key={position} value={position}>
              {t(`options.pageButtonPositions.${position}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-3 flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={badge}
          onChange={(event) => toggleBadge(event.target.checked)}
        />
        <span>
          {t('options.showBadge')}
          <small className="block text-muted">
            {t('options.showBadgeHelp')}
          </small>
        </span>
      </label>
      <Shortcut />
      <div className="mt-3 flex items-start justify-between gap-4">
        <span>
          {t('options.repoNameCache', cachedCount)}
          <small className="block text-muted">
            {t('options.repoNameCacheHelp')}
          </small>
        </span>
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded border border-current px-2 py-1 text-accent hover:text-accent-hover disabled:cursor-default disabled:opacity-50"
          disabled={cachedCount === 0}
          onClick={clearCache}
        >
          {t('options.clearRepoNameCache')}
        </button>
      </div>
      <label className="mt-3 flex items-center gap-2">
        <span>{t('options.language')}</span>
        <select
          value={selectedLanguage}
          onChange={(event) => {
            const { value } = event.target;
            if (isLanguage(value)) changeLanguage(value);
          }}
        >
          <option value="auto">{t('options.languageAuto')}</option>
          <option value="bitbucket">{t('options.languageBitbucket')}</option>
          {LANGUAGES.map(({ code, label }) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <h2 className="mt-8 mb-2 text-base font-semibold">
        {t('options.about')}
      </h2>
      <p className="text-muted">{t('options.aboutText')}</p>
      <p className="mt-2 text-muted">
        {t('options.version', [browser.runtime.getManifest().version])}
      </p>
      <ul className="mt-3 grid list-none gap-1 p-0">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-accent underline hover:text-accent-hover"
            >
              {t(label)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
