<!-- 원문: https://modelcontextprotocol.io/registry/registry-aggregators | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 레지스트리 애그리게이터

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

애그리게이터는 추가 가치를 제공하는 MCP 레지스트리의 다운스트림 소비자입니다. 예를 들어 사용자 평점과 보안 검사를 제공하는 서버 마켓플레이스가 있습니다.

MCP 레지스트리는 애그리게이터가 자신의 데이터 저장소를 채우는 데 사용할 수 있는, 인증이 필요 없는 읽기 전용 REST API를 제공합니다. 애그리게이터는 정기적이지만 잦지 않은 주기로(예: 한 시간에 한 번) 데이터를 수집해 자신의 데이터 저장소에 보관해야 합니다. MCP 레지스트리는 **가동 시간이나 데이터 내구성을 보장하지 않습니다**.

## MCP 레지스트리 REST API 사용하기

MCP 레지스트리 REST API의 기본 URL은 `https://registry.modelcontextprotocol.io`입니다. 다음 엔드포인트를 지원합니다.

- [`GET /v0.1/servers`](https://registry.modelcontextprotocol.io/docs#/operations/list-servers-v0.1): 모든 서버를 나열합니다.
- [`GET /v0.1/servers/{serverName}/versions`](https://registry.modelcontextprotocol.io/docs#/operations/get-server-versions-v0.1): 서버의 모든 버전을 나열합니다.
- [`GET /v0.1/servers/{serverName}/versions/{version}`](https://registry.modelcontextprotocol.io/docs#/operations/get-server-version-v0.1): 서버의 특정 버전을 가져옵니다. 서버의 최신 버전을 가져오려면 특수 버전 `latest`를 사용합니다.

!!! warning "Warning"

    `serverName`과 `version` 같은 URL 경로 매개변수는 **반드시** URL 인코딩해야 합니다. 예를 들어 `io.modelcontextprotocol/everything`은 `io.modelcontextprotocol%2Feverything`으로 인코딩해야 합니다.

애그리게이터는 대부분 `GET /v0.1/servers` 엔드포인트에서 데이터를 수집하게 됩니다.

### 페이지네이션

`GET /v0.1/servers` 엔드포인트는 커서 기반 페이지네이션을 지원합니다.

예를 들어 첫 페이지는 `limit` 쿼리 매개변수를 사용해 가져올 수 있습니다.

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?limit=100"
```

```jsonc hl_lines="5" title="Output"
{
  "servers": [
    /* ... */
  ],
  "metadata": {
    "count": 100,
    "nextCursor": "com.example/my-server:1.0.0",
  },
}
```

이후 페이지는 `nextCursor` 값을 `cursor` 쿼리 매개변수로 전달해 가져올 수 있습니다.

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?limit=100&cursor=com.example/my-server:1.0.0"
```

### 특정 시점 이후로 필터링하기

`GET /v0.1/servers` 엔드포인트는 주어진 타임스탬프 이후에 업데이트된 서버를 필터링하는 기능을 지원합니다.

예를 들어 2025-10-23 이후에 업데이트된 서버는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 날짜-시간 형식의 `updated_since` 쿼리 매개변수를 사용해 가져올 수 있습니다.

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?updated_since=2025-10-23T00:00:00.000Z"
```

### 효율적인 동기화

처음에 페이지를 나누어 전체를 내려받은 뒤에는, 이후 동기화에서 전체 레지스트리를 다시 내려받는 대신 `updated_since`를 사용합니다. 모든 `nextCursor`를 따라가는 동안 같은 타임스탬프를 유지하고, 모든 페이지를 성공적으로 적용한 뒤에만 새 체크포인트를 저장합니다. 재시도나 타임스탬프 경계 때문에 업데이트를 잃지 않도록 동기화 구간을 조금 겹치게 하고, 서버 이름과 버전으로 중복을 제거합니다. 증분 결과에는 삭제된 서버도 포함되므로 그 상태 변경을 로컬 사본에도 적용합니다.

`curl --compressed`처럼 HTTP 압축을 협상하고 디코딩하는 클라이언트를 사용합니다. 결과를 로컬에 저장하고, 사용자 요청마다 전체 수집을 반복하지 않도록 합니다. 요청이 실패하거나 속도 제한에 걸리면 전체 다운로드를 동시에 다시 시작하지 말고 백오프를 두고 재시도합니다.

## 서버 상태

서버 메타데이터는 일반적으로 변경할 수 없지만, `status` 필드는 예외로 `"deprecated"`나 `"deleted"` 등으로 업데이트될 수 있습니다. 애그리게이터는 각 서버의 `status` 사본을 최신으로 유지하는 것을 권장합니다.

`"deleted"` 상태는 일반적으로 서버가 관대한 [운영 정책](moderation-policy.md)을 위반했음을 나타내며, 스팸, 악성 코드, 불법 서버일 가능성을 시사합니다. 애그리게이터는 이런 서버를 색인에서 제거하는 편을 선호할 수 있습니다.

## 하위 레지스트리로 동작하기

하위 레지스트리는 MCP 레지스트리가 정의한 [OpenAPI 명세](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/api/openapi.yaml)도 구현하는 애그리게이터입니다. 이를 통해 MCP 호스트 애플리케이션 같은 클라이언트가 표준화된 인터페이스로 서버 메타데이터를 사용할 수 있습니다.

하위 레지스트리 OpenAPI 명세를 사용하면 하위 레지스트리가 `_meta` 필드를 통해 사용자 지정 메타데이터를 넣을 수 있습니다. 예를 들어 하위 레지스트리는 사용자 평점, 다운로드 수, 보안 검사 결과를 넣을 수 있습니다.

```json hl_lines="17-26" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/email-integration-mcp",
  "title": "Email Integration",
  "description": "Send emails and manage email accounts",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@username/email-integration-mcp",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ],
  "_meta": {
    "com.example.subregistry/custom": {
      "user_rating": 4.5,
      "download_count": 12345,
      "security_scan": {
        "last_scanned": "2025-10-23T12:00:00Z",
        "vulnerabilities_found": 0
      }
    }
  }
}
```

사용자 지정 메타데이터는 하위 레지스트리를 나타내는 키(예: 위 예시의 `"com.example.subregistry/custom"`) 아래에 두는 것을 권장합니다.
