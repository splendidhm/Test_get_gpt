from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from ollama import Client
import uvicorn
import os
from typing import Optional

# FastAPI 앱 초기화
app = FastAPI(title="Get GPT - 나만의 LLM", version="1.0.0")

# Ollama 클라이언트 초기화
client = Client(host="http://localhost:11434")

# 사용 가능한 모델 목록
AVAILABLE_MODELS = [
    "llama3",
    "llama3.1", 
    "llama3.2",
    "llama2",
    "codellama",
    "mistral",
    "phi3",
    "gemma2"
]

# 현재 사용 중인 모델
CURRENT_MODEL = "llama3"

# 요청 데이터 구조 정의
class PromptRequest(BaseModel):
    prompt: str
    model: Optional[str] = None
    max_tokens: Optional[int] = 500
    temperature: Optional[float] = 0.7

class ModelRequest(BaseModel):
    model: str

# 정적 파일 서빙
app.mount("/static", StaticFiles(directory="."), name="static")

@app.get("/", response_class=HTMLResponse)
async def read_root():
    """메인 페이지 반환"""
    with open("index.html", "r", encoding="utf-8") as f:
        return HTMLResponse(content=f.read())

@app.post("/generate")
async def generate_text(data: PromptRequest):
    """텍스트 생성 API"""
    try:
        # 모델 선택
        model = data.model or CURRENT_MODEL
        
        # Ollama를 통한 텍스트 생성
        response = client.generate(
            model=model,
            prompt=data.prompt,
            options={
                "num_predict": data.max_tokens,
                "temperature": data.temperature
            }
        )
        
        return {
            "response": response["response"],
            "model": model,
            "status": "success"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"텍스트 생성 오류: {str(e)}")

@app.get("/models")
async def get_models():
    """사용 가능한 모델 목록 반환"""
    try:
        # Ollama에서 사용 가능한 모델 목록 가져오기
        models = client.list()
        model_names = [model["name"] for model in models["models"]]
        
        return {
            "available_models": model_names,
            "current_model": CURRENT_MODEL,
            "status": "success"
        }
    except Exception as e:
        return {
            "available_models": AVAILABLE_MODELS,
            "current_model": CURRENT_MODEL,
            "status": "error",
            "message": f"모델 목록 조회 오류: {str(e)}"
        }

@app.post("/models/change")
async def change_model(data: ModelRequest):
    """모델 변경"""
    global CURRENT_MODEL
    
    try:
        # 모델 존재 여부 확인
        models = client.list()
        model_names = [model["name"] for model in models["models"]]
        
        if data.model not in model_names:
            raise HTTPException(
                status_code=400, 
                detail=f"모델 '{data.model}'을 찾을 수 없습니다. 먼저 모델을 다운로드하세요."
            )
        
        CURRENT_MODEL = data.model
        
        return {
            "message": f"모델이 '{data.model}'로 변경되었습니다.",
            "current_model": CURRENT_MODEL,
            "status": "success"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"모델 변경 오류: {str(e)}")

@app.get("/status")
async def get_status():
    """서버 상태 확인"""
    try:
        # Ollama 서버 연결 확인
        models = client.list()
        is_ollama_connected = True
    except:
        is_ollama_connected = False
    
    return {
        "server_status": "running",
        "ollama_connected": is_ollama_connected,
        "current_model": CURRENT_MODEL,
        "available_models": AVAILABLE_MODELS
    }

@app.post("/models/pull")
async def pull_model(data: ModelRequest):
    """모델 다운로드"""
    try:
        # 모델 다운로드 시작
        response = client.pull(data.model, stream=False)
        
        return {
            "message": f"모델 '{data.model}' 다운로드가 완료되었습니다.",
            "status": "success"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"모델 다운로드 오류: {str(e)}")

if __name__ == "__main__":
    print("🚀 Get GPT - 나만의 LLM 서버를 시작합니다...")
    print("📍 서버 주소: http://localhost:8000")
    print("🤖 Ollama 서버가 실행 중인지 확인하세요!")
    print("📖 API 문서: http://localhost:8000/docs")
    
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True,
        log_level="info"
    )
