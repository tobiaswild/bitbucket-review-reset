import { resolveRepoFullName } from '@/utils/repoNameCache';
import {
  fetchRepoFullName,
  isUuidSegment,
  parseRepoFromUrl,
  withSlugs,
} from '@/utils/reviewState';
import { autoRedirectUuid } from '@/utils/settings';

export default defineContentScript({
  matches: ['https://bitbucket.org/*'],
  runAt: 'document_start',
  async main() {
    // Any repository page, not only pull requests: commit, source and branch links use UUIDs too.
    const repo = parseRepoFromUrl(location.href);
    if (!repo || !(isUuidSegment(repo.workspace) || isUuidSegment(repo.repo)))
      return;
    if (!(await autoRedirectUuid.getValue())) return;

    const fullName = await resolveRepoFullName(repo.workspace, repo.repo, () =>
      fetchRepoFullName(repo.workspace, repo.repo),
    );
    if (fullName) location.replace(withSlugs(location.href, fullName));
  },
});
