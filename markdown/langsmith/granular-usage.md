<!-- 원문: https://docs.langchain.com/langsmith/granular-usage | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 세분화된 청구 대상 사용량

워크스페이스, 사용자 및 기타 차원별로 나눈 LangSmith 청구 대상 사용량을 UI나 API로 보고 가져옵니다.

세분화된 사용량은 선택한 시간 범위에서 [조직](administration-overview.md)의 청구 대상 사용량을 워크스페이스나 사용자 같은 차원으로 그룹화해 나누어 보여 줍니다. 이를 사용하여 사용량에 따라 팀에 비용을 청구하고, 가장 많이 소비하는 사용자나 [API 키](create-account-api-key.md#api-keys)를 찾고, 내부 보고용으로 사용량을 내보내세요. 사용량 그래프와 계약 사용량 같은 조직 전체 요약은 [사용량 보기](view-usage.md)를 참고하세요.

세분화된 사용량은 두 가지 청구 대상 영역을 다루며, 둘 다 LangSmith UI에서 보거나 API로 가져올 수 있습니다.

- **트레이스 사용량**: 수집된 트레이스 수입니다.
- **Agent Server 사용량**: [LangSmith Agent Server](billing.md)의 실행된 노드, 에이전트 실행, 에이전트 가동 시간입니다.

조직에 [샌드박스](sandboxes.md)가 활성화되어 있으면 UI에 샌드박스 사용량도 표시됩니다.

## 사전 요구 사항

- 세분화된 사용량 데이터에 접근하려면 [`organization:read` 권한](organization-workspace-operations.md)이 있어야 합니다.
- 읽기 권한이 있는 워크스페이스의 사용량만 볼 수 있습니다.
- **Sandboxes** 하위 탭을 보려면 `organization:billing:read` 권한도 필요합니다.

## 사용 가능 여부

세분화된 사용량은 수집이 활성화된 시점부터 시작되며, LangSmith는 그 이전 날짜의 사용량을 소급해 채우지 않습니다.

### Cloud

LangSmith [Cloud](cloud.md)에서는 세분화된 트레이스 데이터 수집이 2026년 1월 5일에 시작되었습니다. 그 전에 수집된 트레이스의 데이터는 제공되지 않습니다. Agent Server 사용량은 Agent Server 사용량의 전체 보존 기간에 대해 제공됩니다.

### 셀프 호스팅

[셀프 호스팅](self-hosted.md) 인스턴스에서는 Helm 차트 버전에 따라 사용 가능 여부가 달라집니다.

- **트레이스 사용량**: Helm 차트 버전 0.12.35 이상이 필요합니다. Helm 차트 버전 0.12.36 이상에서는 수집이 기본으로 활성화됩니다. 차트 버전 0.12.35를 사용하거나 Helm 값이 기본값을 재정의하는 경우, 수집과 **Granular Usage** 탭을 활성화하려면 `commonEnv`에 다음 환경 변수를 설정하세요.

    ```env
    DEFAULT_ORG_FEATURE_ENABLE_GRANULAR_USAGE_REPORTING=true
    GRANULAR_USAGE_TABLE_ENABLED=true
    ```

- **장기 보존 트레이스 사용량**: 셀프 호스팅 버전 0.16.0 이상에서는 추적되지 않습니다. 이 버전에서 **Long-lived only** 보존 필터는 항상 결과가 0개로 표시됩니다.
- **Agent Server 사용량**: 사용량 롤업을 기본으로 활성화하는 [Helm 차트 버전 0.16.0](https://docs.langchain.com/langsmith/self-hosted-changelog#langsmith-0-16-0) 이상이 필요합니다. Helm 차트 버전 0.16.0-rc.2는 같은 지원을 포함하는 첫 번째 릴리스 후보입니다. Helm 값이 기본값을 재정의하는 경우, 롤업을 활성화하려면 `commonEnv`에 `REMOTE_METRICS_ROLLUP_ENABLED=true`를 설정하세요.

**Granular Usage** 탭이 없거나 데이터가 표시되지 않으면 [셀프 호스팅에서 누락된 사용량 문제 해결하기](#troubleshoot-missing-usage-on-self-hosted)를 참고하세요.

## UI에서 세분화된 사용량 보기

[LangSmith UI](https://smith.langchain.com)에서 세분화된 사용량을 보려면 다음과 같이 하세요.

1. **Settings** > **Organization** > **Usage Dashboard**로 이동하여 **Granular Usage** 탭을 선택합니다.
2. **LangSmith Traces**, **Agent Server**, **Sandboxes** 하위 탭을 전환하여 각 영역을 봅니다. URL에 활성 하위 탭이 `?tab=agent_server`처럼 기록되므로, 페이지를 북마크해 두면 같은 보기로 돌아올 수 있습니다.
3. 컨트롤을 사용하여 다음을 수행합니다.

    - 시간 범위를 선택합니다.
    - **LangSmith Traces**와 **Agent Server** 하위 탭에서 워크스페이스, 프로젝트, 사용자 또는 API 키로 그룹화합니다. UI에서 **Group by Project**가 **Group by Agent environment**로 표시될 수 있습니다. 두 레이블 모두 API에서는 `group_by=project`를 사용합니다. 조직에서 익명 모드를 사용하면 사용자별 그룹화를 사용하지 못할 수 있습니다.
    - 특정 워크스페이스로 필터링합니다.
    - **LangSmith Traces** 하위 탭에서 보존 등급(`All Retention` / `Long-lived only` / `Short-lived only`)으로 필터링합니다.
    - **Sandboxes** 하위 탭에서 리소스 유형으로 필터링하고 워크스페이스나 리소스로 그룹화합니다.

4. **Export CSV**를 클릭하여 활성 탭의 데이터를 다운로드합니다.

하위 탭을 전환해도 시간 범위와 워크스페이스 필터는 유지됩니다. **Agent Server** 하위 탭에는 통계 카드 세 개(Total Nodes Executed / Total Agent Runs / Total Agent Uptime (seconds))가 표시되며, 세 메트릭의 단위가 서로 다르므로 메트릭마다 차트가 하나씩 세로로 쌓여 표시됩니다.

## 쿼리 매개변수

세분화된 사용량 엔드포인트는 다음 쿼리 매개변수를 받습니다.

| 매개변수 | 타입 | 필수 | 설명 |
|-----------|------|----------|-------------|
| `start_time` | datetime | 예 | 시간 범위의 시작(ISO 8601 형식). |
| `end_time` | datetime | 예 | 시간 범위의 끝. `start_time`보다 뒤여야 합니다. |
| `workspace_ids` | UUID 배열 | 아니요 | 결과를 특정 워크스페이스로 필터링합니다. 기본값은 읽을 수 있는 모든 워크스페이스입니다. |
| `kind` | string | 아니요 | `traces`(기본값) 또는 `langsmith_deployments`. 청구 대상 영역을 선택합니다. |
| `group_by` | string | 아니요 | [그룹화할 차원](#grouping-options): `workspace`(기본값), `project`, `user`, `api_key` 또는 `trace_tier`(트레이스 전용). |
| `trace_tier` | string | 아니요 | 트레이스 전용 보존 필터: `longlived` 또는 `shortlived`. 모든 보존 등급을 보려면 생략합니다. `kind=langsmith_deployments`이면 무시됩니다. |

### 일 단위 규약

사용량 데이터는 일 단위로 집계됩니다. 엔드포인트는 API 계층에서 기간을 하루 전체 단위로 정규화합니다.

- `start_time`은 해당 날짜의 UTC 자정으로 내림합니다.
- `end_time`은 다음 UTC 자정으로 올림합니다(이미 자정이면 변화가 없습니다).
- 요청한 기간과 겹치는 날은 모두 하루 전체가 포함됩니다.

따라서 `2026-01-01T12:00:00Z`부터 `2026-01-02T12:00:00Z`까지의 24시간 기간은 1월 1일과 1월 2일 버킷 전체의 사용량을 반환합니다.

### 스트라이드

각 응답의 `stride` 필드는 집계에 사용된 시간 버킷의 크기를 나타내며, 요청한 시간 범위를 기준으로 계산됩니다. 최소 단위는 일별입니다. 하루보다 짧은 기간도 하루 단위 버킷으로 묶입니다.

| 시간 범위 | 집계 | 스트라이드 |
|------------|-------------|--------|
| 31일 이하 | 일별 | `days: 1` |
| 32~93일(약 3개월) | 주별 | `days: 7` |
| 94~366일(약 1년) | 월별 | `days: 30` |
| 366일 초과 | 연별 | `days: 365` |

### 호환성

`kind=langsmith_deployments`를 `group_by=trace_tier`와 함께 사용하면 `400 Bad Request`가 반환됩니다. 보존 등급은 트레이스에만 적용됩니다.

익명 모드가 구성원 신원에 대한 접근을 제한하는 경우 `group_by=user`는 `403 Forbidden`을 반환합니다.

## API 엔드포인트

```
GET /api/v1/orgs/current/billing/granular-usage
```

`kind` 쿼리 매개변수는 청구 대상 영역을 `traces`(기본값) 또는 `langsmith_deployments`로 선택합니다. 두 종류 모두 같은 쿼리 매개변수를 사용하고 시간 버킷으로 나뉜 같은 형태를 반환합니다. 데이터 소스는 서로 분리되어 있으므로 한 종류가 반환한 레코드는 다른 종류에 나타나지 않습니다. `kind`를 생략한 호출자는 트레이스 사용량을 받습니다.

### 트레이스 사용량

트레이스 사용량을 가져오려면 `kind=traces`로 설정하거나 `kind`를 생략하세요.

트레이스는 루트 실행 하나와 그 모든 하위 스팬으로 구성됩니다. LangSmith는 [청구](usage-and-billing.md) 시 이를 한 단위로 집계합니다. 개별 스팬, 토큰, 모델 호출은 따로 집계하지 않습니다.

LangSmith는 최초 트레이스 사용량을 트레이스가 실행된 시점이 아니라 삽입된 시간을 기준으로 기록합니다. 늦게 업로드된 트레이스는 더 나중의 시간 버킷에 나타날 수 있습니다. [보존 업그레이드](usage-and-billing.md#billing-model)도 최초 트레이스보다 나중의 버킷에 나타날 수 있습니다.

!!! note

    트레이스 사용량은 모델 지출이 아니라 트레이스 수를 귀속시킵니다. LLM Gateway를 통해 라우팅된 요청은 [비용 청구를 위해 지출 귀속시키기](llm-gateway-monitoring.md#attribute-spend-for-chargebacks)를 참고하세요. 그 밖의 트레이스에 기록된 모델 비용은 [비용 추적](cost-tracking.md)을 참고하세요.

#### 응답

```json
{
  "stride": {
    "days": 1,
    "hours": 0
  },
  "usage": [
    {
      "time_bucket": "2026-01-15T00:00:00Z",
      "dimensions": {
        "workspace_id": "uuid",
        "workspace_name": "My Workspace"
      },
      "traces": 1500
    }
  ]
}
```

#### 예: 워크스페이스별 트레이스 사용량 가져오기

=== "Python"

    ```python
    import httpx
    from datetime import datetime, timedelta, timezone

    client = httpx.Client(
        base_url="https://api.smith.langchain.com",
        headers={"x-api-key": "<your-api-key>"}
    )

    end_time = datetime.now(timezone.utc)
    start_time = end_time - timedelta(days=30)

    response = client.get(
        "/api/v1/orgs/current/billing/granular-usage",
        params={
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "workspace_ids": ["<workspace-id>"],
            "group_by": "workspace",
        },
    )

    data = response.json()
    for record in data["usage"]:
        print(f"{record['time_bucket']}: {record['traces']} traces")
    ```

=== "cURL"

    ```bash
    curl -X GET "https://api.smith.langchain.com/api/v1/orgs/current/billing/granular-usage?\
    start_time=2026-01-01T00:00:00Z&\
    end_time=2026-01-15T00:00:00Z&\
    workspace_ids=<workspace-id>&\
    group_by=workspace" \
      -H "x-api-key: <your-api-key>"
    ```

#### 예: 장기 보존으로만 필터링하여 사용자별 트레이스 사용량 가져오기

=== "Python"

    ```python
    response = client.get(
        "/api/v1/orgs/current/billing/granular-usage",
        params={
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "workspace_ids": ["<workspace-id>"],
            "group_by": "user",
            "trace_tier": "longlived",
        },
    )

    data = response.json()
    for record in data["usage"]:
        user_email = record["dimensions"].get("user_email", "Unknown")
        print(f"{user_email}: {record['traces']} long-lived traces")
    ```

### Agent Server 사용량

Agent Server 사용량을 가져오려면 `kind=langsmith_deployments`로 설정하세요. 각 레코드에 세 가지 메트릭이 함께 들어 있으므로, 요청 하나로 **Agent Server** 하위 탭에 표시되는 모든 내용이 반환됩니다. 셀프 호스팅 버전 요구 사항은 [사용 가능 여부](#self-hosted)를 참고하세요.

#### 응답

```json
{
  "stride": {
    "days": 1,
    "hours": 0
  },
  "usage": [
    {
      "time_bucket": "2026-01-15T00:00:00Z",
      "dimensions": {
        "workspace_id": "uuid",
        "workspace_name": "My Workspace"
      },
      "nodes_executed": 12500,
      "agent_runs": 320,
      "agent_uptime_seconds": 86400
    }
  ]
}
```

| 필드 | 설명 |
|-------|-------------|
| `nodes_executed` | 시간 버킷에서 실행된 LangGraph 노드의 총수. |
| `agent_runs` | 시간 버킷의 총 에이전트 실행(그래프 호출) 수. |
| `agent_uptime_seconds` | 모든 Agent Server 레플리카에 걸쳐 합산한 레플리카 총 가동 시간(초). 청구서에 사용되는 중복 제거된 대기(standby) 시간(분)은 청구 파이프라인이 별도로 계산합니다. 이 필드는 세부 내역 확인과 분석을 위해 제공되는 원시 합계입니다. |

#### 예: 워크스페이스별 Agent Server 사용량 가져오기

=== "Python"

    ```python
    response = client.get(
        "/api/v1/orgs/current/billing/granular-usage",
        params={
            "kind": "langsmith_deployments",
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "workspace_ids": ["<workspace-id>"],
            "group_by": "workspace",
        },
    )

    data = response.json()
    for record in data["usage"]:
        print(
            f"{record['time_bucket']}: "
            f"{record['nodes_executed']} nodes, "
            f"{record['agent_runs']} runs, "
            f"{record['agent_uptime_seconds']}s uptime"
        )
    ```

=== "cURL"

    ```bash
    curl -X GET "https://api.smith.langchain.com/api/v1/orgs/current/billing/granular-usage?\
    kind=langsmith_deployments&\
    start_time=2026-01-01T00:00:00Z&\
    end_time=2026-01-15T00:00:00Z&\
    workspace_ids=<workspace-id>&\
    group_by=workspace" \
      -H "x-api-key: <your-api-key>"
    ```

## CSV 내보내기

```
GET /api/v1/orgs/current/billing/granular-usage/export
```

`kind`를 포함해 데이터 엔드포인트와 같은 쿼리 매개변수를 사용합니다. (시간 버킷, 차원) 튜플마다 한 행이 있는 CSV 파일을 반환합니다. 선택한 `group_by`와 일치하는 차원 열만 채워집니다.

`kind=traces`이면 값 열은 `Traces`입니다. `kind=langsmith_deployments`이면 값 열은 `Nodes Executed`, `Agent Runs`, `Agent Uptime (seconds)`입니다.

| 열 | 포함되는 경우 |
|--------|--------------|
| Time Bucket Start | 항상 |
| Time Bucket End | 항상 |
| Workspace ID / Name | 항상(`group_by=workspace`일 때 채워짐) |
| Project ID / Name | 항상(`group_by=project`일 때 채워짐) |
| User ID / Email | 항상(`group_by=user`일 때 채워짐) |
| API Short Key | 항상(`group_by=api_key`일 때 채워짐) |
| Data Retention | `kind=traces`(`group_by=trace_tier`일 때 채워짐) |
| Traces | `kind=traces` |
| Nodes Executed / Agent Runs / Agent Uptime (seconds) | `kind=langsmith_deployments` |

값이 `=`, `+`, `-`, `@`, 탭 또는 캐리지 리턴으로 시작하는 셀은 Excel / Google Sheets / LibreOffice에서 스프레드시트 수식으로 평가되지 않도록 앞에 탭을 붙입니다.

=== "Python"

    ```python
    response = client.get(
        "/api/v1/orgs/current/billing/granular-usage/export",
        params={
            "kind": "langsmith_deployments",
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "workspace_ids": ["<workspace-id>"],
            "group_by": "workspace",
        },
    )

    with open("deployment_usage_report.csv", "wb") as f:
        f.write(response.content)
    ```

=== "cURL"

    ```bash
    curl -X GET "https://api.smith.langchain.com/api/v1/orgs/current/billing/granular-usage/export?\
    kind=langsmith_deployments&\
    start_time=2026-01-01T00:00:00Z&\
    end_time=2026-01-15T00:00:00Z&\
    workspace_ids=<workspace-id>&\
    group_by=workspace" \
      -H "x-api-key: <your-api-key>" \
      -o deployment_usage_report.csv
    ```

## 그룹화 옵션

`group_by` 매개변수는 사용량 데이터를 집계하는 방식을 결정합니다.

| 값 | 설명 | 반환되는 차원 | 사용 가능 대상 |
|-------|-------------|---------------------|---------------|
| `workspace` | 워크스페이스별 그룹화 | `workspace_id`, `workspace_name` | 두 종류 모두 |
| `project` | 프로젝트별 그룹화 | `project_id`, `project_name` | 두 종류 모두 |
| `user` | 사용자별 그룹화 | `user_id`, `user_email` | 두 종류 모두 |
| `api_key` | API 키별 그룹화 | `api_key_id`, `api_key_short_key` | 두 종류 모두 |
| `trace_tier` | 보존 등급별 그룹화 | `trace_tier` | 트레이스만 |

트레이스 사용량에서 "프로젝트"는 [LangSmith 트레이서 세션](observability-concepts.md)을 가리킵니다. Agent Server 사용량에서 "프로젝트"는 Agent Server(배포된 에이전트)를 가리킵니다.

에이전트의 총 트레이스 사용량을 구하려면 `project`로 그룹화하고 해당 에이전트의 [환경](agent-environments.md)에 해당하는 행을 합산하세요. LangSmith는 환경용으로 만드는 추적 프로젝트의 이름을 `<agent>-<environment>` 형식으로 지정합니다(예: `support-triage-production`). 에이전트보다 먼저 만들어진 프로젝트는 기존 이름을 유지합니다.

## 셀프 호스팅에서 누락된 사용량 문제 해결하기

셀프 호스팅 인스턴스에서 **Granular Usage** 탭이 없거나 예상보다 적은 사용량이 표시되면 다음을 확인하세요.

- **탭이 없음**: 이 탭은 조직에 세분화된 사용량 보고나 샌드박스가 활성화되어 있을 때 나타납니다. Helm 차트 버전과 환경 변수를 [사용 가능 여부](#self-hosted)와 대조해 확인하세요.
- **이전 날짜가 비어 있음**: 수집은 활성화한 시점에 시작됩니다. LangSmith는 그 이전의 사용량을 소급해 채우지 않습니다.
- **온라인 인스턴스에서 최근 사용량이 없음**: 온라인 라이선스에서는 인스턴스가 [청구 텔레메트리](self-host-egress.md#billing-telemetry)로 보고한 사용량만 페이지에 표시됩니다. 기록되었지만 아직 보고되지 않았거나 보고에 실패한 사용량은 나타나지 않습니다. 인스턴스가 `beacon.langchain.com`에 연결할 수 있는지 확인하세요.

오프라인(에어갭) 라이선스를 사용하는 인스턴스는 사용량을 보고할 수 없으므로 기록된 사용량을 모두 표시합니다.

## 함께 보기

- [사용량 그래프, 계약 사용량 및 기타 사용량 보기 비교하기](view-usage.md)
- [계정의 청구 관리하기](billing.md)
- [조직과 워크스페이스 작업](organization-workspace-operations.md)
