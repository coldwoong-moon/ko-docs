<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-direct-model-access | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 직접 모델 접근

게이트웨이 표준화 계층을 사용하지 않고 제공자별 LLM Gateway 경로를 통해 제공자 API에 직접 접근합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

직접 모델 접근은 요청이나 응답을 변환하지 않고 제공자별 게이트웨이 경로를 통해 제공자 API를 노출합니다. 게이트웨이는 각 요청을 인증하고 제공자 자격 증명을 제공합니다.

채팅, 임베딩, Gemini 캐시 생성 같은 모델 호출은 게이트웨이 정책도 거치며 트레이스에 나타납니다. 모델 목록 조회, 파일 및 배치 작업, Gemini 캐시 읽기와 업데이트, [Gemini Decisions](llm-gateway-decision-models.md#use-gemini-decisions)를 비롯한 그 밖의 지원되는 라우트는 제공자로 그대로 전달됩니다. 패스스루 요청에도 게이트웨이 인증이 필요하지만, 게이트웨이는 이 요청에 정책을 적용하거나 토큰 사용량을 기록하거나 LangSmith 트레이스를 생성하지 않습니다. 게이트웨이가 지원하지 않는 경로는 `501`을 반환합니다.

직접 모델 접근은 [LangChain과 Deep Agents](#configure-langchain-and-deep-agents)가 기본적으로 사용하는 경로입니다. 다른 클라이언트에서는 제공자의 네이티브 요청 및 응답 동작이 필요할 때 사용하세요. 하나의 API 형식으로 여러 제공자의 모델을 호출하려면 대신 [표준 엔드포인트](llm-gateway-api-formats.md)를 사용하세요.

## 제공자 경로 선택하기

[리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway) 기본 URL 뒤에 제공자 경로를 붙이세요. 예를 들어 GCP EU에서 Anthropic에 직접 접근하려면 `https://eu.gateway.smith.langchain.com/anthropic`을 사용합니다.

| 제공자 | 게이트웨이 경로 |
| --- | --- |
| Anthropic | `/anthropic` |
| AWS Bedrock | `/bedrock` |
| Azure Foundry | `/azure` |
| Baseten | `/baseten` |
| DeepSeek | `/deepseek` |
| Fireworks | `/fireworks` |
| Google Gemini | `/gemini` |
| Gemini Enterprise Agent Platform(Vertex AI) | `/vertex` |
| Groq | `/groq` |
| Mistral | `/mistral` |
| OpenAI | `/openai` |
| ScaleDown | `/scaledown` |
| TypeSafe | `/typesafe` |
| xAI | `/xai` |

각 경로는 호출자의 워크스페이스에 저장된 제공자 키를 사용합니다. 시크릿 이름은 [제공자 인증](llm-gateway-provider-authentication.md#add-a-provider-key)을 참고하세요.

[Gateway Credits 모델](llm-gateway-credits.md)은 제공자별 경로가 아니라 표준 엔드포인트를 사용합니다. 이 호스팅 모델에는 자체 제공자 시크릿이 필요하지 않습니다.

## 제공자 SDK 구성하기

각 제공자 SDK의 기본 URL을 해당 직접 게이트웨이 경로로 설정하고, 제공자 API 키로 LangSmith API 키를 사용하세요.

```bash
export LANGSMITH_API_KEY="lsv2_..._....cbed3e"
export BASE_URL="https://gateway.smith.langchain.com"

export ANTHROPIC_BASE_URL="$BASE_URL/anthropic"
export OPENAI_BASE_URL="$BASE_URL/openai/v1"
export GOOGLE_GEMINI_BASE_URL="$BASE_URL/gemini"

export ANTHROPIC_API_KEY="$LANGSMITH_API_KEY"
export OPENAI_API_KEY="$LANGSMITH_API_KEY"
export GEMINI_API_KEY="$LANGSMITH_API_KEY"
export GOOGLE_API_KEY="$LANGSMITH_API_KEY"
```

게이트웨이는 워크스페이스 제공자 시크릿에서 실제 제공자 키를 가져오므로 제공자 키를 로컬에 저장할 필요가 없습니다.

=== "OpenAI SDK"

    ```python
    import os

    from openai import OpenAI

    client = OpenAI(
        base_url=os.environ["OPENAI_BASE_URL"],
        api_key=os.environ["LANGSMITH_API_KEY"],
    )
    response = client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[{"role": "user", "content": "ping"}],
    )
    print(response.choices[0].message.content)
    ```

=== "Anthropic SDK"

    ```python
    import os

    import anthropic

    client = anthropic.Anthropic(
        base_url=os.environ["ANTHROPIC_BASE_URL"],
        api_key=os.environ["LANGSMITH_API_KEY"],
    )
    message = client.messages.create(
        model="claude-opus-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": "ping"}],
    )
    print(message.content[0].text)
    ```

직접 경로는 제공자 접두사 없이 제공자의 네이티브 모델 이름을 사용합니다.

## 네이티브 Chat Completions 엔드포인트 호출하기

DeepSeek, Groq, Mistral 경로는 Chat Completions 요청만 받습니다. 제공자의 모델 ID를 접두사 없이 사용하세요.

| 제공자 | Chat Completions 엔드포인트 |
| --- | --- |
| DeepSeek | `POST /deepseek/v1/chat/completions` |
| Groq | `POST /groq/v1/chat/completions` 또는 `POST /groq/openai/v1/chat/completions` |
| Mistral | `POST /mistral/v1/chat/completions` |

Groq SDK는 기본 URL 뒤에 `/openai/v1`을 붙이므로 SDK의 기본 URL을 `/groq` 경로로 설정하세요.

해당하는 [제공자 키](llm-gateway-provider-authentication.md#add-a-provider-key)를 워크스페이스에 추가하세요. 이 요청은 게이트웨이 정책을 거치며 트레이스에 나타납니다.

## 네이티브 Gemini API 호출하기

네이티브 Gemini 생성에는 `POST /gemini/v1/models/{model}:generateContent` 또는 `POST /gemini/v1beta/models/{model}:generateContent`를 사용하세요. 두 버전 모두 `streamGenerateContent` 액션도 받습니다. [`GOOGLE_API_KEY`를 워크스페이스 시크릿으로](llm-gateway-provider-authentication.md#add-a-provider-key) 설정하세요. 게이트웨이에는 LangSmith API 키로 인증하세요.

### 명시적 컨텍스트 캐싱 사용하기

명시적 컨텍스트 캐싱은 이후 요청에서 재사용할 수 있도록 컨텍스트를 Gemini에 저장합니다. `POST /gemini/v1beta/cachedContents`로 캐시를 만드세요. 같은 모델에 대한 `generateContent` 요청의 `cachedContent`에 반환된 캐시 이름을 전달하세요. 캐시는 캐시를 만든 모델에서만 동작하므로, 캐시를 참조하는 요청은 [모델 라우트](llm-gateway-fallbacks.md)의 다른 모델로 폴백하지 않습니다.

캐시 생성은 게이트웨이 정책을 거치며 트레이스에 나타납니다. 적용되는 [데이터 보호 정책](llm-gateway-data-policy.md)이 감지를 활성화하면, 게이트웨이가 저장된 콘텐츠를 일관되게 삭제 처리할 수 없으므로 캐시 생성은 `501`을 반환합니다. 캐시에 대한 목록 조회, 가져오기, 업데이트, 삭제 요청은 워크스페이스 키를 사용하여 Google로 그대로 전달됩니다. 게이트웨이는 이 작업에 정책을 적용하거나 LangSmith 트레이스를 생성하지 않습니다.

## Gemini Enterprise Agent Platform에서 OpenAI 모델 호출하기

Gemini Enterprise Agent Platform은 GPT 6.3 Astra와 GPT 6.2 Sol 같은 [OpenAI 파트너 모델](https://docs.cloud.google.com/gemini/platform/models/partner-models/openai)을 OpenAI Responses API를 통해서만 제공합니다. 이 요청은 `POST /vertex/v1/responses`로 보내세요. 게이트웨이는 다른 `/vertex` 요청과 같은 [Gemini Enterprise Agent Platform 자격 증명](llm-gateway-provider-authentication.md#configure-gemini-enterprise-agent-platform)을 사용하여 Google Cloud 프로젝트의 `openai` 게시자로 요청을 전달합니다.

요청을 보내기 전에 다음을 수행하세요.

- Google Cloud 계정 팀을 통해 접근 권한을 신청합니다. OpenAI가 각 신청을 검토합니다. 그런 다음 Google Cloud Marketplace에서 모델을 구매하고, 게이트웨이가 호출하는 프로젝트의 [Model Garden](https://docs.cloud.google.com/gemini/platform/models/partner-models/enable-partner-models)에서 모델을 활성화합니다. Google의 [사전 요구 사항](https://docs.cloud.google.com/gemini/platform/models/partner-models/openai/responses#before-you-begin)에도 필요한 API, IAM 역할, 조직 정책이 나와 있습니다.
- 위치를 기본값인 `global`로 유지하거나 `us`로 설정합니다. 위치는 [워크로드 아이덴티티](llm-gateway-provider-authentication.md#use-workload-identity-federation)를 사용하면 `VERTEX_WIF_LOCATION`이고, 그렇지 않으면 `VERTEX_LOCATION`입니다. Google은 이 엔드포인트에서만 OpenAI 모델용 Responses API를 제공하므로 다른 위치를 사용하는 요청은 `400`을 반환합니다.
- 워크스페이스에 워크로드 아이덴티티와 서비스 계정 키가 모두 있으면, 실패한 토큰 교환은 [키로 폴백](llm-gateway-provider-authentication.md#understand-which-credential-the-gateway-uses)하여 `VERTEX_LOCATION`의 `VERTEX_PROJECT`를 호출합니다. 두 프로젝트 모두에서 모델을 활성화하고 두 위치를 모두 `global` 또는 `us`로 설정합니다.

`gpt-6.2-sol`처럼 접두사 없는 모델 ID를 사용하세요. 게이트웨이는 요청을 변환하거나 모델 ID를 다시 쓰지 않습니다. 다만 적용되는 [데이터 보호 정책](llm-gateway-data-policy.md#how-redaction-works)은 요청이 Google에 도달하기 전에 콘텐츠를 삭제 처리할 수 있습니다.

```bash
curl https://gateway.smith.langchain.com/vertex/v1/responses \
  --header "Authorization: Bearer $LANGSMITH_API_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "model": "gpt-6.2-sol",
    "input": "ping",
    "store": false
  }'
```

`"store": false`를 설정하면 요청이 상태 비저장이 됩니다. 이 설정은 Google의 [데이터 무보존(zero data retention)](https://docs.cloud.google.com/gemini/platform/models/partner-models/openai#zero-data-retention)을 활성화하지 않으며, LangSmith가 트레이스에 저장하는 내용도 바꾸지 않습니다. 트레이스에 저장하는 내용은 [데이터 정책](llm-gateway-data-policy.md#store-trace-content)이 제어합니다.

서버 전송 이벤트를 받으려면 `"stream": true`를 설정하세요. Google은 이 모델에 대해 백그라운드 모드, 스트림 재개, 입력 토큰 계산, 그리고 웹 검색과 코드 인터프리터 같은 호스팅 도구를 지원하지 않습니다. 전체 목록은 Google의 [OpenAI 모델 기능 제공 여부](https://docs.cloud.google.com/gemini/platform/models/partner-models/openai#feature-availability)를 참고하세요.

이 요청은 게이트웨이 정책을 거치며 트레이스에 나타납니다.

## 임베딩 만들기

게이트웨이는 임베딩 요청을 직접 경로를 통해 OpenAI, Azure Foundry, Gemini Enterprise Agent Platform으로 라우팅합니다. 이 경로를 사용하면 다른 게이트웨이 요청과 같은 워크스페이스 자격 증명, 정책, 추적으로 벡터를 생성할 수 있습니다. [표준 엔드포인트](llm-gateway-api-formats.md)는 임베딩 요청을 받지 않습니다.

요청을 보내기 전에 제공자의 [워크스페이스 자격 증명](llm-gateway-provider-authentication.md#add-a-provider-key)을 구성하세요. 게이트웨이에는 제공자 키가 아니라 LangSmith API 키로 인증하세요. 예시에서는 US Cloud 호스트 이름을 사용합니다. 다른 리전을 사용하려면 [리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway) 호스트 이름으로 바꾸세요.

| 제공자 | 임베딩 엔드포인트 | 요청 형식 |
| --- | --- | --- |
| OpenAI | `POST /openai/v1/embeddings` | `model`과 `input`. |
| Azure Foundry | `POST /azure/v1/embeddings` | `model`(배포 이름)과 `input`. |
| Gemini Enterprise Agent Platform | `POST /vertex/v1/publishers/google/models/{model}:embedContent` | `content.parts`. |
| Gemini Enterprise Agent Platform | `POST /vertex/v1/publishers/google/models/{model}:batchEmbedContents` | 각각 `content.parts`를 포함하는 `requests`. |
| Gemini Enterprise Agent Platform | `POST /vertex/v1/publishers/google/models/{model}:predict` | 각각 `content`를 포함하는 `instances`. `gemini-embedding-*` 모델만 지원합니다. |

### OpenAI 또는 Azure Foundry 호출하기

OpenAI의 경우 `model`을 `openai/` 접두사 없는 임베딩 모델 ID로 설정하세요. Azure Foundry의 경우 기반 모델 ID가 아니라 [구성된 Foundry 리소스](llm-gateway-provider-authentication.md#configure-azure-foundry)의 배포 이름을 사용하세요.

=== "OpenAI"

    ```bash
    curl https://gateway.smith.langchain.com/openai/v1/embeddings \
      --header "Authorization: Bearer $LANGSMITH_API_KEY" \
      --header "Content-Type: application/json" \
      --data '{
        "model": "text-embedding-3-small",
        "input": "The quick brown fox"
      }'
    ```

=== "Azure Foundry"

    ```bash
    curl https://gateway.smith.langchain.com/azure/v1/embeddings \
      --header "Authorization: Bearer $LANGSMITH_API_KEY" \
      --header "Content-Type: application/json" \
      --data '{
        "model": "<deployment-name>",
        "input": "The quick brown fox"
      }'
    ```

두 엔드포인트 모두 `data[].embedding`에 벡터가 담긴 제공자의 OpenAI 형식 임베딩 응답을 반환합니다.

### Gemini Enterprise Agent Platform 호출하기

Gemini Enterprise Agent Platform은 Google의 네이티브 요청 및 응답 형식을 사용합니다.

표의 짧은 경로는 [Gemini Enterprise Agent Platform 자격 증명과 워크스페이스 시크릿](llm-gateway-provider-authentication.md#configure-gemini-enterprise-agent-platform)의 프로젝트와 위치를 사용합니다. 경로에 직접 지정할 수도 있습니다: `/vertex/v1/projects/{project}/locations/{location}/publishers/google/models/{model}:{action}`. 게이트웨이는 `v1beta`와 `v1beta1`에서도 같은 경로 형태를 받습니다.

=== "단일 임베딩"

    ```bash
    curl https://gateway.smith.langchain.com/vertex/v1/publishers/google/models/gemini-embedding-2:embedContent \
      --header "Authorization: Bearer $LANGSMITH_API_KEY" \
      --header "Content-Type: application/json" \
      --data '{
        "content": {"parts": [{"text": "The quick brown fox"}]}
      }'
    ```

=== "배치 임베딩"

    ```bash
    curl https://gateway.smith.langchain.com/vertex/v1/publishers/google/models/gemini-embedding-2:batchEmbedContents \
      --header "Authorization: Bearer $LANGSMITH_API_KEY" \
      --header "Content-Type: application/json" \
      --data '{
        "requests": [
          {"content": {"parts": [{"text": "Name 5 colors"}]}},
          {"content": {"parts": [{"text": "Name 5 animals"}]}}
        ]
      }'
    ```

=== "Predict 임베딩"

    ```bash
    curl "https://gateway.smith.langchain.com/vertex/v1/projects/<project-id>/locations/us-central1/publishers/google/models/gemini-embedding-001:predict" \
      --header "Authorization: Bearer $LANGSMITH_API_KEY" \
      --header "Content-Type: application/json" \
      --data '{
        "instances": [{"content": "The quick brown fox"}]
      }'
    ```

`:predict` 예시의 `<project-id>`를 Google Cloud 프로젝트 ID로 바꾸세요. 모델을 사용할 수 있는 위치를 선택하세요. `:predict` 라우트는 `gemini-embedding-`으로 시작하는 모델 ID만 받습니다. `text-embedding-*`, `text-multilingual-embedding-*`, `multimodalembedding@001`을 포함한 다른 모델은 `501`을 반환합니다.

벡터는 `embedContent`의 경우 `embedding.values`에서, `batchEmbedContents`의 경우 `embeddings[].values`에서, `predict`의 경우 `predictions[].embeddings.values`에서 읽으세요.

### LangChain 임베딩 사용하기

직접 게이트웨이 기본 URL과 LangSmith API 키로 [OpenAIEmbeddings](https://docs.langchain.com/oss/python/integrations/embeddings/openai)를 명시적으로 구성하세요.

```python
import os

from langchain_openai import OpenAIEmbeddings

embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small",
    base_url="https://gateway.smith.langchain.com/openai/v1",
    api_key=os.environ["LANGSMITH_API_KEY"],
)
vector = embeddings.embed_query("The quick brown fox")
```

다음 절에서 설명하는 채팅 모델용 `LANGSMITH_GATEWAY` 설정은 임베딩 클라이언트의 기본 URL 구성을 대신하지 않습니다.

### 사용량 추적 및 정책 적용하기

임베딩 요청은 게이트웨이 정책을 거치며 [게이트웨이 트레이스](llm-gateway-traces.md)에 LLM 실행으로 나타납니다. 토큰 사용량은 제공자 응답에서 가져옵니다. 임베딩 요청은 [폴백 체인](llm-gateway-fallbacks.md)을 사용하지 않습니다.

모델과 일치하는 가격 항목이 없으면 임베딩 비용을 추적할 수 있도록 [모델 가격을 추가](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)하세요.

## LangChain과 Deep Agents 구성하기

[LangChain](https://docs.langchain.com/oss/python/langchain/overview) 채팅 모델과 [Deep Agents Code](https://docs.langchain.com/oss/python/deepagents/code/overview)를 포함한 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)는 `LANGSMITH_GATEWAY` 환경 변수를 통해 이 제공자 경로에 도달합니다.

```bash
export LANGSMITH_API_KEY="lsv2_..."
export LANGSMITH_GATEWAY="true"
```

Deep Agents Code에는 `LANGSMITH_GATEWAY_API_KEY`도 필요합니다. 같은 키로 설정하세요.

```bash
export LANGSMITH_GATEWAY_API_KEY="$LANGSMITH_API_KEY"
```

!!! note

    `LANGSMITH_GATEWAY` 지원에는 다음과 같은 최소 Python 패키지 버전이 필요합니다. `langchain-anthropic>=1.5.1`, `langchain-baseten>=0.2.3`, `langchain-fireworks>=1.5.1`, `langchain-google-genai>=4.3.2`, `langchain-openai>=1.4.1`.

지원되는 각 통합은 자체 제공자 경로를 덧붙이므로 `ChatAnthropic`은 `https://gateway.smith.langchain.com/anthropic`을 호출하고 `ChatOpenAI`는 `https://gateway.smith.langchain.com/openai/v1`을 호출합니다. 대신 표준 엔드포인트를 통해 요청을 라우팅하려면 [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md#send-a-request-from-your-code)를 참고하세요.

네이티브 Anthropic Messages 형식과 해당 캐시 제어를 유지하려면 `LANGSMITH_GATEWAY`와 함께 `anthropic:` 모델 문자열을 사용하세요. 대신 표준 Responses 엔드포인트를 사용하려면 [프롬프트 캐싱 사용하기](llm-gateway-api-formats.md#use-prompt-caching)를 참고하세요.

## 함께 보기

- [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md): 표준 API를 사용하여 여러 제공자의 모델을 호출합니다.
- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 제공자 시크릿과 접근 권한을 구성합니다.
- [LLM Gateway 트레이스 보기](llm-gateway-traces.md): 게이트웨이 트레이스가 나타나는 위치와 볼 수 있는 사람을 확인합니다.
