#!/usr/bin/env bash
# One-time Google Cloud setup for .github/workflows/deploy.yml. Safe to run again.
#
#   PROJECT_ID=my-firebase-project bash scripts/setup-deploy.sh
#
# GitHub signs in through Workload Identity Federation, so there is no key to
# store or leak. Only the main branch of this repository can use it.
set -euo pipefail

: "${PROJECT_ID:?Set PROJECT_ID to your Firebase project ID}"
REGION="${REGION:-us-central1}"
GITHUB_REPO="${GITHUB_REPO:-NotDavidz/mahjong_calculator}"

POOL=github
PROVIDER=mahjong-calculator
DEPLOYER="github-deployer@$PROJECT_ID.iam.gserviceaccount.com"
RUNTIME="mahjong-api@$PROJECT_ID.iam.gserviceaccount.com"
export CLOUDSDK_CORE_PROJECT="$PROJECT_ID"

project_number=$(gcloud projects describe "$PROJECT_ID" --format 'value(projectNumber)')
pool_path="projects/$project_number/locations/global/workloadIdentityPools/$POOL"

echo "Enabling services..."
gcloud services enable run.googleapis.com artifactregistry.googleapis.com \
  iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com firebasehosting.googleapis.com

echo "Creating the image repository..."
gcloud artifacts repositories describe mahjong --location "$REGION" >/dev/null 2>&1 ||
  gcloud artifacts repositories create mahjong --location "$REGION" --repository-format docker

echo "Creating service accounts..."
for account in "$DEPLOYER" "$RUNTIME"; do
  if ! gcloud iam service-accounts describe "$account" >/dev/null 2>&1; then
    gcloud iam service-accounts create "${account%%@*}"
    sleep 10 # New accounts take a moment to become usable.
  fi
done

echo "Granting deploy permissions..."
for role in roles/run.admin roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member "serviceAccount:$DEPLOYER" --role "$role" --condition None --quiet >/dev/null
done
gcloud artifacts repositories add-iam-policy-binding mahjong --location "$REGION" \
  --member "serviceAccount:$DEPLOYER" --role roles/artifactregistry.writer --quiet >/dev/null
# The API itself runs as an account with no permissions of its own.
gcloud iam service-accounts add-iam-policy-binding "$RUNTIME" \
  --member "serviceAccount:$DEPLOYER" --role roles/iam.serviceAccountUser --quiet >/dev/null

echo "Trusting GitHub Actions on $GITHUB_REPO (main only)..."
gcloud iam workload-identity-pools describe "$POOL" --location global >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create "$POOL" --location global --display-name "GitHub Actions"
gcloud iam workload-identity-pools providers describe "$PROVIDER" \
  --location global --workload-identity-pool "$POOL" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" \
    --location global --workload-identity-pool "$POOL" \
    --issuer-uri "https://token.actions.githubusercontent.com" \
    --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition "assertion.repository == '$GITHUB_REPO' && assertion.ref == 'refs/heads/main'"
gcloud iam service-accounts add-iam-policy-binding "$DEPLOYER" \
  --member "principalSet://iam.googleapis.com/$pool_path/attribute.repository/$GITHUB_REPO" \
  --role roles/iam.workloadIdentityUser --quiet >/dev/null

cat <<DONE

Done. Add these at https://github.com/$GITHUB_REPO/settings/variables/actions
(repository variables, not secrets):

  GCP_PROJECT_ID      $PROJECT_ID
  GCP_REGION          $REGION
  GCP_WIF_PROVIDER    $pool_path/providers/$PROVIDER
  GCP_DEPLOY_ACCOUNT  $DEPLOYER
DONE
