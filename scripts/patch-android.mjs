import fs from "node:fs";
import path from "node:path";

const root = path.resolve("android");
const nativeDir = path.resolve("android-native");
const requiredNativeFiles = [
  "PocketTtsPlugin.java",
  "FlashcardWidgetProvider.java",
  "FlashcardWidgetPlugin.java",
  "WidgetSpeakService.java",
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

// Install the Lingua Quest app logo as Android launcher mipmaps & adaptive icon.
const resDirRoot = path.join(root, "app/src/main/res");
const iconDrawableDir = path.join(resDirRoot, "drawable");
const iconDrawableNodpiDir = path.join(resDirRoot, "drawable-nodpi");
const iconAdaptiveDir = path.join(resDirRoot, "mipmap-anydpi-v26");
fs.mkdirSync(iconDrawableDir, { recursive: true });
fs.mkdirSync(iconDrawableNodpiDir, { recursive: true });
fs.mkdirSync(iconAdaptiveDir, { recursive: true });

// Remove any legacy vector foreground XML so Android resource merger uses the PNG foreground cleanly.
const legacyVectorIcon = path.join(iconDrawableDir, "lingua_launcher_foreground.xml");
if (fs.existsSync(legacyVectorIcon)) {
  fs.rmSync(legacyVectorIcon, { force: true });
}

const nativeResDir = path.join(nativeDir, "res");
const foregroundSrc = path.join(nativeResDir, "drawable-nodpi/lingua_launcher_foreground.png");
if (!fs.existsSync(foregroundSrc)) {
  throw new Error("Missing android-native/res/drawable-nodpi/lingua_launcher_foreground.png");
}
fs.copyFileSync(foregroundSrc, path.join(iconDrawableNodpiDir, "lingua_launcher_foreground.png"));

for (const dpi of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
  const srcMipmapDir = path.join(nativeResDir, `mipmap-${dpi}`);
  const dstMipmapDir = path.join(resDirRoot, `mipmap-${dpi}`);
  fs.mkdirSync(dstMipmapDir, { recursive: true });
  for (const iconFile of ["ic_launcher.png", "ic_launcher_round.png"]) {
    const srcIcon = path.join(srcMipmapDir, iconFile);
    if (!fs.existsSync(srcIcon)) {
      throw new Error(`Missing android-native/res/mipmap-${dpi}/${iconFile}`);
    }
    fs.copyFileSync(srcIcon, path.join(dstMipmapDir, iconFile));
  }
  const webpFiles = ["ic_launcher.webp", "ic_launcher_round.webp"];
  for (const webpFile of webpFiles) {
    const staleWebp = path.join(dstMipmapDir, webpFile);
    if (fs.existsSync(staleWebp)) {
      fs.rmSync(staleWebp, { force: true });
    }
  }
}

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/lingua_icon_background" />
    <foreground android:drawable="@drawable/lingua_launcher_foreground" />
</adaptive-icon>`;
const iconColors = `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="lingua_icon_background">#E6F7FE</color></resources>`;
fs.writeFileSync(path.join(iconAdaptiveDir, "ic_launcher.xml"), adaptiveIcon);
fs.writeFileSync(path.join(iconAdaptiveDir, "ic_launcher_round.xml"), adaptiveIcon);
const valuesDir = path.join(resDirRoot, "values");
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(path.join(valuesDir, "lingua_icon_colors.xml"), iconColors);

// Install widget XML resources (background drawables, layout, and AppWidgetProviderInfo metadata)
const resDir = path.join(root, "app/src/main/res");
fs.mkdirSync(path.join(resDir, "drawable"), { recursive: true });
fs.mkdirSync(path.join(resDir, "layout"), { recursive: true });
fs.mkdirSync(path.join(resDir, "xml"), { recursive: true });

const widgetThemeDefs = [
  { id: "royal", start: "#F5F2FF", end: "#DFD1FA", lip: "#DDD6FE", stroke: "#7C3AED" },
  { id: "emerald", start: "#F0FDF9", end: "#CCFBF1", lip: "#A7F3D0", stroke: "#10B981" },
  { id: "crimson", start: "#FFF1F4", end: "#FFE4EC", lip: "#FECDD3", stroke: "#E11D48" },
  { id: "sapphire", start: "#F0F9FF", end: "#E0F2FE", lip: "#BAE6FD", stroke: "#0284C7" },
  { id: "amber", start: "#FFFBEB", end: "#FEF3C7", lip: "#FDE68A", stroke: "#D97706" },
  { id: "orchid", start: "#FDF4FF", end: "#F5D0FE", lip: "#F0ABFC", stroke: "#C026D3" },
  { id: "aurora", start: "#F0FDFA", end: "#CCFBF1", lip: "#99F6E4", stroke: "#0D9488" },
];

const buildWidgetBgXml = (start, end, lip, stroke) => `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="135" android:startColor="${start}" android:centerColor="#FFFFFF" android:endColor="${end}" android:type="linear" />
    <corners android:radius="26dp" />
    <stroke android:width="1.5dp" android:color="${stroke}" />
</shape>
`;

const widgetBtnBgXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#FFFFFF" />
    <corners android:radius="12dp" />
    <stroke android:width="1.2dp" android:color="#DDD6FE" />
</shape>
`;

const widgetBtnAccentXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="0" android:startColor="#7C3AED" android:endColor="#3B1A7A" android:type="linear" />
    <corners android:radius="12dp" />
</shape>
`;

const widgetMagicEmblemXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="44dp"
    android:height="44dp"
    android:viewportWidth="44"
    android:viewportHeight="44">
    <path android:fillColor="#7C3AED" android:pathData="M12,0 L32,0 A12,12 0 0,1 44,12 L44,32 A12,12 0 0,1 32,44 L12,44 A12,12 0 0,1 0,32 L0,12 A12,12 0 0,1 12,0 Z" />
    <path android:fillColor="#FFFFFF" android:pathData="M22,10 L25,19 L34,22 L25,25 L22,34 L19,25 L10,22 L19,19 Z" />
</vector>`;

const widgetIcSpeakerXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="22dp"
    android:height="22dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#7C3AED"
        android:pathData="M3,9v6h4l5,5V4L7,9H3zM16.5,12c0,-1.77 -1.02,-3.29 -2.5,-4.03v8.05c1.48,-0.73 2.5,-2.25 2.5,-4.02zM14,3.23v2.06c2.89,0.86 5,3.54 5,6.71s-2.11,5.85 -5,6.71v2.06c4.01,-0.91 7,-4.49 7,-8.77s-2.99,-7.86 -7,-8.77z" />
</vector>`;

const widgetCardGlassXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#F8FFFFFF" />
    <corners android:radius="18dp" />
    <stroke android:width="1.2dp" android:color="#DDD6FE" />
</shape>
`;

const widgetLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:layoutDirection="rtl"
    android:background="@android:color/transparent">

    <ImageView
        android:id="@+id/widget_bg_img"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:contentDescription="@null"
        android:scaleType="fitXY"
        android:src="@drawable/widget_flashcard_bg" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:orientation="vertical"
        android:padding="14dp">

        <!-- Modern Header -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <ImageView
                android:id="@+id/widget_magic_emblem"
                android:layout_width="38dp"
                android:layout_height="38dp"
                android:layout_marginEnd="10dp"
                android:contentDescription="@null"
                android:scaleType="fitCenter"
                android:src="@drawable/widget_magic_emblem" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/widget_tag"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:ellipsize="end"
                    android:maxLines="1"
                    android:textDirection="rtl"
                    android:text="کلمه روز تو"
                    android:textColor="#7C3AED"
                    android:textSize="12sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/widget_brand"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:ellipsize="end"
                    android:maxLines="1"
                    android:textDirection="rtl"
                    android:text="هر روز یک واژه جدید، یک قدم نزدیک‌تر!"
                    android:textColor="#475569"
                    android:textSize="10sp" />
            </LinearLayout>

            <TextView
                android:id="@+id/widget_counter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="6dp"
                android:textDirection="ltr"
                android:text="1 / 4"
                android:textColor="#7C3AED"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

        <!-- Minimal Progress Track -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="9dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <ImageView
                android:id="@+id/widget_progress_img"
                android:layout_width="0dp"
                android:layout_height="5dp"
                android:layout_weight="1"
                android:contentDescription="@null"
                android:scaleType="fitXY" />

            <TextView
                android:id="@+id/widget_theme_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:maxLines="1"
                android:text="بنفش سلطنتی"
                android:textColor="#64748B"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <!-- Crisp White Elevated Flashcard -->
        <FrameLayout
            android:id="@+id/widget_card_wrap"
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_marginTop="10dp"
            android:layout_marginBottom="10dp"
            android:layout_weight="1">

            <ImageView
                android:id="@+id/widget_card_bg_img"
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                android:contentDescription="@null"
                android:scaleType="fitXY"
                android:src="@drawable/widget_card_glass" />

            <LinearLayout
                android:id="@+id/widget_card_area"
                android:layout_width="match_parent"
                android:layout_height="match_parent"
                android:gravity="center"
                android:orientation="vertical"
                android:paddingStart="14dp"
                android:paddingTop="10dp"
                android:paddingEnd="14dp"
                android:paddingBottom="10dp">

                <TextView
                    android:id="@+id/widget_es"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:ellipsize="end"
                    android:gravity="center"
                    android:maxLines="2"
                    android:textDirection="ltr"
                    android:text="¿Qué tal?"
                    android:textColor="#0F172A"
                    android:textSize="22sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/widget_pron"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="2dp"
                    android:ellipsize="end"
                    android:gravity="center"
                    android:maxLines="1"
                    android:text=""
                    android:textColor="#64748B"
                    android:textSize="11sp"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/widget_flip_hint"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="6dp"
                    android:gravity="center"
                    android:maxLines="1"
                    android:text="لمس کنید تا معنی نمایش داده شود"
                    android:textColor="#94A3B8"
                    android:textSize="10sp" />

                <TextView
                    android:id="@+id/widget_fa"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:ellipsize="end"
                    android:gravity="center"
                    android:maxLines="2"
                    android:textDirection="rtl"
                    android:text="چطوری؟"
                    android:textColor="#0F172A"
                    android:textSize="15sp"
                    android:textStyle="bold"
                    android:visibility="gone" />

                <TextView
                    android:id="@+id/widget_ex"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="4dp"
                    android:ellipsize="end"
                    android:gravity="center"
                    android:maxLines="3"
                    android:text=""
                    android:textColor="#475569"
                    android:textSize="11sp"
                    android:visibility="gone" />
            </LinearLayout>
        </FrameLayout>

        <!-- Clean Modern Bottom Controls -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="38dp"
            android:gravity="center"
            android:orientation="horizontal">

            <FrameLayout
                android:id="@+id/widget_btn_prev_wrap"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_marginEnd="5dp"
                android:layout_weight="1">

                <ImageView
                    android:id="@+id/widget_btn_prev_bg"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:contentDescription="@null"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_btn_bg" />

                <TextView
                    android:id="@+id/widget_btn_prev"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:text="قبلی"
                    android:textColor="#7C3AED"
                    android:textSize="12sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <FrameLayout
                android:id="@+id/widget_btn_flip_wrap"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_marginEnd="5dp"
                android:layout_weight="1.45">

                <ImageView
                    android:id="@+id/widget_btn_flip_bg"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:contentDescription="@null"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_btn_accent" />

                <TextView
                    android:id="@+id/widget_btn_flip"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:maxLines="1"
                    android:text="مشاهده معنی"
                    android:textColor="#FFFFFF"
                    android:textSize="11.5sp"
                    android:textStyle="bold" />
            </FrameLayout>

            <FrameLayout
                android:id="@+id/widget_btn_speak_wrap"
                android:layout_width="40dp"
                android:layout_height="match_parent"
                android:layout_marginEnd="5dp"
                android:contentDescription="شنیدن تلفظ">

                <ImageView
                    android:id="@+id/widget_btn_speak_bg"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:contentDescription="@null"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_btn_bg" />

                <ImageView
                    android:id="@+id/widget_btn_speak_icon"
                    android:layout_width="20dp"
                    android:layout_height="20dp"
                    android:layout_gravity="center"
                    android:contentDescription="شنیدن تلفظ"
                    android:scaleType="fitCenter"
                    android:src="@drawable/widget_ic_speaker" />
            </FrameLayout>

            <FrameLayout
                android:id="@+id/widget_btn_next_wrap"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1">

                <ImageView
                    android:id="@+id/widget_btn_next_bg"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:contentDescription="@null"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_btn_bg" />

                <TextView
                    android:id="@+id/widget_btn_next"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:gravity="center"
                    android:text="بعدی"
                    android:textColor="#7C3AED"
                    android:textSize="12sp"
                    android:textStyle="bold" />
            </FrameLayout>
        </LinearLayout>
    </LinearLayout>
</FrameLayout>
`;

const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/app_name"
    android:initialLayout="@layout/widget_flashcard"
    android:minWidth="250dp"
    android:minHeight="155dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="3"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
`;

// Copy the real owl mascot avatar so the Android home-screen widget matches the in-app preview.
const widgetOwlSrc = path.resolve("src/assets/images/character_celestial_owl_1797662853277.jpg");
if (fs.existsSync(widgetOwlSrc)) {
  fs.copyFileSync(widgetOwlSrc, path.join(iconDrawableNodpiDir, "widget_owl_avatar.jpg"));
}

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
fs.writeFileSync(path.join(resDir, "drawable/widget_ic_speaker.xml"), widgetIcSpeakerXml);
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
      "super.onCreate(savedInstanceState);\n        try {\n            if (getBridge() != null && getBridge().getWebView() != null) {\n                android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(getBridge().getWebView(), true);\n                android.webkit.WebSettings ws = getBridge().getWebView().getSettings();\n                ws.setTextZoom(100);\n                ws.setSupportZoom(false);\n                ws.setBuiltInZoomControls(false);\n            }\n        } catch (Throwable ignored) {\n            // Keep launch resilient if WebView cookies/settings throw on specific OEM builds\n        }"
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
      "super.onCreate(savedInstanceState)\n        try {\n            getBridge()?.webView?.let { wv ->\n                android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(wv, true)\n                wv.settings.textZoom = 100\n                wv.settings.setSupportZoom(false)\n                wv.settings.builtInZoomControls = false\n            }\n        } catch (_: Throwable) {\n            // Keep launch resilient if WebView cookies/settings throw on specific OEM builds\n        }"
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
  "android.permission.FOREGROUND_SERVICE",
  "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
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

const speakServiceClassName = "com.linguaquest.app.plugins.WidgetSpeakService";
if (!xml.includes(speakServiceClassName)) {
  const closeAppIdx = xml.lastIndexOf("</application>");
  if (closeAppIdx < 0) throw new Error("Could not locate </application> in AndroidManifest.xml.");
  const serviceBlock = `        <service
            android:name="${speakServiceClassName}"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />\n`;
  xml = xml.slice(0, closeAppIdx) + serviceBlock + xml.slice(closeAppIdx);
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
if (!manifestText.includes(speakServiceClassName)) {
  throw new Error("WidgetSpeakService was not registered in AndroidManifest.xml.");
}
console.log("Patched Android project with PocketTTS & FlashcardWidget native plugins and verified registration.");
