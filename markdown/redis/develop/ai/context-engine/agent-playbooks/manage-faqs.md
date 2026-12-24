<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/manage-faqs/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# FAQ 관리하기

답변을 작성하고, 검토된 제안을 승격하고, 검색할 수 있도록 FAQ 버전을 게시합니다.

반복되는 질문에 대해 승인된 답변을 에이전트에 제공하려면 FAQ를 게시하세요. 직접 작성하거나 검토된 제안을 승격할 수 있습니다.

## 시작하기 전에

기존 플레이북과 항목을 만들고 유지 관리할 수 있는 `write` 권한이 있는 API 키를 사용하세요. 게시와 철회에는 `publish`가 필요합니다. [접근 권한](concepts.md#playbooks)을 참고하세요.

빠른 시작의 [클라이언트 설정](quickstart.md#connect-to-the-playbook)으로 시작한 다음 이 페이지의 코드 조각을 순서대로 추가하세요. 각 쓰기는 한 번만 실행합니다.

CLI는 평면 구조의 FAQ JSON 파일과 `faqs push`를 사용하여 항목 키별로 콘텐츠를 조정합니다. 변경된 파일은 버전을 추가하고, 변경되지 않은 파일은 추가하지 않습니다. 게시는 별도의 명령입니다.

## 답변 작성하기

사용자가 쓸 법한 언어로 질문을 작성하세요. 제품이나 지역과 같이 비슷한 질문과 구별되는 조건을 포함합니다. 에이전트는 원본 대화나 문서 없이 답변을 받으므로 답변은 그 자체로 완결되게 작성하세요.

샘플 FAQ는 환불 상태를 어디에서 확인하는지 설명합니다. 에이전트가 고객이 알려 준 단계를 해석하고, 템플릿을 선택하고, 답장 초안을 작성해야 할 때는 [스킬](manage-skills.md)을 사용하세요.

SDK 및 HTTP 요청은 콘텐츠 필드를 중첩하고, CLI FAQ 파일은 평면 필드를 사용합니다.

| 요청 필드 | CLI 파일 필드 | 용도 |
|:--------------|:---------------|:-----------|
| `content.payload.faq.question` | `question` | 반복되는 질문. |
| `content.payload.faq.answer` | `answer` | 승인된 답변. |
| `content.intents` | `intents` | 발견 미리 보기와 함께 반환되는 선택적 작업 표현. |
| `content.attributes` | `attributes` | 대상 사용자, 로케일, 제품과 같은 정확히 일치하는 필터. |
| `content.metadata` | `metadata` | 원본 문서 참조와 같은 애플리케이션 컨텍스트. |

시맨틱 일치는 답변이나 인텐트가 아니라 질문을 사용합니다. 대상 사용자를 필터링하려면 어트리뷰트를 사용하세요. 메타데이터는 게시를 제어하지 않습니다.

예를 들어 “Refund help”보다 “How do I check the status of an existing refund?”가 좋습니다. “How do I request a refund?”는 다른 답변이 필요하므로 따로 두세요.

## FAQ 초안 만들기

`create_faq`로 전체 콘텐츠를 제출합니다. 샘플은 항목 키로 `refund-status`를 지정합니다. 키는 변경할 수 없고 플레이북 안에서 고유합니다. 이미 사용 중이면 다른 키를 선택하세요. 반환된 항목 식별자와 버전 번호를 저장합니다.

새 FAQ는 게시되지 않은 상태입니다. 게시하기 전에 검토하세요. 검색과 발견은 아직 이를 반환하지 않습니다.

=== "Python"

    ```python
    faq_content = {
        "intents": ["Check a refund", "Find an existing refund"],
        "attributes": {"locale": "en-US", "topic": "refund"},
        "payload": {
            "faq": {
                "question": "How do I check the status of a refund?",
                "answer": (
                    "Open the order in your order history and select Refund status. "
                    "If no refund is listed, contact support with your order number."
                ),
            }
        },
    }

    draft = playbook.client.create_faq(content=faq_content, entry_key="refund-status")
    faq_id = draft.entry.entry_id
    version = draft.version.version
    print(faq_id, version, draft.entry.publication)
    ```

=== "CLI"

    ```shell
    cat > faq.json <<'JSON'
    {
      "entryKey": "refund-status",
      "question": "How do I check the status of a refund?",
      "answer": "Open the order in your order history and select Refund status. If no refund is listed, contact support with your order number.",
      "intents": ["Check a refund", "Find an existing refund"],
      "attributes": {"locale": "en-US", "topic": "refund"}
    }
    JSON
    iris agent-playbooks faqs validate faq.json
    iris --json agent-playbooks faqs push faq.json > faq-draft.json
    FAQ_ID=$(jq -er '.results[0].entryId' faq-draft.json)
    VERSION=$(jq -er '.results[0].version' faq-draft.json)
    jq . faq-draft.json
    ```

=== "cURL"

    ```shell
    cat > faq.json <<'JSON'
    {
      "entryKey": "refund-status",
      "content": {
        "intents": ["Check a refund", "Find an existing refund"],
        "attributes": {"locale": "en-US", "topic": "refund"},
        "payload": {"faq": {
          "question": "How do I check the status of a refund?",
          "answer": "Open the order in your order history and select Refund status. If no refund is listed, contact support with your order number."
        }}
      }
    }
    JSON
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @faq.json > draft.json
    FAQ_ID=$(jq -er '.entry.entryId' draft.json)
    VERSION=$(jq -er '.version.version' draft.json)
    jq '{entryId: .entry.entryId, version: .version.version, publication: .entry.publication}' draft.json
    ```

## 검토된 제안 승격하기

답변이 제안 받은 편지함에서 온 경우, 먼저 [후보와 근거를 검토하세요](proposals.md#review-and-edit-a-candidate). 검토한 리비전으로 제안을 수락합니다.

수락하면 게시되지 않은 FAQ 하나의 항목과 버전이 반환됩니다. 그 값을 저장하고 게시를 계속하세요. 승격한다고 해서 에이전트가 답변을 사용할 수 있게 되지는 않으며, 기존 FAQ가 업데이트되지도 않습니다.

## 버전 게시하기

1. 게시하려는 버전을 정확히 지정하여 가져옵니다.
2. 답변, 인텐트, 대상 사용자 어트리뷰트를 검토합니다.
3. `publish_faq`로 그 버전을 게시합니다.
4. 읽기 키와 대표적인 질문으로 검색을 테스트합니다.

“Where can I see my refund?”와 같이 바꿔 표현한 질문과, “How do I request a refund?”와 같이 답변이 다루지 않는 비슷한 질문을 테스트하세요. 반환된 항목과 대상 사용자를 확인한 다음 [검색 안내서](retrieval.md)를 사용하여 일치를 조정합니다.

=== "Python"

    ```python
    stored = playbook.client.get_faq_version(faq_id=faq_id, version=version)
    print(stored.content)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks faqs show "$FAQ_ID" --version "$VERSION" | jq .content
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/faqs/$FAQ_ID/versions/$VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .content
    ```

검토한 버전을 게시합니다.

=== "Python"

    ```python
    playbook.client.publish_faq(faq_id=faq_id, version=version)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs publish "$FAQ_ID" --version "$VERSION"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/faqs/$FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --argjson version "$VERSION" '{version: $version}')" | jq .publication
    ```

=== "Python"

    ```python
    results = playbook.client.search_faqs(
        query="Where can I see how my refund is progressing?",
        filter_={"eq": {"name": "locale", "value": "en-US"}},
        limit=5,
    )
    for match in results.items:
        if match.faq is not None:
            print(match.entry_id, match.version, match.score, match.faq.answer)
    ```

=== "CLI"

    ```shell
    cat > search.json <<'JSON'
    {
      "query": "Where can I see how my refund is progressing?",
      "filter": {"eq": {"name": "locale", "value": "en-US"}},
      "limit": 5
    }
    JSON
    iris --json agent-playbooks faqs search --input search.json | jq .items
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Where can I see how my refund is progressing?","filter":{"eq":{"name":"locale","value":"en-US"}},"limit":5}' \
      | jq '.items[] | {entryId, version, score, answer: .faq.answer}'
    ```

## 답변 업데이트하기

`append_faq_version`으로 같은 항목에 완전한 대체 버전을 추가합니다. 그 버전에 넣으려는 인텐트, 어트리뷰트, 메타데이터를 포함하세요.

같은 항목을 게시하는 사람들 간에 조율하세요. 동시에 게시를 변경하면 마지막 쓰기가 적용됩니다. 이미 게시된 버전을 게시하면 아무 일도 일어나지 않습니다.

=== "Python"

    ```python
    from copy import deepcopy

    updated_content = deepcopy(faq_content)
    updated_content["payload"]["faq"]["answer"] += (
        " Support can check the current stage but cannot guarantee a bank posting date."
    )
    updated = playbook.client.append_faq_version(faq_id=faq_id, content=updated_content)
    print("Review this version:", updated.version.version, updated.version.content)
    ```

=== "CLI"

    ```shell
    jq '.answer += " Support can check the current stage but cannot guarantee a bank posting date."' \
      faq.json > faq-update.json
    iris --json agent-playbooks faqs push faq-update.json > faq-updated.json
    UPDATED_VERSION=$(jq -er '.results[0].version' faq-updated.json)
    iris --json agent-playbooks faqs show "$FAQ_ID" --version "$UPDATED_VERSION" | jq .content
    ```

=== "cURL"

    ```shell
    jq 'del(.entryKey) | .content.payload.faq.answer += " Support can check the current stage but cannot guarantee a bank posting date."' \
      faq.json > faq-update.json
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/$FAQ_ID/versions" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @faq-update.json > updated.json
    jq .version updated.json
    ```

식별자는 그대로이며, 검색은 여전히 첫 게시본을 제공합니다. 새 버전을 검토하고 게시한 다음 다시 검색하세요.

=== "Python"

    ```python
    playbook.client.publish_faq(faq_id=faq_id, version=updated.version.version)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs publish "$FAQ_ID" --version "$UPDATED_VERSION"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/faqs/$FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{version: .version.version}' updated.json)" | jq .publication
    ```

롤백하려면 첫 버전을 다시 게시합니다.

=== "Python"

    ```python
    playbook.client.publish_faq(faq_id=faq_id, version=version)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs publish "$FAQ_ID" --version "$VERSION"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/faqs/$FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --argjson version "$VERSION" '{version: $version}')" | jq .publication
    ```

## 항목 나열하고 이력 검사하기 {#list-entries-and-inspect-history}

`list_faqs`를 사용하여 게시되지 않은 항목을 포함한 항목을 나열하고, `get_faq`를 사용하여 요약을 읽습니다. 둘 다 `read`가 필요합니다. 요약에는 초안 콘텐츠 없이 최신 버전 번호와 게시 정보가 표시됩니다.

빈 페이지가 나온 후라도 커서가 없어질 때까지 페이지 매김 커서를 따라가세요. 필터와 정렬 설정은 그대로 유지합니다. 응답은 `items`와 `nextCursor`를 반환하며 총개수는 포함하지 않습니다. 페이지를 넘기는 동안 목록이 바뀔 수 있습니다.

CLI 목록과 버전 이력은 모든 커서를 자동으로 따라가고 배열을 반환합니다. `nextCursor`가 있는 한 페이지만 보려면 `--page`를, 이어서 보려면 `--cursor`를 사용하세요. CLI의 버전 출력은 현재 `contentDigest`를 생략합니다. 이 필드가 필요하면 SDK 또는 cURL 예제를 사용하세요.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_faqs(sort_by="updatedAt", sort_order="DESC", limit=50, cursor=cursor)
        for entry in page.items:
            print(entry.entry_id, entry.latest_version, entry.publication)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks faqs list --sort-by updatedAt --sort-order desc --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode sortBy=updatedAt --data-urlencode sortOrder=DESC --data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/faqs" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > faq-page.json
      jq '.items[] | {entryId, latestVersion, publication}' faq-page.json
      CURSOR=$(jq -r '.nextCursor // empty' faq-page.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

항목 수를 알려면 읽기 키로 `get_playbook_stats`를 호출하세요. 각 개수에는 `available` 플래그가 있으며, 사용할 수 없음은 0과 다릅니다. 개수는 관찰된 값이며 목록의 고정된 스냅숏이 아닙니다.

=== "Python"

    ```python
    stats = playbook.client.get_playbook_stats()
    print("Observed at:", stats.observed_at)
    for label, count in (("FAQs", stats.faqs.total), ("Skills", stats.skills.total)):
        print(label, count.value if count.available else "unavailable")
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/stats" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      | jq '{observedAt, faqs: (if .faqs.total.available then .faqs.total.value else "unavailable" end), skills: (if .skills.total.available then .skills.total.value else "unavailable" end)}'
    ```

게시된 항목만 또는 게시되지 않은 항목만 선택하려면 `published`를 `true` 또는 `false`로 설정하세요. 둘 다 포함하려면 생략합니다.

전체 버전 이력을 나열하려면 `write` 또는 `publish`가 필요합니다. 버전은 최신 순으로 도착합니다. 이 예제는 이 안내서에서 만든 FAQ를 사용합니다.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_faq_versions(faq_id=faq_id, limit=50, cursor=cursor)
        for item in page.items:
            print(item.version, item.content_digest, item.content)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks faqs versions "$FAQ_ID" --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/faqs/$FAQ_ID/versions" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > faq-versions.json
      jq '.items[] | {version, contentDigest, content}' faq-versions.json
      CURSOR=$(jq -r '.nextCursor // empty' faq-versions.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

## 항목 상태 조회하기 {#look-up-entry-state}

`write` 또는 `publish` 권한으로 `lookup_entries`를 사용하여 알고 있는 FAQ나 스킬을 검사합니다. 각각 항목 식별자 또는 항목 키가 들어 있는 참조를 1~100개 제공하세요. 결과는 요청 순서를 유지하고 없는 항목을 명시적으로 보고합니다. 이 묶음은 고정된 스냅숏이 아닙니다.

게시된 CLI에는 일괄 조회 명령이 없습니다. 이 작업에는 SDK 또는 cURL 탭 중 하나를 사용하세요.

찾은 각 항목에는 `latest`, 선택적 `publication`, `versionCount`가 포함됩니다. 응답은 플레이북의 `maxVersions` 제한도 보고합니다. 두 버전 요약에는 정규화된 작성 콘텐츠에 대해 서버가 생성한 해시인 `contentDigest`가 포함됩니다. 다이제스트를 비교하여 최신 콘텐츠와 게시된 콘텐츠가 일치하는지 확인하세요. 이는 업로드된 ZIP이나 원시 요청의 해시가 아니며, 멱등성 키도 아닙니다.

=== "Python"

    ```python
    from redis_agent_playbook.models import Found

    lookup = playbook.client.lookup_entries(
        references=[
            {"entry_id": faq_id},
            {"entry_key": "refund-status"},
        ]
    )
    print("Version limit:", lookup.max_versions)
    for result in lookup.items:
        if isinstance(result, Found):
            state = result.found.entry
            print(state.entry_id, state.version_count, state.latest, state.publication)
        else:
            print("Missing:", result.missing.reference)
    ```

=== "cURL"

    ```shell
    jq -n --arg id "$FAQ_ID" '{references: [{entryId: $id}, {entryKey: "refund-status"}]}' \
      | curl --fail-with-body --silent --show-error \
        -X POST "$PLAYBOOK_API/entries/lookup" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
        -H 'Content-Type: application/json' --data-binary @- \
      | jq '{maxVersions, items}'
    ```

이 예제는 식별자와 키로 같은 FAQ를 찾습니다. 둘 다 특정 게시본이 아니라 여러 버전에 걸친 항목을 식별합니다. 결과가 불확실한 쓰기를 재시도하기 전에 항목의 상태와 관련 버전을 검사하세요. 동일한 콘텐츠를 추가해도 다른 버전이 만들어질 수 있습니다.

## FAQ 철회 또는 삭제하기

`withdraw_faq`를 사용하면 항목과 버전을 유지하면서 답변 제공을 중지합니다. `delete_faq`를 사용하면 항목과 이력이 영구적으로 제거됩니다.

같은 연결 값으로 철회 또는 삭제 예제를 실행하기 전에 `PLAYBOOK_FAQ_ID`를 출력된 항목 식별자로 설정하세요.

=== "Python"

    ```python
    playbook.client.withdraw_faq(faq_id=faq_id)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs withdraw "$PLAYBOOK_FAQ_ID"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$PLAYBOOK_API/faqs/$FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .
    ```

샘플 이력이 더 이상 필요하지 않으면 항목을 삭제하세요.

=== "Python"

    ```python
    playbook.client.delete_faq(faq_id=faq_id)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs delete "$PLAYBOOK_FAQ_ID" --yes
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$PLAYBOOK_API/faqs/$FAQ_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY"
    ```
