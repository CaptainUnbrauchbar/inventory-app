import { retiredResponse } from './retired.ts';

interface Env {
  /** Address of the printing queue app, set at deploy time (see .github/workflows/release.yml). */
  MERGED_APP_URL?: string;
}

export default {
  fetch(request: Request, env: Env): Response {
    return retiredResponse(request, env.MERGED_APP_URL);
  },
};
