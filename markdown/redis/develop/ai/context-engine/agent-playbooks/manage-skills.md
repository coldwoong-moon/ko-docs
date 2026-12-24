<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/manage-skills/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 스킬 관리하기

재사용 가능한 에이전트 스킬을 패키징하고, 검증하고, 업로드하고, 버전을 관리하고, 게시합니다.

스킬은 어떤 입력이나 도구를 사용할지, 어떤 결정을 내릴지, 무엇을 반환할지 등 작업을 완료하는 방법을 에이전트에 알려 줍니다. 이 예제는 환불 템플릿을 선택하고 채워 고객 답장 초안을 작성합니다.

## 시작하기 전에

기존 플레이북과 스킬을 업로드하고 유지 관리할 수 있는 `write` 권한이 있는 API 키를 사용하세요. 게시와 철회에는 `publish`가 필요합니다.

빠른 시작을 따라 [클라이언트를 설치하고 구성하세요](quickstart.md#before-you-begin). 샘플 패키지에는 Bash와 `zip` 유틸리티도 필요합니다.

예제를 펼쳐 전체 프로그램을 복사하세요. Python 또는 CLI 사본을 사용하기 전에 패키지 준비 단계를 실행합니다.

## 스킬 패키지 준비하기

[Agent Skills 사양](https://agentskills.io/specification)을 사용하여 스킬을 패키징합니다. 각 디렉터리에는 프런트매터와 Markdown 지침이 있는 `SKILL.md`가 들어 있습니다. 필수 `name`은 디렉터리 이름과 일치하고, 필수 `description`은 작업과 스킬을 사용할 시점을 설명합니다.

시맨틱 일치는 스킬의 이름과 설명을 사용하므로, 설명에 작업과 조건을 명확히 밝히세요. 지침에는 입력, 결정, 예상 출력을 명시합니다. 도구 요구 사항은 `compatibility`에 넣습니다. 지원 파일은 스킬 루트를 기준으로 한 상대 경로로 참조하고, 각 파일을 읽어야 하는 이유를 적으세요.

“Help with refunds”는 너무 광범위합니다. 환불 요청 및 상태 질문과 겹칩니다. “Draft a customer reply from a reported refund stage or a missing refund”는 작업과 입력을 분명히 나타냅니다.

업로드를 준비하려면 다음과 같이 합니다.

1. Agent Skills 사양에 따라 디렉터리를 검증합니다.
2. 참조된 모든 파일이 포함되어 있고 각 경로가 스킬 루트를 기준으로 한 상대 경로인지 확인합니다.
3. 정확히 하나의 스킬 디렉터리가 들어 있는 ZIP 아카이브를 만듭니다.
4. 업로드 요청을 위해 아카이브를 base64로 인코딩합니다.

Redis Agent Playbooks는 [패키지 및 콘텐츠 제한](limits.md#content-limits)도 적용합니다.

새 디렉터리에서 다음 명령을 실행하세요. 샘플은 주문 시스템에 접근하지 않고 고객이 제공한 정보를 사용합니다. 지침을 자체 정책에 맞게 조정하세요.

=== "cURL"

    ```shell
    mkdir -p refund-support-reply/references
    cat > refund-support-reply/SKILL.md <<'SKILL'
    ---
    name: refund-support-reply
    description: Draft a customer reply for an existing refund using a reported refund stage or a report that no refund is listed. Use the matching reply template. Do not use to request a new refund.
    ---

    # Draft a refund support reply

    1. Check whether the customer supplied a displayed refund stage or said no refund is listed. If neither is known, ask what their order history shows before drafting a reply.
    2. Read references/reply-template.md for the listed and missing refund templates.
    3. If a stage is supplied, choose the listed refund template and replace <displayed-stage> with that exact stage.
    4. If no refund is listed, choose the missing refund template. Do not invent a stage.
    5. Return only the completed customer reply. Do not leave placeholders in it.

    Do not claim to have accessed the order system, claim a refund was issued, or promise a bank posting date.
    SKILL
    cat > refund-support-reply/references/reply-template.md <<'TEMPLATE'
    Refund listed: Your order history shows "<displayed-stage>". Support can help if you need more information about that stage.

    Refund missing: Contact support with your order number and explain that no refund appears in your order history.
    TEMPLATE
    zip -r refund-support-reply.zip refund-support-reply
    ```

모든 언어에서 이 Bash 준비 단계를 실행하세요. SDK 및 cURL 예제는 ZIP을 업로드합니다. CLI는 `refund-support-reply` 디렉터리를 읽어 대신 패키징합니다. 이 디렉터리의 `.iris-playbook.json` 사이드카는 `SKILL.md`를 변경하지 않고 인텐트, 어트리뷰트, 메타데이터를 제공합니다.

## 스킬 업로드하고 검증하기

`create_skill`로 항목을 만듭니다. base64로 인코딩된 아카이브를 인텐트, 어트리뷰트, 메타데이터와 함께 제공하세요.

업로드 검증은 유효하지 않은 프런트매터, 일치하지 않는 루트 이름, 안전하지 않거나 중복된 경로, 심볼릭 링크, 디바이스 파일과 같은 특수 파일, 제한을 초과하는 콘텐츠를 거부합니다. 일반 텍스트 파일과 바이너리 파일은 지원됩니다. 아카이브에는 스킬 디렉터리만 포함하세요.

이후 업로드가 같은 스킬을 업데이트하도록 반환된 항목 식별자를 저장하세요.

검증은 구조와 제한을 확인할 뿐, 절차가 대상 사용자에게 적합한지는 확인하지 않습니다. 게시하기 전에 정확성을 검토하세요. 스크립트 실행과 도구 권한은 애플리케이션이 제어합니다.

=== "Python"

    ```python
    import base64
    from pathlib import Path

    package_base64 = base64.b64encode(Path("refund-support-reply.zip").read_bytes()).decode("ascii")
    skill_context = {
        "intents": ["Draft a refund support reply", "Choose a refund reply template"],
        "attributes": {"locale": "en-US", "topic": "refund"},
    }
    skill_draft = playbook.client.create_skill(package_base64=package_base64, content=skill_context)
    skill_id = skill_draft.entry.entry_id
    skill_version = skill_draft.version.version
    print(skill_id, skill_version)
    ```

=== "CLI"

    ```shell
    cat > refund-support-reply/.iris-playbook.json <<'JSON'
    {
      "intents": ["Draft a refund support reply", "Choose a refund reply template"],
      "attributes": {"locale": "en-US", "topic": "refund"}
    }
    JSON
    iris agent-playbooks skills validate refund-support-reply
    iris --json agent-playbooks skills push refund-support-reply > skill-draft.json
    SKILL_ID=$(jq -er '.results[0].entryId' skill-draft.json)
    SKILL_VERSION=$(jq -er '.results[0].version' skill-draft.json)
    jq . skill-draft.json
    ```

=== "cURL"

    ```shell
    base64 < refund-support-reply.zip | tr -d '\r\n' > package.b64
    jq -n --rawfile package package.b64 '{
      packageBase64: $package,
      content: {
        intents: ["Draft a refund support reply", "Choose a refund reply template"],
        attributes: {locale: "en-US", topic: "refund"}
      }
    }' > skill.json
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/skills" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @skill.json > skill-draft.json
    SKILL_ID=$(jq -er '.entry.entryId' skill-draft.json)
    SKILL_VERSION=$(jq -er '.version.version' skill-draft.json)
    jq .version skill-draft.json
    ```

CLI는 스킬 이름을 안정적인 항목 키로 사용합니다. `skills push`는 없는 콘텐츠를 만들고, 변경된 콘텐츠를 추가하고, 변경되지 않은 콘텐츠를 건너뜁니다. 게시를 요청하지 않는 한 게시는 변경하지 않습니다.

## 버전 검토하고 게시하기

1. 업로드가 반환한 버전을 정확히 지정하여 가져옵니다.
2. 이름, 설명, 지침, 리소스 설명자를 검토합니다.
3. 절차를 평가하는 데 필요한 지원 파일을 읽습니다.
4. `publish_skill`로 검토한 버전을 게시합니다.
5. 읽기 키로 검색을 테스트한 다음, 에이전트가 스킬을 사용하는지 테스트합니다.

유효한 패키지를 업로드해도 자동으로 게시되지 않습니다. 항목을 만들기 전에 추천을 검토하려면 [스킬 제안](proposals.md#review-skill-proposals)을 사용하세요.

=== "Python"

    ```python
    stored_skill = playbook.client.get_skill_version(skill_id=skill_id, version=skill_version)
    print(stored_skill.content)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks skills show "$SKILL_ID" --version "$SKILL_VERSION" | jq .content
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$SKILL_ID/versions/$SKILL_VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .content
    ```

검토한 후 게시하세요. [에이전트 통합 예제](agent-integration.md)는 “Processing” 단계에 대한 답장 초안을 작성하도록 에이전트에 요청합니다. 에이전트가 이 스킬과 템플릿을 로드하고, 단계를 그대로 유지하고, 자리 표시자나 지어낸 지급 날짜를 남기지 않는지 확인하세요. 환불이 누락된 경우와 입력이 누락된 경우도 테스트합니다.

=== "Python"

    ```python
    playbook.client.publish_skill(skill_id=skill_id, version=skill_version)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks skills publish "$SKILL_ID" --version "$SKILL_VERSION"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PUT "$PLAYBOOK_API/skills/$SKILL_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data "$(jq -n --argjson version "$SKILL_VERSION" '{version: $version}')" | jq .publication
    ```

## 스킬 업데이트하기

`append_skill_version`을 사용하여 기존 항목을 업데이트합니다. 전체 패키지와 유지하려는 인텐트, 어트리뷰트, 메타데이터를 제공하세요.

식별자는 그대로입니다. 새 버전을 검토하고 게시할 때까지 에이전트는 이전 게시본을 사용합니다.

롤백하려면 이전 버전을 게시하세요. 동시에 게시를 변경하면 마지막 쓰기가 적용되므로 게시하는 사람들 간에 조율하세요.

이 예제는 채팅 검색을 위해 `channel` 어트리뷰트를 추가하고 지침은 그대로 유지합니다. 지침이나 파일을 변경하려면 디렉터리를 편집하고 업로드하기 전에 새 ZIP 아카이브를 만드세요.

=== "Python"

    ```python
    from copy import deepcopy

    updated_context = deepcopy(skill_context)
    updated_context["attributes"]["channel"] = "chat"
    replacement = base64.b64encode(Path("refund-support-reply.zip").read_bytes()).decode("ascii")
    skill_update = playbook.client.append_skill_version(
        skill_id=skill_id,
        package_base64=replacement,
        content=updated_context,
    )
    print("Review before publishing:", skill_update.version)
    ```

=== "CLI"

    ```shell
    jq '.attributes.channel = "chat"' refund-support-reply/.iris-playbook.json > skill-context.json
    mv skill-context.json refund-support-reply/.iris-playbook.json
    iris --json agent-playbooks skills push refund-support-reply > skill-updated.json
    UPDATED_VERSION=$(jq -er '.results[0].version' skill-updated.json)
    iris --json agent-playbooks skills show "$SKILL_ID" --version "$UPDATED_VERSION" | jq .content
    ```

=== "cURL"

    ```shell
    base64 < refund-support-reply.zip | tr -d '\r\n' > package.b64
    jq --rawfile package package.b64 \
      '.packageBase64 = $package | .content.attributes.channel = "chat"' \
      skill.json > skill-update.json
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/skills/$SKILL_ID/versions" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @skill-update.json | jq .version
    ```

로드 예제가 첫 버전을 사용하도록 여기서는 업데이트를 게시하지 않은 상태로 둡니다. 업데이트를 게시하면 새 어트리뷰트를 필터에서 사용할 수 있습니다.

## 지침과 파일 로드하기

검색과 발견은 이름, 설명, 항목 식별자, 버전, 파일 주소가 담긴 미리 보기를 반환합니다. 지침을 로드하기 전에 관련 스킬을 선택하세요. 지침이나 작업에 필요할 때 지원 파일을 가져옵니다.

반환된 식별자와 버전을 함께 보관하고 반환된 리소스 주소를 사용하세요. 발견과 로드 사이에 스킬이 다시 게시되거나 철회되면 다시 발견하고 다시 평가하세요. [지식 검색하기](retrieval.md)와 [MCP로 연결하기](mcp.md)를 참고하세요.

리소스 설명자는 파일의 미디어 타입, 크기, 다이제스트를 나타냅니다. 알려진 텍스트 파일은 UTF-8(Unicode Transformation Format, 8-bit)로 디코딩하고, 바이너리 파일은 바이트로 유지하세요. Python의 통합 헬퍼는 스트림을 읽고 `data`, `mime_type`, 디코딩된 선택적 `text`를 노출합니다.

이 예제는 첫 게시 버전을 로드하고 답장 템플릿을 읽습니다.

=== "Python"

    ```python
    skill = playbook.skill(skill_id, version=skill_version)
    print(skill.instructions)
    resource = next((r for r in skill.resources if r.path == "references/reply-template.md"), None)
    if resource is None:
        raise ValueError("Reply template is missing")
    response = playbook.skill_resource(
        skill_id, resource.resource_id, version=skill_version
    )
    print(response.text)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks skills show "$SKILL_ID" --version "$SKILL_VERSION" > selected-skill.json
    jq -r '.content.payload.skill.instructions' selected-skill.json
    iris agent-playbooks skills resource get "$SKILL_ID" references/reply-template.md \
      --version "$SKILL_VERSION" --output reply-template.txt --force
    cat reply-template.txt
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$SKILL_ID/versions/$SKILL_VERSION" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" > selected-skill.json
    jq -r '.content.payload.skill.instructions' selected-skill.json
    RESOURCE_ID=$(jq -er '.content.payload.skill.resources[] | select(.path == "references/reply-template.md") | .resourceId' selected-skill.json)
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/skills/$SKILL_ID/versions/$SKILL_VERSION/resources/$RESOURCE_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY"
    ```

이 안내서의 CLI 읽기는 작성 키를 사용합니다. 게시된 CLI는 관리 조회를 통해 항목을 확인하므로, 이 명령들에는 게시된 버전이라도 `write` 또는 `publish`가 필요합니다. 읽기 전용 로드에는 [검색 예제](retrieval.md#load-skills-with-progressive-disclosure)를 사용하세요.

파일 콘텐츠를 검증하려면 설명자의 SHA-256(Secure Hash Algorithm 256-bit) 다이제스트를 다운로드한 바이트와 비교하세요. 설명자는 `sha256:<hex>`를 사용하고, HTTP `Content-Digest` 헤더는 같은 해시를 `sha-256=:<base64>:`로 나타냅니다. 이는 [항목 조회](manage-faqs.md#look-up-entry-state)의 정규화된 항목 다이제스트와 다릅니다.

## 스킬 나열하고 이력 검사하기

`list_skills`를 사용하여 항목 목록을 조사하고 `get_skill`을 사용하여 한 항목의 요약을 검사합니다. 이 작업에는 `read`가 필요하며, 초안 콘텐츠와 전체 버전 이력에는 `write` 또는 `publish`가 필요합니다. 항목 키로 스킬을 확인하거나 최신 콘텐츠와 게시된 콘텐츠의 다이제스트를 비교하려면 공유 [항목 조회 작업](manage-faqs.md#look-up-entry-state)을 사용하세요.

빈 페이지가 나온 후라도 커서를 따라가고, 필터와 정렬은 그대로 유지하세요. 응답은 `items`와 `nextCursor`를 반환하며 총개수는 포함하지 않습니다. [페이지 매김 동작](limits.md#retrieval-limits)을 참고하세요.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_skills(sort_by="updatedAt", sort_order="DESC", limit=50, cursor=cursor)
        for entry in page.items:
            print(entry.entry_id, entry.latest_version, entry.publication)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks skills list --sort-by updatedAt --sort-order desc --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode sortBy=updatedAt --data-urlencode sortOrder=DESC --data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/skills" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > skill-page.json
      jq '.items[] | {entryId, latestVersion, publication}' skill-page.json
      CURSOR=$(jq -r '.nextCursor // empty' skill-page.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

=== "Python"

    ```python
    entry = playbook.client.get_skill(skill_id=skill_id)
    print(entry.latest_version, entry.publication)
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks skills list --sort-by updatedAt --sort-order desc --page-size 50 \
      | jq --arg id "$SKILL_ID" '.[] | select(.entryId == $id)'
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error "$PLAYBOOK_API/skills/$SKILL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq '{latestVersion, publication}'
    ```

전체 버전을 최신 순으로 읽습니다. 게시를 검토하거나 롤백할 때는 반환된 버전 번호를 사용하세요.

=== "Python"

    ```python
    cursor = None
    while True:
        page = playbook.client.list_skill_versions(skill_id=skill_id, limit=50, cursor=cursor)
        for item in page.items:
            print(item.version, item.content_digest, item.content)
        cursor = page.next_cursor
        if cursor is None:
            break
    ```

=== "CLI"

    ```shell
    iris --json agent-playbooks skills versions "$SKILL_ID" --page-size 50 | jq .
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while true; do
      PAGE_ARGS=(--data-urlencode limit=50)
      if [[ -n "$CURSOR" ]]; then PAGE_ARGS+=(--data-urlencode "cursor=$CURSOR"); fi
      curl --fail-with-body --silent --show-error --get "$PLAYBOOK_API/skills/$SKILL_ID/versions" \
        -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" "${PAGE_ARGS[@]}" > skill-versions.json
      jq '.items[] | {version, contentDigest, content}' skill-versions.json
      CURSOR=$(jq -r '.nextCursor // empty' skill-versions.json)
      [[ -n "$CURSOR" ]] || break
    done
    ```

CLI 목록과 이력은 커서를 자동으로 따라갑니다. 개별 페이지를 검사하려면 `--page`와 `--cursor`를 사용하세요. CLI 버전 JSON은 현재 `contentDigest`를 생략합니다. 다이제스트를 검사하려면 SDK 또는 cURL 탭을 사용하세요.

## 스킬 철회 또는 삭제하기

이력을 유지하면서 절차 제공을 중지하려면 `withdraw_skill`로 게시를 철회하세요. 모든 버전과 파일을 영구적으로 제거하려면 `delete_skill`로 항목을 삭제하세요.

전체 프로그램 사본은 스킬을 유지합니다. 철회하거나 삭제하려면 `PLAYBOOK_SKILL_ID`를 출력된 식별자로 설정하고 같은 연결 값으로 선택한 예제를 실행하세요.

=== "Python"

    ```python
    playbook.client.withdraw_skill(skill_id=skill_id)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks skills withdraw "$PLAYBOOK_SKILL_ID"
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$PLAYBOOK_API/skills/$SKILL_ID/publication" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .
    ```

샘플과 파일을 영구적으로 제거하려면 다음과 같이 합니다.

=== "Python"

    ```python
    playbook.client.delete_skill(skill_id=skill_id)
    ```

=== "CLI"

    ```shell
    iris agent-playbooks skills delete "$PLAYBOOK_SKILL_ID" --yes
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$PLAYBOOK_API/skills/$SKILL_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY"
    ```
