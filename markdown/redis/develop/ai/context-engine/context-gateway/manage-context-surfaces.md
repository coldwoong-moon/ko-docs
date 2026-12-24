<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/manage-context-surfaces/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Context Surface 관리하기

Redis 레코드를 읽기 전용 도구로 노출하는 Context Surface를 만든 다음, 데이터 모델을 업데이트하고, 도구를 새로 고치거나, 삭제합니다.

Redis에 저장된 레코드를 읽기 전용 도구를 통해 에이전트가 사용할 수 있게 합니다.

Context Surface는 레코드, 검색 가능한 필드, 관계를 설명하는 데이터 모델에서 도구를 생성하는 Upstream입니다. 에이전트는 Gateway의 MCP(Model Context Protocol) 엔드포인트를 통해 이 도구를 호출합니다.

Surface를 만들어도 레코드를 가져오지 않습니다. 먼저 소스 데이터베이스에 레코드를 로드하세요.

```mermaid
---
config:
  look: neo
---
flowchart LR
    Records[("Records in Redis")] --> Surface["Context Surface"]
    Model["Data model"] -->|Defines entities, fields, and relationships| Surface
    Surface --> Tools["Generated read-only tools"]
    Tools --> Gateway["Gateway MCP endpoint"]
    Gateway --> Agent["Agent"]
```

## 시작하기 전에 {#before-you-begin}

예제는 자체 관리형 배포를 사용합니다. 다음이 필요합니다.

- Gateway, 그 관리 URL, 관리자 토큰. [Gateway와 Upstream 관리하기](manage-gateways.md#before-you-begin)를 참고하세요.
- 등록된 소스 데이터베이스와 그 ID.
- 해당 데이터베이스에 로드된, 데이터 모델과 일치하는 레코드.
- Python `redis-iris` 패키지로 설치한 Iris 명령줄 인터페이스(CLI). [SDK와 CLI 설정](../sdk-and-cli.md)을 참고하세요.
- `jq`와, HTTP 예제를 위한 cURL.

연결 값을 설정합니다.

```bash
export IRIS_CONTEXT_GATEWAY_SERVICE_URL='<administration-url>'
export IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN='<admin-token>'
export IRIS_CONTEXT_GATEWAY_ID='<gateway-id>'
export SURFACE_DATABASE_ID='<surface-database-id>'
export SURFACE_GATEWAY_API="$IRIS_CONTEXT_GATEWAY_SERVICE_URL/iris/v1/context-gateway/gateways/$IRIS_CONTEXT_GATEWAY_ID"
```

## 소스 데이터베이스 선택하기

관리자가 소스 데이터베이스를 등록하고 컨트롤 플레인과 데이터 플레인에 각각 Redis 사용자를 부여합니다. Surface를 만들 때는 엔드포인트나 자격 증명 없이 레지스트리 ID를 제공합니다. [Context Surface 데이터베이스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/configuration/#context-surface-databases)를 참고하세요.

데이터베이스를 선택하기 전에 다음 접근 경계를 확인하세요.

| 경계 | 애플리케이션에 주는 의미 |
| --- | --- |
| Gateway 접근 | Gateway에 접근할 수 있는 모든 에이전트는 그 Gateway에 있는 모든 Surface의 모든 레코드를 읽을 수 있습니다. |
| 접근 태그 | Context Surface는 접근 태그로 결과를 좁히지 않습니다. |
| 공유 소스 데이터베이스 | Surface가 데이터베이스를 공유하는 Gateway들은 서로의 레코드를 읽을 수 있습니다. 레코드를 분리해야 하면 별도의 데이터베이스를 사용하세요. |
| Gateway 스토리지 | 소스 데이터베이스는 캐시와 압축에 사용하는 Gateway 데이터베이스와 분리되어야 합니다. 하나의 Redis 데이터베이스를 둘 다에 사용하지 마세요. |

예제는 `contextSurface.databaseId`를 명시적으로 제공합니다. 데이터베이스 선택은 다음 규칙을 따릅니다.

| 값 | 결과 |
| --- | --- |
| 명시적 데이터베이스 ID | 기본값을 재정의하고 그 데이터베이스를 사용합니다. |
| 기본값이 있는 자체 관리형에서 생략 | 구성된 기본 Surface 데이터베이스를 사용합니다. |
| 기본값이 없는 자체 관리형에서 생략 | `contextSurface.databaseId`에 대해 `400`을 반환합니다. |
| 빈 문자열 또는 `null` | `contextSurface.databaseId`에 대해 `400`을 반환합니다. |
| Redis Cloud에서 생략 | 오류를 반환합니다. Redis Cloud에는 명시적 ID가 필요합니다. |

응답에는 확인된 ID가 `contextSurface.databaseBinding.databaseId`에, 데이터베이스 이름이 `contextSurface.databaseBinding.name`에 포함됩니다. 이름 조회에 실패하면 이름이 없습니다. [기본 데이터베이스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/configuration/#default-databases)를 참고하세요.

## 레코드 설명하기

데이터 모델은 어떤 레코드를 노출할지, 에이전트가 이를 어떻게 쿼리할 수 있는지를 Gateway에 알려 줍니다.

| 모델 요소 | 용도 |
| --- | --- |
| 엔터티 | 의료진이나 위치와 같은 레코드 유형. |
| Redis 키 템플릿 | 엔터티의 레코드를 저장하는 키를 식별합니다. |
| 키 구성 요소 | ID로 조회할 때 레코드의 키를 구성하는 데 사용되는 필드. |
| TAG 인덱스 | 전문 분야별 의료진과 같이 필드를 필터링에 사용할 수 있게 합니다. |
| TEXT 인덱스 | 이름별 위치와 같이 필드를 텍스트 검색에 사용할 수 있게 합니다. |
| 관계 | 의료진의 근무 위치와 같이 필드를 통해 엔터티를 다른 엔터티에 연결합니다. |

진료소 모델에는 `Location`과 `Provider`라는 두 엔터티가 있습니다. 의료진(Provider)에는 전문 분야와 근무 위치가 있습니다. 위치(Location)에는 이름과 도시가 있습니다.

### 데이터 모델 작성하기 {#write-a-data-model}

이 모델을 `clinic-model.json`으로 저장합니다.

```json
{
  "title": "Healthcare scheduling",
  "description": "Clinics and the providers who work at them",
  "entities": [
    {
      "name": "Location",
      "description": "A medical facility where providers see patients",
      "redis_key_template": "location:{id}",
      "fields": [
        {"name": "id", "type": "str", "description": "Location ID", "is_key_component": true, "redis_indices": []},
        {"name": "name", "type": "str", "description": "Facility name", "redis_indices": [{"type": "text", "weight": 1.0}]},
        {"name": "city", "type": "str", "description": "City", "redis_indices": [{"type": "tag"}]}
      ],
      "relationships": []
    },
    {
      "name": "Provider",
      "description": "A clinician who sees patients at one location",
      "redis_key_template": "provider:{id}",
      "fields": [
        {"name": "id", "type": "str", "description": "Provider ID", "is_key_component": true, "redis_indices": []},
        {"name": "specialty", "type": "str", "description": "Specialty", "redis_indices": [{"type": "tag"}]},
        {"name": "location_id", "type": "str", "description": "Home location", "redis_indices": [{"type": "tag"}]}
      ],
      "relationships": [
        {"name": "works_at", "target": "Location", "description": "The provider's home location", "source_field": "location_id"}
      ]
    }
  ],
  "entity_count": 2
}
```

### 모델 제한 확인하기

| 제한 | 해야 할 일 |
| --- | --- |
| JSON 최대 1메비바이트(MiB) | 모델을 이 크기 이내로 유지하세요. |
| 필드당 Redis 인덱스 하나 | 같은 값을 TAG와 TEXT로 모두 검색하려면 두 필드에 저장하고 필드마다 인덱스를 하나씩 지정하세요. |
| `acl_field_mappings` 사용 불가 | 지원되지 않는 이 필드를 생략하세요. 컨트롤 플레인은 이 필드가 포함된 모델을 거부합니다. |

### 텍스트 값 준비하기

레코드를 로드하기 전에 TEXT로 인덱싱되는 값의 줄 바꿈을 공백으로 정규화하세요. Redis TEXT 토큰화는 모든 형태의 줄 바꿈을 안정적으로 단어 경계로 바꾸지는 않습니다. 정규화에 CRLF, LF, CR, 수직 탭, 폼 피드, U+0085, U+2028, U+2029를 포함하세요.

기존 레코드는 정규화된 값으로 다시 쓰세요. 카탈로그를 새로 고치거나 인덱스를 재구축하는 것만으로는 저장된 텍스트가 변경되지 않습니다.

인덱싱된 데이터에 대해 대표적인 쿼리를 테스트하세요. 구두점이 포함된 구문이 문자 그대로의 구문 검색으로 처리된다고 가정하지 마세요.

### 레코드 로드하기

[자체 관리형 API 예제](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/api-examples/)는 빠른 시작에서 사용하는 진료소 레코드를 로드하는 방법을 보여 줍니다. 거기에서 Surface도 만들었다면 [시작하기 전에](#before-you-begin)의 연결 값이 같은 Gateway를 가리키는지 확인하세요. 설정 응답 파일이 있는 디렉터리에서 Surface ID를 로드합니다.

```bash
export SURFACE_ID="$(jq -er '.upstreamId' "surface-$IRIS_CONTEXT_GATEWAY_ID.json")"
```

그런 다음 [생성된 도구 확인하기](#verify-the-generated-tools)로 건너뛰세요.

## Context Surface 만들기

데이터베이스 ID와 데이터 모델로 `CONTEXT_SURFACE` 종류의 Upstream을 만듭니다. `scheduling` 네임스페이스는 Gateway 카탈로그에서 해당 도구를 식별합니다.

=== "CLI"

    ```bash
    iris --json context-gateway upstream add \
      --kind context-surface --name 'Healthcare scheduling' --namespace scheduling \
      --surface-database-id "$SURFACE_DATABASE_ID" --data-model clinic-model.json > surface.json

    export SURFACE_ID="$(jq -er '.upstreamId' surface.json)"
    jq '{upstreamId, revision, initialCatalogFailure}' surface.json
    ```

=== "HTTP"

    ```bash
    jq -n --arg database "$SURFACE_DATABASE_ID" --slurpfile model clinic-model.json \
      '{name: "Healthcare scheduling", namespace: "scheduling", kind: "CONTEXT_SURFACE",
        contextSurface: {databaseId: $database, dataModel: $model[0]}}' > surface-create.json

    curl --fail-with-body --silent --show-error \
      -X POST "$SURFACE_GATEWAY_API/upstreams" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" \
      -H 'Content-Type: application/json' \
      --data-binary @surface-create.json > surface.json
    export SURFACE_ID="$(jq -er '.upstreamId' surface.json)"
    jq '{upstreamId, revision, initialCatalogFailure}' surface.json
    ```

### 생성 결과 확인하기

등록, 도구 게시, 인덱싱은 서로 별개의 결과입니다. 컨트롤 플레인은 생성 요청 중에 도구를 생성하고 게시합니다. 생성에 실패해도 등록은 HTTP `201`로 성공하며, `initialCatalogFailure`가 문제를 설명합니다.

| `initialCatalogFailure.status` | 의미 | 해야 할 일 |
| --- | --- | --- |
| `422` | Surface 데이터베이스가 로그인을 거부했습니다. | 관리자에게 레지스트리 로그인을 수정해 달라고 요청한 다음 새로 고치세요. |
| `424` | Surface 데이터베이스에 연결할 수 없거나, 오류로 응답했거나, 명령을 거부했습니다. | 관리자에게 데이터베이스와 Redis 사용자를 확인해 달라고 요청한 다음 새로 고치세요. |
| `408` | 도구 생성 시간이 초과되었습니다. | 새로 고치세요. |
| `423` | Gateway 또는 테넌트가 일시 중단되었습니다. | 일시 중단이 끝나면 새로 고치세요. |

`400` 응답은 `errors[]`에서 유효하지 않은 멤버를 알려 줍니다. 본문 멤버는 `pointer`에 `/contextSurface/dataModel`과 같은 JSON Pointer를, 사람이 읽을 수 있는 설명으로 `detail`을 사용합니다. 응답은 거부된 자격 증명이나 데이터베이스 주소를 되돌려 보내지 않습니다. 아무것도 쓰이지 않았습니다.

백그라운드 인덱싱이 아직 실행 중일 때 도구가 게시될 수 있습니다. 인덱싱이 끝날 때까지 검색 결과가 불완전할 수 있습니다.

## 생성된 도구 확인하기 {#verify-the-generated-tools}

<a id="list-the-generated-tools"></a>

Surface의 도구 카탈로그를 나열합니다.

=== "CLI"

    ```bash
    iris context-gateway upstream tools "$SURFACE_ID"
    ```

=== "HTTP"

    ```bash
    curl --fail-with-body --silent --show-error \
      "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID/tools" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" | jq .
    ```

생성된 모든 도구는 읽기 전용입니다. 에이전트에는 도구가 `scheduling__filter_provider`와 같이 Surface의 네임스페이스 아래에 표시됩니다.

[빠른 시작](quickstart.md)에 나온 대로 도구를 호출하기 전에 MCP 발견을 사용하여 각 도구의 입력 스키마를 검사하세요.

| 에이전트 작업 | 모델 지원 |
| --- | --- |
| 전문 분야나 위치로 의료진 필터링 | `Provider.specialty`와 `Provider.location_id`의 TAG 인덱스. |
| 위치 이름 검색 | `Location.name`의 TEXT 인덱스. |
| 도시로 위치 필터링 | `Location.city`의 TAG 인덱스. |
| ID로 레코드 조회 | Redis 키 템플릿과 키 구성 요소. |

Provider 모델에는 TEXT로 인덱싱된 필드가 없으므로 텍스트 검색이 아니라 필터링을 지원합니다. 존재하지 않는 ID를 조회하면 성공하고 `null`을 반환합니다.

### 인덱싱이 끝날 때까지 기다리기

Surface를 만들거나, 모델을 업데이트하거나, 새로 고치면 백그라운드 인덱싱이 시작됩니다. 도구 카탈로그가 게시되었다고 해서 인덱싱이 완료된 것은 아닙니다. 결과의 완전성을 확인하기 전에 인덱싱이 끝날 때까지 기다리세요. 결과가 계속 불완전하면 관리자에게 소스 데이터베이스의 인덱스를 검사해 달라고 요청하세요.

## 데이터 모델 업데이트하기 {#change-the-data-model-or-refresh}

`clinic-model.json`을 편집한 다음 완전한 대체 모델을 제출합니다. CLI는 업데이트를 위해 현재 리비전을 읽습니다. HTTP에서는 직접 읽어 `expectedRevision`으로 보내세요.

=== "CLI"

    ```bash
    iris context-gateway upstream update "$SURFACE_ID" --data-model clinic-model.json
    ```

=== "HTTP"

    ```bash
    curl --fail-with-body --silent --show-error \
      "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" > surface.json

    jq -n --arg revision "$(jq -er '.revision' surface.json)" \
      --slurpfile model clinic-model.json \
      '{expectedRevision: $revision, contextSurface: {dataModel: $model[0]}}' > surface-update.json

    curl --fail-with-body --silent --show-error \
      -X PATCH "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" \
      -H 'Content-Type: application/json' \
      --data-binary @surface-update.json > surface.json
    ```

모델과 생성된 도구는 함께 커밋됩니다. 이후 발견은 새 도구를 반환하지만 인덱싱은 아직 진행 중일 수 있습니다.

오래된 리비전은 `412`를 반환합니다. 재시도하기 전에 리소스를 다시 읽고 변경 사항을 조정하세요.

## 도구 새로 고치기

Surface를 새로 고치면 저장된 모델에서 도구를 생성하고 없는 인덱스를 다시 만듭니다.

| 변경 또는 문제 | 조치 |
| --- | --- |
| 새 엔터티, 필드, 인덱스 또는 관계 | 데이터 모델을 업데이트합니다. |
| 초기 도구 생성에 실패함 | 보고된 문제를 해결한 다음 새로 고칩니다. |
| 데이터베이스 인덱스가 없음 | 새로 고쳐 다시 만듭니다. |
| 저장된 텍스트에 줄 바꿈이 있음 | 값을 다시 씁니다. 새로 고침만으로는 정규화되지 않습니다. |

=== "CLI"

    ```bash
    iris context-gateway upstream refresh "$SURFACE_ID"
    ```

=== "HTTP"

    ```bash
    curl --fail-with-body --silent --show-error \
      -X POST "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID/refresh" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" \
      > surface-refresh-response.json
    ```

모델 업데이트나 새로 고침 중에 이루어진 도구 호출은 인덱스가 교체되는 동안 `upstream_error`로 실패할 수 있습니다. 작업이 끝난 후 읽기 전용 호출을 재시도하세요.

결과를 확인하기 전에 [카탈로그를 확인하고](#verify-the-generated-tools) 인덱싱이 끝날 때까지 기다리세요.

## Context Surface 삭제하기

Surface를 삭제하면 등록이 제거되고 소스 데이터베이스에서 인덱스가 삭제됩니다. CLI는 현재 리비전을 읽고 확인을 요청합니다. HTTP에서는 삭제하기 전에 리비전을 읽으세요.

=== "CLI"

    ```bash
    iris context-gateway upstream delete "$SURFACE_ID"
    ```

=== "HTTP"

    ```bash
    curl --fail-with-body --silent --show-error \
      "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" > surface.json

    curl --fail-with-body --silent --show-error \
      -X DELETE "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID?expectedRevision=$(jq -er '.revision | @uri' surface.json)" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN"
    ```

### 인덱스 정리에 실패한 경우

인덱스를 삭제할 수 없어 삭제가 반복해서 `503`을 반환하면, 인덱스 정리 재정의를 사용하여 등록을 제거하세요. 이렇게 하면 데이터베이스에 인덱스가 남습니다. 이후 관리자에게 인덱스를 제거해 달라고 요청하세요.

=== "CLI"

    ```bash
    iris context-gateway upstream delete "$SURFACE_ID" --ignore-index-sweep-failure
    ```

=== "HTTP"

    ```bash
    curl --fail-with-body --silent --show-error \
      -X DELETE "$SURFACE_GATEWAY_API/upstreams/$SURFACE_ID?expectedRevision=$(jq -er '.revision | @uri' surface.json)&ignoreIndexSweepFailure=true" \
      -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN"
    ```

## 다음 단계

- [Gateway를 통해 도구 호출하기](quickstart.md).
- [Gateway와 Upstream 관리하기](manage-gateways.md).
- [에이전트 연결하기](agent-integration.md).
- [제한과 문제 해결 살펴보기](limits.md).
