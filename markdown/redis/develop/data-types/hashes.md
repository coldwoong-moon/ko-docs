<!-- 원문: https://redis.io/docs/latest/develop/data-types/hashes/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 해시

Redis 해시 소개

??? note "해시 명령 요약(명령 33개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=hash)

    - [`HDEL`](https://redis.io/docs/latest/commands/hdel/) (v2.0.0): 해시에서 필드와 그 값을 하나 이상 삭제합니다. 남은 필드가 없으면 해시를 삭제합니다.
    - [`HEXISTS`](https://redis.io/docs/latest/commands/hexists/) (v2.0.0): 해시에 필드가 있는지 확인합니다.
    - [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/) (v7.4.0): 만료까지 남은 상대 시간(초)으로 해시 필드의 만료를 설정합니다
    - [`HEXPIREAT`](https://redis.io/docs/latest/commands/hexpireat/) (v7.4.0): 절대 Unix 타임스탬프(초)로 해시 필드의 만료를 설정합니다
    - [`HEXPIRETIME`](https://redis.io/docs/latest/commands/hexpiretime/) (v7.4.0): 해시 필드의 만료 시각을 초 단위 Unix 타임스탬프로 반환합니다.
    - [`HGET`](https://redis.io/docs/latest/commands/hget/) (v2.0.0): 해시에 있는 필드의 값을 반환합니다.
    - [`HGETALL`](https://redis.io/docs/latest/commands/hgetall/) (v2.0.0): 해시의 모든 필드와 값을 반환합니다.
    - [`HGETDEL`](https://redis.io/docs/latest/commands/hgetdel/) (v8.0.0): 필드의 값을 반환하고 해시에서 그 필드를 삭제합니다.
    - [`HGETEX`](https://redis.io/docs/latest/commands/hgetex/) (v8.0.0): 주어진 해시 키의 필드 하나 이상의 값을 가져오고, 선택적으로 만료를 설정합니다.
    - [`HIMPORT`](https://redis.io/docs/latest/commands/himport/) (v8.10.0): 필드 집합을 사용하는 세션 기반 해시 가져오기 명령의 컨테이너입니다.
    - [`HIMPORT DISCARD`](https://redis.io/docs/latest/commands/himport-discard/) (v8.10.0): 세션 로컬 필드 집합 하나를 이름으로 제거합니다.
    - [`HIMPORT DISCARDALL`](https://redis.io/docs/latest/commands/himport-discardall/) (v8.10.0): 연결의 모든 세션 로컬 필드 집합을 제거합니다.
    - [`HIMPORT PREPARE`](https://redis.io/docs/latest/commands/himport-prepare/) (v8.10.0): 이름을 정렬된 필드 이름 집합에 매핑하는 세션 로컬 필드 집합을 정의합니다.
    - [`HIMPORT SET`](https://redis.io/docs/latest/commands/himport-set/) (v8.10.0): 앞서 준비한 필드 집합의 순서에 맞춰 제공한 값으로 필드 집합 기반 해시를 만듭니다.
    - [`HINCRBY`](https://redis.io/docs/latest/commands/hincrby/) (v2.0.0): 해시에 있는 필드의 정수 값을 지정한 수만큼 증가시킵니다. 필드가 없으면 초깃값으로 0을 사용합니다.
    - [`HINCRBYFLOAT`](https://redis.io/docs/latest/commands/hincrbyfloat/) (v2.6.0): 필드의 부동소수점 값을 지정한 수만큼 증가시킵니다. 필드가 없으면 초깃값으로 0을 사용합니다.
    - [`HKEYS`](https://redis.io/docs/latest/commands/hkeys/) (v2.0.0): 해시의 모든 필드를 반환합니다.
    - [`HLEN`](https://redis.io/docs/latest/commands/hlen/) (v2.0.0): 해시의 필드 수를 반환합니다.
    - [`HMGET`](https://redis.io/docs/latest/commands/hmget/) (v2.0.0): 해시에 있는 모든 필드의 값을 반환합니다.
    - [`HMSET`](https://redis.io/docs/latest/commands/hmset/) (v2.0.0): 여러 필드의 값을 설정합니다.
    - [`HPERSIST`](https://redis.io/docs/latest/commands/hpersist/) (v7.4.0): 지정한 각 필드의 만료 시간을 제거합니다
    - [`HPEXPIRE`](https://redis.io/docs/latest/commands/hpexpire/) (v7.4.0): 만료까지 남은 상대 시간(밀리초)으로 해시 필드의 만료를 설정합니다
    - [`HPEXPIREAT`](https://redis.io/docs/latest/commands/hpexpireat/) (v7.4.0): 절대 Unix 타임스탬프(밀리초)로 해시 필드의 만료를 설정합니다
    - [`HPEXPIRETIME`](https://redis.io/docs/latest/commands/hpexpiretime/) (v7.4.0): 해시 필드의 만료 시각을 밀리초 단위 Unix 타임스탬프로 반환합니다.
    - [`HPTTL`](https://redis.io/docs/latest/commands/hpttl/) (v7.4.0): 해시 필드의 TTL을 밀리초 단위로 반환합니다.
    - [`HRANDFIELD`](https://redis.io/docs/latest/commands/hrandfield/) (v6.2.0): 해시에서 임의의 필드를 하나 이상 반환합니다.
    - [`HSCAN`](https://redis.io/docs/latest/commands/hscan/) (v2.8.0): 해시의 필드와 값을 순회합니다.
    - [`HSET`](https://redis.io/docs/latest/commands/hset/) (v2.0.0): 해시에 있는 필드의 값을 만들거나 수정합니다.
    - [`HSETEX`](https://redis.io/docs/latest/commands/hsetex/) (v8.0.0): 주어진 해시 키의 필드 하나 이상의 값을 설정하고, 선택적으로 만료를 설정합니다.
    - [`HSETNX`](https://redis.io/docs/latest/commands/hsetnx/) (v2.0.0): 필드가 없을 때만 해시 필드의 값을 설정합니다.
    - [`HSTRLEN`](https://redis.io/docs/latest/commands/hstrlen/) (v3.2.0): 필드 값의 길이를 반환합니다.
    - [`HTTL`](https://redis.io/docs/latest/commands/httl/) (v7.4.0): 해시 필드의 TTL을 초 단위로 반환합니다.
    - [`HVALS`](https://redis.io/docs/latest/commands/hvals/) (v2.0.0): 해시의 모든 값을 반환합니다.

Redis 해시는 필드-값 쌍의 모음으로 구조화된 레코드 타입입니다. 해시를 사용해 기본적인 객체를 표현하고 카운터 묶음을 저장하는 등의 일을 할 수 있습니다.

## 예제

=== "redis-cli"

    ```text
    > HSET bike:1 model Deimos brand Ergonom type 'Enduro bikes' price 4972
    (integer) 4
    > HGET bike:1 model
    "Deimos"
    > HGET bike:1 price
    "4972"
    > HGETALL bike:1
    1) "model"
    2) "Deimos"
    3) "brand"
    4) "Ergonom"
    5) "type"
    6) "Enduro bikes"
    7) "price"
    8) "4972"
    ```

=== "Python"

    ```python
    res1 = r.hset(
        "bike:1",
        mapping={
            "model": "Deimos",
            "brand": "Ergonom",
            "type": "Enduro bikes",
            "price": 4972,
        },
    )
    print(res1)
    # >>> 4

    res2 = r.hget("bike:1", "model")
    print(res2)
    # >>> 'Deimos'

    res3 = r.hget("bike:1", "price")
    print(res3)
    # >>> '4972'

    res4 = r.hgetall("bike:1")
    print(res4)
    # >>> {'model': 'Deimos', 'brand': 'Ergonom', 'type': 'Enduro bikes', 'price': '4972'}
    ```

기초: HSET과 HGET으로 해시 필드를 설정하고 가져오기(기존 필드 값을 덮어씁니다)

해시는 *객체*를 표현하기에 편리하지만, 실제로 해시 안에 넣을 수 있는 필드 수에는 (사용 가능한 메모리 외에) 실질적인 제한이 없으므로 애플리케이션에서 여러 가지 방식으로 해시를 사용할 수 있습니다.

[`HSET`](https://redis.io/docs/latest/commands/hset/) 명령은 해시의 여러 필드를 설정하고, [`HGET`](https://redis.io/docs/latest/commands/hget/)은 단일 필드를 가져옵니다. [`HMGET`](https://redis.io/docs/latest/commands/hmget/)은 [`HGET`](https://redis.io/docs/latest/commands/hget/)과 비슷하지만 값의 배열을 반환합니다.

=== "redis-cli"

    ```text
    # Recreate the bike:1 hash so this example runs on its own.
    > DEL bike:1
    (integer) 1
    > HSET bike:1 model Deimos brand Ergonom type 'Enduro bikes' price 4972
    (integer) 4
    > HMGET bike:1 model price no-such-field
    1) "Deimos"
    2) "4972"
    3) (nil)
    ```

=== "Python"

    ```python
    res5 = r.hmget("bike:1", ["model", "price"])
    print(res5)
    # >>> ['Deimos', '4972']
    ```

서버와의 왕복 횟수를 줄여야 할 때 HMGET으로 해시에서 여러 필드 값 가져오기

[`HINCRBY`](https://redis.io/docs/latest/commands/hincrby/)처럼 개별 필드에 연산을 수행할 수 있는 명령도 있습니다.

=== "redis-cli"

    ```text
    # Recreate the bike:1 hash so this example runs on its own.
    > DEL bike:1
    (integer) 1
    > HSET bike:1 model Deimos brand Ergonom type 'Enduro bikes' price 4972
    (integer) 4
    > HINCRBY bike:1 price 100
    (integer) 5072
    > HINCRBY bike:1 price -100
    (integer) 4972
    ```

=== "Python"

    ```python
    res6 = r.hincrby("bike:1", "price", 100)
    print(res6)
    # >>> 5072
    res7 = r.hincrby("bike:1", "price", -100)
    print(res7)
    # >>> 4972
    ```

HINCRBY로 카운터용 해시 필드 값 증가시키기(필드가 없으면 만들고 0으로 초기화)

[문서에서 해시 명령의 전체 목록](https://redis.io/docs/latest/commands/?group=hash)을 볼 수 있습니다.

작은 해시(즉 작은 값을 가진 요소 몇 개)는 메모리에서 특별한 방식으로 인코딩되어 메모리 효율이 매우 높다는 점을 알아 두면 좋습니다.

- bike:1을 탄 횟수, 충돌한 횟수, 소유자가 바뀐 횟수의 카운터를 저장합니다.

=== "redis-cli"

    ```text
    > HINCRBY bike:1:stats rides 1
    (integer) 1
    > HINCRBY bike:1:stats rides 1
    (integer) 2
    > HINCRBY bike:1:stats rides 1
    (integer) 3
    > HINCRBY bike:1:stats crashes 1
    (integer) 1
    > HINCRBY bike:1:stats owners 1
    (integer) 1
    > HGET bike:1:stats rides
    "3"
    > HMGET bike:1:stats owners crashes
    1) "1"
    2) "1"
    ```

=== "Python"

    ```python
    res11 = r.hincrby("bike:1:stats", "rides", 1)
    print(res11)
    # >>> 1
    res12 = r.hincrby("bike:1:stats", "rides", 1)
    print(res12)
    # >>> 2
    res13 = r.hincrby("bike:1:stats", "rides", 1)
    print(res13)
    # >>> 3
    res14 = r.hincrby("bike:1:stats", "crashes", 1)
    print(res14)
    # >>> 1
    res15 = r.hincrby("bike:1:stats", "owners", 1)
    print(res15)
    # >>> 1
    res16 = r.hget("bike:1:stats", "rides")
    print(res16)
    # >>> 3
    res17 = r.hmget("bike:1:stats", ["crashes", "owners"])
    print(res17)
    # >>> ['1', '1']
    ```

실용 패턴: 여러 필드에 걸친 원자적 업데이트가 필요할 때 HINCRBY와 HMGET을 결합해 여러 카운터 추적하기

## 필드 만료

Redis 7.4에서는 개별 해시 필드에 만료 시간이나 TTL(time-to-live) 값을 지정하는 기능이 도입되었습니다. 이 기능은 [키 만료](../using-commands/keyspace.md#key-expiration)와 비슷하며 여러 비슷한 명령을 포함합니다.

특정 필드에 정확한 만료 시각이나 TTL 값을 설정하려면 다음 명령을 사용합니다.

- [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/): 남은 TTL을 초 단위로 설정합니다.
- [`HPEXPIRE`](https://redis.io/docs/latest/commands/hpexpire/): 남은 TTL을 밀리초 단위로 설정합니다.
- [`HEXPIREAT`](https://redis.io/docs/latest/commands/hexpireat/): 초 단위로 지정한 타임스탬프[^1]로 만료 시각을 설정합니다.
- [`HPEXPIREAT`](https://redis.io/docs/latest/commands/hpexpireat/): 밀리초 단위로 지정한 타임스탬프로 만료 시각을 설정합니다.

[^1]: 모든 타임스탬프는 [Unix 에포크](https://en.wikipedia.org/wiki/Unix_time)부터의 초 또는 밀리초로 지정합니다.

특정 필드가 만료될 정확한 시각이나 만료까지 남은 TTL을 가져오려면 다음 명령을 사용합니다.

- [`HEXPIRETIME`](https://redis.io/docs/latest/commands/hexpiretime/): 만료 시각을 초 단위 타임스탬프로 가져옵니다.
- [`HPEXPIRETIME`](https://redis.io/docs/latest/commands/hpexpiretime/): 만료 시각을 밀리초 단위 타임스탬프로 가져옵니다.
- [`HTTL`](https://redis.io/docs/latest/commands/httl/): 남은 TTL을 초 단위로 가져옵니다.
- [`HPTTL`](https://redis.io/docs/latest/commands/hpttl/): 남은 TTL을 밀리초 단위로 가져옵니다.

특정 필드의 만료를 제거하려면 다음 명령을 사용합니다.

- [`HPERSIST`](https://redis.io/docs/latest/commands/hpersist/): 만료를 제거합니다.

Redis 8.0에서는 다음 명령이 도입되었습니다.

- [`HGETEX`](https://redis.io/docs/latest/commands/hgetex/): 주어진 해시 키의 필드 하나 이상의 값을 가져오고, 선택적으로 만료 시각이나 TTL(time-to-live)을 설정합니다.
- [`HSETEX`](https://redis.io/docs/latest/commands/hsetex/): 주어진 해시 키의 필드 하나 이상의 값을 설정하고, 선택적으로 만료 시각이나 TTL(time-to-live)을 설정합니다.

### 필드 만료의 일반적인 사용 사례

1. **이벤트 추적**: 해시 키에 지난 한 시간의 이벤트를 저장합니다. 각 이벤트의 TTL을 한 시간으로 설정합니다. `HLEN`으로 지난 한 시간의 이벤트 수를 셉니다.

1. **사기 탐지**: 이벤트의 시간별 카운터가 있는 해시를 만듭니다. 각 필드의 TTL을 48시간으로 설정합니다. 해시를 쿼리해 지난 48시간의 시간당 이벤트 수를 얻습니다.

1. **고객 세션 관리**: 고객 데이터를 해시 키에 저장합니다. 세션마다 새 해시 키를 만들고 고객의 해시 키에 세션 필드를 추가합니다. 세션이 만료되면 세션 키와 고객 해시 키의 세션 필드가 모두 자동으로 만료되게 합니다.

1. **활성 세션 추적**: 모든 활성 세션을 하나의 해시 키에 저장합니다. 활동이 없으면 자동으로 만료되도록 각 세션의 TTL을 설정합니다. `HLEN`으로 활성 세션 수를 셉니다.

### 필드 만료 예제

공식 클라이언트 라이브러리는 해시 필드 만료를 지원합니다. 아래 예제는 다음 구조로 센서 데이터를 저장하는 해시를 사용해 필드 만료 명령을 보여 줍니다.

| 필드 | 값 |
| :-------------- | :---- |
| `air_quality`   | 256   |
| `battery_level` | 89    |

필드가 만료되므로 각 예제는 단독으로 실행할 수 있도록 먼저 `sensor:sensor1` 해시를 다시 만듭니다.

해시의 두 필드에 60초의 TTL을 설정한 다음 그 필드들의 남은 TTL을 가져옵니다.

```text
> DEL sensor:sensor1
(integer) 0
> HSET sensor:sensor1 air_quality 256 battery_level 89
(integer) 2
> HEXPIRE sensor:sensor1 60 FIELDS 2 air_quality battery_level
1) (integer) 1
2) (integer) 1
> HTTL sensor:sensor1 FIELDS 2 air_quality battery_level
1) (integer) 60
2) (integer) 60
```

필드 만료: HEXPIRE로 개별 해시 필드에 초 단위 TTL을 설정한 다음 HTTL로 남은 TTL 읽기

해시 필드의 TTL을 밀리초 단위로 설정한 다음 남은 TTL을 밀리초 단위로 가져옵니다.

```text
> DEL sensor:sensor1
(integer) 1
> HSET sensor:sensor1 air_quality 256 battery_level 89
(integer) 2
> HPEXPIRE sensor:sensor1 60000 FIELDS 1 air_quality
1) (integer) 1
> HPTTL sensor:sensor1 FIELDS 1 air_quality
1) (integer) 59994
```

필드 만료: HPEXPIRE로 해시 필드에 밀리초 단위 TTL을 설정한 다음 HPTTL로 남은 TTL 읽기

해시 필드의 만료를 특정 타임스탬프로 설정한 다음 그 만료 시각을 가져옵니다(둘 다 초 단위 Unix 시간).

```text
> DEL sensor:sensor1
(integer) 1
> HSET sensor:sensor1 air_quality 256 battery_level 89
(integer) 2
# Set the expiration to a Unix time in the future
# (4102444800 is just an example; use a timestamp appropriate for your use case).
> HEXPIREAT sensor:sensor1 4102444800 FIELDS 1 air_quality
1) (integer) 1
> HEXPIRETIME sensor:sensor1 FIELDS 1 air_quality
1) (integer) 4102444800
```

필드 만료: HEXPIREAT로 해시 필드에 절대 만료 타임스탬프를 설정한 다음 HEXPIRETIME으로 다시 읽기

## 압축 해시

Redis 8.10에서는 같은 필드 이름을 공유하는 해시가 사용하는 메모리를 줄이는 방법인 *압축 해시(compact hash)*가 도입되었습니다. 많은 해시의 레이아웃이 같으면(예: 사용자마다 `name`, `email`, `age`가 있는 해시 하나씩), Redis는 공유되는 필드 이름 집합을 한 번만 저장하고 각 키에는 값과 그 집합을 가리키는 작은 참조만 둘 수 있습니다. 이는 내부 인코딩입니다. 기존 해시 명령은 같은 의미론과 응답으로 이전과 똑같이 동작하며, 해시가 메모리를 덜 사용할 뿐입니다.

**압축 해시는 다음과 같은 경우에 잘 맞습니다.**

- 많은 키가 거의 변하지 않는 같은 필드 이름 집합을 공유합니다. 사용자, 주문, 세션마다 해시를 하나씩 두는 전형적인 객체 매핑이 그 예입니다. 필드 집합을 공유하는 키가 많을수록 메모리 절약이 커집니다.
- 읽기와 값 업데이트는 일반 해시만큼 빠릅니다. 필드 읽기(예: [`HGET`](https://redis.io/docs/latest/commands/hget/), [`HGETALL`](https://redis.io/docs/latest/commands/hgetall/), [`HRANDFIELD`](https://redis.io/docs/latest/commands/hrandfield/))와 기존 필드의 값 덮어쓰기(`field`가 이미 존재할 때의 `HSET key field value`)는 영향을 받지 않습니다.

**압축 해시는 다음과 같은 경우에는 잘 맞지 않습니다.**

- **필드 이름이 자주 바뀝니다.** [`HSET`](https://redis.io/docs/latest/commands/hset/)으로 새 필드를 추가하거나 [`HDEL`](https://redis.io/docs/latest/commands/hdel/)로 필드를 제거하면 키가 공유 필드 이름 집합에서 분리되어 새 집합에 다시 연결되며, 이전에 본 적 없는 레이아웃이면 새 집합이 만들어집니다. 필드 이름을 끊임없이 추가하거나 제거하는 워크로드에서는 이점이 줄어듭니다. 또한 해시가 한번 압축 해시가 되면 키의 수명이 끝날 때까지 압축 해시로 남습니다. 필드가 바뀌면 필드 이름 집합 사이를 옮겨 다니지만 일반 해시로 되돌아가지는 않습니다.
- **필드 이름이 키마다 고유하거나 매우 동적입니다.** 공유가 거의 없으면 키가 자신만의 필드 이름 집합을 갖게 되고, 여기에는 메타데이터 오버헤드가 따릅니다. 따라서 몇 개의 키만 사용하는 집합은 일반 해시보다 메모리를 더 많이 쓸 수 있습니다. 압축 해시는 수백 또는 수천 개의 키가 집합을 공유할 때 효과가 있습니다.
- **해시가 매우 큽니다.** 압축 해시는 복제와 슬롯 마이그레이션 중에 단일 블롭으로 전송되므로, 매우 큰 해시 키에서는 이점이 줄어들거나 사라질 수 있습니다.

압축 해시를 사용하는 방법은 두 가지입니다.

### HIMPORT로 대량 가져오기

[`HIMPORT`](https://redis.io/docs/latest/commands/himport/) 명령 모음을 사용하면 클라이언트가 같은 필드 이름을 공유하는 많은 해시를 효율적으로 가져올 수 있습니다. [`HIMPORT PREPARE`](https://redis.io/docs/latest/commands/himport-prepare/)로 공유 필드 이름을 한 번 선언한 다음, [`HIMPORT SET`](https://redis.io/docs/latest/commands/himport-set/)으로 값만 보내 각 키를 만듭니다. 키마다 [`HSET`](https://redis.io/docs/latest/commands/hset/)을 한 번씩 실행하는 것에 비해 네트워크 트래픽과 명령당 작업이 줄어들고, 새 키를 압축 해시로 저장하라는 힌트를 Redis에 줍니다. 전체 워크플로와 하위 명령은 [`HIMPORT`](https://redis.io/docs/latest/commands/himport/)를 참고하세요.

=== "redis-cli"

    ```text
    > HIMPORT PREPARE user name email age
    OK
    > HIMPORT SET user:1 user Alice alice@example.com 34
    OK
    > HIMPORT SET user:2 user Bob bob@example.com 41
    OK
    > HIMPORT SET user:3 user Carol carol@example.com 29
    OK
    > HGETALL user:2
    1) "age"
    2) "41"
    3) "name"
    4) "Bob"
    5) "email"
    6) "bob@example.com"
    ```

=== "Python"

    ```python
    # Declare the field names once.
    r.himport_prepare("user", ["name", "email", "age"])

    # Create each hash by sending only its values.
    res1 = r.himport_set("user:1", "user", ["Alice", "alice@example.com", "34"])
    print(res1)
    # >>> True

    r.himport_set("user:2", "user", ["Bob", "bob@example.com", "41"])
    r.himport_set("user:3", "user", ["Carol", "carol@example.com", "29"])

    # The result is an ordinary hash.
    res2 = r.hgetall("user:2")
    print(res2)
    # >>> {'age': '41', 'name': 'Bob', 'email': 'bob@example.com'}
    ```

기초: HIMPORT PREPARE로 공유 필드 이름을 한 번 선언한 다음 HIMPORT SET으로 값만 보내 각 해시 만들기

이렇게 만든 각 키는 보통의 해시입니다. 다음에 유의하세요.

- [`HIMPORT SET`](https://redis.io/docs/latest/commands/himport-set/)은 기존 키에 병합하지 않고 키를 대체합니다.
- [`HGETALL`](https://redis.io/docs/latest/commands/hgetall/)은 선언한 순서와 다른 순서로 필드를 반환할 수 있습니다.

필드 집합은 그것을 선언한 연결에 속합니다. `HIMPORT`를 지원하는 클라이언트 라이브러리는 필드 집합을 추적하고, 풀링된 연결, 재연결, 클러스터 노드를 포함해 사용하는 각 연결에서 다시 선언하므로 직접 관리할 필요가 없습니다. Jedis, Lettuce, StackExchange.Redis 같은 일부 클라이언트에는 준비 메서드가 없습니다. 필드 집합 객체를 만들면 처음 사용할 때 클라이언트가 선언합니다. 대부분의 클라이언트 라이브러리는 `HIMPORT` 지원을 실험적이라고 표시하므로 API가 바뀔 수 있으며, 일부 클라이언트는 트랜잭션 안에서 지원하지 않습니다.

많은 해시를 가져오려면 가져오기 명령을 [파이프라인](../using-commands/pipelining.md)으로 보내 응답을 하나씩 기다리는 대신 네트워크 왕복을 공유하게 하세요.

=== "redis-cli"

    ```text
    > HIMPORT PREPARE user name email age
    OK
    > HIMPORT SET user:1000 user user1000 user1000@example.com 20
    OK
    > HGET user:1000 email
    "user1000@example.com"
    ```

=== "Python"

    ```python
    r.himport_prepare("user", ["name", "email", "age"])

    # Queue many imports and send them in one round trip.
    with r.pipeline(transaction=False) as pipe:
        for i in range(1, 1001):
            pipe.himport_set(
                f"user:{i}", "user", [f"user{i}", f"user{i}@example.com", str(20 + i % 50)]
            )
        res3 = pipe.execute()

    print(len(res3), all(res3))
    # >>> 1000 True

    res4 = r.hget("user:1000", "email")
    print(res4)
    # >>> user1000@example.com
    ```

대량 수집: 필드 집합 하나를 공유하는 많은 HIMPORT SET 호출을 파이프라인으로 보내 적은 네트워크 왕복으로 많은 해시 로드하기

### 자동 변환

새 명령을 도입할 수 없는 워크로드라면 Redis가 코드 변경 없이 스스로 조건에 맞는 해시를 압축 해시로 변환할 수 있습니다. 다음 설정은 모두 기본값이 `0`(꺼짐)이며 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)으로 실행 중에 변경할 수 있습니다.

#### 쓰기 경로에서

이 설정은 일반 명령([`HSET`](https://redis.io/docs/latest/commands/hset/) 등)으로 만들거나 수정한 해시를 변환하므로 기존 애플리케이션이 코드 변경 없이 메모리를 절약할 수 있습니다. `hash-max-listpack-entries`처럼 지연 적용됩니다. 변경 사항은 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)을 실행하는 순간이 아니라 해당 해시에 다음으로 쓸 때 적용됩니다.

| 설정 | 의미 |
|---|---|
| `hash-min-template-entries` | 해시가 다음 쓰기에서 압축 해시로 자동 변환되기 위한 최소 필드 수. `0`이면 자동 변환을 비활성화합니다. |
| `hash-max-template-entries` | 자동 변환의 최대 필드 수: 이보다 넓은 해시는 일반 해시로 남깁니다(매우 넓은 해시가 공유 레지스트리에 들어가지 않게 합니다). `0`은 상한이 없음을 뜻합니다. |

[필드 만료](#field-expiration)를 사용하는 해시는 필드 수가 최소값을 충족해도 변환되지 않습니다. 한번 변환된 해시는 나중에 필드 수가 `hash-max-template-entries`를 넘어도 압축 해시로 남습니다.

#### RDB 로드 시

이 기능 이전에 저장된 RDB에는 일반 해시만 들어 있습니다. 이 설정을 사용하면 Redis가 *RDB를 로드하면서* 해시를 압축 해시로 변환하므로, 업그레이드할 때 데이터를 다시 쓰지 않고도 메모리를 회수할 수 있습니다. 압축 해시가 없는 RDB에만 적용됩니다. 이미 압축 해시가 있는 RDB는 로드 시 변환 없이 그대로 로드됩니다. 사실상 일회성 업그레이드 설정이며, RDB에 압축 해시가 하나라도 들어 있으면 효과가 없습니다.

| 설정 | 의미 |
|---|---|
| `hash-rdb-load-min-template-entries` | 로드 중에 일반 해시를 압축 해시로 변환하기 위한 최소 필드 수. `0`이면 로드 시 변환을 비활성화합니다. |
| `hash-rdb-load-max-template-entries` | 로드 시 변환의 최대 필드 수. `0`은 상한이 없음을 뜻합니다. |
| `hash-rdb-load-template-disassembly-threshold` | 변환된 필드 이름 집합을 유지하기 위해 최종적으로 이를 공유해야 하는 최소 키 수. `0`이면 변환된 모든 집합을 유지합니다. |

해체 임계값은 몇 개의 키만 공유하는 필드 이름 집합에 메모리를 낭비하지 않게 합니다. 로드가 끝날 때 임계값보다 적은 키가 사용하는 집합이 있으면 그 키들을 일반 해시로 되돌리고 공유 집합을 해제합니다. 로드 중에는 안전 밸브 역할도 합니다. Redis는 변환된 집합 가운데 아직 임계값에 못 미치는 것이 몇 개인지 추적합니다. 최소 1,000개가 만들어진 뒤 그중 절반 넘게 여전히 임계값에 못 미치면, Redis는 데이터셋이 압축 해시에 잘 맞지 않는다고 보고 로드 도중에 새 집합 만들기를 멈춥니다. 그 시점부터는 필드 집합이 이번 로드에서 이미 만들어진 집합과 일치하는 해시만 변환되고, 나머지는 일반 해시로 남습니다.

## 성능

대부분의 Redis 해시 명령은 O(1)입니다.

[`HKEYS`](https://redis.io/docs/latest/commands/hkeys/), [`HVALS`](https://redis.io/docs/latest/commands/hvals/), [`HGETALL`](https://redis.io/docs/latest/commands/hgetall/)과 만료 관련 명령 대부분을 포함한 몇 가지 명령은 O(n)이며, 여기서 *n*은 필드-값 쌍의 수입니다.

## 제한

모든 해시는 최대 4,294,967,295(2^32 - 1)개의 필드-값 쌍을 저장할 수 있습니다. 실제로 해시는 Redis 배포를 호스팅하는 VM의 전체 메모리에 의해서만 제한됩니다.

## 더 알아보기

- [Redis Hashes Explained](https://www.youtube.com/watch?v=-KdITaRkQ-U)는 Redis 해시를 짧고 포괄적으로 설명하는 동영상입니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 해시를 자세히 다룹니다.
