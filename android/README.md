# RestClause for Android

Install the test build from release/RestClause.apk on Android 8.0 or later. The native Java application requires no Internet, location, camera or storage permission. It uses three steps and standard Android sharing. Demo cases are fictional. Private screens suppress screenshots. A new shift replaces the previous in-memory shift. Clearing or process death discards it. On the examples page a selection replaces the current shift. For independent online lookups, AI chat, case file exchange or printing, use the web edition.

For a local test build with Android SDK platform 35, build-tools 35.0.0, Python 3 and JDK 17+, set ANDROID_HOME and run python android/build.py from the project root. The builder creates a development signing key outside the project. For a controlled test key set RC_KEYSTORE and RC_PASS locally. Never ship a private key. A rebuild signed by another key cannot be installed over this test build. The Android test signing key used here is not a production key.

Run the arithmetic tests on a JDK with the following commands from the project root.

    javac -encoding UTF-8 -d build android/src/in/restclause/mobile/Rule.java android/test/RuleTest.java
    java -cp build in.restclause.mobile.RuleTest
