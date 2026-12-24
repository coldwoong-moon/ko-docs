<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/mcp-catalog/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP Catalog 도구

_에이전트가 필요할 때 Docker MCP Catalog에서 원격 MCP 서버를 찾아 활성화하게 합니다._

## 개요

`mcp_catalog` 도구 세트를 사용하면 에이전트가 [Docker MCP Catalog](https://hub.docker.com/search?q=&type=mcp)에서 선별한 일부 서버에 접근할 수 있습니다. 여기에 포함된 모든 서버는 **streamable-http** 전송으로 연결할 수 있으므로, Docker Agent가 MCP 게이트웨이나 로컬 하위 프로세스 없이 직접 통신할 수 있습니다.

서버는 기본적으로 활성화되어 있지 **않습니다**. 대신 이 도구 세트는 에이전트가 턴이 진행되는 동안 서버를 검색하고, 활성화하고, 비활성화하는 데 사용하는 소수의 메타 도구를 노출합니다. 활성화하지 않은 서버의 도구는 숨겨져 있으므로, 에이전트가 전혀 사용하지 않을 수백 개의 도구 정의로 프롬프트가 넘치지 않습니다.

!!! note "Note"

    **사용 시기**

    필요한 서드파티 서비스(Notion, Stripe, Brave Search 등)를 YAML에 미리 고정하지 않고 에이전트가 *런타임에 결정*하게 하려면 `mcp_catalog`를 사용하세요. 서버 집합이 정해져 있다면 각 서버를 [`type: mcp`](../../configuration/tools/index.md#mcp-tools)로 직접 선언하세요. 카탈로그는 순수한 `type: mcp` 항목에는 필요 없는 메타 도구 계층을 추가합니다.

## 구성

```yaml
toolsets:
  - type: mcp_catalog
```

카탈로그는 `docker-agent` 바이너리에 내장되어 있으며 릴리스마다 갱신됩니다. 기본적으로 내장된 부분 집합의 모든 서버가 제공됩니다.

### 제공되는 서버 제한하기

두 가지 선택적 목록으로 도구 세트가 제공하는 서버를 좁힐 수 있습니다. 그러면 에이전트에 전체 카탈로그 대신 목적에 맞고 예측 가능한 메뉴가 표시됩니다.

- **`allowed_servers`**: 비어 있지 않으면 이 카탈로그 서버 id**만** 검색하고 활성화할 수 있으며, 다른 항목은 모두 숨겨집니다.
- **`blocked_servers`**: 제공되는 집합에서 개별 id를 제거합니다. `allowed_servers` **다음에** 적용되므로 두 목록에 모두 있는 서버는 차단됩니다(차단이 허용보다 우선합니다).

두 목록 모두 서버 id(`search_remote_mcp_servers`가 반환하는 `id` 필드)를 받습니다. 목록이 비어 있거나 생략되면 해당 필터가 비활성화됩니다.

```yaml
toolsets:
  - type: mcp_catalog
    allowed_servers:
      - docker-docs
      - microsoft-learn
      - hugging-face
    blocked_servers:
      - gitmcp
```

## 메타 도구

모델에는 최대 다섯 개의 도구가 노출됩니다. 비활성화와 인증 재설정 도구는 서버가 하나 이상 활성화된 뒤에만 나타나므로, 에이전트가 무언가를 활성화하기 전까지 메타 도구의 노출 범위가 최소로 유지됩니다.

| 도구                            | 표시 시점               | 설명                                                                                                                                                 |
| ------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search_remote_mcp_servers`     | 항상                    | id, 제목, 설명, 범주, 태그를 대소문자 구분 없이 퍼지 검색합니다. id, 인증 요구 사항(`oauth` / `none`), URL을 반환합니다. |
| `enable_remote_mcp_server`      | 항상                    | id로 서버를 활성화합니다. 연결(및 필요한 OAuth 핸드셰이크)이 완료될 때까지 **차단됩니다**. 성공하면 서버의 도구를 즉시 사용할 수 있으며, 모델은 같은 턴에서 사용자의 원래 요청을 계속 처리합니다. |
| `list_remote_mcp_servers`       | 항상                    | 현재 활성화된 서버와 연결 상태를 표시합니다.                                                                                                         |
| `disable_remote_mcp_server`     | 첫 활성화 이후          | 서버를 중지하고 활성 집합에서 해당 도구를 제거합니다.                                                                                                |
| `reset_remote_mcp_server_auth`  | 첫 활성화 이후          | 저장된 OAuth 자격 증명을 삭제하여 다음 활성화 때 새로운 인가 흐름이 시작되게 합니다. `none` 서버에는 아무 동작도 하지 않습니다. |

### 워크플로

1. 에이전트가 사용자의 의도에 맞는 키워드(`"notion"`, `"stripe"`, `"docs"`, `"browser"`, `"grafana"` 등)로 `search_remote_mcp_servers`를 호출합니다.
2. 일치하는 서버 id를 골라 `enable_remote_mcp_server`를 호출합니다. **`enable`은** MCP 핸드셰이크(및 필요한 OAuth 흐름)가 완료될 때까지 **차단됩니다**.

    - 성공하면 **같은 턴에서** 서버의 도구를 사용할 수 있습니다. 에이전트는 사용자의 원래 요청으로 바로 넘어가며, 다시 요청할 필요가 없습니다.
    - 실패하면(사용자가 인가 대화 상자를 닫았거나 서버가 거부한 경우) 도구가 구체적인 이유를 명시한 오류 결과를 반환하므로, 에이전트가 서버에 연결된 것처럼 행동하지 않고 복구할 수 있습니다.

3. 새로 활성화된 도구를 다른 도구와 똑같이 사용합니다.
4. 작업이 끝나면 `disable_remote_mcp_server`를 호출하여 활성 집합에서 서버를 제거합니다.

## 인증

카탈로그에는 Docker Agent가 직접 인증할 수 있는 서버만 포함되므로 인증 방식은 두 가지입니다.

- **`oauth`**: `enable_remote_mcp_server`가 elicitation 파이프라인(YAML로 선언한 원격 MCP 도구 세트가 사용하는 것과 동일)을 통해 인가 URL을 표시하고, 사용자가 인가하거나 취소할 때까지 차단됩니다. 사용자가 인가하면 토큰이 OS 키링에 저장되어 이후 실행에서 재사용됩니다. 토큰을 지우려면 `reset_remote_mcp_server_auth`를 사용하세요. 사용자가 대화 상자를 닫으면 `enable`은 거절되었음을 명시한 오류 결과를 반환하므로 에이전트가 다시 시도할지 물어볼 수 있습니다.
- **`none`**: 인증이 없습니다. 활성화하는 즉시 서버에 연결할 수 있습니다.

호출자가 API 키를 제공해야 하는 서버는 의도적으로 카탈로그에서 제외했습니다. 이러한 서버를 사용하려면 [`type: mcp`](../../configuration/tools/index.md#mcp-tools)로 명시적으로 선언하고 환경 변수로 키를 제공하세요.

## 예

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Agent that can on-demand connect to remote MCP servers from the Docker MCP Catalog.
    instruction: |
      You can discover and activate remote MCP servers on demand.
      Use search_remote_mcp_servers to find a server matching the
      user's intent, then enable_remote_mcp_server to activate it.
      Be conservative: enable only the servers you actually need for
      the task at hand. Disable a server with disable_remote_mcp_server
      once you are done with it.
    toolsets:
      - type: mcp_catalog
```

바로 실행할 수 있는 전체 구성은 [`examples/mcp_catalog.yaml`](https://github.com/docker/docker-agent/blob/main/examples/mcp_catalog.yaml)에 있습니다. 허용/차단 목록으로 선별한 변형은 [`examples/mcp_catalog_filtered.yaml`](https://github.com/docker/docker-agent/blob/main/examples/mcp_catalog_filtered.yaml)에 있습니다.

## 참고 사항 및 제한 사항

- **Streamable-http 전용.** 카탈로그는 로컬 하위 프로세스나 MCP 게이트웨이가 필요한 서버를 의도적으로 제외합니다. 이러한 서버는 대신 [`type: mcp`](../../configuration/tools/index.md#mcp-tools)로 선언하세요.
- **릴리스마다 달라지는 카탈로그 구성.** 사용 가능한 서버 집합은 통합이 추가되거나 제거됨에 따라 Docker Agent 릴리스마다 업데이트됩니다. 한 릴리스에 있던 서버가 다음 릴리스에는 없을 수 있습니다.
- **차단 방식의 활성화.** DNS, TCP, MCP 핸드셰이크와 모든 OAuth 흐름은 `enable_remote_mcp_server` 안에서 동기적으로 수행되므로 에이전트가 같은 턴에서 확정적인 결과를 얻습니다. 하지만 시작할 때는 런타임이 비대화형으로 도구를 탐색합니다(`mcp.WithoutInteractivePrompts`). 이때 OAuth가 보류 중인 서버는 빠르게 실패하고 다음 대화형 턴으로 조용히 미뤄집니다. 대화 상자를 띄울 수 없는, 사이드바 전용 도구 수 집계 단계도 마찬가지입니다.
- **프롬프트 검색 미지원.** MCP 프롬프트 조회(`/prompts`)는 YAML로 선언한 `mcp` 도구 세트를 직접 순회하며, 카탈로그를 통해 활성화된 서버가 노출하는 프롬프트는 표시되지 않습니다. 기본 인터페이스인 도구는 정상적으로 작동합니다.
- **빌드 시점에 고정.** 서버 목록은 바이너리에 내장되어 있습니다. 새 항목은 Docker Agent 릴리스마다 추가됩니다.

!!! tip "Tip"

    **권한과 함께 사용하기**

    어떤 서드파티 서비스와 통신할지 에이전트가 결정하므로, 이 도구 세트는 주변 도구(파일 시스템 쓰기, 셸 명령)에 명시적인 [권한](../../configuration/permissions/index.md)을 설정해 함께 사용할 때 가장 효과적입니다. 그러면 잘못 선택된 서버가 눈에 띄지 않게 데이터를 유출할 수 없습니다.
