<!-- 원문: https://www.postgresql.org/docs/19/sql-reassign-owned.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# REASSIGN OWNED {#SQL-REASSIGN-OWNED}

REASSIGN OWNED: 데이터베이스 역할이 소유한 데이터베이스 객체의 소유권을 변경합니다

## 개요

```text
REASSIGN OWNED BY { old_role | CURRENT_ROLE | CURRENT_USER | SESSION_USER } [, ...]
               TO { new_role | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
```

## 설명

`REASSIGN OWNED`는 `old_roles` 가운데 하나가 소유한 데이터베이스 객체의 소유권을 `new_role`로 변경하도록 시스템에 지시합니다.

## 매개변수

`old_role`
:   역할의 이름입니다. 현재 데이터베이스에서 이 역할이 소유한 모든 객체와, 이 역할이 소유한 모든 공유 객체(데이터베이스, 테이블스페이스)의 소유권이 `new_role`로 다시 할당됩니다. 구독은 공유 카탈로그에 저장되지만 특정 데이터베이스에 속하며, 그 데이터베이스에서 `REASSIGN OWNED`를 실행할 때만 다시 할당됩니다.

`new_role`
:   영향을 받는 객체의 새 소유자가 될 역할의 이름입니다.

## 참고

`REASSIGN OWNED`는 하나 이상의 역할을 제거할 준비를 하는 데 자주 사용됩니다. `REASSIGN OWNED`는 다른 데이터베이스에 있는 객체에 영향을 주지 않으므로, 보통 제거할 역할이 소유한 객체가 들어 있는 각 데이터베이스에서 이 명령을 실행해야 합니다.

개별 `ALTER ... OWNER TO`에 필요한 모든 권한이 있어야 합니다. `ALTER TABLE ... OWNER TO`, `ALTER TYPE ... OWNER TO` 및 그 밖의 릴레이션과 타입의 소유권 변경과 달리, 이 명령에서는 대상 역할에 객체가 들어 있는 스키마에 대한 `CREATE` 권한이 필요하지 않습니다.

[`DROP OWNED`](sql-drop-owned.md) 명령은 하나 이상의 역할이 소유한 모든 데이터베이스 객체를 단순히 삭제하는 대안입니다.

`REASSIGN OWNED` 명령은 `old_roles`가 소유하지 않은 객체에 대해 `old_roles`에 부여된 권한에 영향을 주지 않습니다. 마찬가지로 `ALTER DEFAULT PRIVILEGES`로 만든 기본 권한에도 영향을 주지 않습니다. 그러한 권한을 회수하려면 `DROP OWNED`를 사용하세요.

추가 논의는 [21.4절](role-removal.md)을 참고하세요.

## 호환성

`REASSIGN OWNED` 명령은 PostgreSQL 확장입니다.

## 함께 보기

-   [DROP OWNED](sql-drop-owned.md)
-   [DROP ROLE](sql-droprole.md)
-   [ALTER DATABASE](sql-alterdatabase.md)
