<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/openai/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI

_Docker Agent에서 GPT-5.6, GPT-4o, GPT-4.1 및 기타 OpenAI 모델을 사용합니다._

## 설정

```bash
# Set your API key
export OPENAI_API_KEY="sk-..."
```

!!! tip "Tip"

    API 키가 없다면 [`chatgpt` 제공자](../chatgpt/index.md)를 통해 ChatGPT Plus/Pro/Business 구독을 대신 사용할 수 있습니다. `docker agent setup`으로 한 번 로그인하세요(chatgpt 선택).

## 구성

### 인라인

```yaml
agents:
  root:
    model: openai/gpt-5.6
```

### 이름이 지정된 모델

```yaml
models:
  gpt:
    provider: openai
    model: gpt-5.6
    max_tokens: 4000
```

## 사용 가능한 모델

| 모델            | 적합한 용도                                             |
| ---------------- | ----------------------------------------------------- |
| `gpt-5.6`         | `gpt-5.6-sol`의 별칭. 플래그십 모델을 따라감    |
| `gpt-5.6-sol`     | 가장 뛰어난 프런티어 모델, 복잡한 추론       |
| `gpt-5.6-terra`   | 일상적인 주력 모델. `-mini` 티어의 후속     |
| `gpt-5.6-luna`    | 대량 처리, 비용 효율적. `-nano` 티어의 후속 |
| `gpt-4.1`         | 이전 세대 플래그십                          |
| `gpt-4.1-mini`    | 빠르고 비용 효율적인 이전 세대 모델        |
| `gpt-4o`          | 멀티모달, 균형 잡힌 성능                      |
| `gpt-4o-mini`     | 가장 저렴하고 단순한 작업에 빠름                       |

GPT-5.6부터 OpenAI는 `-mini`/`-nano` 크기 티어의 이름을 `-terra`/`-luna`로 변경했습니다(`-sol`은 이전에 접미사가 없던 프런티어 티어를 나타냅니다).

더 많은 모델 이름은 [modelnames.ai](https://modelnames.ai/) 또는 [공식 OpenAI 문서](https://platform.openai.com/docs/models)에서 찾을 수 있습니다.

## 서비스 티어(Fast 및 Ultrafast 모드)

`provider_opts.service_tier`를 설정하여 OpenAI의 [Fast 모드](https://developers.openai.com/api/docs/guides/fast-mode)를 요청합니다.

```yaml
models:
  fast-gpt:
    provider: openai
    model: gpt-5.6
    provider_opts:
      service_tier: fast
```

OpenAI는 Fast 모드에 `priority`도 허용합니다. 지원되는 모델에서 추론 강도를 낮추지 않고 프리미엄 가격으로 더 빠르게 처리합니다. 이는 `thinking_budget`과 무관하며, 제목 생성과 압축 같은 내부 호출을 포함하여 구성된 모델을 사용하는 모든 요청에 적용됩니다.

이 값은 SSE와 WebSocket 어느 쪽에서든 Chat Completions(리랭킹 포함) 및 Responses 요청에 변경 없이 전달됩니다. 이러한 API를 사용하는 OpenAI 호환 제공자에도 설정된 옵션이 전달되며, 엔드포인트가 이를 지원해야 합니다. `auto`, `default`, `flex` 같은 다른 티어도 요청할 수 있으며, 사용 가능 여부와 유효한 값은 API와 모델에 따라 다릅니다. 생략하거나 비워 두면 `service_tier`가 전송되지 않으므로 API의 기본 동작이 바뀌지 않습니다. 문자열이 아닌 값은 무시됩니다.

GPT-6 Astra와 GPT-6.1 Sol처럼 이를 지원하는 모델에서는 `service_tier: ultrafast`로 [Ultrafast 모드](https://developers.openai.com/api/docs/guides/ultrafast-mode)를 요청합니다.

비용 추정에는 요청한 티어가 아니라 **실제 응답 티어**를 사용합니다. 공식 OpenAI 엔드포인트가 제공하는 모델(명시적으로 구성한 `base_url: https://api.openai.com/v1` 포함)에서 실제 티어가 Fast(`fast` 또는 `priority`)이면, 일치하는 Vercel Standard/Fast 항목의 기본 요율이 같고 토큰 유형 전체에 걸쳐 할증이 균일할 때 카탈로그에서 도출한 할증을 사용합니다. 그렇지 않으면 카탈로그 요율의 2배로 추정합니다. `ultrafast`는 요율의 6배로 추정합니다. 티어는 응답에 따라 결정되며, Docker Agent는 모델 허용 목록을 유지하지 않습니다. 이러한 조정은 해당하는 긴 컨텍스트 구간을 포함하여 입력, 캐시된 입력, 캐시 쓰기, 출력에 적용됩니다. 응답이 `default`를 보고하면 Fast를 요청했더라도 표준 가격이 유지됩니다.

!!! warning "Warning"

    응답 티어가 없거나 인식되지 않는 경우, 사용자 지정 엔드포인트(`OPENAI_BASE_URL` 포함), 규칙 기반 라우터, 다른 제공자에는 카탈로그 가격이 유지됩니다. 이미 `-fast`로 가격이 책정된 게이트웨이 모델 ID에는 배수를 다시 적용하지 않습니다. 응답은 가격이 아니라 티어를 보고합니다. 카탈로그에서 도출한 할증은 GPT-4o와 GPT-5.5처럼 서로 다른 Fast 요율을 반영하며, 티어 메타데이터가 없거나 일관되지 않으면 추정치로 대체됩니다. 추정치에는 엔드포인트 추가 요금이나 협의된 할인이 포함되지 않습니다. 모델의 공개된 티어 요율이 다르거나 자동 가격 책정이 적용되지 않으면 모델의 [`cost` 재정의](../../configuration/models/index.md#custom-token-pricing)를 사용하세요. 재정의는 컨텍스트 구간을 포함한 전체 가격표를 대체하며, 다운그레이드된 후에도 서비스 티어에 따라 조정되지 않습니다.

완전한 예시는 [`examples/openai-service-tier.yaml`](https://github.com/docker/docker-agent/blob/main/examples/openai-service-tier.yaml)을 참고하세요.

## 호스팅된 도구 검색

`provider_opts.native_tool_search: true`를 설정하면 내장 `search_tool`/`add_tool` 쌍 대신 OpenAI의 호스팅된 [도구 검색](https://developers.openai.com/api/docs/guides/tools-tool-search)이 에이전트의 [지연된 도구](../../configuration/tools/index.md#provider-native-tool-search-openai)를 찾습니다.

```yaml
models:
  gpt:
    provider: openai
    model: gpt-5.6-sol
    provider_opts:
      native_tool_search: true
```

지연된 도구는 Responses API 요청에서 서버가 실행하는 `tool_search` 도구와 함께 `defer_loading: true`로 선언됩니다. 직접 켤 때만 작동하며, 지연된 도구를 지원하는 `openai` 모델(gpt-5.4 이상)에만 해당합니다. 그 밖의 경우(`chatgpt`, 사용자 지정 `base_url`을 포함한 OpenAI 호환 엔드포인트, Chat Completions 요청)에는 이 옵션이 무시되고 기존 동작이 유지됩니다.

전체 예시는 [`examples/deferred_native_tool_search.yaml`](https://github.com/docker/docker-agent/blob/main/examples/deferred_native_tool_search.yaml)을 참고하세요.

## 사고 예산

OpenAI 추론 모델(o 시리즈, gpt-5, gpt-5-mini, gpt-5.6 제품군, gpt-6 제품군)은 `reasoning_effort` API 매개변수를 통해 확장 thinking을 지원합니다. `thinking_budget`을 설정하여 강도 수준을 제어합니다.

```yaml
models:
  gpt-thinker:
    provider: openai
    model: gpt-5.6
    thinking_budget: high   # none | minimal | low | medium | high | xhigh | max
```

**강도 수준:**

| 수준     | 설명                                              |
| --------- | -------------------------------------------------------- |
| `none`    | 추론하지 않음. 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서는 그대로 전송되는 실제 API 값입니다. Astra와 이전 모델에서는 로컬 `thinking_budget`만 비활성화합니다(API 자체 기본값은 계속 적용됨). |
| `minimal` | 가장 빠름. 가장 가벼운 추론. `gpt-5.6` 이상에서는 허용되지 않음(API에서 제거됨). |
| `low`     | 단순한 작업을 위한 빠른 추론.               |
| `medium`  | 균형 잡힌 기본값.                                        |
| `high`    | 더 철저함. 복잡한 작업에 권장.            |
| `xhigh`   | 최대에 가까운 강도. 느리지만 가장 정확함. `gpt-5.2` 이상 필요. |
| `max`     | 최대 강도. `gpt-5.6` 이상 필요(Sol/Terra/Luna).    |

토큰 수, `adaptive`, `adaptive/<effort>`는 요청 시점에 구성 오류로 거부됩니다. 이전 모델(o1, o3-mini)은 `low`/`medium`/`high`만 허용합니다. `xhigh`에는 `gpt-5.2` 이상이, `max`에는 `gpt-5.6` 이상이 필요합니다. `none`은 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서 지원되지만 Astra에서는 지원되지 않습니다. `minimal`은 `gpt-5.6` 이상에서 허용되지 않습니다.

GPT-6 Sol/Luna는 Chat Completions에서 `thinking_budget: none`과 함께 함수 도구도 지원합니다. 추론을 사용하는 도구 호출에는 Responses API가 필요하며, `openai` 제공자에서 이러한 모델을 사용하면 Docker Agent가 이를 자동으로 선택합니다. Astra에서 도구를 호출하려면 Responses가 필요합니다.

!!! warning "Warning"

    **숨겨진 추론 토큰**

    OpenAI 추론 모델은 항상 `max_tokens`에 포함되는 숨겨진 추론 토큰을 생성하며, 이전 모델에서는 `thinking_budget: none`을 설정해도 마찬가지입니다. Docker Agent는 추론 때문에 표시되는 텍스트 출력이 부족해지지 않도록 내부의 낮은 강도 호출에서 출력 토큰 하한을 자동으로 높입니다.

제공자 전반에 대한 개요는 [Thinking / 추론 가이드](../../guides/thinking/index.md)를 참고하세요.

!!! tip "Tip"

    **사용자 지정 엔드포인트**

    프록시와 OpenAI 호환 서비스에는 `base_url`을 사용하세요. 전체 설정 방법은 [사용자 지정 제공자](../custom/index.md)를 참고하세요.

## 사용자 지정 엔드포인트

`base_url`을 사용하여 OpenAI 호환 API에 연결합니다.

```yaml
models:
  custom:
    provider: openai
    model: gpt-5.6-terra
    base_url: https://your-proxy.example.com/v1
```

## WebSocket 전송

OpenAI Responses API 모델(gpt-4.1+, o 시리즈, gpt-5)에서는 기본 SSE(Server-Sent Events) 대신 WebSocket 스트리밍을 사용할 수 있습니다.

```yaml
models:
  fast-gpt:
    provider: openai
    model: gpt-4.1
    provider_opts:
      transport: websocket  # Use WebSocket instead of SSE
```

### 장점

- 도구 호출이 20회 이상인 워크플로에서 **약 40% 더 빠름**
- **지속 연결**로 턴당 오버헤드 감소
- 연결 상태의 **서버 측 캐싱**
- WebSocket이 실패하면 SSE로 **자동 폴백**

### 요구 사항

- Responses API 모델에서만 작동합니다: `gpt-4.1+`, `o1`, `o3`, `o4`, `gpt-5`
- `--models-gateway` 플래그와 호환되지 않습니다(게이트웨이가 구성되어 있으면 자동으로 SSE로 폴백).
- `OPENAI_API_KEY` 환경 변수가 필요합니다.

### 예

완전한 예시는 [`examples/websocket_transport.yaml`](https://github.com/docker/docker-agent/blob/main/examples/websocket_transport.yaml)을 참고하세요.

## 프롬프트 캐시 진단

`provider_opts.cache_diagnostics`를 활성화하면 응답의 캐시 재사용을 직전 어시스턴트 턴과 비교합니다. GPT-5.6 및 이후의 지원되는 모델에서 OpenAI Responses API를 사용할 때 이용할 수 있습니다.

```yaml
models:
  gpt:
    provider: openai
    model: gpt-5.6-sol
    provider_opts:
      cache_diagnostics: true
```

`--debug`와 함께 실행하면 진단 결과, 캐시 미스 이유, 재사용 가능한 토큰 및 놓친 토큰의 추정치, 실제 캐시된 토큰이 로그에 기록됩니다. 이유로는 도구, 입력, 추론 강도, 서비스 티어의 변경 등이 있을 수 있습니다. 진단은 캐싱 동작을 변경하거나 대화 기록을 불러오지 않습니다.

비교 대상은 공유 클라이언트 상태가 아니라 현재 세션의 직전 어시스턴트 응답입니다. 첫 번째 턴이거나, 모델이 전환되었거나, 세션에 비교 ID가 없으면 비교를 건너뜁니다. 만료된 진단 기록과 사용할 수 없는 결과는 대화를 실패시키지 않고 로그에 기록됩니다. 이 옵션은 Chat Completions, `chatgpt` 제공자, 사용자 지정 `base_url` 엔드포인트에서는 무시됩니다.

## 추가 요청 본문

사용자 지정 `base_url`을 사용할 때를 포함하여 Chat Completions 요청에 백엔드별 필드를 전달하려면 [`provider_opts.extra_body`](../../configuration/models/index.md#extra-request-body)를 사용하세요. 예를 들어 로컬 Qwen 서버는 `chat_template_kwargs: {enable_thinking: false}`를 지원할 수 있습니다. 명시적으로 지정한 필드는 생성된 값을 재정의합니다. 이 옵션은 Responses API에는 적용되지 않습니다.

## 추론 상태 보존

추론 재생(replay)은 직접 켜야 하므로 기존 구성의 요청 및 세션 저장 동작은 그대로 유지됩니다. `chatgpt` 제공자를 포함한 퍼스트 파티 OpenAI Responses 세션에서 활성화하려면 다음과 같이 합니다.

```yaml
provider_opts:
  preserve_reasoning: true
```

이렇게 하면 암호화된 추론 항목과 어시스턴트 메시지 단계를 세션에 보존하고, 순서가 유지된 출력을 도구 결과와 함께 재생합니다. 호스팅된 검색은 불러온 도구를 유지해야 하므로 `native_tool_search`를 활성화하면 출력 재생도 활성화됩니다. `cache_diagnostics`만으로는 응답 메타데이터만 저장되며 추론 재생은 활성화되지 않습니다.

불투명(opaque) 상태는 같은 제공자와 같은 확인된 모델에만 재생됩니다. 훅이 어시스턴트 텍스트, 추론 요약, 도구 호출을 편집하면 Docker Agent는 오래된 출력을 재생하는 대신 편집된 대화로 폴백합니다. 호스팅된 도구 검색 기록이 허용된 카탈로그에 더 이상 없는 도구를 참조하면 해당 기록은 폐기됩니다. 다른 제공자와 사용자 지정 엔드포인트는 기존 동작을 유지합니다.

활성화하면 로컬 세션 저장소에 불투명 데이터가 추가되며, 입력 토큰 사용량이 늘고 압축이 더 일찍 실행될 수 있습니다. 숨겨진 추론이 읽을 수 있는 텍스트로 노출되지는 않습니다. 추론 토큰은 계속 컨텍스트 추정치에 포함되며 기존 세션 압축 전략도 그대로 적용됩니다. 재생이 활성화되면 WebSocket 요청은 `previous_response_id`로 기록을 연결하지 않고 전체 기록을 재생합니다.

[OpenAI의 추론 가이드](https://developers.openai.com/api/docs/guides/reasoning)와 [캐시 진단 가이드](https://developers.openai.com/api/docs/guides/prompt-caching/diagnostics)를 참고하세요.
