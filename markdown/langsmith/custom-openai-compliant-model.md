<!-- 원문: https://docs.langchain.com/langsmith/custom-openai-compliant-model | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI 호환 모델 제공자/프록시에 연결하기

플레이그라운드에서는 OpenAI API를 준수하는 모든 모델을 사용할 수 있습니다. 플레이그라운드에서 Proxy Provider를 설정해 모델을 활용할 수 있습니다.

## OpenAI 호환 모델 배포하기

많은 제공자가 OpenAI 호환 모델이나 프록시 서비스를 제공합니다. 예를 들면 다음과 같습니다.

* [LiteLLM Proxy](https://github.com/BerriAI/litellm?tab=readme-ov-file#quick-start-proxy---cli)
* [Ollama](https://ollama.com/)

이러한 제공자를 사용해 모델을 배포하고 OpenAI API를 준수하는 API 엔드포인트를 얻을 수 있습니다.

자세한 내용은 전체 [명세](https://platform.openai.com/docs/api-reference/chat)를 살펴보세요.

## 플레이그라운드에서 모델 사용하기

모델 서버를 배포한 뒤에는 [플레이그라운드](prompt-engineering-concepts.md#playground)에서 사용할 수 있습니다.

**Prompt Settings** 메뉴를 열려면 다음을 수행합니다.

1. **Prompts** 제목 아래에서 모델 이름 옆의 톱니바퀴 아이콘을 선택합니다.
1. **Model Configuration** 탭의 드롭다운에서 편집할 모델을 선택합니다.
1. **Provider** 드롭다운에서 **OpenAI Compatible Endpoint**를 선택합니다.
1. **Base URL** 입력란에 OpenAI 호환 엔드포인트를 추가합니다. 예는 [Base URL 형식](#base-url-format)을 참고하세요.

    ![모델이 선택되어 있고 Provider 드롭다운에서 OpenAI Compatible Endpoint가 선택된 LangSmith UI의 Model Configuration 창.](../../langsmith/img/openai-compatible-endpoint.png.webp)

모든 것이 올바르게 설정되었다면 플레이그라운드에 모델의 응답이 표시됩니다. 이 기능을 사용해 하위 파이프라인을 호출할 수도 있습니다.

모델 설정을 저장하는 방법은 [프롬프트 설정 구성하기](managing-model-configurations.md)를 참고하세요.

OpenAI 호환 엔드포인트가 OAuth2 게이트웨이 뒤에 있으면 정적 API 키를 워크스페이스 비밀로 배포하는 대신 모델 설정에 OAuth `client_credentials`를 저장하세요. [OAuth 클라이언트 자격 증명](https://docs.langchain.com/langsmith/model-configurations#oauth-client-credentials)을 참고하세요.

## Base URL 형식

**Base URL**은 OpenAI 호환 API 서버의 루트를 가리켜야 합니다.
LangSmith가 `/chat/completions`를 자동으로 덧붙이므로 Base URL에 포함하지 마세요.

### Base URL 예

| 제공자 | Base URL 예 |
|----------|-----------------|
| [Ollama](https://ollama.com/)(로컬) | `http://localhost:11434/v1` |
| [LiteLLM Proxy](https://github.com/BerriAI/litellm)(로컬) | `http://localhost:4000` |
| [vLLM](https://docs.vllm.ai/)(로컬) | `http://localhost:8000/v1` |
| 셀프 호스팅(원격) | `https://my-model-server.example.com/v1` |

사용자 지정 경로 접두사를 지원합니다. 서버가 `/api/v2/chat/completions`에서 완성을 노출한다면
Base URL을 `https://my-server.example.com/api/v2`로 설정하세요.
