<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-output-plugin-writing.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.7. 논리적 디코딩 출력 플러그인 작성하기 {#LOGICALDECODING-OUTPUT-PLUGIN-WRITING}

출력 플러그인의 예는 PostgreSQL 소스 트리의 [`contrib/test_decoding`](test-decoding.md) 하위 디렉터리에서 찾을 수 있습니다.

## 47.7.1. 초기화 함수 {#LOGICALDECODING-OUTPUT-INIT}

출력 플러그인은 출력 플러그인의 이름을 라이브러리 기본 이름으로 하는 공유 라이브러리를 동적으로 로드하여 로드됩니다. 라이브러리를 찾는 데는 일반 라이브러리 검색 경로가 사용됩니다. 필요한 출력 플러그인 콜백을 제공하고 라이브러리가 실제로 출력 플러그인임을 나타내려면, `_PG_output_plugin_init`이라는 함수를 제공해야 합니다. 이 함수에는 개별 동작에 대한 콜백 함수 포인터로 채워야 하는 구조체가 전달됩니다.

```text
typedef struct OutputPluginCallbacks
{
    LogicalDecodeStartupCB startup_cb;
    LogicalDecodeBeginCB begin_cb;
    LogicalDecodeChangeCB change_cb;
    LogicalDecodeTruncateCB truncate_cb;
    LogicalDecodeCommitCB commit_cb;
    LogicalDecodeMessageCB message_cb;
    LogicalDecodeFilterByOriginCB filter_by_origin_cb;
    LogicalDecodeShutdownCB shutdown_cb;
    LogicalDecodeFilterPrepareCB filter_prepare_cb;
    LogicalDecodeBeginPrepareCB begin_prepare_cb;
    LogicalDecodePrepareCB prepare_cb;
    LogicalDecodeCommitPreparedCB commit_prepared_cb;
    LogicalDecodeRollbackPreparedCB rollback_prepared_cb;
    LogicalDecodeStreamStartCB stream_start_cb;
    LogicalDecodeStreamStopCB stream_stop_cb;
    LogicalDecodeStreamAbortCB stream_abort_cb;
    LogicalDecodeStreamPrepareCB stream_prepare_cb;
    LogicalDecodeStreamCommitCB stream_commit_cb;
    LogicalDecodeStreamChangeCB stream_change_cb;
    LogicalDecodeStreamMessageCB stream_message_cb;
    LogicalDecodeStreamTruncateCB stream_truncate_cb;
} OutputPluginCallbacks;

typedef void (*LogicalOutputPluginInit) (struct OutputPluginCallbacks *cb);
```

`begin_cb`, `change_cb`, `commit_cb` 콜백은 필수이고, `startup_cb`, `truncate_cb`, `message_cb`, `filter_by_origin_cb`, `shutdown_cb`는 선택 사항입니다. `truncate_cb`가 설정되지 않았는데 `TRUNCATE`를 디코딩해야 하면 그 동작은 무시됩니다.

출력 플러그인은 진행 중인 큰 트랜잭션의 스트리밍을 지원하는 함수도 정의할 수 있습니다. `stream_start_cb`, `stream_stop_cb`, `stream_abort_cb`, `stream_commit_cb`, `stream_change_cb`는 필수이고, `stream_message_cb`와 `stream_truncate_cb`는 선택 사항입니다. 출력 플러그인이 2단계 커밋도 지원하면 `stream_prepare_cb`도 필수입니다.

출력 플러그인은 2단계 커밋을 지원하는 함수도 정의할 수 있으며, 이를 통해 `PREPARE TRANSACTION`에서 동작을 디코딩할 수 있습니다. `begin_prepare_cb`, `prepare_cb`, `commit_prepared_cb`, `rollback_prepared_cb` 콜백은 필수이고, `filter_prepare_cb`는 선택 사항입니다. 출력 플러그인이 진행 중인 큰 트랜잭션의 스트리밍도 지원하면 `stream_prepare_cb`도 필수입니다.

## 47.7.2. 기능 {#LOGICALDECODING-CAPABILITIES}

변경을 디코딩하고 형식을 지정하고 출력하기 위해, 출력 플러그인은 출력 함수 호출을 포함하여 백엔드의 일반 기반 구조 대부분을 사용할 수 있습니다. 릴레이션에 대한 읽기 전용 접근은, `initdb`가 `pg_catalog` 스키마에 생성했거나 다음을 사용하여 사용자 제공 카탈로그 테이블로 표시한 릴레이션에만 접근하는 한 허용됩니다.

```sql
ALTER TABLE user_catalog_table SET (user_catalog_table = true);
CREATE TABLE another_catalog_table(data text) WITH (user_catalog_table = true);
```

출력 플러그인에서 사용자 카탈로그 테이블이나 일반 시스템 카탈로그 테이블에 대한 접근은 `systable_*` 스캔 API를 통해서만 해야 한다는 점에 유의하세요. `heap_*` 스캔 API를 통한 접근은 오류를 발생시킵니다. 또한 트랜잭션 ID 할당으로 이어지는 모든 동작은 금지됩니다. 여기에는 무엇보다 테이블에 쓰기, DDL 변경 수행, `pg_current_xact_id()` 호출이 포함됩니다.

## 47.7.3. 출력 모드 {#LOGICALDECODING-OUTPUT-MODE}

출력 플러그인 콜백은 거의 임의의 형식으로 소비자에게 데이터를 전달할 수 있습니다. SQL을 통해 변경을 보는 것과 같은 일부 사용 사례에서는, 임의의 데이터를 담을 수 있는 데이터 타입(예: `bytea`)으로 데이터를 반환하는 것이 번거롭습니다. 출력 플러그인이 서버 인코딩의 텍스트 데이터만 출력하면, [시작 콜백](#LOGICALDECODING-OUTPUT-PLUGIN-STARTUP)에서 `OutputPluginOptions.output_type`을 `OUTPUT_PLUGIN_BINARY_OUTPUT` 대신 `OUTPUT_PLUGIN_TEXTUAL_OUTPUT`으로 설정하여 이를 선언할 수 있습니다. 이 경우 `text` 데이텀이 데이터를 담을 수 있도록 모든 데이터가 서버의 인코딩이어야 합니다. 이는 assertion을 활성화한 빌드에서 검사됩니다.

## 47.7.4. 출력 플러그인 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-CALLBACKS}

출력 플러그인은 자신이 제공해야 하는 다양한 콜백을 통해 일어나는 변경에 대한 알림을 받습니다.

동시 트랜잭션은 커밋 순서대로 디코딩되며, `begin` 콜백과 `commit` 콜백 사이에는 특정 트랜잭션에 속하는 변경만 디코딩됩니다. 명시적으로 또는 암묵적으로 롤백된 트랜잭션은 절대 디코딩되지 않습니다. 성공한 세이브포인트는 이를 포함하는 트랜잭션에 그 트랜잭션 안에서 실행된 순서대로 합쳐집니다. `PREPARE TRANSACTION`을 사용하여 2단계 커밋을 위해 준비된 트랜잭션도, 디코딩에 필요한 출력 플러그인 콜백이 제공되면 디코딩됩니다. 디코딩 중인 현재의 준비된 트랜잭션이 `ROLLBACK PREPARED` 명령을 통해 동시에 중단될 수 있습니다. 그런 경우 이 트랜잭션의 논리적 디코딩도 중단됩니다. 중단이 감지되면 그런 트랜잭션의 모든 변경은 건너뛰고 `prepare_cb` 콜백이 호출됩니다. 따라서 동시 중단의 경우에도, 나중에 `ROLLBACK PREPARED`가 디코딩될 때 이를 올바르게 처리할 수 있는 충분한 정보가 출력 플러그인에 제공됩니다.

!!! note "Note"

    이미 디스크에 안전하게 플러시된 트랜잭션만 디코딩됩니다. 이 때문에 `synchronous_commit`이 `off`로 설정되어 있으면, `COMMIT` 바로 뒤에 이어지는 `pg_logical_slot_get_changes()`에서 그 커밋이 즉시 디코딩되지 않을 수 있습니다.

### 47.7.4.1. 시작 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STARTUP}

선택적 `startup_cb` 콜백은 내보낼 준비가 된 변경의 수와 관계없이, 복제 슬롯이 생성되거나 변경을 스트리밍하도록 요청받을 때마다 호출됩니다.

```text
typedef void (*LogicalDecodeStartupCB) (struct LogicalDecodingContext *ctx,
                                        OutputPluginOptions *options,
                                        bool is_init);
```

`is_init` 매개변수는 복제 슬롯이 생성되는 중이면 true이고 그렇지 않으면 false입니다. `options`는 출력 플러그인이 설정할 수 있는 옵션의 구조체를 가리킵니다.

```text
typedef struct OutputPluginOptions
{
    OutputPluginOutputType output_type;
    bool        receive_rewrites;
} OutputPluginOptions;
```

`output_type`은 `OUTPUT_PLUGIN_TEXTUAL_OUTPUT`이나 `OUTPUT_PLUGIN_BINARY_OUTPUT`으로 설정해야 합니다. [47.7.3절](#LOGICALDECODING-OUTPUT-MODE)도 참고하세요. `receive_rewrites`가 true이면, 특정 DDL 작업 중 힙 재작성으로 이루어진 변경에 대해서도 출력 플러그인이 호출됩니다. 이는 DDL 복제를 처리하는 플러그인에 의미가 있지만 특별한 처리가 필요합니다.

시작 콜백은 `ctx->output_plugin_options`에 있는 옵션을 검증해야 합니다. 출력 플러그인에 상태가 필요하면 `ctx->output_plugin_private`를 사용하여 저장할 수 있습니다.

### 47.7.4.2. 종료 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-SHUTDOWN}

선택적 `shutdown_cb` 콜백은 이전에 활성이었던 복제 슬롯이 더 이상 사용되지 않을 때마다 호출되며, 출력 플러그인 전용 자원을 할당 해제하는 데 사용할 수 있습니다. 슬롯이 반드시 삭제되는 것은 아니며 스트리밍이 중지될 뿐입니다.

```text
typedef void (*LogicalDecodeShutdownCB) (struct LogicalDecodingContext *ctx);
```

### 47.7.4.3. 트랜잭션 시작 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-BEGIN}

필수 `begin_cb` 콜백은 커밋된 트랜잭션의 시작이 디코딩될 때마다 호출됩니다. 중단된 트랜잭션과 그 내용은 절대 디코딩되지 않습니다.

```text
typedef void (*LogicalDecodeBeginCB) (struct LogicalDecodingContext *ctx,
                                      ReorderBufferTXN *txn);
```

`txn` 매개변수에는 커밋된 타임스탬프와 XID 같은 트랜잭션에 관한 메타 정보가 들어 있습니다.

### 47.7.4.4. 트랜잭션 종료 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-COMMIT}

필수 `commit_cb` 콜백은 트랜잭션 커밋이 디코딩될 때마다 호출됩니다. 수정된 행이 있었다면, 이 콜백 전에 수정된 모든 행에 대한 `change_cb` 콜백이 호출됩니다.

```text
typedef void (*LogicalDecodeCommitCB) (struct LogicalDecodingContext *ctx,
                                       ReorderBufferTXN *txn,
                                       XLogRecPtr commit_lsn);
```

### 47.7.4.5. 변경 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-CHANGE}

필수 `change_cb` 콜백은 `INSERT`, `UPDATE`, `DELETE` 중 무엇이든 트랜잭션 안의 모든 개별 행 수정에 대해 호출됩니다. 원래 명령이 한 번에 여러 행을 수정했더라도 콜백은 각 행에 대해 개별적으로 호출됩니다. `change_cb` 콜백은 행 수정 세부 사항을 출력하는 데 도움을 얻기 위해 시스템 또는 사용자 카탈로그 테이블에 접근할 수 있습니다. 준비되었지만 아직 커밋되지 않은 트랜잭션을 디코딩하거나 커밋되지 않은 트랜잭션을 디코딩하는 경우, 바로 이 트랜잭션이 동시에 롤백되어 이 변경 콜백이 오류를 발생시킬 수도 있습니다. 그런 경우 중단된 이 트랜잭션의 논리적 디코딩은 정상적으로 중지됩니다.

```text
typedef void (*LogicalDecodeChangeCB) (struct LogicalDecodingContext *ctx,
                                       ReorderBufferTXN *txn,
                                       Relation relation,
                                       ReorderBufferChange *change);
```

`ctx`와 `txn` 매개변수의 내용은 `begin_cb` 및 `commit_cb` 콜백과 같지만, 추가로 행이 속하는 릴레이션을 가리키는 릴레이션 디스크립터 `relation`과 행 수정을 기술하는 구조체 `change`가 전달됩니다.

!!! note "Note"

    unlogged가 아니고([`UNLOGGED`](sql-createtable.md#SQL-CREATETABLE-UNLOGGED) 참고) 임시가 아닌([`TEMPORARY` or `TEMP`](sql-createtable.md#SQL-CREATETABLE-TEMPORARY) 참고) 사용자 정의 테이블의 변경만 논리적 디코딩을 사용하여 추출할 수 있습니다.

### 47.7.4.6. Truncate 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-TRUNCATE}

선택적 `truncate_cb` 콜백은 `TRUNCATE` 명령에 대해 호출됩니다.

```text
typedef void (*LogicalDecodeTruncateCB) (struct LogicalDecodingContext *ctx,
                                         ReorderBufferTXN *txn,
                                         int nrelations,
                                         Relation relations[],
                                         ReorderBufferChange *change);
```

매개변수는 `change_cb` 콜백과 유사합니다. 하지만 외래 키로 연결된 테이블에 대한 `TRUNCATE` 동작은 함께 실행해야 하므로, 이 콜백은 단일 릴레이션이 아니라 릴레이션의 배열을 받습니다. 자세한 내용은 [TRUNCATE](sql-truncate.md) 문의 설명을 참고하세요.

### 47.7.4.7. 오리진 필터 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-FILTER-ORIGIN}

선택적 `filter_by_origin_cb` 콜백은 `origin_id`에서 재생된 데이터가 출력 플러그인에 의미가 있는지 판단하기 위해 호출됩니다.

```text
typedef bool (*LogicalDecodeFilterByOriginCB) (struct LogicalDecodingContext *ctx,
                                               ReplOriginId origin_id);
```

`ctx` 매개변수의 내용은 다른 콜백과 같습니다. 오리진 외에는 사용할 수 있는 정보가 없습니다. 전달된 노드에서 비롯된 변경이 관련이 없음을 알리려면 true를 반환하여 변경이 걸러지게 하고, 그렇지 않으면 false를 반환하세요. 걸러진 트랜잭션과 변경에 대해서는 다른 콜백이 호출되지 않습니다.

이는 계단식 또는 다방향 복제 솔루션을 구현할 때 유용합니다. 오리진에 따라 필터링하면 그런 구성에서 같은 변경이 왔다 갔다 하며 복제되는 것을 방지할 수 있습니다. 트랜잭션과 변경에도 오리진에 관한 정보가 있지만, 이 콜백을 통한 필터링이 눈에 띄게 더 효율적입니다.

### 47.7.4.8. 일반 메시지 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-MESSAGE}

선택적 `message_cb` 콜백은 논리적 디코딩 메시지가 디코딩될 때마다 호출됩니다.

```text
typedef void (*LogicalDecodeMessageCB) (struct LogicalDecodingContext *ctx,
                                        ReorderBufferTXN *txn,
                                        XLogRecPtr message_lsn,
                                        bool transactional,
                                        const char *prefix,
                                        Size message_size,
                                        const char *message);
```

`txn` 매개변수에는 커밋된 타임스탬프와 XID 같은 트랜잭션에 관한 메타 정보가 들어 있습니다. 하지만 메시지가 비트랜잭션이고 메시지를 기록한 트랜잭션에 XID가 아직 할당되지 않은 경우 NULL일 수 있다는 점에 유의하세요. `lsn`에는 메시지의 WAL 위치가 있습니다. `transactional`은 메시지가 트랜잭션으로 전송되었는지를 나타냅니다. 변경 콜백과 비슷하게, 준비되었지만 아직 커밋되지 않은 트랜잭션을 디코딩하거나 커밋되지 않은 트랜잭션을 디코딩하는 경우, 바로 이 트랜잭션이 동시에 롤백되어 이 메시지 콜백이 오류를 발생시킬 수도 있습니다. 그런 경우 중단된 이 트랜잭션의 논리적 디코딩은 정상적으로 중지됩니다. `prefix`는 현재 플러그인에 의미 있는 메시지를 식별하는 데 사용할 수 있는, null로 끝나는 임의의 접두사입니다. 마지막으로 `message` 매개변수에는 `message_size` 크기의 실제 메시지가 들어 있습니다.

출력 플러그인이 관심 대상으로 간주하는 접두사가 고유하도록 각별히 주의해야 합니다. 확장이나 출력 플러그인 자체의 이름을 사용하는 것이 좋은 선택인 경우가 많습니다.

### 47.7.4.9. 준비 필터 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-FILTER-PREPARE}

선택적 `filter_prepare_cb` 콜백은 현재 2단계 커밋 트랜잭션에 속하는 데이터를 이 준비 단계에서 디코딩 대상으로 고려할지, 아니면 나중에 `COMMIT PREPARED` 시점에 일반 1단계 트랜잭션으로 고려할지 판단하기 위해 호출됩니다. 디코딩을 건너뛰어야 함을 알리려면 `true`를, 그렇지 않으면 `false`를 반환하세요. 콜백이 정의되지 않으면 `false`로 가정합니다(즉 필터링이 없으며, 2단계 커밋을 사용하는 모든 트랜잭션이 디코딩에서도 2단계로 처리됩니다).

```text
typedef bool (*LogicalDecodeFilterPrepareCB) (struct LogicalDecodingContext *ctx,
                                              TransactionId xid,
                                              const char *gid);
```

`ctx` 매개변수의 내용은 다른 콜백과 같습니다. 매개변수 `xid`와 `gid`는 트랜잭션을 식별하는 두 가지 다른 방법을 제공합니다. 이후의 `COMMIT PREPARED`나 `ROLLBACK PREPARED`에는 두 식별자가 모두 있으므로, 출력 플러그인은 무엇을 사용할지 선택할 수 있습니다.

이 콜백은 디코딩할 트랜잭션마다 여러 번 호출될 수 있으며, 주어진 `xid`와 `gid` 쌍에 대해 호출될 때마다 같은 정적인 답을 제공해야 합니다.

### 47.7.4.10. 트랜잭션 준비 시작 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-BEGIN-PREPARE}

필수 `begin_prepare_cb` 콜백은 준비된 트랜잭션의 시작이 디코딩될 때마다 호출됩니다. 이 콜백에서는 `txn` 매개변수의 일부인 `gid` 필드를 사용하여 플러그인이 이 `PREPARE`를 이미 받았는지 확인할 수 있으며, 그런 경우 오류를 발생시키거나 트랜잭션의 나머지 변경을 건너뛸 수 있습니다.

```text
typedef void (*LogicalDecodeBeginPrepareCB) (struct LogicalDecodingContext *ctx,
                                             ReorderBufferTXN *txn);
```

### 47.7.4.11. 트랜잭션 준비 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-PREPARE}

필수 `prepare_cb` 콜백은 2단계 커밋을 위해 준비된 트랜잭션이 디코딩될 때마다 호출됩니다. 수정된 행이 있었다면, 이 콜백 전에 수정된 모든 행에 대한 `change_cb` 콜백이 호출됩니다. 이 콜백에서는 `txn` 매개변수의 일부인 `gid` 필드를 사용할 수 있습니다.

```text
typedef void (*LogicalDecodePrepareCB) (struct LogicalDecodingContext *ctx,
                                        ReorderBufferTXN *txn,
                                        XLogRecPtr prepare_lsn);
```

### 47.7.4.12. 준비된 트랜잭션 커밋 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-COMMIT-PREPARED}

필수 `commit_prepared_cb` 콜백은 트랜잭션 `COMMIT PREPARED`가 디코딩될 때마다 호출됩니다. 이 콜백에서는 `txn` 매개변수의 일부인 `gid` 필드를 사용할 수 있습니다.

```text
typedef void (*LogicalDecodeCommitPreparedCB) (struct LogicalDecodingContext *ctx,
                                               ReorderBufferTXN *txn,
                                               XLogRecPtr commit_lsn);
```

### 47.7.4.13. 준비된 트랜잭션 롤백 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-ROLLBACK-PREPARED}

필수 `rollback_prepared_cb` 콜백은 트랜잭션 `ROLLBACK PREPARED`가 디코딩될 때마다 호출됩니다. 이 콜백에서는 `txn` 매개변수의 일부인 `gid` 필드를 사용할 수 있습니다. 매개변수 `prepare_end_lsn`과 `prepare_time`을 사용하여 플러그인이 이 `PREPARE TRANSACTION`을 받았는지 확인할 수 있습니다. 받았으면 롤백을 적용할 수 있고, 그렇지 않으면 롤백 작업을 건너뛸 수 있습니다. 다운스트림 노드에 같은 식별자를 가진 준비된 트랜잭션이 있을 수 있으므로 `gid`만으로는 충분하지 않습니다.

```text
typedef void (*LogicalDecodeRollbackPreparedCB) (struct LogicalDecodingContext *ctx,
                                                 ReorderBufferTXN *txn,
                                                 XLogRecPtr prepare_end_lsn,
                                                 TimestampTz prepare_time);
```

### 47.7.4.14. 스트림 시작 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-START}

필수 `stream_start_cb` 콜백은 진행 중인 트랜잭션에서 스트리밍되는 변경의 블록을 열 때 호출됩니다.

```text
typedef void (*LogicalDecodeStreamStartCB) (struct LogicalDecodingContext *ctx,
                                            ReorderBufferTXN *txn);
```

### 47.7.4.15. 스트림 중지 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-STOP}

필수 `stream_stop_cb` 콜백은 진행 중인 트랜잭션에서 스트리밍되는 변경의 블록을 닫을 때 호출됩니다.

```text
typedef void (*LogicalDecodeStreamStopCB) (struct LogicalDecodingContext *ctx,
                                           ReorderBufferTXN *txn);
```

### 47.7.4.16. 스트림 중단 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-ABORT}

필수 `stream_abort_cb` 콜백은 이전에 스트리밍된 트랜잭션을 중단하기 위해 호출됩니다.

```text
typedef void (*LogicalDecodeStreamAbortCB) (struct LogicalDecodingContext *ctx,
                                            ReorderBufferTXN *txn,
                                            XLogRecPtr abort_lsn);
```

### 47.7.4.17. 스트림 준비 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-PREPARE}

`stream_prepare_cb` 콜백은 2단계 커밋의 일부로 이전에 스트리밍된 트랜잭션을 준비하기 위해 호출됩니다. 이 콜백은 출력 플러그인이 진행 중인 큰 트랜잭션의 스트리밍과 2단계 커밋을 모두 지원할 때 필수입니다.

```text
typedef void (*LogicalDecodeStreamPrepareCB) (struct LogicalDecodingContext *ctx,
                                              ReorderBufferTXN *txn,
                                              XLogRecPtr prepare_lsn);
```

### 47.7.4.18. 스트림 커밋 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-COMMIT}

필수 `stream_commit_cb` 콜백은 이전에 스트리밍된 트랜잭션을 커밋하기 위해 호출됩니다.

```text
typedef void (*LogicalDecodeStreamCommitCB) (struct LogicalDecodingContext *ctx,
                                             ReorderBufferTXN *txn,
                                             XLogRecPtr commit_lsn);
```

### 47.7.4.19. 스트림 변경 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-CHANGE}

필수 `stream_change_cb` 콜백은 스트리밍되는 변경의 블록(`stream_start_cb`와 `stream_stop_cb` 호출로 구분됨)에서 변경을 전송할 때 호출됩니다. 트랜잭션이 나중에 중단될 수 있고 중단된 트랜잭션의 변경은 디코딩하지 않으므로, 실제 변경은 표시되지 않습니다.

```text
typedef void (*LogicalDecodeStreamChangeCB) (struct LogicalDecodingContext *ctx,
                                             ReorderBufferTXN *txn,
                                             Relation relation,
                                             ReorderBufferChange *change);
```

### 47.7.4.20. 스트림 메시지 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-MESSAGE}

선택적 `stream_message_cb` 콜백은 스트리밍되는 변경의 블록(`stream_start_cb`와 `stream_stop_cb` 호출로 구분됨)에서 일반 메시지를 전송할 때 호출됩니다. 트랜잭션이 나중에 중단될 수 있고 중단된 트랜잭션의 변경은 디코딩하지 않으므로, 트랜잭션 메시지의 내용은 표시되지 않습니다.

```text
typedef void (*LogicalDecodeStreamMessageCB) (struct LogicalDecodingContext *ctx,
                                              ReorderBufferTXN *txn,
                                              XLogRecPtr message_lsn,
                                              bool transactional,
                                              const char *prefix,
                                              Size message_size,
                                              const char *message);
```

### 47.7.4.21. 스트림 Truncate 콜백 {#LOGICALDECODING-OUTPUT-PLUGIN-STREAM-TRUNCATE}

선택적 `stream_truncate_cb` 콜백은 스트리밍되는 변경의 블록(`stream_start_cb`와 `stream_stop_cb` 호출로 구분됨)에 있는 `TRUNCATE` 명령에 대해 호출됩니다.

```text
typedef void (*LogicalDecodeStreamTruncateCB) (struct LogicalDecodingContext *ctx,
                                               ReorderBufferTXN *txn,
                                               int nrelations,
                                               Relation relations[],
                                               ReorderBufferChange *change);
```

매개변수는 `stream_change_cb` 콜백과 유사합니다. 하지만 외래 키로 연결된 테이블에 대한 `TRUNCATE` 동작은 함께 실행해야 하므로, 이 콜백은 단일 릴레이션이 아니라 릴레이션의 배열을 받습니다. 자세한 내용은 [TRUNCATE](sql-truncate.md) 문의 설명을 참고하세요.

## 47.7.5. 출력을 생성하는 함수 {#LOGICALDECODING-OUTPUT-PLUGIN-OUTPUT}

실제로 출력을 생성하기 위해, 출력 플러그인은 `begin_cb`, `commit_cb`, `change_cb` 콜백 안에 있을 때 `ctx->out`의 `StringInfo` 출력 버퍼에 데이터를 쓸 수 있습니다. 출력 버퍼에 쓰기 전에 `OutputPluginPrepareWrite(ctx, last_write)`를 호출해야 하며, 버퍼에 쓰기를 마친 후에는 `OutputPluginWrite(ctx, last_write)`를 호출하여 쓰기를 수행해야 합니다. `last_write`는 특정 쓰기가 콜백의 마지막 쓰기인지를 나타냅니다.

다음 예는 출력 플러그인의 소비자에게 데이터를 출력하는 방법을 보여 줍니다.

```text
OutputPluginPrepareWrite(ctx, true);
appendStringInfo(ctx->out, "BEGIN %u", txn->xid);
OutputPluginWrite(ctx, true);
```
