# Install a packaged shop or prepare a release

The repository includes packaging scripts. Check [Releases](https://github.com/vincemedia/expo-merchant-tools/releases) for a reviewed version. A commit by itself provides no download, signing credentials or TestFlight invitation. If there is no suitable release, use the [source installer](deployment.md#install-a-complete-test-shop).

## Use a release archive

Use a private working directory on a dedicated Linux host. Keep Node.js 22.13 or newer in the 22.x series, Docker Compose v2, Bash, tar, OpenSSL with `-addext` and age available. Choose the architecture of the local Docker engine. Keep the two DNS names, persistent storage, TLS and [receiving wallet precautions](deployment.md#install-a-complete-test-shop) from the source installation.

Download the corresponding archive and `installer-SHA256SUMS` from the same trusted release. Verify the publisher separately. The checksum detects damaged files. From the directory containing the downloads run the following.

```sh
set -eu
arch=$(docker version --format '{{.Server.Arch}}')
archive=merchant-tools-linux-$arch.tar.gz
grep -F "  $archive" installer-SHA256SUMS | sha256sum --check -
mkdir -m 700 merchant-installer
tar -xzf "$archive" -C merchant-installer
cd merchant-installer
MT_RESTORE_DRILL=1 node scripts/install.cjs --smoke
```

The drill runs disposable private containers with random keys. It neither broadcasts nor proves a real payment. The package also contains `node scripts/identity.cjs /private/new.key` for the [interactive owner wallet procedure](deployment.md#create-a-dedicated-receiving-wallet). Run that step only on a trusted private owner computer.

With the dedicated testnet key already provisioned, run `node scripts/install.cjs /srv/merchant-test /run/secrets/test-merchant.key`. Use a new directory outside the installer. Follow the [wizard and backup instructions](deployment.md#install-a-complete-test-shop). Recheck with `node scripts/install.cjs --verify /srv/merchant-test`. Use `bash scripts/shop.sh` for ongoing maintenance. Keep the matched installer with the deployment records. Never unpack over an existing store.

## Check a host

After extracting the preview, run `node scripts/preflight.mjs /srv shop.example.com pay.example.com` with the actual parent directory and hostnames. Compare the returned addresses with your host and plan enough free space for both databases and snapshots. After installation repeat with `MT_VERIFY_TLS=1` to validate both public certificates. Use the installer’s verification command for the receiving identity, current network and signed gateway activity.

The preview installer creates a fresh link secret and a separate unfunded online cashier in the private deployment directory. These are covered by the encrypted backup. Keep them out of source control. The owner must still enrol and approve the cashier through **Online checkout**. A restored deployment keeps its original values.

## Extract the same package from a registry

An operator can distribute the Linux packages as a multi-architecture container image. Use the reviewed image digest supplied by the operator. This is a file carrier. Extract it without running it or mounting a Docker socket.

```sh
set -eu
: "${INSTALLER_DIGEST:?Set the reviewed sha256 digest including its prefix}"
mkdir -m 700 merchant-installer
id=$(docker create "ghcr.io/vincemedia/expo-merchant-tools/installer@$INSTALLER_DIGEST")
trap 'docker rm "$id" >/dev/null' EXIT
docker cp "$id:/opt/merchant/." merchant-installer
cd merchant-installer
MT_RESTORE_DRILL=1 node scripts/install.cjs --smoke
```

## For maintainers

Run `npm ci`, then `npm run pack:shop` with the [source prerequisites](deployment.md#install-a-complete-test-shop). The default package matches the local Docker engine. Use `TARGETARCH=amd64` or `TARGETARCH=arm64` to cross-compile. Build from a clean checkout. Rehearse on the intended architecture. Inspect the release contents before distributing them.

The [manual workflow](../.github/workflows/release.yml) expects a reviewed version tag such as `v1.2.3`. Update the app version and package metadata before tagging. Configure required reviewers and tag restrictions on the GitHub environments. Select the tag as the workflow ref. The workflow reuses the project checks before each distribution. A normal push runs verification only.

- **installer** uses the `distribution` environment. It builds both archives, tests an AMD64 restore on the runner, pushes a versioned GHCR image and attaches checksums and archives to a draft. Review package visibility and share the digest separately. Publish the draft only after reviewing all attachments.
- **android** and **testflight** use `mobile-testnet` or `mobile-mainnet`. Set `EXPO_TOKEN` as a secret and `EAS_PROJECT_ID` as a variable. Link your own identifiers and provision remote credentials, including the [iOS widget](build-your-own.md), in advance. Configure the project ID in the remote EAS build environment too. Keep all shop and wallet secrets out of mobile builds. See [Expo CLI build options](https://docs.expo.dev/eas/cli/) and [iOS submission](https://docs.expo.dev/submit/ios/).
- For Android set `ANDROID_SIGNER_SHA256` to the signing certificate SHA-256 digest in hex without separators. The workflow checks the APK signature and signer before attaching the network-labelled APK and its checksum to a draft.
- For iOS set `ASC_APP_ID` to the numeric App Store Connect ID and provision EAS Submit. Running this target requests a TestFlight upload. Confirm processing and assign testers in App Store Connect. Keep network cohorts separate. The default identifiers are shared, so installing another build can replace the existing app. Use separate devices or distinct application IDs for isolated testing.
- Require the [pilot checks](pilot-operations.md#release-gate) and independent funded validation before approving mainnet. GitHub checks cannot demonstrate successful settlement or backup access for a merchant.

## Matched testnet preview

Run `npm run preview:pack` from a reviewed clean commit with Go, Node 22, Git, Docker Compose v2, age, zip and shasum. It stages two installers, the WooCommerce ZIP, Node SDK, build identity and checksums under `dist/preview-<commit>` after a disposable native-architecture restore. The CI installer job also attests the files. For CI artifacts verify each with `gh attestation verify FILE --repo vincemedia/expo-merchant-tools`. Local checksums alone do not authenticate the publisher. Use the same revision of the Expo till and gateway with this preview. Signed mobile builds have separate distribution and signing requirements. Use testnet only until the pilot gates pass.
