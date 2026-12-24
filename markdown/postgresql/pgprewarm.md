<!-- 원문: https://www.postgresql.org/docs/19/pgprewarm.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.31. pg_prewarm: 릴레이션 데이터를 버퍼 캐시에 미리 로드 {#PGPREWARM}

`pg_prewarm` 모듈은 릴레이션 데이터를 운영 체제 버퍼 캐시나 PostgreSQL 버퍼 캐시에 로드하는 편리한 방법을 제공합니다. 프리워밍(prewarming)은 `pg_prewarm` 함수를 사용하여 수동으로 수행할 수도 있고, [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `pg_prewarm`을 포함하여 자동으로 수행할 수도 있습니다. 후자의 경우 시스템은 공유 버퍼의 내용을 `autoprewarm.blocks`라는 파일에 주기적으로 기록하는 백그라운드 워커를 실행하며, 재시작 후 2개의 백그라운드 워커를 사용하여 같은 블록을 다시 로드합니다.

## F.31.1. 함수 {#PGPREWARM-FUNCS}

```text
pg_prewarm(regclass, mode text default 'buffer', fork text default 'main',
           first_block int8 default null,
           last_block int8 default null) RETURNS int8
```

첫 번째 인수는 프리워밍할 릴레이션입니다. 두 번째 인수는 아래에서 더 다루는, 사용할 프리워밍 방법입니다. 세 번째는 프리워밍할 릴레이션 포크이며 보통 `main`입니다. 네 번째 인수는 프리워밍할 첫 번째 블록 번호입니다(`NULL`은 0의 동의어로 받아들여집니다). 다섯 번째 인수는 프리워밍할 마지막 블록 번호입니다(`NULL`은 릴레이션의 마지막 블록까지 프리워밍한다는 의미입니다). 반환 값은 프리워밍된 블록의 수입니다.

사용할 수 있는 프리워밍 방법은 세 가지입니다. `prefetch`는 운영 체제가 지원하면 운영 체제에 비동기 프리페치 요청을 보내고, 그렇지 않으면 오류를 발생시킵니다. `read`는 요청한 범위의 블록을 읽습니다. `prefetch`와 달리 동기적이며 모든 플랫폼과 빌드에서 지원되지만 더 느릴 수 있습니다. `buffer`는 요청한 범위의 블록을 데이터베이스 버퍼 캐시로 읽어 들입니다.

이 방법 중 어느 것을 사용하든, 캐시할 수 있는 것보다 많은 블록(`prefetch`나 `read`를 사용할 때는 OS가, `buffer`를 사용할 때는 PostgreSQL이 캐시할 수 있는 양)을 프리워밍하려고 하면, 번호가 높은 블록을 읽어 들이면서 번호가 낮은 블록이 축출될 가능성이 높다는 점에 유의하세요. 프리워밍된 데이터는 캐시 축출로부터 특별한 보호를 받지도 않으므로, 다른 시스템 활동이 새로 프리워밍된 블록을 읽은 직후에 축출할 수도 있습니다. 반대로 프리워밍이 캐시에서 다른 데이터를 축출할 수도 있습니다. 이러한 이유로 프리워밍은 보통 캐시가 대부분 비어 있는 시작 시에 가장 유용합니다.

```text
autoprewarm_start_worker() RETURNS void
```

주 autoprewarm 워커를 시작합니다. 이는 보통 자동으로 이루어지지만, 서버 시작 시점에 자동 프리워밍이 구성되어 있지 않았고 나중에 워커를 시작하려는 경우에 유용합니다.

```text
autoprewarm_dump_now() RETURNS int8
```

`autoprewarm.blocks`를 즉시 업데이트합니다. 이는 autoprewarm 워커가 실행되고 있지 않지만 다음 재시작 후에 실행할 것으로 예상하는 경우 유용할 수 있습니다. 반환 값은 `autoprewarm.blocks`에 기록된 레코드의 수입니다.

## F.31.2. 구성 매개변수 {#PGPREWARM-CONFIG-PARAMS}

`pg_prewarm.autoprewarm` (`boolean`)
:   서버가 autoprewarm 워커를 실행해야 하는지를 제어합니다. 기본적으로 켜져 있습니다. 이 매개변수는 서버 시작 시에만 설정할 수 있습니다.

`pg_prewarm.autoprewarm_interval` (`integer`)
:   `autoprewarm.blocks`를 업데이트하는 간격입니다. 기본값은 300초입니다. 0으로 설정하면 파일이 정기적으로 덤프되지 않고 서버가 종료될 때만 덤프됩니다.

이 매개변수들은 `postgresql.conf`에서 설정해야 합니다. 일반적인 사용 예는 다음과 같습니다.

```bash
# postgresql.conf
shared_preload_libraries = 'pg_prewarm'

pg_prewarm.autoprewarm = true
pg_prewarm.autoprewarm_interval = 300s
```

## F.31.3. 저자 {#PGPREWARM-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
