<!-- 원문: https://www.postgresql.org/docs/19/tsm-system-rows.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.48. tsm_system_rows: `TABLESAMPLE`을 위한 `SYSTEM_ROWS` 샘플링 메서드 {#TSM-SYSTEM-ROWS}

`tsm_system_rows` 모듈은 [`SELECT`](sql-select.md) 명령의 `TABLESAMPLE` 절에서 사용할 수 있는 테이블 샘플링 메서드 `SYSTEM_ROWS`를 제공합니다.

이 테이블 샘플링 메서드는 읽을 최대 행 수인 정수 인수 하나를 받습니다. 결과 샘플에는 항상 정확히 그 수만큼의 행이 들어 있습니다. 다만 테이블에 충분한 행이 없으면 전체 테이블이 선택됩니다.

내장 `SYSTEM` 샘플링 메서드와 마찬가지로 `SYSTEM_ROWS`는 블록 수준 샘플링을 수행하므로, 샘플은 완전히 무작위가 아니며 특히 적은 수의 행만 요청하면 군집 효과의 영향을 받을 수 있습니다.

`SYSTEM_ROWS`는 `REPEATABLE` 절을 지원하지 않습니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.48.1. 예제 {#TSM-SYSTEM-ROWS-EXAMPLES}

다음은 `SYSTEM_ROWS`로 테이블의 샘플을 선택하는 예입니다. 먼저 확장을 설치합니다.

```sql
CREATE EXTENSION tsm_system_rows;
```

그러면 `SELECT` 명령에서 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM my_table TABLESAMPLE SYSTEM_ROWS(100);
```

이 명령은 테이블 `my_table`에서 100개 행의 샘플을 반환합니다(다만 테이블에 보이는 행이 100개가 없으면 모든 행이 반환됩니다).
