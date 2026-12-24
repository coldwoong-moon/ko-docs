<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-collation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.12. `pg_collation` {#CATALOG-PG-COLLATION}

`pg_collation` 카탈로그는 사용할 수 있는 콜레이션을 설명합니다. 콜레이션은 본질적으로 SQL 이름에서 운영 체제 로케일 범주로의 매핑입니다. 자세한 내용은 [23.2절](collation.md)을 참고하세요.

**표 52.12. `pg_collation` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `collname name`<br>콜레이션 이름입니다(네임스페이스와 인코딩별로 고유) |
| `collnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 콜레이션이 들어 있는 네임스페이스의 OID입니다 |
| `collowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>콜레이션의 소유자입니다 |
| `collprovider char`<br>콜레이션 제공자입니다. `d` = 데이터베이스 기본값, `b` = 내장, `c` = libc, `i` = icu입니다 |
| `collisdeterministic bool`<br>콜레이션이 결정적인지 여부입니다 |
| `collencoding int4`<br>콜레이션을 적용할 수 있는 인코딩이며, 모든 인코딩에서 동작하면 -1입니다 |
| `collcollate text`<br>이 콜레이션 객체의 `LC_COLLATE`입니다. 제공자가 `libc`가 아니면 `collcollate`는 `NULL`이고 대신 `colllocale`을 사용합니다. |
| `collctype text`<br>이 콜레이션 객체의 `LC_CTYPE`입니다. 제공자가 `libc`가 아니면 `collctype`은 `NULL`이고 대신 `colllocale`을 사용합니다. |
| `colllocale text`<br>이 콜레이션 객체의 콜레이션 제공자 로케일 이름입니다. 제공자가 `libc`이면 `colllocale`은 `NULL`이고 대신 `collcollate`와 `collctype`을 사용합니다. |
| `collicurules text`<br>이 콜레이션 객체의 ICU 콜레이션 규칙입니다 |
| `collversion text`<br>콜레이션의 제공자별 버전입니다. 콜레이션을 생성할 때 기록되며, 데이터 손상으로 이어질 수 있는 콜레이션 정의의 변경을 감지하기 위해 사용할 때 검사됩니다. |

이 카탈로그의 고유 키는 (`collname`, `collnamespace`)만이 아니라 (`collname`, `collencoding`, `collnamespace`)라는 점에 유의하세요. PostgreSQL은 일반적으로 `collencoding`이 현재 데이터베이스의 인코딩이나 -1과 같지 않은 모든 콜레이션을 무시하며, `collencoding` = -1인 항목과 같은 이름의 새 항목을 생성하는 것은 금지됩니다. 따라서 카탈로그 정의에 따르면 고유하지 않더라도 한정된 SQL 이름(`schema.name`)을 사용하면 콜레이션을 충분히 식별할 수 있습니다. 카탈로그를 이렇게 정의한 이유는 initdb가 클러스터 초기화 시점에 시스템에서 사용할 수 있는 모든 로케일의 항목으로 카탈로그를 채우므로, 클러스터에서 사용될 수 있는 모든 인코딩의 항목을 담을 수 있어야 하기 때문입니다.

`template0` 데이터베이스에서는 인코딩이 데이터베이스 인코딩과 일치하지 않는 콜레이션을 생성하는 것이 유용할 수 있습니다. 나중에 `template0`에서 복제되는 데이터베이스의 인코딩과 일치할 수 있기 때문입니다. 현재 이는 수동으로 해야 합니다.
