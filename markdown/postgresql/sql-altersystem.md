<!-- 원문: https://www.postgresql.org/docs/19/sql-altersystem.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER SYSTEM {#SQL-ALTERSYSTEM}

ALTER SYSTEM: 서버 구성 매개변수를 변경합니다

## 개요

```text
ALTER SYSTEM SET configuration_parameter { TO | = } { value [, ...] | DEFAULT }

ALTER SYSTEM RESET configuration_parameter
ALTER SYSTEM RESET ALL
```

## 설명

`ALTER SYSTEM`은 전체 데이터베이스 클러스터의 서버 구성 매개변수를 변경하는 데 사용됩니다. `postgresql.conf` 파일을 수동으로 편집하는 전통적인 방법보다 편리할 수 있습니다. `ALTER SYSTEM`은 주어진 매개변수 설정을 `postgresql.auto.conf` 파일에 쓰며, 이 파일은 `postgresql.conf`에 더해 읽힙니다. 매개변수를 `DEFAULT`로 설정하거나 `RESET` 변형을 사용하면 `postgresql.auto.conf` 파일에서 그 구성 항목이 제거됩니다. 그러한 구성 항목을 모두 제거하려면 `RESET ALL`을 사용하세요.

`ALTER SYSTEM`으로 설정한 값은 다음에 서버 구성을 다시 로드한 후, 또는 서버를 시작할 때만 변경할 수 있는 매개변수의 경우 다음에 서버를 다시 시작한 후 효력이 생깁니다. SQL 함수 `pg_reload_conf()`를 호출하거나, `pg_ctl reload`를 실행하거나, 메인 서버 프로세스에 SIGHUP 시그널을 보내 서버 구성을 다시 로드하도록 명령할 수 있습니다.

슈퍼유저와 매개변수에 대한 `ALTER SYSTEM` 권한을 부여받은 사용자만 `ALTER SYSTEM`을 사용하여 매개변수를 변경할 수 있습니다. 또한 이 명령은 파일 시스템에 직접 작용하며 롤백할 수 없으므로 트랜잭션 블록이나 함수 안에서는 허용되지 않습니다.

## 매개변수

`configuration_parameter`
:   설정할 수 있는 구성 매개변수의 이름입니다. 사용할 수 있는 매개변수는 [19장](runtime-config.md)에 설명되어 있습니다.

`value`
:   매개변수의 새 값입니다. 값은 해당 매개변수에 맞게 문자열 상수, 식별자, 숫자 또는 쉼표로 구분된 이들의 목록으로 지정할 수 있습니다. 숫자도 유효한 식별자도 아닌 값은 따옴표로 묶어야 합니다. 매개변수가 값의 목록을 받으면 `NULL`을 써서 빈 목록을 지정할 수 있습니다. `DEFAULT`를 써서 `postgresql.auto.conf`에서 매개변수와 그 값을 제거하도록 지정할 수 있습니다.

    목록을 받는 일부 매개변수의 경우, 따옴표로 묶은 값은 공백과 쉼표를 보존하기 위해 큰따옴표로 묶인 출력을 만듭니다. 다른 매개변수의 경우 이 효과를 얻으려면 작은따옴표로 묶은 문자열 안에 큰따옴표를 사용해야 합니다.

## 참고

이 명령은 [data_directory](runtime-config-file-locations.md#GUC-DATA-DIRECTORY)와 [allow_alter_system](runtime-config-compatible.md#GUC-ALLOW-ALTER-SYSTEM), 그리고 `postgresql.conf`에 허용되지 않는 매개변수(예: [사전 설정 옵션](runtime-config-preset.md))를 설정하는 데 사용할 수 없습니다.

매개변수를 설정하는 다른 방법은 [19.1절](config-setting.md)을 참고하세요.

[allow_alter_system](runtime-config-compatible.md#GUC-ALLOW-ALTER-SYSTEM)을 `off`로 설정하여 `ALTER SYSTEM`을 비활성화할 수 있지만, 이는 보안 메커니즘이 아닙니다(이 매개변수의 문서에 자세히 설명되어 있습니다).

## 예제

`wal_level`을 설정하려면 다음과 같이 합니다.

```sql
ALTER SYSTEM SET wal_level = replica;
```

이를 취소하고 `postgresql.conf`에서 유효했던 설정을 복원하려면 다음과 같이 합니다.

```sql
ALTER SYSTEM RESET wal_level;
```

미리 로드할 확장 모듈의 목록을 비어 있도록 설정하려면 다음과 같이 합니다.

```sql
ALTER SYSTEM SET shared_preload_libraries TO NULL;
```

## 호환성

`ALTER SYSTEM` 문은 PostgreSQL 확장입니다.

## 함께 보기

-   [SET](sql-set.md)
-   [SHOW](sql-show.md)
