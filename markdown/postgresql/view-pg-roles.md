<!-- 원문: https://www.postgresql.org/docs/19/view-pg-roles.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.23. `pg_roles` {#VIEW-PG-ROLES}

`pg_roles` 뷰는 데이터베이스 역할에 관한 정보에 접근할 수 있게 해 줍니다. 이는 비밀번호 필드를 가린, [`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html)의 공개적으로 읽을 수 있는 뷰일 뿐입니다.

**표 53.23. `pg_roles` 열**

| 열 타입<br>설명 |
| --- |
| `rolname name`<br>역할 이름입니다 |
| `rolsuper bool`<br>역할에 슈퍼유저 권한이 있습니다 |
| `rolinherit bool`<br>역할이 자신이 멤버로 속한 역할의 권한을 자동으로 상속합니다 |
| `rolcreaterole bool`<br>역할이 다른 역할을 더 생성할 수 있습니다 |
| `rolcreatedb bool`<br>역할이 데이터베이스를 생성할 수 있습니다 |
| `rolcanlogin bool`<br>역할이 로그인할 수 있습니다. 즉 이 역할을 초기 세션 권한 부여 식별자로 지정할 수 있습니다 |
| `rolreplication bool`<br>역할이 복제 역할입니다. 복제 역할은 복제 연결을 시작하고 복제 슬롯을 생성하거나 삭제할 수 있습니다. |
| `rolconnlimit int4`<br>로그인할 수 있는 역할의 경우, 이 역할이 만들 수 있는 최대 동시 연결 수를 설정합니다. -1은 제한이 없음을 의미합니다. |
| `rolpassword text`<br>비밀번호가 아닙니다(항상 `********`로 읽힘) |
| `rolvaliduntil timestamptz`<br>비밀번호 만료 시각입니다(비밀번호 인증에만 사용됨). 만료가 없으면 null입니다 |
| `rolbypassrls bool`<br>역할이 모든 행 수준 보안 정책을 우회합니다. 자세한 정보는 [5.10절](ddl-rowsecurity.md)을 참고하세요. |
| `rolconfig text[]`<br>런타임 구성 변수에 대한 역할별 기본값입니다 |
| `oid oid` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>역할의 ID입니다 |
