package com.linguaquest.app.plugins;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.google.mediapipe.tasks.audio.texttospeech.AudioChunk;
import com.google.mediapipe.tasks.audio.texttospeech.SynthesisOptions;
import com.google.mediapipe.tasks.audio.texttospeech.TextToSpeechOptions;
import com.google.mediapipe.tasks.audio.texttospeech.TtsStream;
import com.google.mediapipe.tasks.audio.texttospeech.VoiceInfo;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.core.Delegate;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class WidgetSpeakService extends Service {
    public static final String ACTION_SPEAK_ACTIVE = "com.linguaquest.app.widget.ACTION_SPEAK";

    private static final String CHANNEL_ID = "linguaquest_widget_tts";
    private static final int NOTIFICATION_ID = 4105;
    private static final String MODEL_NAME = "pocket_tts_es_int8.litertlm";
    private static final long MIN_VALID_MODEL_BYTES = 110L * 1024L * 1024L;
    private static final long IDLE_STOP_DELAY_MS = 2800L;
    private static final long FAILSAFE_STOP_MS = 20000L;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final AtomicInteger playSeq = new AtomicInteger(0);

    private volatile com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech pocketEngine;
    private volatile AudioTrack activeTrack;
    private volatile boolean stopRequested = false;

    private TextToSpeech systemTts;
    private volatile boolean systemTtsReady = false;
    private Runnable pendingIdleStop;
    private Runnable pendingFailsafeStop;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        ensureNotificationChannel();
        String text = resolveActiveSpanishText();
        showForegroundNotification(text);

        cancelScheduledStops();
        int seq = playSeq.incrementAndGet();
        stopActiveAudio();
        scheduleFailsafeStop(seq);

        worker.execute(() -> {
            if (seq != playSeq.get()) return;
            boolean spokeOffline = trySpeakWithPocketTts(text, seq);
            if (!spokeOffline && seq == playSeq.get()) {
                speakWithAndroidTts(text, seq);
            } else if (spokeOffline && seq == playSeq.get()) {
                scheduleIdleStop(seq);
            }
        });

        return START_NOT_STICKY;
    }

    private void ensureNotificationChannel() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        if (nm.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "تلفظ ویجت اسپانیایی",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("پخش تلفظ واژگان از ویجت صفحه اصلی");
            channel.setShowBadge(false);
            nm.createNotificationChannel(channel);
        }
    }

    private void showForegroundNotification(String previewText) {
        int smallIcon = getApplicationInfo().icon != 0
            ? getApplicationInfo().icon
            : android.R.drawable.ic_lock_silent_mode_off;
        Notification notification = new Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("تلفظ اسپانیایی ویجت")
            .setContentText(previewText)
            .setSmallIcon(smallIcon)
            .setOngoing(true)
            .build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private String resolveActiveSpanishText() {
        SharedPreferences prefs = getSharedPreferences(FlashcardWidgetProvider.PREFS_NAME, MODE_PRIVATE);
        JSONArray cards = FlashcardWidgetProvider.loadCards(prefs);
        int count = cards.length();
        String text = "";
        if (count > 0) {
            int idx = Math.floorMod(prefs.getInt(FlashcardWidgetProvider.KEY_INDEX, 0), count);
            JSONObject obj = cards.optJSONObject(idx);
            if (obj != null) {
                text = obj.optString("es", "").trim();
            }
        }
        if (text.isEmpty()) {
            text = "Hola";
        }
        text = text.replaceAll("\\s+", " ").trim();
        if (text.length() > 240) {
            text = text.substring(0, 240).trim();
        }
        return text;
    }

    private boolean trySpeakWithPocketTts(String text, int seq) {
        File model = new File(getFilesDir(), MODEL_NAME);
        if (!model.isFile() || model.length() < MIN_VALID_MODEL_BYTES) {
            return false;
        }

        AudioTrack track = null;
        TtsStream stream = null;
        long framesWritten = 0L;
        int outputSampleRate = -1;

        try {
            if (pocketEngine == null) {
                BaseOptions baseOptions = BaseOptions.builder()
                    .setModelAssetPath(model.getAbsolutePath())
                    .setDelegate(Delegate.CPU)
                    .build();
                TextToSpeechOptions options = new TextToSpeechOptions(
                    baseOptions,
                    "lola",
                    "es-ES",
                    1.0f,
                    0,
                    getCacheDir().getAbsolutePath()
                );
                com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech engine =
                    com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech.create(options);
                boolean foundSpanishVoice = false;
                for (VoiceInfo voice : engine.listVoices()) {
                    if ("lola".equals(voice.getVoiceId())
                        && voice.getLocale() != null
                        && voice.getLocale().toLowerCase(Locale.ROOT).startsWith("es")) {
                        foundSpanishVoice = true;
                        break;
                    }
                }
                if (!foundSpanishVoice) {
                    engine.close();
                    return false;
                }
                pocketEngine = engine;
            }

            if (seq != playSeq.get()) {
                return true;
            }

            stopRequested = false;
            stream = pocketEngine.openStream(text, new SynthesisOptions("lola", "es-ES"), true);
            AudioChunk chunk;
            final int windowSamples = 4096;

            while (!stopRequested && seq == playSeq.get() && (chunk = stream.readNext()) != null) {
                float[] samples = chunk.getSamples();
                int sampleRate = chunk.getSampleRateHz();
                if (samples == null || samples.length == 0) continue;
                if (sampleRate < 8000 || sampleRate > 96000) {
                    return false;
                }

                if (track == null) {
                    int minBufferBytes = AudioTrack.getMinBufferSize(
                        sampleRate,
                        AudioFormat.CHANNEL_OUT_MONO,
                        AudioFormat.ENCODING_PCM_16BIT
                    );
                    if (minBufferBytes < 0) return false;
                    outputSampleRate = sampleRate;
                    track = new AudioTrack.Builder()
                        .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build())
                        .setAudioFormat(new AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(sampleRate)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build())
                        .setBufferSizeInBytes(Math.max(minBufferBytes, 32 * 1024))
                        .setTransferMode(AudioTrack.MODE_STREAM)
                        .build();
                    if (track.getState() != AudioTrack.STATE_INITIALIZED) {
                        track.release();
                        track = null;
                        return false;
                    }
                    activeTrack = track;
                    track.setPlaybackRate(Math.max(1, Math.round(sampleRate * 0.95f)));
                    track.play();
                } else if (sampleRate != outputSampleRate) {
                    return false;
                }

                for (int offset = 0; offset < samples.length && !stopRequested && seq == playSeq.get(); offset += windowSamples) {
                    int count = Math.min(windowSamples, samples.length - offset);
                    short[] pcmWindow = new short[count];
                    for (int i = 0; i < count; i++) {
                        float sample = samples[offset + i];
                        if (Float.isNaN(sample) || Float.isInfinite(sample)) sample = 0f;
                        sample = Math.max(-1f, Math.min(1f, sample));
                        pcmWindow[i] = (short) Math.round(sample * 32767f);
                    }
                    int writtenInWindow = 0;
                    while (writtenInWindow < count && !stopRequested && seq == playSeq.get()) {
                        int written = track.write(
                            pcmWindow,
                            writtenInWindow,
                            count - writtenInWindow,
                            AudioTrack.WRITE_BLOCKING
                        );
                        if (written < 0) return false;
                        if (written == 0) {
                            Thread.sleep(10);
                        } else {
                            writtenInWindow += written;
                            framesWritten += written;
                        }
                    }
                }
            }

            while (!stopRequested
                && seq == playSeq.get()
                && track != null
                && Integer.toUnsignedLong(track.getPlaybackHeadPosition()) < framesWritten) {
                Thread.sleep(20);
            }
            return true;
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
            return true;
        } catch (Throwable ignored) {
            return false;
        } finally {
            if (stream != null) {
                try { stream.close(); } catch (Exception ignored) {}
            }
            if (activeTrack == track) {
                activeTrack = null;
            }
            if (track != null) {
                try {
                    if (track.getPlayState() == AudioTrack.PLAYSTATE_PLAYING) {
                        track.stop();
                    }
                } catch (Exception ignored) {}
                track.release();
            }
        }
    }

    private void speakWithAndroidTts(String text, int seq) {
        mainHandler.post(() -> {
            if (seq != playSeq.get()) return;
            if (systemTts != null && systemTtsReady) {
                dispatchAndroidTtsUtterance(text, seq);
                return;
            }
            if (systemTts != null) {
                try { systemTts.shutdown(); } catch (Exception ignored) {}
                systemTts = null;
                systemTtsReady = false;
            }
            systemTts = new TextToSpeech(getApplicationContext(), status -> {
                if (status != TextToSpeech.SUCCESS) {
                    systemTtsReady = false;
                    scheduleIdleStop(seq);
                    return;
                }
                TextToSpeech tts = systemTts;
                if (tts == null) {
                    scheduleIdleStop(seq);
                    return;
                }
                tts.setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                );
                int langRes = tts.setLanguage(new Locale("es", "ES"));
                if (langRes == TextToSpeech.LANG_MISSING_DATA || langRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts.setLanguage(new Locale("es"));
                }
                tts.setSpeechRate(0.95f);
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {}

                    @Override
                    public void onDone(String utteranceId) {
                        try {
                            int doneSeq = Integer.parseInt(utteranceId);
                            if (doneSeq == playSeq.get()) {
                                scheduleIdleStop(doneSeq);
                            }
                        } catch (Exception ignored) {
                            scheduleIdleStop(playSeq.get());
                        }
                    }

                    @Override
                    @Deprecated
                    public void onError(String utteranceId) {
                        scheduleIdleStop(playSeq.get());
                    }

                    @Override
                    public void onError(String utteranceId, int errorCode) {
                        scheduleIdleStop(playSeq.get());
                    }
                });
                systemTtsReady = true;
                if (seq == playSeq.get()) {
                    dispatchAndroidTtsUtterance(text, seq);
                }
            });
        });
    }

    private void dispatchAndroidTtsUtterance(String text, int seq) {
        TextToSpeech tts = systemTts;
        if (tts == null) {
            scheduleIdleStop(seq);
            return;
        }
        Bundle params = new Bundle();
        params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
        int result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, String.valueOf(seq));
        if (result != TextToSpeech.SUCCESS) {
            scheduleIdleStop(seq);
        }
    }

    private void stopActiveAudio() {
        stopRequested = true;
        com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech engine = pocketEngine;
        if (engine != null) {
            try { engine.cancel(); } catch (Exception ignored) {}
        }
        AudioTrack track = activeTrack;
        if (track != null) {
            try { track.pause(); } catch (Exception ignored) {}
            try { track.flush(); } catch (Exception ignored) {}
            try { track.stop(); } catch (Exception ignored) {}
        }
        mainHandler.post(() -> {
            if (systemTts != null) {
                try { systemTts.stop(); } catch (Exception ignored) {}
            }
        });
    }

    private void cancelScheduledStops() {
        if (pendingIdleStop != null) {
            mainHandler.removeCallbacks(pendingIdleStop);
            pendingIdleStop = null;
        }
        if (pendingFailsafeStop != null) {
            mainHandler.removeCallbacks(pendingFailsafeStop);
            pendingFailsafeStop = null;
        }
    }

    private void scheduleIdleStop(int seq) {
        mainHandler.post(() -> {
            if (seq != playSeq.get()) return;
            if (pendingIdleStop != null) {
                mainHandler.removeCallbacks(pendingIdleStop);
            }
            pendingIdleStop = () -> {
                if (seq == playSeq.get()) {
                    stopForeground(STOP_FOREGROUND_REMOVE);
                    stopSelf();
                }
            };
            mainHandler.postDelayed(pendingIdleStop, IDLE_STOP_DELAY_MS);
        });
    }

    private void scheduleFailsafeStop(int seq) {
        pendingFailsafeStop = () -> {
            if (seq == playSeq.get()) {
                stopForeground(STOP_FOREGROUND_REMOVE);
                stopSelf();
            }
        };
        mainHandler.postDelayed(pendingFailsafeStop, FAILSAFE_STOP_MS);
    }

    @Override
    public void onDestroy() {
        cancelScheduledStops();
        stopActiveAudio();
        if (systemTts != null) {
            try { systemTts.shutdown(); } catch (Exception ignored) {}
            systemTts = null;
            systemTtsReady = false;
        }
        worker.execute(() -> {
            com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech engine = pocketEngine;
            pocketEngine = null;
            if (engine != null) {
                try { engine.close(); } catch (Exception ignored) {}
            }
        });
        worker.shutdown();
        super.onDestroy();
    }
}
