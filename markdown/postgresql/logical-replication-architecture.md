<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-architecture.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.10. 아키텍처 {#LOGICAL-REPLICATION-ARCHITECTURE}

논리적 복제는 물리적 스트리밍 복제와 비슷한 아키텍처로 구축되어 있습니다([26.2.5절](warm-standby.md#STREAMING-REPLICATION) 참고). `walsender`와 `apply` 프로세스로 구현됩니다. walsender 프로세스는 WAL의 논리적 디코딩([47장](logicaldecoding.md)에서 설명)을 시작하고 표준 논리적 디코딩 출력 플러그인([pgoutput](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT))을 로드합니다. 플러그인은 WAL에서 읽은 변경을 논리적 복제 프로토콜([54.5절](https://www.postgresql.org/docs/19/protocol-logical-replication.html) 참고)로 변환하고 발행 지정에 따라 데이터를 걸러 냅니다. 그런 다음 스트리밍 복제 프로토콜을 사용하여 데이터를 적용 워커로 계속 전송하며, 적용 워커는 데이터를 로컬 테이블에 매핑하고 개별 변경을 받는 대로 올바른 트랜잭션 순서로 적용합니다.

구독자 데이터베이스의 적용 프로세스는 항상 [`session_replication_role`](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE)이 `replica`로 설정된 상태로 실행됩니다. 즉 기본적으로 구독자에서는 트리거와 규칙이 실행되지 않습니다. 사용자는 [`ALTER TABLE`](sql-altertable.md) 명령과 `ENABLE TRIGGER` 및 `ENABLE RULE` 절을 사용하여 테이블에서 트리거와 규칙을 활성화하도록 선택할 수 있습니다.

논리적 복제 적용 프로세스는 현재 행 트리거만 실행하고 문장 트리거는 실행하지 않습니다. 하지만 초기 테이블 동기화는 `COPY` 명령처럼 구현되어 있으므로 `INSERT`에 대한 행 트리거와 문장 트리거를 모두 실행합니다.

## 29.10.1. 초기 스냅숏 {#LOGICAL-REPLICATION-SNAPSHOT}

구독된 기존 테이블의 초기 데이터는 특별한 종류의 적용 프로세스의 병렬 인스턴스에서 스냅숏으로 만들어 복사됩니다. 이 특별한 적용 프로세스는 동기화할 각 테이블에 대해 생성되는 전용 테이블 동기화 워커입니다. 각 테이블 동기화 프로세스는 자체 복제 슬롯을 만들고 기존 데이터를 복사합니다. 복사가 끝나는 즉시 테이블 내용이 다른 백엔드에 보이게 됩니다. 기존 데이터가 복사되면 워커는 동기화 모드로 들어가며, 초기 데이터 복사 중에 일어난 변경을 표준 논리적 복제를 사용하여 스트리밍함으로써 테이블을 주 적용 프로세스와 동기화된 상태로 만듭니다. 이 동기화 단계 중에는 변경이 발행자에서 일어난 것과 같은 순서로 적용되고 커밋됩니다. 동기화가 끝나면 테이블 복제의 제어권이 주 적용 프로세스로 돌아가고 그곳에서 복제가 정상적으로 계속됩니다.

!!! note "Note"

    발행 [`publish`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH) 매개변수는 어떤 DML 작업을 복제할지에만 영향을 줍니다. 초기 데이터 동기화는 기존 테이블 데이터를 복사할 때 이 매개변수를 고려하지 않습니다.

!!! note "Note"

    테이블 동기화 워커가 복사 중에 실패하면, 적용 워커가 실패를 감지하고 테이블 동기화 워커를 다시 생성하여 동기화 과정을 계속합니다. 이 동작 덕분에 일시적인 오류가 복제 구성을 영구적으로 중단시키지 않습니다. [`wal_retrieve_retry_interval`](runtime-config-replication.md#GUC-WAL-RETRIEVE-RETRY-INTERVAL)도 참고하세요.
