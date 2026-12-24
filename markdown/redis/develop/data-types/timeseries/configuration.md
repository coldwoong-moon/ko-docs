<!-- 원문: https://redis.io/docs/latest/develop/data-types/timeseries/configuration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 구성 매개변수 {#configuration-parameters}

Redis 시계열은 여러 구성 매개변수를 지원합니다.

## Redis Open Source - 구성 매개변수 설정하기

Redis Open Source의 Redis 8(버전 8.0) 이전에는 모든 시계열 구성 매개변수가 로드 시점 매개변수입니다.
로드 시점 구성 매개변수의 값을 설정하려면 다음 방법 중 하나를 사용합니다.

- `redis-server`를 시작할 때 `loadmodule` 인수 뒤에 명령줄 인수로 전달합니다.

    `redis-server --loadmodule ./{modulename}.so [OPT VAL]...`

- 구성 파일(예: `redis.conf`)의 `loadmodule` 지시문에 인수로 추가합니다.

    `loadmodule ./{modulename}.so [OPT VAL]...`

- `MODULE LOAD path [arg [arg ...]]` 명령을 사용합니다.

- `MODULE LOADEX path [CONFIG name value [CONFIG name value ...]] [ARGS args [args ....]]` 명령을 사용합니다.

Redis 8.0부터 대부분의 시계열 구성 매개변수는 런타임 매개변수입니다.
런타임 매개변수를 로드 시점에 설정할 수도 있지만, Redis `CONFIG` 명령을 사용하는 것이 더 쉽고 Redis 런타임 구성 매개변수와 같은 방식으로 동작합니다.

이는 다음을 뜻합니다.

- `CONFIG SET parameter value [parameter value ...] `

    하나 이상의 구성 매개변수를 설정합니다.

- `CONFIG GET parameter [parameter ...]`

    하나 이상의 매개변수의 현재 값을 읽습니다.

- `CONFIG REWRITE`

    구성 변경 사항을 반영하도록 Redis 구성 파일(예: `redis.conf` 파일)을 다시 씁니다.

Redis 8.0부터 Redis 구성 매개변수와 같은 방식으로 시계열 구성 매개변수를 Redis 구성 파일에 직접 지정할 수 있습니다.

`CONFIG SET`으로 값을 설정하거나 구성 파일에 수동으로 추가하면 `--loadmodule`, `loadmodule`, `MODULE LOAD`, `MODULE LOADEX`로 설정한 값을 덮어씁니다.

클러스터에서는 각 노드에서 `CONFIG SET`과 `CONFIG REWRITE`를 따로 실행해야 합니다.

Redis 8.0에서는 Redis 구성 매개변수와 이름을 맞추기 위해 시계열 구성 매개변수의 새 이름이 도입되었습니다.
`CONFIG` 명령을 사용할 때는 새 이름을 사용해야 합니다.

[Redis 구성](../../../operate/oss_and_stack/management/config.md)도 참고하세요.

## 시계열 구성 매개변수

| 매개변수 이름<br />(버전 < 8.0) | 매개변수 이름<br />(버전 &#8805; 8.0) | 실행 중 설정 | Redis<br />Software | Redis<br />Cloud |
| :------- | :------- | :------- | :------- | :------- |
| CHUNK_SIZE_BYTES     | [ts-chunk-size-bytes](#chunk_size_bytes-ts-chunk-size-bytes)    | ✅   | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| COMPACTION_POLICY    | [ts-compaction-policy](#compaction_policy-ts-compaction-policy) | ✅   | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| DUPLICATE_POLICY     | [ts-duplicate-policy](#duplicate_policy-ts-duplicate-policy)    | ✅   | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| RETENTION_POLICY     | [ts-retention-policy](#retention_policy-ts-retention-policy)    | ✅   | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| ENCODING             | [ts-encoding](#encoding-ts-encoding)                            | ✅   | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Supported">&#x2705; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| IGNORE_MAX_TIME_DIFF | [ts-ignore-max-time-diff](#ignore_max_time_diff-ts-ignore-max-time-diff-and-ignore_max_val_diff-ts-ignore-max-val-diff) | ✅   |||
| IGNORE_MAX_VAL_DIFF  | [ts-ignore-max-val-diff](#ignore_max_time_diff-ts-ignore-max-time-diff-and-ignore_max_val_diff-ts-ignore-max-val-diff)  | ✅   |||
| NUM_THREADS          | [ts-num-threads](#num_threads-ts-num-threads)                   | ⬜ | <span title="Supported">&#x2705; 지원</span><br /><span><br /></span> | <span title="Not Supported">&#x274c; Flexible & Annual</span><br /><span title="Not supported"><nobr>&#x274c; Free & Fixed</nobr></span> |
| [OSS_GLOBAL_PASSWORD](#oss_global_password)  | v8.0에서 사용 중단                       | ✅   |||

---

### CHUNK_SIZE_BYTES / ts-chunk-size-bytes

각 새 청크의 데이터 부분에 대한 초기 할당 크기(바이트)입니다. 실제 청크는 더 많은 메모리를 사용할 수 있습니다.
이 값을 바꿔도 기존 청크에는 영향을 주지 않습니다.

타입: integer

유효 범위: `[48 .. 1048576]`. 8의 배수여야 합니다

#### 우선순위

청크 크기는 여러 수준에서 지정할 수 있으므로 실제 우선순위는 다음과 같습니다.

1. [`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/)와 [`TS.ALTER`](https://redis.io/docs/latest/commands/ts.alter/)의 선택적 인수 `CHUNK_SIZE`로 설정한 키 수준 정책.
1. `ts-chunk-size-bytes` 구성 매개변수.
1. 하드코딩된 기본값: `4096`

#### 예제

기본 청크 크기를 1024바이트로 설정합니다.

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so CHUNK_SIZE_BYTES 1024
```

버전 >= 8.0:

```
redis> CONFIG SET ts-chunk-size-bytes 1024
```

### COMPACTION_POLICY / ts-compaction-policy

[`TS.ADD`](https://redis.io/docs/latest/commands/ts.add), [`TS.INCRBY`](https://redis.io/docs/latest/commands/ts.incrby/), [`TS.DECRBY`](https://redis.io/docs/latest/commands/ts.decrby/)로 새로 만든 키의 기본 압축 규칙입니다.

타입: string

이 구성 매개변수는 [`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/)로 만든 키에는 영향을 주지 않는다는 점에 유의하세요. 그 이유를 이해하기 위해 다음 상황을 생각해 봅시다. 기본 압축 정책을 정의했지만 추가 압축 규칙을 ([`TS.CREATERULE`](https://redis.io/docs/latest/commands/ts.createrule/)로) 수동으로 만들려면 먼저 (`TS.CREATE`로) 빈 대상 키를 만들어야 합니다. 이 방식에는 문제가 있습니다. 기본 압축 정책 때문에 Redis가 대상 키에 대해 원하지 않는 압축을 자동으로 만들게 되는 것입니다.

각 규칙은 세미콜론(`;`)으로 구분하며, 규칙은 콜론(`:`)으로 구분된 여러 필드로 구성됩니다.

- 집계 타입: 다음 중 하나입니다.

    | 집계 함수 | 설명                                                      |
    | ---------- | ---------------------------------------------------------------- |
    | `avg`      | 모든 값의 산술 평균                                    |
    | `sum`      | 모든 값의 합                                                |
    | `min`      | 최솟값                                                    |
    | `max`      | 최댓값                                                    |
    | `range`    | 가장 큰 값과 가장 작은 값의 차이              |
    | `count`    | 값의 수                                                 |
    | `first`    | 버킷에서 타임스탬프가 가장 작은 값                |
    | `last`     | 버킷에서 타임스탬프가 가장 큰 값               |
    | `std.p`    | 값의 모집단 표준 편차                      |
    | `std.s`    | 값의 표본 표준 편차                          |
    | `var.p`    | 값의 모집단 분산                                |
    | `var.s`    | 값의 표본 분산                                    |
    | `twa`      | 모든 값의 시간 가중 평균(v1.8부터)                 |

- 각 시간 버킷의 기간 - 숫자와 시간 표현(1분의 예: `1M`, `60s`, `60000m`)

    - m - 밀리초
    - s - 초
    - M - 분
    - h - 시간
    - d - 일

- 보존 시간 - 숫자와 시간 표현(1분의 예: `1M`, `60s`, `60000m`)

    - m - 밀리초
    - s - 초
    - M - 분
    - h - 시간
    - d - 일

    `0m`, `0s`, `0M`, `0h`, `0d`는 만료되지 않음을 뜻합니다.

- (v1.8부터):

    선택 사항: 시간 버킷 정렬 - 숫자와 시간 표현(1분의 예: `1M`, `60s`, `60000m`)

    - m - 밀리초
    - s - 초
    - M - 분
    - h - 시간
    - d - 일

    에포크에서 정확히 *alignTimestamp* 뒤에 시작하는 버킷이 있도록 하고 다른 모든 버킷을 그에 맞춰 정렬합니다. 기본값: 0(에포크에 정렬). 예: *bucketDuration*이 24시간이면 *alignTimestamp*를 `6h`(에포크 6시간 후)로 설정하여 각 버킷의 시간대를 [06:00 .. 06:00)으로 만들 수 있습니다.

!!! warning "경고"

    클러스터 환경에서 이 구성 매개변수를 설정하면 모든 시계열 키 이름에 [해시 태그](../../../operate/oss_and_stack/reference/cluster-spec.md#hash-tags)를 사용해야 합니다. 이렇게 하면 Redis가 각 압축을 원본 키와 같은 해시 슬롯에 만드는 것이 보장됩니다. 그렇게 하지 않으면 시스템이 오류 메시지를 표시하지 않고 데이터 압축에 실패할 수 있습니다.

압축 정책을 정의하면 새로 만든 시계열에 대해 압축 규칙이 자동으로 만들어지며 압축 키 이름은 다음과 같습니다.

- 시간 버킷 정렬이 0인 경우:

    *key_agg_dur*. 여기서 *key*는 원본 시계열의 키, *agg*는 집계 함수(대문자), *dur*는 밀리초 단위의 버킷 기간입니다. 예: `key_SUM_60000`.

- 시간 버킷 정렬이 0이 아닌 경우:

    *key_agg_dur_aln*. 여기서 *key*는 원본 시계열의 키, *agg*는 집계 함수(대문자), *dur*는 밀리초 단위의 버킷 기간, *aln*은 밀리초 단위의 시간 버킷 정렬입니다. 예: `key_SUM_60000_1000`.

#### 우선순위

1. `ts-compaction-policy` 구성 매개변수.
1. 압축 규칙 없음.

#### 규칙 예시

- `max:1M:1h` - 1분 구간에 `max`로 집계하고 마지막 1시간을 보존
- `twa:1d:0m:360M` - `twa`로 매일 [06:00 .. 06:00) 집계, 만료 없음

#### 예제

압축 규칙 5개로 구성된 압축 정책을 설정합니다.

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so COMPACTION_POLICY max:1m:1h;min:10s:5d:10d;last:5M:10m;avg:2h:10d;avg:3d:100d
```

버전 >= 8.0:

```
redis> CONFIG SET ts-compaction-policy max:1m:1h;min:10s:5d:10d;last:5M:10m;avg:2h:10d;avg:3d:100d
```

### DUPLICATE_POLICY / ts-duplicate-policy

타임스탬프가 같은 여러 표본의 삽입([`TS.ADD`](https://redis.io/docs/latest/commands/ts.add)와 [`TS.MADD`](https://redis.io/docs/latest/commands/ts.madd))을 처리하는 기본 정책이며 다음 값 중 하나입니다.

| 정책     | 설명                                                      |
| ---------- | ---------------------------------------------------------------- |
| `BLOCK`    | 새로 보고된 값을 무시하고 오류로 응답          |
| `FIRST`    | 새로 보고된 값을 무시                                  |
| `LAST`     | 새로 보고된 값으로 덮어쓰기                           |
| `MIN`      | 값이 기존 값보다 작을 때만 덮어쓰기      |
| `MAX`      | 값이 기존 값보다 클 때만 덮어쓰기     |
| `SUM`      | 이전 표본이 있으면 새 표본을 더하여 업데이트된 값이 (이전 값 + 새 값)이 되게 합니다. 이전 표본이 없으면 업데이트된 값을 새 값으로 설정합니다. |

기본값은 새 시계열을 만들 때 각각에 적용됩니다.

타입: string

#### 우선순위

중복 정책은 여러 수준에서 지정할 수 있으므로 실제 우선순위는 다음과 같습니다.

1. [`TS.ADD`](https://redis.io/docs/latest/commands/ts.add)의 선택적 인수 `ON_DUPLICATE_POLICY`.
1. [`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/)와 [`TS.ALTER`](https://redis.io/docs/latest/commands/ts.alter/)의 선택적 인수 `DUPLICATE_POLICY`로 설정한 키 수준 정책.
1. `ts-duplicate-policy` 구성 매개변수.
1. 하드코딩된 기본값: `BLOCK`

### RETENTION_POLICY / ts-retention-policy

새로 만든 키의 기본 보존 기간(밀리초)입니다.

보존 기간은 키별로 보고된 가장 큰 타임스탬프와 비교한 표본의 최대 수명입니다. 표본은 오로지 표본의 타임스탬프와 이후의 [`TS.ADD`](https://redis.io/docs/latest/commands/ts.add), [`TS.MADD`](https://redis.io/docs/latest/commands/ts.madd), [`TS.INCRBY`](https://redis.io/docs/latest/commands/ts.incrby/), [`TS.DECRBY`](https://redis.io/docs/latest/commands/ts.decrby/) 호출에 전달된 타임스탬프의 차이에 따라 만료됩니다.

타입: integer

유효 범위: `[0 .. 9,223,372,036,854,775,807]`

값 `0`은 만료되지 않음을 뜻합니다.

`COMPACTION_POLICY` / `ts-compaction-policy`와 `RETENTION_POLICY` / `ts-retention-policy`를 모두 지정하면 새로 만든 압축의 보존은 `COMPACTION_POLICY` / `ts-compaction-policy`에 지정한 보존 시간을 따릅니다.

#### 우선순위

보존은 여러 수준에서 지정할 수 있으므로 실제 우선순위는 다음과 같습니다.

1. [`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/)와 [`TS.ALTER`](https://redis.io/docs/latest/commands/ts.alter/)의 선택적 인수 `RETENTION`으로 설정한 키 수준 보존.
1. `ts-retention-policy` 구성 매개변수.
1. 보존 제한 없음.

#### 예제

기본 보존을 300일로 설정합니다.

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so RETENTION_POLICY 25920000000
```

버전 >= 8.0:

```
redis> CONFIG SET ts-retention-policy 25920000000
```

### ENCODING / ts-encoding

참고: v1.6 이전에는 이 구성 매개변수의 이름이 `CHUNK_TYPE`이었습니다.

[ts-compaction-policy](#configuration-parameters)가 구성되었을 때 자동으로 만들어지는 압축의 기본 청크 인코딩입니다.

타입: string

유효한 값: `COMPRESSED`, `UNCOMPRESSED`

#### 우선순위

1. `ts-encoding` 구성 매개변수.
1. 하드코딩된 기본값: `COMPRESSED`

#### 예제

기본 인코딩을 `UNCOMPRESSED`로 설정합니다.

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so ENCODING UNCOMPRESSED
```

버전 >= 8.0:

```
redis> CONFIG SET ts-encoding UNCOMPRESSED
```

### IGNORE_MAX_TIME_DIFF / ts-ignore-max-time-diff와 IGNORE_MAX_VAL_DIFF / ts-ignore-max-val-diff

새로 만든 키의 기본값입니다.

타입:

- `ts-ignore-max-time-diff`: integer
- `ts-ignore-max-val-diff`: double

유효 범위:

- `ts-ignore-max-time-diff`: `[0 .. 9,223,372,036,854,775,807]`
- `ts-ignore-max-val-diff`: `[0 .. 1.7976931348623157e+308]`

많은 센서가 데이터를 주기적으로 보고합니다. 측정값과 이전 측정값의 차이가 무시할 만하고 무작위 잡음이나 측정 정확도의 한계 때문인 경우가 많습니다. 이런 상황에서는 새 측정값을 시계열에 추가하지 않는 것이 나을 수 있습니다.

다음 조건을 만족하면 새 표본은 중복으로 간주되어 무시됩니다.

1. 시계열이 압축이 아닙니다.
1. 시계열의 `ts-duplicate-policy`가 `LAST`입니다.
1. 표본이 순서대로 추가됩니다(`timestamp ≥ max_timestamp`).
1. 현재 타임스탬프와 이전 타임스탬프의 차이(`timestamp - max_timestamp`)가 `ts-ignore-max-time-diff`보다 작거나 같습니다.
1. 현재 값과 이전 최대 타임스탬프의 값의 절댓값 차이(`abs(value - value_at_max_timestamp`)가 `ts-ignore-max-val-diff`보다 작거나 같습니다.

여기서 `max_timestamp`는 시계열에서 타임스탬프가 가장 큰 표본의 타임스탬프이고, `value_at_max_timestamp`는 `max_timestamp`의 값입니다.

#### 우선순위

1. `ts-ignore-max-time-diff`와 `ts-ignore-max-val-diff` 구성 매개변수.
1. 하드코딩된 기본값: `0`과 `0.0`.

#### 예제

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so IGNORE_MAX_TIME_DIFF 10 IGNORE_MAX_VAL_DIFF 0.1
```

버전 >= 8.0:

```
redis> CONFIG SET ts-ignore-max-time-diff 10 ts-ignore-max-val-diff 0.1
```

### NUM_THREADS / ts-num-threads

클러스터 모드에서 여러 키에 걸친 쿼리([`TS.MRANGE`](https://redis.io/docs/latest/commands/ts.mrange/), [`TS.MREVRANGE`](https://redis.io/docs/latest/commands/ts.mrevrange/), [`TS.MGET`](https://redis.io/docs/latest/commands/ts.mget), [`TS.QUERYINDEX`](https://redis.io/docs/latest/commands/ts.queryindex/))에 사용하는 샤드별 최대 스레드 수입니다. 값은 `1` 이상이어야 합니다. 이 값을 늘리면 성능이 좋아질 수도 있고 나빠질 수도 있다는 점에 유의하세요!

타입: integer

유효 범위: `[1..16]`

Redis Open Source 기본값: `3`

Redis Software 기본값: 요금제에 따라 설정되며, 요금제를 바꾸면 자동으로 업데이트됩니다.

Redis Cloud 기본값:

- Flexible & Annual: 요금제에 따라 설정
- Free & Fixed: `1`

#### 예제

버전 < 8.0:

```
$ redis-server --loadmodule ./redistimeseries.so NUM_THREADS 3
```

버전 >= 8.0:

```
redis> redis-server --loadmodule ./redistimeseries.so ts-num-threads 3
```

### OSS_GLOBAL_PASSWORD

버전 8.0 이전에는 클러스터에서 시계열을 사용할 때 모든 클러스터 노드에 `OSS_GLOBAL_PASSWORD` 구성 매개변수를 설정해야 했습니다. 버전 8.0부터 Redis는 이 매개변수를 더 이상 사용하지 않으며 있으면 무시합니다. 이제 Redis는 새로운 공유 비밀 메커니즘을 사용하여 클러스터 노드 사이에 내부 명령을 보냅니다.
