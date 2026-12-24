<!-- 원문: https://www.postgresql.org/docs/19/sql-droprole.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP ROLE {#SQL-DROPROLE}

DROP ROLE: 데이터베이스 역할을 제거합니다

## 개요

```text
DROP ROLE [ IF EXISTS ] name [, ...]
```

## 설명

`DROP ROLE`은 지정한 역할을 제거합니다. 슈퍼유저 역할을 삭제하려면 자신이 슈퍼유저여야 합니다. 슈퍼유저가 아닌 역할을 삭제하려면 `CREATEROLE` 권한이 있고 그 역할에 대한 `ADMIN OPTION`을 부여받았어야 합니다.

역할이 클러스터의 어떤 데이터베이스에서든 여전히 참조되고 있으면 제거할 수 없으며, 그런 경우 오류가 발생합니다. 역할을 삭제하기 전에 역할이 소유한 모든 객체를 삭제하고(또는 소유권을 다시 할당하고) 다른 객체에 대해 역할에 부여된 모든 권한을 회수해야 합니다. 이 목적에는 [`REASSIGN OWNED`](sql-reassign-owned.md)와 [`DROP OWNED`](sql-drop-owned.md) 명령이 유용할 수 있습니다. 추가 논의는 [21.4절](role-removal.md)을 참고하세요.

하지만 역할과 관련된 역할 멤버십을 제거할 필요는 없습니다. `DROP ROLE`은 다른 역할에 대한 대상 역할의 모든 멤버십과 대상 역할에 대한 다른 역할의 모든 멤버십을 자동으로 회수합니다. 다른 역할은 삭제되지 않으며 그 밖의 영향도 받지 않습니다.

## 매개변수

`IF EXISTS`
:   역할이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 역할의 이름입니다.

## 참고

PostgreSQL에는 이 명령과 같은 기능을 하지만(실제로 이 명령을 호출합니다) 명령 셸에서 실행할 수 있는 프로그램 [dropuser](app-dropuser.md)가 포함되어 있습니다.

## 예제

역할을 삭제하려면 다음과 같이 합니다.

```sql
DROP ROLE jonathan;
```

## 호환성

SQL 표준은 `DROP ROLE`을 정의하지만 한 번에 역할 하나만 삭제할 수 있게 하며, PostgreSQL이 사용하는 것과 다른 권한 요구 사항을 지정합니다.

## 함께 보기

-   [CREATE ROLE](sql-createrole.md)
-   [ALTER ROLE](sql-alterrole.md)
-   [SET ROLE](sql-set-role.md)
