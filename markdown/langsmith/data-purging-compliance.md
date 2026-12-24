<!-- 원문: https://docs.langchain.com/langsmith/data-purging-compliance | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 규정 준수를 위한 데이터 삭제

LangSmith 트레이스 보존 기간을 설정하고, 조직이나 워크스페이스의 확장 보존을 끄고, 트레이스와 데이터셋 예제를 삭제합니다.

이 가이드는 LangSmith에 저장된 데이터의 보존 및 삭제 제어를 다룹니다.

## 데이터 보존

LangSmith는 규정 준수와 저장소 관리에 도움이 되는 자동 데이터 보존 기능을 제공합니다. 다음 수준에서 데이터 보존을 구성하세요.

- **조직 수준**: 기본 보존 등급을 설정하거나 [모든 워크스페이스에서 확장 보존을 비활성화](#disable-extended-retention-for-an-organization)합니다.
- **워크스페이스 수준**: 필요한 권한이 있는 Enterprise 고객은 확장 보존을 워크스페이스 기본값으로 설정하고 보존 기간을 사용자 지정할 수 있습니다. [확장 보존 정책 사용자 지정하기](#customize-extended-retention-policy)를 참고하세요.
- **환경 수준**: 필요한 권한이 있는 고객은 각 [에이전트 환경](agent-environments.md)의 기본 보존 등급을 기본 보존과 확장 보존 중에서 선택해 설정할 수 있습니다. [환경의 기본 보존 변경하기](https://docs.langchain.com/langsmith/billing#change-default-retention-for-an-environment)를 참고하세요. 셀프 호스팅에서는 관리자가 프로젝트별 보존을 켜서 프로젝트가 자체 확장 기간을 사용하게 할 수 있습니다. [셀프 호스팅의 프로젝트 수준 확장 보존](#project-level-extended-retention-for-self-hosted)을 참고하세요.

Cloud, BYOC, 셀프 호스팅에서 각 등급의 보존 기간은 [보존 기간](usage-and-billing.md#retention-periods)을 참고하세요.

## 확장 보존 정책 사용자 지정하기

!!! note

    이 기능은 [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 플랜 고객이 사용할 수 있습니다. [셀프 호스팅](self-hosted.md) Enterprise 고객은 [워크스페이스 수준 구성 절](#workspace-level-extended-retention-for-self-hosted)을 참고하세요.

[Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 고객은 특정 규정 준수 요구 사항을 충족하도록 [워크스페이스](administration-overview.md#workspaces) 수준에서 트레이스의 확장 데이터 보존 기간을 사용자 지정할 수 있습니다. 선택할 수 있는 기간은 호스팅 옵션에 따라 다릅니다. [보존 기간](usage-and-billing.md#retention-periods)을 참고하세요.

!!! note

    보존 기간 변경은 새 트레이스에만 적용됩니다. 기존 트레이스는 영향을 받지 않습니다.

### 확장 보존 구성하기

조직 보존을 변경하려면 Organization Admin과 Operator 역할에 포함된 `organization:retention:manage`가 필요합니다. 워크스페이스 보존을 변경하려면 `workspaces:retention:manage`나 `workspaces:manage`에 더해 `organization:retention:manage`가 필요합니다. 전체 권한 레퍼런스는 [조직 및 워크스페이스 작업](https://docs.langchain.com/langsmith/organization-workspace-operations)을 참고하세요.

=== "UI"

    [LangSmith UI](https://smith.langchain.com)에서 다음과 같이 하세요.

    1. 페이지 아래쪽의 **Settings**로 이동합니다.
    1. **Organization** > **Usage Limits** > **Workspaces**를 선택합니다.
    1. 목록에서 구성할 워크스페이스를 찾습니다.
    1. 해당 워크스페이스의 **Data retention policy** 열 아래에 있는 값을 클릭합니다.
    1. 해당 워크스페이스의 대화 상자에서 **Extended - All traces are retained for** 드롭다운으로 기간을 선택합니다. 드롭다운에는 [호스팅 옵션에서 사용할 수 있는 기간](usage-and-billing.md#retention-periods)이 나열됩니다.
    1. **Save**를 클릭합니다.

=== "API"

    현재 설정을 읽으려면 다음과 같이 하세요.

    **조직 수준**(`organization:read`)

    ```bash
    curl -X GET "https://api.smith.langchain.com/api/v1/orgs/ttl-settings" \
      -H "x-api-key: YOUR_API_KEY"
    ```

    **워크스페이스 수준**(`workspaces:read`)

    ```bash
    curl -X GET "https://api.smith.langchain.com/api/v1/ttl-settings" \
      -H "x-api-key: YOUR_API_KEY"
    ```

    보존 기간을 업데이트하려면 트레이스의 경우 `resource_type`을 `"run"`으로, `ttl_days`를 [호스팅 옵션에서 사용할 수 있는 기간](usage-and-billing.md#retention-periods) 중 하나로 설정하세요.

    **조직 수준**(`organization:retention:manage`)

    ```bash
    curl -X PUT "https://api.smith.langchain.com/api/v1/orgs/ttl-settings" \
      -H "x-api-key: YOUR_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{"resource_type": "run", "ttl_days": 90}'
    ```

    **워크스페이스 수준**(`workspaces:retention:manage` 또는 `workspaces:manage`, 그리고 `organization:retention:manage`)

    ```bash
    curl -X PUT "https://api.smith.langchain.com/api/v1/ttl-settings" \
      -H "x-api-key: YOUR_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{"resource_type": "run", "ttl_days": 90}'
    ```

### 셀프 호스팅의 워크스페이스 수준 확장 보존

셀프 호스팅 [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 고객은 시스템 전체 TTL 설정 대신 워크스페이스 수준의 확장 보존 구성을 사용할 수도 있습니다. 이렇게 하면 환경 변수를 변경하지 않고도 워크스페이스마다 데이터 보존을 더 세밀하게 제어할 수 있습니다.

!!! warning

    Blob 스토리지를 사용한다면 구성하는 사용자 지정 보존 기간마다 **반드시** 수명 주기 규칙을 추가해야 합니다. 예를 들어 워크스페이스를 90일 보존으로 설정하면 Blob 데이터가 `ttl_90d/` 접두사에 기록되며, 자동으로 정리되려면 일치하는 수명 주기 규칙이 필요합니다. 자세한 내용과 예제는 [Blob 스토리지 TTL 구성](self-host-blob-storage.md#custom-retention-prefixes)을 참고하세요.

셀프 호스팅 배포에서 이를 구성하려면 레거시 시스템 전체 방식은 [셀프 호스팅 TTL 문서](self-host-ttl.md)를 참고하거나 [지원팀](https://support.langchain.com)에 문의하세요.

셀프 호스팅에서는 사용자가 선택할 수 있는 기간을 관리자가 정합니다. [사용자가 선택할 수 있는 확장 보존 기간 정하기](self-host-ttl.md#choose-the-extended-retention-periods-users-can-pick)를 참고하세요.

### 셀프 호스팅의 프로젝트 수준 확장 보존

!!! note

    환경별 확장 보존에는 LangSmith v0.18.0 이상이 필요하며 기본적으로 비활성화되어 있습니다. 활성화하려면 [요구 사항](self-host-ttl.md#requirements)을 참고하세요.

셀프 호스팅 고객은 워크스페이스와 같은 기간 중에서 에이전트 환경별로 확장 보존을 설정할 수도 있습니다. 자체 기간이 없는 환경은 워크스페이스 기간을 사용합니다.

워크스페이스에서 [확장 트레이스 보존을 비활성화](#disable-extended-trace-retention)하면, 환경에 자체 확장 기간이 있더라도 해당 에이전트 환경의 새 트레이스는 기본 보존을 사용합니다.

설정하려면 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택하세요. 상단 바에서 **Retention**을 클릭하고 **Extended**를 선택한 다음 기간을 고르거나, 워크스페이스를 따르려면 **Workspace default**를 고르세요. API에서는 환경의 `tracer_session_id`를 사용해 `PATCH /api/v1/sessions/<tracer-session-id>`로 `longlived_ttl_days`를 설정하거나, 다시 워크스페이스를 따르도록 `null`로 설정하세요.

환경의 기간을 늘리려면 `projects:increase-trace-tier` 권한이 필요합니다. 줄이려면 `projects:decrease-trace-tier`가 필요합니다. 환경을 워크스페이스 기본값으로 재설정할 때는 워크스페이스 기간이 더 긴지 짧은지에 따라 둘 중 하나가 필요할 수 있습니다. [RBAC 권한](rbac.md)을 참고하세요.

새 기간은 변경 이후에 수집된 트레이스에만 적용됩니다. 기존 트레이스는 기록될 때의 기간을 유지합니다.

Base 프로젝트에서 피드백 등으로 확장 보존으로 업그레이드된 트레이스는 워크스페이스 기간을 사용합니다. UI는 Base 프로젝트에 기간을 설정하지 않지만 API로는 설정할 수 있습니다. 자체 `longlived_ttl_days`가 있는 Base 프로젝트는 업그레이드된 트레이스에 그 기간을 대신 적용합니다.

프로젝트가 자체 기간을 저장한 뒤에 관리자가 프로젝트별 보존을 끄면, 그 프로젝트는 다시 워크스페이스 기간을 사용합니다.

## 확장 트레이스 보존 비활성화하기

보존 제한은 새 트레이스와 새 업그레이드 요청에 대한 확장 보존을 차단합니다. 조직이나 단일 워크스페이스에 설정할 수 있습니다. 피드백이나 평가를 비활성화하지 않고 새 트레이스를 기본 보존으로 유지하려면 이 제한을 사용하세요. 확장 보존은 기본적으로 허용됩니다.

!!! note

    이 제어는 [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 플랜 고객이 사용할 수 있습니다. 조직 수준의 제한은 셀프 호스팅 LangSmith에서 사용할 수 없습니다.

    워크스페이스 수준의 제한에는 셀프 호스팅 LangSmith Helm 차트 버전 0.18.0 이상이 필요합니다. 이전 데이터 플레인에는 워크스페이스 스위치가 표시되지 않을 수 있습니다.

두 제한 중 어느 것을 변경하든 [Organization Admin과 Operator](rbac.md#organization-roles)에게 부여되는 `organization:retention:manage`가 필요합니다. Workspace Admin 역할만으로는 이 권한이 부여되지 않습니다.

### 조직의 확장 보존 비활성화하기

조직 제한은 현재와 앞으로의 모든 워크스페이스에 적용됩니다. 활성화되어 있는 동안에는 어떤 워크스페이스도 확장 보존을 허용할 수 없습니다. 조직의 확장 보존을 다시 켜더라도 자체 제한이 있는 워크스페이스는 제한된 상태로 유지됩니다.

전체 조직의 확장 보존을 비활성화하려면 다음과 같이 하세요.

1. [LangSmith UI](https://smith.langchain.com)에서 **Settings** > **Organization** > **Data Retention**으로 이동합니다.
1. **Extended Trace Retention**을 끕니다.

### 워크스페이스의 확장 보존 비활성화하기

워크스페이스의 확장 보존을 비활성화하려면 다음과 같이 하세요.

1. **Settings** > **Organization** > **Usage Limits** > **Workspaces**로 이동합니다.
1. 워크스페이스의 **Data retention policy**를 선택합니다.
1. **Disable Extended Trace Retention**을 켭니다.
1. **Save**를 클릭합니다.

### 확장 보존 비활성화의 영향

두 제한 중 하나라도 활성화되어 있는 동안에는 다음과 같이 동작합니다.

- **새 트레이스**: 환경에 저장된 기본값이 확장이더라도 기본 보존을 사용합니다.
- **보존 업그레이드**: 새 요청은 기존 기본 보존 트레이스를 포함해 트레이스를 연장하지 않습니다. 피드백, 평가, 그 밖의 자동화 작업은 보존을 연장하지 않고 계속됩니다.
- **환경 기본값**: 새 환경 기본값을 확장으로 설정하거나 기본 보존인 기본값을 확장으로 변경할 수 없습니다. 기존의 확장 기본값은 저장된 상태로 남지만 새 트레이스에는 적용되지 않습니다.
- **기존 확장 트레이스**: 만료 날짜를 유지합니다. 제한은 보존을 줄이거나 트레이스를 삭제하지 않습니다.
- **저장된 기본 설정**: 환경 기본값과 규칙 및 평가자의 보존 기본 설정은 바뀌지 않습니다. 두 제한이 모두 비활성화되면 이 설정이 다시 적용됩니다.

!!! warning

    변경 사항이 캐시된 설정에 전파되는 데는 시간이 걸립니다. 큐에 있거나 재시도 중인 작업을 포함해 이전에 수락된 업그레이드는 저장한 뒤에도 완료될 수 있습니다. 이 설정은 즉시 적용되거나 소급 적용되는 삭제 제어가 아닙니다.

이 제한은 [보존 기간](#customize-extended-retention-policy), [환경 기본값](https://docs.langchain.com/langsmith/billing#change-default-retention-for-an-environment), 개별 규칙이나 평가자의 제외 설정과 별개입니다. [확장 보존 사용량 제한](usage-and-billing.md#side-effects-of-extended-data-retention-traces-limit)과 달리 피드백과 평가가 보존을 연장하지 않고 계속되도록 합니다.

셀프 호스팅 배포는 버전 0.16.0 이상에서 [장기 보존 트레이스 사용량을 추적하지 않습니다](https://docs.langchain.com/langsmith/granular-usage). **Long-lived only** 필터는 항상 결과가 0개로 표시되므로 이 제한을 확인하는 데 사용할 수 없습니다.

## 트레이스 삭제

트레이스 ID 목록과 해당 세션 ID를 제공해 API로 특정 트레이스를 삭제할 수 있습니다(요청당 최대 트레이스 1000개).

자세한 내용은 [API 명세](https://docs.langchain.com/langsmith/smith-api/run/delete-runs)를 참고하세요.

!!! warning

    모든 트레이스 삭제는 모든 데이터 저장소에서 피드백, 집계, 통계 같은 관련 엔터티를 삭제합니다.

### 삭제 일정

트레이스 삭제는 사용량이 많지 않은 시간에 처리되며 즉시 이루어지지 않습니다. SmithDB는 트레이스를 곧바로 쿼리할 수 없게 만들 수 있습니다. 대부분의 삭제는 6시간 이내에 확정됩니다. 삭제를 확인하려면 데이터를 다시 쿼리해 제거되었는지 확인하세요.

### 특정 트레이스 삭제하기

단일 세션에서 트레이스 ID로 특정 트레이스를 삭제하려면 다음과 같이 하세요.

!!! note

    `session_id`는 삭제하려는 트레이스가 있는 에이전트 환경의 `tracer_session_id`입니다. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택하세요. 환경 이름 옆의 **ID** 배지를 클릭하고 **Tracing Project ID**를 복사하세요.

```bash
curl -X POST "https://api.smith.langchain.com/api/v1/runs/delete" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "trace_ids": ["trace-id-1", "trace-id-2", "trace-id-3"],
    "session_id": "session-id-1"
  }'
```

## 예제 삭제

API를 통해 데이터셋 예제를 직접 삭제할 수 있습니다. API는 데이터 보존 요구 사항에 따라 소프트 삭제와 하드 삭제를 모두 지원합니다.

!!! warning

    하드 삭제는 전체 데이터셋 기록에 걸쳐 지정한 예제의 모든 버전에서 입력, 출력, 메타데이터를 영구적으로 제거합니다.

### 예제 삭제는 두 단계 과정입니다

일괄 작업의 경우 예제 삭제는 다음 두 단계로 진행됩니다.

#### 1. 메타데이터로 예제 검색하기

워크스페이스의 모든 데이터셋에서 메타데이터가 일치하는 모든 예제를 찾습니다.

[GET /examples](https://docs.langchain.com/langsmith/smith-api/examples/read-examples) 요청

- `as_of`는 타임스탬프로 명시적으로 지정해야 합니다. `as_of` 날짜 이전에 만들어진 예제만 반환됩니다.

```bash
curl -X GET "https://api.smith.langchain.com/api/v1/examples?as_of=2024-01-01T00:00:00Z" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "metadata": {
      "user_id": "user123",
      "environment": "staging"
    }
  }'
```

이 요청은 워크스페이스의 모든 데이터셋에서 메타데이터에 `user_id: "user123"` **또는** `environment: "staging"`이 있는 예제를 반환합니다.

#### 2. 예제 하드 삭제하기

예제 ID를 얻었으면 삭제 요청을 보내세요. 그러면 해당 예제에 대해 데이터셋의 모든 버전에서 입력, 출력, 메타데이터가 비워집니다.

[POST /v1/platform/datasets/examples/delete/](https://docs.langchain.com/langsmith/smith-api/examples/hard-delete-examples) 요청

- 요청 본문에 `example_ids`(예제 ID 목록)와 `hard_delete`(불리언)를 지정하세요.

```bash
curl -X POST "https://api.smith.langchain.com/v1/platform/datasets/examples/delete/" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "example_ids": ["example-id-1", "example-id-2", "example-id-3"],
    "hard_delete": true
  }'
```

### 삭제 유형

#### 소프트 삭제(기본값)

- 데이터셋에 입력/출력이 NULL인 삭제 표시(tombstone) 항목을 만듭니다.
- 과거 데이터를 보존하고 데이터셋 버전 관리를 유지합니다.
- 데이터셋의 현재 버전에만 영향을 줍니다.

#### 하드 삭제

- 데이터셋의 모든 버전에서 입력, 출력, 메타데이터를 영구적으로 제거합니다.
- 규정 준수를 위해 모든 버전을 비워야 할 때 데이터를 완전히 제거합니다.
- 요청 본문에 `"hard_delete": true`를 설정하세요.
