<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway

모델 호출을 LangSmith를 통해 라우팅하고 제공자 자격 증명, 추적, 게이트웨이 정책을 관리합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

LLM Gateway는 에이전트와 애플리케이션을 워크스페이스에 구성된 모델 제공자에 연결합니다. 애플리케이션은 [LangSmith API 키](create-account-api-key.md)로 인증하고 제공자 키는 LangSmith에 유지됩니다. [Tool Gateway](tool-gateway.md)는 에이전트가 MCP 서버에 보내는 도구 호출에 자격 증명과 정책을 적용합니다.

[지원되는 요청](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)에 대해 LLM Gateway는 [모델 라우팅](https://docs.langchain.com/langsmith/llm-gateway-fallbacks), [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies), [속도 제한](llm-gateway-rate-limit-policies.md), [데이터 정책](llm-gateway-data-policy.md)을 적용합니다. 폴백이 실행되거나 정책이 호출을 차단하면 [트레이스](llm-gateway-traces.md)에 시도와 정책 검사가 표시됩니다. 정책 위반은 분류할 수 있도록 [LangSmith Engine](engine.md)에 나타납니다.

## 요청 형식 선택하기

게이트웨이는 OpenAI Chat Completions, Anthropic Messages, OpenAI Responses 요청을 받습니다. 요청 형식과 제공자는 서로 독립적입니다. Chat Completions 요청으로 Anthropic 모델을 호출할 수 있으며, 제공자가 다른 네이티브 형식을 사용하면 게이트웨이가 요청과 응답을 변환합니다. 애플리케이션이 이미 사용하는 형식을 유지하고 모델 ID를 변경하여 제공자를 전환하세요. 엔드포인트, 모델 ID 구문, 변환 동작은 [API 형식](llm-gateway-api-formats.md)을 참고하세요.

LangChain 채팅 모델과 Deep Agents는 `LANGSMITH_GATEWAY` 환경 변수를 통해 게이트웨이에 연결됩니다. 이 변수는 각 제공자의 네이티브 형식으로 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)을 사용하므로 변환이 적용되지 않습니다. 반면 `langsmith:anthropic/claude-opus-5-5` 같은 `langsmith:` 모델 문자열은 Responses 형식으로 표준 엔드포인트를 호출합니다. Anthropic 모델의 경우 이 경로에서 [프롬프트 캐싱이 적용되는 시점](llm-gateway-api-formats.md#use-prompt-caching)을 참고하세요.

OpenAI, Azure Foundry, Gemini Enterprise Agent Platform(Vertex AI) 임베딩에는 제공자별 [임베딩 엔드포인트](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#create-embeddings)를 사용하세요. 이 라우트는 각 제공자의 네이티브 임베딩 형식을 유지합니다.

## 자격 증명 관리 방식 선택하기

게이트웨이는 LangSmith가 보유한 자격 증명으로 각 제공자를 호출합니다. 자격 증명은 워크스페이스 시크릿으로 저장된 자체 제공자 키이거나, LangChain이 LangSmith 계정에 청구하는 [Gateway Credits](llm-gateway-credits.md)입니다. 모든 자격 증명 소스와 청구 주체는 [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#choose-a-credential-source)을 참고하세요.

## 다음 단계

역할에 맞는 가이드로 시작하세요.

- **[조직에 게이트웨이 설정하기](llm-gateway-admin-setup.md)**

    게이트웨이를 통해 요청을 라우팅하기 위한 초기 설정을 완료합니다.

- **[첫 요청 보내기](llm-gateway-first-request.md)**

    Simulator에서 요청을 보내고, 코드에서 게이트웨이를 호출하고, 트레이스를 확인합니다.

추가 질문이 있으면 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.
