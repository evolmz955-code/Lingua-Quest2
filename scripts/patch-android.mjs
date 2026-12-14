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

// Capacitor's Android module has its own buildscript repositories under node_modules.
 // Patch those too: the Android Gradle Plugin resolves its classpath before project-level
 // dependency repositories are considered, so patching only android/*.gradle is insufficient.
const capacitorGradleRoots = [
  path.resolve("node_modules/@capacitor"),
  path.resolve("node_modules/@capacitor-community"),
  path.resolve("node_modules/@capawesome"),
];
function collectGradleFiles(directory, found = []) {
  if (!fs.existsSync(directory)) return found;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectGradleFiles(fullPath, found);
    } else if (entry.isFile() && /\.gradle$/.test(entry.name)) {
      found.push(fullPath);
    }
  }
  return found;
}
const dependencyGradleFiles = capacitorGradleRoots.flatMap((directory) => collectGradleFiles(directory));
for (const gradlePath of dependencyGradleFiles) {
  let gradleText = fs.readFileSync(gradlePath, "utf8");
  if (gradleText.includes("maven-central.storage-download.googleapis.com")) continue;
  const before = gradleText;
  gradleText = gradleText.replace(
    /repositories\s*\{/g,
    (match) => `${match}\n        ${mavenCentralMirror}`
  );
  if (gradleText !== before) {
    fs.writeFileSync(gradlePath, gradleText);
    console.log(`Added Maven Central mirror to dependency build file: ${path.relative(process.cwd(), gradlePath)}`);
  }
}

// Capacitor's Android module resolves some buildscript dependencies from its own
// repositories block. Patch that module too; patching only the app/settings repositories
// does not affect plugin buildscript resolution.
const mavenFallbacks = `
        maven { url "https://maven.aliyun.com/repository/central" }
        maven { url "https://repo.huaweicloud.com/repository/maven" }
        maven { url "https://maven-central.storage-download.googleapis.com/maven2/" }
`;
const capacitorModuleGradle = path.resolve("node_modules/@capacitor/android/capacitor/build.gradle");
if (fs.existsSync(capacitorModuleGradle)) {
  let moduleGradle = fs.readFileSync(capacitorModuleGradle, "utf8");
  if (!moduleGradle.includes("maven.aliyun.com")) {
    if (!/repositories\s*\{/.test(moduleGradle)) {
      throw new Error("Could not locate repositories block in Capacitor Android build.gradle.");
    }
    moduleGradle = moduleGradle.replace(/repositories\s*\{/, match => match + "\n" + mavenFallbacks);
    fs.writeFileSync(capacitorModuleGradle, moduleGradle);
  }
} else {
  throw new Error("Could not locate node_modules/@capacitor/android/capacitor/build.gradle for Maven mirror patching.");
}

const pluginsDir = path.join(root, "app/src/main/java/com/linguaquest/app/plugins");
fs.mkdirSync(pluginsDir, { recursive: true });

for (const fileName of requiredNativeFiles) {
  const source = path.join(nativeDir, fileName);
  if (!fs.existsSync(source)) throw new Error(`Missing android-native/${fileName}`);
  fs.copyFileSync(source, path.join(pluginsDir, fileName));
}

// Install the Lingua Quest fantasy launcher icon as an Android adaptive icon.
const iconDrawableDir = path.join(root, "app/src/main/res/drawable");
const iconAdaptiveDir = path.join(root, "app/src/main/res/mipmap-anydpi-v26");
fs.mkdirSync(iconDrawableDir, { recursive: true });
fs.mkdirSync(iconAdaptiveDir, { recursive: true });
const launcherForeground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#70152F" android:pathData="M12,53 Q32,32 54,51 Q76,32 96,53 L96,88 Q75,76 54,96 Q33,76 12,88 Z" />
    <path android:fillColor="#FFF3AD" android:pathData="M54,9 L59,23 L74,28 L59,33 L54,48 L49,33 L34,28 L49,23 Z" />
    <path android:fillColor="#FDE68A" android:pathData="M20,23 L22,29 L29,31 L22,33 L20,40 L18,33 L11,31 L18,29 Z" />
    <path android:fillColor="#FDE68A" android:pathData="M88,36 L90,42 L97,44 L90,46 L88,53 L86,46 L79,44 L86,42 Z" />
    <path android:fillColor="#FBBF24" android:pathData="M22,51 Q39,41 54,58 Q69,41 86,51 L86,79 Q69,69 54,88 Q39,69 22,79 Z" />
    <path android:fillColor="#FFF8E7" android:pathData="M25,54 Q40,47 52,61 L52,82 Q39,68 25,75 Z" />
    <path android:fillColor="#F4DCA3" android:pathData="M56,61 Q68,47 83,54 L83,75 Q69,68 56,82 Z" />
    <path android:fillColor="#B45309" android:pathData="M52,59 L56,59 L56,87 L54,91 L52,87 Z" />
    <path android:fillColor="#7C2D12" android:pathData="M67,44 L74,47 L52,76 L47,79 L49,72 Z" />
    <path android:fillColor="#FDE68A" android:pathData="M71,42 L79,46 L74,51 L67,47 Z" />
    <path android:fillColor="#C084FC" android:pathData="M38,61 L43,63 L46,69 L40,67 Z" />
    <path android:fillColor="#C084FC" android:pathData="M68,61 L73,63 L76,69 L70,67 Z" />
    <path android:fillColor="#FBBF24" android:pathData="M54,82 L61,89 L54,105 L47,89 Z" />
</vector>`;
const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/lingua_icon_background" />
    <foreground android:drawable="@drawable/lingua_launcher_foreground" />
</adaptive-icon>`;
const iconColors = `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="lingua_icon_background">#24104B</color></resources>`;
fs.writeFileSync(path.join(iconDrawableDir, "lingua_launcher_foreground.xml"), launcherForeground);
fs.writeFileSync(path.join(iconAdaptiveDir, "ic_launcher.xml"), adaptiveIcon);
fs.writeFileSync(path.join(iconAdaptiveDir, "ic_launcher_round.xml"), adaptiveIcon);
const valuesDir = path.join(root, "app/src/main/res/values");
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(path.join(valuesDir, "lingua_icon_colors.xml"), iconColors);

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
    <solid android:color="#33FFFFFF" />
    <corners android:radius="11dp" />
    <stroke android:width="1dp" android:color="#33FDE68A" />
</shape>
`;

const widgetBtnAccentXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="0" android:startColor="#D97706" android:endColor="#9333EA" android:type="linear" />
    <corners android:radius="11dp" />
    <stroke android:width="0.8dp" android:color="#66FDE68A" />
</shape>
`;

const widgetMagicEmblemXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="48"
    android:viewportHeight="48">
    <path
        android:fillColor="#FDE68A"
        android:pathData="M24,1 L27.2,8.2 L35,11.3 L27.2,14.4 L24,22 L20.8,14.4 L13,11.3 L20.8,8.2 Z" />
    <path
        android:fillColor="#C4B5FD"
        android:pathData="M24,13 L37,23 L32,38 L24,45 L16,38 L11,23 Z" />
    <path
        android:fillColor="#8B5CF6"
        android:pathData="M24,13 L24,45 L16,38 L11,23 Z" />
    <path
        android:fillColor="#E9D5FF"
        android:pathData="M24,17 L31,23 L27.5,35 L24,39 Z" />
    <path
        android:fillColor="#FDE68A"
        android:pathData="M40,20 L41.5,23.5 L45,25 L41.5,26.5 L40,30 L38.5,26.5 L35,25 L38.5,23.5 Z" />
    <path
        android:fillColor="#FDE68A"
        android:pathData="M8,29 L9.3,32 L12,33.2 L9.3,34.4 L8,37 L6.7,34.4 L4,33.2 L6.7,32 Z" />
</vector>`;
 
const widgetLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_flashcard_bg"
    android:orientation="vertical"
    android:padding="15dp">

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
            android:text="✧ LINGUA QUEST · واژهٔ جادویی امروز ✧"
            android:textColor="#FDE68A"
            android:textSize="11sp"
            android:textStyle="bold" />

        <ImageView
            android:id="@+id/widget_magic_emblem"
            android:layout_width="34dp"
            android:layout_height="34dp"
            android:layout_marginStart="6dp"
            android:layout_marginEnd="6dp"
            android:contentDescription="@null"
            android:padding="1dp"
            android:src="@drawable/widget_magic_emblem" />

        <TextView
            android:id="@+id/widget_counter"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="1 / 4"
            android:textColor="#E2E8F0"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_tag"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:maxLines="1"
        android:text="کلمه امروز"
        android:textColor="#E9D5FF"
        android:textSize="10sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_ornament"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:letterSpacing="0.16"
        android:text="✦   ✧   ✦   ✧   ✦"
        android:textColor="#FDE68A"
        android:textSize="11sp" />

    <LinearLayout
        android:id="@+id/widget_card_area"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:background="@drawable/widget_card_glass"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="10dp">

        <TextView
            android:id="@+id/widget_es"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:maxLines="2"
            android:text="¿Qué tal?"
            android:textColor="#FFFFFF"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_pron"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:gravity="center"
            android:maxLines="1"
            android:text=""
            android:textColor="#E2E8F0"
            android:textSize="12sp"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_flip_hint"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center"
            android:maxLines="1"
            android:text="✦ برای دیدن ترجمه لمس کنید ✦"
            android:textColor="#CBD5E1"
            android:textSize="10sp" />

        <TextView
            android:id="@+id/widget_fa"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="5dp"
            android:gravity="center"
            android:maxLines="2"
            android:text="چطوری؟"
            android:textColor="#FDE68A"
            android:textSize="14sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_ex"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center"
            android:maxLines="3"
            android:text=""
            android:textColor="#F1F5F9"
            android:textSize="11sp"
            android:visibility="gone" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:orientation="horizontal">

        <TextView
            android:id="@+id/widget_btn_prev"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="قبلی"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_flip"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1.3"
            android:background="@drawable/widget_btn_accent"
            android:gravity="center"
            android:text="چرخاندن کارت"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_next"
            android:layout_width="0dp"
            android:layout_height="34dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:text="بعدی"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`;

const widgetCardGlassXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#20FFFFFF" />
    <corners android:radius="17dp" />
    <stroke android:width="0.8dp" android:color="#66FFFFFF" />
</shape>
`;

const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/app_name"
    android:initialLayout="@layout/widget_flashcard"
    android:minWidth="250dp"
    android:minHeight="130dp"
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
fs.writeFileSync(path.join(resDir, "drawable/widget_card_glass.xml"), widgetCardGlassXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_magic_emblem.xml"), widgetMagicEmblemXml);
fs.writeFileSync(path.join(resDir, "drawable/widget_btn_bg.xml"), widgetBtnBgXml);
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
  if (!main.includes("import com.linguaquest.app.plugins.PocketTtsPlugin;")) {
    main = main.replace(
      /import com\.getcapacitor\.BridgeActivity;/,
      "import com.getcapacitor.BridgeActivity;\nimport com.linguaquest.app.plugins.PocketTtsPlugin;\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin;"
    );
  } else if (!main.includes("import com.linguaquest.app.plugins.FlashcardWidgetPlugin;")) {
    main = main.replace(
      /import com\.linguaquest\.app\.plugins\.PocketTtsPlugin;/,
      "import com.linguaquest.app.plugins.PocketTtsPlugin;\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin;"
    );
  }

  if (!main.includes("registerPlugin(PocketTtsPlugin.class);")) {
    const onCreate = /(public|protected)\s+void\s+onCreate\s*\([^)]*\)\s*\{/;
    if (onCreate.test(main)) {
      main = main.replace(onCreate, match => match + "\n        registerPlugin(PocketTtsPlugin.class);\n        registerPlugin(FlashcardWidgetPlugin.class);");
    } else {
      main = main.replace(
        /public class MainActivity extends BridgeActivity\s*\{/,
        "public class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n        registerPlugin(PocketTtsPlugin.class);\n        registerPlugin(FlashcardWidgetPlugin.class);\n        super.onCreate(savedInstanceState);\n    }"
      );
    }
  } else if (!main.includes("registerPlugin(FlashcardWidgetPlugin.class);")) {
    main = main.replace(
      /registerPlugin\(PocketTtsPlugin\.class\);/,
      "registerPlugin(PocketTtsPlugin.class);\n        registerPlugin(FlashcardWidgetPlugin.class);"
    );
  }

  if (!main.includes("setAcceptThirdPartyCookies")) {
    main = main.replace(
      /super\.onCreate\(savedInstanceState\);/,
      "super.onCreate(savedInstanceState);\n        if (getBridge() != null && getBridge().getWebView() != null) {\n            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(getBridge().getWebView(), true);\n        }"
    );
  }
  fs.writeFileSync(javaMain, main);
} else if (fs.existsSync(kotlinMain)) {
  let main = fs.readFileSync(kotlinMain, "utf8");
  if (!main.includes("import com.linguaquest.app.plugins.PocketTtsPlugin")) {
    main = main.replace(
      /import com\.getcapacitor\.BridgeActivity/,
      "import com.getcapacitor.BridgeActivity\nimport com.linguaquest.app.plugins.PocketTtsPlugin\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin"
    );
  } else if (!main.includes("import com.linguaquest.app.plugins.FlashcardWidgetPlugin")) {
    main = main.replace(
      /import com\.linguaquest\.app\.plugins\.PocketTtsPlugin/,
      "import com.linguaquest.app.plugins.PocketTtsPlugin\nimport com.linguaquest.app.plugins.FlashcardWidgetPlugin"
    );
  }

  if (!main.includes("registerPlugin(PocketTtsPlugin::class.java)")) {
    const onCreate = /override\s+fun\s+onCreate\s*\([^)]*\)\s*\{/;
    if (onCreate.test(main)) {
      main = main.replace(onCreate, match => match + "\n        registerPlugin(PocketTtsPlugin::class.java)\n        registerPlugin(FlashcardWidgetPlugin::class.java)");
    } else {
      main = main.replace(
        /class MainActivity\s*:\s*BridgeActivity\(\)\s*\{/,
        "class MainActivity : BridgeActivity() {\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n        registerPlugin(PocketTtsPlugin::class.java)\n        registerPlugin(FlashcardWidgetPlugin::class.java)\n        super.onCreate(savedInstanceState)\n    }"
      );
    }
  } else if (!main.includes("registerPlugin(FlashcardWidgetPlugin::class.java)")) {
    main = main.replace(
      /registerPlugin\(PocketTtsPlugin::class\.java\)/,
      "registerPlugin(PocketTtsPlugin::class.java)\n        registerPlugin(FlashcardWidgetPlugin::class.java)"
    );
  }

  if (!main.includes("setAcceptThirdPartyCookies")) {
    main = main.replace(
      /super\.onCreate\(savedInstanceState\)/,
      "super.onCreate(savedInstanceState)\n        getBridge()?.webView?.let { android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(it, true) }"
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
xml = xml.replace(
  /<application\\b([^>]*)>/,
  (match, attributes) => {
    let next = attributes;
    if (!/android:icon=/.test(next)) next += ' android:icon="@mipmap/ic_launcher"';
    if (!/android:roundIcon=/.test(next)) next += ' android:roundIcon="@mipmap/ic_launcher_round"';
    if (!/android:label=/.test(next)) next += ' android:label="Lingua Quest"';
    return `<application${next}>`;
  }
);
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
