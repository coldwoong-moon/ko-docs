<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/structured-output/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구조화된 출력

_에이전트가 특정 스키마와 일치하는 JSON으로 응답하도록 강제합니다._

## 개요

구조화된 출력은 에이전트의 응답이 미리 정의된 JSON 스키마와 일치하도록 제한합니다. 후속 처리, API 응답 또는 다른 시스템과의 통합을 위해 기계가 읽을 수 있는 출력을 생성해야 하는 에이전트를 만들 때 유용합니다.

!!! note "Note"

    **사용 시점**

    - 일관된 JSON 응답이 필요한 API 엔드포인트 구축
    - 데이터 추출 및 변환 파이프라인
    - 다른 자동화 시스템에 입력을 제공하는 에이전트
    - 파싱을 위한 예측 가능한 출력 형식 보장

## 구성

```yaml
agents:
  analyzer:
    model: openai/gpt-4o
    description: Code analyzer that outputs structured results
    instruction: |
      Analyze the provided code and identify issues.
      Return your findings in the structured format.
    structured_output:
      name: analysis_result
      description: Code analysis findings
      strict: true
      schema:
        type: object
        properties:
          issues:
            type: array
            items:
              type: object
              properties:
                severity:
                  type: string
                  enum: ["error", "warning", "info"]
                line:
                  type: integer
                message:
                  type: string
              required: ["severity", "line", "message"]
          summary:
            type: string
        required: ["issues", "summary"]
```

## 속성

| 속성          | 타입    | 필수     | 설명                                                              |
| ------------- | ------- | -------- | ----------------------------------------------------------------- |
| `name`        | string  | ✓        | 출력 스키마의 이름 식별자                                         |
| `description` | string  | ✗        | 출력이 나타내는 내용에 대한 설명                                  |
| `strict`      | boolean | ✗        | 스키마를 엄격하게 준수하도록 강제. `native` 모드 전용(기본값: `false`) |
| `schema`      | object  | ✓        | 출력 구조를 정의하는 JSON Schema                                  |
| `mode`        | string  | ✗        | 적용 모드: `native`(기본값) 또는 `tool`([모드](#modes) 참고)      |

## 모드

### `native`(기본값)

스키마가 공급자의 네이티브 구조화된 출력 지원(OpenAI JSON 모드, Gemini JSON 모드 등)에 전달됩니다. `mode`를 생략하면 이 동작이 유지됩니다.

### `tool`

```yaml
structured_output:
  mode: tool
  name: analysis_result
  schema:
    type: object
    properties:
      summary:
        type: string
    required: ["summary"]
```

tool 모드에서는 공급자의 네이티브 구조화된 출력 API에 아무것도 보내지 않습니다. 대신 런타임이 구성된 스키마를 그대로 매개변수로 갖는 `__structured_output__`이라는 내부 도구를 노출합니다. 모델은 다른 도구 호출을 포함해 평소처럼 작업하고, 최종 답변은 응답의 유일한 도구 호출로 그 도구만 호출하여 전달합니다. 런타임은 인수를 스키마에 대해 검증합니다.

- 유효한 호출은 턴을 종료하며, 검증된(압축된) JSON이 최종 어시스턴트 메시지가 됩니다.
- 유효하지 않은 JSON에는 자세한 도구 오류가 반환되어 모델이 스스로 수정하고 다시 시도할 수 있습니다.
- 모델이 대신 일반 텍스트로 답하면 런타임이 일시적인 시스템 알림을 주입하고 다시 시도하며(알림은 최대 2회), 그래도 안 되면 `structured_output_failed` 오류로 실패합니다.

tool 모드의 유효성 검사는 `additionalProperties`를 포함한 전체 JSON Schema를 적용합니다. 스키마가 금지하면 예상치 못한 필드는 거부됩니다. 외부 `$ref` 참조(`http(s)://`, `file://`, 문서 간 참조)는 스키마를 컴파일할 때 거부되며, `#`로 시작하는 같은 문서 내 참조(예: `#/definitions/item`)만 허용됩니다. `strict` 플래그는 tool 모드에서 아무 효과가 없습니다.

포크 모드 스킬(`context: fork`)은 예외가 적용되는 하위 세션으로 실행됩니다. 스킬은 호출한 에이전트를 위해 자체 일반 텍스트 답변을 생성하며 출력 도구를 호출할 필요가 없습니다. 부모 에이전트는 여전히 그 도구를 통해 최종 답변을 전달합니다.

모델이 도구 사용과 스키마로 제한된 최종 답변을 함께 처리해야 하거나 공급자가 네이티브 구조화된 출력을 지원하지 않으면 tool 모드를 사용하세요. [`examples/structured-output-tool-mode.yaml`](https://github.com/docker/docker-agent/blob/main/examples/structured-output-tool-mode.yaml)을 참고하세요.

## 스키마 형식

스키마는 [JSON Schema](https://json-schema.org/) 사양을 따릅니다. 일반적인 스키마 유형은 다음과 같습니다.

### 단순 객체

```yaml
schema:
  type: object
  properties:
    name:
      type: string
    count:
      type: integer
    active:
      type: boolean
  required: ["name", "count"]
```

### 객체 배열

```yaml
schema:
  type: object
  properties:
    items:
      type: array
      items:
        type: object
        properties:
          id:
            type: string
          value:
            type: number
        required: ["id", "value"]
  required: ["items"]
```

### 열거형 값

```yaml
schema:
  type: object
  properties:
    status:
      type: string
      enum: ["pending", "approved", "rejected"]
    priority:
      type: string
      enum: ["low", "medium", "high", "critical"]
  required: ["status"]
```

## strict 모드

`strict`는 `native` 모드에만 적용되며 공급자의 구조화된 출력 API에 전달됩니다. tool 모드는 이를 무시하고 항상 전체 스키마에 대해 검증합니다. `strict: true`이면 모델은 스키마와 정확히 일치하는 출력만 생성하도록 제한됩니다. 더 강력한 보장을 제공하지만 모델의 유연성이 제한될 수 있습니다.

- **`strict: false`(기본값)**: 모델이 스키마와 일치시키려고 하지만 추가 필드나 약간의 차이가 포함될 수 있습니다.
- **`strict: true`**: 모델 출력이 스키마와 정확히 일치하도록 제한됩니다. 더 강력하게 보장됩니다.

## 공급자 지원

구조화된 출력 지원은 공급자마다 다릅니다.

| 공급자        | 지원       | 참고                                    |
| ------------- | ---------- | --------------------------------------- |
| OpenAI        | ✓ 전체     | 스키마 유효성 검사를 포함한 네이티브 JSON 모드 |
| Anthropic     | ✓ 네이티브 / tool | 지원되는 엔드포인트/모델에서 Beta Messages JSON 스키마 사용. tool 모드는 별개 |
| Google Gemini | ✓ 전체     | 네이티브 JSON 모드                      |
| AWS Bedrock   | ✓ tool 모드 | 현재 Converse 클라이언트에는 네이티브 JSON 스키마 연결이 없음 |
| DMR           | ⚠️ 제한적  | 모델 기능에 따라 다름                   |

Claude의 경우 적용 방식은 경로에 따라 다릅니다. 네이티브 Beta Messages, `response_format`을 무시할 수 있는 OpenAI 호환 호스트, 클라이언트가 검증하는 tool 모드가 있습니다. Google 조직 정책과 모델별 제한은 여전히 적용됩니다. [Claude 접근 경로](../../providers/anthropic/index.md#feature-and-access-limits)를 참고하세요.

## 예: 데이터 추출 에이전트

```yaml
agents:
  extractor:
    model: openai/gpt-4o
    description: Extract structured data from text
    instruction: |
      Extract contact information from the provided text.
      Return all found contacts in the structured format.
    structured_output:
      name: contacts
      description: Extracted contact information
      strict: true
      schema:
        type: object
        properties:
          contacts:
            type: array
            items:
              type: object
              properties:
                name:
                  type: string
                  description: Full name of the contact
                email:
                  type: string
                  description: Email address
                phone:
                  type: string
                  description: Phone number
                company:
                  type: string
                  description: Company or organization
              required: ["name"]
          total_found:
            type: integer
            description: Total number of contacts found
        required: ["contacts", "total_found"]
```

## 예: 분류 에이전트

```yaml
agents:
  classifier:
    model: anthropic/claude-sonnet-4-5
    description: Classify support tickets
    instruction: |
      Classify the support ticket into the appropriate category
      and priority level based on its content.
    structured_output:
      name: ticket_classification
      strict: true
      schema:
        type: object
        properties:
          category:
            type: string
            enum:
              ["billing", "technical", "account", "feature_request", "other"]
          priority:
            type: string
            enum: ["low", "medium", "high", "urgent"]
          confidence:
            type: number
            minimum: 0
            maximum: 1
            description: Confidence score between 0 and 1
          reasoning:
            type: string
            description: Brief explanation for the classification
        required: ["category", "priority", "confidence"]
```

!!! warning "Warning"

    **도구 제한 사항**

    네이티브 구조화된 출력을 사용하면 응답 형식이 스키마로 제한되므로 에이전트는 일반적으로 도구를 사용할 수 없습니다. 이에 맞게 에이전트 워크플로를 설계하세요. 네이티브 구조화된 출력 에이전트는 단일 턴 분석이나 추출 작업에 가장 적합합니다. 에이전트가 스키마로 제한된 최종 답변을 생성하기 전에 도구를 호출해야 하면 `mode: tool`을 사용하세요.
