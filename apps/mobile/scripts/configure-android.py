#!/usr/bin/env python3
"""Configure the Expo prebuild output for Android 17 and 8.8" tablets.

Run from apps/mobile after `npx expo prebuild --platform android --clean`:
    python3 scripts/configure-android.py

The generated android/ directory is gitignored, so every native tweak has to
live here and be re-applied on each CI build.
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

APP_VERSION = "0.3.0"
VERSION_CODE = "3"
STORE_PASS = "guanying2026"
KEY_ALIAS = "guanying"

root = Path.cwd()
android = root / "android"
scripts = root / "scripts"
manifest_path = android / "app/src/main/AndroidManifest.xml"
gradle_props = android / "gradle.properties"
build_gradle = android / "app/build.gradle"

if not manifest_path.exists():
    raise SystemExit("AndroidManifest.xml not found - run expo prebuild first")

# ---------------------------------------------------------------- signing ---
# A fixed keystore committed to the repo keeps the signing certificate stable
# across releases, so v0.2.0 can be installed over v0.1.0 instead of failing
# with INSTALL_FAILED_UPDATE_INCOMPATIBLE.
p12 = scripts / "guanying-release.p12"
keystore = android / "app/guanying-release.keystore"
if p12.exists():
    keytool = shutil.which("keytool")
    if keytool:
        tmp_p12 = android / "app/_source.p12"
        tmp_jks = android / "app/_converted.jks"
        shutil.copyfile(p12, tmp_p12)
        tmp_jks.unlink(missing_ok=True)
        try:
            subprocess.run(
                [
                    keytool, "-importkeystore",
                    "-srckeystore", str(tmp_p12), "-srcstoretype", "PKCS12",
                    "-srcstorepass", STORE_PASS,
                    "-destkeystore", str(tmp_jks), "-deststoretype", "JKS",
                    "-deststorepass", STORE_PASS, "-destkeypass", STORE_PASS,
                    "-alias", KEY_ALIAS, "-noprompt",
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
            )
            tmp_jks.replace(keystore)
            print("fixed release keystore ready (JKS)")
        except subprocess.CalledProcessError as e:
            # 某些 JDK 无法读取新版 PBES2 封装，退回原始 PKCS12 文件
            print("keytool conversion failed, falling back to PKCS12:", e.stderr)
            shutil.copyfile(p12, keystore)
        finally:
            tmp_p12.unlink(missing_ok=True)
            tmp_jks.unlink(missing_ok=True)
    else:
        print("keytool not found; using PKCS12 keystore directly")
        shutil.copyfile(p12, keystore)
elif not keystore.exists():
    raise SystemExit("release keystore missing")

release_block = (
    "        release {\n"
    "            storeFile file('guanying-release.keystore')\n"
    f"            storePassword '{STORE_PASS}'\n"
    f"            keyAlias '{KEY_ALIAS}'\n"
    f"            keyPassword '{STORE_PASS}'\n"
    "        }\n"
)
s = build_gradle.read_text()
if "signingConfigs.release" in s:
    print("signing already configured")
else:
    m = re.search(r"(signingConfigs\s*\{)", s)
    if not m:
        raise SystemExit("signingConfigs block not found")
    s = s[: m.end()] + "\n" + release_block + s[m.end() :]
    bt = s.find("buildTypes {")
    rel = s.find("release {", bt)
    if rel == -1:
        raise SystemExit("release build type not found")
    end = s.find("\n    }", rel)
    section = s[rel:end]
    section = re.sub(
        r"signingConfig\s+signingConfigs\.\w+",
        "signingConfig signingConfigs.release",
        section,
        count=1,
    )
    s = s[:rel] + section + s[end:]

# Version code must increase for an in-place update.
s = re.sub(r"versionCode\s+\d+", f"versionCode {VERSION_CODE}", s, count=1)
s = re.sub(r'versionName\s+"[^"]*"', f'versionName "{APP_VERSION}"', s, count=1)
build_gradle.write_text(s)
print(f"version set to {APP_VERSION} ({VERSION_CODE})")

# --------------------------------------------------------------- manifest ---
xml = manifest_path.read_text()
# Remove the portrait lock so tablets can rotate / use split screen.
xml = re.sub(r'\s*android:screenOrientation="portrait"', "", xml)

def ensure_attr(tag_open: str, attr: str, value: str) -> str:
    if f'{attr}=' in tag_open:
        return re.sub(rf'{attr}="[^"]*"', f'{attr}="{value}"', tag_open)
    return tag_open[:-1] + f' {attr}="{value}">'

m = re.search(r"<application\b[^>]*>", xml)
if not m:
    raise SystemExit("application tag not found")
tag = m.group(0)
tag = ensure_attr(tag, "android:networkSecurityConfig", "@xml/network_security_config")
tag = ensure_attr(tag, "android:usesCleartextTraffic", "true")
tag = ensure_attr(tag, "android:resizeableActivity", "true")
xml = xml[: m.start()] + tag + xml[m.end() :]
manifest_path.write_text(xml)
print("manifest configured for Android 17 / tablets")

res_xml = android / "app/src/main/res/xml"
res_xml.mkdir(parents=True, exist_ok=True)
shutil.copyfile(
    scripts / "network_security_config.xml",
    res_xml / "network_security_config.xml",
)

# ------------------------------------------------------------ main activity ---
# react-native-screens requires the fragment factory to be replaced before
# super.onCreate(). Without it, Android 17 restarts the activity on theme /
# configuration changes and FragmentManager tries to restore ScreenFragments,
# which crashes with "Screen fragments should never be restored".
main_activity = android / "app/src/main/java/com/guanying/media/MainActivity.kt"
if main_activity.exists():
    src = main_activity.read_text()
    if "RNScreensFragmentFactory" not in src:
        src = src.replace(
            "import expo.modules.ReactActivityDelegateWrapper",
            "import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory\n"
            "import expo.modules.ReactActivityDelegateWrapper",
        )
        src = src.replace(
            "    setTheme(R.style.AppTheme);\n    super.onCreate(null)",
            "    setTheme(R.style.AppTheme)\n"
            "    // react-native-screens: discard persisted ScreenFragments on activity restart\n"
            "    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()\n"
            "    super.onCreate(null)",
        )
        if "RNScreensFragmentFactory()" not in src:
            raise SystemExit("failed to patch MainActivity.kt")
        main_activity.write_text(src)
        print("MainActivity: RNScreensFragmentFactory installed")

# ------------------------------------------------------- expo gradle plugin ---
# SDK 58 passes Kotlin's List.toString() (e.g. "[a, b]") to JSON.parse, which
# throws. The project has no custom inline modules, so pin the value to valid
# JSON and let :expo:generateInlineModules run instead of skipping the task.
workspace = root.parents[1]
plugin = (
    workspace
    / "node_modules/expo-modules-autolinking/android/expo-gradle-plugin"
    / "expo-autolinking-plugin/src/main/kotlin/expo/modules/plugin/ExpoAutolinkingPlugin.kt"
)
if plugin.exists():
    p = plugin.read_text()
    patched = re.sub(
        r'it\.watchedDirectoriesSerialized\.set\(\s*'
        r'\(project\.findProperty\("expo\.inlineModules\.watchedDirectories"\)\s*'
        r'\?: emptyList<String>\(\)\)\.toString\(\)\s*\)',
        'it.watchedDirectoriesSerialized.set("[]")',
        p,
    )
    if patched != p:
        plugin.write_text(patched)
        print("expo gradle plugin: inline modules JSON argument fixed")
    elif 'it.watchedDirectoriesSerialized.set("[]")' in p:
        print("expo gradle plugin: inline modules JSON already fixed")
    else:
        print("::warning::could not patch expo gradle plugin inline modules argument")
else:
    print("::warning::expo gradle plugin source not found")

# ---------------------------------------------------------- gradle.properties ---
props = gradle_props.read_text()

def set_prop(text: str, key: str, value: str) -> str:
    pattern = rf"^{re.escape(key)}=.*$"
    if re.search(pattern, text, flags=re.M):
        return re.sub(pattern, f"{key}={value}", text, flags=re.M)
    return text.rstrip() + f"\n{key}={value}\n"

# R8 on Expo SDK 58 release builds strips classes used reflectively by expo-av.
props = set_prop(props, "android.enableMinifyInReleaseBuilds", "false")
props = set_prop(props, "android.enableShrinkResourcesInReleaseBuilds", "false")
# Keep native libs uncompressed so 16 KB page-size devices can mmap them.
props = set_prop(props, "expo.useLegacyPackaging", "false")
# Valid JSON for the expo autolinking inline-modules task.
props = set_prop(props, "expo.inlineModules.watchedDirectories", "[]")
gradle_props.write_text(props)
print("gradle.properties configured")

print("android configuration done")
