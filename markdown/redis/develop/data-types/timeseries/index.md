<!-- 원문: https://redis.io/docs/latest/develop/data-types/timeseries/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 시계열

Redis로 시계열 데이터 수집하고 쿼리하기

??? note "시계열 명령 요약(명령 21개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=timeseries)

    - [`TS.ADD`](https://redis.io/docs/latest/commands/ts.add/) (v1.0.0): 시계열에 샘플을 추가합니다
    - [`TS.ALTER`](https://redis.io/docs/latest/commands/ts.alter/) (v1.0.0): 기존 시계열의 보존 기간, 청크 크기, 중복 정책, 레이블을 업데이트합니다
    - [`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/) (v1.0.0): 새 시계열을 만듭니다
    - [`TS.CREATERULE`](https://redis.io/docs/latest/commands/ts.createrule/) (v1.0.0): 압축 규칙을 만듭니다
    - [`TS.DECRBY`](https://redis.io/docs/latest/commands/ts.decrby/) (v1.0.0): 최신 샘플의 값을 감소시킵니다
    - [`TS.DEL`](https://redis.io/docs/latest/commands/ts.del/) (v1.6.0): 주어진 시계열에서 두 타임스탬프 사이의 모든 샘플을 삭제합니다
    - [`TS.DELETERULE`](https://redis.io/docs/latest/commands/ts.deleterule/) (v1.0.0): 압축 규칙을 삭제합니다
    - [`TS.GET`](https://redis.io/docs/latest/commands/ts.get/) (v1.0.0): 주어진 시계열에서 타임스탬프가 가장 높은 샘플을 가져옵니다
    - [`TS.INCRBY`](https://redis.io/docs/latest/commands/ts.incrby/) (v1.0.0): 최신 샘플의 값을 증가시킵니다
    - [`TS.INFO`](https://redis.io/docs/latest/commands/ts.info/) (v1.0.0): 시계열의 정보와 통계를 반환합니다
    - [`TS.MADD`](https://redis.io/docs/latest/commands/ts.madd/) (v1.0.0): 하나 이상의 시계열에 새 샘플을 추가합니다
    - [`TS.MGET`](https://redis.io/docs/latest/commands/ts.mget/) (v1.0.0): 특정 필터와 일치하는 각 시계열에서 타임스탬프가 가장 높은 샘플을 가져옵니다
    - [`TS.MRANGE`](https://redis.io/docs/latest/commands/ts.mrange/) (v1.0.0): 필터로 여러 시계열에 걸친 범위를 정방향으로 쿼리합니다
    - [`TS.MREVRANGE`](https://redis.io/docs/latest/commands/ts.mrevrange/) (v1.4.0): 필터로 여러 시계열에 걸친 범위를 역방향으로 쿼리합니다
    - [`TS.NRANGE`](https://redis.io/docs/latest/commands/ts.nrange/) (v8.10.0): 여러 시계열에 걸친 범위를 정방향으로 쿼리하고, 결과를 타임스탬프 기준으로 피벗해 반환합니다(키마다 값 열 하나)
    - [`TS.NREVRANGE`](https://redis.io/docs/latest/commands/ts.nrevrange/) (v8.10.0): 여러 시계열에 걸친 범위를 역방향으로 쿼리하고, 결과를 타임스탬프 기준으로 피벗해 반환합니다(키마다 값 열 하나)
    - [`TS.QUERYINDEX`](https://redis.io/docs/latest/commands/ts.queryindex/) (v1.0.0): 필터 목록과 일치하는 모든 시계열 키를 가져옵니다
    - [`TS.QUERYLABELS`](https://redis.io/docs/latest/commands/ts.querylabels/) (v8.10.0): 필터 목록과 일치하는 시계열 또는 모든 시계열의 모든 레이블 이름이나 주어진 레이블의 모든 값을 가져옵니다
    - [`TS.RANGE`](https://redis.io/docs/latest/commands/ts.range/) (v1.0.0): 범위를 정방향으로 쿼리합니다
    - [`TS.READ`](https://redis.io/docs/latest/commands/ts.read/) (v8.10.0): 읽기: 타임스탬프가 timestamp 이상인 샘플을 최대 max_count개 반환합니다. BLOCK을 지정하면 조건에 맞는 샘플이 최소 min_count개 있을 때까지 최대 milliseconds 밀리초 기다립니다
    - [`TS.REVRANGE`](https://redis.io/docs/latest/commands/ts.revrange/) (v1.4.0): 범위를 역방향으로 쿼리합니다

[![Discord](https://img.shields.io/discord/697882427875393627?style=flat-square)](https://discord.gg/KExRgMb)
[![Github](https://img.shields.io/static/v1?label=&message=repository&color=5961FF&logo=github)](https://github.com/RedisTimeSeries/RedisTimeSeries/)

Redis 시계열 데이터 타입을 사용하면 실수 값 데이터 포인트를 수집된 시각과 함께 저장할 수 있습니다. 선택한 여러 시계열의 값을 결합하고 시간이나 값 범위로 쿼리할 수 있습니다. 또한 일정 기간의 데이터에 대한 집계를 계산하고 그 결과로 새 시계열을 만들 수 있습니다. 시계열을 만들 때 시계열이 끝없이 커지는 것을 막기 위해 마지막으로 보고된 타임스탬프를 기준으로 데이터의 최대 보존 기간을 지정할 수 있습니다.

Redis 8.6부터 시계열은 NaN(Not a Number) 값을 지원하므로 데이터의 시간 구조를 유지하면서 누락되거나 유효하지 않은 측정값을 나타낼 수 있습니다.

시계열은 매우 빠른 읽기와 쓰기를 지원하므로 다음과 같은 애플리케이션에 이상적입니다.

- 계측기 데이터 로깅
- 시스템 성능 지표
- 금융 시장 데이터
- 사물 인터넷(IoT) 센서 데이터
- 스마트 계량
- 서비스 품질(QoS) 모니터링

Redis 시계열은 Redis Open Source, Redis Software, Redis Cloud에서 사용할 수 있습니다. 전체 설치 방법은 [Redis Open Source 설치](../../../operate/oss_and_stack/install/install-stack/index.md) 또는 [Redis Software 설치](https://redis.io/docs/latest/operate/rs/installing-upgrading/install/)를 참고하세요.

## 시계열 만들기

[`TS.CREATE`](https://redis.io/docs/latest/commands/ts.create/) 명령에 키 이름을 지정하여 빈 시계열을 새로 만들 수 있습니다. 또는 [`TS.ADD`](https://redis.io/docs/latest/commands/ts.add)를 사용하여 없는 시계열 키에 데이터를 추가하면 시계열이 자동으로 만들어집니다(`TS.ADD`에 대한 자세한 내용은 아래 [데이터 포인트 추가하기](#time-series)를 참고하세요).

=== "redis-cli"

    ```text
    > TS.CREATE thermometer:1
    OK
    > TYPE thermometer:1
    TSDB-TYPE
    > TS.INFO thermometer:1
     1) totalSamples
     2) (integer) 0
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 0
     7) lastTimestamp
     8) (integer) 0
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    ```

=== "Python"

    ```python
    res1 = r.ts().create("thermometer:1")
    print(res1)  # >>> True

    res2 = r.type("thermometer:1")
    print(res2)  # >>> TSDB-TYPE

    res3 = r.ts().info("thermometer:1")
    print(res3)
    # >>> {'rules': [], ... 'total_samples': 0, ...
    ```

기초: TS.CREATE로 새 시계열 키 초기화하기

각 데이터 포인트의 타임스탬프는 64비트 정수 값입니다. 이 값은 [Unix 에포크](https://en.wikipedia.org/wiki/Unix_time) 이후 밀리초 단위로 측정한 Unix 타임스탬프를 나타냅니다. 시계열을 만들 때 마지막으로 보고된 타임스탬프를 기준으로 데이터의 최대 보존 기간을 지정할 수 있습니다. 보존 기간이 0이면 데이터가 만료되지 않습니다.

=== "redis-cli"

    ```text
    # Create a new time series with a first value of 10.8 (Celsius), recorded at time 1, with a retention period of 100ms.
    > TS.ADD thermometer:2 1 10.8 RETENTION 100
    (integer) 1
    > TS.INFO thermometer:2
     1) totalSamples
     2) (integer) 1
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 1
     7) lastTimestamp
     8) (integer) 1
     9) retentionTime
    10) (integer) 100
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    ```

=== "Python"

    ```python
    res4 = r.ts().add("thermometer:2", 1, 10.8, retention_msecs=100)
    print(res4)  # >>> 1

    res5 = r.ts().info("thermometer:2")
    print(res5)
    # >>> {'rules': [], ... 'retention_msecs': 100, ...
    ```

데이터 보존: TS.ADD의 RETENTION 옵션으로 마지막 업데이트 이후의 시간에 따라 오래된 데이터 포인트를 자동으로 만료시키기

시계열을 만들 때 하나 이상의 *레이블*을 추가할 수도 있습니다. 레이블은 이름과 값이 모두 문자열인 이름-값 쌍입니다. 이름과 값을 사용하여 사용 가능한 모든 시계열 중 쿼리와 집계에 쓸 일부를 선택할 수 있습니다.

=== "redis-cli"

    ```text
    > TS.ADD thermometer:3 1 10.4 LABELS location UK type Mercury
    (integer) 1
    > TS.INFO thermometer:3
     1) totalSamples
     2) (integer) 1
     3) memoryUsage
     4) (integer) 5472
     5) firstTimestamp
     6) (integer) 1
     7) lastTimestamp
     8) (integer) 1
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) 1) 1) "location"
           2) "UK"
        2) 1) "type"
           2) "Mercury"
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    ```

=== "Python"

    ```python
    res6 = r.ts().create(
        "thermometer:3", 1, 10.4,
        labels={"location": "UK", "type": "Mercury"}
    )
    print(res6)  # >>> 1

    res7 = r.ts().info("thermometer:3")
    print(res7)
    # >>> {'rules': [], ... 'labels': {'location': 'UK', 'type': 'Mercury'}, ...
    ```

레이블 지정: 위치나 센서 타입 같은 속성으로 시계열을 정리하고 필터링해야 할 때 LABELS 옵션으로 시계열에 메타데이터 레이블 추가하기

## 데이터 포인트 추가하기

[`TS.ADD`](https://redis.io/docs/latest/commands/ts.add)로 개별 데이터 포인트를 추가할 수 있으며, [`TS.MADD`](https://redis.io/docs/latest/commands/ts.madd)를 사용하여 명령 하나로 하나 이상의 시계열에 여러 데이터 포인트를 추가할 수도 있습니다. (`TS.ADD`와 달리 `TS.MADD`는 없는 키를 지정해도 새 시계열을 만들지 않는다는 점에 유의하세요.) 반환값은 연산 후 각 시계열의 표본 수를 담은 배열입니다. 타임스탬프로 `*` 문자를 사용하면 Redis는 서버 시계가 보고하는 현재 Unix 시간을 기록합니다.

=== "redis-cli"

    ```text
    # Recreate the thermometer series so this example runs on its own.
    > DEL thermometer:1 thermometer:2
    (integer) 2
    > TS.CREATE thermometer:1
    OK
    > TS.ADD thermometer:2 1 10.8
    (integer) 1
    > TS.MADD thermometer:1 1 9.2 thermometer:1 2 9.9 thermometer:2 2 10.3
    1) (integer) 1
    2) (integer) 2
    3) (integer) 2
    ```

=== "Python"

    ```python
    # Recreate the thermometer series so this example runs on its own.
    r.delete("thermometer:1", "thermometer:2")
    r.ts().create("thermometer:1")
    r.ts().add("thermometer:2", 1, 10.8)

    res8 = r.ts().madd([
        ("thermometer:1", 1, 9.2),
        ("thermometer:1", 2, 9.9),
        ("thermometer:2", 2, 10.3)
    ])
    print(res8)  # >>> [1, 2, 2]
    ```

일괄 연산: 서버와의 왕복 횟수를 줄여야 할 때 TS.MADD로 하나 이상의 시계열에 여러 데이터 포인트 추가하기

## 데이터 포인트 쿼리하기

[`TS.GET`](https://redis.io/docs/latest/commands/ts.get)을 사용하여 시계열에서 타임스탬프가 가장 큰 데이터 포인트를 가져옵니다. 타임스탬프와 값을 모두 반환합니다.

=== "redis-cli"

    ```text
    # Recreate the thermometer:2 series so this example runs on its own.
    > DEL thermometer:2
    (integer) 1
    > TS.ADD thermometer:2 1 10.8
    (integer) 1
    > TS.ADD thermometer:2 2 10.3
    (integer) 2
    # The last recorded temperature for thermometer:2
    # was 10.3 at time 2ms.
    > TS.GET thermometer:2
    1) (integer) 2
    2) 10.3
    ```

=== "Python"

    ```python
    # Recreate the thermometer:2 series so this example runs on its own.
    r.delete("thermometer:2")
    r.ts().add("thermometer:2", 1, 10.8)
    r.ts().add("thermometer:2", 2, 10.3)
    # The last recorded temperature for thermometer:2
    # was 10.3 at time 2.
    res9 = r.ts().get("thermometer:2")
    print(res9)  # >>> (2, 10.3)
    ```

기초: TS.GET으로 최신 값과 타임스탬프 가져오기

[`TS.RANGE`](https://redis.io/docs/latest/commands/ts.range/)를 사용하여 주어진 타임스탬프 범위에 속하는 데이터 포인트를 시계열에서 가져옵니다. 범위는 양 끝을 포함하므로 타임스탬프가 범위의 시작이나 끝과 같은 표본도 포함됩니다. 범위의 시작과 끝으로 각각 `-`와 `+`를 사용하여 시계열의 최소 및 최대 타임스탬프를 나타낼 수 있습니다. 응답은 타임스탬프 오름차순으로 반환되는 타임스탬프-값 쌍의 배열입니다. 결과를 내림차순으로 받으려면 같은 매개변수로 [`TS.REVRANGE`](https://redis.io/docs/latest/commands/ts.revrange/)를 사용합니다.

=== "redis-cli"

    ```text
    # Add 5 data points to a time series named "rg:1".
    > TS.CREATE rg:1
    OK
    > TS.MADD rg:1 0 18 rg:1 1 14 rg:1 2 22 rg:1 3 18 rg:1 4 24
    1) (integer) 0
    2) (integer) 1
    3) (integer) 2
    4) (integer) 3
    5) (integer) 4

    # Retrieve all the data points in ascending order.
    > TS.RANGE rg:1 - +
    1) 1) (integer) 0
       2) 18
    2) 1) (integer) 1
       2) 14
    3) 1) (integer) 2
       2) 22
    4) 1) (integer) 3
       2) 18
    5) 1) (integer) 4
       2) 24

    # Retrieve data points up to time 1 (inclusive).
    > TS.RANGE rg:1 - 1
    1) 1) (integer) 0
       2) 18
    2) 1) (integer) 1
       2) 14

    # Retrieve data points from time 3 onwards.
    > TS.RANGE rg:1 3 +
    1) 1) (integer) 3
       2) 18
    2) 1) (integer) 4
       2) 24

    # Retrieve all the data points in descending order.
    > TS.REVRANGE rg:1 - +
    1) 1) (integer) 4
       2) 24
    2) 1) (integer) 3
       2) 18
    3) 1) (integer) 2
       2) 22
    4) 1) (integer) 1
       2) 14
    5) 1) (integer) 0
       2) 18

    # Retrieve data points up to time 1 (inclusive), but
    # return them in descending order.
    > TS.REVRANGE rg:1 - 1
    1) 1) (integer) 1
       2) 14
    2) 1) (integer) 0
       2) 18
    ```

=== "Python"

    ```python
    # Add 5 data points to a time series named "rg:1".
    res10 = r.ts().create("rg:1")
    print(res10)  # >>> True

    res11 = r.ts().madd([
            ("rg:1", 0, 18),
            ("rg:1", 1, 14),
            ("rg:1", 2, 22),
            ("rg:1", 3, 18),
            ("rg:1", 4, 24),
    ])
    print(res11)  # >>> [0, 1, 2, 3, 4]

    # Retrieve all the data points in ascending order.
    res12 = r.ts().range("rg:1", "-", "+")
    print(res12)  # >>> [(0, 18.0), (1, 14.0), (2, 22.0), (3, 18.0), (4, 24.0)]

    # Retrieve data points up to time 1 (inclusive).
    res13 = r.ts().range("rg:1", "-", 1)
    print(res13)  # >>> [(0, 18.0), (1, 14.0)]

    # Retrieve data points from time 3 onwards.
    res14 = r.ts().range("rg:1", 3, "+")
    print(res14)  # >>> [(3, 18.0), (4, 24.0)]

    # Retrieve all the data points in descending order.
    res15 = r.ts().revrange("rg:1", "-", "+")
    print(res15)  # >>> [(4, 24.0), (3, 18.0), (2, 22.0), (1, 14.0), (0, 18.0)]

    # Retrieve data points up to time 1 (inclusive), but return them
    # in descending order.
    res16 = r.ts().revrange("rg:1", "-", 1)
    print(res16)  # >>> [(1, 14.0), (0, 18.0)]
    ```

범위 쿼리: 과거 데이터를 분석해야 할 때 TS.RANGE(오름차순) 또는 TS.REVRANGE(내림차순)로 타임스탬프 범위 안의 데이터 포인트 가져오기

`TS.RANGE`와 `TS.REVRANGE`에서는 결과를 필터링할 수도 있습니다. 타임스탬프 목록을 지정하면 정확히 그 타임스탬프를 가진 표본만 결과에 포함됩니다(이 옵션을 사용하더라도 타임스탬프 범위 매개변수는 지정해야 합니다). 최솟값과 최댓값을 지정하면 그 범위 안의 표본만 포함됩니다. 값 범위는 양 끝을 포함하며, 최솟값과 최댓값에 같은 값을 사용하여 단일 값으로 필터링할 수 있습니다.

=== "redis-cli"

    ```text
    # Recreate the rg:1 series so this example runs on its own.
    > DEL rg:1
    (integer) 1
    > TS.CREATE rg:1
    OK
    > TS.MADD rg:1 0 18 rg:1 1 14 rg:1 2 22 rg:1 3 18 rg:1 4 24
    1) (integer) 0
    2) (integer) 1
    3) (integer) 2
    4) (integer) 3
    5) (integer) 4
    > TS.RANGE rg:1 - + FILTER_BY_TS 0 2 4
    1) 1) (integer) 0
       2) 18
    2) 1) (integer) 2
       2) 22
    3) 1) (integer) 4
       2) 24
    > TS.REVRANGE rg:1 - + FILTER_BY_TS 0 2 4 FILTER_BY_VALUE 20 25
    1) 1) (integer) 4
       2) 24
    2) 1) (integer) 2
       2) 22
    > TS.REVRANGE rg:1 - + FILTER_BY_TS 0 2 4 FILTER_BY_VALUE 22 22
    1) 1) (integer) 2
       2) 22
    ```

=== "Python"

    ```python
    # Recreate the rg:1 series so this example runs on its own.
    r.delete("rg:1")
    r.ts().create("rg:1")
    r.ts().madd([
        ("rg:1", 0, 18),
        ("rg:1", 1, 14),
        ("rg:1", 2, 22),
        ("rg:1", 3, 18),
        ("rg:1", 4, 24),
    ])

    res17 = r.ts().range("rg:1", "-", "+", filter_by_ts=[0, 2, 4])
    print(res17)  # >>> [(0, 18.0), (2, 22.0), (4, 24.0)]

    res18 = r.ts().revrange(
        "rg:1", "-", "+",
        filter_by_ts=[0, 2, 4],
        filter_by_min_value=20,
        filter_by_max_value=25,
    )
    print(res18)  # >>> [(4, 24.0), (2, 22.0)]

    res19 = r.ts().revrange(
        "rg:1", "-", "+",
        filter_by_ts=[0, 2, 4],
        filter_by_min_value=22,
        filter_by_max_value=22,
        count=1,
    )
    print(res19)  # >>> [(2, 22.0)]
    ```

결과 필터링: 특정 타임스탬프나 값 범위를 선택해야 할 때 범위 쿼리에 FILTER_BY_TS와 FILTER_BY_VALUE 옵션 사용하기

### 여러 시계열 쿼리하기

`TS.GET`, `TS.RANGE`, `TS.REVRANGE` 명령에는 여러 시계열에 대해 동작하는 [`TS.MGET`](https://redis.io/docs/latest/commands/ts.mget), [`TS.MRANGE`](https://redis.io/docs/latest/commands/ts.mrange/), [`TS.MREVRANGE`](https://redis.io/docs/latest/commands/ts.mrevrange/) 버전도 있습니다. `TS.MGET`은 각 시계열에서 타임스탬프가 가장 큰 데이터 포인트를 반환하고, `TS.MRANGE`와 `TS.MREVRANGE`는 각 시계열에서 타임스탬프 범위의 데이터 포인트를 반환합니다.

매개변수는 대부분 같지만 여러 시계열 명령은 첫 번째 매개변수로 키 이름을 받지 않습니다. 대신 특정 레이블이 있는 시계열만 포함하는 필터 표현식을 지정합니다. (시계열에 레이블을 추가하는 방법은 위의 [시계열 만들기](#time-series)를 참고하세요.) 필터 표현식은 레이블의 존재 여부나 값에 따라 시계열을 포함하거나 제외할 수 있는 간단한 구문을 사용합니다. 필터 구문에 대한 자세한 내용은 [`TS.MGET`](https://redis.io/docs/latest/commands/ts.mget#required-arguments) 명령 레퍼런스의 설명을 참고하세요. 데이터 포인트를 모든 레이블과 함께 또는 선택한 일부 레이블과 함께 반환하도록 요청할 수도 있습니다.

=== "redis-cli"

    ```text
    # Create three new "rg:" time series (two in the US
    # and one in the UK, with different units) and add some
    # data points.
    > TS.CREATE rg:2 LABELS location us unit cm
    OK
    > TS.CREATE rg:3 LABELS location us unit in
    OK
    > TS.CREATE rg:4 LABELS location uk unit mm
    OK
    > TS.MADD rg:2 0 1.8 rg:3 0 0.9 rg:4 0 25
    1) (integer) 0
    2) (integer) 0
    3) (integer) 0
    > TS.MADD rg:2 1 2.1 rg:3 1 0.77 rg:4 1 18
    1) (integer) 1
    2) (integer) 1
    3) (integer) 1
    > TS.MADD rg:2 2 2.3 rg:3 2 1.1 rg:4 2 21
    1) (integer) 2
    2) (integer) 2
    3) (integer) 2
    > TS.MADD rg:2 3 1.9 rg:3 3 0.81 rg:4 3 19
    1) (integer) 3
    2) (integer) 3
    3) (integer) 3
    > TS.MADD rg:2 4 1.78 rg:3 4 0.74 rg:4 4 23
    1) (integer) 4
    2) (integer) 4
    3) (integer) 4

    # Retrieve the last data point from each US time series. If
    # you don't specify any labels, an empty array is returned
    # for the labels.
    > TS.MGET FILTER location=us
    1) 1) "rg:2"
       2) (empty array)
       3) 1) (integer) 4
          2) 1.78
    2) 1) "rg:3"
       2) (empty array)
       3) 1) (integer) 4
          2) 7.4E-1

    # Retrieve the same data points, but include the `unit`
    # label in the results.
    > TS.MGET SELECTED_LABELS unit FILTER location=us
    1) 1) "rg:2"
       2) 1) 1) "unit"
             2) "cm"
       3) 1) (integer) 4
          2) 1.78
    2) 1) "rg:3"
       2) 1) 1) "unit"
             2) "in"
       3) 1) (integer) 4
          2) 7.4E-1

    # Retrieve data points up to time 2 (inclusive) from all
    # time series that use millimeters as the unit. Include all
    # labels in the results.
    > TS.MRANGE - 2 WITHLABELS FILTER unit=mm
    1) 1) "rg:4"
       2) 1) 1) "location"
             2) "uk"
          2) 1) "unit"
             2) "mm"
       3) 1) 1) (integer) 0
             2) 25
          2) 1) (integer) 1
             2) 18
          3) 1) (integer) 2
             2) 21

    # Retrieve data points from time 1 to time 3 (inclusive) from
    # all time series that use centimeters or millimeters as the unit,
    # but only return the `location` label. Return the results
    # in descending order of timestamp.
    > TS.MREVRANGE 1 3 SELECTED_LABELS location FILTER unit=(cm,mm)
    1) 1) "rg:2"
       2) 1) 1) "location"
             2) "us"
       3) 1) 1) (integer) 3
             2) 1.9
          2) 1) (integer) 2
             2) 2.3
          3) 1) (integer) 1
             2) 2.1
    2) 1) "rg:4"
       2) 1) 1) "location"
             2) "uk"
       3) 1) 1) (integer) 3
             2) 19
          2) 1) (integer) 2
             2) 21
          3) 1) (integer) 1
             2) 18
    ```

=== "Python"

    ```python
    # Create three new "rg:" time series (two in the US
    # and one in the UK, with different units) and add some
    # data points.
    res20 = r.ts().create(
        "rg:2",
        labels={"location": "us", "unit": "cm"},
    )
    print(res20)  # >>> True

    res21 = r.ts().create(
        "rg:3",
        labels={"location": "us", "unit": "in"},
    )
    print(res21)  # >>> True

    res22 = r.ts().create(
        "rg:4",
        labels={"location": "uk", "unit": "mm"},
    )
    print(res22)  # >>> True

    res23 = r.ts().madd([
            ("rg:2", 0, 1.8),
            ("rg:3", 0, 0.9),
            ("rg:4", 0, 25),
    ])
    print(res23)  # >>> [0, 0, 0]

    res24 = r.ts().madd([
            ("rg:2", 1, 2.1),
            ("rg:3", 1, 0.77),
            ("rg:4", 1, 18),
    ])
    print(res24)  # >>> [1, 1, 1]

    res25 = r.ts().madd([
            ("rg:2", 2, 2.3),
            ("rg:3", 2, 1.1),
            ("rg:4", 2, 21),
    ])
    print(res25)  # >>> [2, 2, 2]

    res26 = r.ts().madd([
            ("rg:2", 3, 1.9),
            ("rg:3", 3, 0.81),
            ("rg:4", 3, 19),
    ])
    print(res26)  # >>> [3, 3, 3]

    res27 = r.ts().madd([
            ("rg:2", 4, 1.78),
            ("rg:3", 4, 0.74),
            ("rg:4", 4, 23),
    ])
    print(res27)  # >>> [4, 4, 4]

    # Retrieve the last data point from each US time series. If
    # you don't specify any labels, an empty array is returned
    # for the labels.
    res28 = r.ts().mget(["location=us"])
    print(res28)  # >>> [{'rg:2': [{}, 4, 1.78]}, {'rg:3': [{}, 4, 0.74]}]

    # Retrieve the same data points, but include the `unit`
    # label in the results.
    res29 = r.ts().mget(["location=us"], select_labels=["unit"])
    print(res29)
    # >>> [{'rg:2': [{'unit': 'cm'}, 4, 1.78]}, {'rg:3': [{'unit': 'in'}, 4, 0.74]}]

    # Retrieve data points up to time 2 (inclusive) from all
    # time series that use millimeters as the unit. Include all
    # labels in the results.
    res30 = r.ts().mrange(
        "-", 2, filters=["unit=mm"], with_labels=True
    )
    print(res30)
    # >>> [{'rg:4': [{'location': 'uk', 'unit': 'mm'}, [(0, 25.4),...

    # Retrieve data points from time 1 to time 3 (inclusive) from
    # all time series that use centimeters or millimeters as the unit,
    # but only return the `location` label. Return the results
    # in descending order of timestamp.
    res31 = r.ts().mrevrange(
        1, 3, filters=["unit=(cm,mm)"], select_labels=["location"]
    )
    print(res31)
    # >>> [[{'location': 'uk'}, (3, 19.0), (2, 21.0), (1, 18.0)],...
    ```

다중 시계열 쿼리: 레이블 기준으로 여러 시계열을 쿼리해야 할 때 TS.MGET, TS.MRANGE, TS.MREVRANGE에 레이블 필터 사용하기

## 집계 {#aggregation}

표본이 매우 자주 추가되면 시계열이 커질 수 있습니다. 개별 표본을 다루는 대신 시계열의 전체 시간 범위를 같은 크기의 "버킷"으로 나누고 각 버킷을 평균이나 최댓값 같은 집계 값으로 나타내는 것이 유용할 때가 있습니다.

예를 들어 하루에 10억 개가 넘는 데이터 포인트를 수집할 것으로 예상한다면 1분 크기의 버킷으로 데이터를 집계할 수 있습니다. 각 버킷은 단일 값으로 표현되므로 데이터셋 크기가 1,440개의 데이터 포인트로 줄어듭니다(24시간 x 60분 = 1,440분).

범위 쿼리 명령에서는 하나 이상의 집계 함수와 버킷 크기를 지정할 수 있습니다. 사용할 수 있는 집계 함수는 다음과 같습니다.

| 집계 함수   | 설명                                                     |
| ------------ | --------------------------------------------------------------- |
| `avg`        | NaN이 아닌 모든 값의 산술 평균                           |
| `sum`        | NaN이 아닌 모든 값의 합                                       |
| `min`        | NaN이 아닌 값 중 최솟값                                           |
| `max`        | NaN이 아닌 값 중 최댓값                                           |
| `range`      | NaN이 아닌 최댓값과 최솟값의 차이   |
| `count`      | NaN이 아닌 값의 수                                        |
| `countNaN`   | NaN 값의 수(Redis 8.6부터)                          |
| `countAll`   | NaN과 NaN이 아닌 값을 모두 포함한 값의 수(Redis 8.6부터)   |
| `first`      | 버킷에서 타임스탬프가 가장 작은 NaN이 아닌 값       |
| `last`       | 버킷에서 타임스탬프가 가장 큰 NaN이 아닌 값      |
| `std.p`      | NaN이 아닌 값의 모집단 표준 편차             |
| `std.s`      | NaN이 아닌 값의 표본 표준 편차                 |
| `var.p`      | NaN이 아닌 값의 모집단 분산                       |
| `var.s`      | NaN이 아닌 값의 표본 분산                           |
| `twa`        | 버킷 시간대에 대한 시간 가중 평균(NaN 값 무시)(RedisTimeSeries 1.8부터) |

예를 들어 아래 예제는 `rg:2` 시계열의 데이터 포인트 다섯 개 전체에 `avg` 집계 함수를 적용한 집계를 보여 줍니다. 버킷 크기가 2ms이므로 집계 값은 세 개이며, 마지막 버킷의 평균 계산에는 값이 하나만 사용됩니다.

=== "redis-cli"

    ```text
    # Recreate the rg:2 series so this example runs on its own.
    > DEL rg:2
    (integer) 1
    > TS.CREATE rg:2
    OK
    > TS.MADD rg:2 0 1.8 rg:2 1 2.1 rg:2 2 2.3 rg:2 3 1.9 rg:2 4 1.78
    1) (integer) 0
    2) (integer) 1
    3) (integer) 2
    4) (integer) 3
    5) (integer) 4
    > TS.RANGE rg:2 - + AGGREGATION avg 2
    1) 1) (integer) 0
       2) 1.9500000000000002
    2) 1) (integer) 2
       2) 2.0999999999999996
    3) 1) (integer) 4
       2) 1.78
    ```

=== "Python"

    ```python
    # Recreate the rg:2 series so this example runs on its own.
    r.delete("rg:2")
    r.ts().create("rg:2")
    r.ts().madd([
        ("rg:2", 0, 1.8),
        ("rg:2", 1, 2.1),
        ("rg:2", 2, 2.3),
        ("rg:2", 3, 1.9),
        ("rg:2", 4, 1.78),
    ])

    res32 = r.ts().range(
        "rg:2", "-", "+",
        aggregation_type="avg",
        bucket_size_msec=2
    )
    print(res32)
    # >>> [(0, 1.9500000000000002), (2, 2.0999999999999996), (4, 1.78)]
    ```

집계: 큰 데이터셋을 줄여야 할 때 범위 쿼리의 AGGREGATION 옵션으로 시간 버킷별 avg, sum, min, max 같은 통계 계산하기

단일 쿼리에서 여러 집계 함수를 사용하려면 다음 예제처럼 집계 함수를 쉼표로 구분합니다.

```bash
TS.RANGE rg:2 - + AGGREGATION min,avg,max 2
```

<note><b>NaN 처리(Redis 8.6 이상):</b> Redis 8.6부터 기존의 모든 집계 함수는 결과를 계산할 때 NaN 값을 무시합니다. 예를 들어 버킷에 [1.0, NaN, 3.0] 값이 있으면 `avg` 집계 함수는 2.0(1.0과 3.0의 평균)을 반환하고 `count` 집계 함수는 2를 반환합니다. NaN 값과 전체 값을 세려면 각각 새 `countNaN`과 `countAll` 집계 함수를 사용하세요.</note>

### 버킷 정렬

일련의 버킷에는 기준 타임스탬프가 있으며, 이는 첫 번째 버킷이 시작되는 타임스탬프입니다. 기본적으로 기준 타임스탬프는 0입니다. 예를 들어 다음 명령은 시계열을 만들고 기본 정렬인 0에서 버킷 크기가 25밀리초인 `min` 집계 함수를 적용합니다.

=== "redis-cli"

    ```text
    > TS.CREATE sensor3
    OK
    > TS.MADD sensor3 10 1000 sensor3 20 2000 sensor3 30 3000 sensor3 40 4000 sensor3 50 5000 sensor3 60 6000 sensor3 70 7000
    1) (integer) 10
    2) (integer) 20
    3) (integer) 30
    4) (integer) 40
    5) (integer) 50
    6) (integer) 60
    7) (integer) 70
    > TS.RANGE sensor3 10 70 AGGREGATION min 25
    1) 1) (integer) 0
       2) 1000
    2) 1) (integer) 25
       2) 3000
    3) 1) (integer) 50
       2) 5000
    ```

=== "Python"

    ```python
    res33 = r.ts().create("sensor3")
    print(res33)  # >>> True

    res34 = r.ts().madd([
        ("sensor3", 10, 1000),
        ("sensor3", 20, 2000),
        ("sensor3", 30, 3000),
        ("sensor3", 40, 4000),
        ("sensor3", 50, 5000),
        ("sensor3", 60, 6000),
        ("sensor3", 70, 7000),
    ])
    print(res34)  # >>> [10, 20, 30, 40, 50, 60, 70]

    res35 = r.ts().range(
        "sensor3", 10, 70,
        aggregation_type="min",
        bucket_size_msec=25
    )
    print(res35)
    # >>> [(0, 1000.0), (25, 3000.0), (50, 5000.0)]
    ```

버킷 정렬: 일관된 시간 기반 집계가 필요할 때 기본 0 정렬의 AGGREGATION으로 데이터를 고정 크기 시간 버킷으로 묶기

아래 그림은 집계 버킷과 시간 0의 기준 타임스탬프에 대한 버킷의 정렬을 보여 줍니다.

```
Value:        |      (1000)     (2000)     (3000)     (4000)     (5000)     (6000)     (7000)
Timestamp:    |-------|10|-------|20|-------|30|-------|40|-------|50|-------|60|-------|70|--->

Bucket(25ms): |_________________________||_________________________||___________________________|
                           V                          V                           V
                  min(1000, 2000)=1000      min(3000, 4000)=3000     min(5000, 6000, 7000)=5000
```

버킷을 쿼리 범위의 시작이나 끝에 맞춰 정렬할 수도 있습니다. 예를 들어 다음 명령은 버킷을 쿼리 범위의 시작인 시간 10에 맞춰 정렬합니다.

=== "redis-cli"

    ```text
    # Recreate the sensor3 series so this example runs on its own.
    > DEL sensor3
    (integer) 1
    > TS.CREATE sensor3
    OK
    > TS.MADD sensor3 10 1000 sensor3 20 2000 sensor3 30 3000 sensor3 40 4000 sensor3 50 5000 sensor3 60 6000 sensor3 70 7000
    1) (integer) 10
    2) (integer) 20
    3) (integer) 30
    4) (integer) 40
    5) (integer) 50
    6) (integer) 60
    7) (integer) 70
    > TS.RANGE sensor3 10 70 AGGREGATION min 25 ALIGN start
    1) 1) (integer) 10
       2) 1000
    2) 1) (integer) 35
       2) 4000
    3) 1) (integer) 60
       2) 6000
    ```

=== "Python"

    ```python
    # Recreate the sensor3 series so this example runs on its own.
    r.delete("sensor3")
    r.ts().create("sensor3")
    r.ts().madd([
        ("sensor3", 10, 1000),
        ("sensor3", 20, 2000),
        ("sensor3", 30, 3000),
        ("sensor3", 40, 4000),
        ("sensor3", 50, 5000),
        ("sensor3", 60, 6000),
        ("sensor3", 70, 7000),
    ])

    res36 = r.ts().range(
        "sensor3", 10, 70,
        aggregation_type="min",
        bucket_size_msec=25,
        align="START"
    )
    print(res36)
    # >>> [(10, 1000.0), (35, 4000.0), (60, 6000.0)]
    ```

사용자 지정 정렬: 특정 시간 경계를 기준으로 집계해야 할 때 집계에 ALIGN 옵션을 사용하여 버킷을 쿼리 범위의 시작/끝에 맞추기

아래 그림은 이런 버킷 배치를 보여 줍니다.

```
Value:        |      (1000)     (2000)     (3000)     (4000)     (5000)     (6000)     (7000)
Timestamp:    |-------|10|-------|20|-------|30|-------|40|-------|50|-------|60|-------|70|--->

Bucket(25ms):          |__________________________||_________________________||___________________________|
                                    V                          V                           V
                        min(1000, 2000, 3000)=1000      min(4000, 5000)=4000     min(6000, 7000)=6000
```

### 여러 시계열에 걸친 집계

기본적으로 [`TS.MRANGE`](https://redis.io/docs/latest/commands/ts.mrange/)와 [`TS.MREVRANGE`](https://redis.io/docs/latest/commands/ts.mrevrange/)의 결과는 시계열별로 그룹화됩니다. 하지만 `GROUPBY`와 `REDUCE` 옵션을 사용하면 레이블별로 그룹화하고 타임스탬프와 레이블 값이 같은 요소에 집계를 적용할 수 있습니다(이 기능은 RedisTimeSeries v1.6부터 사용할 수 있습니다).

예를 들어 다음 명령은 영국용 두 개와 미국용 두 개, 모두 네 개의 시계열을 만들고 데이터 포인트를 추가합니다. 첫 번째 `TS.MRANGE` 명령은 결과를 국가별로 그룹화하고 `max` 집계를 적용하여 각 타임스탬프에서 각 국가의 최대 표본 값을 찾습니다. 두 번째 `TS.MRANGE` 명령은 같은 그룹화를 사용하지만 `avg` 집계를 적용합니다.

=== "redis-cli"

    ```text
    > TS.CREATE wind:1 LABELS country uk
    OK
    > TS.CREATE wind:2 LABELS country uk
    OK
    > TS.CREATE wind:3 LABELS country us
    OK
    > TS.CREATE wind:4 LABELS country us
    OK
    > TS.MADD wind:1 1 12 wind:2 1 18 wind:3 1 5 wind:4 1 20
    1) (integer) 1
    2) (integer) 1
    3) (integer) 1
    4) (integer) 1
    > TS.MADD wind:1 2 14 wind:2 2 21 wind:3 2 4 wind:4 2 25
    1) (integer) 2
    2) (integer) 2
    3) (integer) 2
    4) (integer) 2
    > TS.MADD wind:1 3 10 wind:2 3 24 wind:3 3 8 wind:4 3 18
    1) (integer) 3
    2) (integer) 3
    3) (integer) 3
    4) (integer) 3

    # The result pairs contain the timestamp and the maximum sample value
    # for the country at that timestamp.
    > TS.MRANGE - + FILTER country=(us,uk) GROUPBY country REDUCE max
    1) 1) "country=uk"
       2) (empty array)
       3) 1) 1) (integer) 1
             2) 18
          2) 1) (integer) 2
             2) 21
          3) 1) (integer) 3
             2) 24
    2) 1) "country=us"
       2) (empty array)
       3) 1) 1) (integer) 1
             2) 20
          2) 1) (integer) 2
             2) 25
          3) 1) (integer) 3
             2) 18

    # The result pairs contain the timestamp and the average sample value
    # for the country at that timestamp.
    > TS.MRANGE - + FILTER country=(us,uk) GROUPBY country REDUCE avg
    1) 1) "country=uk"
       2) (empty array)
       3) 1) 1) (integer) 1
             2) 15
          2) 1) (integer) 2
             2) 17.5
          3) 1) (integer) 3
             2) 17
    2) 1) "country=us"
       2) (empty array)
       3) 1) 1) (integer) 1
             2) 12.5
          2) 1) (integer) 2
             2) 14.5
          3) 1) (integer) 3
             2) 13
    ```

=== "Python"

    ```python
    res37 = r.ts().create(
        "wind:1",
        labels={"country": "uk"}
    )
    print(res37)  # >>> True

    res38 = r.ts().create(
        "wind:2",
        labels={"country": "uk"}
    )
    print(res38)  # >>> True

    res39 = r.ts().create(
        "wind:3",
        labels={"country": "us"}
    )
    print(res39)  # >>> True

    res40 = r.ts().create(
        "wind:4",
        labels={"country": "us"}
    )
    print(res40)  # >>> True

    res41 = r.ts().madd([
            ("wind:1", 1, 12),
            ("wind:2", 1, 18),
            ("wind:3", 1, 5),
            ("wind:4", 1, 20),
    ])
    print(res41)  # >>> [1, 1, 1, 1]

    res42 = r.ts().madd([
            ("wind:1", 2, 14),
            ("wind:2", 2, 21),
            ("wind:3", 2, 4),
            ("wind:4", 2, 25),
    ])
    print(res42)  # >>> [2, 2, 2, 2]

    res43 = r.ts().madd([
            ("wind:1", 3, 10),
            ("wind:2", 3, 24),
            ("wind:3", 3, 8),
            ("wind:4", 3, 18),
    ])
    print(res43)  # >>> [3, 3, 3, 3]

    # The result pairs contain the timestamp and the maximum sample value
    # for the country at that timestamp.
    res44 = r.ts().mrange(
        "-", "+",
        filters=["country=(us,uk)"],
        groupby="country",
        reduce="max"
    )
    print(res44)
    # >>> [{'country=uk': [{}, [(1, 18.0), (2, 21.0), (3, 24.0)]]}, ...

    # The result pairs contain the timestamp and the average sample value
    # for the country at that timestamp.
    res45 = r.ts().mrange(
        "-", "+",
        filters=["country=(us,uk)"],
        groupby="country",
        reduce="avg"
    )
    print(res45)
    # >>> [{'country=uk': [{}, [(1, 15.0), (2, 17.5), (3, 17.0)]]}, ...
    ```

시계열 간 집계: 그룹별 통계를 계산해야 할 때 TS.MRANGE에 GROUPBY와 REDUCE를 사용하여 여러 시계열의 데이터를 레이블별로 집계하기

## NaN 값

Redis 8.6부터 시계열은 NaN(Not a Number) 값을 지원합니다. 이 기능을 사용하면 시계열의 시간 구조를 유지하면서 누락되거나, 유효하지 않거나, 알 수 없는 데이터를 나타내는 측정값을 삽입할 수 있습니다.

### NaN 값의 사용 사례

NaN 값은 다음을 구분해야 하는 상황에서 유용합니다.

- **누락된 데이터**: 측정이 이루어지지 않은 타임스탬프
- **유효하지 않은 데이터**: 측정을 시도했지만 실패한 타임스탬프(예: 센서 오작동)
- **알 수 없는 데이터**: 측정값이 의미상 "알 수 없음"이며 나중에 채워질 수 있는 타임스탬프

### NaN 동작

- **NaN 값 추가**: [`TS.ADD`](https://redis.io/docs/latest/commands/ts.add)와 [`TS.MADD`](https://redis.io/docs/latest/commands/ts.madd)로 NaN 값을 삽입합니다
- **NaN 값 쿼리**: 모든 원시 측정값 쿼리([`TS.GET`](https://redis.io/docs/latest/commands/ts.get), [`TS.RANGE`](https://redis.io/docs/latest/commands/ts.range/) 등)는 결과에 NaN 값을 포함합니다
- **NaN이 있는 집계**: `countNaN`과 `countAll`을 제외한 기존의 모든 집계 함수는 NaN 값을 무시합니다. NaN 값과 전체 값을 세려면 `countNaN`과 `countAll`을 사용합니다
- **증가/감소**: [`TS.INCRBY`](https://redis.io/docs/latest/commands/ts.incrby/)와 [`TS.DECRBY`](https://redis.io/docs/latest/commands/ts.decrby/)는 현재 값이나 피연산자가 NaN이면 오류를 반환합니다
- **중복 정책**: NaN 값과 NaN이 아닌 값을 섞을 때 `MIN`, `MAX`, `SUM` 정책은 특별하게 처리됩니다
- **필터링**: [`FILTER_BY_VALUE`](https://redis.io/docs/latest/commands/ts.range/#filter_by_value-min-max-since-redistimeseries-v16) 매개변수는 NaN 값일 수 없습니다
- **중복 무시**: `IGNORE` 매개변수를 사용할 때 NaN 값은 중복으로 간주되지 않습니다

```bash
# Create a temperature sensor time series
> TS.CREATE sensor:temp LABELS type temperature location outdoor

# Add normal readings and NaN for sensor malfunction
> TS.MADD sensor:temp 1000 25.5 sensor:temp 1010 26.1 sensor:temp 1020 NaN sensor:temp 1030 24.8
1) (integer) 1000
2) (integer) 1010
3) (integer) 1020
4) (integer) 1030

# Query all values - NaN is included in raw results
> TS.RANGE sensor:temp - +
1) 1) (integer) 1000
   2) 25.5
2) 1) (integer) 1010
   2) 26.1
3) 1) (integer) 1020
   2) NaN
4) 1) (integer) 1030
   2) 24.8

# Aggregate ignores NaN - average of 25.5, 26.1, 24.8 = 25.47
> TS.RANGE sensor:temp - + AGGREGATION avg 1000
1) 1) (integer) 1000
   2) 25.466666666666665

# Count non-NaN values
> TS.RANGE sensor:temp - + AGGREGATION count 1000
1) 1) (integer) 1000
   2) 3

# Count NaN values
> TS.RANGE sensor:temp - + AGGREGATION countNaN 1000
1) 1) (integer) 1000
   2) 1

# Count all values
> TS.RANGE sensor:temp - + AGGREGATION countAll 1000
1) 1) (integer) 1000
   2) 4
```

## 압축

[집계](#aggregation) 쿼리를 사용하면 큰 데이터셋의 중요한 정보를 더 작고 다루기 쉬운 집합으로 추출할 수 있습니다. 데이터가 생성될 때마다 시계열에 새 데이터를 계속 추가한다면 최신 데이터에 같은 집계를 정기적으로 실행해야 할 수 있습니다. 매번 쿼리를 수동으로 실행하는 대신 시계열에 *압축 규칙(compaction rule)*을 추가하여 데이터가 도착할 때 집계를 점진적으로 계산할 수 있습니다. 집계 버킷의 값은 별도의 시계열에 저장되며 원본 시계열은 그대로 유지됩니다.

[`TS.CREATERULE`](https://redis.io/docs/latest/commands/ts.createrule/)을 사용하여 원본 및 대상 시계열 키, 집계 함수, 버킷 기간을 지정해 압축 규칙을 만듭니다. 규칙을 만들 때 대상 시계열이 이미 있어야 하며, 압축은 규칙을 만든 뒤에 원본 시계열에 추가된 데이터만 처리한다는 점에 유의하세요.

예를 들어 아래 명령을 사용하여 시계열과 함께 3ms 기간마다 최소 측정값을 찾는 압축 규칙을 만들 수 있습니다.

=== "redis-cli"

    ```text
    # The source time series.
    > TS.CREATE hyg:1
    OK
    # The destination time series for the compacted data.
    > TS.CREATE hyg:compacted
    OK
    # The compaction rule.
    > TS.CREATERULE hyg:1 hyg:compacted AGGREGATION min 3
    OK
    > TS.INFO hyg:1
     1) totalSamples
     2) (integer) 0
     3) memoryUsage
     4) (integer) 4592
     5) firstTimestamp
     6) (integer) 0
     7) lastTimestamp
     8) (integer) 0
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) 1) 1) "hyg:compacted"
           2) (integer) 3
           3) MIN
           4) (integer) 0
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    ```

=== "Python"

    ```python
    res45 = r.ts().create("hyg:1")
    print(res45)  # >>> True

    res46 = r.ts().create("hyg:compacted")
    print(res46)  # >>> True

    res47 = r.ts().createrule("hyg:1", "hyg:compacted", "min", 3)
    print(res47)  # >>> True

    res48 = r.ts().info("hyg:1")
    print(res48.rules)
    # >>> [['hyg:compacted', 3, 'MIN', 0]]

    res49 = r.ts().info("hyg:compacted")
    print(res49.source_key)  # >>> 'hyg:1'
    ```

압축 규칙: 미리 계산된 집계를 유지해야 할 때 TS.CREATERULE로 데이터를 대상 시계열에 자동으로 집계하기

처음 3ms(첫 번째 버킷) 안에 데이터 포인트를 추가해도 압축된 시계열에는 데이터가 생기지 않습니다. 하지만 시간 4(두 번째 버킷)의 데이터를 추가하면 압축 규칙이 첫 번째 버킷의 최솟값을 계산하여 압축된 시계열에 추가합니다.

=== "redis-cli"

    ```text
    # Recreate the compaction rule so this example runs on its own.
    > DEL hyg:1 hyg:compacted
    (integer) 2
    > TS.CREATE hyg:1
    OK
    > TS.CREATE hyg:compacted
    OK
    > TS.CREATERULE hyg:1 hyg:compacted AGGREGATION min 3
    OK
    > TS.MADD hyg:1 0 75 hyg:1 1 77 hyg:1 2 78
    1) (integer) 0
    2) (integer) 1
    3) (integer) 2
    > ts.range hyg:compacted - +
    (empty array)
    > TS.ADD hyg:1 3 79
    (integer) 3
    > ts.range hyg:compacted - +
    1) 1) (integer) 0
       2) 75
    ```

=== "Python"

    ```python
    # Recreate the compaction rule so this example runs on its own.
    r.delete("hyg:1", "hyg:compacted")
    r.ts().create("hyg:1")
    r.ts().create("hyg:compacted")
    r.ts().createrule("hyg:1", "hyg:compacted", "min", 3)

    res50 = r.ts().madd([
        ("hyg:1", 0, 75),
        ("hyg:1", 1, 77),
        ("hyg:1", 2, 78),
    ])
    print(res50)  # >>> [0, 1, 2]

    res51 = r.ts().range("hyg:compacted", "-", "+")
    print(res51)  # >>> []

    res52 = r.ts().add("hyg:1", 3, 79)
    print(res52)  # >>> 3

    res53 = r.ts().range("hyg:compacted", "-", "+")
    print(res53)  # >>> [(0, 75.0)]
    ```

압축 동작: 압축 규칙이 데이터를 점진적으로 처리하며 새 데이터가 도착할 때 완료된 버킷의 집계를 계산하는 방식 이해하기

일반적인 전략은 규칙이 원본 시계열의 최신 버킷에 대한 데이터는 압축에 추가하지 않고, 이전 버킷에 대해서는 압축된 데이터를 추가하고 업데이트하는 것입니다. 이는 데이터 표본을 실시간으로 순서대로 추가하는 일반적인 사용 패턴을 반영합니다(집계 값은 보통 버킷 기간이 끝나야 정확해집니다). 하지만 이후 버킷에 데이터를 추가해도 이전 버킷이 "닫히는" 것은 아니라는 점에 유의하세요. 최신 버킷 이전의 버킷에 데이터를 추가하거나 [삭제](#time-series)하면 압축 규칙은 그 버킷의 압축된 데이터를 계속 업데이트합니다.

## 데이터 포인트 삭제하기

[`TS.DEL`](https://redis.io/docs/latest/commands/ts.del)을 사용하여 주어진 타임스탬프 범위에 속하는 데이터 포인트를 삭제합니다. 범위는 양 끝을 포함하므로 타임스탬프가 범위의 시작이나 끝과 같은 표본도 삭제됩니다. 단일 타임스탬프를 삭제하려면 범위의 시작과 끝에 모두 그 타임스탬프를 사용합니다.

=== "redis-cli"

    ```text
    # Recreate the thermometer:1 series so this example runs on its own.
    > DEL thermometer:1
    (integer) 1
    > TS.ADD thermometer:1 1 9.2
    (integer) 1
    > TS.ADD thermometer:1 2 9.9
    (integer) 2
    > TS.INFO thermometer:1
     1) totalSamples
     2) (integer) 2
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 1
     7) lastTimestamp
     8) (integer) 2
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    > TS.ADD thermometer:1 3 9.7
    (integer) 3
    > TS.INFO thermometer:1
     1) totalSamples
     2) (integer) 3
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 1
     7) lastTimestamp
     8) (integer) 3
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    > TS.DEL thermometer:1 1 2
    (integer) 2
    > TS.INFO thermometer:1
     1) totalSamples
     2) (integer) 1
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 3
     7) lastTimestamp
     8) (integer) 3
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    > TS.DEL thermometer:1 3 3
    (integer) 1
    > TS.INFO thermometer:1
     1) totalSamples
     2) (integer) 0
     3) memoryUsage
     4) (integer) 4504
     5) firstTimestamp
     6) (integer) 0
     7) lastTimestamp
     8) (integer) 0
     9) retentionTime
    10) (integer) 0
    11) chunkCount
    12) (integer) 1
    13) chunkSize
    14) (integer) 4096
    15) chunkType
    16) compressed
    17) duplicatePolicy
    18) block
    19) labels
    20) (empty array)
    21) sourceKey
    22) (nil)
    23) rules
    24) (empty array)
    25) ignoreMaxTimeDiff
    26) (integer) 0
    27) ignoreMaxValDiff
    28) "0"
    ```

=== "Python"

    ```python
    # Recreate the thermometer:1 series so this example runs on its own.
    r.delete("thermometer:1")
    r.ts().add("thermometer:1", 1, 9.2)
    r.ts().add("thermometer:1", 2, 9.9)

    res54 = r.ts().info("thermometer:1")
    print(res54.total_samples)  # >>> 2
    print(res54.first_timestamp)  # >>> 1
    print(res54.last_timestamp)  # >>> 2

    res55 = r.ts().add("thermometer:1", 3, 9.7)
    print(res55)  # >>> 3

    res56 = r.ts().info("thermometer:1")
    print(res56.total_samples)  # >>> 3
    print(res56.first_timestamp)  # >>> 1
    print(res56.last_timestamp)  # >>> 3

    res57 = r.ts().delete("thermometer:1", 1, 2)
    print(res57)  # >>> 2

    res58 = r.ts().info("thermometer:1")
    print(res58.total_samples)  # >>> 1
    print(res58.first_timestamp)  # >>> 3
    print(res58.last_timestamp)  # >>> 3

    res59 = r.ts().delete("thermometer:1", 3, 3)
    print(res59)  # >>> 1

    res60 = r.ts().info("thermometer:1")
    print(res60.total_samples)  # >>> 0
    ```

데이터 삭제: 과거 데이터를 정리하거나 수정해야 할 때 TS.DEL로 타임스탬프 범위 안의 데이터 포인트 제거하기

## 다른 지표 도구와 함께 시계열 사용하기

[RedisTimeSeries](https://github.com/RedisTimeSeries) GitHub 조직에서 RedisTimeSeries를 다른 도구와 통합하는 데 도움이 되는 프로젝트를 찾을 수 있으며, 다음과 같은 것이 있습니다.

1. [Prometheus](https://github.com/RedisTimeSeries/prometheus-redistimeseries-adapter): RedisTimeSeries를 백엔드 데이터베이스로 사용하는 읽기/쓰기 어댑터입니다.
2. [Grafana 7.1 이상](https://github.com/RedisTimeSeries/grafana-redis-datasource): [Redis 데이터 소스](https://redislabs.com/blog/introducing-the-redis-data-source-plug-in-for-grafana/)를 사용합니다.
3. [Telegraf](https://github.com/influxdata/telegraf): [InfluxData](https://portal.influxdata.com/downloads/)에서 플러그인을 내려받습니다.
4. StatsD, graphite 프로토콜을 사용한 Graphite 내보내기.

## 추가 정보

이 섹션의 다른 페이지에서 RedisTimeSeries 개념을 더 자세히 설명합니다. [시계열 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=timeseries)도 참고하세요.
