<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Playbooks 빠른 시작

Python, HTTP 또는 Iris CLI로 FAQ를 게시하고, 에이전트를 위해 검색하고, 답변을 업데이트합니다.

Redis Agent Playbooks를 사용하여 FAQ를 게시하고, “Where can I see how my refund is progressing?”에 대한 답변을 검색하고, 에이전트가 받는 답변을 업데이트합니다.

## 시작하기 전에 {#before-you-begin}

[플레이북을 만들고](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/) **Ready** 상태가 될 때까지 기다리세요. `write` 및 `publish` 권한이 있는 [작성 키를 만드세요](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/#give-an-agent-access). 두 권한 모두 `read`를 포함합니다.

이 과정에는 에이전트 프레임워크나 모델 공급자 키가 필요 없습니다.

페이지 전체에서 하나의 탭을 따르세요. Python SDK와 명령줄 인터페이스(CLI)에는 Python 3.11 이상이 필요합니다. cURL 및 CLI 예제는 Bash와 jq를 사용합니다.

## 플레이북에 연결하기

1. Python 또는 CLI 예제의 경우 통합 패키지를 설치합니다.

    ```bash
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install 'redis-iris>=1.0.0'
    ```

1. 콘솔의 [Connect 대화 상자](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/#give-an-agent-access)에서 **Endpoint**와 **Playbook ID**를 복사합니다. 작성 키와 함께 `.env`에 저장하세요. 이 파일의 자리 표시자를 바꿉니다. `/iris/data/v1/agent-playbooks/...` 경로 없이 `https://`를 포함한 엔드포인트의 기본 주소를 사용하세요.

    ```dotenv
    IRIS_AGENT_PLAYBOOKS_URL='<data-plane-endpoint>'
    IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID='<playbook-id>'
    IRIS_AGENT_PLAYBOOKS_API_KEY='<playbook-api-key>'
    ```

1. 예제를 실행할 셸에서 파일을 로드합니다.

    ```bash
    set -a; source .env; set +a
    ```

1. 예제를 펼쳐 전체 프로그램을 복사합니다. `quickstart.py`, `quickstart.cli.sh` 또는 `quickstart.sh`(cURL)로 저장한 다음 `python quickstart.py`, `bash quickstart.cli.sh` 또는 `bash quickstart.sh`를 실행합니다.

`.env`는 소스 관리에, 키는 스킬 파일과 모델 프롬프트에 넣지 마세요. 배포가 여러 개이면 [`iris.toml` 프로필](../sdk-and-cli.md)을 사용하세요. 이 과정에서는 세 클라이언트 모두 `.env`의 작성 키를 사용합니다.

`AgentPlaybooks.from_env()`는 연결 값을 읽습니다. 공개 `.client` 프로퍼티는 작성, 검색, 검토 작업을 노출합니다. CLI는 같은 환경 변수를 읽으며, 응답을 저장하거나 처리할 때 `--json`을 사용합니다.

=== "Python"

    ```python
    from redis_iris.agent_playbooks import AgentPlaybooks

    playbook = AgentPlaybooks.from_env()
    print(playbook.client.get_playbook_health())
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-playbooks health
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    PLAYBOOK_API="${IRIS_AGENT_PLAYBOOKS_URL%/}/iris/data/v1/agent-playbooks/playbooks/$IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID"
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/health" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .
    ```

정리할 때 필요하므로 출력된 식별자를 보관하세요. SDK 및 cURL 예제는 다시 실행하면 항목을 하나 더 만듭니다. CLI는 `refund-status`를 안정적인 항목 키로 사용합니다. `faqs push`는 없는 콘텐츠를 만들고, 변경된 콘텐츠를 추가하고, 변경되지 않은 콘텐츠를 건너뜁니다. 이 과정에서는 사용되지 않은 키로 시작하세요. 쓰기 결과가 불확실하면 재시도하기 전에 항목 상태를 검사하세요.

## FAQ 만들기

검색 필터에 사용할 로케일과 주제를 지정하여 답변 하나를 만듭니다. 반환된 항목 식별자와 버전을 저장하세요.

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
    draft = playbook.client.create_faq(content=faq_content)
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

첫 버전은 `1`이고 `publication`은 없거나 비어 있습니다. 항목을 검토할 수는 있지만 아직 검색과 발견이 이를 반환할 수 없습니다.

CLI는 평면 구조의 FAQ JSON 파일을 준비하고 푸시하기 전에 로컬에서 검증합니다. 그 결과는 HTTP 생성 응답이 아니라 항목 식별자와 버전이 담긴 작업 보고서입니다. `push`는 게시를 요청하지 않는 한 버전을 게시되지 않은 상태로 둡니다.

## 답변 검토하고 게시하기

만든 버전을 정확히 지정하여 읽습니다.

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

질문과 답변을 검토합니다. 그런 다음 읽은 버전을 게시합니다.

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

게시 응답은 에이전트가 검색할 수 있는 버전을 알려 줍니다.

## 다른 질문으로 검색하기

저장된 질문을 바꿔 표현한 문장으로 검색합니다.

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

항목 식별자, 버전 `1`, 주문 내역에 관한 답변이 있는지 확인하세요. 점수와 순위는 임베딩 모델과 다른 항목에 따라 달라집니다. 일치하는 항목이 나타나지 않으면 잠시 기다린 후 검색만 반복한 다음, 로케일 필터와 [유사도 임계값](retrieval.md#control-relevance-and-result-count)을 확인하세요.

## 에이전트를 위한 FAQ 발견하기

발견은 한 번의 요청으로 FAQ 답변과 스킬 미리 보기를 반환합니다. 이 예제는 에이전트의 컨텍스트에 추가할 환불 지침을 필터링합니다.

=== "Python"

    ```python
    discovery = playbook.discover(
        "Help a customer find their refund status",
        filter_={"eq": {"name": "topic", "value": "refund"}},
    )
    print(discovery.as_prompt())
    ```

=== "CLI"

    ```shell
    cat > discover.json <<'JSON'
    {
      "query": "Help a customer find their refund status",
      "filter": {"eq": {"name": "topic", "value": "refund"}},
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
      --data '{"query":"Help a customer find their refund status","filter":{"eq":{"name":"topic","value":"refund"}},"limit":5}' | jq .
    ```

고정 항목이 없으면 `pinnedEntries`는 비어 있습니다. 일치하는 게시된 항목은 `discoveredEntries`에 나타납니다. Python은 이 컬렉션을 `discovery.pinned`와 `discovery.discovered`로 노출하며, `as_prompt()`는 이를 에이전트 컨텍스트에 맞게 서식화합니다. 나중에 스킬을 추가하면 발견은 전체 지침을 로드하지 않고 미리 보기를 반환합니다.

## 업데이트된 답변 게시하기

같은 항목에 완전한 대체 버전을 추가합니다. 유지하려는 어트리뷰트와 인텐트를 포함하세요.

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
    jq '.content.payload.faq.answer += " Support can check the current stage but cannot guarantee a bank posting date."' \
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
    updated_results = playbook.client.search_faqs(
        query="Where can I see how my refund is progressing?",
        filter_={"eq": {"name": "locale", "value": "en-US"}},
        limit=5,
    )
    for match in updated_results.items:
        if match.entry_id == faq_id and match.faq is not None:
            print("Published answer:", match.version, match.faq.answer)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks faqs publish "$FAQ_ID" --version "$UPDATED_VERSION"
    iris --json agent-playbooks faqs search --input search.json | jq .items
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/faqs/$FAQ_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq '{version: .version.version}' updated.json)" | jq .publication
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/faqs/search" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Where can I see how my refund is progressing?","filter":{"eq":{"name":"locale","value":"en-US"}},"limit":5}' \
      | jq --arg id "$FAQ_ID" '.items[] | select(.entryId == $id) | {version, answer: .faq.answer}'
    ```

이제 FAQ의 결과는 버전 `2`를 가리키고 은행 반영일에 관해 추가된 문장을 포함해야 합니다. 여전히 버전 `1`이 표시되거나 결과가 없으면 검색만 반복하세요.

## 정리하기

[에이전트](agent-integration.md)를 테스트하는 동안에는 샘플을 게시된 상태로 유지하세요. 전체 프로그램 사본은 FAQ를 유지합니다. 완료하면 `PLAYBOOK_FAQ_ID`를 출력된 항목 식별자로 설정하고 같은 연결 값으로 삭제 예제를 실행하세요. 이력을 유지하려면 대신 [게시를 철회하세요](manage-faqs.md#withdraw-or-delete-an-faq).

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

## Python을 비동기로 사용하기

통합 Python 헬퍼는 `adiscover`, `askill`과 같은 이름을 사용합니다. `.client`의 생성된 작업은 `_async` 접미사를 사용합니다. 이 독립 실행형 예제는 `async with`를 사용하여 검색 후 연결을 닫습니다. `async_search.py`로 저장하고 같은 환경 변수와 읽기 키로 `python async_search.py`를 실행하세요. 일치를 테스트하려면 FAQ를 게시된 상태로 유지합니다.

=== "Python"

    ```python
    import asyncio
    from redis_iris.agent_playbooks import AgentPlaybooks

    async def main():
        async with AgentPlaybooks.from_env() as playbook:
            results = await playbook.client.search_faqs_async(
                query="Where can I see how my refund is progressing?",
                limit=5,
            )
            for match in results.items:
                if match.faq is not None:
                    print(match.faq.answer)

    asyncio.run(main())
    ```

`AgentPlaybooksSettings.timeout`은 요청 타임아웃을 초 단위로 설정합니다. 생성된 `.client` 작업은 밀리초 단위의 `timeout_ms`를 받습니다. 사용자 지정 전송 설정이 필요하면 생성된 클라이언트를 구성하여 `AgentPlaybooks(client=...)`에 전달하세요. 소유권과 구성에 대한 자세한 내용은 [생성된 클라이언트의 사용자 지정 HTTP 클라이언트 문서](https://pypi.org/project/redis-agent-playbook/#custom-http-client)를 참고하세요.

## 다음 단계

- [FAQ 관리하기](manage-faqs.md)에서 답변을 롤백하거나 철회합니다.
- [스킬 관리하기](manage-skills.md)에서 절차를 게시하고 지원 파일을 로드합니다.
- [제안 검토하기](proposals.md)에서 제안된 답변을 게시하기 전에 수락합니다.
- [에이전트와 통합하기](agent-integration.md)에서 턴 전에 컨텍스트를 검색하고 MCP를 통해 스킬을 로드합니다.
