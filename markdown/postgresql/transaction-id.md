<!-- 원문: https://www.postgresql.org/docs/19/transaction-id.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 67.1. 트랜잭션과 식별자 {#TRANSACTION-ID}

트랜잭션은 `BEGIN`이나 `START TRANSACTION`을 사용하여 명시적으로 만들고 `COMMIT`이나 `ROLLBACK`을 사용하여 끝낼 수 있습니다. 명시적 트랜잭션 밖의 SQL 문은 자동으로 단일 문 트랜잭션을 사용합니다.

모든 트랜잭션은 고유한 `VirtualTransactionId`(`virtualXID` 또는 `vxid`라고도 합니다)로 식별됩니다. 이 ID는 백엔드의 프로세스 번호(`procNumber`)와, 각 백엔드에 로컬인 순차 할당 번호인 `localXID`로 구성됩니다. 예를 들어 가상 트랜잭션 ID `4/12532`는 `procNumber`가 `4`이고 `localXID`가 `12532`입니다.

가상이 아닌 `TransactionId`(또는 `xid`), 예를 들어 `278394`는 PostgreSQL 클러스터 내의 모든 데이터베이스가 사용하는 전역 카운터에서 트랜잭션에 순차적으로 할당됩니다. 이 할당은 트랜잭션이 처음으로 데이터베이스에 쓸 때 이루어집니다. 이는 번호가 낮은 xid가 번호가 높은 xid보다 먼저 쓰기를 시작했음을 의미합니다. 트랜잭션이 첫 번째 데이터베이스 쓰기를 수행하는 순서는 트랜잭션이 시작된 순서와 다를 수 있으며, 특히 트랜잭션이 데이터베이스 읽기만 수행하는 문으로 시작한 경우에 그렇다는 점에 유의하세요.

내부 트랜잭션 ID 타입 `xid`는 너비가 32비트이며 40억 개의 트랜잭션마다 [랩어라운드](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)됩니다. 랩어라운드마다 32비트 에포크가 증가합니다. 이 에포크를 포함하여 설치의 수명 동안 랩어라운드되지 않는 64비트 타입 `xid8`도 있으며, 형변환하여 xid로 변환할 수 있습니다. [표 9.85](functions-info.md#FUNCTIONS-PG-SNAPSHOT)의 함수들은 `xid8` 값을 반환합니다. xid는 PostgreSQL의 [MVCC](mvcc.md) 동시성 메커니즘과 스트리밍 복제의 기반으로 사용됩니다.

(가상이 아닌) xid를 가진 최상위 트랜잭션이 커밋되면 `pg_xact` 디렉터리에 커밋된 것으로 표시됩니다. [track_commit_timestamp](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)가 활성화되어 있으면 추가 정보가 `pg_commit_ts` 디렉터리에 기록됩니다.

준비된 트랜잭션에는 `vxid`와 `xid` 외에 전역 트랜잭션 식별자(GID)도 할당됩니다. GID는 최대 200바이트 길이의 문자열 리터럴이며, 현재 준비된 다른 트랜잭션들 사이에서 고유해야 합니다. GID와 xid의 매핑은 [`pg_prepared_xacts`](view-pg-prepared-xacts.md)에 표시됩니다.
