package com.linguaquest.app.plugins;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.StatFs;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mediapipe.tasks.audio.texttospeech.SynthesisOptions;
import com.google.mediapipe.tasks.audio.texttospeech.TextToSpeech;
import com.google.mediapipe.tasks.audio.texttospeech.TextToSpeechOptions;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.core.Delegate;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "PocketTTS")
public class PocketTtsPlugin extends Plugin {
    private static final String MODEL_NAME = "pocket_tts_es_int8.litertlm";
    private static final String MODEL_URL =
        "https://huggingface.co/litert-community/pocket-tts/resolve/main/" + MODEL_NAME + "?download=true";
    private static final long MIN_VALID_MODEL_BYTES = 110L * 1024L * 1024L;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicBoolean downloadCancelled = new AtomicBoolean(false);
    private volatile HttpURLConnection activeDownloadConnection;
    private volatile TextToSpeech engine;
    private volatile AudioTrack activeTrack;
    private volatile boolean stopRequested = false;
    private volatile boolean paused = false;

    private File modelFile() {
        return new File(getContext().getFilesDir(), MODEL_NAME);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        File model = modelFile();
        JSObject result = new JSObject();
        result.put("downloaded", model.isFile() && model.length() >= MIN_VALID_MODEL_BYTES);
        result.put("sizeBytes", model.isFile() ? model.length() : 0L);
        result.put("ready", engine != null);
        result.put("voiceId", "lola");
        result.put("locale", "es-ES");
        call.resolve(result);
    }

    @PluginMethod
    public void downloadModel(PluginCall call) {
        File target = modelFile();
        if (target.isFile() && target.length() >= MIN_VALID_MODEL_BYTES) {
            JSObject result = new JSObject();
            result.put("downloaded", true);
            result.put("sizeBytes", target.length());
            call.resolve(result);
            return;
        }
        worker.execute(() -> {
            File temporary = new File(target.getParentFile(), MODEL_NAME + ".part");
            HttpURLConnection connection = null;
            try {
                downloadCancelled.set(false);
                StatFs storage = new StatFs(getContext().getFilesDir().getAbsolutePath());
                long available = storage.getAvailableBytes();
                if (available < 180L * 1024L * 1024L) {
                    throw new IllegalStateException("برای بارگیری مدل به دست‌کم ۱۸۰ مگابایت فضای خالی نیاز است.");
                }

                connection = (HttpURLConnection) new URL(MODEL_URL).openConnection();
                activeDownloadConnection = connection;
                connection.setInstanceFollowRedirects(true);
                connection.setConnectTimeout(30000);
                connection.setReadTimeout(120000);
                connection.setRequestProperty("User-Agent", "LinguaQuest-Android/1.0");
                connection.connect();

                int responseCode = connection.getResponseCode();
                if (responseCode < 200 || responseCode >= 300) {
                    throw new IllegalStateException("بارگیری مدل با خطای HTTP " + responseCode + " روبه‌رو شد.");
                }
                long totalBytes = connection.getContentLengthLong();
                long downloadedBytes = 0L;
                byte[] buffer = new byte[64 * 1024];

                try (InputStream input = new BufferedInputStream(connection.getInputStream());
                     BufferedOutputStream output = new BufferedOutputStream(new FileOutputStream(temporary))) {
                    int count;
                    while ((count = input.read(buffer)) != -1) {
                        if (downloadCancelled.get()) {
                            throw new InterruptedException("بارگیری لغو شد.");
                        }
                        output.write(buffer, 0, count);
                        downloadedBytes += count;
                        JSObject progress = new JSObject();
                        progress.put("downloadedBytes", downloadedBytes);
                        progress.put("totalBytes", totalBytes);
                        progress.put("percent", totalBytes > 0
                            ? Math.min(100, (int) (downloadedBytes * 100L / totalBytes)) : -1);
                        notifyListeners("downloadProgress", progress);
                    }
                }

                if (downloadCancelled.get()) throw new InterruptedException("بارگیری لغو شد.");
                if (totalBytes > 0 && downloadedBytes != totalBytes) {
                    throw new IllegalStateException("بارگیری کامل نشد؛ حجم دریافتی با اندازهٔ اعلام‌شدهٔ فایل مطابقت ندارد.");
                }
                if (temporary.length() < MIN_VALID_MODEL_BYTES) {
                    throw new IllegalStateException("فایل مدل ناقص یا نامعتبر است؛ لطفاً دوباره تلاش کن.");
                }
                if (target.exists() && !target.delete()) {
                    throw new IllegalStateException("نسخهٔ ناقص قبلی مدل پاک نشد.");
                }
                if (!temporary.renameTo(target)) {
                    throw new IllegalStateException("ذخیرهٔ مدل در حافظهٔ برنامه ناموفق بود.");
                }
                JSObject result = new JSObject();
                result.put("downloaded", true);
                result.put("sizeBytes", target.length());
                call.resolve(result);
            } catch (InterruptedException error) {
                temporary.delete();
                call.reject("بارگیری مدل لغو شد.");
            } catch (Exception error) {
                temporary.delete();
                if (downloadCancelled.get()) call.reject("بارگیری مدل لغو شد.");
                else call.reject(error.getMessage() != null ? error.getMessage() : "بارگیری مدل ناموفق بود.");
            } finally {
                activeDownloadConnection = null;
                if (connection != null) connection.disconnect();
            }
        });
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        downloadCancelled.set(true);
        HttpURLConnection connection = activeDownloadConnection;
        if (connection != null) connection.disconnect();
        call.resolve();
    }

    @PluginMethod
    public void initialize(PluginCall call) {
        worker.execute(() -> {
            try {
                if (engine == null) {
                    File model = modelFile();
                    if (!model.isFile() || model.length() < MIN_VALID_MODEL_BYTES) {
                        throw new IllegalStateException("ابتدا مدل صدای اسپانیایی را دانلود کن.");
                    }
                    BaseOptions baseOptions = BaseOptions.builder()
                        .setModelAssetPath(model.getAbsolutePath())
                        .setDelegate(Delegate.CPU)
                        .build();
                    TextToSpeechOptions options = new TextToSpeechOptions(
                        baseOptions, "lola", "es-ES", 1.0f, 0, getContext().getCacheDir().getAbsolutePath()
                    );
                    engine = TextToSpeech.create(options);
                    boolean foundSpanishVoice = false;
                    for (com.google.mediapipe.tasks.audio.texttospeech.VoiceInfo voice : engine.listVoices()) {
                        if ("lola".equals(voice.getVoiceId()) && voice.getLocale() != null && voice.getLocale().toLowerCase().startsWith("es")) {
                            foundSpanishVoice = true;
                            break;
                        }
                    }
                    if (!foundSpanishVoice) {
                        engine.close();
                        engine = null;
                        throw new IllegalStateException("صدای اسپانیایی Lola در مدل پیدا نشد.");
                    }
                }
                JSObject result = new JSObject();
                result.put("ready", true);
                result.put("voiceId", "lola");
                result.put("locale", "es-ES");
                call.resolve(result);
            } catch (Exception error) {
                call.reject(error.getMessage() != null ? error.getMessage() : "راه‌اندازی موتور گفتار ناموفق بود.");
            }
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text");
        if (text == null || text.trim().isEmpty()) {
            call.reject("متنی برای خواندن وارد نشده است.");
            return;
        }
        // Long paragraphs are split in JavaScript; keep a defensive device-side ceiling.
        if (text.length() > 240) {
            call.reject("برای جلوگیری از فشار حافظه، متن صدا باید به جمله‌های کوتاه تقسیم شود.");
            return;
        }
        Double requestedRate = call.getDouble("rate");
        float rate = requestedRate == null ? 1.0f : Math.max(0.65f, Math.min(1.15f, requestedRate.floatValue()));
        String voiceId = call.getString("voiceId", "lola");
        if (!"lola".equals(voiceId)) {
            call.reject("در حال حاضر صدای آفلاین اسپانیایی Lola پشتیبانی می‌شود.");
            return;
        }

        stopPlayback();
        worker.execute(() -> {
            AudioTrack track = null;
            com.google.mediapipe.tasks.audio.texttospeech.TtsStream stream = null;
            long framesWritten = 0L;
            int outputSampleRate = -1;
            try {
                stopRequested = false;
                paused = false;
                TextToSpeech currentEngine = engine;
                if (currentEngine == null) {
                    throw new IllegalStateException("موتور گفتار آماده نیست؛ ابتدا آن را فعال کن.");
                }

                // Clause streaming avoids building a whole-utterance FloatArray and
                // a second whole-utterance PCM array in memory at the same time.
                stream = currentEngine.openStream(text, new SynthesisOptions("lola", "es-ES"), true);
                com.google.mediapipe.tasks.audio.texttospeech.AudioChunk audioChunk;
                final int chunkSamples = 4096;

                while (!stopRequested && (audioChunk = stream.readNext()) != null) {
                    float[] samples = audioChunk.getSamples();
                    int sampleRate = audioChunk.getSampleRateHz();
                    if (samples == null || samples.length == 0) continue;
                    if (sampleRate < 8000 || sampleRate > 96000) {
                        throw new IllegalStateException("نرخ نمونه‌برداری صدای تولیدشده معتبر نیست.");
                    }

                    if (track == null) {
                        int minBufferBytes = AudioTrack.getMinBufferSize(
                            sampleRate,
                            AudioFormat.CHANNEL_OUT_MONO,
                            AudioFormat.ENCODING_PCM_16BIT
                        );
                        if (minBufferBytes < 0) {
                            throw new IllegalStateException("پخش صدای PCM16 روی این دستگاه پشتیبانی نمی‌شود.");
                        }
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
                            throw new IllegalStateException("پخش صدا روی این دستگاه راه‌اندازی نشد.");
                        }
                        activeTrack = track;
                        track.setPlaybackRate(Math.max(1, (int) (sampleRate * rate)));
                        track.play();
                    } else if (sampleRate != outputSampleRate) {
                        throw new IllegalStateException("نرخ نمونه‌برداری بخش‌های صدا یکسان نیست.");
                    }

                    // Convert only a small window at a time, never the whole utterance.
                    for (int offset = 0; offset < samples.length && !stopRequested; offset += chunkSamples) {
                        int count = Math.min(chunkSamples, samples.length - offset);
                        short[] pcmWindow = new short[count];
                        for (int i = 0; i < count; i++) {
                            float sample = samples[offset + i];
                            if (Float.isNaN(sample) || Float.isInfinite(sample)) sample = 0.0f;
                            sample = Math.max(-1.0f, Math.min(1.0f, sample));
                            pcmWindow[i] = (short) Math.round(sample * 32767.0f);
                        }

                        int writtenInWindow = 0;
                        while (writtenInWindow < count && !stopRequested) {
                            int written = track.write(
                                pcmWindow,
                                writtenInWindow,
                                count - writtenInWindow,
                                AudioTrack.WRITE_BLOCKING
                            );
                            if (written < 0) {
                                throw new IllegalStateException("ارسال دادهٔ صوتی به خروجی دستگاه ناموفق بود.");
                            }
                            if (written == 0) {
                                Thread.sleep(10);
                            } else {
                                writtenInWindow += written;
                                framesWritten += written;
                            }
                        }
                    }
                }

                while (!stopRequested && track != null
                    && Integer.toUnsignedLong(track.getPlaybackHeadPosition()) < framesWritten) {
                    Thread.sleep(20);
                }
                call.resolve();
            } catch (InterruptedException error) {
                Thread.currentThread().interrupt();
                call.resolve();
            } catch (Exception error) {
                call.reject(error.getMessage() != null ? error.getMessage() : "تولید یا پخش گفتار ناموفق بود.");
            } finally {
                if (stream != null) {
                    try { stream.close(); } catch (Exception ignored) {}
                }
                if (activeTrack == track) activeTrack = null;
                if (track != null) {
                    try { if (track.getPlayState() == AudioTrack.PLAYSTATE_PLAYING) track.stop(); } catch (Exception ignored) {}
                    track.release();
                }
            }
        });
    }

    @PluginMethod
    public void pause(PluginCall call) {
        paused = true;
        AudioTrack track = activeTrack;
        if (track != null && track.getPlayState() == AudioTrack.PLAYSTATE_PLAYING) track.pause();
        call.resolve();
    }

    @PluginMethod
    public void resume(PluginCall call) {
        paused = false;
        AudioTrack track = activeTrack;
        if (track != null && track.getPlayState() == AudioTrack.PLAYSTATE_PAUSED) track.play();
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopPlayback();
        call.resolve();
    }

    @PluginMethod
    public void release(PluginCall call) {
        stopPlayback();
        worker.execute(() -> {
            TextToSpeech current = engine;
            engine = null;
            if (current != null) current.close();
            call.resolve();
        });
    }

    private void stopPlayback() {
        stopRequested = true;
        TextToSpeech current = engine;
        if (current != null) current.cancel();
        AudioTrack track = activeTrack;
        if (track != null) {
            try { track.pause(); } catch (Exception ignored) {}
            try { track.flush(); } catch (Exception ignored) {}
            try { track.stop(); } catch (Exception ignored) {}
        }
    }
}
