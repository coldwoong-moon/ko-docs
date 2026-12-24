<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-header-policies | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 헤더 기반 정책

값마다 별도의 API 키를 발급하지 않고도 고객, 테넌트 또는 비용 센터 식별자 같은 사용자 지정 요청 헤더로 게이트웨이 지출 상한, 속도 제한, 모델 접근의 범위를 지정합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

헤더 기반 정책은 고객, 테넌트 또는 비용 센터 식별자처럼 애플리케이션이 보내는 요청 헤더로 게이트웨이 정책의 범위를 지정합니다. 이를 사용하면 값마다 별도의 [LangSmith API 키](create-account-api-key.md)를 발급하지 않고도 각 헤더 값에 자체 한도를 부여할 수 있습니다.

같은 헤더로 비용 청구를 위해 지출을 귀속시킬 수도 있습니다. **Usage** 탭의 **Custom Dimension** 분류는 지출을 헤더 값별로 그룹화합니다. 이 방법과 지출을 귀속시키는 다른 방법은 [비용 청구를 위해 지출 귀속시키기](llm-gateway-monitoring.md#attribute-spend-for-chargebacks)를 참고하세요.

정책은 다음 두 가지 방식 중 하나로 헤더를 사용합니다.

- **헤더로 분리된 기본값**: 기본 [지출](llm-gateway-spend-policies.md) 또는 [속도 제한](llm-gateway-rate-limit-policies.md) 정책이 모든 헤더 값에 한도를 독립적으로 적용합니다. 예를 들어 `X-Gateway-Customer-Id`로 분리된 기본 워크스페이스 지출 한도는 각 [워크스페이스](administration-overview.md#workspaces) 안에서 `acme`와 `globex`에 서로 독립적인 한도를 부여합니다. 기본값은 하나의 사용자 그룹, 워크스페이스, 사용자 또는 API 키에 고정하지 않는 한 해당 유형의 모든 주체에 적용됩니다.
- **명시적 헤더 조건**: 지출, 속도 제한 또는 [모델 접근](llm-gateway-model-access-policies.md) 정책이 정확한 헤더 값 하나와 일치합니다. 예를 들어 `X-Gateway-Customer-Id: acme` 조건이 있는 정책은 해당 값을 담은 요청만 제한합니다.

!!! warning

    정책을 만들고 관리하려면 `organization:gateway:manage` 권한이 필요합니다. Organization Admin과 Organization Operator는 기본적으로 이 권한을 가집니다. 각 조직 역할이 할 수 있는 작업은 [조직 역할](rbac.md#organization-roles)을 참고하세요.

## 일치시킬 수 있는 헤더

게이트웨이는 `X-Gateway-` 접두사가 붙은 요청 헤더와 `X-Gateway-Metadata` JSON 헤더 안의 키를 기준으로 일치 여부를 확인합니다. 다른 요청 헤더는 일치 조건으로 사용할 수 없습니다.

헤더 이름은 일치 여부를 확인하기 전에 정규화됩니다.

- `X-Gateway-` 접두사를 제거하고, 나머지를 소문자로 바꾸고, `a-z`, `0-9`, `_`에 속하지 않는 모든 문자를 `_`로 바꿉니다.
- `X-Gateway-Customer-Id`, `x-gateway-customer_id`, `X-Gateway-CUSTOMER.ID` 헤더는 모두 매처 키 `customer_id`로 해석됩니다.
- 헤더 값은 대소문자를 구분하는 정확한 문자열로 비교하며, 와일드카드나 패턴 일치는 지원하지 않습니다.

게이트웨이는 호출자 ID를 직접 기록하며 이를 재정의하려는 클라이언트의 시도를 무시합니다. 다음 중 하나로 해석되는 헤더와 `X-Gateway-Metadata` 키는 버립니다.

- **호출자 ID**: `organization_id`, `workspace_id`, `workspace_handle`, `user_id`, `user_email`, `api_key_id`, `api_key_short`, `auth_mode`.
- **자격 증명과 클라이언트**: `credential_source`, `provider_key_hint`, `user_agent`.
- **적용된 정책**: `applied_policy_ids`와 `applied_policy_names`.
- **에이전트**: `agent_uuid`, `agent_id`, `agent_environment`, `agent_environment_id`.
- **게이트웨이 접두사가 붙은 키**: 정규화된 이름이 `gateway`로 시작하는 모든 키.

`ls_metadata_only` 또는 `content_quota_exceeded`를 헤더나 `X-Gateway-Metadata` 키로 설정한 요청은 `400` 오류로 거부됩니다. 이 키들은 게이트웨이가 직접 설정하기 때문입니다.

!!! warning

    게이트웨이는 들어오는 요청의 `X-Gateway-*` 헤더를 신뢰합니다. 최종 사용자를 인증한 후 자체 백엔드에서 헤더를 설정하고, 게이트웨이 API 키를 최종 사용자에게 배포하지 마세요. 키와 헤더를 모두 제어하는 호출자는 어떤 한도를 사용할지 선택할 수 있습니다.

## 헤더로 기본 한도 분리하기

기본 지출 한도나 속도 제한은 모든 워크스페이스나 모든 API 키처럼 주체 차원의 모든 구성원에게 같은 한도를 적용합니다. 이를 헤더로 분리하면 값마다 정책을 만들지 않아도 모든 주체와 헤더 값의 쌍에 그 한도가 독립적으로 적용됩니다. 분리된 기본값을 하나의 사용자 그룹, 워크스페이스, 사용자 또는 API 키에 고정하여 해당 주체만 헤더 값마다 한도를 갖게 할 수도 있습니다.

분리된 기본값은 다음 규칙을 따릅니다.

- **기본값마다 헤더 하나**: 헤더 이름만 입력합니다. 버킷을 식별하는 값은 요청이 제공합니다.
- **독립적인 한도**: 각 주체와 헤더 값의 쌍은 구성된 한도를 받습니다. 게이트웨이는 요청이 새 헤더 값을 처음 담고 올 때 이러한 한도를 각각 만듭니다. 구성된 헤더가 없는 요청은 해당 주체의 폴백 한도를 공유합니다.
- **대체**: 조직 전체 기본값을 만들면 두 기본값이 서로 다른 헤더를 사용하더라도 같은 주체 유형에 대한 같은 정책 유형의 기존 조직 전체 기본값을 대체합니다. 고정된 기본값을 만들면 정책 유형, 주체, 헤더가 같은 고정된 기본값만 대체합니다.
- **고정된 기본값이 우선함**: 고정된 기본값은 해당 주체의 요청에 대해 정책 유형, 주체 유형, 헤더가 같은 조직 전체 기본값을 대체합니다. 다른 헤더로 분리되었거나 헤더로 분리되지 않은 기본값은 계속 적용됩니다.

UI에서는 기본 지출 한도에서만 헤더 분리를 제공합니다. 기본 지출 한도를 헤더로 분리하려면 다음과 같이 합니다.

1. **LLM Gateway**로 이동하여 **Policies** 탭을 선택합니다.
1. **+ Policy**를 클릭합니다.
1. **Policy type**에서 **Spend limit**을 선택합니다.
1. 헤더로 분리된 기본 지출 한도의 경우 **Scope**에서 **User Group**, **Workspace**, **User** 또는 **API Key**를 선택합니다. 그런 다음 아래와 같이 합니다.

    - 해당 유형의 모든 주체에 한도를 적용하려면 한도를 기본으로 적용하는 체크박스를 선택합니다.
    - 하나의 주체에 한도를 고정하려면 사용자 그룹, 워크스페이스, 사용자 또는 API 키를 정확히 하나만 선택합니다.

1. **Separate limits by custom header**를 선택합니다.
1. **Header name**에 헤더 이름에서 `X-Gateway-` 뒤에 오는 부분을 입력합니다. 양식의 필드 앞에 이 접두사가 표시됩니다. 예를 들어 `X-Gateway-Customer-Id` 요청 헤더에는 `Customer-Id`를 입력합니다.
1. 지출 한도를 설정한 다음 **Create policy**를 클릭합니다.

정책 테이블의 **Custom dimension** 열에 헤더가 표시됩니다. 예를 들면 "Split by Customer-Id"입니다. 기존 기본 지출 한도를 편집하여 헤더를 추가, 변경 또는 제거할 수도 있습니다. 고정된 기본값에서 헤더를 제거하거나 주체를 변경하려면 해당 기본값을 삭제하고 새 정책을 만드세요.

기본 속도 제한을 헤더로 분리하려면 [LangSmith REST API](smith-api-ref.md)를 통해 `default_rate_limit` 정책을 만드세요. API를 통해 기본 지출 한도나 속도 제한을 고정하려면 주체 매처의 값을 주체의 ID로 설정하세요. 다른 사람이 구성한 기본값을 대체하지 않도록, API를 통해 기본값을 만들기 전에 `policy_type=default_spend_cap` 또는 `policy_type=default_rate_limit`으로 기존 기본값을 나열하세요.

헤더 값마다 다른 한도가 필요하면 대신 명시적 정책을 사용하세요.

## 명시적 헤더 조건 추가하기

명시적 지출, 속도 제한 또는 모델 접근 정책은 정확한 헤더 값 하나와 일치할 수 있습니다. 헤더 값마다 다른 한도를 할당하려면 명시적 정책을 사용하세요.

명시적 헤더 조건은 다음 규칙을 따릅니다.

- **정책마다 조건 하나**: 정책은 헤더 이름 하나와 값 하나를 받습니다.
- **하나의 주체 범위**: 조건을 조직, 사용자 그룹, 워크스페이스, 에이전트, 사용자 또는 API 키 범위와 결합합니다. 정책은 선택한 주체 중 어느 것과도 일치합니다. **Agent** 범위에서 에이전트와 환경을 모두 선택하면 요청이 각각에서 하나씩 일치해야 합니다.
- **헤더가 없으면 일치하지 않음**: 구성된 헤더가 없는 요청은 정책과 일치하지 않습니다.
- **한도는 중첩됨**: 헤더 조건이 없는 지출 한도나 속도 제한과 헤더 조건이 있는 한도에 모두 일치하는 요청은 양쪽 모두에 집계됩니다. 어느 정책이든 요청을 차단할 수 있습니다.
- **조건은 최대 10개**: 정책은 헤더 조건을 포함하여 매처 항목을 최대 10개까지 받습니다.

UI에서는 지출 한도와 속도 제한에 명시적 헤더 조건을 제공하지만 기본값에는 제공하지 않습니다. 추가하려면 다음과 같이 합니다.

1. **LLM Gateway**로 이동하여 **Policies** 탭을 선택합니다.
1. **+ Policy**를 클릭합니다.
1. **Policy type**에서 **Spend limit** 또는 **Rate limit**을 선택합니다.
1. **Scope**에서 주체 유형을 선택한 다음 대상을 선택합니다. **Agent** 범위에서는 [에이전트, 환경 또는 둘 다를 선택](llm-gateway-spend-policies.md#target-agents-and-environments)합니다. **Apply to every ... by default** 체크박스가 나타나면 선택하지 않은 상태로 둡니다. 하나의 주체에 대한 지출 한도에서는 **Separate limits by custom header**도 선택하지 않은 상태로 둡니다.
1. **Custom header condition (optional)**에서 `X-Gateway-` 접두사를 뺀 **Header name**(예: `Customer-Id`)과 일치시킬 **Header value**(예: `acme`)를 입력합니다.
1. 한도를 설정한 다음 **Create policy**를 클릭합니다.

정책 테이블의 **Custom dimension** 열에 헤더 이름과 값이 표시됩니다. 예를 들면 `Customer-Id: acme`입니다.

정책을 만든 후에는 UI에서 헤더 조건을 편집할 수 없습니다. 변경하려면 정책을 삭제하고 새로 만들거나 API를 통해 `subject_matchers`를 업데이트하세요.

모델 접근 정책은 API를 통해서만 헤더 조건을 받습니다. 이 조건은 정책의 계층을 바꾸지 않고 정책을 좁힙니다. 워크스페이스와 헤더로 범위가 지정된 모델 접근 정책은 다른 워크스페이스 정책과 같은 순위이므로, 일치하는 요청은 이들 모두를 충족해야 합니다. 계층이 서로를 재정의하는 방식은 [정책 재정의](llm-gateway-model-access-policies.md#policy-overrides)를 참고하세요. **Model Access** 테이블에는 워크스페이스 이름 옆에 헤더 값이 표시됩니다. 편집 양식에는 헤더 조건이 표시되지 않지만, UI에서 정책을 편집해도 조건은 유지됩니다.

## 최종 고객별 지출 제한하기

리셀러나 멀티 테넌트 애플리케이션은 보통 많은 최종 고객을 대신하여 하나의 [워크스페이스 범위 API 키](llm-gateway-authentication.md#use-a-workspace-scoped-key)로 자체 백엔드에서 게이트웨이를 호출합니다. 고객마다 다른 상한이 필요하면 명시적 헤더 조건을 사용하세요. 모든 고객이 같은 상한을 사용한다면 대신 [하나의 기본 지출 한도를 헤더로 분리](#separate-a-default-limit-by-header)하세요.

### 1단계. 모든 호출에 고객 헤더 보내기

백엔드가 최종 고객을 대신하여 보내는 각 요청에 헤더를 첨부하세요. `<MODEL_ID>`를 [모델 ID](llm-gateway-api-formats.md#choose-a-model-id)로 바꾸세요.

=== "curl"

    ```bash
    curl https://gateway.smith.langchain.com/v1/chat/completions \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -H "X-Gateway-Customer-Id: acme" \
        -d '{"model":"<MODEL_ID>","messages":[{"role":"user","content":"ping"}]}'
    ```

=== "OpenAI SDK"

    ```python
    import os

    from openai import OpenAI

    client = OpenAI(
        base_url="https://gateway.smith.langchain.com/v1",
        api_key=os.environ["LANGSMITH_API_KEY"],
    )
    customer_id = "acme"
    response = client.chat.completions.create(
        model="<MODEL_ID>",
        messages=[{"role": "user", "content": "ping"}],
        extra_headers={"X-Gateway-Customer-Id": customer_id},
    )
    print(response.choices[0].message.content)
    ```

!!! note

    LangSmith 계정이 리전 인스턴스에 있으면 해당하는 [리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway)를 사용하세요.

### 2단계. 한 고객에 대한 상한 만들기

[LangSmith REST API](smith-api-ref.md)를 통해 최종 고객마다 지출 정책을 하나씩 만드세요. `<WORKSPACE_ID>`를 백엔드가 사용하는 API 키를 소유한 워크스페이스의 ID로 바꾸세요.

=== "curl"

    ```bash
    curl -X POST "https://api.smith.langchain.com/v1/platform/gateway-policies" \
        -H "X-Api-Key: $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
              "name": "customer-acme-monthly-cap",
              "policy_type": "spend_cap",
              "action": "block",
              "subject_matchers": [
                {"key": "workspace_id", "value": "<WORKSPACE_ID>"},
                {"key": "customer_id", "value": "acme"}
              ],
              "config": {"window": "monthly", "limit_usd": 250}
            }'
    ```

=== "Python"

    ```python
    import os

    import httpx

    response = httpx.post(
        "https://api.smith.langchain.com/v1/platform/gateway-policies",
        headers={"X-Api-Key": os.environ["LANGSMITH_API_KEY"]},
        json={
            "name": "customer-acme-monthly-cap",
            "policy_type": "spend_cap",
            "action": "block",
            "subject_matchers": [
                {"key": "workspace_id", "value": "<WORKSPACE_ID>"},
                {"key": "customer_id", "value": "acme"},
            ],
            "config": {"window": "monthly", "limit_usd": 250},
        },
        timeout=30.0,
    )
    response.raise_for_status()
    ```

매처 키는 헤더 이름 `X-Gateway-Customer-Id`가 아니라 정규화된 이름 `customer_id`입니다. 정책은 API 키를 소유한 조직에 속합니다.

`subject_matchers`가 이미 존재하는 정책을 POST로 보내면 중복 정책을 추가하는 대신 해당 정책을 업데이트하므로, 이 호출은 반복해도 안전합니다.

기본 워크스페이스 지출 한도가 [같은 헤더로 분리](#separate-a-default-limit-by-header)되어 있으면, 이 워크스페이스의 이 고객에 대해서는 명시적 상한이 기본값을 대체합니다. 기본값이 해당 고객에 대한 한도를 이미 만들었다면, 상한을 POST로 보낼 때 그 한도가 명시적 상한으로 전환됩니다. 명시적 상한을 삭제하면 고객은 기본 한도로 돌아갑니다. 같은 헤더로 분리된 기본 API 키 한도처럼 다른 주체 유형에 대한 기본값은 명시적 상한과 함께 해당 고객에게 자체 한도를 계속 적용합니다.

### 3단계. 정책을 고객 목록과 동기화하기

최종 고객마다 자체 정책이 필요하므로 정책 집합을 고객 목록과 맞춰 유지하세요. 다음 스크립트는 하나의 워크스페이스에 있는 상한을 관리합니다. 현재 고객 모두에 대해 상한을 만들거나 업데이트한 다음, 더 이상 없는 고객의 상한을 삭제합니다.

```python
import os

import httpx

API_URL = "https://api.smith.langchain.com/v1/platform/gateway-policies"
WORKSPACE_ID = os.environ["LANGSMITH_WORKSPACE_ID"]

# Your source of truth: end customer identifier mapped to a monthly cap in USD.
CUSTOMER_CAPS = {"acme": 250.0, "globex": 1000.0, "initech": 50.0}

def matchers_for(customer: str) -> list[dict[str, str]]:
    return [
        {"key": "workspace_id", "value": WORKSPACE_ID},
        {"key": "customer_id", "value": customer},
    ]

def existing_caps(client: httpx.Client) -> dict[str, dict]:
    """Return this workspace's explicit per-customer spend caps, keyed by customer."""
    response = client.get(
        API_URL,
        params={
            "policy_type": "spend_cap",
            "subject_matcher_key": "workspace_id",
            "subject_matcher_value": WORKSPACE_ID,
        },
    )
    response.raise_for_status()
    caps = {}
    for policy in response.json():
        if policy.get("parent_policy_id"):
            continue  # Created by a default spend limit, not by this script.
        matchers = policy["subject_matchers"]
        customer = next((m["value"] for m in matchers if m["key"] == "customer_id"), None)
        if customer is None or len(matchers) != 2:
            continue  # Not a workspace and customer cap.
        caps[customer] = policy
    return caps

def sync() -> None:
    headers = {"X-Api-Key": os.environ["LANGSMITH_API_KEY"]}
    with httpx.Client(headers=headers, timeout=30.0) as client:
        existing = existing_caps(client)

        # Posting an existing matcher set updates that policy, so this both
        # creates caps for new customers and corrects caps that changed.
        for customer, limit_usd in CUSTOMER_CAPS.items():
            client.post(
                API_URL,
                json={
                    "name": f"customer-{customer}-monthly-cap",
                    "policy_type": "spend_cap",
                    "action": "block",
                    "subject_matchers": matchers_for(customer),
                    "config": {"window": "monthly", "limit_usd": limit_usd},
                },
            ).raise_for_status()

        # Deletes this workspace's caps for customers missing from
        # CUSTOMER_CAPS, including caps created outside this script.
        for customer, policy in existing.items():
            if customer not in CUSTOMER_CAPS:
                client.delete(f"{API_URL}/{policy['id']}").raise_for_status()

if __name__ == "__main__":
    sync()
```

목록 엔드포인트는 조직의 모든 정책을 반환하므로, 스크립트는 매처에 이 워크스페이스가 포함된 정책만 요청합니다. 또한 `parent_policy_id`가 있는 정책은 모두 건너뜁니다. 기본 지출 한도가 같은 헤더로 분리되어 있으면 게이트웨이가 헤더 값마다 한도를 만들고, 그 한도에도 `customer_id` 매처가 있기 때문입니다. 건너뛰지 않으면 스크립트가 이를 자체 상한으로 취급하여 삭제하게 됩니다.

고객이 가입하거나, 이탈하거나, 다른 플랜으로 이동할 때마다 스크립트를 실행하세요. 고객 목록이 바뀌지 않은 상태에서 다시 실행해도 안전합니다.

### 4단계. 고객별 지출 읽기

API가 반환하는 각 지출 정책은 정책의 활성 시간 창에 누적된 지출인 `current_spend_usd`를 보고합니다. 이를 사용하여 각 최종 고객에게 사용량을 보여 주거나, 상한에 도달하기 전에 경고하세요. 지출 조회에 실패하면 이 필드가 생략되므로, 값이 없으면 0이 아니라 알 수 없음으로 취급하세요.

3단계와 마찬가지로 `subject_matcher_key`와 `subject_matcher_value`로 목록을 하나의 워크스페이스로 필터링하고, 기본 지출 한도가 만든 한도는 건너뛰세요. 그러지 않으면 같은 헤더로 분리된 기본값이 적용되는 고객이 서로 다른 두 한도로 두 번 나타납니다.

```python
import os

import httpx

WORKSPACE_ID = os.environ["LANGSMITH_WORKSPACE_ID"]

response = httpx.get(
    "https://api.smith.langchain.com/v1/platform/gateway-policies",
    headers={"X-Api-Key": os.environ["LANGSMITH_API_KEY"]},
    params={
        "policy_type": "spend_cap",
        "subject_matcher_key": "workspace_id",
        "subject_matcher_value": WORKSPACE_ID,
    },
    timeout=30.0,
)
response.raise_for_status()

for policy in response.json():
    if policy.get("parent_policy_id"):
        continue  # Created by a default spend limit, not one of your caps.
    matchers = policy["subject_matchers"]
    customer = next((m["value"] for m in matchers if m["key"] == "customer_id"), None)
    if customer is None or len(matchers) != 2:
        continue  # Not a workspace and customer cap.
    # current_spend_usd is absent when the spend lookup fails.
    print(customer, policy.get("current_spend_usd"), policy["config"]["limit_usd"])
```

## 최종 고객별 처리량 제한하기

속도 제한은 같은 주체 매처를 사용합니다. `policy_type`과 `config`를 바꾸면 최종 고객에게 자체 요청 및 토큰 허용량을 부여할 수 있습니다.

```bash
curl -X POST "https://api.smith.langchain.com/v1/platform/gateway-policies" \
    -H "X-Api-Key: $LANGSMITH_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
          "name": "customer-acme-rate-limit",
          "policy_type": "rate_limit",
          "action": "block",
          "subject_matchers": [
            {"key": "workspace_id", "value": "<WORKSPACE_ID>"},
            {"key": "customer_id", "value": "acme"}
          ],
          "config": {
            "version": 1,
            "limits": [
              {"metric": "requests", "window": "minute", "value": 100},
              {"metric": "tokens", "window": "hour", "value": 1000000}
            ]
          }
        }'
```

속도 제한을 고객 목록과 맞춰 유지하려면 [3단계 동기화 스크립트](#step-3-sync-policies-with-your-customer-list)를 수정하세요. 각 고객을 하나의 `limit_usd` 대신 한도 목록에 매핑하고, 그 목록으로 `config`를 만들고, 목록 조회와 생성 호출 모두에서 `policy_type`으로 `rate_limit`을 사용하고, 정책 이름을 변경합니다. 헤더로 분리된 기본 속도 제한도 헤더 값마다 한도를 만들므로, 워크스페이스 필터와 `parent_policy_id` 건너뛰기는 그대로 유지하세요.

지출 상한과 속도 제한은 별개의 계열이므로, 최종 고객은 같은 헤더 값에 대해 각각 하나씩 가질 수 있습니다.

## 함께 보기

- [지출 정책](llm-gateway-spend-policies.md): 조직, 워크스페이스 또는 API 키 같은 범위에 비용 상한을 설정합니다.
- [속도 제한 정책](llm-gateway-rate-limit-policies.md): 롤링 시간 창 안의 요청과 토큰을 제한합니다.
- [모델 접근 정책](llm-gateway-model-access-policies.md): 각 주체가 호출할 수 있는 모델을 제어합니다.
- [LLM Gateway 활동 모니터링하기](llm-gateway-monitoring.md): 지출을 헤더 값별로 분류하고 비용 청구를 위해 귀속시킵니다.
- [LLM Gateway 트레이스 보기](llm-gateway-traces.md): 게이트웨이 트레이스가 저장되는 위치와 정책을 구성할 수 있는 사람을 알아봅니다.
