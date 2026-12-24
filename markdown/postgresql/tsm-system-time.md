<!-- 원문: https://www.postgresql.org/docs/19/tsm-system-time.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.49. tsm_system_time: `TABLESAMPLE`을 위한 `SYSTEM_TIME` 샘플링 메서드 {#TSM-SYSTEM-TIME}

`tsm_system_time` 모듈은 [`SELECT`](sql-select.md) 명령의 `TABLESAMPLE` 절에서 사용할 수 있는 테이블 샘플링 메서드 `SYSTEM_TIME`을 제공합니다.

이 테이블 샘플링 메서드는 테이블을 읽는 데 쓸 최대 시간(밀리초)인 부동소수점 인수 하나를 받습니다. 이렇게 하면 샘플의 크기를 예측하기 어려워지는 대신 쿼리에 걸리는 시간을 직접 제어할 수 있습니다. 전체 테이블을 먼저 다 읽지 않는 한, 결과 샘플에는 지정한 시간 안에 읽을 수 있었던 만큼의 행이 들어 있습니다.

내장 `SYSTEM` 샘플링 메서드와 마찬가지로 `SYSTEM_TIME`은 블록 수준 샘플링을 수행하므로, 샘플은 완전히 무작위가 아니며 특히 적은 수의 행만 선택되면 군집 효과의 영향을 받을 수 있습니다.

`SYSTEM_TIME`은 `REPEATABLE` 절을 지원하지 않습니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.49.1. 예제 {#TSM-SYSTEM-TIME-EXAMPLES}

다음은 `SYSTEM_TIME`으로 테이블의 샘플을 선택하는 예입니다. 먼저 확장을 설치합니다.

```sql
CREATE EXTENSION tsm_system_time;
```

그러면 `SELECT` 명령에서 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM my_table TABLESAMPLE SYSTEM_TIME(1000);
```

이 명령은 1초(1000밀리초) 동안 읽을 수 있는 만큼 큰 `my_table`의 샘플을 반환합니다. 물론 전체 테이블을 1초 안에 읽을 수 있으면 모든 행이 반환됩니다.
