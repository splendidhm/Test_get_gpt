# Get GPT - 나만의 LLM

FastAPI와 Ollama를 사용한 고급스러운 black & gold 테마의 웹 기반 LLM 챗봇입니다.

## 🎨 특징

- **고급스러운 디자인**: Black 배경에 Gold 텍스트로 세련된 UI
- **FastAPI 백엔드**: 고성능 비동기 웹 프레임워크
- **Ollama 연동**: 로컬에서 실행되는 오픈소스 LLM
- **다양한 모델 지원**: Llama, Code Llama, Mistral 등
- **실시간 모델 전환**: 웹에서 모델을 실시간으로 변경
- **고급 설정**: Temperature, Max Tokens 조절 가능

## 🚀 설치 및 실행

### 1. Ollama 설치 및 실행
```bash
# Ollama 설치 (Windows)
# https://ollama.ai/ 에서 다운로드

# 모델 다운로드
ollama pull llama3
ollama pull codellama
ollama pull mistral
```

### 2. Python 의존성 설치
```bash
pip install -r requirements.txt
```

### 3. 서버 실행
```bash
# Windows
run.bat

# 또는 직접 실행
python main.py
```

### 4. 브라우저에서 접속
```
http://localhost:8000
API 문서: http://localhost:8000/docs
```

## 📁 프로젝트 구조

```
Test_get_gpt/
├── main.py             # FastAPI 백엔드 서버
├── index.html          # 메인 HTML 페이지
├── styles.css          # CSS 스타일시트
├── script.js           # 프론트엔드 JavaScript
├── requirements.txt    # Python 의존성
├── run.bat            # Windows 실행 스크립트
└── README.md          # 프로젝트 설명서
```

## 🔧 API 엔드포인트

- `POST /generate` - 텍스트 생성
- `GET /models` - 사용 가능한 모델 목록
- `POST /models/change` - 모델 변경
- `POST /models/pull` - 모델 다운로드
- `GET /status` - 서버 상태 확인

## 🎯 사용법

1. **모델 선택**: 상단에서 사용할 LLM 모델 선택
2. **설정 조절**: Temperature와 Max Tokens 설정
3. **프롬프트 입력**: 텍스트 입력창에 프롬프트 입력
4. **Enter 또는 전송**: 메시지 전송
5. **실시간 응답**: LLM의 응답을 실시간으로 확인

## 🤖 지원 모델

- **Llama 3**: Meta의 최신 대화형 모델
- **Llama 2**: 안정적인 대화형 모델
- **Code Llama**: 코드 생성 특화 모델
- **Mistral**: 고성능 오픈소스 모델
- **Phi3**: Microsoft의 경량 모델
- **Gemma2**: Google의 경량 모델

## ⚙️ 고급 설정

### Temperature (0.0 - 2.0)
- **0.0**: 일관성 있는 응답 (창의성 낮음)
- **0.7**: 균형잡힌 응답 (기본값)
- **2.0**: 창의적인 응답 (일관성 낮음)

### Max Tokens (50 - 2000)
- 생성할 최대 토큰 수
- 높을수록 긴 응답 생성

## 🔮 향후 개선사항

- [ ] 스트리밍 응답 지원
- [ ] 대화 기록 저장/불러오기
- [ ] 프롬프트 템플릿 기능
- [ ] 파일 업로드 및 분석
- [ ] 다국어 지원

## 📝 라이선스

MIT License
