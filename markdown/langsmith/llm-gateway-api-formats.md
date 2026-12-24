<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-api-formats | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# API 형식

OpenAI Chat Completions, Anthropic Messages 또는 OpenAI Responses 요청을 사용하여 LLM Gateway를 통해 여러 제공자의 모델을 호출합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

표준 LLM Gateway API는 세 가지 요청 및 응답 형식을 지원합니다. 애플리케이션이 이미 사용하는 형식을 선택하세요. 그런 다음 같은 엔드포인트를 통해 자체 제공자 키나 Gateway Credits로 모델을 호출하세요.

임베딩은 OpenAI, Azure Foundry, Gemini Enterprise Agent Platform(Vertex AI)에 대해 제공자별 [직접 모델 접근 경로](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#create-embeddings)를 사용합니다.

## API 형식 비교하기

미국 리전의 LangSmith Cloud에서 각 형식은 다음 기본 URL과 엔드포인트를 사용합니다. 다른 리전, BYOC 데이터 플레인, 셀프 호스팅 설치 환경은 [사용 가능한 환경 확인하기](llm-gateway-how-it-works.md#check-availability)를 참고하세요.

| API 형식 | 기본 URL | 프롬프트 엔드포인트 | 일반적인 클라이언트 |
| --- | --- | --- | --- |
| OpenAI Chat Completions | `https://gateway.smith.langchain.com/v1` | `POST /chat/completions` | OpenAI SDK와 대부분의 OpenAI 호환 도구 |
| Anthropic Messages | `https://gateway.smith.langchain.com` | `POST /v1/messages` | Anthropic SDK, [Claude Code](https://docs.langchain.com/langsmith/llm-gateway-coding-agents) |
| OpenAI Responses | `https://gateway.smith.langchain.com/v1` | `POST /responses` | OpenAI SDK, [Codex](https://docs.langchain.com/langsmith/llm-gateway-coding-agents) |

!!! tip

    모든 형식은 워크스페이스 범위의 LangSmith API 키로 인증합니다. 키 유형, 권한, 각 클라이언트가 보내는 헤더는 [LLM Gateway에 인증하기](llm-gateway-authentication.md)를 참고하세요.

## 변환 동작 이해하기

엔드포인트는 애플리케이션이 보내고 받는 형식을 결정합니다. 모델 ID는 업스트림 제공자나 구성된 라우트를 선택합니다.

- 제공자가 선택한 형식을 네이티브로 지원하면 게이트웨이는 해당 형식을 그대로 유지합니다.
- 그렇지 않으면 게이트웨이는 요청을 제공자가 지원하는 형식으로 변환하고, 스트리밍 응답을 포함한 응답을 다시 변환합니다.
- 변환은 대상 제공자 형식으로 표현할 수 없는 필드를 거부할 수 있습니다. 제공자 네이티브 동작이 필요하면 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)을 사용하세요.

모든 요청은 형식과 관계없이 같은 제공자 시크릿, 정책, 추적 구성을 적용합니다.

### 프롬프트 캐싱 사용하기

프롬프트 캐싱을 요청하는 방법은 보내는 형식과 호출하는 모델에 따라 다릅니다.

- **OpenAI 모델**: OpenAI는 프롬프트를 자동으로 캐시합니다. 캐시 수명이나 중단점을 제어하려면 `prompt_cache_options` 또는 `prompt_cache_retention` 같은 OpenAI의 캐싱 필드를 사용하세요. 각 모델이 받는 필드와 값은 OpenAI가 정합니다. 자세한 내용은 [OpenAI 프롬프트 캐싱 가이드](https://developers.openai.com/api/docs/guides/prompt-caching)를 참고하세요.
- **Messages 형식의 Anthropic 모델**: Anthropic의 `cache_control` 필드를 사용하세요. 자세한 내용은 [Anthropic 프롬프트 캐싱 가이드](https://platform.claude.com/docs/en/docs/build-with-claude/prompt-caching)를 참고하세요.
- **Chat Completions 또는 Responses 형식의 Anthropic 모델**: `prompt_cache_options`, `prompt_cache_retention`, `prompt_cache_key` 중 하나를 설정하세요. 게이트웨이는 Anthropic의 기본 캐시 수명인 5분으로 Anthropic 프롬프트 캐싱을 켭니다. 요청한 수명, 보존, 중단점 모드는 전달하지 않습니다.
- **Messages 형식의 OpenAI 모델**: 게이트웨이는 `cache_control` 필드를 제거합니다. OpenAI의 자동 캐싱은 그대로 적용됩니다.

!!! note

    Python Deep Agents의 Anthropic Responses 요청에 기본적으로 캐싱을 활성화하려면 `deepagents>=0.7.50`과 `langchain-openai>=1.8.10`을 사용하세요.

Python에서 `langsmith:anthropic/...` 모델 문자열은 `ChatOpenAI`를 통해 Responses 요청을 보냅니다. LangChain은 자체적으로 캐싱 필드를 설정하지 않습니다. 위의 패키지를 사용하면 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview#prompt-caching)가 `https://gateway.smith.langchain.com`에 대한 Anthropic Responses 요청에 기본적으로 `prompt_cache_key`를 추가합니다. 명시적으로 설정한 키가 우선합니다.

TypeScript, 이전 패키지 버전 또는 Deep Agents 없이 LangChain을 사용한다면 아래 옵션 중 하나를 선택하세요. 이 옵션은 `https://eu.gateway.smith.langchain.com`을 포함한 다른 게이트웨이 호스트에도 적용됩니다.

- [`LANGSMITH_GATEWAY` 환경 변수](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#configure-langchain-and-deep-agents)와 함께 `anthropic:` 모델 문자열을 사용합니다. 모델은 게이트웨이의 직접 Anthropic 경로를 호출하는 `ChatAnthropic` 인스턴스이므로 Anthropic 캐싱과 Deep Agents의 캐싱 미들웨어가 모두 적용됩니다.
- `langsmith:` 모델 문자열을 유지하고 Python에서는 `prompt_cache_options={"mode": "implicit"}`, TypeScript에서는 `promptCacheOptions: { mode: "implicit" }` 같은 캐싱 필드를 전달합니다. 이 방법에는 `langchain-openai` 1.3.5 이상 또는 `@langchain/openai` 1.6.0 이상이 필요합니다.

## 요청 보내기

각 형식에는 고유한 요청 형태가 있습니다. 예를 들어 Chat Completions는 `messages`를, Responses는 `input`을 받으며, Messages에는 `max_tokens`가 필요합니다. `<MODEL_ID>`를 [모델 ID](#choose-a-model-id)로 바꾸세요.

=== "Chat Completions"

    ```bash
    curl https://gateway.smith.langchain.com/v1/chat/completions \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"model":"<MODEL_ID>","messages":[{"role":"user","content":"Hello!"}]}'
    ```

=== "Messages"

    ```bash
    curl https://gateway.smith.langchain.com/v1/messages \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"model":"<MODEL_ID>","max_tokens":1024,"messages":[{"role":"user","content":"Hello!"}]}'
    ```

=== "Responses"

    ```bash
    curl https://gateway.smith.langchain.com/v1/responses \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"model":"<MODEL_ID>","input":"Hello!"}'
    ```

전체 요청 및 응답 스키마는 [OpenAI Chat Completions API](https://platform.openai.com/docs/api-reference/chat), [Anthropic Messages API](https://docs.anthropic.com/en/api/messages), [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)를 참고하세요.

!!! tip

    같은 요청을 Python이나 TypeScript로 보려면 **LLM Gateway**에서 **Simulator** 탭을 열고 형식과 언어를 선택한 다음 복사 아이콘을 클릭하세요. 복사된 코드는 이미 배포의 게이트웨이 URL을 사용합니다. 자세한 내용은 [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md)를 참고하세요.

## 모델 ID 선택하기

모델 ID는 모델이나 라우트를 선택합니다. 모델 ID는 모든 형식에서 같은 방식으로 동작합니다.

- **자체 제공자 키**: `openai/gpt-5.4-mini` 또는 `azure/<deployment-name>` 같은 `<provider>/<model>`입니다. 게이트웨이는 워크스페이스에 저장된 [제공자 키](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication)로 제공자를 호출합니다.
- **Gateway Credits**: `moonshotai/kimi-k3` 같은 호스팅 모델 슬러그입니다. [Gateway Credits](llm-gateway-credits.md)는 제공자 키 없이 LangChain 호스팅 모델을 LangSmith 계정에 청구합니다.
- **저장된 모델 구성**: `custom/<name>`입니다. 게이트웨이는 저장된 [모델 구성](llm-gateway-model-configurations.md)의 제공자, 모델, 자격 증명을 사용합니다.
- **모델 별칭**: `alias/<name>`입니다. 게이트웨이는 워크스페이스의 [별칭 라우트](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#use-a-model-alias)를 사용하여 모델을 선택합니다.

### 모델 나열하기

`GET /v1/models`를 호출하여 워크스페이스가 호출할 수 있는 모델 ID를 나열합니다. 게이트웨이는 단일 OpenAI 호환 목록을 반환합니다.

```bash
curl https://gateway.smith.langchain.com/v1/models \
    -H "Authorization: Bearer $LANGSMITH_API_KEY"
```

```json
{
  "object": "list",
  "data": [
    {"id": "openai/gpt-5.4-mini", "object": "model"},
    {"id": "fireworks/accounts/fireworks/models/glm-5p2", "object": "model"},
    {"id": "anthropic/claude-opus-5", "object": "model"},
    {"id": "moonshotai/kimi-k3", "object": "model"}
  ]
}
```

ID를 표시된 그대로 전달하세요. 목록에는 구성된 제공자 키가 없는 제공자와 [모델 접근 정책](llm-gateway-model-access-policies.md)이 차단하는 모델이 빠져 있습니다. 워크스페이스의 모델 별칭은 포함되지만 저장된 모델 구성은 포함되지 않습니다.

## 응답 메타데이터 읽기

게이트웨이는 응답에 `X-LangSmith-Gateway-Metadata` 헤더를 추가합니다. 이 헤더는 호출한 제공자와 모델, 정책이 요청을 차단했는지 여부처럼 게이트웨이가 요청을 처리한 방식을 설명하는 JSON 객체입니다. 자격 증명이나 프롬프트 및 응답 콘텐츠는 포함되지 않습니다.

게이트웨이의 결정과 제공자 오류를 구분하려면 두 필드를 읽으세요. `outcome`은 `success`, `blocked`, `upstream_error`처럼 요청이 어떻게 끝났는지를 나타내고, `error_source`는 실패가 호출자(`request`), 제공자(`upstream`), 게이트웨이(`internal`) 중 어디에서 발생했는지를 나타냅니다. [모델 라우트](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#investigate-fallback-attempts)가 실행되면 헤더에 각 시도도 나열됩니다.

Python의 LangChain 채팅 모델(`langchain-openai>=1.6.7` 또는 `langchain-anthropic>=1.7.5`)은 헤더를 모델의 실행에 첨부하므로, [추적](observability.md)이 켜져 있으면 같은 세부 정보가 실행의 **Gateway** 섹션에 나타납니다.

## 요청 오류 해결하기

| 상태 또는 증상 | 의미 |
| --- | --- |
| `400 Bad Request` | 요청의 형식이 잘못되었거나, 모델 ID를 사용할 수 없거나 형식이 올바르지 않거나, 요청을 변환할 수 없습니다. |
| `429 Too Many Requests` | 게이트웨이 [속도 제한 정책](llm-gateway-rate-limit-policies.md)이나 업스트림 제공자의 속도 제한에 도달했습니다. |
| `GET /v1/models`에 제공자 접두사가 있는 모델이 나타나지 않음 | 제공자가 구성되지 않았거나 모델 카탈로그를 반환하지 않았을 수 있습니다. |

게이트웨이와 제공자 중 어느 쪽이 오류를 반환했는지 알려면 [응답 메타데이터](#read-response-metadata)의 `outcome`과 `error_source` 필드를 읽으세요.

!!! tip

    `401` 및 `403` 오류는 [인증 오류 해결하기](llm-gateway-authentication.md#fix-authentication-errors)를 참고하세요. `424` 오류는 [제공자 자격 증명 오류 해결하기](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#fix-provider-credential-errors)를 참고하세요.

## 함께 보기

- [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md): 첫 요청을 보내고 트레이스를 확인합니다.
- [게이트웨이 작동 방식](llm-gateway-how-it-works.md): 각 요청에 일어나는 일과 각 리전 및 BYOC에서 사용할 호스트 이름을 알아봅니다.
- [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access): 형식 변환을 우회하고 제공자 네이티브 API를 사용합니다.
- [모델 라우팅](https://docs.langchain.com/langsmith/llm-gateway-fallbacks): 별칭을 정의하고, 트래픽을 분할하고, 백업 모델로 요청을 재시도합니다.
