<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-synchronous.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.9. 논리적 디코딩의 동기 복제 지원 {#LOGICALDECODING-SYNCHRONOUS}

## 47.9.1. 개요 {#LOGICALDECODING-SYNCHRONOUS-OVERVIEW}

논리적 디코딩을 사용하여 [스트리밍 복제](warm-standby.md#STREAMING-REPLICATION)의 동기식 복제와 같은 사용자 인터페이스를 가진 [동기식 복제](warm-standby.md#SYNCHRONOUS-REPLICATION) 솔루션을 만들 수 있습니다. 이를 위해서는 스트리밍 복제 인터페이스([47.3절](logicaldecoding-walsender.md) 참고)를 사용하여 데이터를 스트리밍해야 합니다. 클라이언트는 스트리밍 복제 클라이언트와 마찬가지로 `Standby status update (F)`([54.4절](https://www.postgresql.org/docs/19/protocol-replication.html) 참고) 메시지를 보내야 합니다.

!!! note "Note"

    논리적 디코딩을 통해 변경을 받는 동기식 복제본은 단일 데이터베이스의 범위에서 동작합니다. 반면 `synchronous_standby_names`는 현재 서버 전체에 적용되므로, 둘 이상의 데이터베이스를 활발하게 사용하면 이 기법은 제대로 동작하지 않습니다.

## 47.9.2. 주의 사항 {#LOGICALDECODING-SYNCHRONOUS-CAVEATS}

동기식 복제 구성에서 트랜잭션이 [사용자] 카탈로그 테이블을 배타적으로 잠근 경우 교착 상태가 발생할 수 있습니다. 사용자 카탈로그 테이블에 관한 정보는 [47.7.2절](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-CAPABILITIES)을 참고하세요. 트랜잭션의 논리적 디코딩이 카탈로그 테이블에 접근하기 위해 테이블을 잠글 수 있기 때문입니다. 이를 피하려면 사용자는 [사용자] 카탈로그 테이블에 배타적 잠금을 획득하지 말아야 합니다. 이는 다음과 같은 방식으로 발생할 수 있습니다.

-   트랜잭션에서 `pg_class`에 명시적으로 `LOCK`을 실행하는 경우.

-   트랜잭션에서 `pg_class`에 `CLUSTER`를 수행하는 경우.

-   `pg_class`에 대한 `LOCK` 명령 후 `PREPARE TRANSACTION`을 실행하고 2단계 트랜잭션의 논리적 디코딩을 허용하는 경우.

-   `pg_trigger`에 대한 `CLUSTER` 명령 후 `PREPARE TRANSACTION`을 실행하고 2단계 트랜잭션의 논리적 디코딩을 허용하는 경우. 이는 발행된 테이블에 트리거가 있을 때만 교착 상태로 이어집니다.

-   트랜잭션에서 [사용자] 카탈로그 테이블에 `TRUNCATE`를 실행하는 경우.

이 명령들은 위에 나열한 시스템 카탈로그 테이블뿐만 아니라 다른 카탈로그 테이블에서도 교착 상태를 일으킬 수 있다는 점에 유의하세요.
