<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/proposals/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 제안

에이전트와 애플리케이션이 제안한 답변을 검토를 거친 플레이북 FAQ로 만듭니다.

제안을 사용하여 제안된 자주 묻는 질문(FAQ)과 스킬을 게시하기 전에 검토하세요. 에이전트나 애플리케이션이 후보 콘텐츠를 제출하면 검토자가 콘텐츠, 리소스, 근거를 확인하고, 그 후 수락하면 게시되지 않은 항목이 만들어집니다.

제안은 새 항목을 만듭니다. 기존 항목을 수정하지는 않습니다. 기존 콘텐츠를 바로잡으려면 [FAQ 버전 관리](manage-faqs.md#update-an-answer) 또는 [스킬 버전 관리](manage-skills.md#update-a-skill)를 사용하세요.

FAQ 단계별 안내로 시작하거나 [스킬 제안을 검토하세요](#review-skill-proposals). Redis Agent Memory의 [자동 추출](#automate-proposal-generation)은 FAQ만 제안합니다. 어느 경로든 수락된 항목을 게시하기 전에는 에이전트 응답에 영향을 주지 않습니다.

![제안이 후보 콘텐츠 및 근거와 함께 받은 편지함에 들어옵니다. 수락하면 게시되지 않은 FAQ가 만들어지고, 게시하면 에이전트에 제공됩니다. 기각되거나 받은 편지함에서 만료되면 제안이 휴지통으로 이동하며, 보존 기한 전에는 복원할 수 있습니다.](../../../../../../redis/img/ai_context-engine_agent-playbook-proposals.svg)
{width="700"}

## 시작하기 전에

기존 플레이북과 다음 권한이 있는 애플리케이션 프로그래밍 인터페이스(API) 키를 사용합니다.

- 후보를 만들고 근거를 첨부하는 `propose`.
- 제안을 편집, 수락, 기각, 복원 또는 영구 삭제하는 `write`.
- 수락 시 반환된 항목을 게시하는 `publish`.

이 단계별 안내에서는 `IRIS_AGENT_PLAYBOOKS_API_KEY`에 세 권한을 모두 부여하고 빠른 시작의 [클라이언트 설정](quickstart.md#connect-to-the-playbook)을 따르세요. 코드 조각을 순서대로 추가하고 각 쓰기를 한 번씩 실행합니다. 애플리케이션에서는 제안, 검토, 게시를 여러 키로 분리할 수 있습니다.

스킬 예제와 전체 Python 또는 cURL 프로그램의 경우 먼저 [샘플 스킬 패키지를 준비하세요](manage-skills.md#prepare-a-skill-package). 버전이 고정된 CLI의 제안 명령은 FAQ를 지원하므로, 스킬 제안에는 SDK나 cURL을 사용하세요.

## 검토할 제안 찾기 {#find-proposals-to-review}

`read` 권한이 있는 키는 제안을 나열하고, 검색하고, 검사할 수 있습니다. 받은 편지함에는 검토를 기다리는 후보와 아직 진행 중인 수락이 들어 있습니다. 열린 후보만 편집할 수 있습니다.

소프트웨어 개발 키트(SDK)와 cURL 목록에서는 페이지가 비어 있더라도 커서가 없어질 때까지 따라가세요. 보기와 정렬 설정은 바꾸지 마세요. 응답은 `items`와 `nextCursor`를 반환하며 총개수는 포함하지 않습니다. 명령줄 인터페이스(CLI)는 커서를 자동으로 따라갑니다. `items`와 `nextCursor`가 있는 한 페이지를 가져오려면 `--page`를 사용하고, 계속하려면 `--cursor`를 사용하세요.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_proposals(
            view="INBOX", sort_by="updatedAt", sort_order="DESC", limit=50, cursor=cursor
        )
        for item in page.items:
            print(item.proposal_id, item.state, item.evidence_count, item.action)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks proposals list --view inbox --sort-by updatedAt --sort-order desc \
      --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode view=INBOX --data-urlencode sortBy=updatedAt --data-urlencode sortOrder=DESC --data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/proposals" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > inbox.json
      jq '.items[] | {proposalId, state, evidenceCount, action}' inbox.json
      CURSOR=$(jq -r '.nextCursor // empty' inbox.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

다른 후보를 제출하기 전에 검색하세요. 비슷한 질문을 비교하여 같은 답변이 필요한지 판단합니다. 제안 검색은 열린 후보를 다루며, 휴지통, 수락된 제안, [게시된 FAQ](retrieval.md#search)는 다루지 않습니다.

=== "Python"

    ```python
    related = playbook.client.search_proposals(
        query="Contact support about a missing refund",
        min_score=0.7,
        action_type="ADD",
        entry_kind="FAQ",
        limit=5,
    )
    for match in related.items:
        print(match.proposal.proposal_id, match.score, match.proposal.action)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks proposals search 'Contact support about a missing refund' \
      --min-score 0.7 --action-type add --entry-type faq --limit 5 | jq .items
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/proposals/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Contact support about a missing refund","minScore":0.7,"actionType":"ADD","entryKind":"FAQ","limit":5}' \
      | jq '.items[] | {proposalId: .proposal.proposalId, score, action: .proposal.action}'
    ```

## 제안 만들기 {#create-a-proposal}

그 자체로 완결된 질문과 답변을 작성합니다. 작업에 대한 인텐트와 대상 독자에 대한 어트리뷰트를 추가한 다음, `newEntry`를 대상으로 하는 `add` 동작으로 `create_proposal`을 호출하세요. 만들어질 FAQ의 항목 키와, 검토자가 확인할 수 있는 변경 불가능한 소스 컨텍스트를 제공할 수 있습니다.

제안 식별자와 `revision`을 저장하세요. 리비전을 사용하여 편집하거나 수락할 후보를 식별합니다.

=== "Python"

    ```python
    action = {
        "add": {
            "target": {"new_entry": {}},
            "candidate": {
                "content": {
                    "intents": ["Contact support about a missing refund"],
                    "attributes": {"locale": "en-US", "topic": "refund"},
                    "payload": {
                        "faq": {
                            "question": "What should I send support about a missing refund?",
                            "answer": "Send your order number and the date you requested the refund.",
                        }
                    },
                }
            },
        }
    }
    proposal = playbook.client.create_proposal(
        action=action,
        source={
            "kind": "document",
            "reference": {"documentId": "sample-refund-policy"},
        },
    )
    proposal_id = proposal.proposal_id
    print(proposal_id, proposal.revision)
    ```

=== "CLI"

    ```shell
    cat > proposal-faq.json <<'JSON'
    {
      "question": "What should I send support about a missing refund?",
      "answer": "Send your order number and the date you requested the refund.",
      "intents": ["Contact support about a missing refund"],
      "attributes": {"locale": "en-US", "topic": "refund"}
    }
    JSON
    cat > proposal-source.json <<'JSON'
    {
      "kind": "document",
      "reference": {"documentId": "sample-refund-policy"}
    }
    JSON
    iris --json agent-playbooks proposals create proposal-faq.json --source proposal-source.json > proposal-created.json
    PROPOSAL_ID=$(jq -er '.proposalId' proposal-created.json)
    jq '{proposalId, revision}' proposal-created.json
    ```

=== "cURL"

    ```shell
    cat > proposal.json <<'JSON'
    {"source":{"kind":"document","reference":{"documentId":"sample-refund-policy"}},
    "action":{"add":{
      "target":{"newEntry":{}},
      "candidate":{"content":{
        "intents":["Contact support about a missing refund"],
        "attributes":{"locale":"en-US","topic":"refund"},
        "payload":{"faq":{
          "question":"What should I send support about a missing refund?",
          "answer":"Send your order number and the date you requested the refund."
        }}
      }}
    }}}
    JSON
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/proposals" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @proposal.json > proposal-created.json
    PROPOSAL_ID=$(jq -er '.proposalId' proposal-created.json)
    jq '{proposalId, revision}' proposal-created.json
    ```

CLI는 JavaScript Object Notation(JSON) 형식의 평면 FAQ 후보 파일과 별도의 소스 파일을 받아 제안 동작을 대신 구성합니다.

### 기존 후보 처리하기 {#handle-an-existing-candidate}

생성이나 교체가 `/errors/proposal-already-exists` 유형의 `409`를 반환하면 기존 제안을 읽으세요. 오류 본문은 `existingId`에서 그 제안을 알려 주며, Python은 이를 `ConflictErrorResponseContent`의 `error.data.existing_id`로 노출합니다.

열린 후보가 같은 요구를 다루면 다른 제안을 만드는 대신 그 후보에 [근거를 첨부하세요](#attach-evidence). 편집하거나 수락하기 전에 현재 리비전을 검토하세요.

## 근거 첨부하기 {#attach-evidence}

`submit_proposal_evidence`를 사용하여 열린 제안에 다른 관찰을 추가합니다. 예를 들어 답변을 뒷받침하는 정책 발췌문이나 누락된 조건을 드러내는 대화를 첨부하세요.

| HTTP/CLI 필드 | Python 인수 또는 딕셔너리 필드 | 용도 |
|:---------------|:------------------------------------|:--------|
| `evidenceId` | `evidence_id` | 필수 관찰 식별자. `evd_` 뒤에 소문자 16진수 32자가 옵니다. 동일한 재시도에는 재사용하세요. |
| `observedAt` | `observed_at` | 소스 관찰의 필수 시간. |
| `producer.name` | `producer["name"]` | 필수 애플리케이션 또는 에이전트 이름. |
| `producer.promptVersion` | `producer["prompt_version"]` | 선택적 프롬프트 버전. |
| `producer.commitSHA` | `producer["commit_sha"]` | 선택적 커밋 해시. 소문자 16진수 40자 또는 64자. |
| `source.kind` | `source["kind"]` | 필수 소스 레이블. |
| `source.reference` | `source["reference"]` | 소스 위치를 나타내는 선택적 JSON 객체. |
| `source.content` | `source["content"]` | 관찰이나 발췌문이 들어 있는 선택적 JSON 객체. |

뒷받침하는 구절과 검토자가 확인할 수 있는 참조를 포함하세요. Redis Agent Playbooks는 호출자가 제공한 출처를 독립적으로 검증하지 않습니다. 근거 수는 정확성이나 독립적인 사용자 수가 아니라 관찰 수를 나타냅니다.

근거는 변경할 수 없습니다. 같은 식별자와 페이로드로 재시도하면 처리 결과 `ALREADY_PRESENT`를 반환하고, 새 근거는 `ADDED`를 반환합니다. 변경된 콘텐츠에 그 식별자를 재사용하면 충돌이 반환됩니다. 새 관찰에는 새 식별자를 사용하세요.

생성 소스는 첫 제안을 설명하며 `evidenceCount`를 늘리지 않습니다. 첨부된 근거는 제안에 남으며, 수락해도 FAQ에 복사되지 않습니다. 긴 구절을 첨부하기 전에 [근거 제한](limits.md#proposal-and-evidence-limits)을 확인하세요.

이 예제는 정책 발췌문을 첨부합니다. cURL과 CLI 탭은 `openssl`을 사용하여 식별자를 생성합니다.

=== "Python"

    ```python
    from datetime import datetime, timezone
    from uuid import uuid4

    evidence_id = "evd_" + uuid4().hex
    observed_at = datetime.now(timezone.utc)
    evidence = playbook.client.submit_proposal_evidence(
        proposal_id=proposal_id,
        evidence_id=evidence_id,
        observed_at=observed_at,
        producer={"name": "docs-example", "prompt_version": "refund-review-v1"},
        source={
            "kind": "document",
            "reference": {"documentId": "sample-refund-policy"},
            "content": {
                "excerpt": (
                    "For refund inquiries, collect the order number and request date. "
                    "Do not request full card details."
                )
            },
        },
    )
    print(evidence.disposition)
    ```

=== "CLI"

    ```shell
    EVIDENCE_ID="evd_$(openssl rand -hex 16)"
    jq -n --arg observedAt "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '{
      observedAt: $observedAt,
      producer: {name: "docs-example", promptVersion: "refund-review-v1"},
      source: {
        kind: "document",
        reference: {documentId: "sample-refund-policy"},
        content: {
          excerpt: "For refund inquiries, collect the order number and request date. Do not request full card details."
        }
      }
    }' > evidence.json
    iris --json agent-playbooks proposals evidence "$PROPOSAL_ID" "$EVIDENCE_ID" --input evidence.json | jq .disposition
    ```

=== "cURL"

    ```shell
    EVIDENCE_ID="evd_$(openssl rand -hex 16)"
    jq -n --arg observedAt "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '{
      observedAt: $observedAt,
      producer: {name: "docs-example", promptVersion: "refund-review-v1"},
      source: {
        kind: "document",
        reference: {documentId: "sample-refund-policy"},
        content: {excerpt: "For refund inquiries, collect the order number and request date. Do not request full card details."}
      }
    }' > evidence.json
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/proposals/$PROPOSAL_ID/evidence/$EVIDENCE_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @evidence.json | jq .disposition
    ```

## 후보 검토하고 편집하기 {#review-and-edit-a-candidate}

1. `get_proposal`로 전체 제안과 근거를 가져옵니다.
1. 소스가 답변, 조건, 의도한 대상 독자를 뒷받침하는지 확인합니다.
1. 재사용 가능한 지침이 되어서는 안 되는 민감하거나 특정 대화에 한정된 세부 정보가 있는지 확인합니다.
1. 변경이 필요하면 `replace_proposal`로 후보를 교체합니다. 전체 동작과 읽은 리비전의 `expected_revision`(HTTP에서는 `expectedRevision`)을 제공하세요.
1. 반환된 후보를 검토하고 새 리비전을 기록합니다.

편집해도 근거는 보존됩니다. 다른 검토자가 후보를 변경하면 리비전 확인이 실패하므로, 다시 시도하기 전에 현재 답변을 검토하세요.

=== "Python"

    ```python
    reviewed = playbook.client.get_proposal(proposal_id=proposal_id)
    print(reviewed.model_dump_json(by_alias=True, indent=2))
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks proposals show "$PROPOSAL_ID" > reviewed.json
    jq . reviewed.json
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/proposals/$PROPOSAL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" > reviewed.json
    jq . reviewed.json
    ```

카드 세부 정보에 대한 발췌문의 지침을 추가합니다. 방금 읽은 제안의 다른 필드는 보존하세요.

=== "Python"

    ```python
    revised_action = reviewed.action.model_dump(exclude_unset=True)
    revised_action["add"]["candidate"]["content"]["payload"]["faq"]["answer"] += (
        " Do not send full card details."
    )
    revised = playbook.client.replace_proposal(
        proposal_id=proposal_id,
        action=revised_action,
        expected_revision=reviewed.revision,
    )
    print(revised.revision, revised.action)
    ```

=== "CLI"

    ```shell
    REVISION=$(jq -er '.revision' reviewed.json)
    jq '
      .action.add.candidate.content |
      {
        question: .payload.faq.question,
        answer: (.payload.faq.answer + " Do not send full card details."),
        intents: (.intents // []),
        attributes: (.attributes // {}),
        metadata: .metadata
      }
    ' reviewed.json > proposal-update.json
    ENTRY_KEY=$(jq -r '.action.add.target.newEntry.entryKey // empty' reviewed.json)
    if [[ -n "$ENTRY_KEY" ]]; then
      jq --arg key "$ENTRY_KEY" '.entryKey = $key' proposal-update.json > proposal-keyed.json
      mv proposal-keyed.json proposal-update.json
    fi
    iris --json agent-playbooks proposals replace "$PROPOSAL_ID" proposal-update.json \
      --expected-revision "$REVISION" > revised.json
    jq '{revision, action}' revised.json
    ```

=== "cURL"

    ```shell
    jq --arg revision "$(jq -er '.revision' reviewed.json)" '
      {action} |
      .action.add.candidate.content.payload.faq.answer += " Do not send full card details." |
      .expectedRevision = $revision
    ' reviewed.json > proposal-update.json
    curl --fail-with-body --silent --show-error \
      -X PATCH "$PLAYBOOK_API/proposals/$PROPOSAL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @proposal-update.json > revised.json
    jq '{revision, action}' revised.json
    ```

## 기각, 복원 또는 영구 삭제

수락하지 않을 후보는 기각하세요. 보존 기한 전에는 휴지통에서 검사하거나 복원할 수 있습니다. 편집하거나, 근거를 첨부하거나, 수락하기 전에 복원하세요.

열린 제안도 만료됩니다. `inboxExpiresAt`과 `purgeAt`을 확인하고, 활동에 따라 기한이 어떻게 바뀌는지는 [검토 및 보존 제한](limits.md#proposal-and-evidence-limits)을 참고하세요.

휴지통의 제안을 완전히 제거하려면 영구 삭제하세요. 애플리케이션에 필요한 검토 기록은 먼저 저장하세요.

샘플을 수락하기 전에 기각과 복원을 테스트하세요. 대신 영구 삭제하면 그 제안에 대한 단계별 안내가 끝납니다.

=== "Python"

    ```python
    playbook.client.dismiss_proposal(
        proposal_id=proposal_id,
        expected_revision=revised.revision,
    )
    playbook.client.restore_proposal(proposal_id=proposal_id)
    # To purge a trashed proposal instead of restoring it:
    # playbook.client.purge_proposal(proposal_id=proposal_id)
    ```

=== "CLI"

    ```shell
    REVISION=$(jq -er '.revision' revised.json)
    iris agent-playbooks proposals dismiss "$PROPOSAL_ID" --expected-revision "$REVISION"
    iris agent-playbooks proposals restore "$PROPOSAL_ID"
    # To purge a trashed proposal instead of restoring it:
    # iris agent-playbooks proposals purge "$PROPOSAL_ID" --yes
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/proposals/$PROPOSAL_ID/dismissal" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{expectedRevision: .revision}' revised.json)" | jq .state
    curl --fail-with-body --silent --show-error \
      -X DELETE "$PLAYBOOK_API/proposals/$PROPOSAL_ID/dismissal" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .state
    # To purge instead of restoring, DELETE /proposals/$PROPOSAL_ID.
    ```

## 수락하고 게시하기

검토한 리비전으로 `accept_proposal`을 호출합니다. 수락하면 게시되지 않은 FAQ 하나가 만들어집니다. `result.versionCreated`의 항목 식별자와 버전을 사용하여 그 FAQ를 읽은 다음, `publish` 권한이 있는 키로 [검토한 버전을 게시하세요](manage-faqs.md#publish-a-version).

수락 중인 제안(상태 `PROMOTING`)이나 이미 수락된 제안(`PROMOTED`)은 편집할 수 없습니다. 수락이 중단되면 다른 FAQ를 만들지 말고 수락을 재시도하세요. 반환된 수신 기록은 과거의 기록이며, 답변을 담고 있거나 FAQ가 여전히 존재함을 확인해 주지 않습니다. 재시도한 결과에 따라 조치하기 전에 FAQ를 검사하세요.

클라이언트가 결과 유형을 인식하지 못하면 게시하기 전에 결과를 검사하거나 클라이언트를 업그레이드하세요.

=== "Python"

    ```python
    final_review = playbook.client.get_proposal(proposal_id=proposal_id)
    print(final_review.action, final_review.evidence)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks proposals show "$PROPOSAL_ID" > final-review.json
    jq '{action, evidence, revision}' final-review.json
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/proposals/$PROPOSAL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" > final-review.json
    jq '{action, evidence, revision}' final-review.json
    ```

검토한 리비전을 수락합니다.

=== "Python"

    ```python
    from redis_agent_playbook import models

    accepted = playbook.client.accept_proposal(
        proposal_id=proposal_id,
        expected_revision=final_review.revision,
    )
    if not isinstance(accepted.result, models.VersionCreated):
        raise ValueError("Review the unrecognized acceptance result before publishing")
    receipt = accepted.result.version_created
    accepted_version = playbook.client.get_faq_version(
        faq_id=receipt.entry_id,
        version=receipt.version,
    )
    print(receipt.entry_id, receipt.version, accepted_version.content)
    ```

=== "CLI"

    ```shell
    REVISION=$(jq -er '.revision' final-review.json)
    iris --json agent-playbooks proposals accept "$PROPOSAL_ID" --expected-revision "$REVISION" > accepted.json
    ACCEPTED_FAQ_ID=$(jq -er '.result.versionCreated.entryId' accepted.json)
    ACCEPTED_VERSION=$(jq -er '.result.versionCreated.version' accepted.json)
    iris --json agent-playbooks faqs show "$ACCEPTED_FAQ_ID" --version "$ACCEPTED_VERSION" | jq '{entryId, version, content}'
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/proposals/$PROPOSAL_ID/acceptance" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{expectedRevision: .revision}' final-review.json)" > accepted.json
    ACCEPTED_FAQ_ID=$(jq -er '.result.versionCreated.entryId' accepted.json)
    ACCEPTED_VERSION=$(jq -er '.result.versionCreated.version' accepted.json)
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/faqs/$ACCEPTED_FAQ_ID/versions/$ACCEPTED_VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      | jq '{entryId, version, content}'
    ```

검토 후 반환된 FAQ 버전을 게시합니다.

=== "Python"

    ```python
    playbook.client.publish_faq(faq_id=receipt.entry_id, version=receipt.version)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs publish "$ACCEPTED_FAQ_ID" --version "$ACCEPTED_VERSION"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/faqs/$ACCEPTED_FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{version: .result.versionCreated.version}' accepted.json)" | jq .publication
    ```

수락된 FAQ는 이 예제가 끝난 후에도 남습니다. 마치면 반환된 항목 식별자로 [FAQ 정리 절차](manage-faqs.md#withdraw-or-delete-an-faq)에 따라 삭제하세요.

## 승격 이력 검사하기

휴지통 보기를 사용하여 기각되거나, 만료되거나, 수락된 제안을 보존되는 동안 검사합니다. 수락된 제안은 복원하거나 편집할 수 없습니다. 검토 기록을 영구 삭제해도 FAQ는 삭제되지 않습니다. 아직 진행 중인 수락은 받은 편지함에 남으며 영구 삭제할 수 없습니다.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_proposals(
            view="TRASH", sort_by="updatedAt", sort_order="DESC", limit=50, cursor=cursor
        )
        for item in page.items:
            print(item.proposal_id, item.state, item.evidence_count, item.action)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks proposals list --view trash --sort-by updatedAt --sort-order desc \
      --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode view=TRASH --data-urlencode sortBy=updatedAt --data-urlencode sortOrder=DESC --data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/proposals" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > trash.json
      jq '.items[] | {proposalId, state, evidenceCount, action}' trash.json
      CURSOR=$(jq -r '.nextCursor // empty' trash.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

## 스킬 제안 검토하기 {#review-skill-proposals}

`content.payload` 아래의 `skillPackage.packageBase64`에 전체 스킬 ZIP을 제출합니다. 서비스는 아카이브의 유효성을 검사하고 정규화된 지침과 리소스 설명자를 반환합니다. 제안 리소스에는 게시된 스킬 URI가 없으므로, 검토한 리비전으로 제안 리소스 작업을 통해 읽으세요.

생성이 `/errors/unknown-request-member`로 `skillPackage`를 거부하면, 서비스가 SDK의 API 계약을 지원하는지 관리자에게 확인해 달라고 요청하세요.

=== "Python"

    ```python
    import base64
    from pathlib import Path

    skill_proposal = playbook.client.create_proposal(action={
        "add": {
            "target": {"new_entry": {}},
            "candidate": {"content": {
                "attributes": {"locale": "en-US", "topic": "refund"},
                "payload": {"skill_package": {
                    "package_base64": base64.b64encode(Path("refund-support-reply.zip").read_bytes()).decode("ascii"),
                }},
            }},
        },
    })
    skill_proposal_id = skill_proposal.proposal_id
    print(skill_proposal_id, skill_proposal.revision)
    ```

=== "cURL"

    ```shell
    jq -n --rawfile package <(base64 < refund-support-reply.zip | tr -d '\n') '{
      action: {add: {
        target: {newEntry: {}},
        candidate: {content: {
          attributes: {locale: "en-US", topic: "refund"},
          payload: {skillPackage: {packageBase64: $package}}
        }}
      }}
    }' > skill-proposal.json
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/proposals" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @skill-proposal.json > skill-proposal-created.json
    SKILL_PROPOSAL_ID=$(jq -er '.proposalId' skill-proposal-created.json)
    jq '{proposalId, revision}' skill-proposal-created.json
    ```

후보를 읽고, 지침을 검사하고, 지원 파일을 읽습니다. 이 예제는 회신 템플릿의 텍스트를 표시하기 전에 SHA-256 다이제스트를 검증합니다. 아카이브 유효성 검사가 성공했다는 이유만으로 스크립트를 실행하지 마세요.

=== "Python"

    ```python
    import hashlib

    skill_review = playbook.client.get_proposal(proposal_id=skill_proposal_id)
    candidate = skill_review.action.add.candidate.content.payload.skill
    print(candidate.manifest, candidate.instructions)
    resource = next(r for r in candidate.resources if r.path == "references/reply-template.md")
    resource_response = playbook.client.get_proposal_resource(
        proposal_id=skill_proposal_id,
        resource_id=resource.resource_id,
        expected_revision=skill_review.revision,
    )
    try:
        template_bytes = resource_response.result.read()
    finally:
        resource_response.result.close()
    if "sha256:" + hashlib.sha256(template_bytes).hexdigest() != resource.digest:
        raise ValueError("Proposal resource digest does not match the reviewed descriptor")
    print(template_bytes.decode("utf-8"))
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/proposals/$SKILL_PROPOSAL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" > skill-reviewed.json
    jq '.action.add.candidate.content.payload.skill | {manifest, instructions, resources}' skill-reviewed.json
    RESOURCE_ID=$(jq -er '.action.add.candidate.content.payload.skill.resources[] | select(.path == "references/reply-template.md") | .resourceId' skill-reviewed.json)
    SKILL_REVISION=$(jq -er '.revision' skill-reviewed.json)
    curl --fail-with-body --silent --show-error --get \
      "$PLAYBOOK_API/proposals/$SKILL_PROPOSAL_ID/resources/$RESOURCE_ID" \
      --data-urlencode "expectedRevision=$SKILL_REVISION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" --output reply-template.reviewed.md
    EXPECTED_DIGEST=$(jq -er --arg id "$RESOURCE_ID" '.action.add.candidate.content.payload.skill.resources[] | select(.resourceId == $id) | .digest' skill-reviewed.json)
    ACTUAL_DIGEST="sha256:$(openssl dgst -sha256 reply-template.reviewed.md | awk '{print $NF}')"
    [[ "$ACTUAL_DIGEST" == "$EXPECTED_DIGEST" ]] || { echo 'Proposal resource digest mismatch' >&2; exit 1; }
    cat reply-template.reviewed.md
    ```

리소스 읽기에는 `expectedRevision`(Python에서는 `expected_revision`)이 필요합니다. 다른 검토자가 후보를 교체하면 오래된 리소스 읽기나 수락은 `/errors/revision-conflict` 유형의 `412`를 반환합니다. 재시도하기 전에 새 후보와 파일을 읽고 검토하세요. 스킬 후보를 교체하려면 유지할 인텐트, 어트리뷰트, 메타데이터와 함께 전체 ZIP을 제출하세요. 정규화된 응답 페이로드는 업로드 요청이 아닙니다.

검토한 리비전을 수락하고, 게시 작업을 선택하기 전에 수신 기록의 `entryKind`를 확인합니다. 스킬 수신 기록은 게시되지 않은 스킬 버전을 식별합니다.

=== "Python"

    ```python
    accepted_skill = playbook.client.accept_proposal(
        proposal_id=skill_proposal_id, expected_revision=skill_review.revision,
    )
    if not isinstance(accepted_skill.result, models.VersionCreated):
        raise ValueError("Review the unrecognized acceptance result before publishing")
    skill_receipt = accepted_skill.result.version_created
    if skill_receipt.entry_kind != "SKILL":
        raise ValueError("Expected a skill receipt")
    skill_version = playbook.client.get_skill_version(
        skill_id=skill_receipt.entry_id, version=skill_receipt.version,
    )
    print(skill_receipt.entry_id, skill_receipt.version, skill_version.content)
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/proposals/$SKILL_PROPOSAL_ID/acceptance" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{expectedRevision: .revision}' skill-reviewed.json)" > skill-accepted.json
    jq -e '.result.versionCreated.entryKind == "SKILL"' skill-accepted.json > /dev/null
    ACCEPTED_SKILL_ID=$(jq -er '.result.versionCreated.entryId' skill-accepted.json)
    ACCEPTED_SKILL_VERSION=$(jq -er '.result.versionCreated.version' skill-accepted.json)
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$ACCEPTED_SKILL_ID/versions/$ACCEPTED_SKILL_VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .content
    ```

`publish_skill`로 검토한 스킬 버전을 게시합니다.

=== "Python"

    ```python
    playbook.client.publish_skill(skill_id=skill_receipt.entry_id, version=skill_receipt.version)
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/skills/$ACCEPTED_SKILL_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{version: .result.versionCreated.version}' skill-accepted.json)" | jq .publication
    ```

수락된 스킬은 게시된 상태로 남습니다. 마치면 반환된 항목 식별자로 [스킬 정리 절차](manage-skills.md#withdraw-or-delete-a-skill)를 사용하세요. 제안의 검토 기록을 영구 삭제해도 수락된 항목은 삭제되지 않습니다.

## 제안 생성 자동화하기 {#automate-proposal-generation}

애플리케이션이 제안을 제공하는 방법을 선택하세요.

- **Redis Agent Memory:** 백그라운드 추출을 통해 기록된 에이전트 대화에서 재사용 가능한 답변을 도출합니다.
- **제안 및 근거 API:** 해결된 지원 사례나 평가 결과와 같은 자체 소스와 트리거에서 제안을 생성합니다.

두 경로 모두 같은 검토용 받은 편지함으로 들어갑니다. 백그라운드 추출은 FAQ를 생성하고, 애플리케이션은 FAQ나 스킬 제안을 제출할 수 있습니다. 자동 스킬 추출은 지원되지 않습니다.

### Redis Agent Memory의 에이전트 사용에서 FAQ 추출하기

1. 올바른 대화 식별 정보로 사용자 질문과 에이전트 응답을 포함하여 [Redis Agent Memory에 세션 이벤트를 기록합니다](../agent-memory/developer-guide.md#build-context-for-each-agent-turn). 플레이북 지식을 검색하는 것만으로는 상호작용이 기록되지 않습니다.
1. 관리자에게 소스 저장소와 대상 플레이북에 대해 [추출을 구성하고 활성화해](https://redis.io/docs/latest/operate/iris/agent-playbook/manage-playbook/#automatic-faq-extraction) 달라고 요청합니다. 제안 권한만으로는 활성화되지 않습니다.
1. 대표적인 대화가 유휴 상태가 되도록 둔 다음, 제안과 새 근거가 있는지 [받은 편지함을 검사합니다](#find-proposals-to-review).

각 플레이북은 같은 테넌트에 있는 Redis Agent Memory 저장소 하나 전체에서 추출할 수 있으며, 개별 네임스페이스 선택은 지원되지 않습니다. 추출과 검토에 사용할 수 있도록 소스 대화를 유지하세요. 완료된 대화의 이후 이벤트는 자동으로 추출을 다시 트리거하지 않습니다.

모든 대화가 제안을 만들지는 않습니다. 아직 활성 상태이거나, 재사용 가능한 답변이 없거나, 기존 FAQ나 열린 후보를 뒷받침하는 것일 수 있습니다. 추출은 답변을 교체하지 않고 열린 제안에 근거를 추가할 수 있습니다. 게시된 FAQ는 절대 업데이트하지 않습니다. 시점과 진단은 [추출 설정](https://redis.io/docs/latest/operate/iris/agent-playbook/manage-playbook/#automatic-faq-extraction)과 [운영자 문제 해결](https://redis.io/docs/latest/operate/iris/agent-playbook/manage-playbook/#troubleshoot-a-playbook)을 참고하세요.

### 백그라운드 추출 결과 검토하기

제안의 소스 대화나 뒷받침하는 인용문을 열고 생성된 답변을 그와 대조하세요. 추출은 재사용 가능한 표현을 제안하므로 대화와 다르거나 상충하는 관찰을 반영할 수 있습니다. [검토 및 게시 단계](#review-and-edit-a-candidate)를 따르기 전에 그 차이를 해결하고 특정 대화에 한정된 세부 정보를 제거하세요.

### 제안 및 근거 API로 제안 생성하기

사용자 지정 소스나 생성 규칙이 필요하면 애플리케이션에서 Python, cURL 또는 CLI 예제를 사용하세요. 이 경로에서 Redis Agent Memory는 선택 사항입니다. 애플리케이션이 소스 자료를 선택하고 제안할 답변을 생성합니다.

1. 검토자가 검사할 수 있는 참조를 유지하면서 소스 자료에서 재사용 가능한 질문과 답변을 추출합니다.
1. [게시된 FAQ](retrieval.md#search) 및 [열린 제안](#find-proposals-to-review)과 비교합니다. 유사도 점수에만 의존하지 말고 질문, 조건, 대상 독자를 확인하세요.
1. 열린 후보가 같은 요구를 다루면 [근거를 첨부합니다](#attach-evidence). 다른 답변은 검토자에게 도움이 될 수 있으며, 근거는 후보를 편집하지 않습니다.
1. 답변이 새로운 요구를 다루면 [제안을 만듭니다](#create-a-proposal). 식별자와 리비전을 저장하세요.
1. 수락하고 게시하기 전에 후보를 검토자에게 전달합니다.

`read`를 포함하는 `propose` 권한이 있는 키를 사용하세요. 검토 권한과 게시 권한은 분리하세요. 소스에 적합한 JSON 객체를 사용하여 소스 식별자는 `source.reference`에, 뒷받침하는 자료는 `source.content`에 넣으세요.

#### 재시도와 동시 관찰 처리하기

백그라운드 작업이 [동일 재시도 규칙](#attach-evidence)을 따를 수 있도록 제출하기 전에 근거 식별자와 원래 페이로드를 저장하세요. 재시도할 때마다 다른 식별자를 생성하지 마세요.

제안 생성은 멱등적이지 않습니다. 불확실한 응답을 받은 후에는 다시 만들기 전에 받은 편지함을 검사하세요. 중복 오류는 [기존 후보 처리](#handle-an-existing-candidate)를 따르세요. 동시에 제출하면 검토가 필요한 동등한 후보가 여전히 만들어질 수 있습니다.

상태가 바뀌면 제안을 다시 확인하고, 복원이나 편집은 권한 있는 검토자에게 맡기세요. [제안 및 근거 제한](limits.md#proposal-and-evidence-limits)을 확인하고, 영구적인 유효성 검사 오류를 재시도하는 대신 실패한 관찰을 조사할 수 있도록 보관하세요.
