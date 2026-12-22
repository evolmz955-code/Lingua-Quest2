package com.linguaquest.app.plugins;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import com.linguaquest.app.MainActivity;
import com.linguaquest.app.R;

import org.json.JSONArray;
import org.json.JSONObject;

public class FlashcardWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "lingua_quest_widget";
    public static final String KEY_CARDS_JSON = "cards_json";
    public static final String KEY_INDEX = "card_index";
    public static final String KEY_FLIPPED = "card_flipped";
    public static final String KEY_THEME = "card_theme";
    public static final String KEY_CUSTOM_COLOR = "card_custom_color";
    public static final String KEY_DAILY_SIGNATURE = "daily_signature";

    public static final String ACTION_NEXT = "com.linguaquest.app.widget.ACTION_NEXT";
    public static final String ACTION_PREV = "com.linguaquest.app.widget.ACTION_PREV";
    public static final String ACTION_FLIP = "com.linguaquest.app.widget.ACTION_FLIP";

    private static final String DEFAULT_CARDS_JSON = "["
        + "{\"es\":\"¿Qué tal?\",\"fa\":\"چطوری؟ / حال و احوال چطوره؟\",\"pron\":\"\",\"exEs\":\"¡Hola! ¿Qué tal estás hoy?\",\"exFa\":\"سلام! امروز چطوری؟\",\"tag\":\"کلمه امروز · A1\"},"
        + "{\"es\":\"Vale\",\"fa\":\"باشه / قبوله (تکیه‌کلام اسپانیا)\",\"pron\":\"\",\"exEs\":\"Vale, nos vemos a las cinco.\",\"exFa\":\"باشه، ساعت پنج می‌بینمت.\",\"tag\":\"کلمه امروز · A1\"},"
        + "{\"es\":\"Tengo ganas de\",\"fa\":\"خیلی دلم می‌خواهد / اشتیاق دارم\",\"pron\":\"\",\"exEs\":\"Tengo ganas de viajar a Madrid.\",\"exFa\":\"خیلی دلم می‌خواهد به مادرید سفر کنم.\",\"tag\":\"گرامر امروز · A2\"},"
        + "{\"es\":\"Por supuesto\",\"fa\":\"البته / حتماً\",\"pron\":\"\",\"exEs\":\"Por supuesto, te ayudo ahora mismo.\",\"exFa\":\"البته، همین الان کمکت می‌کنم.\",\"tag\":\"واژه سطح · A1\"}"
        + "]";

    private static final String[] MOTIVATIONAL_LINES = new String[] {
        "هر روز یک واژه جدید، یک قدم نزدیک‌تر به مکالمه روان!",
        "تمرین کوتاه اما پیوسته، راز تسلط بر اسپانیایی است.",
        "با هر مرور، مسیر یادگیری تو درخشان‌تر می‌شود!",
        "تو می‌تونی! همین امروز با انرژی ادامه بده.",
        "سه دقیقه تمرین امروز؟ فردا خودت شگفت‌زده می‌شی!"
    };

    private static class WidgetPalette {
        int baseColor;
        int skyTopColor;
        int cardTintTopColor;
        int cardTintBottomColor;
        int shellBorderColor;
        int cardBorderColor;
        int btnBorderColor;
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        updateAllWidgets(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId,
        android.os.Bundle newOptions
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        updateSingleWidget(context, appWidgetManager, appWidgetId);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) {
            return;
        }
        String action = intent.getAction();
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        JSONArray cards = loadCards(prefs);
        int count = cards.length();
        if (count == 0) {
            return;
        }

        int current = Math.floorMod(prefs.getInt(KEY_INDEX, 0), count);
        boolean flipped = prefs.getBoolean(KEY_FLIPPED, false);

        if (ACTION_NEXT.equals(action)) {
            current = (current + 1) % count;
            prefs.edit().putInt(KEY_INDEX, current).putBoolean(KEY_FLIPPED, false).apply();
            updateAllWidgets(context);
        } else if (ACTION_PREV.equals(action)) {
            current = (current - 1 + count) % count;
            prefs.edit().putInt(KEY_INDEX, current).putBoolean(KEY_FLIPPED, false).apply();
            updateAllWidgets(context);
        } else if (ACTION_FLIP.equals(action)) {
            prefs.edit().putBoolean(KEY_FLIPPED, !flipped).apply();
            updateAllWidgets(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        ComponentName provider = new ComponentName(context, FlashcardWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        if (ids != null) {
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
        }
    }

    public static String sanitizeThemeId(String raw) {
        if ("emerald".equals(raw)
            || "crimson".equals(raw)
            || "sapphire".equals(raw)
            || "amber".equals(raw)
            || "orchid".equals(raw)
            || "aurora".equals(raw)) {
            return raw;
        }
        return "royal";
    }

    public static String sanitizeCustomColor(String raw) {
        if (raw == null) return "";
        String trimmed = raw.trim();
        if (trimmed.matches("^#[0-9a-fA-F]{6}$")) {
            return trimmed.toUpperCase();
        }
        return "";
    }

    private static String resolveThemeHex(String themeId) {
        String safe = sanitizeThemeId(themeId);
        switch (safe) {
            case "emerald": return "#10B981";
            case "crimson": return "#E11D48";
            case "sapphire": return "#0284C7";
            case "amber": return "#D97706";
            case "orchid": return "#C026D3";
            case "aurora": return "#0D9488";
            default: return "#7C3AED";
        }
    }

    private static String resolveThemeLabelFa(String themeId) {
        String safe = sanitizeThemeId(themeId);
        switch (safe) {
            case "emerald": return "زمرد جادویی";
            case "crimson": return "یاقوت سرخ";
            case "sapphire": return "شب یاقوت کبود";
            case "amber": return "طلای آندلس";
            case "orchid": return "ارکیده رویایی";
            case "aurora": return "شفق قطبی";
            default: return "بنفش سلطنتی";
        }
    }

    private static float clamp(float n, float min, float max) {
        return Math.min(max, Math.max(min, n));
    }

    private static int hslToColor(float h, float sPct, float lPct) {
        float hn = (((h % 360f) + 360f) % 360f) / 360f;
        float s = clamp(sPct, 0f, 100f) / 100f;
        float l = clamp(lPct, 0f, 100f) / 100f;
        float r, g, b;
        if (s == 0f) {
            r = g = b = l;
        } else {
            float q = l < 0.5f ? l * (1f + s) : l + s - l * s;
            float p = 2f * l - q;
            r = hueToRgb(p, q, hn + 1f / 3f);
            g = hueToRgb(p, q, hn);
            b = hueToRgb(p, q, hn - 1f / 3f);
        }
        return Color.rgb(
            Math.round(clamp(r * 255f, 0f, 255f)),
            Math.round(clamp(g * 255f, 0f, 255f)),
            Math.round(clamp(b * 255f, 0f, 255f))
        );
    }

    private static float hueToRgb(float p, float q, float t) {
        float tn = t;
        if (tn < 0f) tn += 1f;
        if (tn > 1f) tn -= 1f;
        if (tn < 1f / 6f) return p + (q - p) * 6f * tn;
        if (tn < 1f / 2f) return q;
        if (tn < 2f / 3f) return p + (q - p) * (2f / 3f - tn) * 6f;
        return p;
    }

    private static int withAlpha(int color, int alpha) {
        return Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color));
    }

    private static WidgetPalette buildPalette(String hex) {
        int base;
        try {
            base = Color.parseColor(hex);
        } catch (Exception ignored) {
            base = Color.parseColor("#7C3AED");
        }
        float rn = Color.red(base) / 255f;
        float gn = Color.green(base) / 255f;
        float bn = Color.blue(base) / 255f;
        float max = Math.max(rn, Math.max(gn, bn));
        float min = Math.min(rn, Math.min(gn, bn));
        float l = (max + min) / 2f;
        float h = 0f;
        float s = 0f;
        if (max != min) {
            float d = max - min;
            s = l > 0.5f ? d / (2f - max - min) : d / (max + min);
            if (max == rn) h = ((gn - bn) / d + (gn < bn ? 6f : 0f)) / 6f;
            else if (max == gn) h = ((bn - rn) / d + 2f) / 6f;
            else h = ((rn - gn) / d + 4f) / 6f;
        }
        h *= 360f;
        float sat = clamp(s * 100f, 28f, 86f);

        WidgetPalette p = new WidgetPalette();
        p.baseColor = base;
        p.skyTopColor = hslToColor(h, sat, 20f);
        p.cardTintTopColor = hslToColor((h + 12f) % 360f, 26f, 98f);
        p.cardTintBottomColor = hslToColor((h + 28f) % 360f, 62f, 88f);
        p.shellBorderColor = withAlpha(base, 64);
        p.cardBorderColor = withAlpha(base, 46);
        p.btnBorderColor = withAlpha(base, 54);
        return p;
    }

    private static Bitmap renderRoundedGradientBitmap(
        int widthPx,
        int heightPx,
        float radiusPx,
        int[] colors,
        float[] positions,
        int strokeColor,
        float strokeWidthPx,
        boolean horizontal
    ) {
        Bitmap bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        float inset = strokeWidthPx > 0 ? strokeWidthPx / 2f : 0f;
        RectF rect = new RectF(inset, inset, widthPx - inset, heightPx - inset);
        Paint fillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        Shader shader = horizontal
            ? new LinearGradient(0f, 0f, widthPx, 0f, colors, positions, Shader.TileMode.CLAMP)
            : new LinearGradient(0f, 0f, widthPx * 0.9f, heightPx, colors, positions, Shader.TileMode.CLAMP);
        fillPaint.setShader(shader);
        canvas.drawRoundRect(rect, radiusPx, radiusPx, fillPaint);

        if (strokeWidthPx > 0 && Color.alpha(strokeColor) > 0) {
            Paint strokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            strokePaint.setStyle(Paint.Style.STROKE);
            strokePaint.setStrokeWidth(strokeWidthPx);
            strokePaint.setColor(strokeColor);
            canvas.drawRoundRect(rect, radiusPx, radiusPx, strokePaint);
        }
        return bmp;
    }

    private static Bitmap renderProgressBitmap(int widthPx, int heightPx, float fraction, int startColor, int endColor) {
        Bitmap bmp = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        float r = heightPx / 2f;
        Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        track.setColor(Color.argb(200, 226, 232, 240));
        canvas.drawRoundRect(new RectF(0, 0, widthPx, heightPx), r, r, track);

        float clamped = clamp(fraction, 0.04f, 1f);
        float fillW = Math.max(heightPx, widthPx * clamped);
        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setShader(new LinearGradient(0, 0, fillW, 0, startColor, endColor, Shader.TileMode.CLAMP));
        canvas.drawRoundRect(new RectF(0, 0, fillW, heightPx), r, r, fill);
        return bmp;
    }

    private static Bitmap renderOwlBadgeBitmap(Context context, WidgetPalette palette, int sizePx) {
        Bitmap bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        float radius = sizePx * 0.30f;

        Paint bgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        bgPaint.setShader(new LinearGradient(
            0f, 0f, sizePx, sizePx,
            palette.baseColor, palette.skyTopColor,
            Shader.TileMode.CLAMP
        ));
        canvas.drawRoundRect(new RectF(0, 0, sizePx, sizePx), radius, radius, bgPaint);

        int pad = Math.round(sizePx * 0.10f);
        RectF inner = new RectF(pad, pad, sizePx - pad, sizePx - pad);
        float innerRadius = radius * 0.74f;
        int avatarRes = context.getResources().getIdentifier(
            "widget_owl_avatar",
            "drawable",
            context.getPackageName()
        );
        if (avatarRes != 0) {
            try {
                Bitmap raw = BitmapFactory.decodeResource(context.getResources(), avatarRes);
                if (raw != null) {
                    canvas.save();
                    Path clipPath = new Path();
                    clipPath.addRoundRect(inner, innerRadius, innerRadius, Path.Direction.CW);
                    canvas.clipPath(clipPath);
                    canvas.drawBitmap(raw, null, inner, new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG));
                    canvas.restore();
                    raw.recycle();
                    return bmp;
                }
            } catch (Throwable ignored) {
            }
        }
        return bmp;
    }

    private static int resolveThemeBackgroundRes(Context context, String themeId) {
        String safe = sanitizeThemeId(themeId);
        int resId = context.getResources().getIdentifier(
            "widget_flashcard_bg_" + safe,
            "drawable",
            context.getPackageName()
        );
        return resId != 0 ? resId : R.drawable.widget_flashcard_bg;
    }

    public static JSONArray loadCards(SharedPreferences prefs) {
        String raw = prefs.getString(KEY_CARDS_JSON, null);
        if (raw != null && !raw.trim().isEmpty()) {
            try {
                return new JSONArray(raw);
            } catch (Exception ignored) {
            }
        }
        try {
            return new JSONArray(DEFAULT_CARDS_JSON);
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        JSONArray cards = loadCards(prefs);
        int count = cards.length();
        int index = count > 0 ? Math.floorMod(prefs.getInt(KEY_INDEX, 0), count) : 0;
        boolean flipped = prefs.getBoolean(KEY_FLIPPED, false);
        String theme = sanitizeThemeId(prefs.getString(KEY_THEME, "royal"));
        String customColor = sanitizeCustomColor(prefs.getString(KEY_CUSTOM_COLOR, ""));
        String activeHex = !customColor.isEmpty() ? customColor : resolveThemeHex(theme);
        WidgetPalette palette = buildPalette(activeHex);

        String es = count > 0 ? "Lingua Quest" : "Lingua Quest";
        String fa = count > 0
            ? "برای مرور واژگان برنامه را باز کنید"
            : "هنوز فلش‌کارتی برای نمایش نیست. برنامه را باز کن تا محتوا همگام شود.";
        String pron = "";
        String exEs = "";
        String exFa = "";
        String tag = "";

        if (count > 0) {
            JSONObject obj = cards.optJSONObject(index);
            if (obj != null) {
                es = obj.optString("es", es);
                fa = obj.optString("fa", fa);
                pron = obj.optString("pron", "");
                exEs = obj.optString("exEs", "");
                exFa = obj.optString("exFa", "");
                tag = obj.optString("tag", "");
            }
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_flashcard);

        // Keep bitmap dimensions compact (~260 KB total) so RemoteViews parcels stay well below Android's Binder IPC limit
        // across Samsung OneUI, Xiaomi MIUI, and Pixel launchers.
        try {
            Bitmap shellBmp = renderRoundedGradientBitmap(
                240,
                148,
                18,
                new int[] { palette.cardTintTopColor, Color.WHITE, palette.cardTintBottomColor },
                new float[] { 0f, 0.55f, 1f },
                palette.shellBorderColor,
                1.5f,
                false
            );
            views.setImageViewBitmap(R.id.widget_bg_img, shellBmp);

            Bitmap cardBmp = renderRoundedGradientBitmap(
                224,
                80,
                12,
                flipped
                    ? new int[] { Color.WHITE, palette.cardTintTopColor }
                    : new int[] { Color.argb(245, 255, 255, 255), Color.argb(248, 255, 255, 255) },
                new float[] { 0f, 1f },
                palette.cardBorderColor,
                1.2f,
                false
            );
            views.setImageViewBitmap(R.id.widget_card_bg_img, cardBmp);

            Bitmap prevNextBmp = renderRoundedGradientBitmap(
                84,
                32,
                9,
                new int[] { Color.argb(240, 255, 255, 255), Color.argb(240, 255, 255, 255) },
                new float[] { 0f, 1f },
                palette.btnBorderColor,
                1.2f,
                true
            );
            views.setImageViewBitmap(R.id.widget_btn_prev_bg, prevNextBmp);
            views.setImageViewBitmap(R.id.widget_btn_next_bg, prevNextBmp);

            Bitmap speakBmp = renderRoundedGradientBitmap(
                44,
                38,
                10,
                new int[] { Color.argb(240, 255, 255, 255), Color.argb(240, 255, 255, 255) },
                new float[] { 0f, 1f },
                palette.btnBorderColor,
                1.2f,
                true
            );
            views.setImageViewBitmap(R.id.widget_btn_speak_bg, speakBmp);

            Bitmap flipBmp = renderRoundedGradientBitmap(
                112,
                32,
                9,
                new int[] { palette.baseColor, palette.skyTopColor },
                new float[] { 0f, 1f },
                0,
                0f,
                true
            );
            views.setImageViewBitmap(R.id.widget_btn_flip_bg, flipBmp);

            float fraction = count > 0 ? (float) (index + 1) / (float) count : 0f;
            Bitmap progressBmp = renderProgressBitmap(
                160,
                6,
                fraction,
                palette.baseColor,
                palette.skyTopColor
            );
            views.setImageViewBitmap(R.id.widget_progress_img, progressBmp);

            Bitmap owlBadgeBmp = renderOwlBadgeBitmap(context, palette, 72);
            views.setImageViewBitmap(R.id.widget_magic_emblem, owlBadgeBmp);
        } catch (Throwable ignored) {
            views.setInt(R.id.widget_root, "setBackgroundResource", resolveThemeBackgroundRes(context, theme));
        }

        views.setTextViewText(
            R.id.widget_tag,
            (tag != null && !tag.trim().isEmpty()) ? tag.trim() : "کلمه روز تو"
        );
        views.setTextColor(R.id.widget_tag, palette.baseColor);

        views.setTextViewText(
            R.id.widget_brand,
            MOTIVATIONAL_LINES[Math.floorMod(index, MOTIVATIONAL_LINES.length)]
        );
        views.setTextColor(R.id.widget_brand, Color.parseColor("#475569"));

        views.setTextViewText(R.id.widget_counter, count > 0 ? (index + 1) + " / " + count : "0 / 0");
        views.setTextColor(R.id.widget_counter, palette.baseColor);

        views.setTextViewText(
            R.id.widget_theme_label,
            !customColor.isEmpty() ? "رنگ دلخواه" : resolveThemeLabelFa(theme)
        );
        views.setTextColor(R.id.widget_theme_label, Color.parseColor("#64748B"));

        views.setTextViewText(R.id.widget_es, es);
        views.setTextColor(R.id.widget_es, flipped ? palette.baseColor : Color.parseColor("#0F172A"));
        views.setTextViewTextSize(R.id.widget_es, TypedValue.COMPLEX_UNIT_SP, flipped ? 13f : 22f);

        views.setTextColor(R.id.widget_btn_prev, palette.baseColor);
        views.setTextColor(R.id.widget_btn_next, palette.baseColor);
        views.setTextColor(R.id.widget_btn_flip, Color.WHITE);
        views.setInt(R.id.widget_btn_speak_icon, "setColorFilter", palette.baseColor);

        int btnsVis = count > 0 ? View.VISIBLE : View.GONE;
        views.setViewVisibility(R.id.widget_btn_prev_wrap, btnsVis);
        views.setViewVisibility(R.id.widget_btn_flip_wrap, btnsVis);
        views.setViewVisibility(R.id.widget_btn_speak_wrap, btnsVis);
        views.setViewVisibility(R.id.widget_btn_next_wrap, btnsVis);

        if (count == 0) {
            views.setViewVisibility(R.id.widget_pron, View.GONE);
            views.setViewVisibility(R.id.widget_flip_hint, View.GONE);
            views.setViewVisibility(R.id.widget_fa, View.VISIBLE);
            views.setTextViewText(R.id.widget_fa, fa);
            views.setViewVisibility(R.id.widget_ex, View.GONE);
        } else if (!flipped && pron != null && !pron.trim().isEmpty()) {
            views.setViewVisibility(R.id.widget_pron, View.VISIBLE);
            views.setTextViewText(R.id.widget_pron, pron);
            views.setTextColor(R.id.widget_pron, Color.parseColor("#64748B"));
        } else {
            views.setViewVisibility(R.id.widget_pron, View.GONE);
        }

        if (count > 0 && flipped) {
            views.setViewVisibility(R.id.widget_flip_hint, View.GONE);
            views.setViewVisibility(R.id.widget_fa, View.VISIBLE);
            views.setTextViewText(R.id.widget_fa, fa);
            views.setTextColor(R.id.widget_fa, Color.parseColor("#0F172A"));

            StringBuilder exBuilder = new StringBuilder();
            if (exEs != null && !exEs.trim().isEmpty()) {
                exBuilder.append(exEs.trim());
            }
            if (exFa != null && !exFa.trim().isEmpty()) {
                if (exBuilder.length() > 0) exBuilder.append("\n");
                exBuilder.append(exFa.trim());
            }
            if (exBuilder.length() > 0) {
                views.setViewVisibility(R.id.widget_ex, View.VISIBLE);
                views.setTextViewText(R.id.widget_ex, exBuilder.toString());
                views.setTextColor(R.id.widget_ex, Color.parseColor("#475569"));
            } else {
                views.setViewVisibility(R.id.widget_ex, View.GONE);
            }
            views.setTextViewText(R.id.widget_btn_flip, "کلمه");
        } else if (count > 0) {
            views.setViewVisibility(R.id.widget_flip_hint, View.VISIBLE);
            views.setTextViewText(R.id.widget_flip_hint, "لمس کنید تا معنی نمایش داده شود");
            views.setTextColor(R.id.widget_flip_hint, Color.parseColor("#94A3B8"));
            views.setViewVisibility(R.id.widget_fa, View.GONE);
            views.setViewVisibility(R.id.widget_ex, View.GONE);
            views.setTextViewText(R.id.widget_btn_flip, "مشاهده معنی");
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent launchPi = PendingIntent.getActivity(
            context,
            100,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_magic_emblem, launchPi);
        views.setOnClickPendingIntent(R.id.widget_tag, launchPi);

        views.setOnClickPendingIntent(R.id.widget_card_wrap, buildBroadcastPendingIntent(context, ACTION_FLIP, 101));
        views.setOnClickPendingIntent(R.id.widget_btn_flip_wrap, buildBroadcastPendingIntent(context, ACTION_FLIP, 102));
        views.setOnClickPendingIntent(R.id.widget_btn_prev_wrap, buildBroadcastPendingIntent(context, ACTION_PREV, 103));
        views.setOnClickPendingIntent(R.id.widget_btn_next_wrap, buildBroadcastPendingIntent(context, ACTION_NEXT, 104));

        Intent speakIntent = new Intent(context, WidgetSpeakService.class);
        speakIntent.setAction(WidgetSpeakService.ACTION_SPEAK_ACTIVE);
        PendingIntent speakPi = PendingIntent.getForegroundService(
            context,
            105,
            speakIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_btn_speak_wrap, speakPi);

        manager.updateAppWidget(appWidgetId, views);
    }

    private static PendingIntent buildBroadcastPendingIntent(Context context, String action, int requestCode) {
        Intent intent = new Intent(context, FlashcardWidgetProvider.class);
        intent.setAction(action);
        return PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
