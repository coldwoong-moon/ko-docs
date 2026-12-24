<!-- 원문: https://www.postgresql.org/docs/19/sql-alterstatistics.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER STATISTICS {#SQL-ALTERSTATISTICS}

ALTER STATISTICS: 확장 통계 객체의 정의를 변경합니다

## 개요

```text
ALTER STATISTICS name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER STATISTICS name RENAME TO new_name
ALTER STATISTICS name SET SCHEMA new_schema
ALTER STATISTICS name SET STATISTICS { new_target | DEFAULT }
```

## 설명

`ALTER STATISTICS`는 기존 확장 통계 객체의 매개변수를 변경합니다. `ALTER STATISTICS` 명령에서 명시적으로 설정하지 않은 매개변수는 이전 설정을 유지합니다.

`ALTER STATISTICS`를 사용하려면 통계 객체를 소유해야 합니다. 통계 객체의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 통계 객체의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 통계 객체를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 통계 객체의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   변경할 통계 객체의 이름(선택적으로 스키마로 한정)입니다.

`new_owner`
:   통계 객체의 새 소유자의 사용자 이름입니다.

`new_name`
:   통계 객체의 새 이름입니다.

`new_schema`
:   통계 객체의 새 스키마입니다.

`new_target`
:   이후의 [`ANALYZE`](sql-analyze.md) 작업에 대한 이 통계 객체의 통계 수집 목표입니다. 목표는 0에서 10000까지의 범위로 설정할 수 있습니다. 시스템 기본 통계 목표([default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET))를 사용하도록 되돌리려면 `DEFAULT`로 설정하세요. (-1 값으로 설정하는 것은 같은 결과를 얻는 구식 표기법입니다.) PostgreSQL 쿼리 플래너의 통계 사용에 관한 자세한 정보는 [14.2절](planner-stats.md)을 참고하세요.

## 호환성

SQL 표준에는 `ALTER STATISTICS` 명령이 없습니다.

## 함께 보기

-   [CREATE STATISTICS](sql-createstatistics.md)
-   [DROP STATISTICS](sql-dropstatistics.md)
