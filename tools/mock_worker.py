# Mock of the notebook AI service (cells 20-21): same routes, same status values, engine stubbed.
import io, uuid, threading, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import Response
app=FastAPI(); jobs={}; lock=threading.Lock(); ex=ThreadPoolExecutor(max_workers=1)
def work(jid,pb,gb):
    p=Image.open(io.BytesIO(pb)).convert("RGB"); g=Image.open(io.BytesIO(gb)).convert("RGB")
    with lock: jobs[jid].update(status="processing",garment_type="upper_body",confidence=0.98)
    time.sleep(5)
    out=ImageOps.fit(p,(768,1024)); out.paste(g.resize((200,200)),(20,20))
    b=io.BytesIO(); out.save(b,"PNG")
    with lock: jobs[jid].update(status="completed",result=b.getvalue(),steps=40,seed=42)
@app.get("/health")
def health(): return {"status":"ok","model_loaded":True,"classifier_loaded":True,"gpu":"mock","steps":40,"seed":42}
@app.post("/try-on")
async def try_on(person_image:UploadFile=File(...),clothing_image:UploadFile=File(...)):
    pb=await person_image.read(); gb=await clothing_image.read()
    jid=str(uuid.uuid4())
    with lock: jobs[jid]={"status":"queued"}
    ex.submit(work,jid,pb,gb); return {"job_id":jid,"status":"queued"}
@app.get("/jobs/{jid}")
def gj(jid):
    with lock:
        j=jobs.get(jid)
        if j is None: raise HTTPException(404,"Job not found")
        return {k:v for k,v in j.items() if k!="result"}
@app.get("/jobs/{jid}/result")
def gr(jid):
    with lock:
        j=jobs.get(jid)
        if j is None: raise HTTPException(404,"Job not found")
        if j["status"]!="completed": raise HTTPException(409,"Result is not ready")
        return Response(j["result"],media_type="image/png")
