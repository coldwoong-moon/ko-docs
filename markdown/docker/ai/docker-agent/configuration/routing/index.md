<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/routing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 라우팅

_사용자 메시지의 내용에 따라 요청을 서로 다른 모델로 라우팅합니다._

## 개요

모델 라우팅을 사용하면 사용자의 메시지에 따라 가장 적합한 하위 모델을 자동으로 선택하는 "라우터" 모델을 정의할 수 있습니다. 비용 최적화, 특화된 처리, 여러 모델 간의 부하 분산에 유용합니다.

!!! note "Note"

    **동작 방식**

    Docker Agent는 사용자 메시지와 예시 문구를 토큰화하고, 일반적인 영어 불용어를 제거한 다음, 메모리 내 BM25 매처로 어휘가 겹치는 정도의 순위를 매깁니다. 가장 잘 일치하는 예시를 가진 경로가 선택되고 해당 모델이 요청을 처리합니다.

## 구성

모델 정의에 `routing` 규칙을 추가합니다. 일치하는 경로가 없으면 모델의 `provider`/`model` 필드가 폴백이 됩니다.

```yaml
models:
  smart_router:
    # Fallback model when no routing rule matches
    provider: openai
    model: gpt-5-mini

    # Routing rules
    routing:
      - model: anthropic/claude-sonnet-4-5
        examples:
          - "Write a detailed technical document"
          - "Help me architect this system"
          - "Review this code for security issues"
          - "Explain this complex algorithm"

      - model: openai/gpt-5
        examples:
          - "Generate some creative ideas"
          - "Write a story about"
          - "Help me brainstorm"
          - "Come up with names for"

      - model: openai/gpt-5-mini
        examples:
          - "What time is it"
          - "Convert this to JSON"
          - "Simple math calculation"
          - "Translate this word"

agents:
  root:
    model: smart_router
    description: Assistant with intelligent model routing
    instruction: You are a helpful assistant.
```

## 비용과 귀속

라우팅된 턴의 가격은 이를 처리한 모델에 귀속되어 계산되며, 해당 모델의 카탈로그 요금 또는 `cost:` 표와, 해당하는 경우 응답의 서비스 등급을 사용합니다. 라우터의 `cost:` 표는 일치한 대상의 가격을 재정의하지 않습니다. 일치하는 규칙이 없으면 라우터의 기본 모델과 회계 재정의가 적용됩니다.

## 라우팅 규칙

각 라우팅 규칙에는 다음이 있습니다.

| 필드       | 타입   | 필수     | 설명                                                          |
| ---------- | ------ | -------- | ------------------------------------------------------------- |
| `model`    | string | ✓        | 대상 모델(인라인 형식 또는 `models` 섹션에 대한 참조)         |
| `examples` | array  | ✓        | 이 모델로 라우팅해야 하는 예시 문구                           |

## 일치 동작

라우터는 다음을 수행합니다.

1. 대화에서 마지막 사용자 메시지를 추출합니다.
2. 전체 텍스트 검색으로 모든 예시를 검색합니다.
3. 경로별로 일치 점수를 집계합니다(경로마다 가장 높은 점수를 사용).
4. 전체 점수가 가장 높은 경로를 선택합니다.
5. 적절하게 일치하는 항목이 없으면 기본 모델로 폴백합니다.

!!! tip "Tip"

    **좋은 예시 작성하기**

    - 의도를 담은 다양한 표현을 사용하세요.
    - 사용자가 실제로 사용하는 키워드를 포함하세요.
    - 최상의 결과를 위해 경로마다 예시를 5~10개 추가하세요.
    - 예시가 동일한 문장일 필요는 없지만 요청과 의미 있는 단어를 공유해야 합니다. 라우팅은 임베딩이나 의미 유사도를 사용하지 않습니다.

## 사용 사례

### 비용 최적화

간단한 질의는 더 저렴한 모델로 라우팅합니다.

```yaml
models:
  cost_optimizer:
    provider: openai
    model: gpt-5-mini # Cheap fallback
    routing:
      - model: anthropic/claude-sonnet-4-5
        examples:
          - "Complex analysis"
          - "Detailed research"
          - "Multi-step reasoning"
```

### 특화된 모델

코딩 작업은 코드에 특화된 모델로 라우팅합니다.

```yaml
models:
  task_router:
    provider: openai
    model: gpt-5-mini # General fallback
    routing:
      - model: anthropic/claude-sonnet-4-5
        examples:
          - "Write code"
          - "Debug this function"
          - "Review my implementation"
          - "Fix this bug"
      - model: openai/gpt-5
        examples:
          - "Write a blog post"
          - "Help me with writing"
          - "Summarize this document"
```

### 부하 분산

서로 다른 공급자의 동급 모델에 부하를 분산합니다.

```yaml
models:
  load_balancer:
    provider: openai
    model: gpt-5-mini
    routing:
      - model: anthropic/claude-sonnet-4-5
        examples:
          - "First request pattern"
          - "Another request type"
      - model: google/gemini-2.5-flash
        examples:
          - "Different request pattern"
          - "Alternative query style"
```

## 디버깅

라우팅 결정을 보려면 디버그 로깅을 활성화하세요.

```bash
$ docker agent run config.yaml --debug
```

다음과 같은 로그 항목을 찾아보세요.

```text
"Rule-based router selected model" router=smart_router selected_model=anthropic/claude-sonnet-4-5
"Route matched" model=anthropic/claude-sonnet-4-5
```

!!! warning "Warning"

    **제한 사항**

    - 라우팅은 전체 대화 컨텍스트가 아니라 마지막 사용자 메시지만 고려합니다.
    - 매우 짧은 메시지는 잘 일치하지 않을 수 있으므로 폴백을 신중하게 정하세요.
    - 라우팅되는 모델마다 별도의 공급자 연결이 생성됩니다.
