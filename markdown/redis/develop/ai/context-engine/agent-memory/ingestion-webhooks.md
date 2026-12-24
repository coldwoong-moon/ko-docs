<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/ingestion-webhooks/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 수집 웹훅으로 콘텐츠 검토하기

차단 방식의 수집 웹훅을 구성하고, 서명된 콜백을 검증하고, 실패에서 복구합니다.

수집 웹훅을 사용하면 Redis Agent Memory가 콘텐츠를 저장하기 전에 애플리케이션이 콘텐츠를 수락, 거부 또는 변환할 수 있습니다. 콜백은 결정을 반환합니다. HTTP 전달이 성공했다는 것만으로는 쓰기가 승인되지 않습니다.

수집 웹훅에는 Redis 백그라운드 작업 백엔드가 있는 자체 관리형 배포가 필요합니다. 훅은 기본적으로 꺼져 있습니다.

## 검토할 대상 선택하기

정책에 필요한 각 경로를 선택하세요. 생성을 선택해도 업데이트나 삭제가 함께 선택되지는 않습니다.

### 입력이 저장되기 전(`before_input`)

| 경로 | 실행되는 계기 | 결정 |
|:-----|:-----------------|:----------|
| `session.append` | 애플리케이션이 세션 이벤트를 추가합니다. | 수락, 거부 또는 변환. |
| `memory.create` | 애플리케이션이 메모리 묶음을 만듭니다. | 수락, 거부, 변환 또는 작업별 검토. |
| `document.submit` | 애플리케이션이 추출할 문서를 제출합니다. | 수락, 거부 또는 변환. |
| `memory.update` | 권한 있는 호출자가 두 PATCH 엔드포인트 중 하나로 메모리를 업데이트하거나, 일괄 이동이 메모리의 네임스페이스를 변경합니다. 일괄 이동에서 변경된 각 레코드는 별도로 검토됩니다. | 수락 또는 거부. |
| `memory.delete` | 권한 있는 호출자가 메모리를 삭제합니다. | 수락 또는 거부. |
| `session.summary`, `session.property` | 애플리케이션이나 워커가 세션 요약 또는 프로퍼티를 씁니다. | 수락 또는 거부. |
| `session.delete`, `session.events.delete` | 애플리케이션이 세션이나 이벤트를 명시적으로 삭제합니다. | 수락 또는 거부. |

### 생성된 변경 사항이 적용되기 전(`before_apply`)

| 경로 | 실행되는 계기 | 결정 |
|:-----|:-----------------|:----------|
| `session.builtin` | 내장 세션 추출이 메모리 변경 사항을 생성합니다. | 전체 묶음 또는 작업별 결정. |
| `session.custom` | 사용자 지정 세션 추출이 메모리 변경 사항을 생성합니다. | 전체 묶음 또는 작업별 결정. |
| `document.chunk` | 문서 수집이 모든 청크의 후보를 하나의 최종 묶음으로 조정합니다. | 전체 묶음 또는 작업별 결정. |
| `summary_view.refresh` | Summary View가 게시할 값을 생성합니다. | 수락 또는 거부. |

`memory.update`의 경우 `input.namespaceId`는 제안된 네임스페이스이고 `input.previousNamespaceId`는 저장된 네임스페이스입니다. 둘 다 네임스페이스 ID이며, 할당된 네임스페이스가 없으면 생략됩니다.

!!! note "참고"

    `memory.move` 경로는 제거되었습니다. 업그레이드하기 전에 `memory.move`를 선택한 각 저장소 정책에서 이를 `memory.update`로 바꾸세요.

구성, 읽기, 검색, 자동 만료, 저장소 해체는 콘텐츠 훅의 대상이 아닙니다. 빈 추출 묶음과 빈 Summary View 결과에는 검토할 생성 콘텐츠가 없습니다. 콘텐츠를 수신자에게 보내기 전에 인가가 실행되며, 수락으로 접근 권한을 부여하거나 유효성 검사를 우회할 수 없습니다.

## 배포 준비하기

운영자에게 [수집 웹훅을 활성화하고](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/configuration/#enable-ingestion-webhooks) 서명 비밀 백엔드를 구성해 달라고 요청하세요.

## 저장소 정책 구성하기

운영자는 [저장소 정책을 구성한](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/api-examples/#configure-a-webhook-policy) 다음, 비밀 저장소를 통해 수신자에게 서명 키와 키 ID를 제공해야 합니다. 수신자 예제는 이를 `HOOK_KEYS_JSON`에서 읽습니다. 수신자가 준비된 후 전달을 활성화하세요.

## 콜백 검증하고 결정 반환하기

페이로드는 `version`, `eventId`, `ingestionOperationId`, `phase`, `path`, 저장소/소유자 컨텍스트, 구성 리비전, 상관관계 ID, 타임스탬프를 식별합니다. 입력은 `input` 아래에, 생성된 후보는 `operations` 아래에 나타납니다. 후보의 `operationId`는 대상 메모리 ID와 별도로 제안된 작업을 식별합니다.

JSON을 해석하기 전에 정확한 원시 요청 바이트를 검증하세요. 서명은 다음과 같습니다.

```text
v1=<hex HMAC-SHA256(decodedKey, timestamp + "." + eventId + "." + rawBody)>
```

`X-Redis-Webhook-Timestamp`, `X-Redis-Webhook-Event-Id`, `X-Redis-Webhook-Key-Id`, `X-Redis-Webhook-Signature`에서 타임스탬프, 이벤트 ID, 키 ID, 서명을 읽습니다. 최신인지 확인하고 상수 시간 서명 비교를 사용하세요. 재시도는 이벤트 ID와 원시 본문을 유지하지만 새로 서명된 타임스탬프를 받습니다.

실행 가능한 이 수신자는 FastAPI와 Python 표준 라이브러리를 사용하며, 다음 일을 합니다.

1. 네 가지 서명 헤더와 타임스탬프를 확인합니다.
1. 원시 본문에 대한 해시 기반 메시지 인증 코드(HMAC)를 검증합니다.
1. 이벤트와 본문이 이전 요청과 일치하면 저장된 결정을 반환합니다.
1. `[reject]`가 포함된 콘텐츠를 거부하고 서명된 다른 콘텐츠를 수락합니다.

시연용 표시 정책을 애플리케이션의 정책으로 바꾸세요. `receiver.py`로 저장합니다.

```python
import base64
import hashlib
import hmac
import json
import os
import time

from fastapi import FastAPI, HTTPException, Request

app = FastAPI()
keys = {}
for key_id, encoded in json.loads(os.environ["HOOK_KEYS_JSON"]).items():
    key = base64.b64decode(encoded, validate=True)
    if not key_id or len(key) != 32 or base64.b64encode(key).decode("ascii") != encoded:
        raise ValueError("Keys must be canonical base64 encodings of 32 bytes")
    keys[key_id] = key
if not keys:
    raise ValueError("Configure at least one signing key")
decisions = {}

def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON key")
        result[key] = value
    return result

@app.post("/hook")
async def hook(request: Request):
    names = ["X-Redis-Webhook-Key-Id", "X-Redis-Webhook-Event-Id",
             "X-Redis-Webhook-Timestamp", "X-Redis-Webhook-Signature"]
    if any(len(request.headers.getlist(name)) != 1 for name in names):
        raise HTTPException(401, "Invalid signature headers")
    key_id, event_id, stamp, signature = [request.headers[name] for name in names]
    key = keys.get(key_id)
    try:
        fresh = abs(time.time() - int(stamp)) <= 300
    except ValueError:
        fresh = False
    if not key or not event_id or not fresh:
        raise HTTPException(401, "Invalid signing identity or timestamp")
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > 8 * 1024 * 1024:
            raise HTTPException(413, "Body too large")
    expected = "v1=" + hmac.new(
        key, f"{stamp}.{event_id}.".encode() + body, hashlib.sha256,
    ).hexdigest()
    if not signature.isascii() or not hmac.compare_digest(signature, expected):
        raise HTTPException(401, "Invalid signature")
    try:
        payload = json.loads(body, object_pairs_hook=unique_object)
    except (ValueError, UnicodeDecodeError):
        raise HTTPException(400, "Invalid JSON")
    if not isinstance(payload, dict) or payload.get("version") != "1" or payload.get("eventId") != event_id:
        raise HTTPException(400, "Invalid envelope")
    if payload.get("phase") not in {"before_input", "before_apply"}:
        raise HTTPException(400, "Invalid phase")

    # Demo only: one process and at most 1,000 saved decisions.
    # Use a durable shared store before adding replicas or external effects.
    now = time.time()
    for identity, saved in list(decisions.items()):
        if saved[2] <= now:
            del decisions[identity]
    identity = (key_id, event_id)
    digest = hashlib.sha256(body).digest()
    if identity in decisions:
        saved_digest, decision, _ = decisions[identity]
        if saved_digest != digest:
            raise HTTPException(409, "Event content changed")
        return decision
    if len(decisions) >= 1000:
        raise HTTPException(503, "Decision capacity reached")
    decision = {"version": "1", "decision": "accept"}
    if "[reject]" in json.dumps(payload, ensure_ascii=False):
        decision.update(decision="reject", reasonCode="policy_denied")
    decisions[identity] = (digest, decision, now + 7 * 24 * 60 * 60)
    return decision
```

구성된 수신자 호스트 이름에 대한 인증서로 설치하고 실행합니다.

```sh
uv venv
source .venv/bin/activate
uv pip install fastapi uvicorn
uvicorn receiver:app --host 0.0.0.0 --port 8443 \
  --ssl-certfile <certificate-file> --ssl-keyfile <private-key-file>
```

예제는 한 프로세스에 최대 1,000개의 결정을 7일 동안 보존합니다. 다시 시작하면 그 캐시가 사라집니다. 프로덕션 결정에는 지속성 있는 공유 저장소를 사용하고, 각 결정과 함께 본문 지문을 저장하세요. 멱등적인 결정을 저장하기 전에 외부 부수 효과를 수행하지 마세요.

버전이 지정된 결정과 함께 HTTP `200`과 `Content-Type: application/json`을 반환하세요. 빈 본문, 성공 상태만 있는 응답, 알 수 없는 필드, 중복 키 또는 유효하지 않은 결정은 거부로 처리됩니다(fail closed). 전체 요청 결정은 다음과 같습니다.

```json
{"version":"1","decision":"accept"}
```

```json
{"version":"1","decision":"reject","reasonCode":"policy_denied"}
```

문서 입력 변환은 디코딩된 텍스트를 교체합니다.

```json
{"version":"1","decision":"transform","replacement":{"content":"Approved document text."}}
```

| 경로 | 변환이 변경할 수 있는 내용 |
|:-----|:----------------------------|
| `document.submit` | `replacement.content`의 디코딩된 문서 텍스트. |
| `session.append` | `actorId`, `role`, `content`, `createdAt`, `metadata`. 세션 식별 정보, 소유자, 배치는 고정됩니다. |
| `memory.create` | 편집 가능한 텍스트, 유형, 세션, 소유자, 네임스페이스 배치, 주제, 어트리뷰트. 레코드 수, 순서, ID는 고정됩니다. |

네임스페이스 배치에는 `namespaceId`를 사용하세요. 변환된 레코드도 인가와 유효성 검사를 통과해야 합니다.

`memory.create`, `session.builtin`, `session.custom`, `document.chunk`의 경우 `decision: review`로 각 작업을 별도로 결정할 수 있습니다.

```json
{
  "version":"1",
  "decision":"review",
  "operations":[
    {"operationId":"<candidate-1>","decision":"accept"},
    {"operationId":"<candidate-2>","decision":"transform","replacement":{"text":"Approved fact."}},
    {"operationId":"<candidate-3>","decision":"reject","reasonCode":"policy_denied"}
  ]
}
```

제안된 모든 작업에 대해 정확히 하나의 결정을 반환하세요. ID가 없거나, 중복되거나, 알 수 없으면 묶음 전체가 무효가 됩니다. 수동 생성의 작업 ID는 제공된 메모리 ID입니다. 생성된 후보에는 별도의 작업 ID가 있습니다. 생성된 업데이트는 편집 가능한 필드를 변환할 수 있고, 삭제는 수락하거나 거부할 수만 있습니다. 수신자는 작업을 추가하거나, 대상이나 종류를 변경하거나, 출처 정보를 다시 쓸 수 없습니다. 기본 인가, 제외, 네임스페이스 허용, 동시성 확인은 여전히 적용됩니다.

## 입력 재시도를 멱등적으로 만들기

선택된 경우 세션 추가와 수동 메모리 생성에는 출력 가능한 ASCII 문자 1~128자로 된 `idempotencyKey`가 필요합니다. Python에서는 `idempotency_key`이고 REST는 `idempotencyKey`를 사용합니다. 문서 수집에는 이미 이 필드가 필요합니다. 선택된 훅이 없으면 수동 메모리 생성에서 이 키는 선택 사항입니다. 원래 요청에 재사용하면 저장된 결과가 재생되고, 다른 요청에 재사용하면 `409`가 반환됩니다.

보내기 전에 타임스탬프를 포함한 원래 요청 전체를 저장하세요. 응답을 잃어버린 후에는 그 요청과 키를 재사용합니다. 같은 키로 콘텐츠를 변경하면 충돌합니다. 저장된 수락과 쓰기 기록 덕분에 재시도는 확인된 쓰기를 반복하지 않고 재개할 수 있습니다. 수동 묶음에는 여전히 레코드별 오류가 있을 수 있습니다.

수신자의 거부 표시를 시험해 보려면 텍스트에 `[reject]`가 포함된 메모리를 만드세요. 예제는 [빠른 시작](quickstart.md)에서 이어지며 그 연결 값과 `quickstart-user`를 사용합니다. 실행할 때마다 새 메모리 ID와 키를 사용하고, 요청을 보낸 다음, 재시도를 테스트하기 위해 동일한 요청을 반복합니다. 전체 프로그램은 테스트 메모리가 만들어졌으면 삭제합니다.

=== "Python"

    ```python
    suffix = uuid.uuid4().hex[:12]
    request = {
        "idempotency_key": f"example-hook-request-{suffix}",
        "memories": [
            {
                "memory_id": f"example-hook-test-{suffix}",
                "owner_id": OWNER_ID,
                "text": "[reject] synthetic webhook test",
            }
        ],
    }
    first = memory.client.bulk_create_long_term_memories(**request)
    print("Created:", first.created)
    for error in first.errors or []:
        print("Not created:", error.memory_id, error.status, error.detail)

    retry = memory.client.bulk_create_long_term_memories(**request)
    print("Identical retry returns the same result:", retry.created == first.created)
    ```

=== "TypeScript"

    ```typescript
    const suffix = crypto.randomUUID().slice(0, 12);
    const request = {
      idempotencyKey: `example-hook-request-${suffix}`,
      memories: [{
        memoryId: `example-hook-test-${suffix}`,
        ownerId: OWNER_ID,
        text: "[reject] synthetic webhook test",
      }],
    };
    const first = await memory.bulkCreateLongTermMemories(request);
    console.log("Created:", first.created);
    for (const error of first.errors ?? []) console.log("Not created:", error);

    const retry = await memory.bulkCreateLongTermMemories(request);
    console.log("Identical retry returns the same result:",
      JSON.stringify(retry.created) === JSON.stringify(first.created));
    ```

=== "cURL"

    ```shell
    SUFFIX=$(openssl rand -hex 6)
    jq -n --arg id "example-hook-test-$SUFFIX" --arg key "example-hook-request-$SUFFIX" --arg owner "$OWNER_ID" '{
      idempotencyKey: $key,
      memories: [{memoryId: $id, ownerId: $owner, text: "[reject] synthetic webhook test"}]
    }' > hook-test.json
    for attempt in first retry; do  # the retry repeats the identical request
      echo "$attempt:"
      RESULT=$(curl --fail-with-body --silent --show-error \
        -X POST "$MEMORY_API/memories" \
        -H "$AUTH" -H 'Content-Type: application/json' --data-binary @hook-test.json)
      jq . <<< "$RESULT"
    done
    ```

`memory.create`가 선택된 경우 레코드별 결과를 검사하고 거부된 레코드가 만들어지지 않았는지 확인하세요. `memory.create`가 선택되지 않은 경우 메모리가 만들어지고 재시도는 같은 결과를 재생합니다. 입력이 바뀌면 새 키를 사용하세요. 같은 키로 요청을 변경하면 충돌합니다.

추가적인 변경 경로와 Summary View 게시는 이 입력 재생 계약이 아니라 새 이벤트를 사용합니다. 재시도하면 현재 상태를 다시 검토하며, 변경이 성공한 후 응답을 잃어버리면 검토가 한 번 더 이루어질 수 있습니다. 콜백의 수락은 저장될 때까지 대상이 변경되지 않는다고 보장하지 않습니다.

## 실패 처리하고 상태 검사하기

콜백에는 5초 제한이 있습니다. 입력 콜백에는 자동 수신자 재시도가 없습니다. 결정되지 않은 채 중단된 입력은 같은 원래 요청과 키로 재개할 수 있으며, 수신자 실패는 최종 상태로 남습니다. 결정되지 않은 채 버려진 입력은 유효한 리스 없이 60초가 지나면 취소됩니다.

세션 및 문서 추출 출력은 작업 기한 안에서 30초와 120초의 지연을 두고 콜백을 총 3회까지 시도합니다. 문서 수집은 청크마다 묶음 하나가 아니라 수집마다 조정된 최종 묶음 하나를 `document.chunk`로 보냅니다. 그 `source.chunkId`는 내부 `reconcile-v1` 작업 ID입니다. 저장된 후보는 다시 생성되지 않고 재개됩니다. 명시적 거부는 후보를 필터링하고 계속 진행할 수 있게 하며, 유효하지 않은 응답이나 전송 실패는 현재 묶음을 중지합니다. 앞선 묶음은 이미 저장되었을 수 있습니다.

`summary_view.refresh`의 경우 기록된 거부, 유효하지 않은 결정 또는 수신자 실패가 발생하면 그 새로 고침의 일반 재시도가 중지됩니다. 새 제안을 생성하려면 새로 고침을 새로 요청하세요. 중단된 시도는 여전히 다시 전달될 수 있습니다. 자체 생성 실패나 서명 키 조회 실패에는 별도의 재시도 정책이 있습니다.

세션 요약 및 프로퍼티 훅은 워커의 쓰기에도 적용됩니다. 거부된 요약은 저장되지 않으며 워커의 요약 경계를 앞으로 옮기지 않습니다. 프로퍼티 훅은 북마크 쓰기도 중지할 수 있습니다.

| 응답 | 조치 |
|:---------|:-------|
| `/errors/ingestion-hook-retry`가 있는 `503` | `retryAt`을 검사하고 그 시간 이후에 같은 작업을 재개하세요. |
| `/errors/ingestion-hook-stopped`가 있는 `422` | 최종 상태를 검사하세요. 중지된 같은 작업을 반복하는 것은 복구가 아닙니다. |
| `429` | 훅 용량이 소진되었습니다. 백오프를 적용하고 대기 중인 작업을 검사하세요. |
| 항목 오류가 있는 일괄 성공 | 모든 레코드의 결과를 확인하세요. HTTP 성공이 모든 레코드가 적용되었다는 뜻은 아닙니다. |

결정 `state`와 `applyState`는 별개입니다. `applied`, `filtered`, `conflicts`, 시도 횟수, 안전한 오류, 재시도 시간을 검사하세요. 이후의 실패나 불완전한 완료 기록이 앞선 쓰기가 롤백되었다는 증거는 아닙니다. 재시도 엔드포인트를 통해 중지된 작업을 수동으로 재시도할 수는 없습니다.

훅 이벤트를 나열하고 하나를 자세히 검사합니다. 예제는 각 이벤트의 경로와 상태를 출력한 다음 ID로 첫 이벤트를 읽습니다. 자체 관리형 서비스에서 위임된 접근을 사용하려면 [위임](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#delegate-a-user-with-an-agent-key)의 인증된 클라이언트 설정을 사용하세요.

=== "Python"

    ```python
    cursor = None
    first_event_id = None
    while True:
        page = memory.client.list_ingestion_hook_statuses(limit=20, cursor=cursor)
        for event in page.items:
            print(event.event_id, event.path, event.state, event.apply_state)
            first_event_id = first_event_id or event.event_id
        cursor = page.next_cursor
        if not cursor:
            break

    if first_event_id:
        detail = memory.client.get_ingestion_hook_status(event_id=first_event_id)
        print(detail.status.model_dump_json(by_alias=True, exclude_none=True))
    ```

=== "TypeScript"

    ```typescript
    let cursor: string | undefined;
    let firstEventId: string | undefined;
    do {
      const page = await memory.listIngestionHookStatuses(20, cursor);
      for (const event of page.items) {
        console.log(event.eventId, event.path, event.state, event.applyState);
        firstEventId ??= event.eventId;
      }
      cursor = page.nextCursor;
    } while (cursor);

    if (firstEventId) {
      const detail = await memory.getIngestionHookStatus(firstEventId);
      console.log(detail.status);
    }
    ```

=== "cURL"

    ```shell
    CURSOR=''
    FIRST_EVENT_ID=''
    while :; do
      PAGE=$(curl --fail-with-body --silent --show-error --get \
        "$MEMORY_API/ingestion-hook-events" -H "$AUTH" \
        --data-urlencode 'limit=20' ${CURSOR:+--data-urlencode "cursor=$CURSOR"})
      jq -c '.items[] | {eventId, path, state, applyState}' <<< "$PAGE"
      [ -n "$FIRST_EVENT_ID" ] || FIRST_EVENT_ID=$(jq -r '.items[0].eventId // empty' <<< "$PAGE")
      CURSOR=$(jq -r '.nextCursor // empty' <<< "$PAGE")
      [ -n "$CURSOR" ] || break
    done

    if [ -n "$FIRST_EVENT_ID" ]; then
      curl --fail-with-body --silent --show-error \
        "$MEMORY_API/ingestion-hook-events/$FIRST_EVENT_ID" -H "$AUTH" | jq .
    fi
    ```

목록은 `items`와 `nextCursor`를 반환합니다. 페이지가 비어 있더라도 `nextCursor`를 `cursor`로 전달하세요. 소유권 필터링 때문에 그런 결과가 나올 수 있습니다. 같은 저장소, 자격 증명, 목록 매개변수를 유지하세요. 최대 페이지 크기는 100입니다.

비공개 대기 콘텐츠는 24시간과 작업 기한 중 더 이른 시점에 만료됩니다. 간결한 상태와 쓰기 기록은 완료되거나 만료된 후 7일 동안 남습니다. 상태에는 비공개 입력, 생성된 콘텐츠, 프롬프트, 엔드포인트 구성, 키가 포함되지 않습니다.

각 저장소는 훅 레코드 10,000개와 예약된 대기 콘텐츠 64MiB를 허용합니다. 인코딩된 콜백 요청과 응답은 8MiB로, 디코딩된 검토 콘텐츠는 1MiB로 제한됩니다. `memory.delete`를 선택하면 일괄 삭제가 메모리 ID 4개로 제한되고, `memory.update`를 선택하면 일괄 이동이 메모리 ID 4개로 제한됩니다. 그 외의 경우 기본 제한은 100입니다. 선택된 큰 변경은 더 작은 요청으로 나누고 모든 결과를 검사하세요.
