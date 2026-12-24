<!-- 원문: https://www.postgresql.org/docs/19/sql-show.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SHOW {#SQL-SHOW}

SHOW: 런타임 매개변수의 값을 보여 줍니다

## 개요

```text
SHOW name
SHOW ALL
```

## 설명

`SHOW`는 런타임 매개변수의 현재 설정을 표시합니다. 이 변수들은 `SET` 문을 사용하거나, `postgresql.conf` 구성 파일을 편집하거나, (libpq나 libpq 기반 애플리케이션을 사용할 때) `PGOPTIONS` 환경 변수를 통하거나, `postgres` 서버를 시작할 때 명령줄 플래그를 통해 설정할 수 있습니다. 자세한 내용은 [19장](runtime-config.md)을 참고하세요.

## 매개변수

`name`
:   런타임 매개변수의 이름입니다. 사용할 수 있는 매개변수는 [19장](runtime-config.md)과 [SET](sql-set.md) 참조 페이지에 설명되어 있습니다. 또한 표시할 수는 있지만 설정할 수는 없는 매개변수가 몇 가지 있습니다.

    `SERVER_VERSION`
    :   서버의 버전 번호를 보여 줍니다.

    `SERVER_ENCODING`
    :   서버 측 문자 집합 인코딩을 보여 줍니다. 인코딩은 데이터베이스를 만들 때 결정되므로, 현재 이 매개변수는 표시할 수는 있지만 설정할 수는 없습니다.

    `IS_SUPERUSER`
    :   현재 역할에 슈퍼유저 권한이 있으면 true입니다.

`ALL`
:   모든 구성 매개변수의 값을 설명과 함께 보여 줍니다.

## 참고

함수 `current_setting`은 동등한 출력을 만듭니다. [9.29.1절](functions-admin.md#FUNCTIONS-ADMIN-SET)을 참고하세요. 또한 [`pg_settings`](https://www.postgresql.org/docs/19/view-pg-settings.html) 시스템 뷰도 같은 정보를 제공합니다.

## 예제

매개변수 `DateStyle`의 현재 설정을 표시하려면 다음과 같이 합니다.

```text
SHOW DateStyle;
 DateStyle
-----------
 ISO, MDY
(1 row)
```

매개변수 `geqo`의 현재 설정을 표시하려면 다음과 같이 합니다.

```text
SHOW geqo;
 geqo
------
 on
(1 row)
```

모든 설정을 표시하려면 다음과 같이 합니다.

```text
SHOW ALL;
            name         | setting |                description
-------------------------+---------+-------------------------------------------------
 allow_system_table_mods | off     | Allows modifications of the structure of ...
    .
    .
    .
 xmloption               | content | Sets whether XML data in implicit parsing ...
 zero_damaged_pages      | off     | Continues processing past damaged page headers.
(196 rows)
```

## 호환성

`SHOW` 명령은 PostgreSQL 확장입니다.

## 함께 보기

-   [SET](sql-set.md)
-   [RESET](sql-reset.md)
