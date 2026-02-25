@echo off
echo ========================================
echo    Get GPT - 나만의 LLM 서버 시작
echo ========================================
echo.

echo 의존성 설치 중...
pip install -r requirements.txt

echo.
echo Ollama 서버 확인 중...
ollama --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [경고] Ollama가 설치되지 않았습니다.
    echo Ollama 설치: https://ollama.ai/
    echo.
)

echo.
echo 서버 시작 중...
echo 브라우저에서 http://localhost:8000 으로 접속하세요
echo API 문서: http://localhost:8000/docs
echo.

python main.py

pause
