<!-- 원문: https://www.postgresql.org/docs/19/sql-drop-owned.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP OWNED {#SQL-DROP-OWNED}

DROP OWNED: 데이터베이스 역할이 소유한 데이터베이스 객체를 제거합니다

## 개요

```text
DROP OWNED BY { name | CURRENT_ROLE | CURRENT_USER | SESSION_USER } [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP OWNED`는 현재 데이터베이스에서 지정한 역할 가운데 하나가 소유한 모든 객체를 삭제합니다. 현재 데이터베이스에 있는 객체나 공유 객체(데이터베이스, 테이블스페이스, 구성 매개변수)에 대해 해당 역할에 부여된 모든 권한도 회수합니다.

## 매개변수

`name`
:   객체를 삭제하고 권한을 회수할 역할의 이름입니다.

`CASCADE`
:   영향을 받는 객체에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   영향을 받는 객체 가운데 하나에 의존하는 다른 데이터베이스 객체가 있으면 역할이 소유한 객체의 삭제를 거부합니다. 이것이 기본값입니다.

## 참고

`DROP OWNED`는 하나 이상의 역할을 제거할 준비를 하는 데 자주 사용됩니다. `DROP OWNED`는 현재 데이터베이스에 있는 객체에만 영향을 주므로, 보통 제거할 역할이 소유한 객체가 들어 있는 각 데이터베이스에서 이 명령을 실행해야 합니다.

`CASCADE` 옵션을 사용하면 명령이 다른 사용자가 소유한 객체로 재귀할 수 있습니다.

[`REASSIGN OWNED`](sql-reassign-owned.md) 명령은 하나 이상의 역할이 소유한 모든 데이터베이스 객체의 소유권을 다시 할당하는 대안입니다. 하지만 `REASSIGN OWNED`는 다른 객체에 대한 권한은 처리하지 않습니다.

역할이 소유한 데이터베이스와 테이블스페이스는 제거되지 않습니다.

추가 논의는 [21.4절](role-removal.md)을 참고하세요.

## 호환성

`DROP OWNED` 명령은 PostgreSQL 확장입니다.

## 함께 보기

-   [REASSIGN OWNED](sql-reassign-owned.md)
-   [DROP ROLE](sql-droprole.md)
