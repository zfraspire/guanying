#!/usr/bin/env python3
"""Inject a release signingConfig into Expo's generated android/app/build.gradle."""
import re
from pathlib import Path

p = Path("android/app/build.gradle")
s = p.read_text()

release_block = (
    '        release {\n'
    "            storeFile file(project.property('GUANYING_STORE_FILE'))\n"
    "            storePassword project.property('GUANYING_STORE_PASSWORD')\n"
    "            keyAlias project.property('GUANYING_KEY_ALIAS')\n"
    "            keyPassword project.property('GUANYING_KEY_PASSWORD')\n"
    '        }\n'
)

# Add release config inside the existing signingConfigs block
m = re.search(r"(signingConfigs\s*\{)", s)
if not m:
    raise SystemExit("signingConfigs block not found")
s = s[: m.end()] + "\n" + release_block + s[m.end() :]

# Point the release build type at our signingConfig
bt = s.find("buildTypes {")
rel = s.find("release {", bt)
if rel == -1:
    raise SystemExit("release build type not found")
end = s.find("\n    }", rel)
release_section = s[rel:end]
if "signingConfig" in release_section:
    release_section = re.sub(
        r"signingConfig\s+signingConfigs\.\w+",
        "signingConfig signingConfigs.release",
        release_section,
        count=1,
    )
else:
    release_section = release_section.replace(
        "{", "{\n            signingConfig signingConfigs.release", 1
    )
s = s[:rel] + release_section + s[end:]

p.write_text(s)
print("release signing configured")
