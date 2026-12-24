<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-preset.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.15. 사전 설정 옵션 {#RUNTIME-CONFIG-PRESET}

다음 "매개변수"는 읽기 전용입니다. 따라서 예제 `postgresql.conf` 파일에서 제외되어 있습니다. 이 옵션들은 특정 애플리케이션, 특히 관리용 프런트엔드가 관심을 가질 만한 PostgreSQL 동작의 여러 측면을 보고합니다. 대부분은 PostgreSQL을 컴파일하거나 설치할 때 결정됩니다.

<a id="GUC-BLOCK-SIZE"></a>`block_size` (`integer`)
:   디스크 블록의 크기를 보고합니다. 서버를 빌드할 때 `BLCKSZ` 값으로 결정됩니다. 기본값은 8192바이트입니다. 일부 구성 변수(예: [shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS))의 의미는 `block_size`의 영향을 받습니다. 자세한 내용은 [19.4절](runtime-config-resource.md)을 참고하세요.

<a id="GUC-DATA-CHECKSUMS"></a>`data_checksums` (`bool`)
:   이 클러스터의 데이터 체크섬 상태를 보고합니다. 자세한 내용은 [28.2절](checksums.md)을 참고하세요.

<a id="GUC-DATA-DIRECTORY-MODE"></a>`data_directory_mode` (`integer`)
:   Unix 시스템에서 이 매개변수는 서버가 시작될 때 데이터 디렉터리([data_directory](runtime-config-file-locations.md#GUC-DATA-DIRECTORY)로 정의됨)의 권한을 보고합니다. (Microsoft Windows에서 이 매개변수는 항상 `0700`을 표시합니다.) 자세한 내용은 [initdb `-g` 옵션](app-initdb.md#APP-INITDB-ALLOW-GROUP-ACCESS)을 참고하세요.

<a id="GUC-DEBUG-ASSERTIONS"></a>`debug_assertions` (`boolean`)
:   PostgreSQL이 어설션을 활성화하여 빌드되었는지 보고합니다. PostgreSQL을 빌드할 때 `USE_ASSERT_CHECKING` 매크로가 정의되면(예: `configure` 옵션 `--enable-cassert` 사용) 그렇게 됩니다. 기본적으로 PostgreSQL은 어설션 없이 빌드됩니다.

<a id="GUC-DEBUG-EXEC-BACKEND"></a>`debug_exec_backend` (`boolean`)
:   PostgreSQL이 `EXEC_BACKEND`를 활성화하여 빌드되었는지 보고합니다. Windows이거나 PostgreSQL을 빌드할 때 `EXEC_BACKEND` 매크로가 정의되면 그렇게 됩니다.

<a id="GUC-EFFECTIVE-WAL-LEVEL"></a>`effective_wal_level` (`enum`)
:   현재 시스템에 실제로 적용되고 있는 WAL 로깅 수준을 보고합니다. 이 매개변수는 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)과 같은 값 집합을 공유하지만, 구성된 설정이 아니라 실제로 작동하는 WAL 수준을 반영합니다. 가능한 값에 대한 설명은 `wal_level` 매개변수 문서를 참고하세요.

    특정 상황에서 유효 WAL 수준은 구성된 `wal_level`과 다를 수 있습니다. 예를 들어 `wal_level`이 `replica`로 설정되어 있고 시스템에 하나 이상의 논리적 복제 슬롯이 있으면, `effective_wal_level`은 시스템이 `logical` 수준에 해당하는 WAL 레코드를 유지하고 있음을 나타내기 위해 `logical`을 표시합니다.

    대기 서버에서 `effective_wal_level`은 복제 체인에서 가장 상위에 있는 업스트림 서버의 `effective_wal_level` 값과 일치합니다.

<a id="GUC-HUGE-PAGES-STATUS"></a>`huge_pages_status` (`enum`)
:   현재 인스턴스의 대형 페이지 상태를 보고합니다. `on`, `off` 또는 (`postgres -C`로 표시한 경우) `unknown`입니다. 이 매개변수는 `huge_pages=try`에서 대형 페이지 할당이 성공했는지 판단하는 데 유용합니다. 자세한 내용은 [huge_pages](runtime-config-resource.md#GUC-HUGE-PAGES)를 참고하세요.

<a id="GUC-INTEGER-DATETIMES"></a>`integer_datetimes` (`boolean`)
:   PostgreSQL이 64비트 정수 날짜와 시간을 지원하도록 빌드되었는지 보고합니다. PostgreSQL 10부터 항상 `on`입니다.

<a id="GUC-IN-HOT-STANDBY"></a>`in_hot_standby` (`boolean`)
:   서버가 현재 핫 스탠바이 모드인지 보고합니다. `on`이면 모든 트랜잭션이 강제로 읽기 전용이 됩니다. 세션 안에서 이 값은 서버가 주 서버로 승격되는 경우에만 변경될 수 있습니다. 자세한 내용은 [26.4절](hot-standby.md)을 참고하세요.

<a id="GUC-MAX-FUNCTION-ARGS"></a>`max_function_args` (`integer`)
:   함수 인수의 최대 수를 보고합니다. 서버를 빌드할 때 `FUNC_MAX_ARGS` 값으로 결정됩니다. 기본값은 인수 100개입니다.

<a id="GUC-MAX-IDENTIFIER-LENGTH"></a>`max_identifier_length` (`integer`)
:   식별자의 최대 길이를 보고합니다. 서버를 빌드할 때 `NAMEDATALEN` 값에서 1을 뺀 값으로 결정됩니다. `NAMEDATALEN`의 기본값은 64이므로 `max_identifier_length`의 기본값은 63바이트이며, 멀티바이트 인코딩을 사용할 때는 63자보다 적을 수 있습니다.

<a id="GUC-MAX-INDEX-KEYS"></a>`max_index_keys` (`integer`)
:   인덱스 키의 최대 수를 보고합니다. 서버를 빌드할 때 `INDEX_MAX_KEYS` 값으로 결정됩니다. 기본값은 키 32개입니다.

<a id="GUC-NUM-OS-SEMAPHORES"></a>`num_os_semaphores` (`integer`)
:   구성된 허용 연결 수([max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)), 허용되는 autovacuum 워커 프로세스([autovacuum_max_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-WORKERS)), 허용되는 WAL 송신 프로세스([max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)), 허용되는 백그라운드 프로세스([max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)) 등을 바탕으로 서버에 필요한 세마포어 수를 보고합니다.

<a id="GUC-SEGMENT-SIZE"></a>`segment_size` (`integer`)
:   파일 세그먼트 안에 저장할 수 있는 블록(페이지)의 수를 보고합니다. 서버를 빌드할 때 `RELSEG_SIZE` 값으로 결정됩니다. 세그먼트 파일의 최대 크기(바이트)는 `segment_size`에 `block_size`를 곱한 값과 같으며, 기본적으로 1GB입니다.

<a id="GUC-SERVER-ENCODING"></a>`server_encoding` (`string`)
:   데이터베이스 인코딩(문자 집합)을 보고합니다. 데이터베이스를 생성할 때 결정됩니다. 일반적으로 클라이언트는 [client_encoding](runtime-config-client.md#GUC-CLIENT-ENCODING)의 값에만 신경 쓰면 됩니다.

<a id="GUC-SERVER-VERSION"></a>`server_version` (`string`)
:   서버의 버전 번호를 보고합니다. 서버를 빌드할 때 `PG_VERSION` 값으로 결정됩니다.

<a id="GUC-SERVER-VERSION-NUM"></a>`server_version_num` (`integer`)
:   서버의 버전 번호를 정수로 보고합니다. 서버를 빌드할 때 `PG_VERSION_NUM` 값으로 결정됩니다.

<a id="GUC-SHARED-MEMORY-SIZE"></a>`shared_memory_size` (`integer`)
:   가장 가까운 메가바이트로 올림한 주 공유 메모리 영역의 크기를 보고합니다.

<a id="GUC-SHARED-MEMORY-SIZE-IN-HUGE-PAGES"></a>`shared_memory_size_in_huge_pages` (`integer`)
:   지정한 [huge_page_size](runtime-config-resource.md#GUC-HUGE-PAGE-SIZE)를 바탕으로 주 공유 메모리 영역에 필요한 대형 페이지 수를 보고합니다. 대형 페이지가 지원되지 않으면 `-1`입니다.

    이 설정은 Linux에서만 지원됩니다. 다른 플랫폼에서는 항상 `-1`로 설정됩니다. Linux에서 대형 페이지를 사용하는 방법에 대한 자세한 내용은 [18.4.5절](kernel-resources.md#LINUX-HUGE-PAGES)을 참고하세요.

<a id="GUC-SSL-LIBRARY"></a>`ssl_library` (`string`)
:   이 PostgreSQL 서버를 빌드할 때 사용한 SSL 라이브러리의 이름(현재 이 인스턴스에서 SSL이 구성되어 있지 않거나 사용 중이 아니더라도)을 보고합니다. 예를 들어 `OpenSSL`이며, 없으면 빈 문자열입니다.

<a id="GUC-WAL-BLOCK-SIZE"></a>`wal_block_size` (`integer`)
:   WAL 디스크 블록의 크기를 보고합니다. 서버를 빌드할 때 `XLOG_BLCKSZ` 값으로 결정됩니다. 기본값은 8192바이트입니다.

<a id="GUC-WAL-SEGMENT-SIZE"></a>`wal_segment_size` (`integer`)
:   미리 쓰기 로그 세그먼트의 크기를 보고합니다. 기본값은 16MB입니다. 자세한 내용은 [28.5절](wal-configuration.md)을 참고하세요.
