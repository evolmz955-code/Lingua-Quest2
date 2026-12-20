package com.linguaquest.app.plugins;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;

@CapacitorPlugin(name = "FlashcardWidget")
public class FlashcardWidgetPlugin extends Plugin {

    @PluginMethod
    public void syncCards(PluginCall call) {
        String cardsJson = call.getString("cardsJson", "[]");
        String theme = call.getString("theme");
        boolean hasCustomColor = call.getData() != null && call.getData().has("customColorHex");
        String customColorHex = call.getString("customColorHex");
        String dailySignature = call.getString("dailySignature");
        if (cardsJson == null || cardsJson.trim().isEmpty()) {
            cardsJson = "[]";
        }
        try {
            JSONArray parsed = new JSONArray(cardsJson);
            SharedPreferences prefs = getContext().getSharedPreferences(
                FlashcardWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE
            );
            if (parsed.length() > 40) {
                call.reject("حداکثر ۴۰ کارت برای ویجت پشتیبانی می‌شود.");
                return;
            }
            String prevSig = prefs.getString(FlashcardWidgetProvider.KEY_DAILY_SIGNATURE, "");
            String prevCards = prefs.getString(FlashcardWidgetProvider.KEY_CARDS_JSON, "");
            boolean sigChanged = dailySignature != null && !dailySignature.trim().isEmpty()
                && !dailySignature.trim().equals(prevSig);
            boolean cardsChanged = !parsed.toString().equals(prevCards);

            int current = sigChanged || cardsChanged ? 0 : prefs.getInt(FlashcardWidgetProvider.KEY_INDEX, 0);
            int safeIndex = parsed.length() > 0 ? Math.min(Math.max(current, 0), parsed.length() - 1) : 0;

            SharedPreferences.Editor editor = prefs.edit()
                .putString(FlashcardWidgetProvider.KEY_CARDS_JSON, parsed.toString())
                .putInt(FlashcardWidgetProvider.KEY_INDEX, safeIndex);
            if (sigChanged || cardsChanged) {
                editor.putBoolean(FlashcardWidgetProvider.KEY_FLIPPED, false);
            }
            if (sigChanged) {
                editor.putString(FlashcardWidgetProvider.KEY_DAILY_SIGNATURE, dailySignature.trim());
                editor.putBoolean(FlashcardWidgetProvider.KEY_FLIPPED, false);
            }
            if (theme != null && !theme.trim().isEmpty()) {
                editor.putString(
                    FlashcardWidgetProvider.KEY_THEME,
                    FlashcardWidgetProvider.sanitizeThemeId(theme.trim())
                );
            }
            if (hasCustomColor) {
                String safeHex = FlashcardWidgetProvider.sanitizeCustomColor(customColorHex);
                if (safeHex.isEmpty()) {
                    editor.remove(FlashcardWidgetProvider.KEY_CUSTOM_COLOR);
                } else {
                    editor.putString(FlashcardWidgetProvider.KEY_CUSTOM_COLOR, safeHex);
                }
            }
            editor.apply();

            FlashcardWidgetProvider.updateAllWidgets(getContext());

            JSObject res = new JSObject();
            res.put("count", parsed.length());
            call.resolve(res);
        } catch (Exception err) {
            call.reject("همگام‌سازی کارت‌های ویجت ناموفق بود.", err);
        }
    }

    @PluginMethod
    public void setTheme(PluginCall call) {
        String theme = call.getString("theme", "royal");
        boolean clearCustom = Boolean.TRUE.equals(call.getBoolean("clearCustomColor", false));
        String safeTheme = FlashcardWidgetProvider.sanitizeThemeId(theme != null ? theme.trim() : "royal");
        SharedPreferences.Editor editor = getContext().getSharedPreferences(
            FlashcardWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        ).edit()
            .putString(FlashcardWidgetProvider.KEY_THEME, safeTheme);
        if (clearCustom) {
            editor.remove(FlashcardWidgetProvider.KEY_CUSTOM_COLOR);
        }
        editor.apply();

        FlashcardWidgetProvider.updateAllWidgets(getContext());

        JSObject res = new JSObject();
        res.put("theme", safeTheme);
        call.resolve(res);
    }

    @PluginMethod
    public void setCustomColor(PluginCall call) {
        String raw = call.getString("customColorHex", "");
        String safeHex = FlashcardWidgetProvider.sanitizeCustomColor(raw);
        SharedPreferences.Editor editor = getContext().getSharedPreferences(
            FlashcardWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        ).edit();
        if (safeHex.isEmpty()) {
            editor.remove(FlashcardWidgetProvider.KEY_CUSTOM_COLOR);
        } else {
            editor.putString(FlashcardWidgetProvider.KEY_CUSTOM_COLOR, safeHex);
        }
        editor.apply();

        FlashcardWidgetProvider.updateAllWidgets(getContext());

        JSObject res = new JSObject();
        res.put("customColorHex", safeHex);
        call.resolve(res);
    }

    @PluginMethod
    public void isPinSupported(PluginCall call) {
        boolean supported = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager mgr = AppWidgetManager.getInstance(getContext());
            supported = mgr != null && mgr.isRequestPinAppWidgetSupported();
        }
        JSObject res = new JSObject();
        res.put("supported", supported);
        call.resolve(res);
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        String cardsJson = call.getString("cardsJson");
        String theme = call.getString("theme");
        boolean hasCustomColor = call.getData() != null && call.getData().has("customColorHex");
        String customColorHex = call.getString("customColorHex");
        String dailySignature = call.getString("dailySignature");
        SharedPreferences prefs = getContext().getSharedPreferences(
            FlashcardWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        SharedPreferences.Editor editor = prefs.edit();
        boolean dirty = false;

        if (cardsJson != null) {
            try {
                JSONArray parsed = new JSONArray(cardsJson.trim().isEmpty() ? "[]" : cardsJson);
                if (parsed.length() > 40) {
                    call.reject("حداکثر ۴۰ کارت برای ویجت پشتیبانی می‌شود.");
                    return;
                }
                String normalizedCards = parsed.toString();
                String previousCards = prefs.getString(FlashcardWidgetProvider.KEY_CARDS_JSON, "");
                if (!normalizedCards.equals(previousCards)) {
                    editor.putBoolean(FlashcardWidgetProvider.KEY_FLIPPED, false);
                    editor.putInt(FlashcardWidgetProvider.KEY_INDEX, 0);
                }
                editor.putString(FlashcardWidgetProvider.KEY_CARDS_JSON, normalizedCards);
                dirty = true;
            } catch (Exception err) {
                call.reject("اطلاعات کارت‌های ویجت معتبر نیست.", err);
                return;
            }
        }

        if (dailySignature != null && !dailySignature.trim().isEmpty()) {
            editor.putString(FlashcardWidgetProvider.KEY_DAILY_SIGNATURE, dailySignature.trim());
            editor.putInt(FlashcardWidgetProvider.KEY_INDEX, 0);
            editor.putBoolean(FlashcardWidgetProvider.KEY_FLIPPED, false);
            dirty = true;
        }

        if (theme != null && !theme.trim().isEmpty()) {
            editor.putString(
                FlashcardWidgetProvider.KEY_THEME,
                FlashcardWidgetProvider.sanitizeThemeId(theme.trim())
            );
            dirty = true;
        }

        if (hasCustomColor) {
            String safeHex = FlashcardWidgetProvider.sanitizeCustomColor(customColorHex);
            if (safeHex.isEmpty()) {
                editor.remove(FlashcardWidgetProvider.KEY_CUSTOM_COLOR);
            } else {
                editor.putString(FlashcardWidgetProvider.KEY_CUSTOM_COLOR, safeHex);
            }
            dirty = true;
        }

        if (dirty) {
            editor.apply();
            FlashcardWidgetProvider.updateAllWidgets(getContext());
        }

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            JSObject res = new JSObject();
            res.put("requested", false);
            call.resolve(res);
            return;
        }

        AppWidgetManager mgr = AppWidgetManager.getInstance(getContext());
        if (mgr == null || !mgr.isRequestPinAppWidgetSupported()) {
            JSObject res = new JSObject();
            res.put("requested", false);
            call.resolve(res);
            return;
        }

        ComponentName provider = new ComponentName(getContext(), FlashcardWidgetProvider.class);
        boolean ok = mgr.requestPinAppWidget(provider, null, null);
        JSObject res = new JSObject();
        res.put("requested", ok);
        call.resolve(res);
    }
}
