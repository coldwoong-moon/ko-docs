<!-- 원문: https://www.postgresql.org/docs/19/sql-alterdatabase.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER DATABASE {#SQL-ALTERDATABASE}

ALTER DATABASE: 데이터베이스를 변경합니다

## 개요

```text
ALTER DATABASE name [ [ WITH ] option [ ... ] ]

where option can be:

    ALLOW_CONNECTIONS allowconn
    CONNECTION LIMIT connlimit
    IS_TEMPLATE istemplate

ALTER DATABASE name RENAME TO new_name

ALTER DATABASE name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }

ALTER DATABASE name SET TABLESPACE new_tablespace

ALTER DATABASE name REFRESH COLLATION VERSION

ALTER DATABASE name SET configuration_parameter { TO | = } { value | DEFAULT }
ALTER DATABASE name SET configuration_parameter FROM CURRENT
ALTER DATABASE name RESET configuration_parameter
ALTER DATABASE name RESET ALL
```

## 설명

`ALTER DATABASE`는 데이터베이스의 속성을 변경합니다.

첫 번째 형식은 특정한 데이터베이스별 설정을 변경합니다. (자세한 내용은 아래를 참고하세요.) 데이터베이스 소유자나 슈퍼유저만 이 설정을 변경할 수 있습니다.

두 번째 형식은 데이터베이스의 이름을 변경합니다. 데이터베이스 소유자나 슈퍼유저만 데이터베이스의 이름을 바꿀 수 있으며, 슈퍼유저가 아닌 소유자에게는 `CREATEDB` 권한도 있어야 합니다. 현재 데이터베이스의 이름은 바꿀 수 없습니다. (그렇게 해야 하면 다른 데이터베이스에 연결하세요.)

세 번째 형식은 데이터베이스의 소유자를 변경합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며 `CREATEDB` 권한이 있어야 합니다. (슈퍼유저는 이 모든 권한을 자동으로 가진다는 점에 유의하세요.)

네 번째 형식은 데이터베이스의 기본 테이블스페이스를 변경합니다. 데이터베이스 소유자나 슈퍼유저만 이 작업을 할 수 있으며, 새 테이블스페이스에 대한 생성 권한도 있어야 합니다. 이 명령은 데이터베이스의 이전 기본 테이블스페이스에 있는 모든 테이블과 인덱스를 새 테이블스페이스로 물리적으로 이동합니다. 새 기본 테이블스페이스는 이 데이터베이스에 대해 비어 있어야 하며, 아무도 그 데이터베이스에 연결되어 있지 않아야 합니다. 기본이 아닌 테이블스페이스에 있는 테이블과 인덱스는 영향을 받지 않습니다. 새 테이블스페이스로 파일을 복사하는 데 사용하는 방법은 [file_copy_method](runtime-config-resource.md#GUC-FILE-COPY-METHOD) 설정의 영향을 받습니다.

나머지 형식은 PostgreSQL 데이터베이스에 대한 런타임 구성 변수의 세션 기본값을 변경합니다. 이후 그 데이터베이스에서 새 세션이 시작될 때마다 지정한 값이 세션 기본값이 됩니다. 데이터베이스별 기본값은 `postgresql.conf`에 있거나 `postgres` 명령줄에서 받은 설정을 재정의합니다. 데이터베이스 소유자나 슈퍼유저만 데이터베이스의 세션 기본값을 변경할 수 있습니다. 일부 변수는 이 방법으로 설정할 수 없거나 슈퍼유저만 설정할 수 있습니다.

## 매개변수

`name`
:   속성을 변경할 데이터베이스의 이름입니다.

`allowconn`
:   false이면 아무도 이 데이터베이스에 연결할 수 없습니다.

`connlimit`
:   이 데이터베이스에 동시에 만들 수 있는 연결의 수입니다. -1은 제한이 없음을 의미합니다.

`istemplate`
:   true이면 `CREATEDB` 권한이 있는 모든 사용자가 이 데이터베이스를 복제할 수 있습니다. false이면 슈퍼유저나 데이터베이스 소유자만 복제할 수 있습니다.

`new_name`
:   데이터베이스의 새 이름입니다.

`new_owner`
:   데이터베이스의 새 소유자입니다.

`new_tablespace`
:   데이터베이스의 새 기본 테이블스페이스입니다.

    이 형식의 명령은 트랜잭션 블록 안에서 실행할 수 없습니다.

`REFRESH COLLATION VERSION`
:   데이터베이스 콜레이션 버전을 갱신합니다. 배경 정보는 [참고](sql-altercollation.md#SQL-ALTERCOLLATION-NOTES)를 참고하세요.

`configuration_parameter`
`value`
:   지정한 구성 매개변수에 대한 이 데이터베이스의 세션 기본값을 주어진 값으로 설정합니다. `value`가 `DEFAULT`이거나 이와 동등하게 `RESET`을 사용하면 데이터베이스별 설정이 제거되므로, 새 세션은 시스템 전체의 기본 설정을 상속합니다. 모든 데이터베이스별 설정을 지우려면 `RESET ALL`을 사용하세요. `SET FROM CURRENT`는 매개변수의 현재 세션 값을 데이터베이스별 값으로 저장합니다.

    허용되는 매개변수 이름과 값에 관한 자세한 정보는 [SET](sql-set.md)과 [19장](runtime-config.md)을 참고하세요.

## 참고

세션 기본값을 데이터베이스가 아니라 특정 역할에 연결할 수도 있습니다. [ALTER ROLE](sql-alterrole.md)을 참고하세요. 충돌이 있으면 역할별 설정이 데이터베이스별 설정을 재정의합니다.

## 예제

데이터베이스 `test`에서 기본적으로 인덱스 스캔을 비활성화하려면 다음과 같이 합니다.

```sql
ALTER DATABASE test SET enable_indexscan TO off;
```

## 호환성

`ALTER DATABASE` 문은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE DATABASE](sql-createdatabase.md)
-   [DROP DATABASE](sql-dropdatabase.md)
-   [SET](sql-set.md)
-   [CREATE TABLESPACE](sql-createtablespace.md)
