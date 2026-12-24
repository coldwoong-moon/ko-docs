<!-- 원문: https://www.postgresql.org/docs/19/pgstatstatements.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.34. pg_stat_statements: SQL 계획 수립과 실행 통계 추적 {#PGSTATSTATEMENTS}

`pg_stat_statements` 모듈은 서버가 실행하는 모든 SQL 문의 계획 수립 통계와 실행 통계를 추적하는 수단을 제공합니다.

이 모듈은 추가 공유 메모리가 필요하므로 `postgresql.conf`의 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `pg_stat_statements`를 추가하여 로드해야 합니다. 즉 모듈을 추가하거나 제거하려면 서버를 다시 시작해야 합니다. 또한 모듈이 활성화되려면 쿼리 식별자 계산이 활성화되어 있어야 하며, [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID)를 `auto`나 `on`으로 설정하거나 쿼리 식별자를 계산하는 서드 파티 모듈을 로드하면 자동으로 활성화됩니다.

`pg_stat_statements`가 활성화되면 서버의 모든 데이터베이스에 걸쳐 통계를 추적합니다. 이 통계에 접근하고 조작하기 위해 모듈은 `pg_stat_statements`와 `pg_stat_statements_info` 뷰, 그리고 유틸리티 함수 `pg_stat_statements_reset`과 `pg_stat_statements`를 제공합니다. 이들은 전역적으로 사용할 수 없지만 `CREATE EXTENSION pg_stat_statements`로 특정 데이터베이스에서 활성화할 수 있습니다.

## F.34.1. `pg_stat_statements` 뷰 {#PGSTATSTATEMENTS-PG-STAT-STATEMENTS}

모듈이 수집한 통계는 `pg_stat_statements`라는 뷰를 통해 제공됩니다. 이 뷰에는 데이터베이스 ID, 사용자 ID, 쿼리 ID, 최상위 문인지 여부의 서로 다른 조합마다 행이 하나씩 들어 있습니다(모듈이 추적할 수 있는 서로 다른 문의 최대 개수까지). 뷰의 열은 [표 F.23](#PGSTATSTATEMENTS-COLUMNS)에 나와 있습니다.

<a id="PGSTATSTATEMENTS-COLUMNS"></a>**표 F.23. `pg_stat_statements` 열**

| 열 타입<br>설명 |
| --- |
| `userid oid` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>문을 실행한 사용자의 OID |
| `dbid oid` ([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`oid` 참조)<br>문이 실행된 데이터베이스의 OID |
| `toplevel bool`<br>쿼리가 최상위 문으로 실행되었으면 참(`pg_stat_statements.track`이 `top`으로 설정되어 있으면 항상 참) |
| `queryid bigint`<br>동일한 정규화된 쿼리를 식별하는 해시 코드. |
| `query text`<br>대표 문의 텍스트 |
| `plans bigint`<br>문의 계획이 수립된 횟수(`pg_stat_statements.track_planning`이 활성화된 경우, 그렇지 않으면 0) |
| `total_plan_time double precision`<br>문의 계획을 수립하는 데 걸린 총시간(밀리초)(`pg_stat_statements.track_planning`이 활성화된 경우, 그렇지 않으면 0) |
| `min_plan_time double precision`<br>문의 계획을 수립하는 데 걸린 최소 시간(밀리초). `pg_stat_statements.track_planning`이 비활성화되어 있거나, `minmax_only` 매개변수를 `true`로 설정한 `pg_stat_statements_reset` 함수를 사용하여 카운터를 재설정한 후 한 번도 계획이 수립되지 않았으면 이 필드는 0입니다. |
| `max_plan_time double precision`<br>문의 계획을 수립하는 데 걸린 최대 시간(밀리초). `pg_stat_statements.track_planning`이 비활성화되어 있거나, `minmax_only` 매개변수를 `true`로 설정한 `pg_stat_statements_reset` 함수를 사용하여 카운터를 재설정한 후 한 번도 계획이 수립되지 않았으면 이 필드는 0입니다. |
| `mean_plan_time double precision`<br>문의 계획을 수립하는 데 걸린 평균 시간(밀리초)(`pg_stat_statements.track_planning`이 활성화된 경우, 그렇지 않으면 0) |
| `stddev_plan_time double precision`<br>문의 계획을 수립하는 데 걸린 시간의 모표준편차(밀리초)(`pg_stat_statements.track_planning`이 활성화된 경우, 그렇지 않으면 0) |
| `calls bigint`<br>문이 실행된 횟수 |
| `total_exec_time double precision`<br>문을 실행하는 데 걸린 총시간(밀리초) |
| `min_exec_time double precision`<br>문을 실행하는 데 걸린 최소 시간(밀리초). `minmax_only` 매개변수를 `true`로 설정한 `pg_stat_statements_reset` 함수로 재설정한 후 이 문이 처음 실행될 때까지 이 필드는 0입니다 |
| `max_exec_time double precision`<br>문을 실행하는 데 걸린 최대 시간(밀리초). `minmax_only` 매개변수를 `true`로 설정한 `pg_stat_statements_reset` 함수로 재설정한 후 이 문이 처음 실행될 때까지 이 필드는 0입니다 |
| `mean_exec_time double precision`<br>문을 실행하는 데 걸린 평균 시간(밀리초) |
| `stddev_exec_time double precision`<br>문을 실행하는 데 걸린 시간의 모표준편차(밀리초) |
| `rows bigint`<br>문이 가져오거나 영향을 준 총 행 수 |
| `shared_blks_hit bigint`<br>문의 총 공유 블록 캐시 적중 횟수 |
| `shared_blks_read bigint`<br>문이 읽은 총 공유 블록 수 |
| `shared_blks_dirtied bigint`<br>문이 더티로 만든 총 공유 블록 수 |
| `shared_blks_written bigint`<br>문이 쓴 총 공유 블록 수 |
| `local_blks_hit bigint`<br>문의 총 로컬 블록 캐시 적중 횟수 |
| `local_blks_read bigint`<br>문이 읽은 총 로컬 블록 수 |
| `local_blks_dirtied bigint`<br>문이 더티로 만든 총 로컬 블록 수 |
| `local_blks_written bigint`<br>문이 쓴 총 로컬 블록 수 |
| `temp_blks_read bigint`<br>문이 읽은 총 임시 블록 수 |
| `temp_blks_written bigint`<br>문이 쓴 총 임시 블록 수 |
| `shared_blk_read_time double precision`<br>문이 공유 블록을 읽는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `shared_blk_write_time double precision`<br>문이 공유 블록을 쓰는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `local_blk_read_time double precision`<br>문이 로컬 블록을 읽는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `local_blk_write_time double precision`<br>문이 로컬 블록을 쓰는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `temp_blk_read_time double precision`<br>문이 임시 파일 블록을 읽는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `temp_blk_write_time double precision`<br>문이 임시 파일 블록을 쓰는 데 걸린 총시간(밀리초)([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우, 그렇지 않으면 0) |
| `wal_records bigint`<br>문이 생성한 총 WAL 레코드 수 |
| `wal_fpi bigint`<br>문이 생성한 총 WAL 전체 페이지 이미지 수 |
| `wal_bytes numeric`<br>문이 생성한 총 WAL 양(바이트) |
| `wal_buffers_full bigint`<br>WAL 버퍼가 가득 찬 횟수 |
| `jit_functions bigint`<br>문이 JIT 컴파일한 총 함수 수 |
| `jit_generation_time double precision`<br>문이 JIT 코드를 생성하는 데 걸린 총시간(밀리초) |
| `jit_inlining_count bigint`<br>함수가 인라인된 횟수 |
| `jit_inlining_time double precision`<br>문이 함수를 인라인하는 데 걸린 총시간(밀리초) |
| `jit_optimization_count bigint`<br>문이 최적화된 횟수 |
| `jit_optimization_time double precision`<br>문이 최적화하는 데 걸린 총시간(밀리초) |
| `jit_emission_count bigint`<br>코드가 방출된 횟수 |
| `jit_emission_time double precision`<br>문이 코드를 방출하는 데 걸린 총시간(밀리초) |
| `jit_deform_count bigint`<br>문이 JIT 컴파일한 총 튜플 디폼(deform) 함수 수 |
| `jit_deform_time double precision`<br>문이 튜플 디폼(deform) 함수를 JIT 컴파일하는 데 걸린 총시간(밀리초) |
| `parallel_workers_to_launch bigint`<br>시작하도록 계획된 병렬 작업자 수 |
| `parallel_workers_launched bigint`<br>실제로 시작된 병렬 작업자 수 |
| `generic_plan_calls bigint`<br>문이 일반 계획을 사용하여 실행된 횟수 |
| `custom_plan_calls bigint`<br>문이 사용자 정의 계획을 사용하여 실행된 횟수 |
| `stats_since timestamp with time zone`<br>이 문의 통계 수집이 시작된 시각 |
| `minmax_stats_since timestamp with time zone`<br>이 문의 최소/최대 통계(`min_plan_time`, `max_plan_time`, `min_exec_time`, `max_exec_time` 필드) 수집이 시작된 시각 |

보안상의 이유로 슈퍼유저와 `pg_read_all_stats` 역할의 권한이 있는 역할만 다른 사용자가 실행한 쿼리의 SQL 텍스트와 `queryid`를 볼 수 있습니다. 하지만 뷰가 데이터베이스에 설치되어 있으면 다른 사용자도 통계는 볼 수 있습니다.

계획을 수립할 수 있는 쿼리(즉 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`)와 유틸리티 명령은 내부 해시 계산에 따라 쿼리 구조가 동일하면 하나의 `pg_stat_statements` 항목으로 결합됩니다. 일반적으로 쿼리에 나타나는 리터럴 상수의 값을 제외하고 두 쿼리가 의미상 동등하면 이 목적에서 같은 것으로 간주합니다.

!!! note "Note"

    상수 대체와 `queryid`에 관한 다음 세부 사항은 [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID)가 활성화된 경우에만 적용됩니다. 대신 외부 모듈을 사용하여 `queryid`를 계산하면 자세한 내용은 그 모듈의 문서를 참고해야 합니다.

쿼리를 다른 쿼리와 일치시키기 위해 상수의 값을 무시한 경우, `pg_stat_statements` 표시에서 그 상수는 `$1`과 같은 매개변수 기호로 대체됩니다. 쿼리 텍스트의 나머지 부분은 `pg_stat_statements` 항목과 연관된 특정 `queryid` 해시 값을 가진 첫 번째 쿼리의 텍스트입니다.

정규화를 적용할 수 있는 쿼리가 `pg_stat_statements`에서 상수 값과 함께 관찰될 수 있으며, 특히 항목 할당 해제 비율이 높을 때 그렇습니다. 이런 일이 발생할 가능성을 줄이려면 `pg_stat_statements.max`를 늘리는 것을 고려하세요. 아래 [F.34.2절](#PGSTATSTATEMENTS-PG-STAT-STATEMENTS-INFO)에서 설명하는 `pg_stat_statements_info` 뷰는 항목 할당 해제에 관한 통계를 제공합니다.

경우에 따라 텍스트가 눈에 띄게 다른 쿼리가 하나의 `pg_stat_statements` 항목으로 병합될 수 있습니다. 위에서 설명한 것처럼 의미상 동등한 쿼리에서는 이것이 예상되는 동작입니다. 또한 쿼리 사이의 유일한 차이가 상수 목록에 있는 요소의 수이면, 목록은 하나의 요소로 압축되지만 주석 처리된 목록 표시와 함께 표시됩니다.

```text
=# SELECT pg_stat_statements_reset();
=# SELECT * FROM test WHERE a IN (1, 2, 3, 4, 5, 6, 7);
=# SELECT * FROM test WHERE a IN (1, 2, 3, 4, 5, 6, 7, 8);
=# SELECT query, calls FROM pg_stat_statements
   WHERE query LIKE 'SELECT%';
-[ RECORD 1 ]------------------------------
query | SELECT * FROM test WHERE a IN ($1 /*, ... */)
calls | 2
```

이러한 경우 외에도 해시 충돌로 관련 없는 쿼리가 하나의 항목으로 병합될 가능성이 조금 있습니다. (하지만 서로 다른 사용자나 데이터베이스에 속한 쿼리에서는 이런 일이 발생할 수 없습니다.)

`queryid` 해시 값은 쿼리의 구문 분석 후 표현을 대상으로 계산되므로 그 반대도 가능합니다. 텍스트가 동일한 쿼리라도 서로 다른 `search_path` 설정과 같은 요인으로 의미가 다르면 별도의 항목으로 나타날 수 있습니다.

`pg_stat_statements`를 사용하는 쪽에서는 각 항목에 대해 쿼리 텍스트보다 더 안정적이고 신뢰할 수 있는 식별자로 `queryid`를 (아마도 `dbid` 및 `userid`와 조합하여) 사용하고 싶을 수 있습니다. 하지만 `queryid` 해시 값의 안정성에 관한 보장은 제한적이라는 점을 이해하는 것이 중요합니다. 이 식별자는 구문 분석 후 트리에서 파생되므로, 그 값은 무엇보다도 이 표현에 나타나는 내부 객체 식별자의 함수입니다. 이는 직관에 어긋나는 몇 가지 영향을 줍니다. 예를 들어 `pg_stat_statements`는 겉보기에 동일한 두 쿼리가 두 쿼리의 실행 사이에 삭제되었다가 다시 만들어진 함수를 참조하면 두 쿼리를 서로 다른 것으로 간주합니다. 반대로 쿼리 실행 사이에 테이블이 삭제되었다가 다시 만들어지면, 겉보기에 동일한 두 쿼리가 같은 것으로 간주될 수 있습니다. 하지만 그 밖에는 비슷한 쿼리에서 테이블의 별칭이 다르면 이 쿼리들은 서로 다른 것으로 간주됩니다. 해싱 과정은 머신 아키텍처와 플랫폼의 다른 측면의 차이에도 민감합니다. 더욱이 PostgreSQL의 메이저 버전 사이에서 `queryid`가 안정적일 것이라고 가정하는 것은 안전하지 않습니다.

물리적 WAL 재생을 바탕으로 하는 복제에 참여하는 두 서버는 같은 쿼리에 대해 동일한 `queryid` 값을 가질 것으로 예상할 수 있습니다. 하지만 논리적 복제 방식은 관련된 모든 세부 사항에서 복제본을 동일하게 유지한다고 약속하지 않으므로, `queryid`는 여러 논리적 복제본에 걸쳐 비용을 누적하는 데 유용한 식별자가 아닙니다. 확실하지 않으면 직접 테스트하는 것이 좋습니다.

일반적으로 인스턴스가 같은 머신 아키텍처에서 실행되고 카탈로그 메타데이터의 세부 사항이 일치한다면, `queryid` 값은 PostgreSQL의 마이너 버전 릴리스 사이에서 안정적이라고 가정할 수 있습니다. 마이너 버전 사이의 호환성은 최후의 수단으로만 깨집니다.

대표 쿼리 텍스트에서 상수를 대체하는 데 사용하는 매개변수 기호는 원래 쿼리 텍스트에서 가장 높은 `$n` 매개변수의 다음 번호부터 시작하며, 매개변수가 없었으면 `$1`부터 시작합니다. 경우에 따라 이 번호 매기기에 영향을 주는 숨겨진 매개변수 기호가 있을 수 있다는 점에 유의할 필요가 있습니다. 예를 들어 PL/pgSQL은 숨겨진 매개변수 기호를 사용하여 함수 지역 변수의 값을 쿼리에 삽입하므로, `SELECT i + 1 INTO j`와 같은 PL/pgSQL 문의 대표 텍스트는 `SELECT i + $2`와 같습니다.

대표 쿼리 텍스트는 외부 디스크 파일에 보관되며 공유 메모리를 사용하지 않습니다. 따라서 매우 긴 쿼리 텍스트도 성공적으로 저장할 수 있습니다. 하지만 긴 쿼리 텍스트가 많이 쌓이면 외부 파일이 관리할 수 없을 정도로 커질 수 있습니다. 그런 일이 발생하면 `pg_stat_statements`는 복구 방법으로 쿼리 텍스트를 버리기로 선택할 수 있으며, 그러면 `pg_stat_statements` 뷰의 모든 기존 항목은 `query` 필드가 널로 표시되지만 각 `queryid`와 연관된 통계는 보존됩니다. 이런 일이 발생하면 재발을 막기 위해 `pg_stat_statements.max`를 줄이는 것을 고려하세요.

계획 수립 통계와 실행 통계는 각각의 종료 단계에서 성공한 작업에 대해서만 갱신되므로 `plans`와 `calls`가 항상 일치할 것으로 예상되지는 않습니다. 예를 들어 문의 계획 수립은 성공했지만 실행 단계에서 실패하면 계획 수립 통계만 갱신됩니다. 캐시된 계획을 사용하여 계획 수립을 건너뛰면 실행 통계만 갱신됩니다.

## F.34.2. `pg_stat_statements_info` 뷰 {#PGSTATSTATEMENTS-PG-STAT-STATEMENTS-INFO}

`pg_stat_statements` 모듈 자체의 통계도 추적되며 `pg_stat_statements_info`라는 뷰를 통해 제공됩니다. 이 뷰에는 행이 하나만 들어 있습니다. 뷰의 열은 [표 F.24](#PGSTATSTATEMENTSINFO-COLUMNS)에 나와 있습니다.

<a id="PGSTATSTATEMENTSINFO-COLUMNS"></a>**표 F.24. `pg_stat_statements_info` 열**

| 열 타입<br>설명 |
| --- |
| `dealloc bigint`<br>`pg_stat_statements.max`보다 많은 서로 다른 문이 관찰되어 가장 적게 실행된 문에 관한 `pg_stat_statements` 항목이 할당 해제된 총횟수 |
| `stats_reset timestamp with time zone`<br>`pg_stat_statements` 뷰의 모든 통계가 마지막으로 재설정된 시각. |

## F.34.3. 함수 {#PGSTATSTATEMENTS-FUNCS}

`pg_stat_statements_reset(userid Oid, dbid Oid, queryid bigint, minmax_only boolean) returns timestamp with time zone`
:   `pg_stat_statements_reset`은 지정한 `userid`, `dbid`, `queryid`에 해당하는, `pg_stat_statements`가 지금까지 수집한 통계를 버립니다. 매개변수 가운데 지정하지 않은 것이 있으면 각각에 기본값 `0`(유효하지 않음)이 사용되며 다른 매개변수와 일치하는 통계가 재설정됩니다. 매개변수를 지정하지 않거나 지정한 모든 매개변수가 `0`(유효하지 않음)이면 모든 통계를 버립니다. `pg_stat_statements` 뷰의 모든 통계를 버리면 `pg_stat_statements_info` 뷰의 통계도 재설정합니다. `minmax_only`가 `true`이면 최소 및 최대 계획 수립 시간과 실행 시간의 값만 재설정됩니다(즉 `min_plan_time`, `max_plan_time`, `min_exec_time`, `max_exec_time` 필드). `minmax_only` 매개변수의 기본값은 `false`입니다. 마지막으로 수행된 최소/최대 재설정 시각은 `pg_stat_statements` 뷰의 `minmax_stats_since` 필드에 표시됩니다. 이 함수는 재설정 시각을 반환합니다. 해당 재설정이 실제로 수행되었으면 이 시각은 `pg_stat_statements_info` 뷰의 `stats_reset` 필드나 `pg_stat_statements` 뷰의 `minmax_stats_since` 필드에 저장됩니다. 기본적으로 이 함수는 슈퍼유저만 실행할 수 있습니다. `GRANT`를 사용하여 다른 사용자에게 접근 권한을 부여할 수 있습니다.

`pg_stat_statements(showtext boolean) returns setof record`
:   `pg_stat_statements` 뷰는 마찬가지로 `pg_stat_statements`라는 이름의 함수를 바탕으로 정의되어 있습니다. 클라이언트는 `pg_stat_statements` 함수를 직접 호출할 수 있으며, `showtext := false`를 지정하여 쿼리 텍스트를 생략할 수 있습니다(즉 뷰의 `query` 열에 해당하는 `OUT` 인수가 널을 반환합니다). 이 기능은 길이가 정해지지 않은 쿼리 텍스트를 반복해서 가져오는 오버헤드를 피하고 싶은 외부 도구를 지원하기 위한 것입니다. `pg_stat_statements` 자체가 하는 일도 그것뿐이므로, 그러한 도구는 대신 각 항목에 대해 관찰된 첫 번째 쿼리 텍스트를 직접 캐시하고 필요할 때만 쿼리 텍스트를 가져올 수 있습니다. 서버는 쿼리 텍스트를 파일에 저장하므로, 이 접근 방식은 `pg_stat_statements` 데이터를 반복해서 검사할 때 물리적 I/O를 줄일 수 있습니다.

## F.34.4. 구성 매개변수 {#PGSTATSTATEMENTS-CONFIG-PARAMS}

`pg_stat_statements.max` (`integer`)
:   `pg_stat_statements.max`는 모듈이 추적하는 문의 최대 개수(즉 `pg_stat_statements` 뷰의 최대 행 수)입니다. 그보다 많은 서로 다른 문이 관찰되면 가장 적게 실행된 문에 관한 정보를 버립니다. 그러한 정보를 버린 횟수는 `pg_stat_statements_info` 뷰에서 볼 수 있습니다. 기본값은 5000입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

`pg_stat_statements.track` (`enum`)
:   `pg_stat_statements.track`은 모듈이 어떤 문을 집계하는지 제어합니다. 최상위 문(클라이언트가 직접 실행한 문)을 추적하려면 `top`을, 중첩된 문(함수 안에서 호출된 문 등)도 추적하려면 `all`을, 문 통계 수집을 비활성화하려면 `none`을 지정하세요. 기본값은 `top`입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

`pg_stat_statements.track_utility` (`boolean`)
:   `pg_stat_statements.track_utility`는 모듈이 유틸리티 명령을 추적하는지 제어합니다. 유틸리티 명령은 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`를 제외한 모든 명령입니다. 기본값은 `on`입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

`pg_stat_statements.track_planning` (`boolean`)
:   `pg_stat_statements.track_planning`은 모듈이 계획 수립 작업과 소요 시간을 추적하는지 제어합니다. 이 매개변수를 활성화하면 눈에 띄는 성능 저하가 발생할 수 있으며, 특히 쿼리 구조가 동일한 문을 많은 동시 연결이 실행하면서 소수의 `pg_stat_statements` 항목을 갱신하려고 경쟁할 때 그렇습니다. 기본값은 `off`입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

`pg_stat_statements.save` (`boolean`)
:   `pg_stat_statements.save`는 서버를 종료했다가 시작해도 문 통계가 유지되도록 저장할지 지정합니다. `off`이면 종료할 때 통계를 저장하지 않고 서버를 시작할 때 다시 로드하지도 않습니다. 기본값은 `on`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

이 모듈에는 `pg_stat_statements.max`에 비례하는 추가 공유 메모리가 필요합니다. `pg_stat_statements.track`을 `none`으로 설정하더라도 모듈이 로드될 때마다 이 메모리가 소비된다는 점에 유의하세요.

이 매개변수들은 `postgresql.conf`에서 설정해야 합니다. 일반적인 사용 예는 다음과 같습니다.

```bash
# postgresql.conf
shared_preload_libraries = 'pg_stat_statements'

compute_query_id = on
pg_stat_statements.max = 10000
pg_stat_statements.track = all
```

## F.34.5. 출력 예 {#PGSTATSTATEMENTS-SAMPLE-OUTPUT}

```text
bench=# SELECT pg_stat_statements_reset();

$ pgbench -i bench
$ pgbench -c10 -t300 bench

bench=# \x
bench=# SELECT query, calls, total_exec_time, rows, 100.0 * shared_blks_hit /
               nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
          FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
-[ RECORD 1 ]---+--------------------------------------------------​------------------
query           | UPDATE pgbench_branches SET bbalance = bbalance + $1 WHERE bid = $2
calls           | 3000
total_exec_time | 25565.855387
rows            | 3000
hit_percent     | 100.0000000000000000
-[ RECORD 2 ]---+--------------------------------------------------​------------------
query           | UPDATE pgbench_tellers SET tbalance = tbalance + $1 WHERE tid = $2
calls           | 3000
total_exec_time | 20756.669379
rows            | 3000
hit_percent     | 100.0000000000000000
-[ RECORD 3 ]---+--------------------------------------------------​------------------
query           | copy pgbench_accounts from stdin
calls           | 1
total_exec_time | 291.865911
rows            | 100000
hit_percent     | 100.0000000000000000
-[ RECORD 4 ]---+--------------------------------------------------​------------------
query           | UPDATE pgbench_accounts SET abalance = abalance + $1 WHERE aid = $2
calls           | 3000
total_exec_time | 271.232977
rows            | 3000
hit_percent     | 98.8454011741682975
-[ RECORD 5 ]---+--------------------------------------------------​------------------
query           | alter table pgbench_accounts add primary key (aid)
calls           | 1
total_exec_time | 160.588563
rows            | 0
hit_percent     | 100.0000000000000000


bench=# SELECT pg_stat_statements_reset(0,0,s.queryid) FROM pg_stat_statements AS s
            WHERE s.query = 'UPDATE pgbench_branches SET bbalance = bbalance + $1 WHERE bid = $2';

bench=# SELECT query, calls, total_exec_time, rows, 100.0 * shared_blks_hit /
               nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
          FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
-[ RECORD 1 ]---+--------------------------------------------------​------------------
query           | UPDATE pgbench_tellers SET tbalance = tbalance + $1 WHERE tid = $2
calls           | 3000
total_exec_time | 20756.669379
rows            | 3000
hit_percent     | 100.0000000000000000
-[ RECORD 2 ]---+--------------------------------------------------​------------------
query           | copy pgbench_accounts from stdin
calls           | 1
total_exec_time | 291.865911
rows            | 100000
hit_percent     | 100.0000000000000000
-[ RECORD 3 ]---+--------------------------------------------------​------------------
query           | UPDATE pgbench_accounts SET abalance = abalance + $1 WHERE aid = $2
calls           | 3000
total_exec_time | 271.232977
rows            | 3000
hit_percent     | 98.8454011741682975
-[ RECORD 4 ]---+--------------------------------------------------​------------------
query           | alter table pgbench_accounts add primary key (aid)
calls           | 1
total_exec_time | 160.588563
rows            | 0
hit_percent     | 100.0000000000000000
-[ RECORD 5 ]---+--------------------------------------------------​------------------
query           | vacuum analyze pgbench_accounts
calls           | 1
total_exec_time | 136.448116
rows            | 0
hit_percent     | 99.9201915403032721

bench=# SELECT pg_stat_statements_reset(0,0,0);

bench=# SELECT query, calls, total_exec_time, rows, 100.0 * shared_blks_hit /
               nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
          FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
-[ RECORD 1 ]---+--------------------------------------------------​---------------------------
query           | SELECT pg_stat_statements_reset(0,0,0)
calls           | 1
total_exec_time | 0.189497
rows            | 1
hit_percent     |
-[ RECORD 2 ]---+--------------------------------------------------​---------------------------
query           | SELECT query, calls, total_exec_time, rows, $1 * shared_blks_hit /          +
                |                nullif(shared_blks_hit + shared_blks_read, $2) AS hit_percent+
                |           FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT $3
calls           | 0
total_exec_time | 0
rows            | 0
hit_percent     |
```

## F.34.6. 저자 {#PGSTATSTATEMENTS-AUTHORS}

Takahiro Itagaki [itagaki.takahiro@oss.ntt.co.jp](mailto:itagaki.takahiro@oss.ntt.co.jp). 쿼리 정규화는 Peter Geoghegan [peter@2ndquadrant.com](mailto:peter@2ndquadrant.com)이 추가했습니다.
