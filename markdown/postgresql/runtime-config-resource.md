<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-resource.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.4. 리소스 사용 {#RUNTIME-CONFIG-RESOURCE}

## 19.4.1. 메모리 {#RUNTIME-CONFIG-RESOURCE-MEMORY}

<a id="GUC-SHARED-BUFFERS"></a>`shared_buffers` (`integer`)
:   데이터베이스 서버가 공유 메모리 버퍼에 사용할 메모리 양을 설정합니다. 기본값은 일반적으로 128메가바이트(`128MB`)이지만, 커널 설정이 이를 지원하지 않으면(initdb 중에 결정됨) 더 작을 수 있습니다. 이 설정은 최소 128킬로바이트여야 합니다. 하지만 좋은 성능을 얻으려면 보통 최솟값보다 훨씬 큰 설정이 필요합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. (`BLCKSZ`가 기본값이 아니면 최솟값도 달라집니다.) 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    RAM이 1GB 이상인 전용 데이터베이스 서버가 있다면 `shared_buffers`의 합리적인 시작 값은 시스템 메모리의 25%입니다. `shared_buffers`를 더 크게 설정하는 것이 효과적인 워크로드도 있지만, PostgreSQL은 운영 체제 캐시에도 의존하므로 RAM의 40%를 넘게 `shared_buffers`에 할당하는 것이 더 적은 양보다 나은 결과를 낼 가능성은 낮습니다. `shared_buffers`를 크게 설정하면, 많은 양의 새 데이터나 변경된 데이터를 쓰는 과정을 더 긴 시간에 걸쳐 분산시키기 위해 보통 `max_wal_size`도 그에 맞게 늘려야 합니다.

    RAM이 1GB 미만인 시스템에서는 운영 체제를 위한 충분한 공간을 남기도록 더 작은 비율의 RAM이 적절합니다.

<a id="GUC-HUGE-PAGES"></a>`huge_pages` (`enum`)
:   주 공유 메모리 영역에 대형 페이지를 요청할지 제어합니다. 유효한 값은 `try`(기본값), `on`, `off`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. `huge_pages`를 `try`로 설정하면 서버는 대형 페이지를 요청하려고 시도하지만 실패하면 기본값으로 대체합니다. `on`이면 대형 페이지 요청이 실패할 때 서버가 시작되지 않습니다. `off`이면 대형 페이지를 요청하지 않습니다. 대형 페이지의 실제 상태는 서버 변수 [huge_pages_status](runtime-config-preset.md#GUC-HUGE-PAGES-STATUS)로 알 수 있습니다.

    현재 이 설정은 Linux와 Windows에서만 지원됩니다. 다른 시스템에서 `try`로 설정하면 무시됩니다. Linux에서는 `shared_memory_type`이 `mmap`(기본값)으로 설정된 경우에만 지원됩니다.

    대형 페이지를 사용하면 페이지 테이블이 작아지고 메모리 관리에 드는 CPU 시간이 줄어 성능이 향상됩니다. Linux에서 대형 페이지를 사용하는 방법에 대한 자세한 내용은 [18.4.5절](kernel-resources.md#LINUX-HUGE-PAGES)을 참고하세요.

    Windows에서는 대형 페이지를 큰 페이지(large pages)라고 합니다. 이를 사용하려면 PostgreSQL을 실행하는 Windows 사용자 계정에 "Lock pages in memory" 사용자 권한을 할당해야 합니다. Windows 그룹 정책 도구(gpedit.msc)를 사용하여 "Lock pages in memory" 사용자 권한을 할당할 수 있습니다. 데이터베이스 서버를 Windows 서비스가 아니라 명령 프롬프트에서 독립 프로세스로 시작하려면, 명령 프롬프트를 관리자로 실행하거나 UAC(User Access Control)를 비활성화해야 합니다. UAC가 활성화되어 있으면 일반 명령 프롬프트는 시작할 때 "Lock pages in memory" 사용자 권한을 취소합니다.

    이 설정은 주 공유 메모리 영역에만 영향을 준다는 점에 유의하세요. Linux, FreeBSD, Illumos 같은 운영 체제는 PostgreSQL이 명시적으로 요청하지 않아도 일반 메모리 할당에 대형 페이지("super" 페이지 또는 "large" 페이지라고도 함)를 자동으로 사용할 수 있습니다. Linux에서는 이를 "투명한 대형 페이지(transparent huge pages, THP)"라고 합니다. 이 기능은 일부 Linux 버전에서 일부 사용자의 PostgreSQL 성능을 떨어뜨리는 것으로 알려져 있으므로, (`huge_pages`를 명시적으로 사용하는 것과 달리) 현재 사용을 권장하지 않습니다.

<a id="GUC-HUGE-PAGE-SIZE"></a>`huge_page_size` (`integer`)
:   [huge_pages](#GUC-HUGE-PAGES)로 대형 페이지를 활성화한 경우 대형 페이지의 크기를 제어합니다. 기본값은 영(`0`)입니다. `0`으로 설정하면 시스템의 기본 대형 페이지 크기를 사용합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    최신 64비트 서버 아키텍처에서 흔히 사용할 수 있는 페이지 크기로는 `2MB`와 `1GB`(Intel 및 AMD), `16MB`와 `16GB`(IBM POWER), `64kB`, `2MB`, `32MB`, `1GB`(ARM)가 있습니다. 사용법과 지원에 대한 자세한 내용은 [18.4.5절](kernel-resources.md#LINUX-HUGE-PAGES)을 참고하세요.

    기본값이 아닌 설정은 현재 Linux에서만 지원됩니다.

<a id="GUC-TEMP-BUFFERS"></a>`temp_buffers` (`integer`)
:   각 데이터베이스 세션 내에서 임시 버퍼에 사용할 최대 메모리 양을 설정합니다. 임시 버퍼는 임시 테이블에 접근할 때만 사용하는 세션 로컬 버퍼입니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 8메가바이트(`8MB`)입니다. (`BLCKSZ`가 8kB가 아니면 기본값은 그에 비례하여 조정됩니다.) 이 설정은 개별 세션 내에서 변경할 수 있지만, 세션에서 임시 테이블을 처음 사용하기 전에만 가능합니다. 그 후에 값을 변경하려고 해도 해당 세션에는 영향을 주지 않습니다.

    세션은 `temp_buffers`로 지정한 제한까지 필요한 만큼 임시 버퍼를 할당합니다. 실제로 임시 버퍼가 많이 필요하지 않은 세션에서 큰 값을 설정하는 비용은 `temp_buffers`가 하나 늘어날 때마다 버퍼 디스크립터 하나, 즉 약 64바이트에 불과합니다. 하지만 버퍼를 실제로 사용하면 추가로 8192바이트(일반적으로는 `BLCKSZ` 바이트)를 소비합니다.

<a id="GUC-MAX-PREPARED-TRANSACTIONS"></a>`max_prepared_transactions` (`integer`)
:   동시에 "준비된(prepared)" 상태에 있을 수 있는 최대 트랜잭션 수를 설정합니다([PREPARE TRANSACTION](sql-prepare-transaction.md) 참고). 이 매개변수를 0(기본값)으로 설정하면 준비된 트랜잭션 기능이 비활성화됩니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    준비된 트랜잭션을 사용할 계획이 없다면, 실수로 준비된 트랜잭션을 만드는 것을 막기 위해 이 매개변수를 0으로 설정해야 합니다. 준비된 트랜잭션을 사용한다면, 모든 세션이 대기 중인 준비된 트랜잭션을 가질 수 있도록 `max_prepared_transactions`를 최소한 [max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)만큼 크게 하는 것이 좋습니다.

    대기 서버를 실행할 때는 이 매개변수를 주 서버의 값과 같거나 더 큰 값으로 설정해야 합니다. 그렇지 않으면 대기 서버에서 쿼리가 허용되지 않습니다.

<a id="GUC-WORK-MEM"></a>`work_mem` (`integer`)
:   쿼리 연산(예: 정렬이나 해시 테이블)이 임시 디스크 파일에 쓰기 전에 사용할 기본 최대 메모리 양을 설정합니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 4메가바이트(`4MB`)입니다. 복잡한 쿼리는 여러 정렬과 해시 연산을 동시에 수행할 수 있으며, 일반적으로 각 연산은 임시 파일에 데이터를 쓰기 시작하기 전에 이 값이 지정하는 만큼의 메모리를 사용할 수 있다는 점에 유의하세요. 또한 실행 중인 여러 세션이 이런 연산을 동시에 수행할 수 있습니다. 따라서 사용되는 전체 메모리는 `work_mem` 값의 몇 배가 될 수 있으므로, 값을 선택할 때 이 사실을 염두에 두어야 합니다. 정렬 연산은 `ORDER BY`, `DISTINCT`, 병합 조인에 사용됩니다. 해시 테이블은 해시 조인, 해시 기반 집계, memoize 노드, `IN` 서브쿼리의 해시 기반 처리에 사용됩니다.

    해시 기반 연산은 일반적으로 같은 일을 하는 정렬 기반 연산보다 사용 가능한 메모리에 더 민감합니다. 해시 테이블의 메모리 제한은 `work_mem`에 `hash_mem_multiplier`를 곱하여 계산합니다. 따라서 해시 기반 연산은 일반적인 `work_mem` 기본량을 초과하는 메모리를 사용할 수 있습니다.

<a id="GUC-HASH-MEM-MULTIPLIER"></a>`hash_mem_multiplier` (`floating point`)
:   해시 기반 연산이 사용할 수 있는 최대 메모리 양을 계산하는 데 사용합니다. 최종 제한은 `work_mem`에 `hash_mem_multiplier`를 곱하여 결정합니다. 기본값은 2.0이며, 해시 기반 연산은 일반적인 `work_mem` 기본량의 두 배를 사용합니다.

    쿼리 연산이 디스크로 넘치는 일이 자주 발생하는 환경에서는 `hash_mem_multiplier`를 늘리는 것을 고려하세요. 단순히 `work_mem`을 늘리면 메모리 압박(일반적으로 간헐적인 메모리 부족 오류의 형태로 나타남)이 생기는 경우에 특히 그렇습니다. 기본 설정인 2.0은 혼합 워크로드에서 효과적인 경우가 많습니다. `work_mem`을 이미 40MB 이상으로 늘린 환경에서는 2.0 - 8.0 범위 또는 그 이상의 더 높은 설정이 효과적일 수 있습니다.

<a id="GUC-MAINTENANCE-WORK-MEM"></a>`maintenance_work_mem` (`integer`)
:   `VACUUM`, `CREATE INDEX`, `ALTER TABLE ADD FOREIGN KEY` 같은 유지 관리 작업이 사용할 최대 메모리 양을 지정합니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 64메가바이트(`64MB`)입니다. 데이터베이스 세션은 한 번에 이런 작업을 하나만 실행할 수 있고, 일반적으로 하나의 설치에서 많은 작업이 동시에 실행되지는 않으므로, 이 값을 `work_mem`보다 훨씬 크게 설정해도 안전합니다. 더 크게 설정하면 vacuum 작업과 데이터베이스 덤프 복원의 성능이 향상될 수 있습니다.

    autovacuum이 실행되면 최대 [autovacuum_max_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-WORKERS)배까지 이 메모리가 할당될 수 있으므로, 기본값을 너무 높게 설정하지 않도록 주의하세요. [autovacuum_work_mem](#GUC-AUTOVACUUM-WORK-MEM)을 별도로 설정하여 이를 제어하는 것이 유용할 수 있습니다.

<a id="GUC-AUTOVACUUM-WORK-MEM"></a>`autovacuum_work_mem` (`integer`)
:   각 autovacuum 워커 프로세스가 사용할 최대 메모리 양을 지정합니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 -1이며, 대신 [maintenance_work_mem](#GUC-MAINTENANCE-WORK-MEM) 값을 사용해야 함을 나타냅니다. 이 설정은 다른 맥락에서 실행되는 `VACUUM`의 동작에는 영향을 주지 않습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-VACUUM-BUFFER-USAGE-LIMIT"></a>`vacuum_buffer_usage_limit` (`integer`)
:   `VACUUM`과 `ANALYZE` 명령이 사용하는 *버퍼 접근 전략*의 크기를 지정합니다. `0`으로 설정하면 작업이 `shared_buffers`를 제한 없이 사용할 수 있습니다. 그 외의 유효한 크기 범위는 `128 kB`부터 `16 GB`까지입니다. 지정한 크기가 `shared_buffers` 크기의 1/8을 초과하면 아무 알림 없이 그 값으로 제한됩니다. 기본값은 `2MB`입니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 이 매개변수는 언제든지 설정할 수 있습니다. [VACUUM](sql-vacuum.md)과 [ANALYZE](sql-analyze.md)에서는 `BUFFER_USAGE_LIMIT` 옵션을 전달하여 재정의할 수 있습니다. 더 높게 설정하면 `VACUUM`과 `ANALYZE`가 더 빨리 실행될 수 있지만, 너무 크게 설정하면 다른 유용한 페이지가 공유 버퍼에서 너무 많이 밀려날 수 있습니다.

<a id="GUC-LOGICAL-DECODING-WORK-MEM"></a>`logical_decoding_work_mem` (`integer`)
:   논리적 디코딩이 디코딩된 변경 사항 일부를 로컬 디스크에 쓰기 전에 사용할 최대 메모리 양을 지정합니다. 이는 스트리밍 논리적 복제 연결이 사용하는 메모리 양을 제한합니다. 기본값은 64메가바이트(`64MB`)입니다. 각 복제 연결은 이 크기의 버퍼를 하나만 사용하고, 일반적으로 하나의 설치에서 그런 연결이 동시에 많이 있지는 않으므로(`max_wal_senders`로 제한됨), 이 값을 `work_mem`보다 훨씬 높게 설정하여 디스크에 쓰는 디코딩된 변경 사항의 양을 줄여도 안전합니다.

<a id="GUC-COMMIT-TIMESTAMP-BUFFERS"></a>`commit_timestamp_buffers` (`integer`)
:   `pg_commit_ts`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `0`이며, `shared_buffers`/512를 최대 1024블록까지, 단 16블록 이상으로 요청합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MULTIXACT-MEMBER-BUFFERS"></a>`multixact_member_buffers` (`integer`)
:   `pg_multixact/members`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `32`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MULTIXACT-OFFSET-BUFFERS"></a>`multixact_offset_buffers` (`integer`)
:   `pg_multixact/offsets`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `16`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-NOTIFY-BUFFERS"></a>`notify_buffers` (`integer`)
:   `pg_notify`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `16`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-SERIALIZABLE-BUFFERS"></a>`serializable_buffers` (`integer`)
:   `pg_serial`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `32`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-SUBTRANSACTION-BUFFERS"></a>`subtransaction_buffers` (`integer`)
:   `pg_subtrans`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `0`이며, `shared_buffers`/512를 최대 1024블록까지, 단 16블록 이상으로 요청합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-TRANSACTION-BUFFERS"></a>`transaction_buffers` (`integer`)
:   `pg_xact`([표 66.1](https://www.postgresql.org/docs/19/storage-file-layout.html#PGDATA-CONTENTS-TABLE) 참고)의 내용을 캐시하는 데 사용할 공유 메모리 양을 지정합니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `0`이며, `shared_buffers`/512를 최대 1024블록까지, 단 16블록 이상으로 요청합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MAX-STACK-DEPTH"></a>`max_stack_depth` (`integer`)
:   서버 실행 스택의 안전한 최대 깊이를 지정합니다. 이 매개변수의 이상적인 설정은 커널이 적용하는 실제 스택 크기 제한(`ulimit -s`나 이에 해당하는 로컬 명령으로 설정)에서 1메가바이트 정도의 안전 여유를 뺀 값입니다. 스택 깊이는 서버의 모든 루틴에서 검사되는 것이 아니라 재귀할 가능성이 있는 주요 루틴에서만 검사되므로 안전 여유가 필요합니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본 설정은 2메가바이트(`2MB`)로, 보수적으로 작으며 충돌을 일으킬 가능성이 낮습니다. 하지만 복잡한 함수를 실행하기에는 너무 작을 수 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    `max_stack_depth`를 실제 커널 제한보다 높게 설정하면 폭주하는 재귀 함수가 개별 백엔드 프로세스를 충돌시킬 수 있습니다. PostgreSQL이 커널 제한을 알아낼 수 있는 플랫폼에서는 서버가 이 변수를 안전하지 않은 값으로 설정하는 것을 허용하지 않습니다. 하지만 모든 플랫폼이 이 정보를 제공하는 것은 아니므로 값을 선택할 때 주의하는 것이 좋습니다.

<a id="GUC-SHARED-MEMORY-TYPE"></a>`shared_memory_type` (`enum`)
:   PostgreSQL의 공유 버퍼와 다른 공유 데이터를 담는 주 공유 메모리 영역에 서버가 사용할 공유 메모리 구현을 지정합니다. 가능한 값은 `mmap`(`mmap`으로 할당된 익명 공유 메모리), `sysv`(`shmget`으로 할당된 System V 공유 메모리), `windows`(Windows 공유 메모리)입니다. 모든 플랫폼에서 모든 값이 지원되는 것은 아니며, 지원되는 첫 번째 옵션이 해당 플랫폼의 기본값입니다. 어떤 플랫폼에서도 기본값이 아닌 `sysv` 옵션은 큰 할당을 허용하기 위해 일반적으로 기본값이 아닌 커널 설정이 필요하므로([18.4.1절](kernel-resources.md#SYSVIPC) 참고) 대체로 사용을 권장하지 않습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-DYNAMIC-SHARED-MEMORY-TYPE"></a>`dynamic_shared_memory_type` (`enum`)
:   서버가 사용할 동적 공유 메모리 구현을 지정합니다. 가능한 값은 `posix`(`shm_open`으로 할당된 POSIX 공유 메모리), `sysv`(`shmget`으로 할당된 System V 공유 메모리), `windows`(Windows 공유 메모리), `mmap`(데이터 디렉터리에 저장된 메모리 매핑 파일을 사용하여 공유 메모리를 흉내 냄)입니다. 모든 플랫폼에서 모든 값이 지원되는 것은 아니며, 보통 지원되는 첫 번째 옵션이 해당 플랫폼의 기본값입니다. 어떤 플랫폼에서도 기본값이 아닌 `mmap` 옵션은 운영 체제가 수정된 페이지를 디스크에 반복해서 다시 써서 시스템 I/O 부하를 늘릴 수 있으므로 대체로 사용을 권장하지 않습니다. 하지만 디버깅할 때, `pg_dynshmem` 디렉터리가 RAM 디스크에 저장되어 있을 때, 또는 다른 공유 메모리 기능을 사용할 수 없을 때는 유용할 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MIN-DYNAMIC-SHARED-MEMORY"></a>`min_dynamic_shared_memory` (`integer`)
:   병렬 쿼리가 사용하도록 서버를 시작할 때 할당할 메모리 양을 지정합니다. 이 메모리 영역이 부족하거나 동시에 실행되는 쿼리로 소진되면, 새 병렬 쿼리는 `dynamic_shared_memory_type`으로 구성된 방법을 사용하여 운영 체제에서 추가 공유 메모리를 임시로 할당하려고 시도하며, 이는 메모리 관리 오버헤드 때문에 더 느릴 수 있습니다. `min_dynamic_shared_memory`로 시작할 때 할당된 메모리는 `huge_pages` 설정을 지원하는 운영 체제에서 그 설정의 영향을 받으며, 큰 페이지가 자동으로 관리되는 운영 체제에서는 그 이점을 얻을 가능성이 더 높을 수 있습니다. 기본값은 `0`(없음)입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.4.2. 디스크 {#RUNTIME-CONFIG-RESOURCE-DISK}

<a id="GUC-TEMP-FILE-LIMIT"></a>`temp_file_limit` (`integer`)
:   정렬 및 해시 임시 파일이나 유지된 커서의 저장 파일 같은 임시 파일에 프로세스가 사용할 수 있는 최대 디스크 공간을 지정합니다. 이 제한을 초과하려는 트랜잭션은 취소됩니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. `-1`(기본값)은 제한이 없다는 뜻입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 설정은 특정 PostgreSQL 프로세스가 사용하는 모든 임시 파일이 어느 한 순간에 사용하는 전체 공간을 제한합니다. 쿼리 실행에서 내부적으로 사용하는 임시 파일과 달리, 명시적인 임시 테이블에 사용되는 디스크 공간은 이 제한에 포함되지 *않는다는* 점에 유의하세요.

<a id="GUC-FILE-COPY-METHOD"></a>`file_copy_method` (`enum`)
:   파일을 복사하는 데 사용할 방법을 지정합니다. 가능한 값은 `COPY`(기본값)와 `CLONE`(운영 체제가 지원하는 경우)입니다.

    이 매개변수는 다음에 영향을 줍니다.

    -   `CREATE DATABASE ... STRATEGY=FILE_COPY`

    -   `ALTER DATABASE ... SET TABLESPACE ...`

    `CLONE`은 `copy_file_range()`(Linux, FreeBSD) 또는 `copyfile`(macOS) 시스템 호출을 사용하며, 일부 파일 시스템에서 커널이 디스크 블록을 공유하거나 작업을 하위 계층으로 내려보낼 수 있게 합니다.

<a id="GUC-FILE-EXTEND-METHOD"></a>`file_extend_method` (`enum`)
:   `COPY` 같은 대량 작업 중에 데이터 파일을 확장하는 데 사용할 방법을 지정합니다. 운영 체제에 따라 사용 가능한 첫 번째 옵션이 기본값으로 사용됩니다.

    -   `posix_fallocate`(Unix)는 디스크 공간을 할당하는 표준 POSIX 인터페이스를 사용하지만, 일부 시스템에는 없습니다. 이 함수가 있더라도 기반 파일 시스템이 지원하지 않으면 이 옵션은 아무 알림 없이 `write_zeros`로 대체됩니다. 현재 버전의 BTRFS는 이 옵션을 사용하면 압축을 비활성화하는 것으로 알려져 있습니다. 이 함수가 있는 시스템에서는 이것이 기본값입니다.

    -   `write_zeros`는 0 바이트로 채운 블록을 기록하여 파일을 확장합니다. `posix_fallocate` 함수가 없는 시스템에서는 이것이 기본값입니다.

    데이터 파일을 8블록 이하로 확장할 때는 항상 `write_zeros` 방법을 사용합니다.

<a id="GUC-MAX-NOTIFY-QUEUE-PAGES"></a>`max_notify_queue_pages` (`integer`)
:   [NOTIFY](sql-notify.md) / [LISTEN](sql-listen.md) 큐에 할당되는 최대 페이지 수를 지정합니다. 기본값은 1048576입니다. 8KB 페이지에서는 최대 8GB의 디스크 공간을 소비할 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.4.3. 커널 리소스 사용 {#RUNTIME-CONFIG-RESOURCE-KERNEL}

<a id="GUC-MAX-FILES-PER-PROCESS"></a>`max_files_per_process` (`integer`)
:   각 서버 하위 프로세스가 동시에 열어 둘 수 있는 최대 파일 수를 설정합니다. postmaster에서 이미 연 파일은 이 제한에 포함되지 않습니다. 기본값은 파일 1000개입니다.

    커널이 안전한 프로세스별 제한을 적용하고 있다면 이 설정을 걱정할 필요가 없습니다. 하지만 일부 플랫폼(특히 대부분의 BSD 시스템)에서는, 많은 프로세스가 모두 그만큼의 파일을 열려고 하면 시스템이 실제로 지원할 수 있는 것보다 훨씬 많은 파일을 개별 프로세스가 열도록 커널이 허용합니다. "Too many open files" 실패가 나타난다면 이 설정을 줄여 보세요. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.4.4. 타이밍 {#RUNTIME-CONFIG-RESOURCE-TIME}

<a id="GUC-TIMING-CLOCK-SOURCE"></a>`timing_clock_source` (`enum`)
:   OS나 전용 CPU 명령어를 사용하여 시간을 측정하는 방법을 선택합니다. 가능한 값은 다음과 같습니다.

    -   `auto`(지원되는 x86-64 CPU에서는 자동으로 TSC 클록 소스를 선택하고, 그렇지 않으면 OS 시스템 클록을 사용)

    -   `system`(OS 시스템 클록을 사용하여 시간을 측정)

    -   `tsc`(CPU 명령어로 시간을 측정. 예를 들어 x86-64에서는 `RDTSC`/`RDTSCP` 사용)

    기본값은 `auto`입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다. 쿼리를 실행하는 동안 설정을 변경하는 것은 권장하지 않으며, 구간 측정 시간이 크게 튀거나 음수 값이 나올 수 있습니다.

    활성화하면 x86-64의 Time-Stamp Counter에서 이름을 딴 TSC 클록 소스가 시간 간격을 측정할 때 전용 CPU 명령어를 사용합니다. OS 시스템 클록을 읽는 것에 비해 시간 측정 오버헤드가 줄어들고, 예를 들어 `EXPLAIN ANALYZE`에서 실제 실행 시간에 더해지는 측정 오차도 줄어듭니다.

    x86-64 CPU에서 TSC 클록 소스는 `EXPLAIN ANALYZE`에 `RDTSC` 명령어를 사용합니다. 더 높은 정밀도가 필요한 측정에는 CPU 명령어 재정렬로 인한 부정확성을 피하는 `RDTSCP` 명령어를 사용합니다. TSC 클록 소스는 오래된 x86-64 CPU와 다른 아키텍처에서는 지원되지 않으며, 에뮬레이션된 TSC를 사용하는 시스템에서는 시스템 클록 소스보다 느릴 가능성이 크므로 권장하지 않습니다.

    어떤 클록 소스를 사용할지 결정하는 데 도움을 얻으려면 [pg_test_timing](pgtesttiming.md) 유틸리티를 실행하여 TSC를 사용할 수 있는지 확인하고 시간 측정을 수행할 수 있습니다.

## 19.4.5. 백그라운드 라이터 {#RUNTIME-CONFIG-RESOURCE-BACKGROUND-WRITER}

*백그라운드 라이터*라는 별도의 서버 프로세스가 있으며, 그 역할은 "더티"(새로 만들어졌거나 수정된) 공유 버퍼를 쓰는 것입니다. 깨끗한 공유 버퍼의 수가 부족해 보이면 백그라운드 라이터는 일부 더티 버퍼를 파일 시스템에 쓰고 깨끗하다고 표시합니다. 이렇게 하면 사용자 쿼리를 처리하는 서버 프로세스가 깨끗한 버퍼를 찾지 못하여 더티 버퍼를 직접 써야 할 가능성이 줄어듭니다. 하지만 백그라운드 라이터는 전체적으로 I/O 부하를 순증시킵니다. 반복해서 더티 상태가 되는 페이지가 다른 경우라면 체크포인트 간격마다 한 번만 쓰일 수 있지만, 백그라운드 라이터는 같은 간격 안에서 더티 상태가 될 때마다 여러 번 쓸 수 있기 때문입니다. 이 하위 절에서 설명하는 매개변수를 사용하여 필요에 맞게 동작을 조정할 수 있습니다.

<a id="GUC-BGWRITER-DELAY"></a>`bgwriter_delay` (`integer`)
:   백그라운드 라이터의 활동 라운드 사이의 지연 시간을 지정합니다. 각 라운드에서 라이터는 일정 수(다음 매개변수로 제어 가능)의 더티 버퍼를 씁니다. 그런 다음 `bgwriter_delay` 동안 대기하고 이를 반복합니다. 다만 버퍼 풀에 더티 버퍼가 없으면 `bgwriter_delay`와 관계없이 더 오래 대기합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 200밀리초(`200ms`)입니다. 일부 시스템에서는 대기 지연의 실질적인 분해능이 10밀리초이므로, `bgwriter_delay`를 10의 배수가 아닌 값으로 설정하면 그다음으로 큰 10의 배수로 설정한 것과 결과가 같을 수 있다는 점에 유의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-BGWRITER-LRU-MAXPAGES"></a>`bgwriter_lru_maxpages` (`integer`)
:   각 라운드에서 백그라운드 라이터는 이 수를 초과하는 버퍼를 쓰지 않습니다. 0으로 설정하면 백그라운드 쓰기가 비활성화됩니다. (별도의 전용 보조 프로세스가 관리하는 체크포인트는 영향을 받지 않는다는 점에 유의하세요.) 기본값은 버퍼 100개입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-BGWRITER-LRU-MULTIPLIER"></a>`bgwriter_lru_multiplier` (`floating point`)
:   각 라운드에서 쓰는 더티 버퍼의 수는 최근 라운드 동안 서버 프로세스가 필요로 한 새 버퍼의 수를 기준으로 합니다. 최근 평균 필요량에 `bgwriter_lru_multiplier`를 곱하여 다음 라운드에 필요할 버퍼 수를 추정합니다. 그만큼의 깨끗하고 재사용 가능한 버퍼가 확보될 때까지 더티 버퍼를 씁니다. (단, 라운드마다 `bgwriter_lru_maxpages`개를 초과하여 쓰지 않습니다.) 따라서 1.0으로 설정하면 필요할 것으로 예측되는 수만큼 정확히 쓰는 "적시(just in time)" 정책을 나타냅니다. 값이 크면 수요 급증에 대비한 여유가 생기고, 값이 작으면 의도적으로 서버 프로세스가 쓰도록 남겨 둡니다. 기본값은 2.0입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-BGWRITER-FLUSH-AFTER"></a>`bgwriter_flush_after` (`integer`)
:   백그라운드 라이터가 이 양을 초과하여 데이터를 쓸 때마다, OS가 이 쓰기를 기반 저장소로 내보내도록 강제하려고 시도합니다. 이렇게 하면 커널 페이지 캐시의 더티 데이터 양이 제한되어, 체크포인트 끝에서 `fsync`가 실행될 때나 OS가 백그라운드에서 데이터를 더 큰 묶음으로 다시 쓸 때 멈춤이 발생할 가능성이 줄어듭니다. 그 결과 트랜잭션 지연 시간이 크게 줄어드는 경우가 많지만, 특히 워크로드가 [shared_buffers](#GUC-SHARED-BUFFERS)보다 크고 OS의 페이지 캐시보다 작은 경우처럼 성능이 저하될 수 있는 경우도 있습니다. 일부 플랫폼에서는 이 설정이 효과가 없을 수 있습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 유효한 범위는 강제 쓰기를 비활성화하는 `0`부터 `2MB`까지입니다. 기본값은 Linux에서는 `512kB`이고 그 외에서는 `0`입니다. (`BLCKSZ`가 8kB가 아니면 기본값과 최댓값은 그에 비례하여 조정됩니다.) 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

`bgwriter_lru_maxpages`와 `bgwriter_lru_multiplier`의 값을 작게 하면 백그라운드 라이터로 인한 추가 I/O 부하는 줄지만, 서버 프로세스가 직접 써야 할 가능성이 커져 대화형 쿼리가 지연됩니다.

## 19.4.6. I/O {#RUNTIME-CONFIG-RESOURCE-IO}

<a id="GUC-BACKEND-FLUSH-AFTER"></a>`backend_flush_after` (`integer`)
:   단일 백엔드가 이 양을 초과하여 데이터를 쓸 때마다, OS가 이 쓰기를 기반 저장소로 내보내도록 강제하려고 시도합니다. 이렇게 하면 커널 페이지 캐시의 더티 데이터 양이 제한되어, 체크포인트 끝에서 `fsync`가 실행될 때나 OS가 백그라운드에서 데이터를 더 큰 묶음으로 다시 쓸 때 멈춤이 발생할 가능성이 줄어듭니다. 그 결과 트랜잭션 지연 시간이 크게 줄어드는 경우가 많지만, 특히 워크로드가 [shared_buffers](#GUC-SHARED-BUFFERS)보다 크고 OS의 페이지 캐시보다 작은 경우처럼 성능이 저하될 수 있는 경우도 있습니다. 일부 플랫폼에서는 이 설정이 효과가 없을 수 있습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 유효한 범위는 강제 쓰기를 비활성화하는 `0`부터 `2MB`까지입니다. 기본값은 `0`, 즉 강제 쓰기를 하지 않는 것입니다. (`BLCKSZ`가 8kB가 아니면 최댓값은 그에 비례하여 조정됩니다.)

<a id="GUC-EFFECTIVE-IO-CONCURRENCY"></a>`effective_io_concurrency` (`integer`)
:   PostgreSQL이 동시에 실행할 수 있을 것으로 예상하는 저장소 I/O 작업의 수를 설정합니다. 이 값을 높이면 개별 PostgreSQL 세션이 병렬로 시작하려고 시도하는 I/O 작업 수가 늘어납니다. 허용 범위는 `1`부터 `1000`까지이며, `0`은 비동기 I/O 요청을 비활성화합니다. 기본값은 `16`입니다.

    값을 높이는 것은 쿼리가 눈에 띄는 I/O 지연을 겪는 지연 시간이 긴 저장소와 IOPS가 높은 디바이스에서 가장 큰 효과가 있습니다. 값을 불필요하게 높이면 시스템의 모든 쿼리에서 I/O 지연 시간이 늘어날 수 있습니다.

    프리페치 조언을 지원하는 시스템에서는 `effective_io_concurrency`가 프리페치 거리도 제어합니다.

    같은 이름의 테이블스페이스 매개변수를 설정하여 특정 테이블스페이스의 테이블에 대해 이 값을 재정의할 수 있습니다([ALTER TABLESPACE](sql-altertablespace.md) 참고).

<a id="GUC-MAINTENANCE-IO-CONCURRENCY"></a>`maintenance_io_concurrency` (`integer`)
:   `effective_io_concurrency`와 비슷하지만, 여러 클라이언트 세션을 대신하여 수행하는 유지 관리 작업에 사용됩니다.

    기본값은 `16`입니다. 같은 이름의 테이블스페이스 매개변수를 설정하여 특정 테이블스페이스의 테이블에 대해 이 값을 재정의할 수 있습니다([ALTER TABLESPACE](sql-altertablespace.md) 참고).

<a id="GUC-IO-MAX-COMBINE-LIMIT"></a>`io_max_combine_limit` (`integer`)
:   I/O를 결합하는 작업에서 가장 큰 I/O 크기를 제어하며, 사용자가 설정할 수 있는 매개변수 `io_combine_limit`을 아무 알림 없이 제한합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 가능한 최대 크기는 운영 체제와 블록 크기에 따라 다르지만, 일반적으로 Unix에서는 1MB이고 Windows에서는 128kB입니다. 기본값은 128kB입니다.

<a id="GUC-IO-COMBINE-LIMIT"></a>`io_combine_limit` (`integer`)
:   I/O를 결합하는 작업에서 가장 큰 I/O 크기를 제어합니다. `io_max_combine_limit` 매개변수보다 높게 설정하면 아무 알림 없이 더 낮은 값을 대신 사용하므로, I/O 크기를 늘리려면 둘 다 높여야 할 수 있습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 가능한 최대 크기는 운영 체제와 블록 크기에 따라 다르지만, 일반적으로 Unix에서는 1MB이고 Windows에서는 128kB입니다. 기본값은 128kB입니다.

<a id="GUC-IO-MAX-CONCURRENCY"></a>`io_max_concurrency` (`integer`)
:   한 프로세스가 동시에 실행할 수 있는 최대 I/O 작업 수를 제어합니다.

    기본 설정인 `-1`은 [shared_buffers](#GUC-SHARED-BUFFERS)와 최대 프로세스 수([max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS), [autovacuum_worker_slots](runtime-config-vacuum.md#GUC-AUTOVACUUM-WORKER-SLOTS), [max_worker_processes](#GUC-MAX-WORKER-PROCESSES), [max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS))를 바탕으로 수를 선택하지만 `64`를 넘지 않습니다.

    이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-IO-METHOD"></a>`io_method` (`enum`)
:   비동기 I/O를 실행하는 방법을 선택합니다. 가능한 값은 다음과 같습니다.

    -   `worker`(워커 프로세스를 사용하여 비동기 I/O 실행)

    -   `io_uring`(io_uring을 사용하여 비동기 I/O 실행. [`--with-liburing`](install-make.md#CONFIGURE-OPTION-WITH-LIBURING) / [`-Dliburing`](install-meson.md#CONFIGURE-WITH-LIBURING-MESON)으로 빌드해야 함)

    -   `sync`(비동기로 실행할 수 있는 I/O를 동기적으로 실행)

    기본값은 `worker`입니다.

    이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-IO-MIN-WORKERS"></a>`io_min_workers` (`integer`)
:   I/O 워커 프로세스의 최소 수를 설정합니다. 기본값은 2입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    [io_method](#GUC-IO-METHOD)가 `worker`로 설정된 경우에만 효과가 있습니다.

<a id="GUC-IO-MAX-WORKERS"></a>`io_max_workers` (`integer`)
:   I/O 워커 프로세스의 최대 수를 설정합니다. 기본값은 8입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    [io_method](#GUC-IO-METHOD)가 `worker`로 설정된 경우에만 효과가 있습니다.

<a id="GUC-IO-WORKER-IDLE-TIMEOUT"></a>`io_worker_idle_timeout` (`integer`)
:   완전히 유휴 상태인 I/O 워커 프로세스가 종료되기까지의 시간을 설정하며, 수요에 맞게 풀의 크기를 줄입니다. 기본값은 1분입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    [io_method](#GUC-IO-METHOD)가 `worker`로 설정된 경우에만 효과가 있습니다.

<a id="GUC-IO-WORKER-LAUNCH-INTERVAL"></a>`io_worker_launch_interval` (`integer`)
:   또 다른 I/O 워커를 시작할 수 있기까지의 최소 시간을 설정합니다. 이렇게 하면 지속되지 않는 활동 급증 때문에 워커를 너무 많이 만드는 것을 피할 수 있습니다. 기본값은 100ms입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    [io_method](#GUC-IO-METHOD)가 `worker`로 설정된 경우에만 효과가 있습니다.

## 19.4.7. 워커 프로세스 {#RUNTIME-CONFIG-RESOURCE-WORKER-PROCESSES}

<a id="GUC-MAX-WORKER-PROCESSES"></a>`max_worker_processes` (`integer`)
:   클러스터가 지원할 수 있는 최대 백그라운드 프로세스 수를 설정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 기본값은 8입니다.

    대기 서버를 실행할 때는 이 매개변수를 주 서버의 값과 같거나 더 큰 값으로 설정해야 합니다. 그렇지 않으면 대기 서버에서 쿼리가 허용되지 않습니다.

    이 값을 변경할 때는 [max_parallel_workers](#GUC-MAX-PARALLEL-WORKERS), [autovacuum_max_parallel_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS), [max_parallel_maintenance_workers](#GUC-MAX-PARALLEL-MAINTENANCE-WORKERS), [max_parallel_workers_per_gather](#GUC-MAX-PARALLEL-WORKERS-PER-GATHER)도 함께 조정하는 것을 고려하세요.

<a id="GUC-MAX-PARALLEL-WORKERS-PER-GATHER"></a>`max_parallel_workers_per_gather` (`integer`)
:   단일 `Gather` 또는 `Gather Merge` 노드가 시작할 수 있는 최대 워커 수를 설정합니다. 병렬 워커는 [max_worker_processes](#GUC-MAX-WORKER-PROCESSES)로 설정한 프로세스 풀에서 가져오며 [max_parallel_workers](#GUC-MAX-PARALLEL-WORKERS)로 제한됩니다. 런타임에 요청한 수만큼의 워커를 실제로 사용할 수 없을 수도 있다는 점에 유의하세요. 그런 경우 플랜은 예상보다 적은 워커로 실행되며, 이는 비효율적일 수 있습니다. 기본값은 2입니다. 이 값을 0으로 설정하면 병렬 쿼리 실행이 비활성화됩니다.

    병렬 쿼리는 병렬이 아닌 쿼리보다 리소스를 훨씬 많이 소비할 수 있다는 점에 유의하세요. 각 워커 프로세스는 완전히 별개의 프로세스이며 시스템에 추가 사용자 세션과 거의 같은 영향을 주기 때문입니다. 이 설정의 값을 선택할 때, 그리고 [work_mem](#GUC-WORK-MEM)처럼 리소스 사용을 제어하는 다른 설정을 구성할 때 이 점을 고려해야 합니다. `work_mem` 같은 리소스 제한은 각 워커에 개별적으로 적용되므로, 전체 사용량은 단일 프로세스에서 일반적으로 사용하는 것보다 모든 프로세스를 합하면 훨씬 높을 수 있습니다. 예를 들어 워커 4개를 사용하는 병렬 쿼리는 워커를 전혀 사용하지 않는 쿼리보다 CPU 시간, 메모리, I/O 대역폭 등을 최대 5배까지 사용할 수 있습니다.

    병렬 쿼리에 대한 자세한 내용은 [15장](parallel-query.md)을 참고하세요.

<a id="GUC-MAX-PARALLEL-MAINTENANCE-WORKERS"></a>`max_parallel_maintenance_workers` (`integer`)
:   단일 유틸리티 명령이 시작할 수 있는 최대 병렬 워커 수를 설정합니다. 현재 병렬 워커 사용을 지원하는 병렬 유틸리티 명령은 B-트리, GIN, BRIN 인덱스를 빌드할 때의 `CREATE INDEX`와 `FULL` 옵션이 없는 `VACUUM`입니다. 병렬 워커는 [max_worker_processes](#GUC-MAX-WORKER-PROCESSES)로 설정한 프로세스 풀에서 가져오며 [max_parallel_workers](#GUC-MAX-PARALLEL-WORKERS)로 제한됩니다. 런타임에 요청한 수만큼의 워커를 실제로 사용할 수 없을 수도 있다는 점에 유의하세요. 그런 경우 유틸리티 작업은 예상보다 적은 워커로 실행됩니다. 기본값은 2입니다. 이 값을 0으로 설정하면 유틸리티 명령에서 병렬 워커를 사용하지 않습니다.

    병렬 유틸리티 명령은 같은 일을 하는 병렬이 아닌 작업보다 메모리를 크게 더 소비하지 않아야 한다는 점에 유의하세요. 이 전략은 일반적으로 워커 프로세스별로 리소스 제한이 적용되는 병렬 쿼리의 전략과 다릅니다. 병렬 유틸리티 명령은 병렬 워커 프로세스 수와 관계없이 리소스 제한 `maintenance_work_mem`을 유틸리티 명령 전체에 적용되는 제한으로 취급합니다. 하지만 병렬 유틸리티 명령은 여전히 CPU 리소스와 I/O 대역폭을 훨씬 많이 소비할 수 있습니다.

<a id="GUC-MAX-PARALLEL-WORKERS"></a>`max_parallel_workers` (`integer`)
:   클러스터가 병렬 작업을 위해 지원할 수 있는 최대 워커 수를 설정합니다. 기본값은 8입니다. 이 값을 늘리거나 줄일 때는 [max_parallel_maintenance_workers](#GUC-MAX-PARALLEL-MAINTENANCE-WORKERS)와 [max_parallel_workers_per_gather](#GUC-MAX-PARALLEL-WORKERS-PER-GATHER)도 함께 조정하는 것을 고려하세요. 또한 병렬 워커는 [max_worker_processes](#GUC-MAX-WORKER-PROCESSES)로 설정한 워커 프로세스 풀에서 가져오므로, 이 값을 그 설정보다 높게 설정해도 효과가 없다는 점에 유의하세요.

<a id="GUC-PARALLEL-LEADER-PARTICIPATION"></a>`parallel_leader_participation` (`boolean`)
:   리더 프로세스가 워커 프로세스를 기다리는 대신 `Gather`와 `Gather Merge` 노드 아래의 쿼리 플랜을 실행할 수 있게 합니다. 기본값은 `on`입니다. 이 값을 `off`로 설정하면 리더가 튜플을 충분히 빨리 읽지 않아 워커가 차단될 가능성은 줄지만, 리더 프로세스는 첫 번째 튜플을 만들어 내기 전에 워커 프로세스가 시작되기를 기다려야 합니다. 리더가 성능에 도움이 되거나 방해가 되는 정도는 플랜 타입, 워커 수, 쿼리 지속 시간에 따라 달라집니다.
