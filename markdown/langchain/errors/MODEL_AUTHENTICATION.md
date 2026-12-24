<!-- 원문: https://docs.langchain.com/oss/python/langchain/errors/MODEL_AUTHENTICATION | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# MODEL_AUTHENTICATION

!!! note

    현재 `langchainjs`(JavaScript/TypeScript)에서만 사용됩니다.

모델 제공자가 서비스에 대한 접근을 거부하고 있습니다.

이 오류는 일반적으로 인증 자격 증명이나 API 키에 문제가 있을 때 발생합니다.

## 문제 해결

* API 키나 인증 자격 증명이 정확하고 유효한지 확인합니다.
* 환경 기반 인증을 사용하면 다음을 확인합니다.

    - 변수 이름의 철자가 올바른지
    - 변수에 값이 할당되어 있는지
    - `dotenv` 같은 서드파티 패키지가 불러오기를 방해하지 않았는지

* 프록시나 비표준 엔드포인트를 사용하면 사용자 지정 제공자가 다른 인증 방식을 기대하지 않는지 확인합니다.
* 자격 증명을 명시적으로 전달해 환경 변수 문제를 우회합니다.

```python
from langchain_openai import ChatOpenAI

model = ChatOpenAI(api_key="YOUR_KEY_HERE")
```
