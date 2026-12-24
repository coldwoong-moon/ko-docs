<!-- 원문: https://www.postgresql.org/docs/19/sql-dropdatabase.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP DATABASE {#SQL-DROPDATABASE}

DROP DATABASE: 데이터베이스를 제거합니다

## 개요

```text
DROP DATABASE [ IF EXISTS ] name [ [ WITH ] ( option [, ...] ) ]

where option can be:

    FORCE
```

## 설명

`DROP DATABASE`는 데이터베이스를 삭제합니다. 데이터베이스의 카탈로그 항목을 제거하고 데이터가 들어 있는 디렉터리를 삭제합니다. 데이터베이스 소유자만 실행할 수 있습니다. 대상 데이터베이스에 연결되어 있는 동안에는 실행할 수 없습니다. (이 명령을 실행하려면 `postgres`나 다른 데이터베이스에 연결하세요.) 또한 다른 사용자가 대상 데이터베이스에 연결되어 있으면, 아래에 설명된 `FORCE` 옵션을 사용하지 않는 한 이 명령은 실패합니다.

`DROP DATABASE`는 되돌릴 수 없습니다. 주의해서 사용하세요!

## 매개변수

`IF EXISTS`
:   데이터베이스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 데이터베이스의 이름입니다.

`FORCE`
:   대상 데이터베이스에 대한 기존의 모든 연결을 종료하려고 시도합니다. 대상 데이터베이스에 준비된 트랜잭션, 활성 논리적 복제 슬롯, 구독이 있으면 종료하지 않습니다.

    이 옵션은 백그라운드 워커 연결과, 현재 사용자가 [9.29.2절](functions-admin.md#FUNCTIONS-ADMIN-SIGNAL)에 설명된 `pg_terminate_backend`로 종료할 권한이 있는 연결을 종료합니다. 연결이 남게 되면 이 명령은 실패합니다.

## 참고

`DROP DATABASE`는 트랜잭션 블록 안에서 실행할 수 없습니다.

이 명령은 대상 데이터베이스에 연결되어 있는 동안 실행할 수 없습니다. 따라서 대신 이 명령을 감싸는 래퍼인 프로그램 [dropdb](app-dropdb.md)를 사용하는 것이 더 편리할 수 있습니다.

## 호환성

SQL 표준에는 `DROP DATABASE` 문이 없습니다.

## 함께 보기

-   [CREATE DATABASE](sql-createdatabase.md)
