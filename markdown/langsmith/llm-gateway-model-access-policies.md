<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-model-access-policies | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델 접근 정책

LLM Gateway를 통해 접근할 수 있는 모델 제공자와 모델을 제어합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

모델 접근 정책은 [LLM Gateway](llm-gateway.md)를 통해 허용되는 제공자와 모델을 정의합니다. 게이트웨이는 정책에 포함되지 않은 제공자나 모델에 대한 요청을 차단하고, 차단한 정책의 이름이 담긴 본문과 함께 `403` 응답을 반환합니다.

```json
{"type":"error","error":{"message":"request blocked by gateway policies: <POLICY_NAME>"}}
```

Anthropic 모델에 대한 Chat Completions 요청처럼 클라이언트와 모델이 서로 다른 API 형식을 사용하면 게이트웨이는 클라이언트의 형식으로 오류를 반환합니다. OpenAI 형식 클라이언트는 `type`이 `permission_error`로 설정된 `error` 객체를 받습니다.

적용되는 정책이 없으면 모든 제공자와 모델을 사용할 수 있습니다.

## 정책 차원

모델 접근 정책의 범위는 하나의 주체 계층으로 지정됩니다.

| 범위 | 적용 대상 |
| --- | --- |
| **Organization** | 조직의 모든 사용자와 워크스페이스 |
| **User group** | 사용자 그룹의 구성원 |
| **Workspace** | 워크스페이스의 모든 사용자 |
| **Agent**(API 전용) | 선택한 에이전트, 환경 또는 둘 다 |
| **User** | 단일 사용자 |
| **API key** | 단일 API 키 |

**Agent** 범위의 모델 접근 정책을 만들려면 [LangSmith REST API](smith-api-ref.md)에 `POST /v1/platform/gateway-policies`를 보내세요. 요청 본문에 다음 필드를 설정합니다.

- **`name`**: 정책의 이름입니다.
- **`policy_type`**: `model_access`.
- **`action`**: `block`.
- **`subject_matchers`**: `key`와 `value` 쌍의 목록입니다. `agent_uuid`에는 공개 에이전트 ID가 아니라 `GET /api/v1/agents/{agent_id}`가 반환하는 소문자 `agent_uuid`를 사용하세요. `agent_environment`에는 `LOCAL`, `DEVELOPMENT`, `STAGING` 또는 `PRODUCTION`을 사용하세요. 둘 중 하나 또는 두 키를 모두 지정합니다. 환경만 지정한 정책을 하나의 워크스페이스로 좁히려면 `workspace_id` 매처를 하나 추가하세요.
- **`config.providers`**: 제공자 항목이 하나 이상 있는 목록입니다. 각 항목의 `provider`를 해당 제공자 ID로, 저장된 모델 구성의 경우 `custom`으로 설정합니다. `access`를 `all` 또는 `selected`로 설정합니다. `selected`를 사용하면 모델 ID(`custom`의 경우 정확한 구성 이름)가 하나 이상 있는 `allowed_models`를 포함하세요. `all`을 사용하면 `allowed_models`를 생략하세요.

## 정책 재정의

정책 재정의를 사용하면 더 구체적인 주체에 더 넓은 기본값과 다른 접근 권한을 부여할 수 있습니다. 조직의 나머지에는 제공되지 않는 프리미엄 모델에 대한 접근 권한을 하나의 API 키에 부여하는 것이 일반적인 사례입니다.

요청이 여러 계층의 정책과 일치하면 가장 구체적인 계층만 적용됩니다. 가장 구체적인 것부터 순서는 다음과 같습니다.

1. API 키
1. 사용자
1. 선택한 환경의 에이전트
1. 모든 환경의 에이전트
1. 선택한 환경의 워크스페이스
1. 워크스페이스만 또는 환경만(같은 계층)
1. 사용자 그룹
1. 조직

우선하는 계층은 더 넓은 계층을 대체합니다. 예를 들어 조직 정책이 OpenAI와 Anthropic을 허용하고 API 키 정책이 OpenAI와 Gemini만 허용하면, 그 키를 사용하는 요청은 OpenAI와 Gemini에만 접근할 수 있습니다.

같은 계층에서 여러 정책이 일치하면 모든 정책이 허용하는 모델에만 접근할 수 있습니다. 호출자가 여러 사용자 그룹에 속하면, 더 구체적인 계층의 일치하는 정책이 그룹 계층을 대체하지 않는 한 일치하는 그룹 허용 목록의 교집합이 적용됩니다. 오류에는 모델을 거부한 정책의 이름만 표시됩니다.

## 허용된 제공자와 모델

모델 접근 정책은 하나 이상의 제공자를 나열하며, 각 제공자에는 접근 모드가 있습니다.

- **All models**: 제공자가 제공하는 모든 모델이 허용됩니다.
- **Selected models**: 지정한 모델만 허용됩니다. 모델이 하나 이상 필요합니다.

**Selected models**에서는 `model` 필드가 없거나, `model`이 문자열이 아니거나, `model` 필드가 두 번 전송된 요청처럼 게이트웨이가 모델을 읽을 수 없는 요청도 차단합니다.

### 저장된 모델 구성 허용하기

저장된 [모델 구성](llm-gateway-model-configurations.md)을 `custom/<name>`으로 호출하는 요청이나 이러한 구성으로 폴백하는 라우트는 정책에 **Model configurations** 제공자가 나열되어 있지 않으면 차단됩니다. 이 제공자는 같은 두 가지 접근 모드를 사용하지만, **Selected**는 모델 ID 대신 정확히 일치하는 구성 이름을 받습니다. 이름은 호출하는 API 키의 워크스페이스에서 확인되므로, 조직 수준 정책의 항목 하나가 각 워크스페이스의 자체 구성에 적용됩니다.

### 라우팅된 모델 확인하기

요청이 [모델 라우트](https://docs.langchain.com/langsmith/llm-gateway-fallbacks)와 일치하면 게이트웨이는 호출하는 각 모델을 모델 접근 정책에 대해 확인합니다.

- **요청된 모델**: 게이트웨이는 모델을 호출하기 전에 요청의 모델 ID를 확인합니다. 정책이 이를 차단하면 요청은 `403`으로 실패하고 폴백은 실행되지 않습니다.
- **모델 별칭**: 게이트웨이는 `alias/<name>` ID 자체를 확인하지 않습니다. 모델 접근 정책에는 별칭 항목이 없습니다.
- **라우트 모델**: 각 폴백 모델이나 가중 모델은 게이트웨이가 호출할 때 확인됩니다. 제공자 모델은 정책에 해당 제공자가 있어야 하고, 저장된 모델 구성은 **Model configurations** 제공자가 있어야 합니다. 차단된 모델은 라우트에 `403`을 반환하며, `403`이 라우트의 [폴백 트리거](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#chain-components) 중 하나일 때만 다음 모델로 넘어갑니다. 그렇지 않으면 클라이언트가 `403`을 받습니다.

## 모델 접근 정책 만들기

!!! warning

    정책을 만들고 관리하려면 `organization:gateway:manage` 권한이 필요합니다. Organization Admin과 Organization Operator는 기본적으로 이 권한을 가집니다. 각 조직 역할이 할 수 있는 작업은 [조직 역할](rbac.md#organization-roles)을 참고하세요. 사용자 그룹을 선택하려면 `organization:user-groups:read`도 필요합니다. 사용 가능 여부와 설정은 [사용자 그룹](user-groups.md)을 참고하세요.

1. **LLM Gateway**로 이동하여 **Model Access** 탭을 선택합니다.
1. **+ Model Access**를 클릭합니다.
1. **Applies to**에서 정책을 적용할 범위와 주체를 선택합니다.
1. **Allowed providers and models**에서 허용할 각 제공자를 켜고 접근 모드를 선택합니다. 제공자는 기본적으로 꺼져 있으므로 끈 상태로 둔 제공자는 차단됩니다.
1. **Create model access**를 클릭합니다.

정책은 즉시 적용됩니다.

## 함께 보기

- [Simulator에서 요청 실행하기](llm-gateway-first-request.md#run-a-request-in-the-simulator): 정책이 차단하는 모델을 요청하여 정책을 테스트합니다.
- [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies): LLM 사용량에 비용 상한을 설정합니다.
- [속도 제한 정책](llm-gateway-rate-limit-policies.md): 요청 또는 토큰 처리량을 제한합니다.
- [헤더 기반 정책](https://docs.langchain.com/langsmith/llm-gateway-header-policies): 특정 사용자 지정 요청 헤더 값을 가진 요청으로 정책을 좁힙니다.
- [데이터 정책](llm-gateway-data-policy.md): 데이터 보호 정책을 추가합니다.
