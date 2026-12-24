<!-- 원문: https://www.postgresql.org/docs/19/sql-set-role.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET ROLE {#SQL-SET-ROLE}

SET ROLE: 현재 세션의 현재 사용자 식별자를 설정합니다

## 개요

```text
SET [ SESSION | LOCAL ] ROLE role_name
SET [ SESSION | LOCAL ] ROLE NONE
RESET ROLE
```

## 설명

이 명령은 현재 SQL 세션의 현재 사용자 식별자를 `role_name`으로 설정합니다. 역할 이름은 식별자나 문자열 리터럴로 쓸 수 있습니다. `SET ROLE` 후에는 이름을 지정한 역할이 원래 로그인한 역할인 것처럼 SQL 명령에 대한 권한 검사가 수행됩니다. `SET ROLE`과 `SET SESSION AUTHORIZATION`은 예외라는 점에 유의하세요. 이 명령들에 대한 권한 검사는 각각 현재 세션 사용자와 초기 세션 사용자(*인증된 사용자*)를 계속 사용합니다.

현재 세션 사용자는 직접 또는 `SET` 옵션이 있는 멤버십 체인을 통해 간접적으로, 지정한 `role_name`에 대한 `SET` 옵션을 가지고 있어야 합니다. (세션 사용자가 슈퍼유저이면 모든 역할을 선택할 수 있습니다.)

`SESSION`과 `LOCAL` 수식자는 일반 [`SET`](sql-set.md) 명령에서와 똑같이 동작합니다.

`SET ROLE NONE`은 현재 사용자 식별자를 `session_user`가 반환하는 현재 세션 사용자 식별자로 설정합니다. `RESET ROLE`은 [명령줄 옵션](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNECT-OPTIONS), [`ALTER ROLE`](sql-alterrole.md), [`ALTER DATABASE`](sql-alterdatabase.md)로 지정한 연결 시점 설정이 존재하면 현재 사용자 식별자를 그 설정으로 설정합니다. 그러지 않으면 `RESET ROLE`은 현재 사용자 식별자를 현재 세션 사용자 식별자로 설정합니다. 이 형태들은 모든 사용자가 실행할 수 있습니다.

## 참고

이 명령을 사용하면 권한을 추가하거나 제한할 수 있습니다. 세션 사용자 역할이 `WITH INHERIT TRUE`로 멤버십을 부여받았으면, 자동으로 그러한 모든 역할의 모든 권한을 갖습니다. 이 경우 `SET ROLE`은 사실상 대상 역할이 직접 가지고 있거나 상속하는 권한을 제외한 모든 권한을 버립니다. 반면 세션 사용자 역할이 `WITH INHERIT FALSE`로 멤버십을 부여받았으면, 기본적으로 부여된 역할의 권한을 사용할 수 없습니다. 하지만 역할이 `WITH SET TRUE`로 부여되었으면, 세션 사용자는 `SET ROLE`을 사용하여 세션 사용자에게 직접 할당된 권한을 버리고 대신 이름을 지정한 역할이 사용할 수 있는 권한을 얻을 수 있습니다. 역할이 `WITH INHERIT FALSE, SET FALSE`로 부여되었으면, `SET ROLE`을 사용하든 사용하지 않든 그 역할의 권한을 행사할 수 없습니다.

`SET ROLE`의 효과는 [`SET SESSION AUTHORIZATION`](sql-set-session-authorization.md)과 비슷하지만 관련된 권한 검사는 상당히 다릅니다. 또한 `SET SESSION AUTHORIZATION`은 이후의 `SET ROLE` 명령에 허용되는 역할을 결정하는 반면, `SET ROLE`로 역할을 변경해도 이후의 `SET ROLE`에 허용되는 역할 집합은 변경되지 않습니다.

`SET ROLE`은 역할의 [`ALTER ROLE`](sql-alterrole.md) 설정으로 지정된 세션 변수를 처리하지 않습니다. 이는 로그인할 때만 일어납니다.

`SET ROLE`은 `SECURITY DEFINER` 함수 안에서 사용할 수 없습니다.

## 예제

```text
SELECT SESSION_USER, CURRENT_USER;

 session_user | current_user
--------------+--------------
 peter        | peter

SET ROLE 'paul';

SELECT SESSION_USER, CURRENT_USER;

 session_user | current_user
--------------+--------------
 peter        | paul
```

## 호환성

PostgreSQL은 식별자 구문(`"rolename"`)을 허용하지만, SQL 표준은 역할 이름을 문자열 리터럴로 써야 한다고 요구합니다. SQL은 트랜잭션 중에 이 명령을 허용하지 않지만, PostgreSQL은 그럴 이유가 없으므로 이러한 제한을 두지 않습니다. `SESSION`과 `LOCAL` 수식자는 `RESET` 구문과 마찬가지로 PostgreSQL 확장입니다.

## 함께 보기

-   [SET SESSION AUTHORIZATION](sql-set-session-authorization.md)
