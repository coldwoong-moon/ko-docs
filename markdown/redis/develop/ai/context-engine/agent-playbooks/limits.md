<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/limits/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 서비스 제한과 오류

콘텐츠 및 검색 제한, 제안 보존, 오류 유형, 재시도 지침을 확인합니다.

콘텐츠를 준비하거나 요청 실패를 처리할 때 이 제한을 확인하세요. 배포에서 재정의한 값은 관리자에게 확인하세요.

[API 레퍼런스](api-reference.md)는 필드 형식과 작업별 스키마를 정의합니다.

## 콘텐츠 제한

배포에 따라 이 기본값보다 낮을 수 있습니다. 바이트 제한은 base64 길이가 아니라 디코딩된 콘텐츠에 적용됩니다. 키비바이트(KiB)는 1,024바이트이고, 메비바이트(MiB)는 1,024KiB입니다.

| 콘텐츠 | 기본 상한 |
|:--------|:----------------|
| 플레이북당 항목 수 | 10,000 |
| 항목당 버전 수 | 100 |
| 한 항목의 모든 버전에 걸쳐 보존되는 콘텐츠 | 256MiB |
| `SKILL.md`를 포함한 스킬 버전당 파일 수 | 64 |
| 디렉터리를 포함한 ZIP 아카이브 항목 수 | 256 |
| 압축된 스킬 아카이브 | 5MiB |
| 압축을 푼 스킬 아카이브 | 20MiB |
| 개별 스킬 파일 | 5MiB |
| 스킬 지침 파일(`SKILL.md`) | 1MiB |
| 버전 메타데이터 | 64KiB, 중첩 깊이 16 |

보존되는 데이터에는 버전 콘텐츠와 리소스가 포함됩니다. 철회해도 용량이 확보되지 않으며, 삭제하면 항목의 이력이 제거됩니다. 개별 버전은 삭제할 수 없습니다.

다음 필드 및 구조 제한도 적용됩니다.

| 필드 또는 구조 | 제한 |
|:-------------------|:------|
| FAQ 질문 | 2,048자 |
| FAQ 답변 | 32,768자 |
| 인텐트 | 항목 버전당 5개, 각각 2,048자 |
| 어트리뷰트 | 이름 32개, 각 리스트 값에 스칼라 항목 최대 20개 |
| 항목 키 또는 스킬 이름 | 64자 |
| 스킬 설명 | 1,024자 |
| 스킬 호환성 텍스트 | 500자 |

## 검색 제한 {#retrieval-limits}

| 요청 또는 설정 | 제한 또는 기본값 |
|:-------------------|:-----------------|
| 검색 또는 발견 쿼리 | 1~4,096자 |
| 유형별 검색 결과 | 1~50개. 생략하면 플레이북의 결과 기본값 사용 |
| 발견 결과 | 1~50개, `discovery.maxResults`로 제한됨. 서비스 기본값 `10`, 통합 Python 헬퍼 기본값 `5` |
| 유사도 임계값 | `0`~`1`. 항목 유형별 기본값 `0.7` |
| 발견 미리 보기 상한 | 기본적으로 비활성화. 구성할 수 있는 최솟값은 추정 토큰 `64`개 |
| 필터 깊이 | 5 |
| 필터의 등호 조건 수 | 64 |
| 관리 목록 페이지 | 결과 1~200개. 기본값 `50` |
| 항목 조회 또는 일괄 삭제 | 항목 참조 또는 식별자 1~100개 |

고정 항목은 발견 슬롯과 미리 보기 예산을 소비합니다. 미리 보기 상한은 유형별 검색, 로드된 지침, 가져온 파일이 아니라 발견에 적용됩니다. 각 설정의 동작은 [지식 검색하기](retrieval.md)를 참고하세요.

페이지가 비어 있더라도 커서가 없어질 때까지 목록 응답의 다음 커서를 따라가세요. 페이지 간에 컬렉션, 필터, 정렬을 일관되게 유지합니다. 목록은 동시 변경 사항을 반영하며 고정된 스냅숏을 나타내지 않습니다.

목록 응답은 `items`와 `nextCursor`를 반환하며 총개수는 포함하지 않습니다. 언제 멈출지는 페이지 길이가 아니라 커서로 판단하세요. 별도로 관찰된 개수가 필요하면 `get_playbook_stats`를 사용하세요. 사용할 수 없는 개수는 0이 아닙니다. 예제는 [항목 나열하고 이력 검사하기](manage-faqs.md#list-entries-and-inspect-history)를 참고하세요.

## 제안 및 근거 제한

| 제한 또는 정책 | 값 |
|:----------------|:------|
| 플레이북당 열린 제안 수 | 기본값 5,000. 1~10,000에서 구성 가능 |
| 제안 검토 기간 | 기본값 30일. 1~365일에서 구성 가능 |
| 제안당 근거 레코드 수 | 100 |
| 제안당 전체 근거 페이로드 | 256KiB |
| 개별 근거 페이로드 | 12KiB |
| 제안 생성 출처 | 12KiB |
| 제안 검색 결과 | 1~50개. 기본값 `10` |

선택적 생성 출처는 첨부된 근거와 별개이며 `evidenceCount`를 증가시키지 않습니다. 검토되지 않은 제안은 `inboxExpiresAt`에 받은 편지함을 떠나고 `purgeAt` 이후에는 사용할 수 없게 됩니다. 기본 정책에서는 생성, 새 근거, 후보 교체, 복원이 이루어지면 받은 편지함 검토 기한이 30일, 보존 기한이 60일로 설정됩니다. 제안을 기각하면 즉시 휴지통으로 이동하고 30일의 보존 기간이 시작됩니다. 근거를 똑같이 재시도해도 기한은 갱신되지 않습니다.

제안 보존은 수락된 항목의 이력에 영향을 주지 않습니다. 필요한 검토 기록은 받은 편지함 외부에 저장하세요.

## 요청 오류 처리하기

HTTP 오류에는 상태와 기계가 읽을 수 있는 `type`이 포함됩니다. 유형을 사용하여 복구 조치를 선택하세요. MCP의 경우 도구 콘텐츠를 읽기 전에 `isError`를 검사하세요. [MCP 문제 해결](mcp.md#troubleshoot-the-connection)을 참고하세요.

| 상태 | 의미 | 조치 |
|:-------|:--------|:-------|
| `400` | 입력이나 커서가 유효하지 않거나 지원되지 않는 요청 멤버가 있습니다. | 필드를 수정하거나 커서의 원래 요청 매개변수를 복원하세요. |
| `401` | 인증에 실패했습니다. | 만료나 폐기 여부를 포함하여 엔드포인트와 키를 확인하세요. |
| `403` | 호출자에게 접근 권한이 없습니다. | 테넌트, 플레이북, 동작 권한을 확인하세요. `write`에는 `publish`가 포함되지 않습니다. |
| `404` | 요청한 리소스를 사용할 수 없습니다. | 식별자와 보존 기간을 확인하세요. 이전에 선택한 스킬은 한 번 다시 발견하세요. |
| `409` | 콘텐츠 또는 검토 상태가 요청과 충돌합니다. | 요청을 변경하기 전에 오류 유형과 현재 상태를 검사하세요. |
| `412` | 제공한 제안 리비전이 더 이상 최신이 아닙니다(`/errors/revision-conflict`). | 오류의 `currentRevision`을 사용하여 제안을 다시 읽고, 다시 제출하기 전에 현재 후보를 검토하세요. |
| `413` | 콘텐츠가 페이로드 제한을 초과합니다. | 패키지, 메타데이터, 답변 또는 근거 페이로드를 줄이세요. |
| `423` | 플레이북이 일시 중단되었습니다. | 관리자에게 상태를 검사해 달라고 요청하세요. |
| `424` | 필수 의존성이 실패했습니다. | 플레이북 상태를 확인하고 관리자에게 의존성을 검사해 달라고 요청하세요. |
| `429` | 요청이 제한되고 있습니다. | 횟수를 제한한 백오프를 사용하고 `Retry-After`가 제공되면 따르세요. |
| `500` | 내부 오류 또는 콘텐츠 무결성 오류가 발생했습니다. | 안전한 진단 세부 정보를 보존하고 지속되는 실패를 보고하세요. 저장된 무결성 오류는 관리자의 조사가 필요합니다. |
| `503` | 서비스 또는 플레이북을 사용할 수 없습니다. | 준비 상태를 확인하고 안전한 작업에 대해 횟수를 제한하여 재시도하세요. |

예를 들어 실패한 항목 읽기를 자동으로 재시도하지 않고 검사합니다. [클라이언트 설정](quickstart.md#connect-to-the-playbook)을 사용하고 검사하려는 FAQ 식별자를 내보내세요.

```bash
export PLAYBOOK_FAQ_ID='<faq-entry-id>'
```

=== "Python"

    ```python
    import json
    import os
    from redis_agent_playbook.errors import PlaybookError

    try:
        entry = playbook.client.get_faq(faq_id=os.environ["PLAYBOOK_FAQ_ID"])
        print(entry)
    except PlaybookError as error:
        try:
            problem = json.loads(error.body)
        except ValueError:
            problem = {}
        print("Request failed:", error.status_code, problem.get("type", "unknown"))
        raise
    ```

=== "cURL"

    ```shell
    STATUS=$(curl --silent --show-error -o response.json -w '%{http_code}' \
      "$PLAYBOOK_API/faqs/$PLAYBOOK_FAQ_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY")
    if [[ "$STATUS" == 2* ]]; then
      jq . response.json
    else
      printf 'Request failed: HTTP %s\n' "$STATUS" >&2
      jq -r '.type // "unknown"' response.json >&2 2>/dev/null || printf 'unknown\n' >&2
      exit 1
    fi
    ```

## 충돌 해결하기

`409` 오류 유형은 복구 단계를 알려 줍니다.

| 오류 유형 | 조치 |
|:-----------|:-------|
| `/errors/entry-not-published` | 검색을 새로 고치거나 의도한 버전을 게시하세요. |
| `/errors/entry-key-conflict` | 기존 항목을 사용하거나 다른 키를 선택하세요. |
| `/errors/content-limit-exceeded` | 보존된 용량을 확보하거나 배포에서 더 높은 제한을 지원하는지 확인하세요. |
| `/errors/pinned-entry-unavailable` | 고정 항목을 수정하거나 제거하세요. |
| `/errors/proposal-already-exists` | `existingId`를 검사하거나 그 제안에 근거를 첨부하세요. |
| `/errors/proposal-evidence-conflict` | 원래 근거 페이로드로 재시도하거나, 새 관찰에는 새 근거 식별자를 사용하세요. |
| `/errors/proposal-evidence-capacity` | 보존된 근거로 제안을 검토하세요. 추가 근거는 들어갈 수 없습니다. |
| `/errors/proposal-trashed` | 제안을 수정하거나 수락하기 전에 복원하세요. |
| `/errors/proposal-open` | 제안을 완전히 삭제하기 전에 기각하세요. |
| `/errors/proposal-promotion-locked` | 수락을 재개하거나 기록된 항목을 사용하세요. 후보 편집과 근거 변경은 잠겨 있습니다. |

## 불확실한 작업 재시도하기

읽기와 일시적인 실패에는 횟수를 제한한 재시도를 사용하세요. 제안 수락은 기록된 대상을 재개할 수 있습니다. 근거를 똑같이 재시도하려면 같은 식별자와 페이로드를 유지하세요.

`408`을 포함한 타임아웃은 생성이나 추가가 실패했다는 증거가 아닙니다. 항목이나 버전이 하나 더 생기지 않도록 재시도하기 전에 상태를 읽으세요. 쓰기 재시도를 제어할 때는 Python SDK의 재시도 구성을 확인하세요.

일괄 삭제는 전체 묶음에 대해 원자적이지 않습니다. 응답은 제거된 항목을 `deleted`에, 삭제할 수 없었던 항목을 `errors`에 나열합니다. 나중에 실패하더라도 앞선 삭제는 적용된 상태로 남습니다. 없는 항목은 무시되므로 같은 묶음을 재시도해도 안전합니다.

## 콘텐츠 일괄 제거하기

일괄 삭제에는 `write` 권한이 있는 키를 사용하세요. 요청을 보내기 전에 항목 유형을 선택합니다.

| 작업 | Python `.client` 메서드 | HTTP 요청 |
|:-----|:--------------|:-------------|
| 선택한 FAQ 항목과 모든 버전 삭제 | `delete_faqs(entry_ids=...)` | `entryIds` 배열이 있는 `POST /iris/data/v1/agent-playbooks/playbooks/{playbookId}/faqs/bulk-delete` |
| 선택한 스킬, 버전, 파일 삭제 | `delete_skills(entry_ids=...)` | `entryIds` 배열이 있는 `POST /iris/data/v1/agent-playbooks/playbooks/{playbookId}/skills/bulk-delete` |

일괄 삭제는 선택한 유형의 항목 식별자를 1~100개 받습니다. 데이터 플레인은 플레이북 전체를 비우는 작업을 제공하지 않습니다. 관리자는 컨트롤 플레인 또는 콘솔의 [Danger zone](https://redis.io/docs/latest/operate/iris/agent-playbook/manage-playbook/#danger-zone)을 통해 콘텐츠를 비울 수 있습니다.

일반적인 샘플 정리에는 [FAQ 관리하기](manage-faqs.md#withdraw-or-delete-an-faq) 또는 [스킬 관리하기](manage-skills.md#withdraw-or-delete-a-skill)의 단일 항목 삭제 단계를 사용하세요.
