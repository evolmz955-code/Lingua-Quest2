import fs from "node:fs";
import path from "node:path";

const root = path.resolve("android");
const nativeDir = path.resolve("android-native");
const requiredNativeFiles = [
  "PocketTtsPlugin.java",
  "FlashcardWidgetProvider.java",
  "FlashcardWidgetPlugin.java",
];

if (!fs.existsSync(root)) throw new Error("Capacitor Android project was not generated.");

// Prefer Google's mirror of Maven Central to avoid transient 429 responses from repo.maven.apache.org.
const mavenCentralMirror = 'maven { url "https://maven-central.storage-download.googleapis.com/maven2/" }';
for (const gradlePath of [
  path.join(root, "settings.gradle"),
  path.join(root, "build.gradle"),
  path.join(root, "app/build.gradle"),
]) {
  if (!fs.existsSync(gradlePath)) continue;
  let gradleText = fs.readFileSync(gradlePath, "utf8");
  if (gradleText.includes("mavenCentral()") && !gradleText.includes("maven-central.storage-download.googleapis.com")) {
    gradleText = gradleText.replace(/mavenCentral\(\)/g, `${mavenCentralMirror}\n        mavenCentral()`);
    fs.writeFileSync(gradlePath, gradleText);
  }
}

const pluginsDir = path.join(root, "app/src/main/java/com/linguaquest/app/plugins");
fs.mkdirSync(pluginsDir, { recursive: true });

for (const fileName of requiredNativeFiles) {
  const source = path.join(nativeDir, fileName);
  if (!fs.existsSync(source)) throw new Error(`Missing android-native/${fileName}`);
  fs.copyFileSync(source, path.join(pluginsDir, fileName));
}

// Install widget XML resources (background drawables, layout, and AppWidgetProviderInfo metadata)
const resDir = path.join(root, "app/src/main/res");
fs.mkdirSync(path.join(resDir, "drawable"), { recursive: true });
fs.mkdirSync(path.join(resDir, "layout"), { recursive: true });
fs.mkdirSync(path.join(resDir, "xml"), { recursive: true });

const widgetThemeDefs = [
  { id: "royal", start: "#160C32", end: "#2D175D", stroke: "#F59E0B" },
  { id: "emerald", start: "#05241E", end: "#0E5242", stroke: "#34D399" },
  { id: "crimson", start: "#2E081B", end: "#591336", stroke: "#FB7185" },
  { id: "sapphire", start: "#081A3B", end: "#143D7A", stroke: "#38BDF8" },
  { id: "amber", start: "#271506", end: "#522B0E", stroke: "#FBBF24" },
];

const buildWidgetBgXml = (start, end, stroke) => `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient android:angle="135" android:startColor="${start}" android:endColor="${end}" android:type="linear" />
            <corners android:radius="24dp" />
            <stroke android:width="1.5dp" android:color="${stroke}" />
        </shape>
    </item>
    <item android:left="5dp" android:top="5dp" android:right="5dp" android:bottom="5dp">
        <shape android:shape="rectangle">
            <solid android:color="#00000000" />
            <corners android:radius="19dp" />
            <stroke android:width="0.8dp" android:color="#40FDE68A" />
        </shape>
    </item>
</layer-list>
`;

const widgetBtnBgXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="135" android:startColor="#44FFFFFF" android:endColor="#22120A35" android:type="linear" />
    <corners android:radius="12dp" />
    <stroke android:width="1dp" android:color="#55E9D5FF" />
</shape>
`;

const widgetBtnAccentXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="0" android:startColor="#E7A321" android:centerColor="#C45AD8" android:endColor="#7435C8" android:type="linear" />
    <corners android:radius="12dp" />
    <stroke android:width="1dp" android:color="#99FDE68A" />
</shape>
`;

const widgetLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_flashcard_bg"
    android:orientation="vertical"
    android:padding="12dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:id="@+id/widget_brand"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:maxLines="1"
            android:text="✦ LINGUA QUEST"
            android:textColor="#FDE68A"
            android:textSize="10sp"
            android:textStyle="bold"
            android:letterSpacing="0.08" />

        <TextView
            android:id="@+id/widget_counter"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/widget_counter_bg"
            android:gravity="center"
            android:minWidth="42dp"
            android:paddingStart="9dp"
            android:paddingEnd="9dp"
            android:paddingTop="4dp"
            android:paddingBottom="4dp"
            android:text="1 / 4"
            android:textColor="#FFF7D6"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_tag"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="کلمه امروز · A2"
        android:textColor="#E9D5FF"
        android:textSize="10sp"
        android:textStyle="bold" />

    <LinearLayout
        android:id="@+id/widget_card_area"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="6dp"
        android:layout_weight="1"
        android:background="@drawable/widget_card_panel"
        android:gravity="center"
        android:orientation="vertical"
        android:paddingStart="12dp"
        android:paddingEnd="12dp"
        android:paddingTop="7dp"
        android:paddingBottom="7dp">

        <TextView
            android:id="@+id/widget_es"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:maxLines="2"
            android:ellipsize="end"
            android:text="¿Qué tal?"
            android:textColor="#FFFFFF"
            android:textSize="21sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_pron"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:gravity="center"
            android:maxLines="1"
            android:ellipsize="end"
            android:text=""
            android:textColor="#DDD6FE"
            android:textSize="10sp"
            android:visibility="gone" />

        <View
            android:layout_width="42dp"
            android:layout_height="1dp"
            android:layout_marginTop="5dp"
            android:layout_marginBottom="3dp"
            android:background="#66FDE68A" />

        <TextView
            android:id="@+id/widget_flip_hint"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:maxLines="1"
            android:text="✧ برای دیدن معنی لمس کن ✧"
            android:textColor="#E9D5FF"
            android:textSize="10sp" />

        <TextView
            android:id="@+id/widget_fa"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:gravity="center"
            android:maxLines="2"
            android:ellipsize="end"
            android:text="چطوری؟"
            android:textColor="#FDE68A"
            android:textSize="13sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_ex"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="3dp"
            android:gravity="center"
            android:maxLines="2"
            android:ellipsize="end"
            android:text=""
            android:textColor="#F5F3FF"
            android:textSize="9sp"
            android:visibility="gone" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="7dp"
        android:gravity="center"
        android:orientation="horizontal">

        <TextView
            android:id="@+id/widget_btn_prev"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="5dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="‹ قبلی"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_flip"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="5dp"
            android:layout_weight="1.25"
            android:background="@drawable/widget_btn_accent"
            android:gravity="center"
            android:text="ترجمه"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_next"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="بعدی ›"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`;

const widgetCardPanelXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient android:angle="135" android:startColor="#33210F4D" android:endColor="#2211082B" android:type="linear" />
            <corners android:radius="18dp" />
            <stroke android:width="1dp" android:color="#55E9D5FF" />
        </shape>
    </item>
    <item android:left="4dp" android:top="4dp" android:right="4dp" android:bottom="4dp">
        <shape android:shape="rectangle">
            <solid android:color="#00000000" />
            <corners android:radius="14dp" />
            <stroke android:width="0.6dp" android:color="#33FDE68A" />
        </shape>
    </item>
</layer-list>
`;

const widgetCounterBgXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#33FFFFFF" />
    <corners android:radius="30dp" />
    <stroke android:width="0.8dp" android:color="#66FDE68A" />
</shape>
`;

const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/app_name"
    android:initialLayout="@layout/widget_flashcard"
    android:minWidth="250dp"
    android:minHeight="170dp"
    android:minResizeWidth="220dp"
    android:minResizeHeight="150dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
`;



fs.writeFileSync(
  path.join(resDir, "drawable/widget_flashcard_bg.xml"),
  buildWidgetBgXml(widgetThemeDefs[0].start, widgetThemeDefs[0].end, widgetThemeDefs[0].stroke)
);
for (const th of widgetThemeDefs) {
  fs.writeFileSync(
    path.join(resDir, `drawable/widget_flashcard_bg_${th.id}.xml`),
    buildWidgetBgXml(th.start, th.end, th.stroke)
  );
}
fs.writeFileSync(path.join(resDir, "drawable/widget_btn_bg.xml"), widgetBtnBgXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_card_panel.xml"), widgetCardPanelXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_counter_bg.xml"), widgetCounterBgXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_btn_accent.xml"), widgetBtnAccentXml);
fs.writeFileSync(path.join(resDir, "layout/widget_flashcard.xml"), widgetLayoutXml);
fs.writeFileSync(path.join(resDir, "xml/flashcard_widget_info.xml"), widgetInfoXml);

const gradleFile = path.join(root, "app/build.gradle");
if (!fs.existsSync(gradleFile)) throw new Error("Expected generated app/build.gradle was not found.");
let gradle = fs.readFileSync(gradleFile, "utf8");
if (!gradle.includes("com.google.mediapipe:tasks-audio")) {
  if (!/dependencies\s*\{/.test(gradle)) throw new Error("Could not locate dependencies block in app/build.gradle.");
  gradle = gradle.replace(/dependencies\s*\{/, match => match + "\n    implementation 'com.google.mediapipe:tasks-audio:1.3.0'");
}
gradle = gradle.replace(/minSdkVersion\s+\d+/, "minSdkVersion 28");
gradle = gradle.replace(/minSdk\s*=\s*\d+/, "minSdk = 28");
fs.writeFileSync(gradleFile, gradle);

// Maven Central can return HTTP 429 on shared CI runners. Add Google's
// read-through mirror before Maven Central in every generated repository block,
// while keeping google() and Maven Central as fallbacks.
const mirrorUrl = "https://maven-central.storage-download.googleapis.com/maven2/";
const ensureMavenMirror = (source, mirrorLine) =>
  source.replace(/repositories\s*\{([\s\S]*?)\}/g, (block, body) => {
    if (body.includes("maven-central.storage-download.googleapis.com")) return block;
    if (body.includes("mavenCentral()")) {
      return block.replace("mavenCentral()", mirrorLine + "\n        mavenCentral()");
    }
    return block.replace("{", "{\n        " + mirrorLine);
  });

for (const gradlePath of [
  path.join(root, "settings.gradle"),
  path.join(root, "settings.gradle.kts"),
  path.join(root, "build.gradle"),
  path.join(root, "build.gradle.kts"),
]) {
  if (!fs.existsSync(gradlePath)) continue;
  const original = fs.readFileSync(gradlePath, "utf8");
  const mirrorLine = gradlePath.endsWith(".kts")
    ? `maven { url = uri("${mirrorUrl}") }`
    : `maven { url '${mirrorUrl}' }`;
  const mirrored = ensureMavenMirror(original, mirrorLine);
  if (mirrored !== original) fs.writeFileSync(gradlePath, mirrored);
}

const variablesGradle = path.join(root, "variables.gradle");
if (fs.existsSync(variablesGradle)) {
  let variables = fs.readFileSync(variablesGradle, "utf8");
  variables = variables.replace(/minSdkVersion\s*=\s*\d+/, "minSdkVersion = 28");
  fs.writeFileSync(variablesGradle, variables);
}

const javaMain = path.join(root, "app/src/main/java/com/linguaquest/app/MainActivity.java");
const kotlinMain = path.join(root, "app/src/main/java/com/linguaquest/app/MainActivity.kt");

if (fs.existsSync(javaMain)) {
  let main = fs.readFileSync(javaMain, "utf8");
  const ensureImport = (className) => {
    const importLine = "import com.linguaquest.app.plugins." + className + ";";
    if (!main.includes(importLine)) {
      main = main.replace(
        /import com\.getcapacitor\.BridgeActivity;/,
        (line) => line + "\n" + importLine
      );
    }
  };
  ensureImport("PocketTtsPlugin");
  ensureImport("FlashcardWidgetPlugin");

  if (!main.includes("PocketTtsPlugin.class")) {
    const registerLines =
      "        registerPlugin(PocketTtsPlugin.class);\n" +
      "        registerPlugin(FlashcardWidgetPlugin.class);";
    const onCreateHeader = /(public|protected)\s+void\s+onCreate\s*\(\s*(?:(?:android\.os)\.)?Bundle\s+[A-Za-z_$][\w$]*\s*\)\s*\{/;
    if (onCreateHeader.test(main)) {
      // Capacitor 9 may generate onCreate already; add registrations to it.
      main = main.replace(onCreateHeader, (match) => match + "\n" + registerLines);
    } else {
      main = main.replace(
        /public class MainActivity extends BridgeActivity\s*\{/,
        (match) => match + "\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n" +
          registerLines + "\n        super.onCreate(savedInstanceState);\n    }"
      );
    }
  } else if (!main.includes("FlashcardWidgetPlugin.class")) {
    main = main.replace(
      /registerPlugin\(PocketTtsPlugin\.class\);/,
      "registerPlugin(PocketTtsPlugin.class);\n        registerPlugin(FlashcardWidgetPlugin.class);"
    );
  }
  fs.writeFileSync(javaMain, main);
} else if (fs.existsSync(kotlinMain)) {
  let main = fs.readFileSync(kotlinMain, "utf8");
  const ensureImport = (className) => {
    const importLine = "import com.linguaquest.app.plugins." + className;
    if (!main.includes(importLine)) {
      main = main.replace(
        /import com\.getcapacitor\.BridgeActivity/,
        (line) => line + "\n" + importLine
      );
    }
  };
  ensureImport("PocketTtsPlugin");
  ensureImport("FlashcardWidgetPlugin");

  if (!main.includes("PocketTtsPlugin::class.java")) {
    const registerLines =
      "        registerPlugin(PocketTtsPlugin::class.java)\n" +
      "        registerPlugin(FlashcardWidgetPlugin::class.java)";
    const onCreateHeader = /override\s+fun\s+onCreate\s*\(\s*savedInstanceState\s*:\s*android\.os\.Bundle\?\s*\)\s*\{/;
    if (onCreateHeader.test(main)) {
      main = main.replace(onCreateHeader, (match) => match + "\n" + registerLines);
    } else {
      main = main.replace(
        /class MainActivity\s*:\s*BridgeActivity\(\)\s*\{/,
        (match) => match + "\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n" +
          registerLines + "\n        super.onCreate(savedInstanceState)\n    }"
      );
    }
  } else if (!main.includes("FlashcardWidgetPlugin::class.java")) {
    main = main.replace(
      /registerPlugin\(PocketTtsPlugin::class\.java\)/,
      "registerPlugin(PocketTtsPlugin::class.java)\n        registerPlugin(FlashcardWidgetPlugin::class.java)"
    );
  }
  fs.writeFileSync(kotlinMain, main);
} else {
  throw new Error("Could not find generated MainActivity.java or MainActivity.kt.");
}

// Verify both Capacitor plugins are registered
const patchedMain = fs.existsSync(javaMain)
  ? fs.readFileSync(javaMain, "utf8")
  : fs.readFileSync(kotlinMain, "utf8");
const hasPocket = fs.existsSync(javaMain)
  ? patchedMain.includes("PocketTtsPlugin.class")
  : patchedMain.includes("PocketTtsPlugin::class.java");
const hasWidget = fs.existsSync(javaMain)
  ? patchedMain.includes("FlashcardWidgetPlugin.class")
  : patchedMain.includes("FlashcardWidgetPlugin::class.java");
if (!hasPocket || !hasWidget) {
  throw new Error("Plugin registration failed: generated MainActivity was not patched with both plugins.");
}

const manifest = path.join(root, "app/src/main/AndroidManifest.xml");
let xml = fs.readFileSync(manifest, "utf8");
const requiredPermissions = [
  "android.permission.INTERNET",
  "android.permission.RECORD_AUDIO",
  "android.permission.MODIFY_AUDIO_SETTINGS",
];
for (const permission of requiredPermissions) {
  if (xml.includes(`android:name="${permission}"`)) continue;
  const applicationTag = xml.indexOf("<application");
  if (applicationTag < 0) throw new Error("Could not locate <application> in AndroidManifest.xml.");
  xml = xml.slice(0, applicationTag)
    + `    <uses-permission android:name="${permission}" />\n`
    + xml.slice(applicationTag);
}

const receiverClassName = "com.linguaquest.app.plugins.FlashcardWidgetProvider";
if (!xml.includes(receiverClassName)) {
  const closeAppIdx = xml.lastIndexOf("</application>");
  if (closeAppIdx < 0) throw new Error("Could not locate </application> in AndroidManifest.xml.");
  const receiverBlock = `        <receiver
            android:name="${receiverClassName}"
            android:exported="true"
            android:label="Lingua Quest Flashcards">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/flashcard_widget_info" />
        </receiver>\n`;
  xml = xml.slice(0, closeAppIdx) + receiverBlock + xml.slice(closeAppIdx);
}

fs.writeFileSync(manifest, xml);
const manifestText = fs.readFileSync(manifest, "utf8");
const missingPermissions = requiredPermissions.filter(
  (permission) => !manifestText.includes(`android:name="${permission}"`)
);
if (missingPermissions.length > 0) {
  throw new Error(`Required Android permissions were not added: ${missingPermissions.join(", ")}`);
}
if (!manifestText.includes(receiverClassName)) {
  throw new Error("FlashcardWidgetProvider receiver was not registered in AndroidManifest.xml.");
}
console.log("Patched Android project with PocketTTS & FlashcardWidget native plugins and verified registration.");
