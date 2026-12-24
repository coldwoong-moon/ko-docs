<!-- 원문: https://www.postgresql.org/docs/19/pgstashadvice.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.33. pg_stash_advice: 플랜 조언을 저장하고 자동으로 적용 {#PGSTASHADVICE}

`pg_stash_advice` 확장을 사용하면 [플랜 조언](pgplanadvice.md) 문자열을 자동으로 적용할 수 있는 동적 공유 메모리에 보관할 수 있습니다. `advice stash`(조언 보관소)는 [쿼리 식별자](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID)에서 플랜 조언 문자열로의 매핑입니다. 세션이 관련 조언 보관소에 쿼리 ID가 있는 쿼리를 계획하도록 요청받을 때마다, 계획을 안내하기 위해 플랜 조언 문자열이 자동으로 적용됩니다. 조언 보관소는 동적으로 할당된 공유 메모리에 저장된다는 점에 유의하세요. 이는 얼마나 많은 플랜 조언을 보관할지 결정할 때 메모리 사용량에 주의하는 것이 중요하다는 뜻입니다. 선택적으로 조언 보관소와 그 내용을 자동으로 디스크에 영구 저장하고 디스크에서 다시 로드할 수 있습니다. 아래의 `pg_stash_advice.persist`를 참고하세요.

이 모듈을 사용하려면 조언 보관소를 관리하는 SQL 함수에 접근할 수 있도록 적어도 하나의 데이터베이스에서 `CREATE EXTENSION pg_stash_advice`를 실행해야 합니다. 또한 이 모듈이 조언을 자동으로 적용하기를 원하는 모든 세션에 `pg_stash_advice` 모듈이 로드되어 있어야 합니다. 보통은 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `pg_stash_advice`를 추가하고 서버를 재시작하는 것이 가장 좋습니다.

위의 조건을 충족하면 아래에서 설명하는 `pg_create_advice_stash` 함수를 사용하여 조언 보관소를 생성하고, `pg_set_stashed_advice` 함수를 사용하여 주어진 보관소에서 주어진 쿼리 ID에 대한 플랜 조언을 설정할 수 있습니다. 그런 다음 `pg_stash_advice.stash_name`이 선택한 조언 보관소 이름을 가리키도록 구성하기만 하면 됩니다. 일부 사용 사례에서는 이를 시스템 전체에 설정하는 대신, `ALTER DATABASE ... SET`이나 `ALTER ROLE ... SET`을 사용하여 특정 데이터베이스나 특정 역할에만 적용되는 값을 구성하는 것이 도움이 될 수 있습니다. 마찬가지로 `SET`을 사용하여 특정 세션에서 보관소 이름을 설정하는 것이 더 나을 때도 있습니다.

`pg_stash_advice`는 쿼리 식별자를 바탕으로 동작하므로, 플랜을 제어하려는 각 쿼리의 쿼리 식별자를 알아내야 합니다. 또한 각 쿼리에 대해 저장하려는 조언 문자열도 알아내야 합니다. 이렇게 하는 한 가지 방법은 `EXPLAIN`을 사용하는 것입니다. `VERBOSE` 옵션은 쿼리 ID를 표시하고 `PLAN_ADVICE` 옵션은 플랜 조언을 표시합니다. 쿼리 식별자는 [pg_stat_statements](pgstatstatements.md)나 [27.2.3절](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW)과 같은 도구를 통해서도 얻을 수 있지만, 이러한 도구는 플랜 조언 문자열을 제공하지 않습니다. 쿼리 식별자가 계산되려면 [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID)가 활성화되어 있어야 한다는 점에 유의하세요. `auto`로 설정되어 있으면 `pg_stash_advice`를 로드할 때 자동으로 활성화됩니다.

보관된 조언은 쿼리를 계획할 때만 적용됩니다. 보관소 항목을 추가, 교체, 제거하거나 `pg_stash_advice.stash_name`을 변경해도 이미 캐시된 플랜에는 영향을 주지 않습니다. [F.30.7절](pgplanadvice.md#PGPLANADVICE-LIMITATIONS)을 참고하세요.

일반적으로 기반 데이터의 분포가 바뀜에 따라 플래너가 쿼리 플랜을 바꿀 수 있다는 사실은 버그가 아니라 기능입니다. 게다가 플랜 조언을 적용하면 쿼리 플랜이 바뀌지 않더라도 눈에 띄는 성능 비용이 들 수 있습니다. 따라서 이 기능은 필요할 때, 필요한 만큼만 사용하는 것이 좋습니다. 플랜 조언 문자열은 제어해야 하는 플랜의 측면만 언급하도록 줄일 수 있으며, 플래너 오류의 위험이 상당하다고 생각되는 쿼리에만 사용할 수 있습니다.

`pg_stash_advice`에는 현재 정교한 보안 모델이 없다는 점에 유의하세요. 슈퍼유저 또는 슈퍼유저가 관련 함수에 대한 `EXECUTE` 권한을 부여한 사용자만 조언 보관소를 생성하거나 내용을 변경할 수 있지만, 모든 사용자가 자신의 세션에 `pg_stash_advice.stash_name`을 설정할 수 있으며, 이로 인해 그 이름을 가진 조언 보관소의 내용이 드러날 수 있습니다. 사용자는 보관된 조언 문자열에 포함된 정보가 권한이 없는 사용자에게 보일 수 있다고 가정해야 합니다.

## F.33.1. 함수 {#PGSTASHADVICE-FUNCTIONS}

`pg_create_advice_stash(stash_name text) returns void`
:   주어진 이름으로 비어 있는 새 조언 보관소를 생성합니다.

`pg_drop_advice_stash(stash_name text) returns void`
:   이름을 지정한 조언 보관소와 그 모든 항목을 삭제합니다.

`pg_set_stashed_advice(stash_name text, query_id bigint, advice_string text) returns void`
:   이름을 지정한 조언 보관소에 주어진 쿼리 식별자와 연관된 조언 문자열을 저장합니다. 보관소에 그 쿼리 식별자에 대한 항목이 이미 있으면 교체합니다. `advice_string`이 `NULL`이면 그 쿼리 식별자에 대한 기존 항목을 제거합니다.

`pg_get_advice_stashes() returns setof (stash_name text, num_entries bigint)`
:   조언 보관소마다 행을 하나씩 반환하며, 보관소 이름과 거기에 들어 있는 항목의 수를 보여 줍니다.

`pg_get_advice_stash_contents(stash_name text) returns setof (stash_name text, query_id bigint, advice_string text)`
:   이름을 지정한 조언 보관소의 항목마다 행을 하나씩 반환합니다. `stash_name`이 `NULL`이면 모든 보관소의 항목을 반환합니다.

`pg_start_stash_advice_worker() returns void`
:   조언 보관소의 내용을 자동으로 디스크에 영구 저장할 수 있도록 백그라운드 워커를 시작합니다. 시작할 때 이 모듈이 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 포함되어 있고 `pg_stash_advice.persist = true`이면 워커가 자동으로 시작됩니다. 수동으로 시작하면 워커는 디스크에서 아무것도 로드하지 않지만, 여전히 데이터를 디스크에 영구 저장합니다. 그런 다음 다음 재시작 후에 워커를 자동으로 시작하도록 서버를 구성할 수 있으며, 이때 지금 추가하는 보관된 조언은 유지됩니다.

## F.33.2. 구성 매개변수 {#PGSTASHADVICE-CONFIG-PARAMS}

`pg_stash_advice.persist` (`boolean`)
:   조언 보관소와 보관소 항목을 디스크에 영구 저장할지 제어합니다. 기본적으로 켜져 있습니다. 영구 저장되는 보관소가 있으면 데이터 디렉터리에 `pg_stash_advice.tsv`라는 파일이 생성됩니다. 보관소는 백그라운드 워커 프로세스를 사용하여 로드하고 저장합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

`pg_stash_advice.persist_interval` (`integer`)
:   `pg_stash_advice.tsv`에 써야 하는 변경 사항이 있는지 확인하는 간격을 초 단위로 지정합니다. 0으로 설정하면 변경 사항은 서버가 종료될 때만 기록됩니다. 기본값은 `30`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

`pg_stash_advice.stash_name` (`string`)
:   쿼리 계획 중에 참조할 조언 보관소의 이름을 지정합니다. 기본값은 빈 문자열이며, 이 경우 이 모듈이 비활성화됩니다.

## F.33.3. 저자 {#PGSTASHADVICE-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
