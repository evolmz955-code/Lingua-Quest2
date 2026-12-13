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
    <solid android:color="#26FFFFFF" />
    <corners android:radius="13dp" />
    <stroke android:width="1dp" android:color="#55FDE68A" />
</shape>
`;

const widgetBtnAccentXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="0" android:startColor="#D97706" android:endColor="#7C3AED" android:type="linear" />
    <corners android:radius="13dp" />
    <stroke android:width="0.8dp" android:color="#99FDE68A" />
</shape>
`;

const widgetCardSurfaceXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="135" android:startColor="#3AFFFFFF" android:endColor="#12FFFFFF" android:type="linear" />
    <corners android:radius="18dp" />
    <stroke android:width="1dp" android:color="#55FDE68A" />
</shape>
`;

const widgetHeaderPillXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#33201048" />
    <corners android:radius="20dp" />
    <stroke android:width="0.8dp" android:color="#66FDE68A" />
</shape>
`;

const widgetCounterPillXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#2EFFFFFF" />
    <corners android:radius="20dp" />
    <stroke android:width="0.8dp" android:color="#55FFFFFF" />
</shape>
`;

const widgetLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_flashcard_bg"
    android:orientation="vertical"
    android:padding="11dp">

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
            android:background="@drawable/widget_header_pill"
            android:ellipsize="end"
            android:includeFontPadding="false"
            android:maxLines="1"
            android:paddingStart="10dp"
            android:paddingTop="6dp"
            android:paddingEnd="10dp"
            android:paddingBottom="6dp"
            android:text="✦ LINGUA QUEST · کلمهٔ امروز"
            android:textColor="#FDE68A"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_counter"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="7dp"
            android:background="@drawable/widget_counter_pill"
            android:includeFontPadding="false"
            android:minWidth="38dp"
            android:gravity="center"
            android:paddingStart="8dp"
            android:paddingTop="6dp"
            android:paddingEnd="8dp"
            android:paddingBottom="6dp"
            android:text="1 / 4"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_card_area"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="8dp"
        android:background="@drawable/widget_card_surface"
        android:gravity="center"
        android:orientation="vertical"
        android:paddingStart="12dp"
        android:paddingTop="8dp"
        android:paddingEnd="12dp"
        android:paddingBottom="8dp">

        <TextView
            android:id="@+id/widget_es"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:autoSizeTextType="uniform"
            android:autoSizeMinTextSize="15sp"
            android:autoSizeMaxTextSize="23sp"
            android:autoSizeStepGranularity="1sp"
            android:fontFamily="sans"
            android:gravity="center"
            android:includeFontPadding="false"
            android:maxLines="2"
            android:text="¿Qué tal?"
            android:textColor="#FFFFFF"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_pron"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center"
            android:includeFontPadding="false"
            android:maxLines="1"
            android:text=""
            android:textColor="#E2E8F0"
            android:textSize="11sp"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_flip_hint"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:gravity="center"
            android:includeFontPadding="false"
            android:maxLines="1"
            android:text="✧ برای دیدن معنی، کارت را لمس کن ✧"
            android:textColor="#E9D5FF"
            android:textSize="10sp" />

        <TextView
            android:id="@+id/widget_fa"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="5dp"
            android:autoSizeTextType="uniform"
            android:autoSizeMinTextSize="11sp"
            android:autoSizeMaxTextSize="15sp"
            android:autoSizeStepGranularity="1sp"
            android:gravity="center"
            android:includeFontPadding="false"
            android:maxLines="3"
            android:text="چطوری؟"
            android:textColor="#FDE68A"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_ex"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="5dp"
            android:autoSizeTextType="uniform"
            android:autoSizeMinTextSize="9sp"
            android:autoSizeMaxTextSize="12sp"
            android:autoSizeStepGranularity="1sp"
            android:gravity="center"
            android:includeFontPadding="false"
            android:maxLines="3"
            android:text=""
            android:textColor="#F1F5F9"
            android:visibility="gone" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_controls"
        android:layout_width="match_parent"
        android:layout_height="36dp"
        android:gravity="center"
        android:orientation="horizontal">

        <TextView
            android:id="@+id/widget_btn_prev"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="قبلی"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_flip"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_marginEnd="6dp"
            android:layout_weight="1.45"
            android:background="@drawable/widget_btn_accent"
            android:gravity="center"
            android:text="چرخاندن کارت"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_next"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="بعدی"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`;

const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/app_name"
    android:initialLayout="@layout/widget_flashcard"
    android:minWidth="250dp"
    android:minHeight="158dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="3"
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
fs.writeFileSync(path.join(resDir, "drawable/widget_btn_accent.xml"), widgetBtnAccentXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_card_surface.xml"), widgetCardSurfaceXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_header_pill.xml"), widgetHeaderPillXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_counter_pill.xml"), widgetCounterPillXml);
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

const variablesGradle = path.join(root, "variables.gradle");
if (fs.existsSync(variablesGradle)) {
  let variables = fs.readFileSync(variablesGradle, "utf8");
  variables = variables.replace(/minSdkVersion\s*=\s*\d+/, "minSdkVersion = 28");
  fs.writeFileSync(variablesGradle, variables);
}

const javaMain = path.join(root, "app/src/main/java/com/linguaquest/app/MainActivity.java");
const kotlinMain = path.join(root, "app/src/main/java/com/linguaquest/app/MainActivity.kt");

function findMatchingBrace(source, openingBraceIndex) {
  let depth = 0;
  let quote = null;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;

  for (let index = openingBraceIndex; index < source.length; index++) {
    const char = source[index];
    const next = source[index + 1];

    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (char === "\\") {
        escaped = true;
        continue;
      }
      if (char === quote) quote = null;
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index++;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index++;
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") depth++;
    if (char === "}") {
      depth--;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function injectBeforeSuperOnCreate(source, language) {
  const isJava = language === "java";
  const methodPattern = isJava
    ? /(?:public|protected)\s+void\s+onCreate\s*\([^)]*Bundle[^)]*\)\s*\{/m
    : /override\s+fun\s+onCreate\s*\([^)]*Bundle[^)]*\)\s*\{/m;
  const methodMatch = source.match(methodPattern);

  if (!methodMatch || methodMatch.index == null) {
    const classPattern = isJava
      ? /(public\s+class\s+MainActivity\s+extends\s+BridgeActivity\s*\{)/m
      : /(class\s+MainActivity\s*:\s*BridgeActivity\(\)\s*\{)/m;
    if (!classPattern.test(source)) {
      throw new Error("Could not locate MainActivity class declaration.");
    }
    const method = isJava
      ? `\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n        registerPlugin(PocketTtsPlugin.class);\n        registerPlugin(FlashcardWidgetPlugin.class);\n        super.onCreate(savedInstanceState);\n        if (getBridge() != null && getBridge().getWebView() != null) {\n            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(getBridge().getWebView(), true);\n        }\n    }\n`
      : `\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n        registerPlugin(PocketTtsPlugin::class.java)\n        registerPlugin(FlashcardWidgetPlugin::class.java)\n        super.onCreate(savedInstanceState)\n        getBridge()?.webView?.let { android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(it, true) }\n    }\n`;
    source = source.replace(classPattern, `$1${method}`);
    return source;
  }

  const methodStart = methodMatch.index;
  const methodOpen = methodStart + methodMatch[0].length;
  const methodEnd = findMatchingBrace(source, methodOpen - 1);
  if (methodEnd < 0) throw new Error("Could not find the end of MainActivity.onCreate.");

  const methodBody = source.slice(methodOpen, methodEnd);
  const registrations = isJava
    ? [
        "        registerPlugin(PocketTtsPlugin.class);",
        "        registerPlugin(FlashcardWidgetPlugin.class);",
      ]
    : [
        "        registerPlugin(PocketTtsPlugin::class.java)",
        "        registerPlugin(FlashcardWidgetPlugin::class.java)",
      ];
  let updatedBody = methodBody;
  const superPattern = isJava
    ? /super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;/
    : /super\.onCreate\s*\(\s*savedInstanceState\s*\)/;
  const superMatch = updatedBody.match(superPattern);
  const missingRegistrations = registrations.filter((line) => !updatedBody.includes(line.trim()));
  if (missingRegistrations.length > 0) {
    const insertion = `\n${missingRegistrations.join("\n")}\n`;
    if (superMatch && superMatch.index != null) {
      updatedBody =
        updatedBody.slice(0, superMatch.index) +
        insertion +
        updatedBody.slice(superMatch.index);
    } else {
      updatedBody = insertion + updatedBody;
    }
  }

  const cookieCode = isJava
    ? `\n        if (getBridge() != null && getBridge().getWebView() != null) {\n            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(getBridge().getWebView(), true);\n        }\n`
    : `\n        getBridge()?.webView?.let { android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(it, true) }\n`;
  if (!updatedBody.includes("setAcceptThirdPartyCookies")) {
    const updatedSuperMatch = updatedBody.match(superPattern);
    if (updatedSuperMatch && updatedSuperMatch.index != null) {
      const afterSuper = updatedSuperMatch.index + updatedSuperMatch[0].length;
      updatedBody = updatedBody.slice(0, afterSuper) + cookieCode + updatedBody.slice(afterSuper);
    }
  }

  return source.slice(0, methodOpen) + updatedBody + source.slice(methodEnd);
}

if (fs.existsSync(javaMain)) {
  let main = fs.readFileSync(javaMain, "utf8");
  if (!main.includes("import com.linguaquest.app.plugins.PocketTtsPlugin;")) {
    main = main.replace(
      /import com\.getcapacitor\.BridgeActivity;/,
      "import com.getcapacitor.BridgeActivity;\nimport com.linguaquest.app.plugins.PocketTtsPlugin;"
    );
  }
  if (!main.includes("import com.linguaquest.app.plugins.FlashcardWidgetPlugin;")) {
    main = main.replace(
      /import com\.linguaquest\.app\.plugins\.PocketTtsPlugin;/,
      "import com.linguaquest.app.plugins.PocketTtsPlugin;\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin;"
    );
  }
  main = injectBeforeSuperOnCreate(main, "java");
  const javaOnCreateCount = (main.match(/onCreate\s*\([^)]*Bundle[^)]*\)\s*\{/g) || []).length;
  if (javaOnCreateCount !== 1) {
    throw new Error(`Expected exactly one MainActivity.onCreate method; found ${javaOnCreateCount}.`);
  }
  fs.writeFileSync(javaMain, main);
} else if (fs.existsSync(kotlinMain)) {
  let main = fs.readFileSync(kotlinMain, "utf8");
  if (!main.includes("import com.linguaquest.app.plugins.PocketTtsPlugin")) {
    main = main.replace(
      /import com\.getcapacitor\.BridgeActivity/,
      "import com.getcapacitor.BridgeActivity\nimport com.linguaquest.app.plugins.PocketTtsPlugin"
    );
  }
  if (!main.includes("import com.linguaquest.app.plugins.FlashcardWidgetPlugin")) {
    main = main.replace(
      /import com\.linguaquest\.app\.plugins\.PocketTtsPlugin/,
      "import com.linguaquest.app.plugins.PocketTtsPlugin\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin"
    );
  }
  main = injectBeforeSuperOnCreate(main, "kotlin");
  const kotlinOnCreateCount = (main.match(/onCreate\s*\([^)]*Bundle[^)]*\)\s*\{/g) || []).length;
  if (kotlinOnCreateCount !== 1) {
    throw new Error(`Expected exactly one MainActivity.onCreate method; found ${kotlinOnCreateCount}.`);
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
