<!-- 원문: https://www.postgresql.org/docs/19/sql-set-session-authorization.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET SESSION AUTHORIZATION {#SQL-SET-SESSION-AUTHORIZATION}

SET SESSION AUTHORIZATION: 현재 세션의 세션 사용자 식별자와 현재 사용자 식별자를 설정합니다

## 개요

```text
SET [ SESSION | LOCAL ] SESSION AUTHORIZATION user_name
SET [ SESSION | LOCAL ] SESSION AUTHORIZATION DEFAULT
RESET SESSION AUTHORIZATION
```

## 설명

이 명령은 현재 SQL 세션의 세션 사용자 식별자와 현재 사용자 식별자를 `user_name`으로 설정합니다. 사용자 이름은 식별자나 문자열 리터럴로 쓸 수 있습니다. 이 명령을 사용하면 예를 들어 일시적으로 권한이 없는 사용자가 되었다가 나중에 다시 슈퍼유저로 돌아갈 수 있습니다.

세션 사용자 식별자는 처음에 클라이언트가 제공한 (인증되었을 수 있는) 사용자 이름으로 설정됩니다. 현재 사용자 식별자는 보통 세션 사용자 식별자와 같지만, `SECURITY DEFINER` 함수와 비슷한 메커니즘의 컨텍스트에서 일시적으로 바뀔 수 있습니다. [`SET ROLE`](sql-set-role.md)로 변경할 수도 있습니다. 현재 사용자 식별자는 권한 검사와 관련이 있습니다.

세션 사용자 식별자는 초기 세션 사용자(*인증된 사용자*)가 슈퍼유저 권한을 가지고 있는 경우에만 변경할 수 있습니다. 그렇지 않으면 명령은 인증된 사용자 이름을 지정한 경우에만 받아들여집니다.

`SESSION`과 `LOCAL` 수식자는 일반 [`SET`](sql-set.md) 명령에서와 똑같이 동작합니다.

`DEFAULT`와 `RESET` 형식은 세션 사용자 식별자와 현재 사용자 식별자를 원래 인증된 사용자 이름으로 재설정합니다. 이 형식은 모든 사용자가 실행할 수 있습니다.

## 참고

`SET SESSION AUTHORIZATION`은 `SECURITY DEFINER` 함수 안에서 사용할 수 없습니다.

## 예제

```text
SELECT SESSION_USER, CURRENT_USER;

 session_user | current_user
--------------+--------------
 peter        | peter

SET SESSION AUTHORIZATION 'paul';

SELECT SESSION_USER, CURRENT_USER;

 session_user | current_user
--------------+--------------
 paul         | paul
```

## 호환성

SQL 표준에서는 리터럴 `user_name` 자리에 다른 몇 가지 표현식을 쓸 수 있지만, 이 옵션들은 실제로는 중요하지 않습니다. PostgreSQL은 SQL이 허용하지 않는 식별자 구문(`"username"`)을 허용합니다. SQL은 트랜잭션 중에 이 명령을 허용하지 않지만, PostgreSQL은 그럴 이유가 없으므로 이런 제한을 두지 않습니다. `SESSION`과 `LOCAL` 수식어는 `RESET` 구문과 마찬가지로 PostgreSQL 확장입니다.

이 명령을 실행하는 데 필요한 권한은 표준에서 구현이 정의하도록 남겨 두었습니다.

## 함께 보기

-   [SET ROLE](sql-set-role.md)
