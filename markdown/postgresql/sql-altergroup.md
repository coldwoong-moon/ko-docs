<!-- 원문: https://www.postgresql.org/docs/19/sql-altergroup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER GROUP {#SQL-ALTERGROUP}

ALTER GROUP: 역할 이름이나 멤버십을 변경합니다

## 개요

```text
ALTER GROUP role_specification ADD USER user_name [, ... ]
ALTER GROUP role_specification DROP USER user_name [, ... ]

where role_specification can be:

    role_name
  | CURRENT_ROLE
  | CURRENT_USER
  | SESSION_USER

ALTER GROUP group_name RENAME TO new_name
```

## 설명

`ALTER GROUP`은 사용자 그룹의 속성을 변경합니다. 그룹(그리고 사용자)은 더 일반적인 개념인 역할로 대체되었으므로, 이는 이전 버전과의 호환성을 위해 여전히 허용되기는 하지만 더 이상 쓰지 않는 명령입니다.

처음 두 변형은 사용자를 그룹에 추가하거나 그룹에서 제거합니다. (이 목적에서는 어떤 역할이든 "사용자"나 "그룹"의 역할을 할 수 있습니다.) 이 변형들은 "그룹"으로 지정한 역할의 멤버십을 부여하거나 취소하는 것과 사실상 동등하므로, 이 작업에는 [`GRANT`](sql-grant.md)나 [`REVOKE`](sql-revoke.md)를 사용하는 것이 좋습니다. `GRANT`와 `REVOKE`에는 `ADMIN OPTION`을 부여하고 취소하는 기능이나 부여자를 지정하는 기능과 같이 이 명령에서는 사용할 수 없는 추가 옵션이 있다는 점에 유의하세요.

세 번째 변형은 그룹의 이름을 변경합니다. 이는 [`ALTER ROLE`](sql-alterrole.md)로 역할의 이름을 바꾸는 것과 정확히 동등합니다.

## 매개변수

`group_name`
:   수정할 그룹(역할)의 이름입니다.

`user_name`
:   그룹에 추가하거나 그룹에서 제거할 사용자(역할)입니다. 사용자는 이미 존재해야 합니다. `ALTER GROUP`은 사용자를 만들거나 삭제하지 않습니다.

`new_name`
:   그룹의 새 이름입니다.

## 예제

그룹에 사용자를 추가하려면 다음과 같이 합니다.

```sql
ALTER GROUP staff ADD USER karl, john;
```

그룹에서 사용자를 제거하려면 다음과 같이 합니다.

```sql
ALTER GROUP workers DROP USER beth;
```

## 호환성

SQL 표준에는 `ALTER GROUP` 문이 없습니다.

## 함께 보기

-   [GRANT](sql-grant.md)
-   [REVOKE](sql-revoke.md)
-   [ALTER ROLE](sql-alterrole.md)
