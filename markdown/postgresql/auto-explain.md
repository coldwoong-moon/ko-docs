<!-- 원문: https://www.postgresql.org/docs/19/auto-explain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.3. auto_explain: 느린 쿼리의 실행 플랜 로깅 {#AUTO-EXPLAIN}

`auto_explain` 모듈은 [EXPLAIN](sql-explain.md)을 직접 실행할 필요 없이 느린 문의 실행 플랜을 자동으로 로그에 기록하는 수단을 제공합니다. 이는 대규모 애플리케이션에서 최적화되지 않은 쿼리를 찾아내는 데 특히 도움이 됩니다.

이 모듈은 SQL로 접근할 수 있는 함수를 제공하지 않습니다. 사용하려면 서버에 로드하기만 하면 됩니다. 다음과 같이 개별 세션에 로드할 수 있습니다.

```text
LOAD 'auto_explain';
```

(그렇게 하려면 슈퍼유저여야 합니다.) 더 일반적인 사용법은 `postgresql.conf`의 [session_preload_libraries](runtime-config-client.md#GUC-SESSION-PRELOAD-LIBRARIES)나 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `auto_explain`을 포함하여 일부 또는 모든 세션에 미리 로드하는 것입니다. 그러면 예상치 않게 느린 쿼리를 언제 발생하든 추적할 수 있습니다. 물론 그에 대한 오버헤드라는 대가가 있습니다.

## F.3.1. 구성 매개변수 {#AUTO-EXPLAIN-CONFIGURATION-PARAMETERS}

`auto_explain`의 동작을 제어하는 구성 매개변수가 여럿 있습니다. 기본 동작은 아무것도 하지 않는 것이므로, 결과를 얻으려면 적어도 `auto_explain.log_min_duration`을 설정해야 한다는 점에 유의하세요.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-MIN-DURATION"></a>`auto_explain.log_min_duration` (`integer`)
:   `auto_explain.log_min_duration`은 문의 플랜이 로그에 기록되게 하는 최소 문 실행 시간(밀리초)입니다. 이를 `0`으로 설정하면 모든 플랜을 기록합니다. `-1`(기본값)은 플랜 로깅을 비활성화합니다. 예를 들어 `250ms`로 설정하면 250ms 이상 실행되는 모든 문이 기록됩니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-PARAMETER-MAX-LENGTH"></a>`auto_explain.log_parameter_max_length` (`integer`)
:   `auto_explain.log_parameter_max_length`는 쿼리 매개변수 값의 로깅을 제어합니다. 값이 `-1`(기본값)이면 매개변수 값을 전부 기록합니다. `0`은 매개변수 값의 로깅을 비활성화합니다. 0보다 큰 값은 각 매개변수 값을 그 바이트 수로 자릅니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-ANALYZE"></a>`auto_explain.log_analyze` (`boolean`)
:   `auto_explain.log_analyze`를 사용하면 실행 플랜을 로그에 기록할 때 단순한 `EXPLAIN` 출력이 아니라 `EXPLAIN ANALYZE` 출력이 출력됩니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

    !!! note "Note"

        이 매개변수가 켜져 있으면 실제로 기록될 만큼 오래 실행되는지와 관계없이 실행되는 모든 문에 대해 플랜 노드별 시간 측정이 이루어집니다. 이는 성능에 매우 부정적인 영향을 줄 수 있습니다. `auto_explain.log_timing`을 끄면 얻는 정보가 줄어드는 대신 성능 비용이 완화됩니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-BUFFERS"></a>`auto_explain.log_buffers` (`boolean`)
:   `auto_explain.log_buffers`는 실행 플랜을 로그에 기록할 때 버퍼 사용 통계를 출력할지를 제어하며, `EXPLAIN`의 `BUFFERS` 옵션과 동등합니다. 이 매개변수는 `auto_explain.log_analyze`가 활성화되어 있지 않으면 효과가 없습니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-IO"></a>`auto_explain.log_io` (`boolean`)
:   `auto_explain.log_io`는 실행 플랜을 로그에 기록할 때 I/O 사용 통계를 출력할지를 제어하며, `EXPLAIN`의 `IO` 옵션과 동등합니다. 이 매개변수는 `auto_explain.log_analyze`가 활성화되어 있지 않으면 효과가 없습니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-WAL"></a>`auto_explain.log_wal` (`boolean`)
:   `auto_explain.log_wal`은 실행 플랜을 로그에 기록할 때 WAL 사용 통계를 출력할지를 제어하며, `EXPLAIN`의 `WAL` 옵션과 동등합니다. 이 매개변수는 `auto_explain.log_analyze`가 활성화되어 있지 않으면 효과가 없습니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-TIMING"></a>`auto_explain.log_timing` (`boolean`)
:   `auto_explain.log_timing`은 실행 플랜을 로그에 기록할 때 노드별 시간 측정 정보를 출력할지를 제어하며, `EXPLAIN`의 `TIMING` 옵션과 동등합니다. 시스템 시계를 반복해서 읽는 오버헤드가 일부 시스템에서 쿼리를 상당히 느리게 할 수 있으므로, 정확한 시간이 아니라 실제 행 수만 필요할 때는 이 매개변수를 off로 설정하는 것이 유용할 수 있습니다. 이 매개변수는 `auto_explain.log_analyze`가 활성화되어 있지 않으면 효과가 없습니다. 이 매개변수는 기본적으로 켜져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-TRIGGERS"></a>`auto_explain.log_triggers` (`boolean`)
:   `auto_explain.log_triggers`를 사용하면 실행 플랜을 로그에 기록할 때 트리거 실행 통계가 포함됩니다. 이 매개변수는 `auto_explain.log_analyze`가 활성화되어 있지 않으면 효과가 없습니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-VERBOSE"></a>`auto_explain.log_verbose` (`boolean`)
:   `auto_explain.log_verbose`는 실행 플랜을 로그에 기록할 때 상세 정보를 출력할지를 제어하며, `EXPLAIN`의 `VERBOSE` 옵션과 동등합니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-SETTINGS"></a>`auto_explain.log_settings` (`boolean`)
:   `auto_explain.log_settings`는 실행 플랜을 로그에 기록할 때 수정된 구성 옵션에 관한 정보를 출력할지를 제어합니다. 쿼리 계획에 영향을 주는 옵션 가운데 내장 기본값과 다른 값을 가진 옵션만 출력에 포함됩니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-FORMAT"></a>`auto_explain.log_format` (`enum`)
:   `auto_explain.log_format`은 사용할 `EXPLAIN` 출력 형식을 선택합니다. 허용되는 값은 `text`, `xml`, `json`, `yaml`입니다. 기본값은 text입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-EXTENSION-OPTIONS"></a>`auto_explain.log_extension_options` (`string`)
:   로드 가능한 모듈은 출력 형식에 영향을 주는 추가 옵션으로 `EXPLAIN` 명령을 확장할 수 있습니다. 그러한 옵션도 여기에서 지정할 수 있습니다. 이 매개변수의 값은 쉼표로 구분한 옵션 목록이며, 각 옵션은 옵션 이름과 그 뒤에 선택적으로 오는 관련 값으로 이루어집니다. [`pg_plan_advice`](https://www.postgresql.org/docs/19/pgplanadvice.html)나 [`pg_overexplain`](https://www.postgresql.org/docs/19/pgoverexplain.html)과 같이 `EXPLAIN` 옵션을 제공하는 모듈은 이 매개변수를 설정하기 전에 로드해야 합니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-LEVEL"></a>`auto_explain.log_level` (`enum`)
:   `auto_explain.log_level`은 auto_explain이 쿼리 플랜을 기록할 로그 수준을 선택합니다. 유효한 값은 `DEBUG5`, `DEBUG4`, `DEBUG3`, `DEBUG2`, `DEBUG1`, `INFO`, `NOTICE`, `WARNING`, `LOG`입니다. 기본값은 `LOG`입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-LOG-NESTED-STATEMENTS"></a>`auto_explain.log_nested_statements` (`boolean`)
:   `auto_explain.log_nested_statements`를 사용하면 중첩된 문(함수 안에서 실행되는 문)도 로깅 대상으로 고려됩니다. 꺼져 있으면 최상위 쿼리 플랜만 기록됩니다. 이 매개변수는 기본적으로 꺼져 있습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

<a id="AUTO-EXPLAIN-CONFIGURATION-PARAMETERS-SAMPLE-RATE"></a>`auto_explain.sample_rate` (`real`)
:   `auto_explain.sample_rate`를 사용하면 auto_explain이 각 세션에서 문의 일부만 explain합니다. 기본값은 1이며 모든 쿼리를 explain한다는 의미입니다. 중첩된 문의 경우 모두 explain되거나 하나도 되지 않습니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

일반적인 사용에서는 이 매개변수들을 `postgresql.conf`에 설정하지만, 슈퍼유저는 자신의 세션 안에서 즉석으로 변경할 수 있습니다. 일반적인 사용법은 다음과 같습니다.

```bash
# postgresql.conf
session_preload_libraries = 'auto_explain'

auto_explain.log_min_duration = '3s'
```

## F.3.2. 예제 {#AUTO-EXPLAIN-EXAMPLE}

```text
postgres=# LOAD 'auto_explain';
postgres=# SET auto_explain.log_min_duration = 0;
postgres=# SET auto_explain.log_analyze = true;
postgres=# SELECT count(*)
           FROM pg_class, pg_index
           WHERE oid = indrelid AND indisunique;
```

그러면 다음과 같은 로그 출력이 생성될 수 있습니다.

```text
LOG:  duration: 3.651 ms  plan:
  Query Text: SELECT count(*)
              FROM pg_class, pg_index
              WHERE oid = indrelid AND indisunique;
  Aggregate  (cost=16.79..16.80 rows=1 width=0) (actual time=3.626..3.627 rows=1.00 loops=1)
    ->  Hash Join  (cost=4.17..16.55 rows=92 width=0) (actual time=3.349..3.594 rows=92.00 loops=1)
          Hash Cond: (pg_class.oid = pg_index.indrelid)
          ->  Seq Scan on pg_class  (cost=0.00..9.55 rows=255 width=4) (actual time=0.016..0.140 rows=255.00 loops=1)
          ->  Hash  (cost=3.02..3.02 rows=92 width=4) (actual time=3.238..3.238 rows=92.00 loops=1)
                Buckets: 1024  Batches: 1  Memory Usage: 4kB
                ->  Seq Scan on pg_index  (cost=0.00..3.02 rows=92 width=4) (actual time=0.008..3.187 rows=92.00 loops=1)
                      Filter: indisunique
```

## F.3.3. 저자 {#AUTO-EXPLAIN-AUTHOR}

Takahiro Itagaki [itagaki.takahiro@oss.ntt.co.jp](mailto:itagaki.takahiro@oss.ntt.co.jp)
