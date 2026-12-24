<!-- 원문: https://modelcontextprotocol.io/extensions/skills/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 스킬

MCP 서버에서 에이전트 스킬을 탐색하고 읽기

[ext-skills 저장소](https://github.com/modelcontextprotocol/ext-skills)에는 공식 스킬 확장(`io.modelcontextprotocol/skills`)의 게시된 명세가 있습니다. [SEP-2640](https://modelcontextprotocol.io/seps/2640-skills-extension)은 Final 상태입니다.

[Skills Over MCP 워킹 그룹](https://modelcontextprotocol.io/community/working-groups/skills-over-mcp)이 이 확장을 관리합니다. SDK와 호스트 지원은 아직 구현 중입니다. 현재 지원 범위는 [클라이언트 지원표](../client-matrix.md)와 [구현 목록](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/implementations.md)을 참고하세요.

- **[modelcontextprotocol/ext-skills](https://github.com/modelcontextprotocol/ext-skills)**: MCP 기반 스킬의 명세와 문서입니다.

스킬 확장을 사용하면 MCP 서버가 워크플로 지침과 보조 파일을 클라이언트에 노출할 수 있습니다. 클라이언트는 기존 리소스 프리미티브를 사용해 사용 가능한 스킬을 탐색하고, 메타데이터를 가져오고, 내용을 읽을 수 있습니다.

스킬은 `SKILL.md` 파일과 선택적인 보조 파일이 들어 있는 디렉터리이며 [에이전트 스킬 명세](https://agentskills.io/specification)를 따릅니다. 이 확장은 MCP를 통한 탐색과 조회를 정의합니다.

스킬은 코드 리뷰나 문서 처리처럼 여러 도구를 결합하거나 보조 참고 자료가 필요한 재사용 가능한 워크플로에 유용합니다. 스킬을 MCP로 제공하면 지침이 그 지침이 설명하는 서비스와 함께 있게 됩니다. 클라이언트는 메타데이터에서 사용 가능한 워크플로를 탐색하고, 필요할 때만 지침과 보조 파일을 로드할 수 있습니다.

## 사용자 상호작용 모델

스킬을 모델과 사용자에게 어떻게 노출할지는 호스트 애플리케이션이 결정합니다. 스킬은 이름과 설명을 바탕으로 모델이 선택할 수도 있고, 사용자가 명시적으로 선택할 수도 있습니다. 이 확장은 특정 사용자 상호 작용 모델을 강제하지 않습니다.

`resources/read`로 `SKILL.md`를 읽는 것 자체로는 스킬이 활성화되지 않습니다. 스킬을 로드하려면 호스트가 읽기를 스킬 로드 경로로 처리합니다. 이 경로는 내용을 모델 컨텍스트에 로드하기 전에 내용을 검증하고 필요한 사용자 승인을 적용합니다.

## 지원 기능

스킬을 지원하는 서버는 [`server/discover`](https://modelcontextprotocol.io/specification/draft/server/discover)에서 `resources` 지원 기능과 `io.modelcontextprotocol/skills` 확장을 모두 반드시 선언해야 합니다(**MUST**).

```json
{
  "capabilities": {
    "resources": {},
    "extensions": {
      "io.modelcontextprotocol/skills": {
        "directoryRead": true
      }
    }
  }
}
```

이 확장을 선언하는 서버는 `skills/list`와 `skills/get`을 반드시 구현해야 합니다(**MUST**). 스킬 파일은 `resources/read`로 제공합니다.

선택적인 `directoryRead` 설정은 `resources/directory/read` 지원 여부를 나타내며 기본값은 `false`입니다. 빈 확장 객체는 디렉터리 읽기 없이 지원함을 나타냅니다. 클라이언트는 서버의 선언을 확인한 뒤에만 `skills/list`와 `skills/get`을 보냅니다.

!!! note "Note"

    다음 예시는 프로토콜 리비전 `2026-07-28` 이상을 사용합니다. 간결함을 위해 요청 예시에서는 `_meta`를 생략합니다. 모든 요청은 필수 [요청 메타데이터](https://modelcontextprotocol.io/specification/draft/basic#_meta)를 반드시 포함해야 합니다(**MUST**).

## 프로토콜 메시지

### 스킬 목록 조회

사용 가능한 스킬을 탐색하기 위해 클라이언트는 `skills/list` 요청을 보냅니다. 이 작업은 [페이지네이션](https://modelcontextprotocol.io/specification/draft/server/utilities/pagination)과 [캐싱](https://modelcontextprotocol.io/specification/draft/server/utilities/caching)을 지원합니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "skills/list",
  "params": {}
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "skills": [
      {
        "uri": "skill://code-review/SKILL.md",
        "frontmatter": {
          "name": "code-review",
          "description": "Review code using the team's checklist."
        },
        "resources": [
          {
            "uri": "skill://code-review/SKILL.md",
            "digest": "sha256:d2489d6c182e8df9c178563ff9f2eac7998a0c1bb1278c52a7fd5306e4259160",
            "size": 149
          },
          {
            "uri": "skill://code-review/references/checklist.md",
            "digest": "sha256:dbab2de7bf7db9cc95cb6ce681c3690b26184db39f75b958a0287ca6d9e24e20",
            "size": 65
          }
        ]
      }
    ],
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

각 항목에는 다음이 들어 있습니다.

| 필드 | 의미 |
| --- | --- |
| `uri` | 스킬의 `SKILL.md`의 리소스 URI입니다. |
| `frontmatter` | `name`과 `description`을 포함한 모든 YAML 프런트매터 필드를 변경 없이 담습니다. |
| `resources` | 완전한 파일 매니페스트이거나, 생성된 콘텐츠의 경우 `"dynamic"`입니다. |

매니페스트는 `SKILL.md`와 모든 보조 파일을 각 파일의 URI, SHA-256 다이제스트, 바이트 크기와 함께 반드시 포함해야 합니다(**MUST**). `skills/list`가 반환하는 각 항목은 완전하므로, 클라이언트는 추가 메타데이터를 얻기 위해 `skills/get`을 호출할 필요가 없습니다.

응답에 `nextCursor`가 있으면 클라이언트는 이를 `params.cursor`로 전달해 다음 페이지를 가져옵니다. 목록 조회와 단건 조회 결과는 `resultType: "complete"`, `ttlMs`, `cacheScope`를 반드시 포함해야 합니다(**MUST**). 캐시 필드는 신선도와 공유 범위를 나타내며 콘텐츠 무결성을 제공하지 않습니다.

스킬의 신원은 제공한 서버의 신원과 스킬 URI로 구성됩니다. 이름은 레이블이며 고유함이 보장되지 않습니다. 호스트는 레지스트리, 승인, 캐시에서 서버 신원과 URI를 모두 반드시 보존해야 합니다(**MUST**). 서버는 `skill://` 스킴을 사용하는 것이 좋지만(**SHOULD**), 다른 스킴을 사용할 수도 있습니다(**MAY**). 호스트는 URI 스킴만으로 리소스를 스킬로 식별해서는 안 됩니다(**MUST NOT**).

### 스킬 가져오기

URI로 스킬 항목을 가져오기 위해 클라이언트는 `skills/get` 요청을 보냅니다. URI는 사용자, 다른 스킬, 서버 지침이 제공할 수 있습니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "skills/get",
  "params": {
    "uri": "skill://code-review/SKILL.md"
  }
}
```

응답에는 `result.skill` 아래에 `skills/list`의 항목과 같은 형태의 스킬 항목이 `resultType: "complete"`, `ttlMs`, `cacheScope`와 함께 들어 있습니다. 클라이언트는 이 메서드로 기존 항목을 새로 고칠 수도 있습니다.

서버는 비어 있거나 부분적인 목록을 반환할 수 있지만(**MAY**), 자신이 제공하는 모든 스킬에 대해 `skills/get`에 반드시 응답해야 합니다(**MUST**). 호스트는 목록에 나타나지 않는 스킬을 포함해 URI로 로드하는 기능을 반드시 지원해야 합니다(**MUST**).

### 스킬 콘텐츠 읽기

스킬 지침이나 보조 파일을 가져오기 위해 클라이언트는 [`resources/read`](https://modelcontextprotocol.io/specification/draft/server/resources#reading-resources) 요청을 보냅니다. 이 예시는 위 목록에 있는 `SKILL.md`를 가져옵니다.

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "resources/read",
  "params": {
    "uri": "skill://code-review/SKILL.md"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "contents": [
      {
        "uri": "skill://code-review/SKILL.md",
        "mimeType": "text/markdown",
        "text": "---\nname: code-review\ndescription: Review code using the team's checklist.\n---\n\n# Code review\n\nRead `references/checklist.md`, then review the diff.\n"
      }
    ],
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

`SKILL.md` 파일은 반드시 `name`과 `description`이 있는 YAML 프런트매터로 시작해야 합니다(**MUST**). 부모 디렉터리 경로의 마지막 세그먼트는 반드시 `name`과 일치해야 합니다(**MUST**).

클라이언트는 스킬의 루트 디렉터리를 기준으로 상대 참조를 해석합니다. 이 예시에서 `references/checklist.md`는 `skill://code-review/references/checklist.md`로 해석됩니다. 보조 파일은 같은 서버에서 `resources/read`로 가져오며 다음 내용을 담고 있습니다.

```markdown
# Review checklist

Check correctness, tests, and compatibility.
```

두 예시 파일은 모두 줄바꿈으로 끝나며, 다이제스트와 크기는 매니페스트와 일치합니다. 호스트는 연결, 목록 조회, 승인 시점을 포함해 필요하기 전에 파일을 가져와서는 안 됩니다(**MUST NOT**). 승인은 파일을 가져올 필요 없이 매니페스트에 결합됩니다.

### 디렉터리 읽기

디렉터리의 직속 하위 항목을 나열하기 위해 클라이언트는 `resources/directory/read` 요청을 보냅니다. 이 메서드는 선택 사항입니다. 서버가 `directoryRead: true`를 선언하지 않았다면 클라이언트는 이 메서드를 호출해서는 안 됩니다(**MUST NOT**).

**요청:**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "resources/directory/read",
  "params": {
    "uri": "skill://code-review/references"
  }
}
```

**응답:**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resultType": "complete",
    "resources": [
      {
        "uri": "skill://code-review/references/checklist.md",
        "name": "checklist.md",
        "mimeType": "text/markdown"
      }
    ],
    "ttlMs": 300000,
    "cacheScope": "public"
  }
}
```

디렉터리 URI에는 끝에 슬래시가 없습니다. 하위 디렉터리는 `mimeType: "inode/directory"`를 사용합니다. 클라이언트는 하위 디렉터리에 대해 다시 요청을 보내 더 깊이 내려갑니다. 결과는 `cursor` / `nextCursor` 페이지네이션을 지원하며 직속 하위 항목만 담습니다.

매니페스트가 있는 스킬의 경우 호스트는 그 매니페스트로 디렉터리 쿼리에 응답할 수 있습니다(**MAY**). 디렉터리 읽기는 동적 스킬과 그 밖의 리소스 트리도 지원합니다. 호스트는 실시간 디렉터리 결과를 보관 중인 매니페스트의 확장으로 취급하거나 새로 나열된 파일을 스킬의 일부로 노출해서는 안 됩니다(**MUST NOT**). 이런 파일에 접근하려면 항목을 새로 고치고 필요한 사용자 승인을 받아야 합니다.

## 메시지 흐름

이 예시는 서버 지원 기능을 탐색한 뒤 파일 매니페스트가 있는 스킬을 로드하는 과정을 보여 줍니다. 호스트의 MCP 클라이언트가 프로토콜 요청을 보냅니다. 스킬 선택과 사용자 승인은 호스트의 상호 작용입니다.

```mermaid
sequenceDiagram
    actor User
    participant Model
    participant Host
    participant Server

    opt Discover a catalog
        Host->>Server: skills/list
        Server-->>Host: Skill entries with frontmatter and manifests
        Host->>Model: Available skills and their origins
        Host->>User: Available skills and their origins
    end

    alt Model selects a skill
        Model->>Host: Load skill (server, URI)
    else User selects a skill
        User->>Host: Load skill (server, URI)
    end

    opt Host has only a URI
        Host->>Server: skills/get (URI)
        Server-->>Host: Skill entry or error
    end
    break Lookup failed
        Note over Host,Server: Stop loading (unknown skill: -32602)
    end
    Note over Host: Retain entry (server, URI)

    opt User approval required
        Host->>User: Request approval for this skill and manifest
        User-->>Host: Approve
    end

    Host->>Server: resources/read (SKILL.md URI)
    Server-->>Host: SKILL.md content
    Host->>Host: Verify byte size, digest, and frontmatter
    Host->>Model: Load verified instructions with server origin

    loop Supporting files requested while the skill is active
        Model->>Host: Read a supporting file
        Host->>Host: Resolve URI within the retained manifest
        Host->>Server: resources/read (file URI)
        Server-->>Host: File content
        Host->>Host: Verify byte size and digest
        Host->>Model: Verified content with server origin
    end
```

알고 있는 URI는 목록을 조회하지 않고 로드할 수 있습니다. `skills/list`가 반환한 항목은 재사용할 수 있으며, 그렇지 않으면 호스트가 `skills/get`을 호출합니다. 목록에 없는 스킬도 존재할 수 있지만, 알 수 없는 URI는 `-32602`(Invalid params)를 반환하고 로드를 중단합니다. 모든 스킬 읽기는 스킬을 제공한 서버를 사용합니다.

조회가 실패하거나, 승인이 거부되거나, 검증이 실패하면 호스트는 콘텐츠를 로드하거나 사용하지 않습니다. 변경된 매니페스트에서 복구하려면 아래 설명대로 항목을 새로 고치고 필요한 승인을 다시 받아야 합니다.

## 무결성과 검증

호스트는 스킬에 따라 동작하는 동안 스킬을 로드할 때 사용한 항목을 보관합니다. 이 기간은 적어도 스킬의 `SKILL.md`가 모델 컨텍스트에서 사라질 때까지 이어집니다. 매니페스트가 있는 스킬의 경우 호스트는 다음을 반드시 수행해야 합니다(**MUST**).

1. 파일 읽기를 보관 중인 매니페스트에 있는 URI로 제한합니다.
2. 사용하기 전에 각 파일의 원시 바이트 크기와 SHA-256 다이제스트를 검증합니다.
3. `SKILL.md` 프런트매터를 파싱해 항목의 `frontmatter`와 필드별로 비교합니다.

호스트는 검증에 실패한 콘텐츠를 사용해서는 안 됩니다(**MUST NOT**). 오래된 메타데이터에서 복구하기 위해 호스트는 `skills/get`으로 항목을 새로 고칩니다. 저장된 승인은 파일 URI와 다이제스트의 전체 집합에 반드시 결합되어야 합니다(**MUST**). 파일이 변경, 추가, 제거되면 그 승인은 취소되며, 호스트는 로드하거나 실행하기 전에 반드시 다시 승인을 받아야 합니다(**MUST**).

호스트는 검증된 콘텐츠를 필요에 따라 캐시하는 것이 좋습니다(**SHOULD**). 디스크 캐시는 모델, 모델의 도구, 다른 사용자가 수정하지 못하게 하고 파일을 변경 불가능하게 유지하거나, 접근할 때마다 캐시된 바이트를 검증하거나, 반드시 둘 중 하나를 해야 합니다(**MUST**). 호스트는 캐시된 파일을 파일 시스템 스킬 탐색 경로에서 반드시 제외하고, 재시작한 뒤를 포함해 파일의 MCP 출처를 보존해야 합니다(**MUST**).

!!! note "Note"

    다이제스트는 서버의 매니페스트와 일치함을 확인해 줄 뿐, 콘텐츠를 신뢰할 수 있음을 뜻하지 않습니다. 안정적인 다이제스트가 없는 생성된 콘텐츠의 경우 항목은 `"resources": "dynamic"`을 사용합니다. 호스트는 이런 스킬을 거절할 수 있습니다(**MAY**). 수락하는 경우에도 호스트는 프런트매터를 반드시 검증해야 하며(**MUST**), 저장된 승인이 임의의 향후 콘텐츠까지 포괄하는 것으로 취급해서는 안 됩니다(**MUST NOT**).

## 구현 요구 사항

### 서버

서버는 다음을 반드시 수행해야 합니다(**MUST**).

- 유효한 에이전트 스킬을 제공하고, 기본 리소스 지원을 포함해 선언한 메서드를 구현합니다.
- 모든 프런트매터 필드를 보존하고, 스킬의 리소스가 `"dynamic"`으로 선언된 경우가 아니면 제공하는 바이트로 계산한 완전한 매니페스트를 게시합니다.
- 목록 조회와 별개로 직접 조회를 지원합니다. 각 스킬 항목은 원자적이며, 매니페스트를 여러 페이지로 나누어서는 안 됩니다(**MUST NOT**).
- `directoryRead: true`를 선언하는 경우 제공하는 스킬 네임스페이스의 모든 디렉터리를 지원합니다.

서버는 `SKILL.md`를 포함해 **스킬당 512개 파일 또는 16 MiB**를 초과하지 않는 것이 좋습니다(**SHOULD NOT**). 호스트는 이 한도까지의 스킬을 반드시 지원해야 하며(**MUST**), 더 큰 스킬을 지원할 수도 있습니다(**MAY**).

### 보안 고려 사항

호스트는 다음을 반드시 수행해야 합니다(**MUST**).

- 이름이 같은 스킬이 알림 없이 서로를 대체하지 못하게 합니다.
- 로드한 콘텐츠에 제공한 서버를 태그로 표시하고, 호스트가 할당한 레이블을 사용해 리소스 읽기를 그 서버에 결합합니다. 서버를 넘나드는 읽기에는 두 서버의 이름을 모두 밝히는 호출별 명시적 승인이 필요합니다.
- 스킬 콘텐츠를 신뢰할 수 없는 입력으로 취급합니다. 호스트 측 코드 실행과 `allowed-tools` 같은 권한 부여에는 스킬별로 명시적인 사용자 승인이 필요합니다.
- 중첩된 스킬을 활성화하기 전에 새로 사용자 동의를 받습니다. 중첩된 스킬의 `SKILL.md`를 보조 콘텐츠로 읽는 것만으로는 그 스킬이나 프런트매터가 활성화되지 않습니다.

승인, 출처, 캐시에 관한 전체 규칙은 [보안 요구 사항](https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx#security-considerations)을 참고하세요.

## 오류 처리

| 조건 | 처리 |
| --- | --- |
| 알 수 없는 스킬이나 파일, 또는 잘못된 디렉터리 URI | JSON-RPC `-32602`(Invalid params)입니다. |
| 서버 내부 실패 | JSON-RPC `-32603`(Internal error)입니다. |
| 다이제스트, 크기, 프런트매터, 매니페스트 불일치 | 호스트가 콘텐츠를 거부하고 항목을 새로 고칩니다. |

검증 실패는 프로토콜 오류가 아니라 호스트 측 조건입니다. [무결성과 검증](#integrity-and-verification)에 설명된 대로 처리합니다.

## 클라이언트 지원

스킬 지원 여부와 구현 문서 링크는 [클라이언트 지원표](../client-matrix.md)를 참고하세요.

## 명세

전체 명세는 [ext-skills 저장소](https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx)에 있습니다. 개발은 [Skills Over MCP 워킹 그룹](https://modelcontextprotocol.io/community/working-groups/skills-over-mcp)이 조율합니다.
