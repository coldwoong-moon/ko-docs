<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/read-api/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 세션과 턴 쿼리하기

Lens 읽기 API로 에이전트와 세션을 나열하고 턴과 캡처된 콘텐츠를 읽습니다.

Lens 읽기 애플리케이션 프로그래밍 인터페이스(API)를 사용하면 코드에서 세션을 나열하고 턴을 읽을 수 있습니다. 예를 들어 실패한 턴을 내보내거나 자체 보고서를 만들 수 있습니다. Python 예제는 Lens 읽기 클라이언트를 사용합니다.

```bash
python -m pip install 'redis-agent-lens>=1.0.0'
```

cURL 예제는 Bash와 jq를 사용합니다. 모든 작업은 `GET` 요청입니다.

## 인증하기

Iris 호스트, 인스턴스 ID, 읽기 키를 내보냅니다.

```bash
export LENS_URL='<iris-host>'
export LENS_INSTANCE_ID='<lens-instance-id>'
export LENS_API_KEY='<lens-read-key>'
```

읽기 클라이언트는 `LENS_API_KEY`에서 키를 읽어 베어러 토큰으로 보냅니다. 모든 작업의 범위는 인스턴스로 지정됩니다.

=== "Python"

    ```python
    import os

    from redis_agent_lens import Lens

    client = Lens(
        server_url=os.environ["LENS_URL"],
        instance_id=os.environ["LENS_INSTANCE_ID"],
    )
    ```

=== "cURL"

    ```shell
    LENS_API="${LENS_URL%/}/iris/data/v1beta1/lens/instances/$LENS_INSTANCE_ID"
    AUTH="Authorization: Bearer $LENS_API_KEY"
    ```

## 에이전트 나열하기

보존된 세션이 하나 이상 있는 모든 에이전트를 나열합니다.

=== "Python"

    ```python
    agents = client.list_agents()
    for agent in agents.items:
        print(agent.agent_id)
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error "$LENS_API/agents" -H "$AUTH" \
      | jq -r '.items[].agentId'
    ```

## 세션 나열하기

시간 범위에 걸쳐 한 에이전트의 세션을 최근 활동 순으로 나열합니다. 이 예제는 지난 24시간 동안 실패한 턴이 있는 세션을 나열한 다음 커서를 따라 다음 페이지로 이동합니다.

=== "Python"

    ```python
    page = client.list_sessions(agent_id="support-bot", range="24h", outcome=["FAILED"])
    print(f"Showing {page.effective_range} of sessions")

    sessions = list(page.items)
    while page.next_cursor:
        page = client.list_sessions(
            agent_id="support-bot", range="24h", outcome=["FAILED"], cursor=page.next_cursor
        )
        sessions.extend(page.items)

    for session in sessions:
        print(session.session_id, session.turn_count, session.last_seen)
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error -G "$LENS_API/sessions" -H "$AUTH" \
      --data-urlencode "agentId=support-bot" \
      --data-urlencode "range=24h" \
      --data-urlencode "outcome=FAILED" > sessions.json
    jq '{effectiveRange, nextCursor, sessions: [.items[] | {sessionId, turnCount, lastSeen}]}' sessions.json
    SESSION_ID=$(jq -er '.items[0].sessionId' sessions.json)
    ```

| 매개변수 | 설명 |
| --------- | ----------- |
| `agentId` | 필수. 세션을 나열할 에이전트입니다. |
| `range` | 필수. `24h`, `7d`, `30d`와 같이 과거로 거슬러 올라가는 기간입니다. |
| `sessionIdPrefix` | ID가 이 값으로 시작하는 세션이며 대소문자를 무시합니다. 최소 2자입니다. |
| `userId` | 이 사용자 ID가 있는 세션이며 대소문자를 무시합니다. |
| `outcome` | 이 결과 중 하나를 가진 턴이 있는 세션입니다. 결과가 없는 턴에는 `UNSET`을 사용하세요. |
| `limit` | 페이지당 세션 수이며 최대 200입니다. 기본값은 50입니다. |
| `cursor` | 이전 페이지의 `nextCursor` 값입니다. |

Python 클라이언트는 같은 매개변수를 `agent_id`, `session_id_prefix`와 같이 snake_case로 사용합니다.

Lens는 범위를 인스턴스의 보존 기간에 맞춥니다. 응답은 사용한 범위를 `effectiveRange`로, 인스턴스가 지원하는 범위를 `availableRanges`로 반환합니다.

다음 페이지를 읽으려면 같은 필터와 함께 `nextCursor`를 전달합니다. `nextCursor`가 없으면 마지막 페이지입니다. 커서는 5분 동안 사용하지 않으면 만료됩니다. 이때는 첫 페이지부터 다시 시작하세요.

## 세션 가져오기

세션의 스레드, 턴 요약, 결과별 개수를 읽습니다.

=== "Python"

    ```python
    if not sessions:
        raise SystemExit("No matching sessions in the last 24 hours")

    session = client.get_session(session_id=sessions[0].session_id)
    for summary in session.turns:
        outcome = summary.outcome.value if summary.outcome else "no outcome"
        print(summary.trace_id, outcome, summary.duration_ms, summary.tokens.total)
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error "$LENS_API/sessions/$SESSION_ID" -H "$AUTH" > session.json
    jq '[.turns[] | {traceId, outcome, durationMs, tokens: .tokens.total}]' session.json
    TURN_ID=$(jq -er '.turns[0].traceId' session.json)
    ```

각 턴 요약에는 턴 ID, 결과, 소요 시간, 단계 수, 토큰 수가 포함됩니다.

## 턴 가져오기 {#get-a-turn}

ID로 턴 하나를 읽습니다. 응답에는 턴의 단계, 토큰 수, 결과, 그리고 **컨텍스트 매니페스트(context manifest)**가 포함됩니다. 컨텍스트 매니페스트에는 검색 단계마다 항목이 하나씩 있으며, 가져온 내용과 프롬프트가 사용한 내용을 담습니다.

=== "Python"

    ```python
    turn = client.get_turn(turn_id=session.turns[0].trace_id)
    for entry in turn.manifest.entries:
        print(f"{entry.source}: {entry.state.value}, fetched {entry.fetched_count}, used {entry.used_count}")
        for candidate in entry.candidates:
            print(f"  {candidate.id} score={candidate.score} used={candidate.used}")
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error "$LENS_API/turns/$TURN_ID" -H "$AUTH" > turn.json
    jq '[.manifest.entries[] | {source, state, fetchedCount, usedCount}]' turn.json
    ```

각 매니페스트 항목은 다음 상태 중 하나입니다.

| 상태 | 의미 |
| ----- | ------- |
| `ENTERED_PROMPT` | 하나 이상의 결과가 프롬프트에 들어갔습니다. |
| `FETCHED_NOT_USED` | 소스가 결과를 반환했지만 프롬프트에 들어간 것이 없습니다. |
| `INVOKED_EMPTY` | 소스가 결과를 반환하지 않았습니다. |
| `NOT_INSTRUMENTED` | 턴이 프롬프트 조립을 기록하지 않았거나, 결과에 일치시킬 텍스트가 없었습니다. |

항목의 각 후보에는 ID, 소스가 제공하는 경우 점수, 프롬프트에 들어갔는지 여부가 포함됩니다.

## 캡처된 콘텐츠 가져오기

검색된 문서나 모델 프롬프트와 같은 캡처된 텍스트는 콘텐츠 해시로 저장됩니다. 턴 ID와 턴에서 얻은 해시로 읽습니다.

=== "Python"

    ```python
    for entry in turn.manifest.entries:
        for candidate in entry.candidates:
            if candidate.content and candidate.content.hash:
                content = client.get_content(turn_id=turn.trace_id, hash=candidate.content.hash)
                print(candidate.id, content.availability.value, content.body)
    ```

=== "cURL"

    ```shell
    HASH=$(jq -r '.manifest.entries[0].candidates[0].content.hash // empty' turn.json)
    if [ -n "$HASH" ]; then
      curl --fail-with-body --silent --show-error "$LENS_API/turns/$TURN_ID/content/$HASH" -H "$AUTH" \
        | jq '{availability, body}'
    fi
    ```

응답의 `availability`는 텍스트가 `body`에 있으면 `AVAILABLE`이고, 그렇지 않으면 `EXPIRED`나 `NOT_CAPTURED`와 같이 텍스트를 사용할 수 없는 이유를 나타냅니다. [보존](concepts.md#retention)을 참고하세요.

## Context Gateway 도구 결과 가져오기

턴에 있는 Context Gateway 도구 호출의 결과를 단계의 ID로 읽습니다. 턴은 이러한 단계를 `contextRetrieverToolSteps`에 나열합니다.

=== "Python"

    ```python
    for step in turn.context_retriever_tool_steps:
        result = client.get_context_retriever_result(turn_id=turn.trace_id, span_id=step.span_id)
        print(step.tool_name, result.outcome.value, result.classification.value)
    ```

=== "cURL"

    ```shell
    for SPAN_ID in $(jq -r '.contextRetrieverToolSteps[].spanId' turn.json); do
      curl --fail-with-body --silent --show-error \
        "$LENS_API/turns/$TURN_ID/tools/$SPAN_ID/result" -H "$AUTH" \
        | jq '{spanId, outcome, classification}'
    done
    ```

결과는 도구가 반환한 내용을 `RECORDS`나 `AGGREGATE`와 같이 분류하고, 반환된 데이터를 포함합니다.

## 다음 단계

- 모든 필드는 [API 레퍼런스](api-reference.md)를 참고하세요.
- 요청 제한과 오류 응답은 [제한과 오류](limits.md)를 참고하세요.
