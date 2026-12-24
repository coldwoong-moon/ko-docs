<!-- 원문: https://www.postgresql.org/docs/19/sql-dropeventtrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP EVENT TRIGGER {#SQL-DROPEVENTTRIGGER}

DROP EVENT TRIGGER: 이벤트 트리거를 제거합니다

## 개요

```text
DROP EVENT TRIGGER [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP EVENT TRIGGER`는 기존 이벤트 트리거를 제거합니다. 이 명령을 실행하려면 현재 사용자가 이벤트 트리거의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   이벤트 트리거가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 이벤트 트리거의 이름입니다.

`CASCADE`
:   트리거에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 트리거의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPEVENTTRIGGER-EXAMPLES}

트리거 `snitch`를 파괴하려면 다음과 같이 합니다.

```sql
DROP EVENT TRIGGER snitch;
```

## 호환성 {#SQL-DROPEVENTTRIGGER-COMPATIBILITY}

SQL 표준에는 `DROP EVENT TRIGGER` 문이 없습니다.

## 함께 보기

-   [CREATE EVENT TRIGGER](sql-createeventtrigger.md)
-   [ALTER EVENT TRIGGER](sql-altereventtrigger.md)
