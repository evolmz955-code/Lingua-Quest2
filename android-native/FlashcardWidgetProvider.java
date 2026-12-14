package com.linguaquest.app.plugins;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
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
    public static final String KEY_DAILY_SIGNATURE = "daily_signature";

    public static final String ACTION_NEXT = "com.linguaquest.app.widget.ACTION_NEXT";
    public static final String ACTION_PREV = "com.linguaquest.app.widget.ACTION_PREV";
    public static final String ACTION_FLIP = "com.linguaquest.app.widget.ACTION_FLIP";

    private static final String DEFAULT_CARDS_JSON = "["
        + "{\"es\":\"¿Qué tal?\",\"fa\":\"چطوری؟ / حال و احوال چطوره؟\",\"pron\":\"\",\"exEs\":\"¡Hola! ¿Qué tal estás hoy?\",\"exFa\":\"سلام! امروز چطوری؟\"},"
        + "{\"es\":\"Vale\",\"fa\":\"باشه / قبوله (تکیه‌کلام اسپانیا)\",\"pron\":\"\",\"exEs\":\"Vale, nos vemos a las cinco.\",\"exFa\":\"باشه، ساعت پنج می‌بینمت.\"},"
        + "{\"es\":\"Tengo ganas de\",\"fa\":\"خیلی دلم می‌خواهد / اشتیاق دارم\",\"pron\":\"\",\"exEs\":\"Tengo ganas de viajar a Madrid.\",\"exFa\":\"خیلی دلم می‌خواهد به مادرید سفر کنم.\"},"
        + "{\"es\":\"Por supuesto\",\"fa\":\"البته / حتماً\",\"pron\":\"\",\"exEs\":\"Por supuesto, te ayudo ahora mismo.\",\"exFa\":\"البته، همین الان کمکت می‌کنم.\"}"
        + "]";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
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
        if ("emerald".equals(raw) || "crimson".equals(raw) || "sapphire".equals(raw) || "amber".equals(raw)) {
            return raw;
        }
        return "royal";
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

    private static JSONArray loadCards(SharedPreferences prefs) {
        String raw = prefs.getString(KEY_CARDS_JSON, null);
        if (raw != null && !raw.trim().isEmpty()) {
            try {
                // A synced empty deck is intentional; do not silently restore demo cards.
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
        String theme = prefs.getString(KEY_THEME, "royal");

        String es = count > 0 ? "Lingua Quest" : "✧ Lingua Quest ✧";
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
        int bgRes = resolveThemeBackgroundRes(context, theme);
        views.setInt(R.id.widget_root, "setBackgroundResource", bgRes);

        views.setTextViewText(R.id.widget_brand, "✦ LINGUA QUEST");
        views.setTextViewText(
            R.id.widget_tag,
            (tag != null && !tag.trim().isEmpty()) ? tag.trim() : "کارت جادویی امروز"
        );
        views.setTextViewText(R.id.widget_counter, count > 0 ? (index + 1) + " / " + count : "0 / 0");
        views.setTextViewText(R.id.widget_es, es);
        views.setViewVisibility(R.id.widget_btn_prev, count > 0 ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_btn_flip, count > 0 ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_btn_next, count > 0 ? View.VISIBLE : View.GONE);

        if (count == 0) {
            views.setViewVisibility(R.id.widget_pron, View.GONE);
            views.setViewVisibility(R.id.widget_flip_hint, View.GONE);
            views.setViewVisibility(R.id.widget_fa, View.VISIBLE);
            views.setTextViewText(R.id.widget_fa, fa);
            views.setViewVisibility(R.id.widget_ex, View.GONE);
        } else if (pron != null && !pron.trim().isEmpty()) {
            views.setViewVisibility(R.id.widget_pron, View.VISIBLE);
            views.setTextViewText(R.id.widget_pron, pron);
        } else {
            views.setViewVisibility(R.id.widget_pron, View.GONE);
        }

        if (count > 0 && flipped) {
            views.setViewVisibility(R.id.widget_flip_hint, View.GONE);
            views.setViewVisibility(R.id.widget_fa, View.VISIBLE);
            views.setTextViewText(R.id.widget_fa, fa);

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
            } else {
                views.setViewVisibility(R.id.widget_ex, View.GONE);
            }
            views.setTextViewText(R.id.widget_btn_flip, "کلمه");
        } else if (count > 0) {
            views.setViewVisibility(R.id.widget_flip_hint, View.VISIBLE);
            views.setTextViewText(R.id.widget_flip_hint, "✦ لمس کن تا برگرده ✦");
            views.setViewVisibility(R.id.widget_fa, View.GONE);
            views.setViewVisibility(R.id.widget_ex, View.GONE);
            views.setTextViewText(R.id.widget_btn_flip, "ترجمه");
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
        views.setOnClickPendingIntent(R.id.widget_brand, launchPi);

        views.setOnClickPendingIntent(R.id.widget_card_area, buildBroadcastPendingIntent(context, ACTION_FLIP, 101));
        views.setOnClickPendingIntent(R.id.widget_btn_flip, buildBroadcastPendingIntent(context, ACTION_FLIP, 102));
        views.setOnClickPendingIntent(R.id.widget_btn_prev, buildBroadcastPendingIntent(context, ACTION_PREV, 103));
        views.setOnClickPendingIntent(R.id.widget_btn_next, buildBroadcastPendingIntent(context, ACTION_NEXT, 104));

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
