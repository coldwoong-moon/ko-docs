<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/memory-etl/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MemoryETL로 문서에서 메모리 추출하기

문서에서 장기 메모리를 추출하고, 처리를 추적하고, 소스 근거를 검사합니다.

MemoryETL은 ETL(extract, transform, load) 처리를 사용하여 텍스트 또는 Markdown 문서를 장기 메모리로 바꿉니다. 예를 들어 여행 어시스턴트는 대화가 시작되기 전에 사용자가 업로드한 여행 메모에서 사용자의 계획을 파악할 수 있습니다.

**추출기(extractor)**는 MemoryETL에 무엇을 추출할지 알려 주며, 사용자 지정 메모리 유형과 모델을 위한 지침으로 이루어집니다. 추출기를 만드는 것은 관리 작업입니다. 그런 다음 애플리케이션이 추출기에 문서를 제출할 수 있습니다.

대화 이벤트에는 [세션 추출](sessions/index.md)을 사용하세요. 애플리케이션에 저장하려는 레코드가 이미 있으면 [직접 메모리 만들기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#create-a-custom-memory-directly)를 사용하세요.

## 서비스 준비하기

MemoryETL은 Redis Cloud에서 사용할 수 있으며 자체 관리형 배포에서 활성화되어 있습니다. 자체 관리형 서비스의 모델, 처리 제한, 워커 설정은 [문서 수집 구성하기](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/configuration/#enable-document-ingestion)를 참고하세요.

이 예제들은 [빠른 시작](quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

예제는 `quickstart-user`의 메모리를 저장합니다. 애플리케이션에서는 문서를 소유한 인증된 사용자 ID를 사용하세요. 소유권을 적용하는 자체 관리형 서비스에서는 [위임](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#delegate-a-user-with-an-agent-key)의 인증된 클라이언트 설정을 사용하세요.

## 추출기 만들기

운영자에게 [메모리 유형을 등록하고 문서 추출기를 만들어](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/api-examples/#create-an-extractor) 달라고 요청하세요. 반환된 추출기 ID를 `.env`에 `EXTRACTOR_ID`로 추가합니다. 애플리케이션은 데이터 플레인 자격 증명을 사용하여 문서를 제출합니다.

```dotenv
EXTRACTOR_ID='<extractor-id>'
```

## 문서 제출하고 추적하기

다음 줄이 들어 있는 `trip-notes.md`를 만듭니다. 파일이 없으면 예제가 만듭니다. 추출기는 자신의 메모리 유형이 담는 정보만 게시하므로 추출기에 맞는 문서를 사용하세요.

```text
Trip to Kyoto, April 3 to April 10. I am vegetarian and want to try local tofu dishes.
```

`text/plain`과 `text/markdown`만 허용됩니다. `content`를 REST나 SDK에 전달하기 전에 UTF-8 바이트를 base64로 **한 번** 인코딩하세요. SDK는 파일 객체나 원시 텍스트가 아니라 인코딩된 문자열을 기대합니다.

제출마다 다음 필드가 필요합니다.

| 필드 | 용도 | 예 |
|:------|:--------|:--------|
| `documentId` | 논리적 문서에 대한 자체 ID. | `example-trip-notes` |
| `revision` | 변경할 수 없고 대소문자를 구분하는 버전. 콘텐츠가 바뀌면 새 값을 사용하세요. | `1` |
| `content` | base64로 한 번 인코딩된 파일의 UTF-8 바이트. | 예제가 `trip-notes.md`를 인코딩합니다. |
| `mediaType` | 문서의 콘텐츠 타입. | `text/plain` 또는 `text/markdown` |
| `ownerId` | 메모리가 속하는 인증된 사용자. | `quickstart-user` |
| `extractorId` | 추출기의 반환된 `id`. | `$EXTRACTOR_ID` |
| `idempotencyKey` | 같은 제출을 재시도할 때 재사용할 키. | `example-trip-notes-revision-1` |

파일을 제출합니다. 서버는 실행을 추적할 별도의 수집 ID를 반환합니다. 폴링 시간이 초과되더라도 필요하므로 저장하세요.

=== "Python"

    ```python
    accepted = memory.client.create_document_ingestion(
        document_id="example-trip-notes",
        revision="1",
        content=base64.b64encode(Path("trip-notes.md").read_bytes()).decode("ascii"),
        media_type="text/markdown",
        owner_id=OWNER_ID,
        extractor_id=EXTRACTOR_ID,
        idempotency_key="example-trip-notes-revision-1",
    )
    ingestion_id = accepted.result.ingestion_id
    print("Ingestion ID:", ingestion_id)
    ```

=== "TypeScript"

    ```typescript
    const accepted = await memory.createDocumentIngestion({
      documentId: "example-trip-notes",
      revision: "1",
      content: readFileSync(notes).toString("base64"),
      mediaType: "text/markdown",
      ownerId: OWNER_ID,
      extractorId: EXTRACTOR_ID,
      idempotencyKey: "example-trip-notes-revision-1",
    });
    const ingestionId = accepted.result.ingestionId;
    console.log("Ingestion ID:", ingestionId);
    ```

=== "cURL"

    ```shell
    jq -n --rawfile text trip-notes.md --arg owner "$OWNER_ID" --arg extractor "$EXTRACTOR_ID" '{
      documentId: "example-trip-notes",
      revision: "1",
      content: ($text | @base64),
      mediaType: "text/markdown",
      ownerId: $owner,
      extractorId: $extractor,
      idempotencyKey: "example-trip-notes-revision-1"
    }' > ingestion.json
    ACCEPTED=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/document-ingestions" \
      -H "$AUTH" -H 'Content-Type: application/json' --data-binary @ingestion.json)
    INGESTION_ID=$(jq -er .ingestionId <<< "$ACCEPTED")
    echo "Ingestion ID: $INGESTION_ID"
    ```

REST는 `202 Accepted`를 반환합니다. 이는 추출 성공이 아니라 제출을 확인하는 것입니다. Python에서 제출 콘텐츠는 `accepted.result` 아래에 있습니다.

최종 처리 상태에 도달할 때까지 수집을 폴링합니다. 예제는 최대 15분 동안 10초마다 확인합니다.

=== "Python"

    ```python
    for _ in range(90):
        status = memory.client.get_document_ingestion(ingestion_id=ingestion_id).ingestion.status
        if status.processing.value in {"SUCCEEDED", "PARTIAL", "FAILED"}:
            print(status.model_dump_json(by_alias=True, exclude_none=True))
            break
        time.sleep(10)
    else:
        raise TimeoutError(f"Continue polling ingestion {ingestion_id}")
    ```

=== "TypeScript"

    ```typescript
    let status = (await memory.getDocumentIngestion(ingestionId)).ingestion.status;
    for (let attempt = 0; !["SUCCEEDED", "PARTIAL", "FAILED"].includes(status.processing); attempt += 1) {
      if (attempt === 89) throw new Error(`Continue polling ingestion ${ingestionId}`);
      await new Promise((resolve) => setTimeout(resolve, 10_000));
      status = (await memory.getDocumentIngestion(ingestionId)).ingestion.status;
    }
    console.log(status);
    ```

=== "cURL"

    ```shell
    STATE=''
    for _ in $(seq 90); do
      RECORD=$(curl --fail-with-body --silent --show-error \
        "$MEMORY_API/document-ingestions/$INGESTION_ID" -H "$AUTH")
      STATE=$(jq -r .ingestion.status.processing <<< "$RECORD")
      case "$STATE" in
        SUCCEEDED|PARTIAL|FAILED) jq .ingestion.status <<< "$RECORD"; break ;;
      esac
      sleep 10
    done
    case "$STATE" in
      SUCCEEDED|PARTIAL|FAILED) ;;
      *) echo "Continue polling ingestion $INGESTION_ID" >&2; exit 1 ;;
    esac
    ```

실행이 게시한 메모리의 ID를 나열합니다. 다음 페이지를 읽으려면 `nextCursor`를 `cursor`로 전달하세요.

=== "Python"

    ```python
    output_ids = []
    cursor = None
    while True:
        page = memory.client.list_document_ingestion_outputs(
            ingestion_id=ingestion_id, limit=100, cursor=cursor
        )
        output_ids.extend(page.items)
        cursor = page.next_cursor
        if not cursor:
            break
    print("Output memory IDs:", output_ids)
    if status.processing.value != "SUCCEEDED":
        raise RuntimeError(f"Inspect ingestion {ingestion_id}: {status.processing.value}")
    if not output_ids:
        raise SystemExit("The extractor published no memories from this document.")
    ```

=== "TypeScript"

    ```typescript
    const outputIds: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await memory.listDocumentIngestionOutputs(ingestionId, 100, cursor);
      outputIds.push(...page.items);
      cursor = page.nextCursor;
    } while (cursor);
    console.log("Output memory IDs:", outputIds);
    if (status.processing !== "SUCCEEDED") throw new Error(`Inspect ingestion ${ingestionId}: ${status.processing}`);
    if (outputIds.length === 0) throw new Error("The extractor published no memories from this document.");
    ```

=== "cURL"

    ```shell
    OUTPUT_IDS=()
    CURSOR=''
    while :; do
      PAGE=$(curl --fail-with-body --silent --show-error --get \
        "$MEMORY_API/document-ingestions/$INGESTION_ID/outputs" -H "$AUTH" \
        --data-urlencode 'limit=100' ${CURSOR:+--data-urlencode "cursor=$CURSOR"})
      while IFS= read -r id; do OUTPUT_IDS+=("$id"); done < <(jq -r '.items[]' <<< "$PAGE")
      CURSOR=$(jq -r '.nextCursor // empty' <<< "$PAGE")
      [ -n "$CURSOR" ] || break
    done
    echo "Output memory IDs: ${OUTPUT_IDS[*]:-}"
    [ "$STATE" = SUCCEEDED ] || { echo "Inspect ingestion $INGESTION_ID: $STATE" >&2; exit 1; }
    [ ${#OUTPUT_IDS[@]} -gt 0 ] || { echo "The extractor published no memories from this document." >&2; exit 1; }
    ```

## 결과 해석하고 복구하기

MemoryETL은 문서를 두 단계로 처리합니다. 먼저 각 청크에서 후보 메모리를 추출합니다. 이 후보는 게시되지 않고 준비 상태로 보관됩니다. 그런 다음 최종 조정 단계가 여러 청크에 걸친 중복과 이어지는 관찰을 병합하고 결과를 게시합니다. 조정이 끝날 때까지는 어떤 메모리도 검색할 수 없습니다. 게시는 점진적으로 이루어지므로 게시 중에 중지된 실행은 일부 메모리를 남길 수 있습니다.

| 처리 상태 | 의미와 조치 |
|:-----------------|:-------------------|
| `QUEUED` 또는 `RUNNING` | 저장한 수집 ID를 계속 폴링하세요. 진행 상황을 확인하려고 다시 제출하지 마세요. 조정이 아직 실행 중일 때 `completedChunks`가 `totalChunks`와 같을 수 있습니다. |
| `SUCCEEDED` | 처리가 끝났습니다. `createdCount`와 `filteredCount`를 검사하세요. 성공해도 메모리가 생성되지 않을 수 있습니다. |
| `PARTIAL` | 일부 메모리가 게시된 후 처리가 중지되었습니다. `error`, 개수, 사용 가능한 출력 ID를 검사하세요. 게시된 메모리는 유지됩니다. |
| `FAILED` | `error`와 사용 가능한 출력을 검사하세요. 이전 쓰기가 모두 롤백되었다고 가정하지 마세요. |

`completedChunks`, `totalChunks`, `extractorId`, `extractorRevision`은 무엇이 실행되었는지 식별하는 데 도움이 됩니다. 청크 개수는 소스 청크만 포함하며, 조정은 세지 않습니다. `cleanup`은 독립적입니다. `PENDING`, `DELETED`, `FAILED`는 임시 소스 정리 상태를 나타냅니다. 추출은 성공했지만 정리에 실패한 경우 운영자의 조치가 필요하며, 이는 문서를 다시 제출할 이유가 아닙니다. 추출된 메모리와 출처 정보는 소스 바이트가 삭제된 후에도 남아 있을 수 있습니다.

타임아웃이 발생하거나 제출 응답을 잃어버린 후에는 같은 멱등성 키와 원래 요청을 재사용하세요. 같은 키로 입력을 변경하면 충돌합니다. 변경할 수 없는 문서 리비전을 다른 콘텐츠로 재사용해도 충돌합니다. 콘텐츠가 바뀌면 새 리비전을 사용하세요. 단지 기존 실행을 강제로 재시도하려고 바이트를 변경하지 마세요.

서비스는 디코딩된 바이트, 추정 입력 토큰, 청크, 출력 레코드, 큐에 있는 바이트, 재시도, 실행 시간, 소스/체크포인트 보존을 제한합니다. 참조용 자체 관리형 구성은 추출 요청당 입력 토큰 8,000개를 허용하며, 조정에는 요청당 기본값이 32,000토큰인 별도의 예산이 있습니다. 배포 설정과 `retentionDeadline`을 검사하세요. 멱등성과 상태 보존은 한정되어 있으므로 논리적 문서 ID, 리비전, 수집 ID, 복구 결정은 애플리케이션에 보관하세요. 새 리비전이 이전 리비전의 모든 메모리를 자동으로 제거한다고 보장하지는 않습니다.

추출된 레코드는 `documentManaged: true`를 반환합니다. `excludeDocumentManaged: true`를 설정하지 않으면 일반적인 장기 메모리 검색에 나타납니다. 텍스트와 어트리뷰트는 문서 수집이 관리하므로 일반 덮어쓰기 및 PATCH 요청으로는 교체할 수 없습니다. 네임스페이스만 변경하는 PATCH는 예외입니다. 이 요청은 메모리를 옮기고, 콘텐츠를 유지하고, 현재 만료를 유지합니다. 문서 청크 범위는 UTF-8 바이트 오프셋을 사용하므로 문자 단위로 인덱싱된 문자열에 이 오프셋을 적용하지 마세요.

[수집 웹훅](ingestion-webhooks.md)을 사용하면 제출과 조정된 후보도 데이터를 변경하기 전에 검토할 수 있습니다. 훅 결정은 수집 처리와 별도로 확인하세요. 수신자 실패와 명시적 필터링은 결과가 다릅니다.

## 메모리를 소스까지 추적하기

출처 정보는 메모리를 추출에 사용된 문서 또는 세션 입력에 연결합니다. `sourceId`는 저장소에서 리비전이 있는 하나의 원본을 식별하고, `ingestionId`는 특정 문서 실행을 식별합니다. 세션 근거는 입력 이벤트 ID를 나열합니다. 문서 근거는 수집, 청크, 선택적 소스 범위를 식별합니다. 이는 추출에 제공된 입력을 설명하는 것이며, 결과 메모리의 각 문장이 인용된 사실임을 보장하지 않습니다.

| 요청 | Python 메서드 | REST 엔드포인트 |
|:--------|:--------------|:--------------|
| 메모리 → 소스 | `list_memory_source_links` | `GET .../memories/{memoryId}/sources` |
| 메모리/소스 → 추가 근거 | `list_memory_source_evidence` | `GET .../memories/{memoryId}/sources/{sourceId}/evidence` |
| 소스 → 한 소유자의 메모리 | `list_source_memories` | `GET .../sources/{sourceId}/memories` |

Redis가 소스 링크 인덱스를 재구축하는 동안 쿼리가 `424 Database Server Busy`를 반환하면, 소스 링크가 있는지 판단하기 전에 백오프를 적용하여 재시도하세요.

예제는 첫 번째 출력 메모리 ID를 사용합니다. 소스 페이지와 각 소스의 독립적인 근거 페이지를 따라간 다음, 같은 문서 소스가 `quickstart-user`에 대해 생성한 메모리를 나열합니다.

=== "Python"

    ```python
    memory_id = output_ids[0]
    source_cursor = None
    while True:
        links = memory.client.list_memory_source_links(
            memory_id=memory_id, limit=100, cursor=source_cursor
        )
        for source in links.items:
            print(source.model_dump_json(by_alias=True, exclude_none=True))
            evidence_cursor = source.evidence_next_cursor
            while evidence_cursor:
                more = memory.client.list_memory_source_evidence(
                    memory_id=memory_id, source_id=source.source_id,
                    limit=100, cursor=evidence_cursor,
                )
                print(more.source.model_dump_json(by_alias=True, exclude_none=True))
                evidence_cursor = more.source.evidence_next_cursor
            if source.kind.value != "DOCUMENT":
                continue  # reverse lookup covers document sources
            related_cursor = None
            while True:
                related = memory.client.list_source_memories(
                    source_id=source.source_id, owner_id=OWNER_ID,
                    limit=100, cursor=related_cursor,
                )
                for record in related.items:
                    print("From the same source:", record.memory_id, record.text)
                related_cursor = related.next_cursor
                if not related_cursor:
                    break
        source_cursor = links.next_cursor
        if not source_cursor:
            break
    ```

=== "TypeScript"

    ```typescript
    const memoryId = outputIds[0];
    let sourceCursor: string | undefined;
    do {
      const links = await memory.listMemorySourceLinks(memoryId, 100, sourceCursor);
      for (const source of links.items) {
        console.log(source);
        let evidenceCursor = source.evidenceNextCursor;
        while (evidenceCursor) {
          const more = await memory.listMemorySourceEvidence(
            memoryId, source.sourceId, 100, evidenceCursor,
          );
          console.log(more.source);
          evidenceCursor = more.source.evidenceNextCursor;
        }
        if (source.kind !== "DOCUMENT") continue;
        let relatedCursor: string | undefined;
        do {
          const related = await memory.listSourceMemories(source.sourceId, OWNER_ID, 100, relatedCursor);
          for (const item of related.items) console.log("From the same source:", item.memoryId, item.text);
          relatedCursor = related.nextCursor;
        } while (relatedCursor);
      }
      sourceCursor = links.nextCursor;
    } while (sourceCursor);
    ```

=== "cURL"

    ```shell
    MEMORY_ID=${OUTPUT_IDS[0]}
    SOURCE_CURSOR=''
    while :; do
      LINKS=$(curl --fail-with-body --silent --show-error --get \
        "$MEMORY_API/memories/$MEMORY_ID/sources" -H "$AUTH" \
        --data-urlencode 'limit=100' ${SOURCE_CURSOR:+--data-urlencode "cursor=$SOURCE_CURSOR"})
      jq '.items' <<< "$LINKS"
      while IFS= read -r SOURCE; do
        SOURCE_ID=$(jq -r .sourceId <<< "$SOURCE")
        EVIDENCE_CURSOR=$(jq -r '.evidenceNextCursor // empty' <<< "$SOURCE")
        while [ -n "$EVIDENCE_CURSOR" ]; do
          MORE=$(curl --fail-with-body --silent --show-error --get \
            "$MEMORY_API/memories/$MEMORY_ID/sources/$SOURCE_ID/evidence" -H "$AUTH" \
            --data-urlencode 'limit=100' --data-urlencode "cursor=$EVIDENCE_CURSOR")
          jq .source <<< "$MORE"
          EVIDENCE_CURSOR=$(jq -r '.source.evidenceNextCursor // empty' <<< "$MORE")
        done
        [ "$(jq -r .kind <<< "$SOURCE")" = DOCUMENT ] || continue  # reverse lookup covers document sources
        RELATED_CURSOR=''
        while :; do
          RELATED=$(curl --fail-with-body --silent --show-error --get \
            "$MEMORY_API/sources/$SOURCE_ID/memories" -H "$AUTH" \
            --data-urlencode "ownerId=$OWNER_ID" --data-urlencode 'limit=100' \
            ${RELATED_CURSOR:+--data-urlencode "cursor=$RELATED_CURSOR"})
          jq '.items[] | {memoryId, text}' <<< "$RELATED"
          RELATED_CURSOR=$(jq -r '.nextCursor // empty' <<< "$RELATED")
          [ -n "$RELATED_CURSOR" ] || break
        done
      done < <(jq -c '.items[]' <<< "$LINKS")
      SOURCE_CURSOR=$(jq -r '.nextCursor // empty' <<< "$LINKS")
      [ -n "$SOURCE_CURSOR" ] || break
    done
    ```

근거 응답은 `source`를 감싸며, 최상위 `items` 리스트를 반환하지 않습니다. 소스 객체에는 문서의 경우 `evidence`, 세션의 경우 `sessionEvidence`가 들어 있습니다. 최신 근거에는 `evidenceId`, `schemaVersion`, `capturedAt`, `producer`도 포함될 수 있습니다. 레거시 데이터에는 이 값들이 없을 수 있으므로 이를 처리하세요. `capturedAt`은 원래 이벤트가 발생한 시점이 아니라 추출 입력이 준비된 시점입니다. 재시도된 전달은 근거 식별자를 유지합니다.

역방향 조회에는 `ownerId`와 함께 `GET /iris/data/v1/agent-memory/stores/{storeId}/sources/{sourceId}/memories`를 사용하거나 `list_source_memories`를 사용하세요. 역방향 조회는 문서 소스를 다루며, 세션 소스는 `404`를 반환합니다. 해당 응답의 `nextCursor`는 독립적으로 따라가세요. 모든 토큰은 그 토큰을 발급한 정확한 쿼리 및 엔드포인트와 함께 보관하세요. 토큰은 만료됩니다. 유효하지 않으면 쿼리를 다시 시작하고, REST 호출에서는 토큰을 URL 인코딩하세요.

소스 링크는 원본 문서, 세션 또는 다른 소유자의 메모리에 대한 접근 권한을 부여하지 않습니다. 서비스는 소스 접근과 레코드 접근을 별도로 확인합니다. 추출된 메모리를 공유해도 그 메모리가 나온 비공개 문서는 공유되지 않습니다.
