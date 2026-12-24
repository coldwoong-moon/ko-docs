<!-- 원문: https://modelcontextprotocol.io/extensions/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 확장 개요

Model Context Protocol의 선택적 확장

# MCP 확장

MCP 확장은 핵심 프로토콜을 넘어서는 기능을 정의하는, 명세에 대한 선택적 추가 사항입니다. 확장은 모듈식 기능(예: 인증 같은 별개의 기능), 전문화된 기능(예: 특정 산업의 로직), 실험적 기능(예: 핵심 편입 가능성을 두고 육성 중인 기능)을 가능하게 합니다.

확장은 `{vendor-prefix}/{extension-name}` 형식의 고유한 *확장 식별자*로 구분합니다. 예를 들면 `io.modelcontextprotocol/oauth-client-credentials`입니다. 식별자는 [`_meta` 키](https://modelcontextprotocol.io/specification/draft/basic#_meta)와 같은 규칙을 따르며 접두사가 필수입니다. 공식 확장은 `io.modelcontextprotocol` 공급업체 접두사를 사용합니다.

!!! tip "Tip"

    서드파티 확장을 만든다면 충돌을 피하기 위해 소유한 도메인 이름을 뒤집어 공급업체 접두사로 사용합니다(Java 패키지 이름 규칙과 비슷합니다). 예를 들어 `example.com`을 소유한 회사는 `com.example/`을 접두사로 사용합니다(예: `com.example/my-extension`).

## 확장의 수명 주기

모든 확장은 세 단계 중 하나에 있으며, 이후 핵심 명세로 승격될 수 있습니다. 단계에 따라 어떤 변경이 허용되는지, 누가 변경을 승인하는지, 구현자가 무엇을 기대할 수 있는지가 정해집니다. 자세한 내용은 [SEP-3392: 확장 수명 주기](https://modelcontextprotocol.io/seps/3392-extension-lifecycle)를 참고하세요.

| 단계 | 프로토콜 변경 | 변경 승인자 | 진입 | 구현자가 기대할 수 있는 것 |
| --- | --- | --- | --- | --- |
| **실험(Experimental)** | 언제든지 예고 없이 모든 변경 가능 | 확장 메인테이너 | 확장 메인테이너가 추가하거나, 메인테이너 누구나 `experimental-ext-` 저장소를 생성 | 없음. 설계가 바뀌거나 사라질 수 있습니다. |
| **베타(Beta)** | 모든 변경 가능, 단 호환성이 깨지는 변경은 드물 것으로 예상 | 확장 메인테이너 | 확장 트랙 SEP | 실제 사용을 환영합니다. 호환성이 깨지는 변경은 문서화됩니다. |
| **안정(Stable)** | 새 핵심 프로토콜 리비전과 함께인 경우만 가능 | 확장 메인테이너 | 두 번째 확장 트랙 SEP | 하나의 프로토콜 리비전 안에서는 동작이 고정됩니다. |

확장은 실험 단계에서 시작하며, 코어 메인테이너가 기록된 투표로 요건을 면제하지 않는 한 반드시 베타를 거쳐야 합니다. 베타에서는 안정 단계가 되거나, 표준 트랙 SEP를 통해 핵심 명세로 승격됩니다. 안정 확장도 나중에 승격될 수 있습니다. 각 베타 확장은 안정과 핵심 중 의도하는 목적지를 명시하며, 이 목적지는 베타 기간에 바뀔 수 있습니다.

단계가 바뀌어도 확장의 식별자는 바뀌지 않습니다.

## 공식 확장 저장소

공식 확장은 [Model Context Protocol GitHub 조직](https://github.com/modelcontextprotocol/) 안에서 `ext-` 접두사가 붙은 저장소에 있습니다. 한 저장소에 서로 관련된 여러 확장이 각기 다른 단계로 들어 있을 수 있습니다. 저장소 안에서는 확장의 명세가 있는 디렉터리가 단계를 나타냅니다. `specification/experimental/`, `specification/beta/`, `specification/stable/` 중 하나입니다. 핵심 명세로 승격되었거나 종료된 확장은 `specification/archived/`로 옮깁니다.

수명 주기가 생기기 전에 만들어진 저장소는 아직 이 구조로 옮겨 가는 중이므로, 각 확장의 현재 단계는 아래 표를 기준으로 합니다.

### MCP 인가 확장

- **[modelcontextprotocol/ext-auth](https://github.com/modelcontextprotocol/ext-auth)**: 핵심 명세를 넘어서는 보조 인가 메커니즘을 위한 확장입니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [OAuth 클라이언트 자격 증명](auth/oauth-client-credentials.md) | 안정 | 기계 간 인증을 위한 OAuth 2.0 클라이언트 자격 증명 흐름입니다. |
| [엔터프라이즈 관리형 인가](auth/enterprise-managed-authorization.md) | 안정 | 중앙 집중식 접근 제어가 필요한 엔터프라이즈 환경을 위한 프레임워크입니다. |

### MCP Apps

- **[modelcontextprotocol/ext-apps](https://github.com/modelcontextprotocol/ext-apps)**: 대화형 MCP 클라이언트의 인터랙티브 UI 요소를 위한 확장입니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [MCP Apps](apps/overview.md) | 안정 | MCP 서버가 대화 안에 인터랙티브 UI 요소(차트, 양식, 동영상 플레이어)를 인라인으로 표시할 수 있게 합니다. |

MCP Apps 만들기를 시작하려면 [빠른 시작 가이드](apps/build.md#getting-started)를 보거나 전체 [MCP Apps 문서](https://apps.extensions.modelcontextprotocol.io/api/documents/Quickstart.html)를 읽어 보세요.

### MCP 작업

- **[modelcontextprotocol/ext-tasks](https://github.com/modelcontextprotocol/ext-tasks)**: 오래 걸리는 작업을 위한 확장입니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [MCP 작업](tasks/overview.md) | 베타, 핵심으로 승격 예정 | 폴링, 진행 중 입력, 영속적인 핸들을 갖춘 오래 걸리는 작업의 비동기 실행입니다. |

### MCP 기반 스킬

- **[modelcontextprotocol/ext-skills](https://github.com/modelcontextprotocol/ext-skills)**: MCP 서버에서 에이전트 스킬을 탐색하고 읽습니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [MCP 기반 스킬](skills/overview.md) | 베타, 목적지 미정 | MCP 리소스를 통해 워크플로 지침을 탐색하고 보조 파일을 읽습니다. |

시작하려면 [스킬 개요](skills/overview.md)를, 구현 지원 여부는 [클라이언트 지원표](client-matrix.md)를 참고하세요.

### MCP 서버 카드

- **[modelcontextprotocol/ext-server-card](https://github.com/modelcontextprotocol/ext-server-card)**: MCP 서버 메타데이터의 HTTP 탐색입니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [서버 카드](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) | 베타, 목적지 미정 | 클라이언트가 서버에 연결하기 전에 서버의 메타데이터를 탐색할 수 있게 합니다. |

### MCP 이벤트

- **[modelcontextprotocol/ext-events](https://github.com/modelcontextprotocol/ext-events)**: 업스트림 시스템의 이벤트 구독입니다.

| 확장 | 단계 | 설명 |
| --- | --- | --- |
| [이벤트](events/overview.md) | 베타, 목적지 미정 | 업스트림 이벤트를 구독하고 폴링, 푸시, 웹훅으로 받습니다. |

## 실험적 확장

실험적 확장은 [워킹 그룹과 관심 그룹](https://modelcontextprotocol.io/community/working-interest-groups)이 SEP 이전에, 또는 SEP와 병행해 아이디어의 프로토타입을 만들고 확장 개념을 함께 다듬을 수 있는 육성 경로를 제공합니다.

실험적 확장은 기존 `ext-` 저장소의 `specification/experimental/` 아래에 있거나, `experimental-ext-` 접두사가 붙은 자체 저장소(예: `experimental-ext-interceptors`)에 있습니다. `experimental-ext-` 저장소에 있는 것은 모두 실험 단계입니다.

다음 저장소에 실험 단계의 작업이 있습니다.

| 저장소 | 설명 |
| --- | --- |
| [experimental-ext-interceptors](https://github.com/modelcontextprotocol/experimental-ext-interceptors) | 도구 호출과 리소스 읽기 같은 작업의 가로채기, 유효성 검사, 변환입니다. |
| [experimental-ext-variants](https://github.com/modelcontextprotocol/experimental-ext-variants) | 서버가 자신의 여러 변형을 노출하고 클라이언트가 그중에서 선택할 수 있게 합니다. |
| [experimental-ext-tool-annotations](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations) | 동작 메타데이터와 신뢰를 위한 도구 어노테이션 초안입니다. |
| [experimental-ext-file-uploads](https://github.com/modelcontextprotocol/experimental-ext-file-uploads) | 클라이언트와 도구 사이에서 파일을 대역 외로 옮깁니다. |
| [experimental-ext-filesystems](https://github.com/modelcontextprotocol/experimental-ext-filesystems) | 목록 조회, 검색, 쓰기 등 단일 읽기를 넘어서는 리소스 작업입니다. |

### 기본 규칙

- 모든 실험적 확장은 워킹 그룹이나 관심 그룹에 연결되어 있어야 합니다
- `experimental-ext-` 저장소는 실험적 상태임을 (예: README에) 명확히 표시해야 하며, 게시하는 패키지의 이름에도 이를 나타내야 합니다
- 실험적 확장의 두 리비전은 서로 호환되지 않아도 되므로, 구현자는 태그나 커밋에 고정하는 것이 좋습니다
- [코어 메인테이너](https://modelcontextprotocol.io/community/contributor-ladder#core-maintainer)는 실험적 확장을 보관하거나 제거하는 권한을 포함해 감독 권한을 유지합니다

## 확장 만들기

1. **프로토타입 만들기**: `ext-` 저장소의 `specification/experimental/` 아래에 확장을 추가하거나 `experimental-ext-` 저장소를 만듭니다.
2. **베타 제안하기**: [표준 SEP 지침](https://modelcontextprotocol.io/community/sep-guidelines)에 따라 MCP 메인 저장소에 **확장 트랙(Extensions Track)** 유형의 SEP를 만듭니다. 확장을 안정 단계로 만들 의도인지 핵심으로 승격할 의도인지 명시합니다.
3. **구현하기**: 공식 SDK에 참조 구현을 하나 이상 만듭니다. SEP를 검토받으려면 먼저 이 구현이 있어야 합니다.
4. **검토**: [코어 메인테이너](https://modelcontextprotocol.io/community/contributor-ladder#core-maintainer)가 SEP를 검토하며 포함 여부에 대한 최종 권한을 가집니다.
5. **게시하기**: SEP가 수락되면 확장을 `ext-` 저장소의 `specification/beta/`로 옮기는 PR을 엽니다. 코어 메인테이너가 이동을 승인합니다.
6. **근거 모으기**: 베타 기간에는 알려진 구현과 그로부터 받은 피드백의 공개 목록을 유지합니다.
7. **안정화 또는 승격**: 두 번째 확장 트랙 SEP로 확장을 안정 단계로 옮깁니다. 서로 독립적이며 상호 운용되는 구현 두 개(클라이언트 측 하나, 서버 측 하나)와 [적합성 시나리오](https://modelcontextprotocol.io/community/sep-guidelines#conformance-test-requirement)가 필요합니다. 또는 표준 트랙 SEP로 확장을 핵심 명세로 승격합니다.

### 요구 사항

- 확장 명세는 RFC 2119 용어(MUST, SHOULD, MAY)를 사용해야 합니다
- 확장에는 반드시 연결된 워킹 그룹이나 관심 그룹이 있어야 하며, 저장소의 `MAINTAINERS.md`에 확장 메인테이너가 한 명 이상 등재되어 있어야 합니다

### SDK 구현

SDK는 확장을 구현하기로 선택할 수 있지만, 프로토콜 적합성에 필수는 아닙니다. 어떤 확장을 지원할지는 전적으로 SDK 메인테이너의 자율에 맡깁니다. SDK가 확장을 지원하는 경우 SDK 문서에 지원하는 확장을 나열하는 것이 좋습니다.

!!! note "Note"

    확장은 모든 단계에서 항상 기본적으로 비활성화되어 있으며, 개발자가 명시적으로 사용을 선택해야 합니다.

### 발전

확장의 변경은 해당 확장 메인테이너가 승인하며 코어 메인테이너의 검토가 필요하지 않습니다. 유일한 예외는 단계 변경으로, 코어 메인테이너가 승인합니다. 무엇을 바꿀 수 있는지는 단계에 따라 다릅니다.

- **실험**: 언제든지 무엇이든 바꿀 수 있습니다.
- **베타**: 새 선택적 필드나 설정 객체의 지원 기능 플래그 같은 추가적 변경을 우선합니다. 호환성이 깨지는 변경도 허용되지만, 드물게 모아서 진행하고 워킹 그룹이나 관심 그룹에 먼저 공지하며 변경 로그에 기록하는 것이 좋습니다.
- **안정**: `specification/stable/<name>/2026-07-28/`처럼 핵심 프로토콜 리비전을 키로 하는 리비전으로 게시합니다. 게시된 리비전은 변경할 수 없습니다. 변경 사항은 `draft/` 디렉터리에 쌓이며 새 핵심 프로토콜 리비전이 나올 때만 적용됩니다. 두 피어 사이에서 확장의 동작은 피어들이 협상한 프로토콜 리비전에 정의된 동작입니다.

호환성이 깨지는 변경을 하더라도 확장의 식별자는 유지합니다. 새 식별자(예: `io.modelcontextprotocol/my-extension-v2`)는 하나의 프로토콜 리비전에서 이전 동작과 새 동작이 반드시 공존해야 할 때만 사용합니다.

호환성이 깨지는 변경을 하는 실험 또는 베타 확장은 피어가 불일치를 감지할 수 있도록 설정 객체에 `revision` 문자열을 추가하거나 값을 올리는 것이 좋습니다. `revision`이 없으면 최초 리비전을 뜻하며, 알지 못하는 `revision`을 받은 피어는 확장을 활성화하지 않는 것이 좋습니다.

**호환성이 깨지는 변경**이란 기존 구현이 실패하거나 잘못 동작하게 만드는 모든 수정이며, 다음을 포함합니다.

- 필드 제거 또는 이름 변경
- 필드 타입 변경
- 기존 동작의 의미 변경
- 새 필수 필드 추가

### 핵심으로 승격

표준 트랙 SEP가 확장을 프로토콜 리비전 R의 핵심 명세로 승격하면, R 이상을 선언하는 요청에서는 확장을 알리는지와 관계없이 그 기능이 핵심 동작이 됩니다. 이전 리비전에는 확장의 마지막 리비전이 계속 적용되므로, 이전 리비전을 지원하는 클라이언트는 확장을 계속 알리는 것이 좋습니다. R이 릴리스되면 확장의 명세는 `specification/archived/`로 옮깁니다.

## 협상

클라이언트와 서버는 각자의 지원 기능 선언에 있는 `extensions` 필드로 확장 지원을 알립니다.

아래 예시는 프로토콜 버전 `2026-07-28` 이상을 사용합니다. `2025-11-25` 이하 버전은 [초기화 기반 버전](#initialization-based-versions)을 참고하세요.

### 클라이언트 지원 기능

클라이언트는 각 요청의 `_meta["io.modelcontextprotocol/clientCapabilities"]`에서 확장 지원을 알립니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "New York"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/ui": {
            "mimeTypes": ["text/html;profile=mcp-app"]
          }
        }
      },
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      }
    }
  }
}
```

### 서버 지원 기능

서버는 `server/discover` 응답에서 확장 지원을 알립니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {},
      "extensions": {
        "io.modelcontextprotocol/ui": {}
      }
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "ExampleServer",
        "version": "1.0.0"
      }
    },
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
}
```

각 확장은 자신의 설정 객체에 대한 스키마를 지정합니다. 빈 객체는 설정이 없음을 나타냅니다.

### 초기화 기반 버전

확장은 버전 `2026-07-28`에서 프로토콜의 공식적인 일부가 되었습니다. 그 전에도 많은 SDK, 클라이언트, 서버가 `2025-11-25` 이하에서 [`initialize` 핸드셰이크](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization) 중에 요청의 `params.capabilities.extensions`와 응답의 `result.capabilities.extensions`를 사용해 이미 확장을 협상했습니다. 확장 식별자와 설정 객체는 위와 같은 규칙을 따릅니다.

!!! note "Note"

    `extensions` 필드는 이들 프로토콜 버전의 게시된 스키마에 포함되어 있지 않으며, 이를 지원하는 것은 적합성에 필수가 아닙니다. `initialize`를 통해 `capabilities.extensions`를 전달할 수 있는 SDK는 확장이 프로토콜 버전에 걸쳐 일관되게 동작하도록 그렇게 하는 것이 권장됩니다. SDK가 이 필드를 보내고 받을 수 있는지, 확장이 협상된 프로토콜 버전을 지원하는지 확인하세요. 상대방의 지원 기능에 `extensions`가 없거나 특정 확장이 없으면 그 확장은 지원되지 않는 것으로 취급하고 [단계적 기능 저하](#graceful-degradation)를 따릅니다.

**클라이언트 요청**

클라이언트는 `initialize` 요청에서 확장 지원을 알립니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-11-25",
    "capabilities": {
      "elicitation": {},
      "extensions": {
        "io.modelcontextprotocol/ui": {
          "mimeTypes": ["text/html;profile=mcp-app"]
        }
      }
    },
    "clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    }
  }
}
```

**서버 응답**

서버는 `initialize` 응답에서 확장 지원을 알립니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-11-25",
    "capabilities": {
      "tools": {},
      "extensions": {
        "io.modelcontextprotocol/ui": {}
      }
    },
    "serverInfo": {
      "name": "ExampleServer",
      "version": "1.0.0"
    }
  }
}
```

### 단계적 기능 저하

한쪽은 확장을 지원하지만 다른 쪽은 지원하지 않는 경우, 지원하는 쪽은 핵심 프로토콜 동작으로 대체하거나, 확장이 필수라면 적절한 오류로 요청을 거부해야 합니다.

예상되는 대체 동작을 확장에 문서화해 두는 것이 좋은 관행입니다. 예를 들어 UI로 강화된 도구를 제공하는 서버도 UI 확장을 지원하지 않는 클라이언트에는 의미 있는 텍스트 콘텐츠를 반환하는 것이 좋습니다. 반면 특정 인증 확장을 요구하는 서버는 이를 지원하지 않는 클라이언트의 연결을 거부할 수 있습니다.
