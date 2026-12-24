<!-- 원문: https://docs.langchain.com/langsmith/troubleshooting-variable-caching | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 변수 캐싱 문제 해결하기

에이전트 환경에 트레이스가 보이지 않거나 트레이스가 잘못된 에이전트, 환경, 워크스페이스에 기록된다면 LangSmith의 기본 환경 변수 캐싱이 원인일 수 있습니다. 특히 Jupyter 노트북 안에서 LangSmith를 실행할 때 흔히 발생합니다. 다음 단계에 따라 문제를 진단하고 해결하세요.

## 1. 환경 변수 확인하기

먼저 다음을 실행해 환경 변수가 올바르게 설정되었는지 확인합니다.

```python
import os
print(os.getenv("LANGSMITH_AGENT_ID"))
print(os.getenv("LANGSMITH_AGENT_ENVIRONMENT"))
print(os.getenv("LANGSMITH_PROJECT"))  # Should be unset when you use agent addressing
print(os.getenv("LANGSMITH_TRACING"))
print(os.getenv("LANGSMITH_ENDPOINT"))
print(os.getenv("LANGSMITH_API_KEY"))
```

출력이 .env 파일에 정의된 내용과 일치하지 않으면 환경 변수 캐싱 때문일 가능성이 높습니다.

## 2. 캐시 지우기

다음 명령으로 캐시된 환경 변수를 지웁니다.

```python
utils.get_env_var.cache_clear()
```

## 3. 환경 변수 다시 불러오기

다음을 실행해 .env 파일에서 환경 변수를 다시 불러옵니다.

```python
from dotenv import load_dotenv
import os
load_dotenv(<path to .env file>, override=True)
```

다시 불러온 뒤에는 환경 변수가 올바르게 설정되어 있어야 합니다.

문제가 계속되면 공유 Slack 채널이나 이메일 지원(Plus 및 Enterprise 플랜에서 사용 가능) 또는 [LangChain Forum](https://forum.langchain.com/)을 통해 문의하세요.
