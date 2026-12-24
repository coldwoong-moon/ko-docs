<!-- 원문: https://www.postgresql.org/docs/19/sql-altereventtrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER EVENT TRIGGER {#SQL-ALTEREVENTTRIGGER}

ALTER EVENT TRIGGER: 이벤트 트리거의 정의를 변경합니다

## 개요

```text
ALTER EVENT TRIGGER name DISABLE
ALTER EVENT TRIGGER name ENABLE [ REPLICA | ALWAYS ]
ALTER EVENT TRIGGER name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER EVENT TRIGGER name RENAME TO new_name
```

## 설명

`ALTER EVENT TRIGGER`는 기존 이벤트 트리거의 속성을 변경합니다.

이벤트 트리거를 변경하려면 슈퍼유저여야 합니다.

## 매개변수

`name`
:   변경할 기존 트리거의 이름입니다.

`new_owner`
:   이벤트 트리거의 새 소유자의 사용자 이름입니다.

`new_name`
:   이벤트 트리거의 새 이름입니다.

`DISABLE`/`ENABLE [ REPLICA | ALWAYS ]`
:   이 형식들은 이벤트 트리거의 실행을 구성합니다. 비활성화된 트리거는 여전히 시스템에 알려져 있지만, 트리거하는 이벤트가 발생해도 실행되지 않습니다. [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE)도 참고하세요.

## 호환성 {#SQL-ALTERVENTTRIGGER-COMPATIBILITY}

SQL 표준에는 `ALTER EVENT TRIGGER` 문이 없습니다.

## 함께 보기

-   [CREATE EVENT TRIGGER](sql-createeventtrigger.md)
-   [DROP EVENT TRIGGER](sql-dropeventtrigger.md)
