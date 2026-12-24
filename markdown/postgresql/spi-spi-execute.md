<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-execute.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_execute {#SPI-SPI-EXECUTE}

SPI_execute: 명령을 실행합니다

## 개요

```text
int SPI_execute(const char * command, bool read_only, long count)
```

## 설명

`SPI_execute`는 지정한 SQL 명령을 `count`개의 행에 대해 실행합니다. `read_only`가 `true`이면 명령은 읽기 전용이어야 하며, 실행 부담이 다소 줄어듭니다.

이 함수는 연결된 C 함수에서만 호출할 수 있습니다.

`count`가 0이면 명령은 적용되는 모든 행에 대해 실행됩니다. `count`가 0보다 크면 `count`개를 넘는 행은 가져오지 않습니다. 쿼리에 `LIMIT` 절을 추가하는 것과 거의 같이, 이 개수에 도달하면 실행이 중지됩니다. 예를 들어 다음은

```text
SPI_execute("SELECT * FROM foo", true, 5);
```

테이블에서 최대 5개의 행을 가져옵니다. 이러한 제한은 명령이 실제로 행을 반환할 때만 효과가 있다는 점에 유의하세요. 예를 들어 다음은

```text
SPI_execute("INSERT INTO foo SELECT * FROM bar", false, 5);
```

`count` 매개변수를 무시하고 `bar`의 모든 행을 삽입합니다. 하지만 다음의 경우에는

```text
SPI_execute("INSERT INTO foo SELECT * FROM bar RETURNING *", false, 5);
```

다섯 번째 `RETURNING` 결과 행을 가져온 뒤 실행이 중지되므로 최대 5개의 행이 삽입됩니다.

하나의 문자열에 여러 명령을 전달할 수 있으며, `SPI_execute`는 마지막에 실행된 명령의 결과를 반환합니다. `count` 제한은 각 명령에 개별적으로 적용됩니다(실제로는 마지막 결과만 반환됩니다). 규칙이 생성한 숨겨진 명령에는 제한이 적용되지 않습니다.

`read_only`가 `false`이면 `SPI_execute`는 문자열의 각 명령을 실행하기 전에 명령 카운터를 증가시키고 새 *스냅샷*을 계산합니다. 현재 트랜잭션 격리 수준이 `SERIALIZABLE`이나 `REPEATABLE READ`이면 스냅샷이 실제로 바뀌지 않지만, `READ COMMITTED` 모드에서는 스냅샷 갱신을 통해 각 명령이 다른 세션에서 새로 커밋된 트랜잭션의 결과를 볼 수 있습니다. 이는 명령이 데이터베이스를 수정할 때 일관된 동작을 위해 필수적입니다.

`read_only`가 `true`이면 `SPI_execute`는 스냅샷도 명령 카운터도 갱신하지 않으며, 명령 문자열에 일반 `SELECT` 명령만 나타나도록 허용합니다. 명령은 둘러싸고 있는 쿼리를 위해 이전에 설정된 스냅샷을 사용하여 실행됩니다. 이 실행 모드는 명령별 부담을 없애므로 읽기/쓰기 모드보다 다소 빠릅니다. 또한 진정으로 *안정적인(stable)* 함수를 만들 수 있게 합니다. 연속되는 실행이 모두 같은 스냅샷을 사용하므로 결과에 변화가 없기 때문입니다.

SPI를 사용하는 하나의 함수 안에서 읽기 전용 명령과 읽기/쓰기 명령을 섞는 것은 일반적으로 현명하지 않습니다. 읽기 전용 쿼리는 읽기/쓰기 쿼리가 수행한 데이터베이스 갱신의 결과를 보지 못하므로 매우 혼란스러운 동작이 생길 수 있습니다.

(마지막) 명령이 실행된 실제 행 개수는 전역 변수 `SPI_processed`로 반환됩니다. 함수의 반환 값이 `SPI_OK_SELECT`, `SPI_OK_INSERT_RETURNING`, `SPI_OK_DELETE_RETURNING`, `SPI_OK_UPDATE_RETURNING` 또는 `SPI_OK_MERGE_RETURNING`이면 전역 포인터 `SPITupleTable *SPI_tuptable`을 사용하여 결과 행에 접근할 수 있습니다. 일부 유틸리티 명령(`EXPLAIN` 등)도 행 집합을 반환하며, 이런 경우에도 `SPI_tuptable`에 결과가 들어 있습니다. 일부 유틸리티 명령(`COPY`, `CREATE TABLE AS`)은 행 집합을 반환하지 않으므로 `SPI_tuptable`이 NULL이지만, 처리된 행의 개수는 여전히 `SPI_processed`로 반환합니다.

`SPITupleTable` 구조체는 다음과 같이 정의됩니다.

```text
typedef struct SPITupleTable
{
    /* Public members */
    TupleDesc   tupdesc;        /* tuple descriptor */
    HeapTuple  *vals;           /* array of tuples */
    uint64      numvals;        /* number of valid tuples */

    /* Private members, not intended for external callers */
    uint64      alloced;        /* allocated length of vals array */
    MemoryContext tuptabcxt;    /* memory context of result table */
    slist_node  next;           /* link for internal bookkeeping */
    SubTransactionId subid;     /* subxact in which tuptable was created */
} SPITupleTable;
```

`tupdesc`, `vals`, `numvals` 필드는 SPI 호출자가 사용할 수 있으며, 나머지 필드는 내부용입니다. `vals`는 행에 대한 포인터의 배열입니다. 행의 개수는 `numvals`에 있습니다(다소 역사적인 이유로 이 개수는 `SPI_processed`로도 반환됩니다). `tupdesc`는 행을 다루는 SPI 함수에 전달할 수 있는 행 디스크립터입니다.

`SPI_finish`는 현재 C 함수 중에 할당된 모든 `SPITupleTable`을 해제합니다. 특정 결과 테이블의 사용이 끝났으면 `SPI_freetuptable`을 호출하여 더 일찍 해제할 수 있습니다.

## 인수

`const char * command`
:   실행할 명령이 들어 있는 문자열

`bool read_only`
:   읽기 전용 실행이면 `true`

`long count`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

## 반환 값

명령이 성공적으로 실행되었으면 다음의 (음수가 아닌) 값 중 하나가 반환됩니다.

`SPI_OK_SELECT`
:   `SELECT`가 실행된 경우(`SELECT INTO`는 제외)

`SPI_OK_SELINTO`
:   `SELECT INTO`가 실행된 경우

`SPI_OK_INSERT`
:   `INSERT`가 실행된 경우

`SPI_OK_DELETE`
:   `DELETE`가 실행된 경우

`SPI_OK_UPDATE`
:   `UPDATE`가 실행된 경우

`SPI_OK_MERGE`
:   `MERGE`가 실행된 경우

`SPI_OK_INSERT_RETURNING`
:   `INSERT RETURNING`이 실행된 경우

`SPI_OK_DELETE_RETURNING`
:   `DELETE RETURNING`이 실행된 경우

`SPI_OK_UPDATE_RETURNING`
:   `UPDATE RETURNING`이 실행된 경우

`SPI_OK_MERGE_RETURNING`
:   `MERGE RETURNING`이 실행된 경우

`SPI_OK_UTILITY`
:   유틸리티 명령(예: `CREATE TABLE`)이 실행된 경우

`SPI_OK_REWRITTEN`
:   명령이 [규칙](rules.md)에 의해 다른 종류의 명령으로 다시 작성된 경우(예: `UPDATE`가 `INSERT`가 된 경우).

오류가 발생하면 다음의 음수 값 중 하나가 반환됩니다.

`SPI_ERROR_ARGUMENT`
:   `command`가 `NULL`이거나 `count`가 0보다 작은 경우

`SPI_ERROR_COPY`
:   `COPY TO stdout`이나 `COPY FROM stdin`을 시도한 경우

`SPI_ERROR_TRANSACTION`
:   트랜잭션 조작 명령(`BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `PREPARE TRANSACTION`, `COMMIT PREPARED`, `ROLLBACK PREPARED` 또는 그 변형)을 시도한 경우

`SPI_ERROR_OPUNKNOWN`
:   명령 유형을 알 수 없는 경우(발생하지 않아야 합니다)

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우

## 참고

모든 SPI 쿼리 실행 함수는 `SPI_processed`와 `SPI_tuptable`을 둘 다 설정합니다(구조체의 내용이 아니라 포인터만 설정합니다). 이후의 호출에 걸쳐 `SPI_execute`나 다른 쿼리 실행 함수의 결과 테이블에 접근해야 하면 이 두 전역 변수를 C 함수의 지역 변수에 저장하세요.
