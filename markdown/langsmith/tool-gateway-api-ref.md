<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-api-ref | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway API 레퍼런스

MCP 서버, 자격 증명, 도구 키트, 프로필, MCP 호출을 위한 Tool Gateway API를 살펴봅니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

Tool Gateway API는 [Tool Gateway](tool-gateway.md)를 구성하고 이를 통해 MCP 호출을 보냅니다. 모든 경로는 `/v1/managed-tools`로 시작합니다.

## 기본 URL

호스트는 LangSmith가 실행되는 위치에 따라 다릅니다. [클라우드](#cloud), [BYOC](#byoc), [셀프 호스팅](#self-hosted) 중 하나입니다.

### 클라우드

해당 리전의 API 호스트로 요청을 보내세요. 각 엔드포인트의 플레이그라운드에 있는 서버 메뉴에서도 같은 리전을 선택하세요.

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.smith.langchain.com` |
| GCP EU | `https://eu.api.smith.langchain.com` |
| GCP APAC | `https://apac.api.smith.langchain.com` |
| AWS US | `https://aws.api.smith.langchain.com` |

Azure US 리전에서는 Tool Gateway를 사용할 수 없습니다.

### BYOC

[데이터 플레인 엔드포인트](byoc-usage.md#find-your-data-plane-endpoint)로 요청을 보내세요. 예를 들면 `https://<data_plane_host>/v1/managed-tools/servers`입니다. 데이터 플레인은 LangSmith v0.18 이상을 실행해야 합니다.

### 셀프 호스팅

인스턴스의 API URL인 `https://<host>/api`로 요청을 보내세요. 예를 들면 `https://<host>/api/v1/managed-tools/servers`입니다. `config.basePath`를 설정했다면 `https://<host>/<basePath>/api`를 사용하세요. 설정 방법은 [Tool Gateway 활성화하기](tool-gateway-self-hosted.md)를 참고하세요.

## 엔드포인트

전체 API 레퍼런스는 사이드바의 **Tool Gateway API** 섹션에서 살펴볼 수 있습니다. 엔드포인트는 두 종류입니다.

- **관리 엔드포인트**는 Tool Gateway를 구성합니다. `/servers`는 MCP 서버를 추가하고 나열하며, `/servers/{id}/credential`은 서버에 대한 내 자격 증명을 관리하고, `/kits`는 도구 키트를, `/profiles`는 프로필을 관리하며, `/oidc-connection`은 ID 제공자를 연결합니다.
- **MCP 엔드포인트**는 `tools/list`와 `tools/call` 같은 표준 MCP 메서드로 도구를 나열하고 호출합니다. `/servers/{id}/mcp`는 서버 하나를 노출하고 `/kits/{kit_id}/mcp`는 도구 키트를 노출합니다.

## 인증

`X-Api-Key` 헤더로 LangSmith API 키를 보내거나 `Authorization: Bearer` 헤더로 토큰을 보내세요. `X-Tenant-Id` 헤더에는 워크스페이스 ID를 보내세요. `X-Tenant-Id`는 워크스페이스를 선택할 뿐이며 인증 수단이 아닙니다.

최종 사용자, 에이전트, 프로필로서 도구를 호출하려면 [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.

조직에서 Tool Gateway가 활성화되어 있어야 합니다. 각 엔드포인트에는 필요한 워크스페이스 권한이 나와 있습니다.
