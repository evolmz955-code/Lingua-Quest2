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
  { id: "royal", start: "#2A145E", end: "#4C249E", lip: "#190938", stroke: "#FBBF24" },
  { id: "emerald", start: "#073A2F", end: "#0F6E58", lip: "#04221C", stroke: "#6EE7B7" },
  { id: "crimson", start: "#420C27", end: "#7E1B4B", lip: "#270617", stroke: "#FDA4AF" },
  { id: "sapphire", start: "#0D2B5C", end: "#1953A8", lip: "#061736", stroke: "#7DD3FC" },
  { id: "amber", start: "#422006", end: "#78390E", lip: "#291203", stroke: "#FDE68A" },
];

const buildWidgetBgXml = (start, end, lip, stroke) => `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="${lip}" />
            <corners android:radius="28dp" />
        </shape>
    </item>
    <item android:bottom="4dp">
        <shape android:shape="rectangle">
            <gradient android:angle="135" android:startColor="${start}" android:endColor="${end}" android:type="linear" />
            <corners android:radius="28dp" />
            <stroke android:width="2.5dp" android:color="${stroke}" />
        </shape>
    </item>
    <item android:left="6dp" android:top="6dp" android:right="6dp" android:bottom="10dp">
        <shape android:shape="rectangle">
            <solid android:color="#00000000" />
            <corners android:radius="22dp" />
            <stroke android:width="1dp" android:color="#55FDE68A" />
        </shape>
    </item>
</layer-list>
`;

const widgetBtnBgXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:top="2dp">
        <shape android:shape="rectangle">
            <solid android:color="#1E0B40" />
            <corners android:radius="14dp" />
        </shape>
    </item>
    <item android:bottom="3dp">
        <shape android:shape="rectangle">
            <solid android:color="#432382" />
            <corners android:radius="14dp" />
            <stroke android:width="1.5dp" android:color="#C4B5FD" />
        </shape>
    </item>
</layer-list>
`;

const widgetBtnAccentXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:top="2dp">
        <shape android:shape="rectangle">
            <solid android:color="#92400E" />
            <corners android:radius="14dp" />
        </shape>
    </item>
    <item android:bottom="3dp">
        <shape android:shape="rectangle">
            <gradient android:angle="270" android:startColor="#FDE047" android:endColor="#F59E0B" android:type="linear" />
            <corners android:radius="14dp" />
            <stroke android:width="1.5dp" android:color="#78350F" />
        </shape>
    </item>
</layer-list>
`;

const widgetMagicEmblemXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="48"
    android:viewportHeight="48">
    <!-- Medallion glow ring -->
    <path android:fillColor="#FBBF24" android:pathData="M24,4 A20,20 0 1,0 24,44 A20,20 0 1,0 24,4 Z" />
    <path android:fillColor="#311469" android:pathData="M24,6.5 A17.5,17.5 0 1,0 24,41.5 A17.5,17.5 0 1,0 24,6.5 Z" />
    <!-- Cartoon owl body -->
    <path android:fillColor="#9A6B4C" android:pathData="M14,25 C14,17 34,17 34,25 L35,34 C35,38 30,40 24,40 C18,40 13,38 13,34 Z" />
    <path android:fillColor="#FDE68A" android:pathData="M18,28 C18,24 30,24 30,28 C30,35 28,38 24,38 C20,38 18,35 18,28 Z" />
    <!-- Wizard scarf -->
    <path android:fillColor="#A855F7" android:pathData="M15,27 Q24,31 33,27 L32,30.5 Q24,34 16,30.5 Z" />
    <!-- Big cartoon eyes -->
    <path android:fillColor="#FFFFFF" android:pathData="M19.5,19 A3.6,3.6 0 1,0 19.5,26.2 A3.6,3.6 0 1,0 19.5,19 Z" />
    <path android:fillColor="#FFFFFF" android:pathData="M28.5,19 A3.6,3.6 0 1,0 28.5,26.2 A3.6,3.6 0 1,0 28.5,19 Z" />
    <path android:fillColor="#1E1B4B" android:pathData="M19.8,20.8 A2,2 0 1,0 19.8,24.8 A2,2 0 1,0 19.8,20.8 Z" />
    <path android:fillColor="#1E1B4B" android:pathData="M28.2,20.8 A2,2 0 1,0 28.2,24.8 A2,2 0 1,0 28.2,20.8 Z" />
    <path android:fillColor="#FFFFFF" android:pathData="M20.6,21.3 A0.7,0.7 0 1,0 20.6,22.7 A0.7,0.7 0 1,0 20.6,21.3 Z" />
    <path android:fillColor="#FFFFFF" android:pathData="M29,21.3 A0.7,0.7 0 1,0 29,22.7 A0.7,0.7 0 1,0 29,21.3 Z" />
    <!-- Cute beak -->
    <path android:fillColor="#F59E0B" android:pathData="M22.2,24 L25.8,24 L24,27 Z" />
    <!-- Pointy cartoon wizard hat -->
    <path android:fillColor="#7C3AED" android:pathData="M13,18 L24,5 L33,17 Z" />
    <path android:fillColor="#FBBF24" android:pathData="M11,17 Q24,20 37,17 L36,19.2 Q24,22 12,19.2 Z" />
    <!-- Sparkle stars -->
    <path android:fillColor="#FDE047" android:pathData="M39,9 L40,12 L43,13 L40,14 L39,17 L38,14 L35,13 L38,12 Z" />
    <path android:fillColor="#FDE047" android:pathData="M9,11 L9.8,13 L12,13.8 L9.8,14.6 L9,16.5 L8.2,14.6 L6,13.8 L8.2,13 Z" />
</vector>`;

const widgetCardGlassXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:top="3dp">
        <shape android:shape="rectangle">
            <solid android:color="#401A0938" />
            <corners android:radius="20dp" />
        </shape>
    </item>
    <item android:bottom="3dp">
        <shape android:shape="rectangle">
            <gradient android:angle="315" android:startColor="#FFFDF7" android:endColor="#FEF3C7" android:type="linear" />
            <corners android:radius="20dp" />
            <stroke android:width="2dp" android:color="#F59E0B" />
        </shape>
    </item>
</layer-list>
`;

const widgetLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_flashcard_bg"
    android:orientation="vertical"
    android:padding="14dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <ImageView
            android:id="@+id/widget_magic_emblem"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:layout_marginEnd="8dp"
            android:contentDescription="@null"
            android:src="@drawable/widget_magic_emblem" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:id="@+id/widget_brand"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:maxLines="1"
                android:text="✦ LINGUA QUEST"
                android:textColor="#FDE68A"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/widget_tag"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:maxLines="1"
                android:text="کارت جادویی امروز"
                android:textColor="#E9D5FF"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:id="@+id/widget_counter"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/widget_btn_bg"
            android:paddingStart="9dp"
            android:paddingTop="4dp"
            android:paddingEnd="9dp"
            android:paddingBottom="6dp"
            android:text="1 / 4"
            android:textColor="#FDE68A"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_card_area"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="8dp"
        android:layout_weight="1"
        android:background="@drawable/widget_card_glass"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="11dp">

        <TextView
            android:id="@+id/widget_es"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:maxLines="2"
            android:text="¿Qué tal?"
            android:textColor="#24104B"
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
            android:textColor="#6B21A8"
            android:textSize="11sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_flip_hint"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center"
            android:maxLines="1"
            android:text="✦ لمس کن تا برگرده ✦"
            android:textColor="#B45309"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_fa"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center"
            android:maxLines="2"
            android:text="چطوری؟"
            android:textColor="#1E1B4B"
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
            android:textColor="#475569"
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
            android:layout_height="38dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:paddingBottom="2dp"
            android:text="قبلی"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_flip"
            android:layout_width="0dp"
            android:layout_height="38dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1.3"
            android:background="@drawable/widget_btn_accent"
            android:gravity="center"
            android:paddingBottom="2dp"
            android:text="ترجمه"
            android:textColor="#3B1704"
            android:textSize="12sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_btn_next"
            android:layout_width="0dp"
            android:layout_height="38dp"
            android:layout_weight="1"
            android:background="@drawable/widget_btn_bg"
            android:gravity="center"
            android:paddingBottom="2dp"
            android:text="بعدی"
            android:textColor="#FFFFFF"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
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
  buildWidgetBgXml(widgetThemeDefs[0].start, widgetThemeDefs[0].end, widgetThemeDefs[0].lip, widgetThemeDefs[0].stroke)
);
for (const th of widgetThemeDefs) {
  fs.writeFileSync(
    path.join(resDir, `drawable/widget_flashcard_bg_${th.id}.xml`),
    buildWidgetBgXml(th.start, th.end, th.lip, th.stroke)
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
      "super.onCreate(savedInstanceState);\n        if (getBridge() != null && getBridge().getWebView() != null) {\n            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(getBridge().getWebView(), true);\n            android.webkit.WebSettings ws = getBridge().getWebView().getSettings();\n            ws.setTextZoom(100);\n            ws.setSupportZoom(false);\n            ws.setBuiltInZoomControls(false);\n        }"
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
      "super.onCreate(savedInstanceState)\n        getBridge()?.webView?.let { wv ->\n            android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(wv, true)\n            wv.settings.textZoom = 100\n            wv.settings.setSupportZoom(false)\n            wv.settings.builtInZoomControls = false\n        }"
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
  /<application\b([^>]*)>/,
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
