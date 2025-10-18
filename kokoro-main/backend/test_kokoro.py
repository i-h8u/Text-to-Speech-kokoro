from kokoro import KPipeline
import soundfile as sf

pipeline = KPipeline(lang_code='f')  # 'f' pour français
text = "Bonjour. Ceci est un test de synthèse vocale avec Kokoro."
gen = pipeline(text, voice='af_heart', speed=1)

for i, (_, _, audio) in enumerate(gen):
    sf.write(f"out_{i}.wav", audio, 24000)

print("OK -> out_0.wav")
