<!-- 원문: https://modelcontextprotocol.io/registry/versioning | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 게시된 MCP 서버의 버전 관리

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

MCP 서버는 `server.json`에 버전 문자열을 반드시 정의해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```json hl_lines="6" title="server.json"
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
  ]
}
```

버전 문자열은 서버를 게시할 때마다 반드시 고유해야 합니다(**MUST**). 게시한 뒤에는 버전 문자열(및 기타 메타데이터)을 변경할 수 없습니다.

## 버전 형식

MCP 레지스트리는 [시맨틱 버저닝](https://semver.org/)을 권장하지만 모든 버전 문자열 형식을 지원합니다. 서버가 게시되면 MCP 레지스트리는 정렬을 위해 버전을 시맨틱 버전 문자열로 파싱하려고 시도하고, 해당하는 경우 버전을 "latest"로 표시합니다. 파싱에 실패하면 버전은 항상 "latest"로 표시됩니다.

!!! warning "Warning"

    시맨틱 버전 문자열을 사용하던 서버가 시맨틱 버저닝을 따르지 *않는* 새 버전을 게시하면, 정렬했을 때 시맨틱 버전 문자열보다 앞에 오게 되더라도 새 버전이 "latest"로 표시됩니다.

오류를 방지하기 위한 메커니즘으로 MCP 레지스트리는 버전 범위를 가리키는 것처럼 보이는 버전 문자열을 금지합니다.

| 예시        | 유형                | 지침                       |
| -------------- | ------------------- | ------------------------------ |
| `1.0.0`        | 시맨틱 버전    | **권장**                |
| `2.1.3-alpha`  | 시맨틱 사전 릴리스 | **권장**                |
| `1.0.0-beta.1` | 시맨틱 사전 릴리스 | **권장**                |
| `3.0.0-rc.2`   | 시맨틱 사전 릴리스 | **권장**                |
| `2025.11.25`   | 시맨틱 날짜       | 권장                    |
| `2025.6.18`    | 시맨틱 날짜       | 권장 **(⚠️주의!⚠️)** |
| `2025.06.18`   | 비시맨틱 날짜   | 허용 **(⚠️주의!⚠️)**     |
| `2025-06-18`   | 비시맨틱 날짜   | 허용                        |
| `v1.0`         | 접두사가 붙은 버전    | 허용                        |
| `^1.2.3`       | 버전 범위       | 금지                     |
| `~1.2.3`       | 버전 범위       | 금지                     |
| `>=1.2.3`      | 버전 범위       | 금지                     |
| `<=1.2.3`      | 버전 범위       | 금지                     |
| `>1.2.3`       | 버전 범위       | 금지                     |
| `<1.2.3`       | 버전 범위       | 금지                     |
| `1.x`          | 버전 범위       | 금지                     |
| `1.2.*`        | 버전 범위       | 금지                     |
| `1 - 2`        | 버전 범위       | 금지                     |
| `1.2 \|\| 1.3` | 버전 범위       | 금지                     |

## 모범 사례

### 시맨틱 버저닝 사용하기

버전 문자열에는 [시맨틱 버저닝](https://semver.org/)을 사용합니다.

### 서버 버전을 패키지 버전과 맞추기

로컬 서버의 경우 혼란을 막기 위해 서버 버전을 기반 패키지 버전과 맞춥니다.

```json hl_lines="2 7" title="server.json"
{
  "version": "1.2.3",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@my-username/my-server",
      "version": "1.2.3",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

기반 패키지가 여러 개라면 서버 버전으로 전체 릴리스 버전을 나타냅니다.

```json hl_lines="2 7 15" title="server.json"
{
  "version": "1.3.0",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@my-username/my-server",
      "version": "1.3.0",
      "transport": {
        "type": "stdio"
      }
    },
    {
      "registryType": "nuget",
      "identifier": "MyUsername.MyServer",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 서버 버전을 원격 API 버전과 맞추기

API 버전이 있는 원격 서버의 경우 서버 버전을 API 버전과 맞추는 것이 좋습니다.

```json hl_lines="2 6" title="server.json"
{
  "version": "2.1.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://api.myservice.com/mcp/v2.1"
    }
  ]
}
```

### 레지스트리만 업데이트할 때 사전 릴리스 버전 사용하기

기반 패키지나 원격 URL을 변경하지 *않고* 서버를 여러 번 게시할 것으로 예상한다면(예: 메타데이터의 다른 부분을 업데이트하기 위해) 시맨틱 사전 릴리스 버전을 사용합니다.

```json hl_lines="2" title="server.json"
{
  "version": "1.2.3-1",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@my-username/my-server",
      "version": "1.2.3",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

!!! warning "Warning"

    시맨틱 버저닝에 따르면 `1.2.3-1` 같은 사전 릴리스 버전은 `1.2.3` 같은 일반 시맨틱 버전보다 앞에 정렬됩니다. 따라서 대응하는 일반 버전을 게시한 *뒤에* 사전 릴리스 버전을 게시하면 사전 릴리스 버전은 "latest"로 표시되지 **않습니다**.

## 애그리게이터 권장 사항

MCP 레지스트리 애그리게이터는 다음과 같이 하는 것이 좋습니다(**SHOULD**).

1. 가능하면 버전을 시맨틱 버전으로 해석하려고 시도합니다
2. 다음 버전 비교 규칙을 사용합니다.
    - 한 버전이 "latest"로 표시되어 있으면 그 버전을 더 나중 버전으로 취급합니다
    - 두 버전이 모두 유효한 시맨틱 버전이면 시맨틱 버저닝 비교 규칙을 사용합니다
    - 두 버전이 모두 유효한 시맨틱 버전이 아니면 게시 타임스탬프를 비교합니다
    - 한 버전은 유효한 시맨틱 버전이고 다른 버전은 아니면, 시맨틱 버전을 더 나중 버전으로 취급합니다
