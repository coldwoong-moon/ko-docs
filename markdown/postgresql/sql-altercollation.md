<!-- 원문: https://www.postgresql.org/docs/19/sql-altercollation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER COLLATION {#SQL-ALTERCOLLATION}

ALTER COLLATION: 콜레이션의 정의를 변경합니다

## 개요

```text
ALTER COLLATION name REFRESH VERSION

ALTER COLLATION name RENAME TO new_name
ALTER COLLATION name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER COLLATION name SET SCHEMA new_schema
```

## 설명

`ALTER COLLATION`은 콜레이션의 정의를 변경합니다.

`ALTER COLLATION`을 사용하려면 콜레이션을 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 콜레이션의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 콜레이션을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 콜레이션의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 콜레이션의 이름(선택적으로 스키마로 한정)입니다.

`new_name`
:   콜레이션의 새 이름입니다.

`new_owner`
:   콜레이션의 새 소유자입니다.

`new_schema`
:   콜레이션의 새 스키마입니다.

`REFRESH VERSION`
:   콜레이션의 버전을 갱신합니다. 아래의 [참고](#SQL-ALTERCOLLATION-NOTES)를 참고하세요.

## 참고 {#SQL-ALTERCOLLATION-NOTES}

콜레이션 객체를 만들면 공급자별 콜레이션 버전이 시스템 카탈로그에 기록됩니다. 콜레이션을 사용할 때 현재 버전을 기록된 버전과 비교하여 일치하지 않으면 경고가 발생합니다. 예를 들면 다음과 같습니다.

```text
WARNING:  collation "xx-x-icu" has version mismatch
DETAIL:  The collation in the database was created using version 1.2.3.4, but the operating system provides version 2.3.4.5.
HINT:  Rebuild all objects affected by this collation and run ALTER COLLATION pg_catalog."xx-x-icu" REFRESH VERSION, or build PostgreSQL with the right library version.
```

데이터베이스 시스템은 저장된 객체가 특정한 정렬 순서를 갖는다는 데 의존하므로, 콜레이션 정의가 변경되면 인덱스 손상과 그 밖의 문제가 생길 수 있습니다. 일반적으로는 이를 피해야 하지만, 운영 체제를 새 메이저 버전으로 업그레이드하거나 `pg_upgrade`를 사용하여 더 새로운 버전의 ICU와 링크된 서버 바이너리로 업그레이드하는 경우와 같은 정당한 상황에서 일어날 수 있습니다. 이런 일이 일어나면 예를 들어 `REINDEX`를 사용하여 콜레이션에 의존하는 모든 객체를 다시 빌드해야 합니다. 그 작업이 끝나면 `ALTER COLLATION ... REFRESH VERSION` 명령을 사용하여 콜레이션 버전을 새로 고칠 수 있습니다. 그러면 시스템 카탈로그가 현재 콜레이션 버전을 기록하도록 갱신되고 경고가 사라집니다. 이 명령은 영향받은 모든 객체가 올바르게 다시 빌드되었는지를 실제로 검사하지는 않는다는 점에 유의하세요.

`libc`가 제공하는 콜레이션을 사용할 때는 GNU C 라이브러리를 사용하는 시스템(대부분의 Linux 시스템), FreeBSD, Windows에서 버전 정보가 기록됩니다. ICU가 제공하는 콜레이션을 사용할 때는 ICU 라이브러리가 버전 정보를 제공하며 모든 플랫폼에서 사용할 수 있습니다.

!!! note "Note"

    콜레이션에 GNU C 라이브러리를 사용할 때는 C 라이브러리의 버전을 콜레이션 버전의 대용으로 사용합니다. 많은 Linux 배포판은 C 라이브러리를 업그레이드할 때만 콜레이션 정의를 변경하지만, 유지 관리자가 더 새로운 콜레이션 정의를 이전 C 라이브러리 릴리스에 자유롭게 백포트할 수 있으므로 이 방식은 완벽하지 않습니다.

    콜레이션에 Windows를 사용할 때는 `en-US`와 같은 BCP 47 언어 태그로 정의된 콜레이션에 대해서만 버전 정보를 사용할 수 있습니다.

데이터베이스 기본 콜레이션에는 비슷한 명령인 `ALTER DATABASE ... REFRESH COLLATION VERSION`이 있습니다.

다음 쿼리를 사용하여 현재 데이터베이스에서 새로 고쳐야 하는 모든 콜레이션과 그에 의존하는 객체를 식별할 수 있습니다.

```sql
SELECT pg_describe_object(refclassid, refobjid, refobjsubid) AS "Collation",
       pg_describe_object(classid, objid, objsubid) AS "Object"
  FROM pg_depend d JOIN pg_collation c
       ON refclassid = 'pg_collation'::regclass AND refobjid = c.oid
  WHERE c.collversion <> pg_collation_actual_version(c.oid)
  ORDER BY 1, 2;
```

## 예제

콜레이션 `de_DE`의 이름을 `german`으로 바꾸려면 다음과 같이 합니다.

```sql
ALTER COLLATION "de_DE" RENAME TO german;
```

콜레이션 `en_US`의 소유자를 `joe`로 변경하려면 다음과 같이 합니다.

```sql
ALTER COLLATION "en_US" OWNER TO joe;
```

## 호환성

SQL 표준에는 `ALTER COLLATION` 문이 없습니다.

## 함께 보기

-   [CREATE COLLATION](sql-createcollation.md)
-   [DROP COLLATION](sql-dropcollation.md)
