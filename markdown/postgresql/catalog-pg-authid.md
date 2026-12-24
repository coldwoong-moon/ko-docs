<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-authid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.8. `pg_authid` {#CATALOG-PG-AUTHID}

`pg_authid` 카탈로그에는 데이터베이스 권한 부여 식별자(역할)에 대한 정보가 들어 있습니다. 역할은 "사용자"와 "그룹"의 개념을 포괄합니다. 사용자는 본질적으로 `rolcanlogin` 플래그가 설정된 역할일 뿐입니다. (`rolcanlogin`이 있든 없든) 모든 역할은 다른 역할을 멤버로 가질 수 있습니다. [`pg_auth_members`](catalog-pg-auth-members.md)를 참고하세요.

이 카탈로그에는 비밀번호가 들어 있으므로 공개적으로 읽을 수 있어서는 안 됩니다. [`pg_roles`](view-pg-roles.md)는 비밀번호 필드를 비워 두는, 공개적으로 읽을 수 있는 `pg_authid`에 대한 뷰입니다.

[21장](user-manag.md)에 사용자와 권한 관리에 대한 자세한 정보가 있습니다.

사용자 식별 정보는 클러스터 전체에 적용되므로 `pg_authid`는 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_authid` 사본이 하나만 있습니다.

**표 52.8. `pg_authid` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `rolname name`<br>역할 이름입니다 |
| `rolsuper bool`<br>역할에 슈퍼유저 권한이 있습니다 |
| `rolinherit bool`<br>역할이 자신이 멤버로 속한 역할의 권한을 자동으로 상속합니다 |
| `rolcreaterole bool`<br>역할이 다른 역할을 더 생성할 수 있습니다 |
| `rolcreatedb bool`<br>역할이 데이터베이스를 생성할 수 있습니다 |
| `rolcanlogin bool`<br>역할이 로그인할 수 있습니다. 즉 이 역할을 최초 세션 권한 부여 식별자로 지정할 수 있습니다. |
| `rolreplication bool`<br>역할이 복제 역할입니다. 복제 역할은 복제 연결을 시작하고 복제 슬롯을 생성하거나 삭제할 수 있습니다. |
| `rolbypassrls bool`<br>역할이 모든 행 수준 보안 정책을 우회합니다. 자세한 정보는 [5.10절](ddl-rowsecurity.md)을 참고하세요. |
| `rolconnlimit int4`<br>로그인할 수 있는 역할의 경우, 이 역할이 만들 수 있는 최대 동시 연결 수를 설정합니다. -1은 제한이 없음을 의미합니다. |
| `rolpassword text`<br>암호화된 비밀번호이며, 없으면 null입니다. 형식은 사용된 암호화 방식에 따라 다릅니다. |
| `rolvaliduntil timestamptz`<br>비밀번호 만료 시각입니다(비밀번호 인증에만 사용됨). 만료가 없으면 null입니다 |

MD5로 암호화된 비밀번호의 경우 `rolpassword` 열은 문자열 `md5`로 시작하고 그 뒤에 32자의 16진수 MD5 해시가 이어집니다. MD5 해시는 사용자의 비밀번호에 사용자 이름을 이어 붙인 것에 대한 것입니다. 예를 들어 사용자 `joe`의 비밀번호가 `xyzzy`이면 PostgreSQL은 `xyzzyjoe`의 md5 해시를 저장합니다.

!!! warning "Warning"

    MD5로 암호화된 비밀번호 지원은 더 이상 사용되지 않으며(deprecated) 향후 PostgreSQL 릴리스에서 제거될 예정입니다. 다른 비밀번호 타입으로 이전하는 방법에 대한 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

비밀번호가 SCRAM-SHA-256으로 암호화되어 있으면 형식은 다음과 같습니다.

```text
SCRAM-SHA-256$<iteration count>:<salt>$<StoredKey>:<ServerKey>
```

여기서 `salt`, `StoredKey`, `ServerKey`는 Base64로 인코딩된 형식입니다. 이 형식은 [RFC 5803](https://datatracker.ietf.org/doc/html/rfc5803)에 지정된 것과 같습니다.
