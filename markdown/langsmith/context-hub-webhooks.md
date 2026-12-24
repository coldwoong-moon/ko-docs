<!-- 원문: https://docs.langchain.com/langsmith/context-hub-webhooks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Context Hub 커밋 웹훅 구성하기

Context Hub 커밋 이벤트를 외부 HTTPS 엔드포인트로 보내고 LangSmith가 각 요청에 서명했는지 검증합니다.

[Context Hub](prompt-context-hub.md) 커밋 웹훅은 [워크스페이스](administration-overview.md#workspaces)에 에이전트나 스킬 커밋이 만들어질 때마다 외부 서비스에 알립니다. [LangSmith Fleet](https://docs.langchain.com/langsmith/fleet)을 통해 만들어진 커밋을 포함해 Context Hub의 변경으로 자동화를 트리거하는 데 사용하세요.

Context Hub 웹훅을 관리하려면 [`prompts:update`](https://docs.langchain.com/langsmith/organization-workspace-operations) 권한이 필요하며, [워크스페이스 관리자](rbac.md#workspace-admin)와 [워크스페이스 편집자](rbac.md#workspace-editor)는 기본적으로 이 권한을 가집니다.

## 웹훅 추가하기

각 웹훅은 워크스페이스 전체에 적용됩니다. 구성된 모든 엔드포인트는 Fleet이 만든 커밋을 포함해 모든 에이전트와 스킬 커밋을 받습니다. `context_hub.commit.created.v1` 이벤트는 저장소나 이벤트 유형별 필터링을 지원하지 않습니다.

웹훅을 추가하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 **Settings** > **Integrations** > **Context Hub webhooks**로 이동합니다.
1. **Add webhook**을 클릭합니다.
1. 공개적으로 접근할 수 있는 HTTPS URL을 입력합니다.
1. (선택) `Authorization` 헤더 같은 사용자 지정 요청 헤더를 추가합니다.
1. **Add webhook**을 클릭합니다.
1. 생성된 서명 비밀을 복사해 안전하게 보관합니다.

추가할 수 있는 구독 수는 워크스페이스 구성에 따라 다릅니다.

## 웹훅 관리하기

웹훅 목록에는 엔드포인트 URL과 사용자 지정 헤더 이름이 표시됩니다. 헤더 값과 서명 비밀은 **Reveal secrets**를 클릭할 때까지 숨겨져 있습니다. Context Hub 웹훅을 관리할 권한이 있는 한 나중에도 표시할 수 있습니다.

웹훅의 컨트롤을 사용해 관리합니다.

- **Edit webhook**: HTTPS URL을 변경하거나 사용자 지정 헤더를 교체합니다. 편집해도 서명 비밀은 바뀌지 않습니다.
- **Roll signing secret**: 새 서명 비밀을 생성하고 표시합니다. LangSmith는 이후 전달에 새 비밀을 즉시 사용하며 이전 비밀은 동작하지 않습니다. 웹훅을 검증하는 모든 소비자를 업데이트하세요.
- **Delete webhook**: 엔드포인트가 워크스페이스에서 이후의 Context Hub 커밋 이벤트를 받지 않게 합니다.

## 전달

LangSmith는 이벤트마다 JSON `POST` 요청을 보냅니다. 사용자 지정 헤더로는 `Content-Type`이나 `X-LangSmith-Signature`를 재정의할 수 없습니다. LangSmith는 사용자 지정 헤더를 적용한 뒤에 이 헤더들을 설정합니다.

| 속성 | 값 |
| --- | --- |
| 메서드 | `POST` |
| URL | 공개적으로 접근할 수 있는 HTTPS 엔드포인트 |
| 콘텐츠 타입 | `application/json` |
| 서명 | 웹훅의 서명 비밀로 서명한 `X-LangSmith-Signature` 헤더 |
| 타임아웃 | 시도당 20초 |
| 시도 횟수 | 최대 4회: 최초 시도 1회와 재시도 최대 3회 |
| 재시도 조건 | 전송 실패, HTTP `408`, `425`, `429`, `5xx` 응답 |
| 영구적 응답 | 그 밖의 `4xx` 응답은 재시도하지 않음 |
| 응답 처리 | 상태가 `400` 미만이면 성공입니다. 응답 본문은 성공 여부에 영향을 주지 않습니다. |

재시도에는 바이트 단위로 동일한 요청 본문이 담기고 이벤트 `id`가 유지됩니다. 후속 효과를 일으키기 전에 `id`로 이벤트의 중복을 제거하세요.

## 서명 검증하기

각 요청에는 다음 형식의 `X-LangSmith-Signature` 헤더가 포함됩니다.

```text
sha256=<lowercase hex HMAC-SHA256 digest>
```

웹훅의 서명 비밀을 사용해 원시 요청 본문의 정확한 바이트에 대해 HMAC-SHA256 다이제스트를 계산합니다. JSON을 파싱하기 전에 서명을 검증하고, 전체 헤더 값을 상수 시간으로 비교하세요. 검증하기 전에 본문을 파싱하고 다시 직렬화하면 바이트가 달라져 서명이 무효가 될 수 있습니다.

=== "Python"

    ```python
    import hashlib
    import hmac
    from typing import Optional

    def verify_langsmith_signature(
        *,
        body: bytes,
        signing_secret: str,
        signature_header: Optional[str],
    ) -> bool:
        if not signature_header or not signature_header.startswith("sha256="):
            return False

        expected = "sha256=" + hmac.new(
            signing_secret.encode("utf-8"),
            body,
            hashlib.sha256,
        ).hexdigest()

        return hmac.compare_digest(expected, signature_header)
    ```

## 이벤트 봉투

바깥쪽의 `id`, `type`, `created`, `data` 봉투(envelope)는 고정되어 있습니다. 이벤트 유형의 `.v1` 접미사는 `data.commit` 스키마의 버전을 나타냅니다.

```json
{
  "id": "0198...",
  "type": "context_hub.commit.created.v1",
  "created": 1720000000,
  "data": {
    "commit": {
      "repo_id": "...",
      "repo_handle": "my-agent",
      "repo_type": "agent",
      "commit_hash": "newcommithash0002",
      "parent_commit_hash": "parentcommithash0001",
      "created_at": "2023-11-14T22:13:20Z",
      "created_by": "user@example.com",
      "url": "https://smith.example.com/context/my-agent/newcommithash0002",
      "files_changed": [
        { "path": "skills/kept", "action": "modified" },
        { "path": "skills/added", "action": "added" },
        { "path": "skills/gone", "action": "removed" }
      ]
    }
  }
}
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | UUID | 재시도 사이에도 유지되는 고유한 이벤트 식별자. 이벤트의 중복을 제거하는 데 사용하세요. |
| `type` | string | 정확한 이벤트 유형. 현재는 `context_hub.commit.created.v1`입니다. |
| `created` | integer | 이벤트가 대기열에 들어간 시각(UTC 기준 Unix 초). |
| `data` | object | 버전이 있는 이벤트 데이터. `data.commit`을 포함합니다. |

### `data.commit`

`data.commit` 객체는 이벤트를 트리거한 Context Hub 커밋을 설명합니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `repo_id` | UUID | Context Hub 저장소 ID. |
| `repo_handle` | string | 저장소 핸들. |
| `repo_type` | string | 저장소 유형: `agent` 또는 `skill`. |
| `commit_hash` | string | 새 커밋의 해시. |
| `parent_commit_hash` | string | 상위 커밋의 해시. 최초 커밋이거나 확인할 수 없으면 생략됩니다. |
| `created_at` | string | 커밋이 만들어진 시각의 RFC 3339 타임스탬프. |
| `created_by` | string | 커밋을 만든 LangSmith 사용자 ID. 확인할 수 없으면 생략됩니다. |
| `url` | string | LangSmith UI의 해당 커밋으로 가는 딥 링크. |
| `files_changed` | array | 커밋에 포함된 파일 변경. 각 항목에는 `path`와 `action`이 있습니다. |

### `data.commit.files_changed`

각 항목은 변경된 경로를 요약합니다. 파일 내용은 포함하지 않습니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `path` | string | 커밋이 변경한 경로. |
| `action` | string | 변경 유형: `added`, `modified`, `removed`. |

## 이벤트 버전 처리하기

`data.commit`을 파싱하기 전에 전체 이벤트 유형에 따라 분기하세요.

```typescript
if (event.type === "context_hub.commit.created.v1") {
  await handleCommitCreatedV1(event.data.commit);
} else {
  // Ignore unknown event types and versions safely.
}
```

`data.commit`에 호환되지 않는 변경이 생기면 `.v2`처럼 새 이벤트 유형 접미사를 사용합니다. 알 수 없는 유형은 v1로 파싱하려 하지 말고 무시하고, 호환되는 추가 사항 때문에 핸들러가 깨지지 않도록 알 수 없는 필드를 허용하세요.

## 다음 단계

- [Context Hub 사용하기](use-the-context-hub.md): 에이전트와 스킬 커밋을 만들고, 살펴보고, 승격합니다.
