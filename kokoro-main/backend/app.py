from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from kokoro import KPipeline
import io, soundfile as sf, numpy as np, time

app = FastAPI(title="Kokoro TTS API", version="0.1")
pipe = KPipeline(lang_code="f")
SAMPLE_RATE = 24000
MAX_CHARS = 1600

class TTSIn(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_CHARS)
    voice: str = "af_heart"
    speed: float = 1.0

@app.get("/health")
def health(): return {"ok": True}

@app.post("/tts")
def tts(inp: TTSIn):
    t0 = time.time()
    chunks = [audio for _,_,audio in pipe(inp.text, voice=inp.voice, speed=inp.speed)]
    if not chunks: raise HTTPException(500, "Aucun audio généré. Vérifie espeak-ng et la cohérence langue/voix.")
    audio = np.concatenate(chunks)
    buf = io.BytesIO(); sf.write(buf, audio, SAMPLE_RATE, format="WAV"); buf.seek(0)
    return StreamingResponse(buf, media_type="audio/wav",
                             headers={"Content-Disposition": 'attachment; filename="tts.wav"',
                                      "X-Gen-Time-ms": str(int((time.time()-t0)*1000))})


from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", "http://127.0.0.1:3000",
        "http://localhost:5173", "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
