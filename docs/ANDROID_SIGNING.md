# Android release signing

## Application identity

- Android application ID: `org.ethiocompetence.app`
- Installable release artifacts must use the single owner-controlled release keystore.
- CI validates the application ID and pins the signing certificate SHA-256 fingerprint. Unexpected identity changes fail closed and cannot publish an installable APK.
- Never change the package ID or signing certificate casually. A package ID change creates a different app; a signing-certificate change normally prevents in-place updates and can cause Android's package/signature conflict.

## Signing-key custody

The private keystore, keystore password, key password, and encoded keystore contents are secrets. Store them only in protected GitHub Actions repository secrets and a secure offline backup. Never place their values in source files, documentation, issues, pull requests, logs, artifacts, or chat.

Required GitHub Actions secrets:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS` (currently `ethiocompetence`)
- `ANDROID_KEY_PASSWORD`

## Credential exposure / rotation warning

A previous version of this document in the public repository contained signing-key material and passwords. Treat that signing identity as compromised. Deleting the values from the current file does not erase them from Git history.

Before public distribution, generate a new release key on an owner-controlled machine, securely back it up, replace all four GitHub Actions secrets, and update the pinned certificate fingerprint in the CI workflow in a reviewed change. Because this project targets Android API 24+, assume a clean reinstall may be required to move from the compromised signer to the replacement signer; back up any app data first. Do not promise seamless upgrade across all supported Android versions during this migration.

## Build policy

- Pull-request builds are validation-only and must not upload installable APKs signed with temporary or disposable keys.
- Protected push builds sign with the configured persistent key, verify the APK, check the expected certificate fingerprint and package ID, then publish the stable artifact.
- Never generate a fresh release keystore per build.
- If the signer fingerprint changes unexpectedly, CI must fail before uploading the installable artifact.

## One-time key creation (owner workstation)

Keep the generated keystore offline and backed up securely. Do not commit it.

```bash
keytool -genkeypair -v -keystore ethiocompetence-release.jks -alias ethiocompetence -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=EthioCompetence, OU=Mobile, O=EthioCompetence, C=ET"
base64 -w 0 ethiocompetence-release.jks
```

## Migration from ephemeral CI artifacts

Earlier PR builds used disposable signing keys. Their private keys cannot be recovered. A stable-signed release cannot update an app signed with a different disposable identity. For that one-time transition, back up app data, uninstall the old build, and install the stable-signed release. Do not uninstall after migration unless intentionally clearing local data.

## Artifact retention

The stable APK is a temporary GitHub Actions artifact, not permanent distribution storage. Keep the private signing key separately and securely.
