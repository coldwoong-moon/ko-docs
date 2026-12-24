<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/retrieval/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 지식 검색하기

게시된 지식을 검색하고, 스킬과 답변을 함께 발견하고, 관련성과 결과 크기를 제어합니다.

사용자의 작업에 맞는 게시된 지식을 검색합니다. 검색 방법을 선택하세요.

- [**발견**](#discovery)은 FAQ 답변과 스킬 미리 보기를 결합하여 에이전트가 사용할 것을 선택할 수 있게 합니다.
- [**검색**](#search)은 애플리케이션에 답변이나 스킬 미리 보기가 필요할 때 한 가지 항목 유형을 반환하며, 요청마다 관련성 임계값과 결과 수를 지정합니다.

두 방법 모두 현재 게시본을 제공합니다. 초안, 과거 버전, 제안은 제외됩니다.

## 시작하기 전에

데이터 플레인 엔드포인트, 플레이북 식별자, `read` 권한이 있는 API 키를 사용하세요. 테스트하기 전에 검색하려는 항목을 게시합니다.

읽기 키로 빠른 시작의 [클라이언트 설정](quickstart.md#connect-to-the-playbook)부터 시작한 다음 이 페이지의 코드 조각을 순서대로 추가하세요. 예제는 작업 안내서에서 게시한 FAQ와 스킬을 사용하므로, 테스트가 끝날 때까지 게시된 상태로 유지하세요.

## 발견 {#discovery}

발견은 공유 결과 제한 안에서 답변과 스킬 미리 보기를 반환합니다. 고정 항목은 필요한 항목을 포함하고, 미리 보기 예산은 반환되는 콘텐츠를 제한합니다.

Python의 `discover` 헬퍼를 사용하거나, HTTP 발견 요청을 보내거나, [MCP](mcp.md)를 통해 `discover_entries`를 호출하세요. 선택한 스킬의 지침과 파일은 [점진적 공개](#load-skills-with-progressive-disclosure)로 로드합니다.

에이전트의 작업에 대해 항목을 최대 5개까지 요청합니다.

=== "Python"

    ```python
    discovery = playbook.discover(
        "Draft a reply for a customer whose refund shows Processing", limit=5
    )
    print(discovery.as_prompt())
    ```

=== "CLI"

    ```shell
    cat > discover.json <<'JSON'
    {
      "query": "Draft a reply for a customer whose refund shows Processing",
      "limit": 5
    }
    JSON
    iris --json agent-playbooks discover --input discover.json | jq .
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/entries/discover" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Draft a reply for a customer whose refund shows Processing","limit":5}' | jq .
    ```

Python의 통합 SDK는 일치 항목을 `discovery.discovered`로, 고정 항목을 `discovery.pinned`로 노출합니다. `as_prompt()`는 이들의 컨텍스트를 에이전트에 맞게 렌더링합니다. CLI는 `--input FILE`을 통해 cURL과 같은 JSON 발견 요청을 받고 `--json`으로 API 응답을 반환합니다.

### 발견이 항목을 선택하는 방법

발견은 다음 단계를 적용합니다.

1. 요청 순서를 유지하면서 각 고정 항목을 현재 게시된 버전으로 확인합니다.
1. 고정 항목을 위해 결과 슬롯과 미리 보기 예산을 확보합니다.
1. 쿼리, 어트리뷰트 필터, 각 유형의 유사도 임계값을 사용하여 일치하는 FAQ와 스킬의 순위를 함께 매깁니다. 고정된 항목은 이 일치 항목에서 제외합니다.
1. 나머지 슬롯을 순위대로 채웁니다. 미리 보기가 남은 토큰 예산에 맞지 않으면 건너뛰고, 들어갈 수 있는 이후 후보를 고려합니다.
1. 고정 항목은 `pinnedEntries`에, 순위가 매겨진 일치 항목은 `discoveredEntries`에 넣어 개수 및 예산에 따른 잘림 신호와 함께 반환합니다.

고정 항목이 모든 결과 슬롯을 채우면 발견은 고정 항목만 반환합니다. FAQ 미리 보기에는 질문과 답변이 포함됩니다. 스킬 미리 보기에는 이름, 설명, 항목 식별자, 버전, 파일 주소가 포함됩니다.

### 발견 구성하기

발견은 다음 HTTP 또는 CLI JSON 필드와 Python `playbook.client.discover_entries` 인수를 받습니다.

| HTTP/CLI 필드 | Python 인수 | 용도 |
|:---------------|:----------------|:----------|
| `query` | `query` | 에이전트의 작업을 설명합니다. 고정 항목을 제공하더라도 필수입니다. |
| `filter` | `filter_` | 어트리뷰트로 시맨틱 일치를 제한합니다. [검색과 같은 필터 표현식](#select-an-audience-with-filters)을 사용하며, 고정 항목은 이를 우회합니다. |
| `limit` | `limit` | 합산된 결과 수를 줄입니다. 생략하면 `discovery.maxResults`를 사용하며, 이 값은 명시적 제한의 상한이기도 합니다. |
| `pinnedEntries` | `pinned_entries` | 게시된 항목을 요청 순서대로 필수로 포함합니다. 각 참조에는 `entryId` 또는 `entryKey`(Python에서는 `entry_id` 또는 `entry_key`) 중 정확히 하나가 들어 있습니다. |

이 페이지에서 사용하는 통합 `playbook.discover(question, pin=[...])` 헬퍼는 항목 식별자나 키를 문자열로 받습니다. 기본 `limit`으로 `5`를 보내며, 여전히 `discovery.maxResults`로 제한됩니다. MCP 인수 이름은 [MCP 도구](mcp.md#use-the-tools)를 참고하세요.

플레이북 제어 값은 관리자가 설정합니다.

| 설정 | 기본값 | 효과 |
|:--------|:--------|:-------|
| `discovery.faqMinimumScore` | `0.7` | 발견된 FAQ 일치 항목의 최소 유사도입니다. |
| `discovery.skillMinimumScore` | `0.7` | 발견된 스킬 일치 항목의 최소 유사도입니다. |
| `discovery.maxResults` | `10` | 고정 항목과 발견된 일치 항목을 합산한 결과 상한입니다. |
| `discovery.previewTokenBudgetEnabled` | `false` | 발견 미리 보기 상한을 활성화합니다. |
| `discovery.previewTokenBudget` | 설정되지 않음 | 추정 토큰 상한이며 최소 `64`입니다. `discovery.previewTokenBudgetEnabled`가 `true`일 때만 적용됩니다. |

발견에는 요청별 유사도 재정의가 없습니다. 관리자는 [발견 정책](https://redis.io/docs/latest/operate/iris/agent-playbook/manage-playbook/#discovery-policy)에서 플레이북 임계값을 조정할 수 있습니다.

### 필요한 지식 고정하기 {#pin-required-knowledge}

작업에 알고 있는 게시된 항목을 반드시 포함해야 할 때 발견 고정을 사용하세요. 고정 항목마다 항목 식별자와 항목 키 중 정확히 하나를 제공합니다. 발견은 고정 항목을 시맨틱 일치 항목과 별도로 요청 순서대로 반환합니다.

고정 항목은 유사도 임계값과 요청 필터를 우회합니다. 의도한 대상 사용자에게 맞는 고정 항목을 직접 선택하세요. 고정 항목도 결과 슬롯과 미리 보기 예산을 소비합니다.

없거나, 게시되지 않았거나, 중복되거나, 너무 큰 고정 항목이 있으면 요청이 실패합니다. 연결을 테스트하거나 필요한 콘텐츠를 포함할 때는 고정을 사용하고, 시맨틱 관련성은 고정 없이 평가하세요.

정리하기 전에 [스킬 관리하기](manage-skills.md)의 샘플과 같은 게시된 스킬의 식별자를 내보냅니다.

```bash
export PLAYBOOK_SKILL_ID='<published-skill-entry-id>'
```

=== "Python"

    ```python
    import os

    skill_id = os.environ["PLAYBOOK_SKILL_ID"]
    pinned = playbook.discover(
        "Draft a reply for a customer whose refund shows Processing",
        pin=[skill_id],
    )
    selected_preview = pinned.pinned[0]
    print(selected_preview.entry_id, selected_preview.version)
    ```

=== "CLI"

    ```shell
    jq -n --arg id "$PLAYBOOK_SKILL_ID" '{
      query: "Draft a reply for a customer whose refund shows Processing",
      pinnedEntries: [{entryId: $id}],
      limit: 5
    }' > pinned-discover.json
    iris --json agent-playbooks discover --input pinned-discover.json > pinned.json
    jq '.pinnedEntries[0] | {entryId, version}' pinned.json
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/entries/discover" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --arg id "$PLAYBOOK_SKILL_ID" '{query: "Draft a reply for a customer whose refund shows Processing", pinnedEntries: [{entryId: $id}], limit: 5}')" > discovery.json
    jq '.pinnedEntries[0] | {entryId, version}' discovery.json
    ```

### 발견 미리 보기 제한하기 {#limit-discovery-previews}

미리 보기 예산을 사용하여 발견 응답 하나에서 반환되는 지식을 제한합니다. 여기에는 모델 프레이밍, 대화 기록, 로드된 지침, 가져온 파일이 포함되지 않습니다. 모델의 전체 컨텍스트는 여전히 애플리케이션이 제어합니다.

| HTTP/CLI 필드 | 통합 Python 프로퍼티 | `true`일 때의 의미 |
|:---------------|:------------------------|:--------------------|
| `truncated` | `truncated` | 조건에 맞는 가져온 후보가 고정 항목 이후 남은 슬롯보다 많습니다. 플레이북의 모든 일치 항목을 세지는 않습니다. |
| `budgetTruncated` | `budget_truncated` | 토큰 상한에 맞추기 위해 일치하는 미리 보기를 건너뛰었습니다. |

`budgetTruncated: true`인 빈 결과는 일치 항목이 예산에 맞지 않았다는 뜻일 수 있습니다. FAQ 답변이나 스킬 설명을 줄이거나 관리자를 통해 상한을 올리세요. 결과 수를 늘려도 토큰 예산은 늘어나지 않습니다. 유형별 검색은 이 예산을 사용하지 않습니다.

=== "Python"

    ```python
    print("Result limit reached:", pinned.truncated)
    print("Preview budget reached:", pinned.budget_truncated or False)
    ```

=== "CLI"

    ```shell
    jq '{truncated, budgetTruncated: (.budgetTruncated // false)}' pinned.json
    ```

=== "cURL"

    ```shell
    jq '{truncated, budgetTruncated: (.budgetTruncated // false)}' discovery.json
    ```

### 점진적 공개로 스킬 로드하기 {#load-skills-with-progressive-disclosure}

점진적 공개를 사용하면 에이전트가 지침과 파일을 로드하기 전에 설명을 보고 스킬을 선택할 수 있습니다. 발견과 스킬 검색은 같은 로드 단계를 지원합니다.

1. **미리 보기를 발견합니다.** 에이전트가 어떤 스킬이 작업과 일치하는지 평가할 수 있도록 이름과 설명을 검색합니다. FAQ 답변은 이미 결과에 포함되어 있습니다.
1. **스킬을 선택합니다.** 같은 미리 보기의 항목 식별자와 버전을 함께 보관합니다.
1. **지침을 로드합니다.** 그 버전의 지침과 리소스 설명자를 가져옵니다. MCP에서는 선택한 `entry_id`와 `version`을 사용하여 `load_skill`을 호출합니다.
1. **필요에 따라 파일을 가져옵니다.** 작업에 필요한 지원 파일만 가져옵니다. 반환된 리소스 식별자나 URI를 사용하세요. MCP에서는 반환된 `uri`를 `fetch_resource`에 전달합니다.
1. **콘텐츠를 컨텍스트에 추가합니다.** 애플리케이션이 모델에 제공할 지침과 파일을 선택하고 모델이 수행하는 동작을 제어합니다.

미리 보기 예산은 첫 단계에만 적용되며, 로드된 지침, 파일, 전체 모델 컨텍스트에는 적용되지 않습니다.

읽기 키는 현재 게시본만 로드할 수 있습니다. MCP 도구는 관리 키에도 이 제한을 적용합니다. 예를 들어 발견이 버전 `1`을 반환한 다음, 그사이에 버전 `2`가 게시되어 로드가 실패할 수 있습니다. 한 번 다시 발견하고, 다시 선택하고, 새로 반환된 버전의 지침과 파일을 로드하세요. 식별자/버전 쌍을 보관한다고 해서 이전 게시본에 대한 접근이 보장되지는 않습니다.

이 예제는 [필요한 지식 고정하기](#pin-required-knowledge)에서 선택한 스킬을 로드한 다음 답장 템플릿을 가져옵니다. 전체 MCP 클라이언트 예제는 [클라이언트 연결하기](mcp.md#connect-a-client)를 참고하세요.

=== "Python"

    ```python
    skill = playbook.skill(selected_preview)
    print(skill.instructions)
    resource = next((r for r in skill.resources if r.path == "references/reply-template.md"), None)
    if resource is None:
        raise ValueError("Reply template is missing")
    response = playbook.skill_resource(selected_preview, resource.resource_id)
    print(response.text)
    ```

=== "cURL"

    ```shell
    SKILL_ID=$(jq -er '.pinnedEntries[0].entryId' discovery.json)
    SKILL_VERSION=$(jq -er '.pinnedEntries[0].version' discovery.json)
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$SKILL_ID/versions/$SKILL_VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" > selected-skill.json
    jq -r '.content.payload.skill.instructions' selected-skill.json
    RESOURCE_ID=$(jq -er '.content.payload.skill.resources[] | select(.path == "references/reply-template.md") | .resourceId' selected-skill.json)
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$SKILL_ID/versions/$SKILL_VERSION/resources/$RESOURCE_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY"
    ```

이 읽기 전용 작업에는 SDK 또는 cURL을 사용하세요. 게시된 CLI의 스킬 로드 명령은 관리 조회를 수행하며 `write` 또는 `publish`가 필요합니다. 발견 및 검색 CLI 예제는 읽기 키로 동작합니다.

## 검색 {#search}

검색은 한 가지 항목 유형의 순위가 매겨진 `items`를 반환합니다. 답변을 찾거나, 스킬을 선택하거나, 요청마다 검색을 조정할 때 사용하세요.

| 작업 | 사용하는 경우 | 결과 |
|:----------|:------------|:-------|
| `search_faqs` | 애플리케이션에 답변이 필요합니다. | 질문과 답변이 있는, 순위가 매겨진 FAQ 일치 항목. |
| `search_skills` | 애플리케이션에 절차가 필요합니다. | 이름, 설명, 파일 주소가 있는, 순위가 매겨진 스킬 미리 보기. |

작업과 관련 조건을 설명하는 쿼리를 보내세요. “How can I check an existing refund?”와 같은 지원 질문이 “refund”만 들어 있는 쿼리보다 유용합니다.

시맨틱 일치는 쿼리를 FAQ 질문 또는 스킬의 이름 및 설명과 비교합니다. 이 필드에 작업과 구별되는 조건을 포함하세요. FAQ 답변, 인텐트, 메타데이터, 스킬 지침, 지원 파일은 유사도 점수에 기여하지 않습니다. 어트리뷰트는 필터를 통해 대상이 되는 일치 항목을 좁힙니다. 이 규칙은 검색과 발견 모두에 적용됩니다.

선택한 콘텐츠와 함께 반환된 항목 식별자와 버전을 보관하세요.

=== "Python"

    ```python
    faq_results = playbook.client.search_faqs(query="Where is my refund?", limit=5)
    skill_results = playbook.client.search_skills(query="Draft a reply about a reported refund stage", limit=5)
    print(faq_results.model_dump_json(by_alias=True, indent=2))
    print(skill_results.model_dump_json(by_alias=True, indent=2))
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks faqs search 'Where is my refund?' --limit 5 | jq .
    iris --json agent-playbooks skills search 'Draft a reply about a reported refund stage' --limit 5 | jq .
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Where is my refund?","limit":5}' | jq .
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/skills/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Draft a reply about a reported refund stage","limit":5}' | jq .
    ```

### 관련성과 결과 수 제어하기 {#control-relevance-and-result-count}

검색은 다음 HTTP 필드와 Python `playbook.client.search_faqs` 또는 `playbook.client.search_skills` 인수를 받습니다.

| HTTP 필드 | Python 인수 | 기본값 | 용도 |
|:-----------|:----------------|:--------|:----------|
| `query` | `query` | 필수 | 시맨틱으로 일치시킬 작업을 설명합니다. |
| `filter` | `filter_` | 없음 | 로케일이나 주제와 같은 항목 어트리뷰트로 일치를 제한합니다. |
| `minScore` | `min_score` | 해당 항목 유형에 대한 플레이북의 임계값. 처음에는 `0.7` | 이 요청의 유사도 하한을 `0`에서 `1` 사이로 설정합니다. |
| `limit` | `limit` | `discovery.maxResults`. 처음에는 `10` | 결과를 1~50개 요청합니다. 명시적 검색 제한에는 플레이북의 발견 제한이 상한으로 적용되지 않습니다. |

임계값 기본값은 `discovery.faqMinimumScore`와 `discovery.skillMinimumScore`에서 가져옵니다. 관리자가 이를 변경할 수 있습니다. 검색은 발견 고정이나 발견 미리 보기 예산을 사용하지 않습니다.

유사도는 일치 항목의 순위를 매길 뿐, 답변의 정확성을 측정하지 않습니다. “Where is my refund?”를 “How do I request a refund?”와 비교하여 테스트하세요. 첫 번째에는 샘플 상태 답변이 필요하고, 두 번째에는 다른 지침이 필요합니다. 임계값을 선택하기 전에 여러 바꿔 표현한 문장의 결과를 비교하세요. 임계값이 높으면 유용한 일치 항목도 제거될 수 있습니다. 관련된 일치 항목이 남지 않으면 명확히 해 달라고 요청하거나 지원 팀으로 연결하세요.

예를 들어 요청 하나에서 FAQ 검색 임계값과 결과 수를 재정의합니다.

=== "Python"

    ```python
    tuned = playbook.client.search_faqs(query="Where is my refund?", min_score=0.75, limit=3)
    print(tuned.items)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks faqs search 'Where is my refund?' --min-score 0.75 --limit 3 | jq .items
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Where is my refund?","minScore":0.75,"limit":3}' | jq .items
    ```

### 필터로 대상 사용자 선택하기 {#select-an-audience-with-filters}

[FAQ를 작성](manage-faqs.md)하거나 [스킬을 업로드](manage-skills.md)할 때 어트리뷰트를 설정하세요. 로케일, 제품 또는 대상 사용자를 선택하려면 그 어트리뷰트로 검색을 필터링합니다.

필터는 타입을 구분하는 정확한 비교를 사용합니다. 각 HTTP 필터 노드에는 `eq`, `and`, `or` 중 연산자 하나가 있습니다. Python 딕셔너리는 `and_`와 `or_`를 사용하며, `eq`는 그대로입니다.

등호 필터는 스칼라 어트리뷰트 또는 리스트 값 어트리뷰트의 멤버와 일치합니다. 불리언 `true`, 정수 `1`, 문자열 `"true"`는 서로 다른 값입니다. 필터는 메타데이터를 검색하지 않으며 플레이북 접근 권한을 대체하지 않습니다.

=== "Python"

    ```python
    filtered = playbook.client.search_faqs(
        query="Where is my refund?",
        filter_={
            "and_": [
                {"eq": {"name": "locale", "value": "en-US"}},
                {"eq": {"name": "topic", "value": "refund"}},
            ]
        },
    )
    print(filtered.model_dump_json(by_alias=True, indent=2))
    ```

=== "CLI"

    ```shell
    cat > filtered-search.json <<'JSON'
    {
      "query": "Where is my refund?",
      "filter": {
        "and": [
          {"eq": {"name": "locale", "value": "en-US"}},
          {"eq": {"name": "topic", "value": "refund"}}
        ]
      }
    }
    JSON
    iris --json agent-playbooks faqs search --input filtered-search.json | jq .
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Where is my refund?","filter":{"and":[{"eq":{"name":"locale","value":"en-US"}},{"eq":{"name":"topic","value":"refund"}}]}}' | jq .
    ```

관리 상태에는 항목 조회 또는 목록 작업을 사용하세요. 목록은 페이지 매김 커서를 사용하고, 검색과 발견은 결과 제한을 사용합니다. 요청 제약 조건과 복구는 [서비스 제한과 오류](limits.md)를 참고하세요.
