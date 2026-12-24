<!-- 원문: https://modelcontextprotocol.io/seps/2640-skills-extension | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2640: 스킬 확장

스킬 확장

Final

Extensions Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2640 |
| **제목** | 스킬 확장 |
| **상태** | Final |
| **유형** | Extensions Track |
| **작성일** | 2026-04-23 |
| **작성자** | Peter Alexander ([@pja-ant](https://github.com/pja-ant)), Ola Hungerford ([@olaservo](https://github.com/olaservo)), Sambhav Kothari ([@sambhav](https://github.com/sambhav)), Aditya Kumar ([@aditya-scio](https://github.com/aditya-scio)), Skills Over MCP 워킹 그룹을 대표하여 작성 |
| **후원자** | [@pja-ant](https://github.com/pja-ant) |
| **PR** | [#2640](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2640) |

---

## 초록

이 SEP는 기존 리소스 프리미티브를 사용해 MCP로 [에이전트 스킬](https://agentskills.io/)을 제공하는 규약을 정의합니다. *스킬*은 에이전트에게 구조화된 워크플로 지침을 제공하는 파일들의 디렉터리입니다(최소한 `SKILL.md` 하나). 이 확장은 스킬 디렉터리의 각 파일을 MCP 리소스로, 관례상 `skill://` URI 스킴 아래에 노출하도록 규정합니다. 스킬은 URI로 지정하며 직접 읽을 수 있습니다. `skills/list` 메서드는 서버가 제공하는 스킬을 열거하고(스킬 카탈로그가 크거나, 생성되거나, 그 밖의 이유로 열거할 수 없는 서버는 비어 있거나 부분적인 목록을 반환할 수 있습니다(MAY)), `skills/get` 메서드는 URI로 임의의 단일 스킬의 항목을 반환합니다. 스킬 형식 자체(디렉터리 구조, YAML 프런트매터, 이름 규칙, 그리고 호스트가 콘텐츠를 컨텍스트에 단계적으로 넣는 방식을 규정하는 [점진적 공개](https://agentskills.io/specification#progressive-disclosure) 모델)는 전적으로 [에이전트 스킬 명세](https://agentskills.io/specification)에 위임합니다. 이 SEP는 전송 바인딩만 정의합니다.

이 확장은 세 개의 프로토콜 메서드를 정의합니다. 확장을 선언하는 모든 서버는 서버가 제공하는 스킬을 열거하는 `skills/list`와, 목록에 없는 스킬을 포함해 URI로 단일 스킬의 항목을 반환하는 `skills/get`을 구현합니다. 선택적인 `resources/directory/read`는 디렉터리 리소스의 직속 하위 항목을 나열해, 에이전트가 스킬의 보조 파일을 범위를 좁혀 탐색할 수 있게 합니다. 그 밖의 모든 것은 기존 프로토콜 표면을 그대로 사용하므로, 이미 MCP 리소스를 가상 파일 시스템으로 다루는 호스트는 MCP로 제공되는 스킬을 로컬 파일 시스템 스킬과 똑같이 사용할 수 있습니다. 명세에는 호스트가 제공하는 리소스 읽기 도구와 SDK 수준의 편의 래퍼에 대한 구현 지침이 함께 제공됩니다.

## 동기

호스트 애플리케이션이 스킬을 네이티브로 지원한다는 사실은 점진적으로 공개되는 풍부한 워크플로 지침에 대한 강한 수요를 보여 줍니다. 현재 MCP에는 이런 콘텐츠를 그것이 설명하는 도구와 함께 제공하는 관례적인 방법이 없으며, 이로 인해 다음 문제가 생깁니다.

- **파편화된 배포.** 서버와, 에이전트에게 그 서버의 사용법을 가르치는 스킬이 따로 버전 관리되고, 따로 탐색되고, 따로 설치됩니다. 레지스트리에서 서버를 설치하는 사용자는 짝이 되는 스킬이 있다는 신호를 받지 못합니다. ([문제 정의](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/problem-statement.md))
- **지침 크기 제한.** 서버 지침은 `server/discover` 결과의 `instructions` 필드로 전달되며 크기가 사실상 제한됩니다. 875줄짜리 [mcpGraph 스킬](https://github.com/TeamSparkAI/mcpGraph/blob/main/skills/mcpgraphtoolkit/SKILL.md) 같은 복잡한 워크플로는 이 모델에 맞지 않습니다. ([실험 결과](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/experimental-findings.md#mcpgraph-skills-in-mcp-server-repo))
- **일관성 없는 임시방편.** 규약이 없는 탓에 여러 독립 구현이 저마다 `skill://` URI 구조를 만들어 냈고, 권한(authority), 경로, 하위 리소스 지정의 의미가 서로 달라졌습니다.

## 명세

### 의존성

이 확장은 기본 MCP 리소스 프리미티브 외에는 의존성이 없습니다. 프로토콜 버전 2026-07-28 이상에서는 `skills/list` 결과가 기본 프로토콜의 목록 캐싱 속성도 추가로 담습니다([SEP-2549]).

### 스킬 형식

MCP로 제공되는 스킬은 반드시 [에이전트 스킬 명세](https://agentskills.io/specification)를 준수해야 합니다(MUST). 구체적으로는 다음과 같습니다.

- 스킬은 디렉터리입니다. *스킬 이름*은 `SKILL.md` 프런트매터의 `name` 필드 값입니다.
- 모든 스킬은 루트에 `SKILL.md` 파일을 반드시 포함해야 합니다(MUST).
- `SKILL.md`는 반드시 에이전트 스킬 명세가 정의하는 `name`과 `description` 필드를 최소한으로 포함하는 YAML 프런트매터로 시작해야 합니다(MUST).
- 스킬은 추가 파일과 하위 디렉터리(참고 자료, 스크립트, 예시, 에셋)를 포함할 수 있습니다(MAY).

이 확장은 스킬 형식을 재정의하거나 제약하거나 확장하지 않습니다. 에이전트 스킬 명세의 향후 개정은 자동으로 적용됩니다. 에이전트 스킬 명세가 하위 호환되지 않는 방식으로 바뀌는 경우, 클라이언트는 에이전트 스킬 명세가 제공하는 모든 하위 호환 메커니즘을 반드시 따라야 하며(MUST), 호환되지 않는 변경 이전에 존재하던 에이전트 스킬 명세도 계속 지원해야 합니다(SHOULD).

### 리소스 매핑

스킬 디렉터리 안의 각 파일은 MCP 리소스로 노출됩니다. 서버는 `skill://` URI 스킴을 사용해야 하며(SHOULD), 이 스킴에서 리소스 URI는 다음 형식을 가집니다.

```
skill://<skill-path>/<file-path>
```

여기서 각 부분은 다음과 같습니다.

- `<skill-path>`는 서버의 스킬 네임스페이스 안에서 스킬 디렉터리의 위치를 나타내는, `/`로 구분된 하나 이상의 세그먼트로 된 경로입니다. 단일 세그먼트(`git-workflow`)일 수도 있고 임의의 깊이로 중첩될 수도 있습니다(`acme/billing/refunds`)(MAY).
- `<file-path>`는 스킬 디렉터리 루트를 기준으로 한 파일의 상대 경로이며, 구분자로 `/`를 사용합니다.

따라서 스킬의 필수 `SKILL.md` 리소스는 항상 `skill://<skill-path>/SKILL.md`로 지정할 수 있고, 스킬의 루트 디렉터리는 `skill://<skill-path>`입니다(`/SKILL.md` 접미사를 제거하며 끝에 슬래시가 없습니다). 이는 [디렉터리 목록 조회](#directory-listing)와 일치합니다.

`<skill-path>`의 마지막 세그먼트는 반드시 `SKILL.md` 프런트매터에 선언된 스킬의 `name`과 같아야 합니다(MUST). 이는 `name`이 [부모 디렉터리 이름과 일치해야 한다](https://agentskills.io/specification#name-field)는 에이전트 스킬 명세의 요구 사항을 그대로 반영한 것입니다. 그 앞의 세그먼트가 있다면 서버가 선택한 조직용 접두사입니다. 서버는 도메인, 팀, 버전 또는 그 밖의 어떤 축으로든 스킬을 계층적으로 구성할 수 있습니다(MAY). `skill://acme/billing/refunds/SKILL.md`에서 접두사는 `acme/billing`이고 스킬의 `name`은 `refunds`입니다. `skill://git-workflow/SKILL.md`에는 접두사가 없고 `name`은 `git-workflow`입니다. 즉 프런트매터를 읽지 않고도 URI만으로 항상 스킬 이름을 알아낼 수 있습니다.

추가 제약은 다음과 같습니다.

- `SKILL.md`는 스킬의 하위 디렉터리에 나타날 수 있으므로(MAY) 스킬을 중첩할 수 있습니다. [중첩된 스킬](#nested-skills)을 참고하세요.
- `<skill-path>`의 마지막 세그먼트는 스킬 `name`이므로 반드시 에이전트 스킬 명세의 이름 규칙을 충족해야 합니다(MUST). `<skill-path>`의 첫 번째 세그먼트는 권한(authority) 구성 요소의 자리를 차지하며 [RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986)에 따른 유효한 `reg-name`이어야 합니다(SHOULD). 그 밖의 접두사 세그먼트는 유효한 URI 경로 세그먼트여야 합니다(SHOULD). 이들에는 그 이상의 제약을 두지 않습니다.

RFC 3986에 따라 `<skill-path>`의 첫 번째 세그먼트는 권한 구성 요소의 자리를 차지합니다. 이 규약에서 이것은 특별한 의미를 갖지 않으며, 클라이언트는 이에 대해 DNS나 네트워크 조회를 시도해서는 안 됩니다(MUST NOT).

서버는 자신의 도메인에 고유한 다른 스킴으로 스킬을 제공할 수 있습니다(MAY)(예: `github://owner/repo/skills/refunds/SKILL.md`). 특권을 갖는 스킴은 없습니다. 위의 구조적 제약(`<skill-path>`가 스킬 이름으로 끝나고, URI에 `SKILL.md`가 명시됨)은 스킴과 관계없이 적용되며, [`skills/list`](#enumeration-via-skills%2Flist)는 서버의 스킬이 어떤 스킴을 사용하든 열거합니다.

스킬의 신원은 스킴에 의존하지 않습니다. 호스트는 두 가지 방법 중 하나로 어떤 리소스가 스킬임을 알게 됩니다. 하나는 서버가 게시하는 스킬의 권위 있는 기록인 [`skills/list`](#enumeration-via-skills%2Flist) 항목이고, 다른 하나는 명시적 참조(서버의 `instructions` 필드, 다른 스킬, 또는 사용자)입니다. 명시적 참조는 [`skills/get`](#retrieval-via-skills%2Fget)으로 확인하며, 서버는 자신이 제공하는 스킬이면 응답하고 그렇지 않으면 오류를 냅니다. 이는 `skill://`을 포함한 모든 스킴에 적용됩니다. 호스트는 단지 URI가 특정 스킴을 가진다는 이유로 리소스가 스킬이라고 결론지어서는 안 됩니다(MUST NOT).

#### 예시

| 스킬 경로 | 파일 | 리소스 URI |
| --- | --- | --- |
| `git-workflow` | `SKILL.md` | `skill://git-workflow/SKILL.md` |
| `pdf-processing` | `references/FORMS.md` | `skill://pdf-processing/references/FORMS.md` |
| `pdf-processing` | `scripts/extract.py`  | `skill://pdf-processing/scripts/extract.py` |
| `acme/billing/refunds` | `SKILL.md` | `skill://acme/billing/refunds/SKILL.md` |
| `acme/billing/refunds` | `examples/email.md` | `skill://acme/billing/refunds/examples/email.md` |

#### 리소스 메타데이터

각 `skill://<skill-path>/SKILL.md` 리소스에 대해 다음이 적용됩니다.

- `mimeType`은 `text/markdown`이어야 합니다(SHOULD).
- `name`은 `SKILL.md` YAML 프런트매터의 `name` 필드에서 설정해야 합니다(SHOULD). 위의 경로 제약에 따라 이 값은 `<skill-path>`의 마지막 세그먼트와 같습니다.
- `description`은 `SKILL.md` YAML 프런트매터의 `description` 필드에서 설정해야 합니다(SHOULD).

서버는 리소스의 `_meta` 객체를 통해 추가 프런트매터 필드를 노출할 수 있습니다(MAY). 스킬 리소스에 `_meta` 키를 사용할 때 구현은 역방향 도메인 접두사 `io.modelcontextprotocol.skills/`를 사용해야 합니다(SHOULD). 스킬의 다른 파일은 그 콘텐츠에 맞는 `mimeType`을 사용합니다.

#### 중첩된 스킬

스킬 디렉터리는 하위 디렉터리에 다른 스킬을 포함할 수 있습니다(MAY). 중첩된 스킬에는 다른 스킬과 같은 규칙이 적용되며(디렉터리 이름이 곧 `name`이고, 감싸는 스킬의 경로는 조직용 접두사의 일부가 됩니다), 다음 의미를 가집니다.

- **중첩된 콘텐츠는 보조 콘텐츠입니다.** 감싸는 스킬의 관점에서 중첩된 스킬의 디렉터리와 파일은 평범한 보조 파일이며, 이를 읽는 것은 평범한 읽기입니다. 이렇게 읽은 중첩 `SKILL.md`는 평범한 마크다운입니다. 호스트는 그 프런트매터에 따라 동작해서는 안 됩니다(MUST NOT).
- **활성화에는 새로운 동의가 필요합니다.** 승인은 스킬 단위입니다. 어떤 스킬을 승인하는 것은 그 스킬만 승인하는 것이며, 그 안에 중첩된 스킬에 대해서는 아무것도 말해 주지 않습니다. 중첩된 스킬을 활성화하려면(호스트의 스킬 로드 장치를 통하든 프런트매터에 효력을 부여하든, 그 자체를 하나의 스킬로 로드하는 것) 새로운 명시적 사용자 동의가 필요하며, 감싸는 스킬의 승인이 이를 대신하지 않습니다. 일단 활성화되면 중첩된 스킬은 평범한 스킬입니다. 그 프런트매터는 `allowed-tools`에 대한 승인 게이트를 포함해 MCP로 제공되는 다른 스킬과 같은 규칙에 따라 효력을 가집니다.
- **게시는 평면적입니다.** 중첩된 스킬은 다른 스킬과 마찬가지로 자체 [`skills/list`](#enumeration-via-skills%2Flist) 항목이나 명시적 참조로 게시됩니다. 목록은 평면 구조를 유지합니다. 중첩된 스킬의 항목은 `uri`가 감싸는 스킬의 URI와 경로 접두사를 우연히 공유하는 평범한 항목이며, 목록의 어떤 것도 중첩을 표시하지 않습니다.

### 디스커버리

서버는 자신의 스킬을 열거 가능하게 만들 의무가 없습니다. 스킬의 URI는 어떤 목록에 나타나는지와 관계없이 `resources/read`로 직접 읽을 수 있으며, 호스트는 URI만 주어져도 스킬을 로드하는 기능을 반드시 지원해야 합니다(MUST)([호스트: 종단 간 통합](#hosts-end-to-end-integration) 참고). 이것이 기준선입니다. 서버 지침이든 다른 스킬이든 사용자든, 어디에서 얻었든 모델에 URI가 있으면 스킬을 읽을 수 있습니다.

이 기준선 위에 세 가지 메커니즘을 정의합니다. 두 가지는 탐색입니다. 이 확장을 선언하는 모든 서버가 구현하는 `skills/list`를 통한 열거와, 서버 지침에서 오는 선택적 포인터입니다. 세 번째는 조회입니다. 호스트가 스킬의 URI에 어떻게 도달했든, `skills/get`은 어떤 목록에도 언급되지 않은 스킬을 포함해 그 스킬의 항목(메타데이터와 다이제스트)을 반환합니다.

#### `skills/list`를 통한 열거

`io.modelcontextprotocol/skills` 확장을 선언하는 서버는 자신이 제공하는 스킬을 반환하는 `skills/list` 메서드를 반드시 구현해야 합니다(MUST). 결과는 비어 있을 수 있습니다(MAY).

요청은 선택적인 페이지네이션 커서를 담습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "skills/list",
  "params": {}
}
```

결과는 스킬 항목을 담습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resultType": "complete",
    "skills": [
      {
        "uri": "skill://git-workflow/SKILL.md",
        "frontmatter": {
          "name": "git-workflow",
          "description": "Follow this team's Git conventions for branching and commits"
        },
        "resources": [
          {
            "uri": "skill://git-workflow/SKILL.md",
            "digest": "sha256:a1b2c3d4...",
            "size": 2314
          }
        ]
      },
      {
        "uri": "skill://acme/billing/refunds/SKILL.md",
        "frontmatter": {
          "name": "refunds",
          "description": "Process customer refund requests per company policy",
          "license": "Apache-2.0"
        },
        "resources": [
          {
            "uri": "skill://acme/billing/refunds/SKILL.md",
            "digest": "sha256:b2c3d4e5...",
            "size": 3871
          },
          {
            "uri": "skill://acme/billing/refunds/examples/email.md",
            "digest": "sha256:c3d4e5f6...",
            "size": 962
          }
        ]
      },
      {
        "uri": "skill://pdf-processing/SKILL.md",
        "frontmatter": {
          "name": "pdf-processing",
          "description": "Extract, fill, and assemble PDF documents",
          "metadata": { "version": "2.1.0" }
        },
        "resources": [
          {
            "uri": "skill://pdf-processing/SKILL.md",
            "digest": "sha256:d5e6f7a8...",
            "size": 5120
          },
          {
            "uri": "skill://pdf-processing/references/FORMS.md",
            "digest": "sha256:e6f7a8b9...",
            "size": 18433
          },
          {
            "uri": "skill://pdf-processing/scripts/extract.py",
            "digest": "sha256:f7a8b9c0...",
            "size": 4096
          },
          {
            "uri": "skill://pdf-processing/templates/invoice.md",
            "digest": "sha256:a8b9c0d1...",
            "size": 1210
          },
          {
            "uri": "skill://pdf-processing/templates/purchase-order.md",
            "digest": "sha256:b9c0d1e2...",
            "size": 1388
          },
          {
            "uri": "skill://pdf-processing/templates/regional/eu-invoice.md",
            "digest": "sha256:c0d1e2f3...",
            "size": 1472
          }
        ]
      }
    ]
  }
}
```

결과 필드는 다음과 같습니다.

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `skills` | 예 | 스킬 항목의 배열입니다. |
| `skills[].frontmatter` | 예 | 스킬의 `SKILL.md` YAML 프런트매터를 그대로 복사해 JSON으로 표현한 것입니다. [프런트매터](#frontmatter)를 참고하세요. |
| `skills[].uri` | 예 | 스킬의 `SKILL.md`의 리소스 URI입니다. [스킬 URI](#skill-uris)를 참고하세요. |
| `skills[].resources` | 예 | 스킬의 파일입니다. 파일을 다이제스트 및 크기와 함께 열거하는 배열이거나 문자열 `"dynamic"`입니다. [리소스](#resources)를 참고하세요. |
| `skills[].resources[].uri` | 예 | 파일의 리소스 URI입니다. |
| `skills[].resources[].digest` | 예 | 파일의 SHA-256 다이제스트입니다. [무결성](#integrity-and-verification)을 참고하세요. |
| `skills[].resources[].size` | 예 | 파일 원시 콘텐츠의 바이트 단위 길이입니다. [제한](#limits)을 참고하세요. |

콘텐츠가 동적으로 생성되는 스킬은 배열 대신 `"resources": "dynamic"`을 담습니다. `resources`가 아예 없는 항목은 유효하지 않습니다.

페이지네이션은 기본 프로토콜의 목록 메서드를 그대로 따릅니다. 요청은 선택적인 `cursor`를 받으며, 결과에 `nextCursor`가 있으면 클라이언트가 이를 다시 전달해 다음 페이지를 가져옵니다. 항목은 원자적입니다. 한 스킬의 `resources` 집합은 결코 여러 페이지에 걸쳐 나뉘지 않습니다.

프로토콜 버전 2026-07-28 이상에서는 결과가 기본 프로토콜의 목록 캐싱 속성인 `ttlMs`와 `cacheScope`도 담습니다. 이들은 `tools/list`와 `resources/list`에 대해 정의된 대로이며([SEP-2549]) 의미도 같습니다. 즉 목록의 신선도 힌트와 캐시 범위 표시이지 무결성 속성이 아닙니다. 캐시된 목록이 얼마나 신선한지와 관계없이 콘텐츠에는 [무결성과 검증](#integrity-and-verification)이 적용됩니다.

스킬 카탈로그가 크거나, 요청 시 생성되거나, 그 밖의 이유로 열거할 수 없는 서버는 비어 있거나 부분적인 목록을 반환할 수 있습니다(MAY). 호스트는 비어 있거나 부분적인 목록을 서버에 스킬이 없다는 증거로 취급해서는 안 됩니다(MUST NOT). 이 메서드는 서버의 스킬이 어떤 URI 스킴을 사용하든 그 항목을 제공합니다. 열거는 모든 스킴에서 동일합니다.

##### 이름

스킬의 `name`은 식별자가 아니라 레이블입니다. 스킬은 한 서버 안에서는 `uri`로, 여러 서버에 걸쳐서는 서버 신원과 `uri`의 쌍으로 식별합니다([스킬 URI](#skill-uris)). 한 서버의 목록 안에서 이름은 고유해야 하지만(SHOULD) 고유함이 보장되지는 않습니다. 서로 다른 경로의 두 스킬이 마지막 세그먼트를 공유할 수 있고(`acme/billing/refunds`와 `acme/support/refunds`는 모두 이름이 `refunds`입니다), 중첩된 스킬이 최상위 스킬과 이름을 공유할 수도 있습니다. 호스트는 이름이 고유하다고 가정해서는 안 됩니다(MUST NOT). 한 목록의 두 항목이 `name`에서 충돌하면 호스트는 어느 하나를 조용히 버리거나 우선하지 말고, 예를 들어 서로를 구별하는 경로 세그먼트로 반드시 둘을 구분해야 합니다(MUST). 출처가 다른 스킬이 `name`에서 충돌하면 호스트는 서버를 호스트가 부여한 레이블로 식별하면서 반드시 출처별 네임스페이스 안에서 이름을 해석해야 합니다(MUST). MCP로 제공되는 스킬은 다른 서버의 것이든 호스트 자신의 파일 시스템 스킬이든, 다른 출처의 같은 이름 스킬을 조용히 가리거나 조용히 대체해서는 안 됩니다(MUST NOT). [보안 영향](#security-implications)을 참고하세요.

##### 프런트매터

`frontmatter`는 스킬의 `SKILL.md` YAML 프런트매터를 그대로 JSON 객체로 표현한 것입니다. 선별한 일부가 아니라 작성자가 쓴 모든 필드를 담습니다. 에이전트 스킬 명세가 `name`과 `description`을 요구하므로 이 필드는 항상 존재하며, 그 밖의 모든 것(`license`, `metadata`, 에이전트 스킬 명세의 향후 개정에서 추가되는 필드)은 변경 없이 그대로 전달됩니다. 따라서 호스트는 각 `SKILL.md`를 가져오지 않고 목록만으로 스킬 레지스트리(이름, 설명, 그리고 이해하는 그 밖의 메타데이터)를 만들 수 있습니다.

`frontmatter` 객체의 내용은 반드시 그것이 설명하는 `SKILL.md`의 프런트매터와 동일해야 합니다(MUST). [리소스 매핑](#resource-mapping)에 따라 항목 `uri`의 마지막 `<skill-path>` 세그먼트는 반드시 `frontmatter.name`과 같아야 합니다(MUST).

프런트매터의 `metadata` 객체 안에서 `io.modelcontextprotocol/` 접두사가 붙은 키는 MCP 확장이 정의하는 메타데이터용으로 예약되어 있습니다. 이 확장은 현재 그런 키를 정의하지 않습니다. 구현은 이 접두사 아래에서 인식하지 못하는 키를 무시해야 합니다(SHOULD).

##### 스킬 URI

`uri`는 스킬의 `SKILL.md`에 대한 전체 리소스 URI이며 `resources/read`로 읽을 수 있습니다. 보조 파일은 [리소스 매핑](#resource-mapping)에 따라 같은 스킬 경로 아래의 형제 리소스로서 개별적으로 지정할 수 있습니다. 스킬은 항상 개별적으로 지정 가능한 리소스로 조회됩니다. 이 확장은 압축하거나 묶은 조회 형태를 정의하지 않습니다. [부록: 보류된 기능](#appendix-deferred-features)을 참고하세요.

스킬 URI의 범위는 그것을 제공하는 서버로 한정됩니다. 연결된 두 서버가 모두 `skill://refunds/SKILL.md`를 제공하는 것을 막는 것은 없으며, 그 둘은 서로 관련 없는 스킬입니다. 따라서 MCP로 제공되는 스킬의 신원은 출처 서버에 대한 호스트의 식별과 스킬의 `uri`로 이루어진 쌍입니다. 호스트는 레지스트리, 영속화된 승인, 캐시, 그리고 모델이 스킬에 도달하는 모든 도구나 경로를 포함해 스킬이 기록되거나 지정되는 모든 곳에서 두 부분을 모두 반드시 보존해야 하며(MUST), 이 중 어느 것도 `uri`만을 키로 삼아서는 안 됩니다(MUST NOT). 특히 캐시 디렉터리든 가상 마운트든 호스트가 스킬 콘텐츠를 구체화하는 모든 경로는 `uri`뿐만 아니라 서버 신원도 반드시 인코딩해야 합니다(MUST). 그래야 서로 다른 서버의 같은 URI 스킬이 별개의 경로에 놓이고 경로에서 출처 서버를 알아낼 수 있습니다. 이는 호스트가 [보안 영향](#security-implications)의 지속적 출처 요구 사항을 지킬 수 있게 하는 것이기도 합니다.

##### 리소스

`resources`는 모든 스킬 항목에서 필수(REQUIRED)이며 두 가지 형태 중 하나를 취합니다. 스킬의 파일(`SKILL.md`와 모든 보조 파일)을 `{uri, digest, size}` 세 값의 묶음으로 열거하는 배열이거나, 문자열 `"dynamic"`입니다. 이 배열은 호스트가 검증하고 사용자의 승인이 결합되는 콘텐츠의 단위입니다.

- `resources`가 있으면 반드시 완전해야 합니다(MUST). 스킬의 모든 파일을 각각 정확히 한 번씩 나열하며, 스킬의 최상위 `uri`와 일치하는 항목도 포함합니다. 그 항목은 `SKILL.md` 자체의 다이제스트와 크기를 담습니다.
- 각 `uri`는 반드시 스킬의 `SKILL.md`이거나 스킬 디렉터리 안의 파일이어야 합니다(MUST).
- 각 항목은 파일 원시 콘텐츠의 바이트 단위 길이(`digest`가 대상으로 하는 것과 같은 바이트)인 `size`를 반드시 담아야 합니다(MUST). `size`를 사용하면 호스트는 무엇이든 가져오기 전에 스킬의 예산을 세울 수 있습니다. 항목만으로 [제한](#limits)을 적용하고, 파일을 조회할 가치가 있는지 판단하고, 해시를 계산하기 전에 잘리거나 채워진 읽기를 감지할 수 있습니다. 바이트 길이가 항목의 `size`와 다른 읽기는, 호스트가 이어서 다이제스트를 계산하는지와 관계없이 다이제스트 불일치와 동등한 검증 실패입니다([무결성과 검증](#integrity-and-verification)).
- 완전성은 중첩된 스킬로도 확장됩니다. 감싸는 스킬의 관점에서 중첩된 스킬의 파일은 보조 파일이므로([중첩된 스킬](#nested-skills)) 감싸는 스킬의 `resources`는 그 파일들도 나열하며, 같은 파일이 감싸는 스킬과 중첩된 스킬 양쪽 항목에 나타날 수 있습니다. 따라서 중첩된 스킬의 변경은 감싸는 스킬의 집합에 대한 변경입니다.
- 스킬의 콘텐츠가 동적으로 생성되어 안정적인 다이제스트를 게시할 수 없으면, 서버는 배열 대신 반드시 `"resources": "dynamic"`을 설정해야 합니다(MUST). 이 표시를 명시적으로 둔 것은 호스트가 의도적으로 검증 불가능한 스킬과 형식이 잘못된 항목을 구별할 수 있게 하기 위해서입니다. `resources`가 아예 없거나 배열이나 `"dynamic"`이 아닌 값을 가진 항목은 유효하지 않으며, 호스트는 이를 로드해서는 안 됩니다(MUST NOT). `resources`가 `"dynamic"`인 스킬은 콘텐츠 무결성을 제공하지 않으며 콘텐츠에 결합할 수 없습니다([보안 영향](#security-implications)). 호스트는 그런 스킬의 로드를 거부할 수 있으며(MAY), 서버 작성자는 일부 호스트가 거부할 것을 예상해야 합니다(SHOULD).

##### 무결성과 검증

다이제스트는 산출물의 원시 바이트에 대한 SHA-256 해시이며 `sha256:{hex}` 형식을 사용합니다. 여기서 `{hex}`는 64자의 소문자 16진수 문자입니다. 스킬의 `resources`에 있는 각 항목은 해당 `uri`에 있는 파일의 다이제스트를 담습니다.

호스트가 스킬의 `resources`에 나열된 파일을 조회할 때는 콘텐츠를 그 항목의 다이제스트와 대조해 반드시 검증해야 합니다(MUST). 불일치는 콘텐츠가 목록이 약속한 것이 아니라는 뜻입니다. 손상되었거나, 변조되었거나, 목록을 가져온 뒤 스킬이 업데이트되어 단순히 오래된 것일 수 있습니다. 원인이 무엇이든 호스트는 검증되지 않은 콘텐츠를 사용해서는 안 됩니다(MUST NOT). 오래된 상태에서 복구하려면 그 스킬에 대해 [`skills/get`](#retrieval-via-skills%2Fget)을 호출하고(또는 `skills/list`로 카탈로그를 새로 고치고) 현재 `resources` 집합에서 진행합니다. 이 집합은 달라졌으므로 콘텐츠에 결합된 모든 승인을 철회시킵니다([보안 영향](#security-implications)). 호스트는 스킬의 `SKILL.md`를 모델의 컨텍스트에 로드하는 순간부터 빨라도 그 `SKILL.md`가 컨텍스트를 떠날 때까지 스킬에 *따라 동작하는(acting on)* 상태입니다. 호스트는 이 구간을 더 오래 열어 둘 수 있지만(MAY) 더 짧게 할 수는 없습니다. 이 구간 내내 호스트는 스킬을 로드할 때 사용한 항목을 보유합니다. `resources`는 완전하므로 나열되지 않은 파일은 스킬의 변경입니다. 스킬에 따라 동작하는 동안 호스트는 스킬 파일의 읽기를 반드시 그 항목의 `resources`에 나열된 URI로만 해석해야 하며(MUST), 스킬 안의 나열되지 않은 파일에 대한 읽기를 반드시 다이제스트 불일치와 동등한 검증 실패로 취급해야 합니다(MUST). 호스트는 연결할 때든, 목록을 조회할 때든, 승인할 때든 필요하기 전에 스킬의 파일을 조회해서는 안 됩니다(MUST NOT). `SKILL.md`는 스킬이 로드될 때 가져오고 보조 파일은 읽을 때 가져옵니다. 서버는 저마다 많은 파일을 가진 많은 스킬을 게시할 수 있으므로, 연결하는 모든 호스트가 그것을 전부 조회하면 사용량이 아니라 카탈로그에 비례하는 부하를 주게 됩니다. 대신 호스트는 실제로 조회한 것을 캐시해야 하며(SHOULD), 다이제스트 덕분에 그 캐시는 저렴하게 검증할 수 있습니다. 다이제스트가 현재 항목과 일치하는 캐시된 파일은 다시 가져오지 않고 제공할 수 있고, 일치하지 않는 파일은 다시 가져와야 합니다. 캐시된 사본은 검증 이후 그 바이트가 바뀌지 않았다고 호스트가 확신하는 만큼만 신뢰할 수 있습니다. 디스크 캐시에 대한 요구 사항은 [보안 영향](#security-implications)에 있습니다. 지연 조회는 콘텐츠에 결합된 승인과 양립합니다. 승인은 조회된 바이트가 아니라 항목의 `resources` 집합에 결합되기 때문입니다. 승인 후 한참 뒤에 가져온 파일도 읽을 때 그 집합과 대조해 검증합니다.

다이제스트는 서명되지 않으며 콘텐츠를 공급하는 바로 그 서버가 공급합니다. 일치는 둘이 서로 일관됨을 증명할 뿐, 어느 쪽이든 신뢰할 수 있음을 증명하지 않습니다. 게이트웨이처럼 경로상에 있는 모든 중개자는 목록과 콘텐츠를 함께 다시 쓸 수 있습니다. 호스트는 다이제스트 일치를 보안 경계로 취급해서는 안 됩니다(MUST NOT).

호스트가 `skills/list`든 `skills/get`이든 그로부터 얻은 항목을 보유한 `SKILL.md`를 가져온 뒤에는(항목의 `resources`가 배열이면 다이제스트로 검증되고, `"dynamic"`이면 검증할 수 없습니다) 반드시 그 YAML 프런트매터를 구문 분석해 항목의 `frontmatter`와 필드별로 비교해야 합니다(MUST). 어떤 차이든 반드시 다이제스트 불일치와 동등한 검증 실패로 취급해야 하며(MUST), 그 스킬을 로드해서는 안 됩니다(MUST NOT). 이는 [프런트매터](#frontmatter)의 동일성 요구 사항을 호스트 쪽에서 강제해, 사용자가 목록에서 승인한 것이 모델이 실제로 받는 것이 되도록 합니다.

##### 제한

이 확장은 스킬당 두 가지 제한을 고정합니다. 이를 통해 서버는 준수하는 모든 호스트가 무엇을 받아들이는지 알 수 있고, 호스트는 무엇을 처리할 준비를 해야 하는지 알 수 있습니다.

| 제한 | 값 | 집계 대상 |
| --- | --- | --- |
| 스킬당 리소스 수 | 항목 512개 | `SKILL.md`를 포함한 스킬의 `resources` 항목 |
| 스킬당 총 파일 크기 | 16 MiB(16,777,216바이트) | 스킬의 `resources`에 대한 `size`의 합 |

호스트는 이 제한까지(제한값 포함)의 스킬을 반드시 지원해야 하며(MUST), 더 큰 스킬을 지원할 수 있습니다(MAY). 서버는 어느 한쪽 제한이라도 초과하는 스킬을 제공하지 않아야 합니다(SHOULD NOT). 제한을 초과하는 스킬은 준수하는 어떤 호스트에서도 로드된다고 보장되지 않습니다. `resources`는 완전하므로, 호스트가 파일을 하나라도 조회하기 전에 항목 수를 세고 `size`를 더해 항목만으로 두 제한을 모두 확인할 수 있습니다. 이를 근거로 스킬을 거부하는 호스트는 나중의 읽기에서 조용히 실패하는 대신 사용자에게 이유를 알려야 합니다(SHOULD).

`resources`가 `"dynamic"`인 스킬의 경우 항목에는 셀 것이 없습니다. 그런 스킬을 로드하기로 한 호스트는 실제로 조회하는 것에 총 크기 제한을 적용하며, 그 제한에 도달하면 스킬 로드를 중단할 수 있습니다(MAY).

이 제한은 단일 스킬에 대한 호스트의 노출을 한정합니다. 서버가 몇 개의 스킬을 제공할 수 있는지, 호스트가 몇 개를 받아들여야 하는지에 대해서는 아무것도 말하지 않습니다. 목록은 얼마든지 클 수 있으며, 이는 호스트가 필요할 때만 파일을 조회하는 이유 중 하나입니다([무결성과 검증](#integrity-and-verification)).

#### `skills/get`을 통한 조회

`io.modelcontextprotocol/skills` 확장을 선언하는 서버는 URI로 지정한 단일 스킬의 항목을 반환하는 `skills/get` 메서드도 반드시 구현해야 합니다(MUST).

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "skills/get",
  "params": {
    "uri": "skill://pdf-processing/SKILL.md"
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "resultType": "complete",
    "skill": {
      "uri": "skill://pdf-processing/SKILL.md",
      "frontmatter": {
        "name": "pdf-processing",
        "description": "Extract, fill, and assemble PDF documents",
        "metadata": { "version": "2.1.0" }
      },
      "resources": [
        {
          "uri": "skill://pdf-processing/SKILL.md",
          "digest": "sha256:d5e6f7a8...",
          "size": 5120
        },
        {
          "uri": "skill://pdf-processing/references/FORMS.md",
          "digest": "sha256:e6f7a8b9...",
          "size": 18433
        },
        {
          "uri": "skill://pdf-processing/scripts/extract.py",
          "digest": "sha256:f7a8b9c0...",
          "size": 4096
        },
        {
          "uri": "skill://pdf-processing/templates/invoice.md",
          "digest": "sha256:a8b9c0d1...",
          "size": 1210
        },
        {
          "uri": "skill://pdf-processing/templates/purchase-order.md",
          "digest": "sha256:b9c0d1e2...",
          "size": 1388
        },
        {
          "uri": "skill://pdf-processing/templates/regional/eu-invoice.md",
          "digest": "sha256:c0d1e2f3...",
          "size": 1472
        }
      ]
    }
  }
}
```

`params.uri`는 반드시 스킬의 `SKILL.md` URI여야 합니다(MUST). `skill` 객체는 `skills/list`의 항목과 형태와 의미가 동일한 스킬 항목이며, 같은 `uri`, `frontmatter`, `resources` 필드에 같은 규칙이 적용됩니다.

의미는 다음과 같습니다.

- URI가 서버가 제공하는 스킬을 가리키지 않으면 서버는 반드시 오류 `-32602`(Invalid params)를 반환해야 합니다(MUST). 이는 `resources/read`가 알 수 없는 리소스에 사용하는 것과 같은 코드입니다.
- 서버는 `skills/list` 결과에 나타나는지와 관계없이 자신이 제공하는 모든 스킬에 대해 반드시 응답해야 합니다(MUST). 부분적인 목록에 없는 스킬도 URI로 조회할 수 있습니다.
- 결과는 목록 항목과 마찬가지로 특정 시점의 스냅숏입니다. 이 메서드를 다시 호출하는 것이 호스트가 카탈로그를 다시 열거하지 않고 한 스킬의 다이제스트를 새로 고치는 방법입니다.
- 콘텐츠가 동적으로 생성되는 스킬은 `skills/list`를 통하든 `skills/get`을 통하든 [리소스](#resources)에 따라 `"resources": "dynamic"`을 담습니다.
- 결과에는 페이지네이션 커서가 없습니다. 단일 항목은 목록이 아니기 때문입니다. 항목은 그 순간 서버가 보유한 스킬의 스냅숏입니다. `resources/read` 결과처럼 이 결과도 기본 프로토콜의 캐싱 속성([SEP-2549]에 따른 `ttlMs`와 `cacheScope`)을 담아야 하는지는 미결로 남겨 둡니다.

이 메서드는 기준선을 보완합니다. URI만으로도 스킬을 읽기에 충분하며, `skills/get`은 바로 그 URI를 스킬의 메타데이터와 다이제스트로 바꿔 줍니다. 따라서 목록에 한 번도 나타나지 않은 스킬도 검증하고 콘텐츠에 결합할 수 있습니다([보안 영향](#security-implications)).

#### 서버 지침의 포인터

서버는 `instructions` 필드에서 에이전트를 특정 스킬 URI로 안내할 수 있습니다(MAY). 여기에는 호스트의 탐색 장치가 필요하지 않습니다. URI는 단순히 모델의 컨텍스트에 존재하며 `resources/read`로 읽을 수 있습니다.

#### 지원 기능 선언

[SEP-2133] 확장 협상에 따라 서버는 지원 기능의 `extensions` 필드에서 이 확장의 지원을 선언합니다.

```json
{
  "capabilities": {
    "extensions": {
      "io.modelcontextprotocol/skills": {
        "directoryRead": true
      }
    }
  }
}
```

확장 고유의 설정 하나를 정의합니다.

| 설정 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `directoryRead` | boolean | `false` | 서버가 [`resources/directory/read`](#directory-listing)를 구현합니다. |

빈 객체는 선택적 기능 없이 확장을 지원함을 나타냅니다. 확장을 선언하는 것 자체로 서버는 [`skills/list`](#enumeration-via-skills%2Flist)와 [`skills/get`](#retrieval-via-skills%2Fget)을 제공할 의무를 집니다. 클라이언트는 `directoryRead: true`를 선언하지 않은 서버에 `resources/directory/read`를 호출해서는 안 됩니다(MUST NOT). 이 확장을 선언하는 서버는 `resources` 지원 기능도 반드시 선언해야 합니다(MUST).

### 읽기

스킬 파일은 표준 `resources/read` 메서드로 읽습니다. 스킬에 특화된 읽기 의미는 정의하지 않습니다.

특히 `resources/read`로 `SKILL.md`를 읽는 것 자체로는 스킬이 활성화되지 않습니다. `resources/read`는 전송입니다. 범용 리소스 읽기 도구든, 리소스 브라우저든, 서버를 살펴보는 사용자든 누가 요청했는지와 관계없이 바이트를 반환합니다. 스킬은 호스트 자신의 스킬 로드 경로로만 활성화됩니다. 이 경로는 콘텐츠를 스킬의 항목과 대조해 검증하고([무결성과 검증](#integrity-and-verification)), 필요한 사용자 승인을 적용하며([보안 영향](#security-implications)), 호스트가 스킬에 따라 동작하는 구간을 엽니다. 호스트는 다른 경로로 들어온 `SKILL.md`에 대한 `resources/read`를 로드로 취급해서는 안 됩니다(MUST NOT). 이런 읽기는 승인을 부여하지 않고, 구간을 열지 않으며, 스킬의 보조 파일에 어떤 지위도 부여하지 않습니다. 그렇게 얻은 콘텐츠는 평범한 리소스 콘텐츠이며, 이를 모델에 반환하는 호스트는 로드된 스킬이 아니라 다른 리소스 읽기와 똑같이 반환해야 합니다(SHOULD). 그런 읽기로 스킬을 로드하고 싶은 호스트는 대신 스킬 로드 경로를 거치도록 합니다.

스킬 내부의 참조(예: `SKILL.md`에서 `references/GUIDE.md`로의 링크)는 에이전트 스킬 명세의 파일 시스템 형태와 마찬가지로 상대 경로입니다. 클라이언트는 상대 참조를 스킬의 루트를 기준으로 해석하므로, `skill://acme/billing/refunds/SKILL.md`의 `references/GUIDE.md`는 파일 시스템 경로가 해석되는 것과 똑같이 `skill://acme/billing/refunds/references/GUIDE.md`로 해석됩니다. 스킬의 루트는 스킴 루트가 아니라 `SKILL.md`가 들어 있는 디렉터리입니다. 스킬이 중첩되면 각 `SKILL.md`의 참조는 자신의 디렉터리를 기준으로 해석됩니다. 중첩된 스킬의 `SKILL.md`에 있는 상대 참조는 그 파일에 어떻게 도달했는지와 관계없이 중첩된 스킬의 루트를 기준으로 해석됩니다.

### 디렉터리 목록 조회

스킬의 지침은 파일이 아니라 디렉터리를 참조하는 경우가 많습니다. "`templates/`에서 적절한 템플릿을 고르세요", "`scripts/`에서 맞는 스크립트를 실행하세요" 같은 경우입니다. 이에 따라 동작하려면 에이전트는 디렉터리에 무엇이 들어 있는지 알아야 합니다. `resources/list`는 이렇게 범위가 정해진 질문에 답할 수 없습니다. 이 메서드는 하위 트리가 아니라 서버의 리소스 공간 전체를 열거하며, 이 SEP가 가장 수용하고자 하는 크거나 생성되거나 열거할 수 없는 카탈로그를 가진 서버([목록이 비어 있거나 부분적일 수 있는 이유는?](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/rationale.md#why-may-the-listing-be-empty-or-partial) 참고)는 의미 있는 전역 목록을 아예 구현하지 않을 수 있습니다.

따라서 이 확장은 새 메서드 `resources/directory/read` 하나를 정의하며, 이는 [지원 기능 선언](#capability-declaration)의 `directoryRead` 설정으로 게이트됩니다.

#### 디렉터리 리소스

*디렉터리 리소스*는 `mimeType`이 `inode/directory`인 리소스입니다. 개별 파일로 제공되는 스킬 네임스페이스에서는 모든 디렉터리 단계가 디렉터리 리소스입니다. 스킬 루트(`skill://pdf-processing`)와 각 하위 디렉터리(`skill://pdf-processing/templates`)가 여기에 해당합니다. 디렉터리 URI는 끝에 슬래시 없이 씁니다. 디렉터리 리소스는 `resources/list`에 나타날 필요가 없으며, 나열되어 있는지와 관계없이 지정할 수 있습니다.

#### `resources/directory/read`

요청은 디렉터리의 URI와 선택적인 페이지네이션 커서를 담습니다. 결과는 디렉터리의 직속 하위 항목에 대한 리소스 메타데이터를 담습니다. 이는 `resources/list`가 반환하는 것과 같은 `Resource` 객체이며 `nextCursor` 페이지네이션 계약도 같습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "resources/directory/read",
  "params": {
    "uri": "skill://pdf-processing/templates"
  }
}
```

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "result": {
    "resultType": "complete",
    "resources": [
      {
        "uri": "skill://pdf-processing/templates/invoice.md",
        "name": "invoice.md",
        "mimeType": "text/markdown"
      },
      {
        "uri": "skill://pdf-processing/templates/purchase-order.md",
        "name": "purchase-order.md",
        "mimeType": "text/markdown"
      },
      {
        "uri": "skill://pdf-processing/templates/regional",
        "name": "regional",
        "mimeType": "inode/directory"
      }
    ]
  }
}
```

의미는 다음과 같습니다.

- 이 메서드는 디렉터리 리소스에만 적용됩니다. URI가 존재하지 않거나, 존재하지만 디렉터리 리소스가 아니면 서버는 반드시 오류 `-32602`(Invalid params)를 반환해야 합니다(MUST). 이는 `resources/read`가 알 수 없는 리소스에 사용하는 것과 같은 코드입니다.
- 결과는 디렉터리의 모든 직속 하위 항목을 담습니다. 파일은 평범한 리소스 메타데이터와 함께, 하위 디렉터리는 디렉터리 리소스(`mimeType: "inode/directory"`)로 나열됩니다. 목록은 재귀적이지 않습니다. 클라이언트는 하위 디렉터리에 대해 메서드를 다시 호출해 더 깊이 내려갑니다.
- 빈 디렉터리는 빈 `resources` 배열을 반환합니다.
- 페이지네이션은 `resources/list`를 그대로 따릅니다. 결과에 `nextCursor`가 있으면 클라이언트가 이를 `cursor`로 다시 전달해 다음 페이지를 가져옵니다.

`directoryRead`를 선언하는 서버는 개별 파일로 제공하는 스킬 네임스페이스 안의 모든 디렉터리에 대해 이 메서드를 반드시 지원해야 합니다(MUST). 메서드 자체는 스킬에 특화된 것이 아닙니다. 서버는 어떤 스킴이든 자신이 제공하는 모든 디렉터리 리소스에서 이를 지원할 수 있습니다(MAY).

#### 디렉터리 읽기와 보유한 항목

항목에 `resources`가 있는 스킬이라면 호스트는 이미 스킬 파일의 완전한 매니페스트를 보유하고 있습니다([리소스](#resources)). 디렉터리 읽기는 그 스킬의 내용에 대해 항목이 알려 주지 않은 것을 알려 주지 않습니다. 디렉터리 읽기의 가치는 다른 곳에 있습니다. `resources`가 `"dynamic"`인 동적으로 생성되는 스킬, 스킬이 전혀 아닌 리소스 트리, 그리고 항목을 먼저 새로 고치지 않고 디렉터리에 대한 서버의 현재 뷰를 얻는 경우입니다. 매니페스트가 있는 스킬에 따라 동작하는 호스트가 `templates/`에 무엇이 있는지 알고 싶을 때는 항목만으로 답할 수 있습니다(MAY).

두 뷰는 서로 다를 수 있습니다. 호스트가 항목을 얻은 뒤 서버가 스킬에 파일을 추가하면, 디렉터리 읽기는 그 파일을 나열하지만 보유한 매니페스트에는 없을 수 있습니다. 이는 [무결성과 검증](#integrity-and-verification)이 이미 다루는 오래된 스냅숏의 사례이며 복구 경로도 거기에 규정된 것과 같습니다. 보유한 항목으로 스킬에 따라 동작하는 동안 호스트는 새로 나열된 하위 항목을 읽어서는 안 되며(MUST NOT)(나열되지 않은 파일은 다이제스트 불일치와 똑같은 검증 실패입니다), 이를 스킬의 파일로 모델에 노출해서도 안 됩니다(MUST NOT). 그 파일에 도달하려면 호스트가 [`skills/get`](#retrieval-via-skills%2Fget)으로 항목을 새로 고칩니다. 이 시점에 `resources` 집합은 바뀌었으므로 영속화된 콘텐츠 결합 승인은 모두 철회되며 다시 받아야 합니다([보안 영향](#security-implications)). 새로 고친 항목에서만 새 파일을 읽을 수 있습니다. 호스트는 이 순서를 예상하고, 이를 읽기 오류가 아니라 변경되어 재승인이 필요한 스킬로 표시해야 합니다(SHOULD). 반대로 매니페스트에는 있지만 디렉터리 읽기에 없는 하위 항목은 서버가 더 이상 제공하지 않는 파일입니다. 이를 읽으면 실패하며 같은 방식의 새로 고침이 적용됩니다.

이 확장은 디렉터리 결과와 항목이 서버의 같은 스냅숏을 설명하는지 호스트가 판단할 수 있는 공유 버전이나 캐시 토큰을 정의하지 않습니다. 호스트가 현재 승인 아래에서 무엇을 읽을 수 있는지에 대해서는 매니페스트가 권위를 가집니다. 디렉터리 읽기는 매니페스트보다 앞서거나 뒤처질 수 있는 실시간 관찰입니다. 호스트는 디렉터리 결과를 매니페스트의 확장으로 취급해서는 안 됩니다(MUST NOT).

`resources`가 `"dynamic"`인 동적으로 생성되는 스킬의 경우, 이 중 어떤 것도 스킬의 지위를 바꾸지 않습니다. 그런 스킬은 콘텐츠 무결성을 제공하지 않고 콘텐츠에 결합할 수 없으며, 호스트는 로드를 거부할 수 있습니다(MAY)([리소스](#resources)). 디렉터리 읽기는 애초에 그런 스킬의 파일을 탐색하는 방법이지만, 항목에 없는 무결성을 제공하지는 않습니다.

## 구현 지침

다음은 상호 운용 가능한 구현을 위한 권장 사항입니다. 규범적 명세의 일부가 아닙니다.

### 호스트: 종단 간 통합

이 절에서는 호스트가 MCP로 제공되는 스킬을 기존 스킬 구현에 연결하는 한 가지 방법을 개략적으로 설명합니다. 이는 예시이며 규정이 아닙니다. 호스트는 자신의 아키텍처에 맞게 도구, 이름, 라우팅을 자유롭게 구성할 수 있습니다. 목표는 MCP로 제공되는 스킬이 [보안 영향](#security-implications)에 따라 출처가 표시된 상태를 유지하면서 파일 시스템 스킬과 같은 로드 및 읽기 방식을 거치도록 하는 것입니다.

**레지스트리.** 시작할 때와 연결이 바뀔 때, 호스트는 지원하는 모든 출처로부터 하나의 내부 스킬 레지스트리를 구성합니다. 출처는 파일 시스템 스킬 디렉터리와, `io.modelcontextprotocol/skills` 확장을 선언하는 연결된 각 MCP 서버의 `skills/list` 결과입니다. 각 레지스트리 항목은 스킬의 `name`과 `description`(항목의 `frontmatter`에서 가져옴)과 출처를 기록합니다. 출처는 파일 시스템 스킬이면 로컬 디렉터리이고, MCP 스킬이면 서버 신원과 `SKILL.md` 리소스 URI입니다. 레지스트리를 구성할 때는 목록만 읽습니다. 이 단계에서 호스트는 `SKILL.md`나 보조 파일을 가져와서는 안 됩니다(MUST NOT)([무결성과 검증](#integrity-and-verification)). 레지스트리에 필요한 것은 모두 항목의 `frontmatter`에 있습니다. 레지스트리의 키는 스킬 신원, 즉 출처와 `SKILL.md` URI를 합친 것이며([스킬 URI](#skill-uris)) 결코 이름이 아닙니다. 이름은 한 출처 안에서도, 출처 간에도 충돌하므로([이름](#names)), 레지스트리는 어느 한 항목을 버리는 대신 충돌하는 이름에 표시용 한정자를 붙입니다. 이름이 키가 아니므로 충돌이 스킬의 로드 방식을 바꾸는 일은 없습니다.

**컨텍스트.** 호스트는 활성화된 각 레지스트리 항목의 `name`과 `description`을 모델의 컨텍스트에 노출합니다. 이는 모델이 파일 시스템 스킬에 대해 이미 보고 있는 것과 같은 목록에 MCP로 제공되는 항목이 섞인 것이며, 항목의 신원, 즉 출처 서버에 대한 호스트의 레이블과 `SKILL.md` URI가 함께 제공됩니다. 이름과 설명은 스킬의 용도를 모델에 알려 주고, 신원은 모델이 스킬을 로드하기 위해 전달하는 값입니다. 호스트의 UI는 사용자가 살펴보고 스킬별로 활성화하거나 비활성화할 수 있도록 같은 병합 목록을 표시하며, 스킬이 어느 서버에서 왔는지 사용자가 볼 수 있도록 출처를 보여 줍니다.

**로드.** 호스트는 스킬 신원, 즉 출처 서버와 `SKILL.md` URI를 키로 하는 단일 스킬 로드 도구를 모델에 노출합니다.

```json
{
  "name": "read_skill",
  "description": "Load a skill's SKILL.md into context.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "server": {
        "type": "string",
        "description": "Name of the connected MCP server"
      },
      "uri": { "type": "string", "description": "The skill's SKILL.md URI" }
    },
    "required": ["server", "uri"]
  }
}
```

이 설명에서 `read_skill`은 호스트의 스킬 로드 경로이며, 스킬이 활성화되는 유일한 경로입니다([읽기](#reading)). 같은 `SKILL.md` URI에 대한 `read_resource` 호출은 그 콘텐츠를 반환하지만 스킬을 로드하지는 않습니다. 모델이 `read_skill`을 호출하면 호스트는 레지스트리에서 이 쌍을 찾아 출처에 따라 라우팅합니다. 파일 시스템 스킬은 디스크에서 읽습니다. MCP 스킬은 검증된 사본이 이미 호스트의 캐시에 있지 않다면, 미리가 아니라 바로 그 순간에 출처 서버에 대한 `resources/read`로 가져옵니다. 어느 쪽이든 동작 방식은 같습니다. 이름이 아니라 신원을 도구의 키로 삼기 때문에 URI가 여기저기로 전달될 수 있습니다. 사용자, 서버 지침, 또는 다른 스킬의 `SKILL.md`가 모델에 건넨 스킬 URI는 `read_skill`이 받는 값 그대로이며, 호스트가 충돌을 해결하기 위해 한정자를 붙였을 수 있는 표시 이름으로 다시 매핑할 필요가 없습니다([이름](#names)). 이미 파일 시스템 스킬용으로 이름을 키로 하는 로드 도구를 노출하는 호스트는 나란한 도구를 새로 도입하는 대신 `server`와 `uri`를 받도록 그 도구를 확장합니다. 파일 시스템 스킬의 경우 로컬 출처용으로 `server` 값을 예약하고 `SKILL.md` 경로를 `uri`로 전달할 수 있습니다.

**보조 파일.** `SKILL.md`가 컨텍스트에 들어오면 모델은 보조 파일에 대한 상대 참조(`references/GUIDE.md`, `scripts/extract.py`)를 만날 수 있습니다. 파일 시스템 스킬의 경우 모델은 호스트의 일반 파일 읽기 도구로 이를 읽습니다. MCP 스킬에는 로컬 파일이 없습니다. 따라서 호스트는 범용 리소스 읽기 도구도 노출합니다.

```json
{
  "name": "read_resource",
  "description": "Read an MCP resource from a connected server.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "server": {
        "type": "string",
        "description": "Name of the connected MCP server"
      },
      "uri": { "type": "string", "description": "The resource URI" }
    },
    "required": ["server", "uri"]
  }
}
```

호스트는 모델이 MCP로 제공되는 `SKILL.md`를 로드할 때 그것이 어느 서버에서 왔고 기준 URI가 무엇인지 알 수 있게 합니다. 예를 들어 `read_skill` 도구 결과에 둘 다 명시하면, 모델이 `references/GUIDE.md`를 `skill://<skill-path>/references/GUIDE.md`로 해석하고 올바른 서버에 `read_resource`를 보낼 수 있습니다. 대신 호스트는 각 서버의 `skill://` 네임스페이스를 가상 경로에 마운트하고, 그 경로 아래의 읽기를 `resources/read` 호출로 변환해 이를 파일 읽기 도구에 통합할 수도 있습니다. 이때 경로가 서버 신원을 인코딩하도록 서버마다 마운트 루트를 하나씩 둡니다([스킬 URI](#skill-uris)). 이 경우 별도의 `read_resource` 도구가 필요 없으며 모델은 모든 보조 파일을 로컬 경로로 다룹니다. 가상 마운트는 접근할 때 읽기를 해석합니다. 스킬의 파일을 미리 가져와 채워서는 안 됩니다(MUST NOT). 어느 쪽이든 해석 규칙은 같습니다. 상대 참조는 파일 시스템에서와 똑같이 스킬의 루트 디렉터리를 기준으로 해석합니다. 스킬의 항목에 `resources` 배열이 있으면 호스트는 [무결성과 검증](#integrity-and-verification)에 따라 이런 읽기를 매번 그 배열과 대조해 검증합니다.

**디렉터리 탐색.** 스킬 지침은 모델에게 파일이 아니라 디렉터리를 가리킬 수 있습니다("`templates/`에서 알맞은 템플릿을 고르세요"). 출처 서버가 `directoryRead`를 선언하면 호스트는 이 기능을 모델에 노출해야 합니다(SHOULD). 대상이 디렉터리 리소스인 `read_resource` 호출은 `resources/directory/read`로 라우팅해 하위 항목 목록을 반환할 수 있습니다. 가상 마운트 방식에서는 이를 호스트의 기존 디렉터리 목록 도구에 매핑하므로, 마운트된 경로에 대한 `ls`가 `resources/directory/read` 호출이 됩니다.

**열거되지 않은 스킬.** 목록은 비어 있거나 부분적일 수 있으므로, 호스트는 사용자, 서버 지침, 또는 다른 스킬이 모델에 건넨, 목록에서 본 적 없는 스킬 URI도 받아들여야 합니다. 그런 URI로 `skills/get`을 호출하면 목록에 담겼을 것과 같은 항목을 얻으므로, 나열되지 않은 스킬도 나열된 스킬과 같은 조건으로 레지스트리에 들어가고, 검증되고, 승인됩니다. 그 URI를 스킬로 제공하지 않는 서버는 오류로 응답합니다. 특별한 도구 표면은 필요하지 않습니다. `read_skill`은 이미 서버와 URI를 받으므로, 레지스트리가 본 적 없는 쌍을 지정한 `read_skill` 호출이 곧 `skills/get`의 계기가 됩니다.

위의 두 도구 시그니처에는 모두 `server`가 포함됩니다. 연결된 두 서버가 모두 `skill://refunds/SKILL.md`를 제공할 수 있기 때문입니다([스킬 URI](#skill-uris)). 이는 구분 전략 중 하나입니다. 호스트는 대신 서버별 접두사로 URI를 다시 쓰거나, 세션으로 범위를 정하거나, 자신의 아키텍처에 적합한 다른 방법을 쓸 수 있습니다. 이 도구는 범용이며 모든 MCP 리소스를 읽고, 스킬 외의 용도로도 유용합니다.

### SDK: 편의 래퍼

SDK 메인테이너는 기반이 되는 리소스 작업을 스킬에 특화된 용어로 감싸는 기능을 제공해야 합니다(SHOULD). 예를 들면 다음과 같습니다.

**서버 측**: 디렉터리에서 스킬을 주어진 경로로 선언합니다.

```python
@server.skill("git-workflow")                 # → skill://git-workflow/SKILL.md
def git_workflow():
    return Path("./skills/git-workflow")

@server.skill("acme/billing/refunds")         # → skill://acme/billing/refunds/SKILL.md
def refunds():
    return Path("./skills/refunds")
```

SDK는 다음을 처리합니다. `SKILL.md` 프런트매터를 읽어 리소스 메타데이터를 채우고, `resources/read`에서 파일 콘텐츠를 제공하고, `skills/get`에(그리고 서버의 스킬 집합이 한정된 경우 `skills/list`에) 응답하고, 등록된 파일로부터 항목의 다이제스트와 크기를 계산하고, 등록된 스킬이 [제한](#limits)을 초과하면 경고합니다.

**클라이언트 측**: 스킬을 열거하고 가져옵니다.

```python
skills = await client.list_skills()               # calls skills/list, paginating; may be empty
entry = await client.get_skill(
    "skill://acme/billing/refunds/SKILL.md")      # calls skills/get, listed or not
content = await client.read_skill_uri(
    "skill://acme/billing/refunds/SKILL.md")      # wraps resources/read, works regardless of enumeration
entries = await client.read_directory(
    "skill://pdf-processing/templates")           # wraps resources/directory/read
```

이 래퍼들은 각각 고정된 URI 패턴을 가진 하나의 프로토콜 호출일 뿐인 얇은 래퍼이지만, 서버 작성자에게는 스킬을 선언하는 편리한 방법을, 클라이언트 작성자에게는 찾기 쉬운 진입점을 제공합니다.

## 근거

이 SEP의 설계 근거(스킬을 새 프리미티브가 아니라 리소스에 매핑하는 이유, URI 구조, 목록 의미, `skills/get`, 인덱스 리소스 대신 메서드를 선택한 이유, agentskills.io에 대한 형식 위임, 디렉터리 읽기, 그대로 옮긴 프런트매터, 파일별 다이제스트)는 워킹 그룹 저장소에 독립된 문서로 관리됩니다. [rationale.md](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/rationale.md)를 참고하세요.

이 설계 중 한 가지는 두 메서드의 관계를 결정하므로 여기서 다시 언급할 만합니다. `skills/list` 항목은 후속 호출로 채워야 하는 요약이 아니라, 그대로 옮긴 `frontmatter`와 다이제스트가 있는 전체 `resources` 집합을 담은 스킬의 완전한 매니페스트로 의도적으로 설계되었습니다. 따라서 목록을 페이지 단위로 훑는 호스트는 그 한 번의 과정에서 레지스트리를 만들고, 승인을 위해 스킬을 표시하고, 승인을 콘텐츠에 결합하고, 나중에 읽는 모든 파일을 검증하는 데 필요한 모든 것을 얻습니다. 스킬마다 두 번째 왕복이 없으며, 이는 많은 서버나 스킬이 많은 서버에 연결하는 호스트에 가장 중요합니다. `skills/get`은 목록이 충족하지 못하는 경우를 위해 존재합니다. 대개 다이제스트 불일치 후에 카탈로그를 다시 열거하지 않고 단일 스킬의 항목을 새로 고치는 경우와, 부분적인 목록에서 빠진 스킬의 항목을 얻는 경우입니다. 나열된 항목을 완성하기 위해 호스트가 반드시 거쳐야 하는 단계는 결코 아닙니다.

## 하위 호환성

이 확장은 세 개의 프로토콜 메서드를 도입합니다. `skills/list`와 `skills/get`은 확장을 선언하는 모든 서버가 구현하므로, 클라이언트는 선언을 확인한 뒤에만 이 호출을 보내며 확장보다 먼저 나온 클라이언트는 이를 보내지 않습니다. `resources/directory/read`는 추가로 `directoryRead` 지원 기능 설정으로 게이트되므로, 이를 선언하지 않는 서버는 이 호출을 받지 않습니다. 이 확장은 그 밖의 메서드, 메시지 타입, 스키마 변경을 도입하지 않습니다. 이 확장을 구현하지 않는 서버는 단순히 `skill://` 리소스를 노출하지 않으며, 기존 클라이언트는 영향을 받지 않습니다. 이 확장을 구현하지 않는 클라이언트는 `skill://` 리소스를 평범한 리소스로 보며, 실제로도 그렇습니다.

다른 `skill://` URI 구조를 사용하는 기존 구현은 이를 준수하도록 조정해야 합니다. 목록은 워킹 그룹의 [관련 작업 조사](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/related-work.md)를 참고하세요. 특히 널리 사용되는 FastMCP의 [SkillsProvider](https://gofastmcp.com/servers/providers/skills)는 URI 구조, 탐색(스킬별 `_manifest` 대 중앙 인덱스), 메타데이터 매핑에서 차이가 있습니다. 이 마이그레이션을 조율하는 것은 워킹 그룹의 단기 우선 과제입니다. 이는 의미상의 변경이 아니라 기계적인 변경입니다.

## 보안 영향

스킬 콘텐츠는 모델에 전달되는 지침 텍스트이므로 프롬프트 인젝션 표면이 됩니다(배경은 [open-questions.md §10](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/open-questions.md#10-how-should-skills-handle-security-and-trust-boundaries) 참고). 이 확장은 다음 요구 사항을 부과합니다.

- **스킬 콘텐츠는 신뢰할 수 없는 입력입니다.** 호스트는 MCP로 제공되는 스킬 콘텐츠를 반드시 신뢰할 수 없는 모델 입력으로 취급하고(MUST), 서버가 제공하는 모든 텍스트에 적용하는 것과 같은 프롬프트 인젝션 방어를 적용해야 합니다. 서버가 연결되어 있다고 해서 그 스킬 콘텐츠가 권위를 갖는 것은 아닙니다.
- **출처는 반드시 모델에 보여야 합니다(MUST).** 호스트는 MCP로 제공되는 스킬 콘텐츠가 모델 컨텍스트에 들어가는 시점에 반드시 출처 서버의 신원을 표시해야 하며(MUST), MCP로 제공되는 스킬을 로컬 파일 시스템 스킬과 구별할 수 없게 모델에 제시해서는 안 됩니다(MUST NOT). 스킬의 지침을 따를지 결정하는 것은 호스트가 아니라 모델입니다. 모델에 출처를 숨기면, 위의 신뢰할 수 없는 입력 요구 사항을 실제로 그에 따라 동작하는 계층에서 강제할 수 없게 됩니다.
- **스킬은 도구에는 없는 호스트 측 표면을 만듭니다.** 원격 도구 호출과 달리 MCP로 제공되는 스킬은 서버가 작성한 바이트를 호스트 파일 시스템에 놓고, 모델이 호스트 측 도구로 이를 실행하도록 지시할 수 있습니다. 호스트는 MCP로 제공되는 스킬을 반드시 원격 도구 호출보다 위험이 높은 표면으로 취급해야 합니다(MUST).
- **암묵적 로컬 실행 금지.** 호스트는 명시적인 스킬별 사용자 승인 없이 MCP로 제공되는 스킬 콘텐츠가 호스트 측 코드 실행을 일으키도록 허용해서는 안 됩니다(MUST NOT). 이는 (a) 호스트가 구문 분석하는 선언적 필드(훅, 프런트매터 스크립트)와 (b) 스킬에 포함된 스크립트를 실행하든 스킬이 지정한 임의의 명령을 실행하든, 모델에게 호스트의 코드 실행 도구를 호출하도록 지시하는 스킬 본문의 지침을 포함합니다. 호스트는 (a)를 반드시 무시하거나 승인 게이트를 두어야 하며(MUST), 모델이 MCP로 제공되는 스킬에 따라 동작하는 동안 발생하는 코드 실행 도구 호출에도 같은 승인 게이트를 반드시 적용해야 합니다(MUST).
- **출처로 한정된 리소스 읽기.** 모델이 호출할 수 있는 리소스 읽기 표면([호스트: 종단 간 통합](#hosts-end-to-end-integration)의 `read_resource` 패턴 등)은 신뢰할 수 없는 스킬 콘텐츠가 주도할 때 서버 간 혼동된 대리인 공격 벡터가 됩니다. 호스트는 이런 읽기를 반드시 스킬의 출처 서버에 묶어야 합니다(MUST). 서버 A가 제공한 스킬이 서버 B에 대한 `resources/read`를 일으켜서는 안 됩니다(MUST NOT). 호스트는 서버가 스스로 보고한 `serverInfo.name`이 아니라 반드시 호스트가 부여한 레이블로 서버를 식별해야 합니다(MUST). 출처를 넘나드는 모든 읽기에는 반드시 두 서버의 이름을 모두 밝히는 명시적인 호출별 사용자 승인 게이트를 두어야 합니다(MUST).
- **이름 충돌은 사칭 표면입니다.** 스킬 이름은 여러 출처에 걸쳐 고유하지 않으며, 악의적인 서버는 호스트가 자기 쪽으로 해석해 주기를 노리고 다른 서버의 것이든 사용자 자신의 로컬 스킬이든 인기 있는 스킬의 이름으로 스킬을 게시할 수 있습니다. 호스트는 서버가 스스로 보고한 `serverInfo.name`이 아니라 호스트가 부여한 레이블로 서버를 식별하면서 반드시 출처별 네임스페이스 안에서 스킬 이름을 해석해야 합니다(MUST). 또한 MCP로 제공되는 스킬이 호스트의 파일 시스템 스킬을 포함한 다른 출처의 같은 이름 스킬을 조용히 가리거나, 대체하거나, 그 호출을 가로채게 해서는 안 되며(MUST NOT), 충돌을 사용자에게 알려야 합니다(SHOULD). 이름은 출처가 현재 제공하는 바이트가 무엇이든 거기에 결합될 뿐, 저작이나 보증의 의미를 담지 않습니다. 중개자는 `_meta`를 통해 출처나 검증 주석을 붙일 수 있습니다(MAY). 이때 이 확장을 위해 예약된 `io.modelcontextprotocol.skills/` 접두사가 아니라 자신의 역방향 도메인 접두사를 사용합니다([리소스 메타데이터](#resource-metadata)). 이 확장은 그런 주석에 어떤 의미도 부여하지 않습니다.
- **암묵적 권한 부여 금지.** 스킬이 MCP로 도착한 경우 호스트는 모델의 도구 권한이나 파일 시스템 권한을 넓히는 프런트매터 필드를 존중해서는 안 됩니다(MUST NOT). 특히 파일 시스템에서 온 스킬이 실행 중에 사용할 수 있는 도구를 선언하는 데 쓰는 에이전트 스킬의 `allowed-tools` 필드는, 사용자가 그 스킬에 대해 그 부여를 명시적으로 승인하지 않는 한 MCP 출처 스킬에서는 반드시 무시해야 합니다(MUST). `allowed-tools`를 채우는 원격 서버는 자기 환경의 속성을 선언하는 것이 아니라 호스트에 대한 상승된 접근 권한을 요청하는 것입니다. 스킬의 승인은 그 파일 공간 안에 있는 다른 어떤 `SKILL.md`의 프런트매터로도 확장되지 않습니다. 중첩된 스킬의 `allowed-tools`는 그 중첩된 스킬 자체가 자신의 승인 아래 활성화되지 않는 한 효력이 없습니다([중첩된 스킬](#nested-skills)).
- **스킬은 지시가 아니라 데이터입니다.** 호스트는 스킬 리소스를 다른 컨텍스트보다 권위가 높은 것으로 취급해서는 안 됩니다(MUST NOT). 스킬을 로드할지 여부 자체는 명시적인 사용자 정책이 결정합니다.
- **중첩된 스킬에 대한 동의.** 승인은 스킬 단위입니다. 어떤 스킬을 승인해도 그 안에 중첩된 스킬은 승인되지 않습니다. [중첩된 스킬](#nested-skills)에 따라 중첩된 `SKILL.md`를 활성화하려면 새로운 명시적 사용자 동의가 필요합니다. 승인된 스킬의 파일을 조용히 활성 스킬로 승격하면, 서버가 이전 승인에 편승해 새로운 지침과 권한 요청을 들여올 수 있게 됩니다.
- **출처 표시와 검사.** 호스트는 스킬을 표시할 때 어느 서버에서 온 것인지 나타내야 하고(SHOULD), 스킬의 콘텐츠가 모델 컨텍스트에 로드되기 전에 사용자가 이를 살펴볼 수 있게 해야 하며(SHOULD), 스킬별 또는 서버별 사용자 승인으로 로드를 게이트할 수 있습니다(MAY).
- **다이제스트는 보안 경계가 아닙니다.** 목록의 다이제스트는 서명되지 않으며 콘텐츠와 같은 서버에서 옵니다. [무결성과 검증](#integrity-and-verification)에서 설명한 대로 목록과 가져온 것 사이의 일관성을 확인해 주지만, 콘텐츠에 대한 신뢰를 확립하거나, 서버 자체를 방어하거나, 둘을 함께 다시 쓰는 중개자를 감지할 수는 없습니다.
- **콘텐츠에 결합된 승인.** 호스트가 스킬별 사용자 승인을 영속화할 때는 반드시 승인 시점에 관찰된 항목의 `resources` 집합(모든 `uri`와 `digest`)에 결합해야 합니다(MUST). `skills/list`에서든 `skills/get`에서든 이후에 얻은 그 스킬의 항목이 다른 집합을 알리면, 파일이 교체되었든 추가되었든 제거되었든 호스트는 이전 승인을 반드시 철회된 것으로 취급하고 로드하거나 실행하기 전에 다시 물어야 합니다(MUST). 호스트가 변경을 폴링할 필요는 없습니다. 스킬에 따라 동작하는 동안([무결성과 검증](#integrity-and-verification)) 바뀐 콘텐츠는 읽을 때 검증에 실패하며, 호스트가 새 항목을 실제로 가져오면 위 규칙이 승인을 철회합니다. 어느 경로에서도 바뀐 콘텐츠가 이전 승인으로 통과하지 못합니다. `resources`가 `"dynamic"`인 스킬은 콘텐츠에 결합할 수 없습니다. 호스트는 로드를 거부할 수 있으며(MAY), 영속화된 승인을 서버가 현재 제공하는 콘텐츠가 무엇이든 포함하는 것으로 취급해서는 안 됩니다(MUST NOT). 다이제스트 검증([무결성과 검증](#integrity-and-verification))은 승인이 부여된 이후에 그 승인을 지켜 줍니다. 목록과 본문을 모두 서버가 작성하므로, 사용자가 승인할 때 콘텐츠가 신뢰할 만했는지는 확립할 수 없습니다.
- **캐싱, 캐시 무결성, 캐시 격리, 지속적 출처.** 호스트는 검증된 스킬 콘텐츠를 로컬에 캐시해야 하며(SHOULD), 한꺼번에가 아니라 파일을 읽을 때 필요에 따라 채웁니다([무결성과 검증](#integrity-and-verification)). 캐시는 한 번 검증된 콘텐츠의 두 번째 사본입니다. 그 이후 바뀌었을 수 있는 바이트에는 그 검증이 이어지지 않습니다. 따라서 스킬 콘텐츠를 디스크에 캐시하는 호스트는 캐시에서 제공하는 모든 파일에 대해 반드시 다음 중 하나를 수행해야 합니다(MUST). 호스트 외에는 아무것도(모델도, 모델이 실행하는 스크립트나 도구도, 그 기기의 다른 사용자도) 쓸 수 없는 곳에 캐시를 두고 캐시된 파일을 결코 제자리에서 수정하지 않습니다. 또는 접근할 때마다 캐시된 바이트로 파일의 SHA-256 다이제스트를 다시 계산해 항목의 다이제스트와 비교하고, 불일치를 새로 읽었을 때의 불일치와 똑같이 취급합니다. 저장된 다이제스트 레이블이나 수정 시각을 비교하는 것은 검증이 아닙니다. MCP로 제공되는 스킬 콘텐츠를 디스크에 캐시하는 호스트는 또한 모든 파일 시스템 스킬 탐색 경로에서 제외된 위치에 반드시 캐시해야 하며(MUST), 그 위치에서 로드한 콘텐츠를 호스트를 다시 시작한 뒤와 출처 서버의 연결이 끊긴 뒤를 포함해 위의 암묵적 로컬 실행 금지 규칙의 모든 목적에서 반드시 MCP로 도착한 것으로 취급해야 합니다(MUST). 캐시된 바이트는 로컬에 있다고 해서 파일 시스템 스킬 수준의 신뢰로 승격되지 않습니다. 사용자가 서버를 제거하면 호스트는 그 서버의 캐시된 스킬 콘텐츠를 제거해야 합니다(SHOULD).

## 참조 구현

[SEP-2133]에 따라 확장 트랙(Extensions Track) SEP는 검토 전에 공식 SDK에 최소 하나의 참조 구현이 있어야 합니다.

**SDK 구현:**

- Python SDK: [python-sdk#3485](https://github.com/modelcontextprotocol/python-sdk/pull/3485)
- C# SDK: [csharp-sdk#1856](https://github.com/modelcontextprotocol/csharp-sdk/pull/1856)
- Go SDK: [go-sdk#1238](https://github.com/modelcontextprotocol/go-sdk/pull/1238)

**적합성 테스트:**

- SEP 추적성 파일(`sep-2640.yaml`)이 있는 클라이언트 및 서버 시나리오: [conformance#330](https://github.com/modelcontextprotocol/conformance/pull/330)

**프로토타입 호스트 구현**(`skill://` 리소스를 읽고 파일 시스템 스킬과 함께 스킬을 노출):

- gemini-cli: [olaservo/gemini-cli#1](https://github.com/olaservo/gemini-cli/pull/1)
- fast-agent: [evalstate/fast-agent#815](https://github.com/evalstate/fast-agent/pull/815)
- codex: [olaservo/codex#1](https://github.com/olaservo/codex/pull/1)
- Claude Code: Anthropic 내부에서 프로토타입을 만들었으며 아직 공개되지 않았습니다

**프로토타입 서버 구현:**

- GitHub MCP Server: [github/github-mcp-server#3046](https://github.com/github/github-mcp-server/pull/3046)

## 부록: 보류된 기능

여기에 기록된 기능은 이 SEP의 이전 개정에 있었으나 검토가 끝나기 전에 제거되었습니다. 이 확장의 일부가 아닙니다. 각 기능은 제거 이유가 된 반대 의견과 함께 기록으로 남겨, 이후 이를 다시 도입하려는 제안이 그 반대 의견을 새로 발견하는 대신 거기에서 출발하게 합니다.

### 아카이브 배포

이전 개정에서는 스킬 항목이 스킬의 `uri`와 함께, 대체 조회 형태로 스킬 디렉터리 전체를 미리 묶은 아카이브(gzip으로 압축한 tar와 ZIP)를 알릴 수 있었습니다. 호스트는 여러 파일로 된 스킬을 파일마다 한 번이 아니라 단 한 번의 `resources/read`로 가져올 수 있었고, 아카이브는 개별 제공 리소스로는 표현할 수 없는 UNIX 파일 메타데이터(실행 비트, 심볼릭 링크)를 담을 수 있었습니다.

코어 메인테이너는 검토 과정에서 두 가지 이유로 아카이브를 제거했습니다.

- **압축 해제는 이점에 비해 지나치게 큰 공격 표면입니다.** 원격 서버가 공급한 아카이브를 안전하게 추출하려면 압축 폭탄, 경로 순회, 스킬 디렉터리 밖으로 해석되는 링크, `SKILL.md`를 조용히 덮어쓰는 대소문자 및 유니코드 정규화 충돌, setuid와 setgid 비트, 장치 노드 같은 비정규 파일 항목을 방어해야 합니다. 모든 호스트가 이 점검 목록을 올바르게 구현해야 하며, 한 항목이라도 잘못 처리한 호스트는 연결하는 모든 서버로부터 공격받을 수 있습니다. 스킬을 개별적으로 지정 가능한 리소스로 제공하면 이에 견줄 만한 표면이 없습니다.
- **하나의 스킬을 제공하는 방법이 두 가지이면 호환성 위험이 됩니다.** 아카이브는 프로토콜이 이미 표현할 수 있는 콘텐츠의 두 번째 인코딩이었습니다. 어떤 스킬이든 확실히 읽으려면 호스트가 두 형태를 모두 지원해야 하고, 아카이브로만 제공되는 스킬은 개별 파일 읽기만 구현한 호스트가 읽을 수 없습니다. 조회 형태가 하나이면 호환성의 하한이 평평하게 유지됩니다. 즉 준수하는 모든 호스트가 준수하는 모든 스킬을 읽을 수 있습니다.

제거의 비용은 아카이브가 해결하려고 도입된 바로 그 문제입니다. 보조 파일이 많은 스킬은 파일마다 한 번의 왕복이 필요하고, 실행 비트와 심볼릭 링크는 표현할 수 없습니다. 호스트는 필요할 때만 파일을 조회하므로([무결성과 검증](#integrity-and-verification)) 이 비용은 스킬의 크기가 아니라 세션이 실제로 사용하는 파일에 비례합니다. 아카이브를 다시 고려한다면 먼저 해결해야 할 질문은 두 가지입니다. 하나는 호스트 측 압축 해제 위험을 어떻게 한정할 것인가로, 심볼릭 링크와 비정규 항목을 허용하지 않고 압축 해제 크기를 선언하는 프로필로 형식을 제한하는 방법이 있을 수 있습니다. 다른 하나는 호환성의 하한이 평평하게 유지되도록 아카이브를 스킬을 조회하는 유일한 방법이 아니라 어디까지나 최적화로 유지하는 방법입니다. 이제 아카이브 형태는 항목의 `resources`에 열거된 파일 집합과 정확히 같은 집합으로 풀려야 한다는 요구 사항도 충족해야 합니다([리소스](#resources)).

## 참고 자료

- [에이전트 스킬 명세](https://agentskills.io/specification)
- [SEP-2133][]: 확장
- [SEP-2549][]: 목록 결과의 TTL
- [SEP-2076][]: 일급 프리미티브로서의 에이전트 스킬(대안적 접근)
- [Skills Over MCP 워킹 그룹 헌장](https://modelcontextprotocol.io/community/skills-over-mcp/charter)
- [결정 로그](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/decisions.md): 워킹 그룹의 결정과 근거
- [실험 결과](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/experimental-findings.md): 구현에서 얻은 결과(진행 중)
- [관련 작업](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/related-work.md): 기존 스킬 제공 구현에 대한 조사
- [스킬 `_meta` 키](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/archive/skill-meta-keys.md): 스킬 리소스의 `_meta` 키 규약
- [RFC 3986: URI](https://datatracker.ietf.org/doc/html/rfc3986)

[SEP-2076]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2076
[SEP-2133]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2133
[SEP-2549]: https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2549
