# Deployment

Every push to `main` runs the tests. If they pass, the [workflow](../.github/workflows/deploy.yml):

1. builds the backend image and deploys it to Cloud Run
2. builds the web app against that backend and deploys it to Firebase Hosting

Pull requests are tested but never deployed.

## One-time setup

The workflow updates the existing `mahjong-api` service in `northamerica-northeast2`: each deploy adds a revision and the URL stays the same.

1. Find the ID of the Google Cloud project that holds the service. In the [Firebase console](https://console.firebase.google.com), check under Project settings whether riichi-mahjong-calculator.web.app belongs to the same project.
2. Open [Cloud Shell](https://shell.cloud.google.com), upload `scripts/setup-deploy.sh`, and run it:

   ```bash
   PROJECT_ID=your-project-id bash setup-deploy.sh
   ```

   If Firebase Hosting is in a different project, also set `FIREBASE_PROJECT_ID`. To use another region, set `REGION`.
3. Add the five values it prints as repository **variables** on GitHub, under Settings > Secrets and variables > Actions > Variables.
4. Push to `main`, or start the workflow by hand from the Actions tab.

Until the variables exist, the deploy jobs are skipped and only the tests run.

## Good to know

- **Cost:** the backend scales to zero when idle and to three instances at most. Each deploy stores a new image, so consider a [cleanup policy](https://cloud.google.com/artifact-registry/docs/repositories/cleanup-policy) on the `mahjong` repository.
- **Android app:** it still calls the Render backend set in `frontend/src/lib/api.ts`. Once Cloud Run is up, change the default address there and publish an app update before switching Render off.
- **Undo a deploy:** pick an earlier revision in Cloud Run, or an earlier release in Firebase Hosting, and roll back to it.
