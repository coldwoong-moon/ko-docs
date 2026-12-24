<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/google/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Gemini

_Docker Agent에서 Gemini 2.5 Flash, Gemini 3.1 Pro 및 기타 Google 모델을 사용합니다._

## 설정

Docker Agent는 다음 환경 변수에서 가장 먼저 찾은 자격 증명을 읽습니다(`pkg/model/provider/gemini/client.go` 참고).

| 변수                    | 용도                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------- |
| `GOOGLE_API_KEY`            | 기본 Gemini API 키.                                                             |
| `GEMINI_API_KEY`            | Gemini API 키의 다른 이름(공식 Google SDK에서도 사용).     |
| `GOOGLE_GENAI_USE_VERTEXAI` | 불리언 플래그(`true` 또는 `1`이면 Vertex AI 활성화). 설정하지 않았거나 비어 있거나 `false`, `0` 또는 잘못된 값이면 활성화되지 않습니다. |
| `GOOGLE_CLOUD_PROJECT`      | `GOOGLE_GENAI_USE_VERTEXAI`가 활성화되었을 때 또는 Vertex AI Model Garden에 사용하는 GCP 프로젝트. |
| `GOOGLE_CLOUD_LOCATION`     | Vertex AI의 GCP 리전(기본값은 SDK 기본값).                             |

`provider_opts.project` 또는 `provider_opts.location`을 명시하면 플래그와 관계없이 Vertex AI가 선택됩니다.

Gemini Developer API에서 `token_key`를 설정한 모델이나 [사용자 지정 제공자](../custom/index.md)는 `GOOGLE_API_KEY` / `GEMINI_API_KEY` 대신 해당 변수에서 키를 읽습니다. Vertex AI 백엔드는 Application Default Credentials를 사용하며 `token_key`를 무시합니다.

```bash
# Gemini Developer API
export GOOGLE_API_KEY="AI..."   # or GEMINI_API_KEY

# Vertex AI (no API key; uses Application Default Credentials)
gcloud auth application-default login
export GOOGLE_GENAI_USE_VERTEXAI=1
export GOOGLE_CLOUD_PROJECT="my-gcp-project"
export GOOGLE_CLOUD_LOCATION="us-central1"
```

## 구성

### 인라인

```yaml
agents:
  root:
    model: google/gemini-3.8-flash
```

### 이름이 지정된 모델

```yaml
models:
  gemini:
    provider: google
    model: gemini-3.8-flash
    temperature: 0.5
```

## 사용 가능한 모델

| 모델                     | 적합한 용도                        |
| -------------------------- | ------------------------------- |
| `gemini-3.1-pro-preview`  | 가장 뛰어난 Gemini 모델       |
| `gemini-3.8-flash`        | 빠르고 효율적이며 균형이 좋음   |
| `gemini-2.5-flash`        | 빠른 추론, 비용 효율적  |
| `gemini-2.5-pro`          | 강력한 추론, 큰 컨텍스트 |

## 생성된 이미지

일부 Gemini 모델(예: `gemini-2.5-flash-image`)은 이미지를 설명하는 데 그치지 않고 응답의 일부로 이미지를 직접 생성하도록 설계되었습니다. 모델의 이미지 출력 기능이 활성화된 것으로 확인되면(`output_capabilities.image` / models.dev 우선순위 규칙은 [출력 기능](../../configuration/models/index.md#output-capabilities) 참고) Docker Agent는 지원되는 Google 환경인 모델 게이트웨이, 직접 Gemini API, Vertex AI에서 이미지 출력을 요청합니다. 조건에 맞는 일반 채팅 요청은 매번 텍스트*와* 이미지 출력을 함께 요청합니다. Vertex AI는 결정적인 가드/조건식 테스트로 검증되며, 실제 이미지 생성 검증은 보류된 상태입니다.

```yaml
models:
  gemini-image:
    provider: google
    model: gemini-2.5-flash-image
```

models.dev에 이미지 출력 지원으로 등재된 모델에서는 `output_capabilities.image`를 생략할 수 있습니다. 사용자 지정 모델이거나 잘못된 카탈로그 데이터를 재정의하려면 명시적으로 설정하세요. 모델 이름으로 기능을 추측하는 일은 없습니다.

세션 제목 요청과 압축 요청은 이미지 응답 모달리티를 생략하며, 이미지 출력이 가능한 모델에서도 가드를 우회합니다. 이 요청들이 TEXT 전용 출력을 명시적으로 강제하지는 않습니다. 사용자 지정 함수 도구나 구조화된 출력이 포함된 일반 이미지 출력 요청은 요청을 보내기 전에 로컬에서 거부됩니다. Google Search, Maps, 코드 실행 내장 도구는 계속 사용할 수 있습니다. 사용자 지정 도구가 충돌하면 Docker Agent는 models.dev의 `tool_call` 기능 정보를 사용하여 모델이 도구를 전혀 호출할 수 없는지, 아니면 이미지 출력 요청이 아닐 때만 도구를 지원하는지를 명확히 알려 줍니다. 카탈로그 데이터를 알 수 없으면 보수적인 일반 메시지를 유지합니다.

알아 두어야 할 제공자 측 동작은 다음과 같습니다.

- **이미지 형식은 제공자가 결정합니다**(보통 PNG). `.gif`나 `.svg` 파일 이름을 요청해도 트랜스코딩은 일어나지 않으며, 저장된 파일의 확장자는 실제로 반환된 데이터에 맞게 수정됩니다.
- **이미지 생성은 보장되지 않습니다.** 올바르게 구성된 이미지 모델이라도 텍스트로만 답하고 이미지를 생성하지 않을 수 있습니다. 이는 제공자의 동작이므로 프롬프트를 바꾸어 쓰거나 반복하세요. 텍스트만으로 응답이 끝나면 Docker Agent가 문구에 기반한 치명적이지 않은 경고를 턴에 추가할 수 있습니다. 정확한 검사 방식과 한계는 [생성된 미디어](../../features/tui/index.md#generated-media)를 참고하세요.

Docker Agent는 반환된 각 이미지를 세션 작업 공간에 저장하고, 이식 가능한 사본을 세션 데이터베이스에 보관하며, TUI에 표시하려고 시도합니다. 영속성과 이식성은 [생성된 미디어 파일](../../features/sessions/index.md#generated-media-files)을, 파일 이름 지정, 충돌 처리, 렌더링은 [생성된 미디어](../../features/tui/index.md#generated-media)를 참고하세요.

## 사고 예산

Gemini는 모델 버전에 따라 두 가지 방식을 지원합니다.

!!! warning "Warning"

    **서로 다른 thinking 형식**

    Gemini 2.5는 **토큰 기반** 예산(정수)을 사용합니다. Gemini 3은 **수준 기반** 예산(`low`, `high` 같은 문자열)을 사용합니다. 모델 버전에 맞는 형식을 사용해야 합니다.

### Gemini 2.5(토큰 기반)

```yaml
models:
  gemini-no-thinking:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: 0 # disable thinking

  gemini-dynamic:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: -1 # dynamic (model decides) — default

  gemini-fixed:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: 8192 # fixed token budget
```

### Gemini 3(수준 기반)

```yaml
models:
  gemini-pro:
    provider: google
    model: gemini-3.1-pro-preview
    thinking_budget: high # default for Pro: low | high

  gemini-flash:
    provider: google
    model: gemini-3.8-flash
    thinking_budget: medium # default for Flash: minimal | low | medium | high
```

## 내장 도구(그라운딩)

Gemini 모델은 생성 중에 모델이 Google Search, Google Maps, 공개 URL에 액세스하거나 코드를 직접 실행할 수 있게 하는 내장 도구를 지원합니다. `provider_opts`로 활성화합니다.

```yaml
models:
  gemini-grounded:
    provider: google
    model: gemini-2.5-flash
    provider_opts:
      google_search: true
      google_maps: true
      code_execution: true
```

| 옵션           | 설명                                          |
| ---------------- | ---------------------------------------------------- |
| `google_search`  | 최신 정보를 위한 Google Search 그라운딩 활성화  |
| `google_maps`    | 위치 질의를 위한 Google Maps 그라운딩 활성화   |
| `code_execution` | 계산을 위한 서버 측 코드 실행 활성화  |
| `url_context`    | 프롬프트에 제공된 공개 URL을 Gemini가 읽도록 허용   |

### URL 컨텍스트

`url_context`를 활성화하면 별도의 페치 도구 없이 Gemini가 프롬프트에 제공된 링크를 읽을 수 있습니다.

```yaml
models:
  reader:
    provider: google
    model: gemini-3.8-flash
    provider_opts:
      url_context: true
      google_search: true # Optional: discover sources as well as read links
```

그런 다음 예를 들어 `Summarize https://docs.docker.com/ai/docker-agent/`라고 요청하세요. Google이 자사 서버에서 콘텐츠를 가져오므로 로컬 파일, 사설 네트워크 URL, 브라우저 인증이 필요한 페이지는 읽을 수 없습니다. 이 옵션은 직접 켜야 하며, 문자열 `"true"`가 아니라 YAML 불리언을 받습니다.

Docker Agent는 Gemini Developer API, 모델 게이트웨이, 네이티브 Gemini Vertex AI 경로에서 이 도구를 전달합니다. 모델, 백엔드, 리전, 도구 조합의 지원 여부는 여전히 Google과 게이트웨이에 달려 있습니다. 지원되는 모델에서는 Google Search와 함께 사용할 수 있습니다. 내장 도구와 사용자 지정 함수 도구를 섞어 쓰는 기능은 현재 Go SDK가 Gemini Developer API 경로(해당 API로 전달하는 게이트웨이 포함)에서만 허용하고 Vertex AI에서는 허용하지 않는 플래그를 사용합니다. 이 도구는 범용 브라우저가 아니며, 인증된 요청에서 로컬 페치 도구를 대신할 수도 없습니다.

지원되는 콘텐츠 유형, 제한, 모델은 Google의 [URL 컨텍스트 가이드](https://ai.google.dev/gemini-api/docs/url-context)를, 완전한 에이전트 예시는 [`examples/gemini_url_context.yaml`](https://github.com/docker/docker-agent/blob/main/examples/gemini_url_context.yaml)을 참고하세요.

## 임베딩

Gemini 임베딩 모델은 [RAG](../../tools/rag/index.md)의 `chunked-embeddings` 및 `semantic-embeddings` 전략에 사용할 수 있습니다. 텍스트는 Gemini API(`batchEmbedContents`) 또는 Vertex AI를 통해 네이티브로 임베딩되며, 벡터는 입력 순서대로 반환됩니다. Vertex AI에서 Gemini Embedding 2 모델은 요청당 입력을 하나만 받으므로, 배치는 텍스트를 한 번에 하나씩 전송합니다.

```yaml
models:
  gemini-embed:
    provider: google
    model: gemini-embedding-2
    provider_opts:
      output_dimensionality: 768   # optional; defaults to the model's native size

rag:
  docs:
    docs: [./docs]
    strategies:
      - type: chunked-embeddings
        embedding_model: gemini-embed
        database: ./docs.db
        vector_dimensions: 768       # must match output_dimensionality (or the native size)
```

| 옵션                  | 설명                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `output_dimensionality` | 양의 정수. 이를 지원하는 모델(Matryoshka)에서 벡터를 이 크기로 자릅니다. 네이티브 크기를 사용하려면 생략합니다. |

`gemini-embedding-001`도 같은 방식으로 작동합니다. 모델이 다르거나 `output_dimensionality` 값이 다르면 벡터가 서로 다른 벡터 공간에 놓이므로, 둘 중 하나를 변경한 후에는 인덱스를 다시 빌드하세요.

텍스트만 임베딩되며 `task_type`은 전송되지 않습니다. 질의와 문서는 자동 작업 접두사 없이 하나의 벡터 공간을 공유하며, `task_type`을 거부하는 Gemini Embedding 2에서도 같은 구성이 작동합니다. Gemini Developer API는 임베딩의 토큰 사용량을 보고하지 않으므로 RAG 비용 통계는 0으로 유지됩니다. Vertex AI의 입력별 토큰 통계가 있으면 입력 토큰 수에 합산됩니다.

## 서비스 티어

`provider_opts.service_tier`를 설정하여 Gemini API의 [Flex](https://ai.google.dev/gemini-api/docs/flex-inference) 또는 [Priority](https://ai.google.dev/gemini-api/docs/priority-inference) 추론 티어를 선택합니다.

```yaml
models:
  gemini-flex:
    provider: google
    model: gemini-2.5-flash
    provider_opts:
      service_tier: flex
```

| 티어       | 설명                                                                 |
| ---------- | --------------------------------------------------------------------------- |
| `flex`     | 할인된 대기열 처리. 모델이 응답하기 전에 요청이 대기할 수 있습니다. |
| `standard` | 기본 티어. 옵션을 생략한 것과 같습니다.                              |
| `priority` | 더 빠르고 일관된 처리를 위한 프리미엄 가격.                     |

이 값은 Gemini Developer API, Vertex AI, Docker 모델 게이트웨이에서 모든 `generateContent` 요청의 최상위 `serviceTier`로 변경 없이 전달되며, 엔드포인트가 이를 지원해야 합니다. 리랭킹, 제목 생성, 압축을 포함하여 구성된 모델을 사용하는 모든 요청에 적용됩니다. 다른 값은 그대로 전달되어 API가 유효성을 검사합니다. 생략하거나 비워 두면 `serviceTier`가 전송되지 않으므로 API의 기본 동작이 바뀌지 않습니다. 문자열이 아닌 값은 무시됩니다. [Vertex AI Model Garden](#vertex-ai-model-garden) 모델은 이 옵션을 사용하지 않습니다.

Flex 요청은 첫 바이트가 도착하기까지 Google의 대기열에 최대 15분 동안 머무를 수 있습니다. Docker Agent는 보통 5분 동안 응답이 없는 스트림을 멈춘 것으로 간주하지만, `service_tier: flex`를 설정한 `google` 모델에서는 대신 15분을 기다립니다. 다른 티어와 제공자는 5분 제한을 유지합니다. 속도 제한(`429`) 및 과부하(`503`) 응답은 다른 Gemini 요청과 마찬가지로 재시도됩니다. Docker Agent가 사용자를 대신하여 요청을 다른 티어로 올리는 일은 없습니다.

!!! warning "Warning"

    Docker Agent의 비용 추정치는 `service_tier`에 따라 조정되지 않습니다. 카탈로그의 표준 가격을 사용하므로 `flex` 요금은 실제보다 높게, `priority` 요금은 실제보다 낮게 추정됩니다. 모델의 [`cost` 재정의](../../configuration/models/index.md#custom-token-pricing)를 사용 중인 티어에 해당하는 입력, 출력, 캐시 토큰 요율로 설정하세요.

완전한 예시는 [`examples/gemini_service_tier.yaml`](https://github.com/docker/docker-agent/blob/main/examples/gemini_service_tier.yaml)을 참고하세요.

## Vertex AI Model Garden

`google` 제공자를 통해 Google Cloud의 [Vertex AI Model Garden](https://cloud.google.com/vertex-ai/generative-ai/docs/partner-models/use-partner-models)에서 호스팅되는 Gemini 이외의 모델(예: Claude, Llama)을 사용할 수 있습니다. `provider_opts`에 `publisher`를 지정하면 요청이 Gemini SDK 대신 적절한 Vertex AI 엔드포인트로 라우팅됩니다.

- **Anthropic Claude**(`publisher: anthropic`)는 Anthropic 네이티브 `:rawPredict` / `:streamRawPredict` 엔드포인트를 사용합니다. Vertex AI의 Claude 모델은 OpenAI `/chat/completions` 경로를 지원하지 않습니다.
- **기타 게시자**(예: `meta`, `mistral`)는 Vertex AI의 OpenAI 호환 `/chat/completions` 엔드포인트를 사용합니다.

Claude의 경우 SDK는 모델을 URL에, `anthropic_version`을 요청 본문에 넣습니다. 요청은 ADC OAuth로 인증됩니다. `token_key`는 ADC를 대체하지 않으며, 클라이언트는 상속된 Anthropic `X-Api-Key` 헤더를 모두 지웁니다.

`native_compaction`과 `cache_diagnostics`는 현재 Vertex 클라이언트에서 거부됩니다. Anthropic 문서에는 온디맨드 압축에 대한 Google Cloud 베타 지원이 나와 있지만, 해당 서비스 기능은 여기에 **통합되어 있지 않습니다**. 구조화된 출력에도 명시적인 조직 정책 허용이 필요합니다. Mythos 5/5.1은 제한적 액세스로 발표되었지만 2026-10-13 감사 시점에 전용 Google 카드가 없었습니다. 이것이 사용할 수 없다는 증거도, 계정에 사용 권한이 있다는 증거도 되지는 않습니다. 모델 ID, 근거, 정책 전제 조건은 [Claude 액세스 경로](../anthropic/index.md#claude-access-paths)를 참고하세요.

제목, 샘플링, 압축용 복제본은 선택된 Model Garden 전송 방식을 유지합니다. Claude 요청은 모델을 URL에, `anthropic_version: vertex-2023-10-16`을 본문에 담아 Anthropic 네이티브 Vertex 엔드포인트를 계속 사용합니다. 프로젝트, 위치, 리전/글로벌 호스트 선택, Google OAuth 인증은 복제 후에도 유지됩니다. 복제본이 직접 Claude API로 전환하거나 그 API 키를 전송하는 일은 없습니다.

### 인증

Vertex AI는 Google Cloud Application Default Credentials(ADC)를 사용합니다. 다음과 같이 인증되어 있는지 확인하세요.

```bash
gcloud auth application-default login
```

Go로 임베드하는 경우에는 대신 `vertexai.NewClientWithTokenSource` 또는 `options.WithTokenSource`를 통해 요청 컨텍스트 토큰 소스를 제공할 수 있습니다. `token_key`와 달리 이 소스는 자격 증명 파일 및 메타데이터 조회를 포함하여 ADC를 대체하며, 복제본 전체에서 유지됩니다. HTTP 전송 래퍼는 두 인증 경로 모두에서 유지되며, ADC는 래핑된 전송 바깥에서 여전히 OAuth 인가를 적용합니다.

### 구성

해당 모델의 공급업체 문서에 나온 위치를 사용하세요. Anthropic은 Sonnet 4.6보다 새로운 모델에 글로벌 또는 멀티 리전 엔드포인트를 지정하므로, 이전 모델의 단일 리전 예시를 재사용하지 마세요.

```yaml
models:
  claude-on-vertex:
    provider: google
    model: claude-sonnet-5
    provider_opts:
      project: my-gcp-project       # GCP project ID (or set GOOGLE_CLOUD_PROJECT)
      location: global              # Use a location supported by this model (or GOOGLE_CLOUD_LOCATION)
      publisher: anthropic           # Model publisher (anthropic, meta, etc.)
```

| 옵션      | 설명                                                                          |
| ----------- | ------------------------------------------------------------------------------------ |
| `project`   | GCP 프로젝트 ID. 없으면 `GOOGLE_CLOUD_PROJECT` 환경 변수를 사용                         |
| `location`  | 모델이 지원하는 위치(글로벌, 멀티 리전 또는 리전). 없으면 `GOOGLE_CLOUD_LOCATION`을 사용 |
| `publisher`  | 모델 게시자(예: `anthropic`, `meta`, `mistral`). `google`이면 안 됨          |

!!! note "Note"

    **Vertex AI의 Gemini 모델**

    `publisher: google`로 설정하거나 `publisher`를 생략하면 네이티브 Gemini SDK 경로를 사용합니다. Model Garden 엔드포인트는 Google 이외의 게시자에만 사용됩니다.
