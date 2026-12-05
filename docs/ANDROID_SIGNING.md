# Android release signing

The Android application ID remains `org.ethiocompetence.app`. Every installable update must be signed with the same private key. Never generate a fresh release keystore for each build.

## One-time key creation (owner-controlled workstation)

Keep this file offline and backed up securely. Do not commit it or share it in chat.

```bash
keytool -genkeypair -v -keystore ethiocompetence-release.jks -alias ethiocompetence -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=EthioCompetence, OU=Mobile, O=EthioCompetence, C=ET"
base64 -w 0 ethiocompetence-release.jks
```

Create these GitHub Actions repository secrets under Settings → Secrets and variables → Actions:
- `ANDROID_KEYSTORE_BASE64`: the base64 output (single line)
- `ANDROID_KEYSTORE_PASSWORD`: store password
- `ANDROID_KEY_ALIAS`: `ethiocompetence`
- `ANDROID_KEY_PASSWORD`: key password

The current integration/release branch is `feat/android-mobile-foundation`; pushes there and to `main` are configured to use the persistent signing secrets and publish the stable-signed APK artifact. Configure secrets before the first push-triggered release build. PR builds validate and assemble but do not publish an installable APK, avoiding the prior misleading disposable-key artifacts.

## Migration from earlier CI artifacts

Earlier CI runs signed APKs with newly generated ephemeral keys and discarded those keys. Their private signing identity cannot be recovered from the APK. A permanent-key release therefore cannot update an installation signed by one of those temporary keys. For the one-time transition, back up any local app data, uninstall the disposable-key build, and install the first stable-signed release. After that, stable-key releases can update in place. Do not uninstall after migration unless you intentionally want to erase local app data.

## Artifact policy

Only the stable-signed APK emitted by a protected push build is intended for installation/distribution. CI artifacts are temporary downloads; the signing key itself remains owner-controlled and is stored only in GitHub Actions secrets plus a secure offline backup.