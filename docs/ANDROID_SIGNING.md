# Android release signing

The Android application ID remains `org.ethiocompetence.app`. Every installable update must be signed by the same private key. Do not generate a new release keystore for each main-branch build.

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

Main-branch push builds use those persistent secrets. Pull-request artifacts are signed with a disposable CI test key and **cannot** be installed as update-compatible releases.

## Migration from earlier CI artifacts

Previous workflow runs generated a random keystore on each runner and discarded it. The private key that signed those APKs is therefore not recoverable from the APK. A release signed with the new permanent key cannot update an installation signed by that old disposable key. Uninstall the disposable-key build once, install the first stable-key release, and subsequent stable-key releases update in place without uninstalling or losing app data. Never uninstall after that migration unless you intentionally want to erase local app data.
