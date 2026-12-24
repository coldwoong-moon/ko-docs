<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway 트레이스 보기

LLM Gateway 트레이스를 찾고, 정책 및 비용 메타데이터를 읽고, LangSmith Engine에서 정책 위반을 분류하고, 게이트웨이 트레이스를 볼 수 있는 사람을 제어합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

LLM Gateway 트레이스는 게이트웨이가 차단한 요청을 포함하여 제공자 시도, 정책 검사, LLM 실행을 하나의 `gateway.request` 루트 실행 아래에 정리합니다. 정책 위반은 분류할 수 있도록 [LangSmith Engine](engine.md)에 나타납니다. [Gemini Decisions](llm-gateway-decision-models.md#use-gemini-decisions) 같은 패스스루 엔드포인트는 LangSmith 트레이스를 생성하지 않습니다.

## 게이트웨이 트레이스 찾기

게이트웨이는 호출자의 API 키와 연결된 [워크스페이스](administration-overview.md#workspaces)의 `gateway`라는 프로젝트에 트레이스를 기록합니다. 게이트웨이 요청을 보려면 **LLM Gateway**로 이동하여 **Traces** 탭을 선택하세요. 한 사용자나 API 키의 지출을 발생시킨 요청을 보려면 [**Usage** 탭](llm-gateway-monitoring.md#analyze-the-chart-and-table)에서 해당 사용자나 키를 선택하고 **View traces**를 클릭하세요. 모든 게이트웨이 요청의 추세를 차트로 보려면 [**Monitoring** 탭](llm-gateway-monitoring.md#visualize-gateway-metrics)을 사용하세요. Developer 플랜에서는 대신 워크스페이스의 `gateway` 추적 프로젝트를 여세요.

트레이스 콘텐츠(요청 및 응답 본문)는 모든 조직에서 기본적으로 꺼져 있으므로, 게이트웨이 트레이스는 토큰 수, 정책 결과, 호출자 ID 같은 메타데이터만 기록합니다. 이러한 트레이스는 `ls_metadata_only`가 `true`로 설정됩니다. 콘텐츠가 없는 트레이스는 LangSmith 트레이스 할당량에 청구되지 않습니다. 콘텐츠를 저장하려면 [데이터 정책](llm-gateway-data-policy.md#store-trace-content)에서 **Store trace content**를 선택하세요. 콘텐츠가 기록된 요청은 제공자 시도 횟수와 관계없이 플랜의 트레이스 볼륨에 한 번만 집계됩니다.

!!! note

    워크스페이스에서 실행을 볼 수 있는 모든 사용자가 해당 게이트웨이 트레이스를 볼 수 있습니다. 접근을 제한하려면 [트레이스 공개 범위 제한하기](#restrict-trace-visibility)를 참고하세요.

## 트레이스 트리 읽기

`gateway.request`를 펼쳐 각 시도를 살펴보세요. 각 시도에는 자체 정책 검사와 제공자 호출이 있으므로, 폴백하는 요청은 시도마다 아래 구조를 한 번씩 반복합니다.

```text
gateway.request
├─ gateway.attempt #1
│  ├─ gateway.policy_check
│  │  └─ policy: <name>
│  ├─ gateway.data_policy
│  │  └─ policy: <name>
│  │     └─ rule: <rule_id>
│  └─ <provider LLM run>
└─ gateway.attempt #2
   └─ …
```

게이트웨이 전용 키는 각 실행의 메타데이터에서 `gateway.` 아래에 나타나며 `langsmith.metadata.gateway.*` 스팬 어트리뷰트로 기록됩니다. 게이트웨이가 이 키를 직접 설정하므로 클라이언트가 요청 헤더로 재정의할 수 없습니다. 아래에는 실행별로 확인할 가치가 가장 큰 키를 나열합니다.

- **`gateway.request`**: 요청에 무슨 일이 있었는지 보여 주는 루트 실행입니다.

    - `gateway.request.outcome`은 `success`, `upstream_error`, `blocked`, `rejected`, `fallback_exhausted` 중 하나입니다.
    - `gateway.request.error_reason`은 차단되거나 거부된 요청의 이유를 설명합니다. 스로틀링된 요청은 별도의 `throttled` 결과가 아니라 결과 `blocked`와 오류 이유 `rate_limit`을 가집니다.
    - `gateway.request.served_model`은 응답한 모델의 이름입니다.
    - `gateway.request.id`는 대량 내보내기를 포함하여 요청의 루트, 시도, 정책, 제공자 실행을 서로 연관시킵니다.

- **`gateway.attempt #N`**: 모델 후보입니다. 기본 모델, [폴백](https://docs.langchain.com/langsmith/llm-gateway-fallbacks) 또는 `/routes` 후보입니다. 시도가 항상 제공자 호출을 수행하는 것은 아닙니다.

    - `gateway.attempt.outcome`은 시도의 결과를 기록합니다. 쿨다운 때문에 건너뛴 후보는 결과가 `skipped`이며 제공자 LLM 실행이 없습니다. `skipped`는 시도에만 있는 결과이며 요청 결과가 아닙니다.
    - `gateway.attempt.upstream_status_code`는 호출이 실패했을 때 제공자의 상태 코드를 기록합니다.

- **`gateway.policy_check`**: [지출](https://docs.langchain.com/langsmith/llm-gateway-spend-policies), [속도 제한](llm-gateway-rate-limit-policies.md), [모델 접근](llm-gateway-model-access-policies.md), 라우팅 정책에 대한 검사입니다. 이 실행은 게이트웨이가 시도에 대해 정책을 평가했음을 보여 줍니다. 트레이스를 깔끔하게 유지하기 위해 요청을 거부하거나 스로틀링한 정책만 `policy: <name>` 하위 실행으로 나타납니다.

    - 각 `policy: <name>` 실행의 `gateway.policy.action`은 정책이 요청을 거부했는지 스로틀링했는지 기록합니다.
    - `gateway.policy.matched_names`는 요청을 거부하거나 스로틀링하지 않은 정책을 포함하여 일치한 모든 정책 이름을 나열합니다.

- **`gateway.data_policy`**: PII와 시크릿에 대한 [데이터 정책](llm-gateway-data-policy.md) 스캔이며 정책 검사와 별도로 실행됩니다. 콘텐츠를 삭제 처리하거나 차단한 데이터 정책은 `policy: <name>` 하위 실행으로 나타나고, 일치한 규칙마다 `rule: <rule_id>` 실행이 있습니다.

    - 각 `rule: <rule_id>` 실행의 `gateway.rule.matches`는 규칙이 일치한 횟수를 집계합니다.

- **제공자 LLM 실행**: 제공자 호출이 이루어진 경우의 호출입니다. 토큰 사용량, 비용, 그리고 트레이스 콘텐츠가 켜져 있으면 요청과 응답을 보려면 이 실행을 선택하세요.

    - `ls_model_name`과 `ls_provider`는 모델과 제공자를 식별합니다. 이 키는 루트 실행이 아니라 제공자 LLM 실행에 있습니다.
    - `gateway.credential_source`는 호출 비용을 지불한 자격 증명을 기록합니다. 워크스페이스의 제공자 키이면 `byok`, [Gateway Credits](llm-gateway-credits.md)이면 `credits`입니다.

!!! note

    차단된 시도에는 제공자 LLM 실행 없이 정책 실행만 있을 수 있습니다. 시도 전에 거부된 요청에는 루트 실행만 있습니다.

## 호출자별로 트레이스 필터링하기

루트 실행과 제공자 LLM 실행은 요청을 보낸 주체를 기록합니다. 아래 키는 한 호출자의 트레이스를 찾는 데 가장 유용합니다.

- **`gateway.api_key_id`**: 요청을 보낸 API 키입니다.
- **`gateway.user_id`**: 요청을 보낸 사용자입니다. 개인 액세스 토큰에만 설정되므로 서비스 키 요청에는 사용자가 없습니다.
- **`gateway.<name>`**: 각 `X-Gateway-*` 요청 헤더입니다. 이름이 정규화되는 방식은 [일치시킬 수 있는 헤더](https://docs.langchain.com/langsmith/llm-gateway-header-policies#matchable-headers)를 참고하세요.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

**Traces** 탭에서는 다음과 같이 합니다.

- **검색창 사용**: [JSON 키 일치시키기](filter-traces.md#match-a-json-key)에 설명된 대로 `metadata` 절로 이 키를 필터링하고 [쿼리가 일치시키는 대상](filter-traces.md#choose-what-a-filter-matches)을 선택합니다. 요청마다 한 행을 나열하려면 **Traces**를, 하위 실행을 포함하려면 **Runs**를 선택합니다. 필터를 재사용하려면 [보기로 저장](filter-traces.md#save-a-filter)하세요.
- **필터 칩 사용**: **Add filter**를 클릭하고 메타데이터 키와 값으로 필터링합니다.

## 트레이스 공개 범위 제한하기

게이트웨이 트레이스는 워크스페이스 프로젝트의 실행이므로 워크스페이스의 다른 실행과 같은 권한이 적용됩니다. 워크스페이스에서 `runs:read`(그리고 프로젝트 자체를 보려면 `projects:read`)가 있는 모든 사용자가 해당 워크스페이스의 게이트웨이 프로젝트에 있는 트레이스를 볼 수 있습니다. 기본 제공 Workspace Admin, Workspace Editor, Workspace Viewer [역할](rbac.md#workspace-roles)에는 모두 기본적으로 두 권한이 포함됩니다.

게이트웨이 트레이스에 대한 접근을 제한하는 방법은 두 가지입니다.

- **별도 워크스페이스**(모든 [플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 동작): 구성원이 제한된 워크스페이스 하나와, 구성원 범위가 더 넓은 개발자 코딩 에이전트용 워크스페이스를 하나 더 만듭니다. 각 워크스페이스에는 자체 제공자 시크릿과 추적 프로젝트가 있습니다.
- **프로젝트 수준 접근 정책**([Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans) 필요): 게이트웨이 프로젝트에 대한 `projects:read`와 `runs:read`를 특정 사용자나 역할로 제한하는 [ABAC](https://docs.langchain.com/langsmith/abac) 정책을 작성합니다.

## 정책 위반 분류하기

거버넌스 정책이 실행되면(지출 한도 도달, PII 삭제 처리, 시크릿 감지 등) 이벤트가 트레이스에 메타데이터로 기록됩니다. Engine은 이러한 정책 위반을 [권장 사항](engine-recommendations.md)으로 표시할 수 있습니다.

Engine 권장 사항에서 다음을 할 수 있습니다.

1. **위반 확인하기:** 어떤 정책이 실행되었고 무엇을 차단하거나 삭제 처리했는지 확인합니다.
1. **클릭하여 트레이스로 이동하기:** 정책이 트리거되었을 때 에이전트가 정확히 무엇을 하고 있었는지 확인합니다.
1. **근본 원인 진단하기:** 예산을 소모하는 재시도 루프, 프롬프트에 자격 증명을 붙여 넣은 사용자, 상한을 넘어선 정당한 워크로드 같은 원인을 찾습니다.
1. **조치하기:** 에이전트의 구성을 업데이트하거나, 정책을 조정하거나, 에스컬레이션합니다.

## 함께 보기

- [LLM Gateway 활동 모니터링하기](llm-gateway-monitoring.md): 사용자 그룹, 사용자, API 키, 모델, 제공자별 지출을 추적하고 게이트웨이 트래픽을 시각화합니다.
- [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies): API 키와 사용자에 비용 한도를 연결합니다.
- [데이터 정책](llm-gateway-data-policy.md): 데이터 정책을 구성합니다.
