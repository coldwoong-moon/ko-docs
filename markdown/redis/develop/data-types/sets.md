<!-- 원문: https://redis.io/docs/latest/develop/data-types/sets/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 집합

Redis 집합 소개

??? note "집합 명령 요약(명령 29개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=set)

    - [`SADD`](https://redis.io/docs/latest/commands/sadd/) (v1.0.0): 집합에 멤버를 하나 이상 추가합니다. 키가 없으면 만듭니다.
    - [`SADDEX`](https://redis.io/docs/latest/commands/saddex/) (v8.12.0): 주어진 집합 키에 멤버를 하나 이상 추가하고, 선택적으로 만료를 설정합니다.
    - [`SCARD`](https://redis.io/docs/latest/commands/scard/) (v1.0.0): 집합의 멤버 수를 반환합니다.
    - [`SDIFF`](https://redis.io/docs/latest/commands/sdiff/) (v1.0.0): 여러 집합의 차집합을 반환합니다.
    - [`SDIFFCARD`](https://redis.io/docs/latest/commands/sdiffcard/) (v8.10.0): 첫 번째 집합과 그 뒤의 모든 집합 사이의 차집합에 있는 멤버 수를 반환합니다.
    - [`SDIFFSTORE`](https://redis.io/docs/latest/commands/sdiffstore/) (v1.0.0): 여러 집합의 차집합을 키에 저장합니다.
    - [`SEXPIRE`](https://redis.io/docs/latest/commands/sexpire/) (v8.12.0): 만료까지 남은 상대 시간(초)으로 집합 멤버의 만료를 설정합니다
    - [`SEXPIREAT`](https://redis.io/docs/latest/commands/sexpireat/) (v8.12.0): 절대 Unix 타임스탬프(초)로 집합 멤버의 만료를 설정합니다
    - [`SEXPIRETIME`](https://redis.io/docs/latest/commands/sexpiretime/) (v8.12.0): 집합 멤버의 만료 시각을 초 단위 Unix 타임스탬프로 반환합니다.
    - [`SINTER`](https://redis.io/docs/latest/commands/sinter/) (v1.0.0): 여러 집합의 교집합을 반환합니다.
    - [`SINTERCARD`](https://redis.io/docs/latest/commands/sintercard/) (v7.0.0): 여러 집합의 교집합에 있는 멤버 수를 반환합니다.
    - [`SINTERSTORE`](https://redis.io/docs/latest/commands/sinterstore/) (v1.0.0): 여러 집합의 교집합을 키에 저장합니다.
    - [`SISMEMBER`](https://redis.io/docs/latest/commands/sismember/) (v1.0.0): 멤버가 집합에 속하는지 확인합니다.
    - [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/) (v1.0.0): 집합의 모든 멤버를 반환합니다.
    - [`SMISMEMBER`](https://redis.io/docs/latest/commands/smismember/) (v6.2.0): 여러 멤버가 집합에 속하는지 확인합니다.
    - [`SMOVE`](https://redis.io/docs/latest/commands/smove/) (v1.0.0): 한 집합에서 다른 집합으로 멤버를 옮깁니다.
    - [`SPERSIST`](https://redis.io/docs/latest/commands/spersist/) (v8.12.0): 지정한 각 멤버의 만료 시간을 제거합니다
    - [`SPEXPIRE`](https://redis.io/docs/latest/commands/spexpire/) (v8.12.0): 만료까지 남은 상대 시간(밀리초)으로 집합 멤버의 만료를 설정합니다
    - [`SPEXPIREAT`](https://redis.io/docs/latest/commands/spexpireat/) (v8.12.0): 절대 Unix 타임스탬프(밀리초)로 집합 멤버의 만료를 설정합니다
    - [`SPEXPIRETIME`](https://redis.io/docs/latest/commands/spexpiretime/) (v8.12.0): 집합 멤버의 만료 시각을 밀리초 단위 Unix 타임스탬프로 반환합니다.
    - [`SPOP`](https://redis.io/docs/latest/commands/spop/) (v1.0.0): 집합에서 임의의 멤버를 하나 이상 제거한 뒤 반환합니다. 마지막 멤버를 꺼냈으면 집합을 삭제합니다.
    - [`SPTTL`](https://redis.io/docs/latest/commands/spttl/) (v8.12.0): 집합 멤버의 TTL을 밀리초 단위로 반환합니다.
    - [`SRANDMEMBER`](https://redis.io/docs/latest/commands/srandmember/) (v1.0.0): 집합에서 임의의 멤버를 하나 또는 여러 개 가져옵니다
    - [`SREM`](https://redis.io/docs/latest/commands/srem/) (v1.0.0): 집합에서 멤버를 하나 이상 제거합니다. 마지막 멤버를 제거했으면 집합을 삭제합니다.
    - [`SSCAN`](https://redis.io/docs/latest/commands/sscan/) (v2.8.0): 집합의 멤버를 순회합니다.
    - [`STTL`](https://redis.io/docs/latest/commands/sttl/) (v8.12.0): 집합 멤버의 TTL을 초 단위로 반환합니다.
    - [`SUNION`](https://redis.io/docs/latest/commands/sunion/) (v1.0.0): 여러 집합의 합집합을 반환합니다.
    - [`SUNIONCARD`](https://redis.io/docs/latest/commands/sunioncard/) (v8.10.0): 여러 집합의 합집합에 있는 멤버 수를 반환합니다.
    - [`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/) (v1.0.0): 여러 집합의 합집합을 키에 저장합니다.

Redis 집합은 순서 없는 고유 문자열(멤버)의 모음입니다. Redis 집합을 사용하면 다음을 효율적으로 할 수 있습니다.

- 고유 항목 추적(예: 주어진 블로그 게시물에 접근한 모든 고유 IP 주소 추적).
- 관계 표현(예: 주어진 역할을 가진 모든 사용자의 집합).
- 교집합, 합집합, 차집합 같은 일반적인 집합 연산 수행.

## 예제

- 프랑스와 미국에서 경주하는 자전거 집합을 저장합니다. 이미 있는 멤버를 추가하면 무시됩니다.

=== "redis-cli"

    ```text
    > SADD bikes:racing:france bike:1
    (integer) 1
    > SADD bikes:racing:france bike:1
    (integer) 0
    > SADD bikes:racing:france bike:2 bike:3
    (integer) 2
    > SADD bikes:racing:usa bike:1 bike:4
    (integer) 2
    ```

=== "Python"

    ```python
    res1 = r.sadd("bikes:racing:france", "bike:1")
    print(res1)  # >>> 1

    res2 = r.sadd("bikes:racing:france", "bike:1")
    print(res2)  # >>> 0

    res3 = r.sadd("bikes:racing:france", "bike:2", "bike:3")
    print(res3)  # >>> 2

    res4 = r.sadd("bikes:racing:usa", "bike:1", "bike:4")
    print(res4)  # >>> 2
    ```

기초: 고유 항목을 저장해야 할 때 SADD로 집합에 멤버 추가하기(중복은 조용히 무시됩니다)

- bike:1이나 bike:2가 미국에서 경주하는지 확인합니다.

=== "redis-cli"

    ```text
    > SISMEMBER bikes:racing:usa bike:1
    (integer) 1
    > SISMEMBER bikes:racing:usa bike:2
    (integer) 0
    ```

=== "Python"

    ```python
    res5 = r.sismember("bikes:racing:usa", "bike:1")
    print(res5)  # >>> 1

    res6 = r.sismember("bikes:racing:usa", "bike:2")
    print(res6)  # >>> 0
    ```

기초: O(1) 조회가 필요할 때 SISMEMBER로 집합 멤버인지 확인하기(리스트를 확인하는 것보다 훨씬 빠릅니다)

- 두 경주에 모두 출전하는 자전거는 무엇인가요?

=== "redis-cli"

    ```text
    > SINTER bikes:racing:france bikes:racing:usa
    1) "bike:1"
    ```

=== "Python"

    ```python
    res7 = r.sinter("bikes:racing:france", "bikes:racing:usa")
    print(res7)  # >>> {'bike:1'}
    ```

교집합: 공통 항목을 식별해야 할 때(예: 여러 그룹에 속한 사용자) SINTER로 여러 집합의 공통 멤버 찾기

- 프랑스에서 경주하는 자전거는 몇 대인가요?

=== "redis-cli"

    ```text
    > SCARD bikes:racing:france
    (integer) 3
    ```

=== "Python"

    ```python
    res8 = r.scard("bikes:racing:france")
    print(res8)  # >>> 3
    ```

기초: 고유 항목을 효율적으로 세야 할 때 SCARD로 집합의 카디널리티 가져오기

## 튜토리얼

[`SADD`](https://redis.io/docs/latest/commands/sadd/) 명령은 집합에 새 요소를 추가합니다. 주어진 요소가 이미 존재하는지 확인하기, 여러 집합의 교집합, 합집합, 차집합 구하기 등 집합에 여러 가지 다른 연산을 할 수도 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:racing:france
    (integer) 1
    > SADD bikes:racing:france bike:1 bike:2 bike:3
    (integer) 3
    > SMEMBERS bikes:racing:france
    1) "bike:3"
    2) "bike:1"
    3) "bike:2"
    ```

=== "Python"

    ```python
    res9 = r.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3")
    print(res9)  # >>> 3

    res10 = r.smembers("bikes:racing:france")
    print(res10)  # >>> {'bike:1', 'bike:2', 'bike:3'}
    ```

기초: 전체 집합이 필요할 때 SMEMBERS로 집합의 모든 멤버 가져오기(순서는 보장되지 않습니다)

여기서는 집합에 요소 세 개를 추가하고 Redis에 모든 요소를 반환하라고 했습니다. 집합에는 순서 보장이 없습니다. Redis는 호출할 때마다 어떤 순서로든 요소를 반환할 수 있습니다.

Redis에는 집합의 멤버인지 확인하는 명령이 있습니다. 이 명령은 단일 항목뿐 아니라 여러 항목에도 사용할 수 있습니다.

=== "redis-cli"

    ```text
    # Recreate the France racing set so this example runs on its own.
    > DEL bikes:racing:france
    (integer) 1
    > SADD bikes:racing:france bike:1 bike:2 bike:3
    (integer) 3
    > SISMEMBER bikes:racing:france bike:1
    (integer) 1
    > SMISMEMBER bikes:racing:france bike:2 bike:3 bike:4
    1) (integer) 1
    2) (integer) 1
    3) (integer) 0
    ```

=== "Python"

    ```python
    res11 = r.sismember("bikes:racing:france", "bike:1")
    print(res11)  # >>> 1

    res12 = r.smismember("bikes:racing:france", "bike:2", "bike:3", "bike:4")
    print(res12)  # >>> [1, 1, 0]
    ```

일괄 멤버십 확인: 서버와의 왕복 횟수를 줄여야 할 때 SMISMEMBER로 여러 항목을 한 번에 확인하기

두 집합의 차집합도 구할 수 있습니다. 예를 들어 프랑스에서는 경주하지만 미국에서는 경주하지 않는 자전거를 알고 싶을 수 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:racing:usa
    (integer) 1
    > SADD bikes:racing:usa bike:1 bike:4
    (integer) 2
    > SDIFF bikes:racing:france bikes:racing:usa
    1) "bike:3"
    2) "bike:2"
    ```

=== "Python"

    ```python
    r.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3")
    r.sadd("bikes:racing:usa", "bike:1", "bike:4")

    res13 = r.sdiff("bikes:racing:france", "bikes:racing:usa")
    print(res13)  # >>> {'bike:2', 'bike:3'}
    ```

차집합: 항목을 제외해야 할 때 SDIFF로 한 집합에는 있고 다른 집합에는 없는 멤버 찾기(주의: 인수의 순서가 중요합니다)

적절한 Redis 명령을 사용하면 쉽게 구현할 수 있는 간단하지 않은 연산도 있습니다. 예를 들어 프랑스, 미국, 그 밖의 다른 경주에 모두 출전하는 자전거 목록이 필요할 수 있습니다. 여러 집합의 교집합을 구하는 [`SINTER`](https://redis.io/docs/latest/commands/sinter/) 명령으로 할 수 있습니다. 교집합 외에도 합집합, 차집합 등을 구할 수 있습니다. 예를 들어 세 번째 경주를 추가하면 이러한 명령이 동작하는 모습을 볼 수 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:racing:france bikes:racing:usa bikes:racing:italy
    (integer) 2
    > SADD bikes:racing:france bike:1 bike:2 bike:3
    (integer) 3
    > SADD bikes:racing:usa bike:1 bike:4
    (integer) 2
    > SADD bikes:racing:italy bike:1 bike:2 bike:3 bike:4
    (integer) 4
    > SINTER bikes:racing:france bikes:racing:usa bikes:racing:italy
    1) "bike:1"
    > SUNION bikes:racing:france bikes:racing:usa bikes:racing:italy
    1) "bike:2"
    2) "bike:1"
    3) "bike:4"
    4) "bike:3"
    > SDIFF bikes:racing:france bikes:racing:usa bikes:racing:italy
    (empty array)
    > SDIFF bikes:racing:france bikes:racing:usa
    1) "bike:3"
    2) "bike:2"
    > SDIFF bikes:racing:usa bikes:racing:france
    1) "bike:4"
    ```

=== "Python"

    ```python
    r.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3")
    r.sadd("bikes:racing:usa", "bike:1", "bike:4")
    r.sadd("bikes:racing:italy", "bike:1", "bike:2", "bike:3", "bike:4")

    res13 = r.sinter("bikes:racing:france", "bikes:racing:usa", "bikes:racing:italy")
    print(res13)  # >>> {'bike:1'}

    res14 = r.sunion("bikes:racing:france", "bikes:racing:usa", "bikes:racing:italy")
    print(res14)  # >>> {'bike:1', 'bike:2', 'bike:3', 'bike:4'}

    res15 = r.sdiff("bikes:racing:france", "bikes:racing:usa", "bikes:racing:italy")
    print(res15)  # >>> {}

    res16 = r.sdiff("bikes:racing:usa", "bikes:racing:france")
    print(res16)  # >>> {'bike:4'}

    res17 = r.sdiff("bikes:racing:france", "bikes:racing:usa")
    print(res17)  # >>> {'bike:2', 'bike:3'}
    ```

고급 패턴: 여러 데이터셋에 걸쳐 집합 대수를 미리 계산해야 할 때 SINTER, SUNION, SDIFF를 결합해 복잡한 관계 분석하기

모든 집합의 차집합이 비어 있으면 [`SDIFF`](https://redis.io/docs/latest/commands/sdiff/) 명령이 빈 배열을 반환한다는 점을 볼 수 있습니다. 또한 차집합에는 교환 법칙이 성립하지 않으므로 [`SDIFF`](https://redis.io/docs/latest/commands/sdiff/)에 전달하는 집합의 순서가 중요합니다.

집합에서 항목을 제거하려면 [`SREM`](https://redis.io/docs/latest/commands/srem/) 명령으로 하나 이상의 항목을 제거하거나, [`SPOP`](https://redis.io/docs/latest/commands/spop/) 명령으로 임의의 항목을 제거할 수 있습니다. [`SRANDMEMBER`](https://redis.io/docs/latest/commands/srandmember/) 명령을 사용하면 집합에서 제거하지 않고 임의의 항목을 *반환*할 수도 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:racing:france
    (integer) 1
    > SADD bikes:racing:france bike:1 bike:2 bike:3 bike:4 bike:5
    (integer) 5
    > SREM bikes:racing:france bike:1
    (integer) 1
    > SPOP bikes:racing:france
    "bike:3"
    > SMEMBERS bikes:racing:france
    1) "bike:2"
    2) "bike:4"
    3) "bike:5"
    > SRANDMEMBER bikes:racing:france
    "bike:2"
    ```

=== "Python"

    ```python
    r.sadd("bikes:racing:france", "bike:1", "bike:2", "bike:3", "bike:4", "bike:5")

    res18 = r.srem("bikes:racing:france", "bike:1")
    print(res18)  # >>> 1

    res19 = r.spop("bikes:racing:france")
    print(res19)  # >>> bike:3

    res20 = r.smembers("bikes:racing:france")
    print(res20)  # >>> {'bike:2', 'bike:4', 'bike:5'}

    res21 = r.srandmember("bikes:racing:france")
    print(res21)  # >>> bike:4
    ```

제거 전략: 유연한 삭제 패턴이 필요할 때 특정 항목 제거에는 SREM, 임의 제거에는 SPOP, 수정 없이 살펴보려면 SRANDMEMBER 사용하기

## 멤버 만료

Redis 8.12에서는 개별 집합 멤버에 만료 시간이나 TTL(time to live)을 지정하는 기능이 도입되었습니다. Redis는 TTL이 만료되면 각 멤버를 집합에서 자동으로 제거합니다. 이 기능은 [키 만료](../using-commands/keyspace.md#key-expiration) 및 [해시 필드 만료](hashes.md#field-expiration)와 비슷하며 비슷한 명령 모음을 사용합니다.

특정 멤버에 정확한 만료 시각이나 TTL을 지정하려면 다음 명령을 사용합니다.

- [`SEXPIRE`](https://redis.io/docs/latest/commands/sexpire/): 남은 TTL을 초 단위로 설정합니다.
- [`SPEXPIRE`](https://redis.io/docs/latest/commands/spexpire/): 남은 TTL을 밀리초 단위로 설정합니다.
- [`SEXPIREAT`](https://redis.io/docs/latest/commands/sexpireat/): 초 단위로 지정한 타임스탬프[^1]로 만료 시각을 설정합니다.
- [`SPEXPIREAT`](https://redis.io/docs/latest/commands/spexpireat/): 밀리초 단위로 지정한 타임스탬프로 만료 시각을 설정합니다.
- [`SADDEX`](https://redis.io/docs/latest/commands/saddex/): 집합에 멤버를 추가하고, 선택적으로 같은 명령에서 만료 시각이나 TTL을 지정합니다.

[^1]: 모든 타임스탬프는 [Unix 에포크](https://en.wikipedia.org/wiki/Unix_time)부터의 초 또는 밀리초로 지정합니다.

특정 멤버가 만료될 정확한 시각이나 남은 TTL을 가져오려면 다음 명령을 사용합니다.

- [`SEXPIRETIME`](https://redis.io/docs/latest/commands/sexpiretime/): 만료 시각을 초 단위 타임스탬프로 가져옵니다.
- [`SPEXPIRETIME`](https://redis.io/docs/latest/commands/spexpiretime/): 만료 시각을 밀리초 단위 타임스탬프로 가져옵니다.
- [`STTL`](https://redis.io/docs/latest/commands/sttl/): 남은 TTL을 초 단위로 가져옵니다.
- [`SPTTL`](https://redis.io/docs/latest/commands/spttl/): 남은 TTL을 밀리초 단위로 가져옵니다.

특정 멤버의 만료를 제거하려면 다음 명령을 사용합니다.

- [`SPERSIST`](https://redis.io/docs/latest/commands/spersist/): 만료를 제거합니다.

다른 집합 명령은 Redis가 아직 회수하지 않았더라도 TTL이 만료된 멤버를 없는 것으로 취급합니다. 예외는 [`SCARD`](https://redis.io/docs/latest/commands/scard/)로, 만료되었지만 아직 제거되지 않은 멤버를 셀 수 있습니다. [`SINTERSTORE`](https://redis.io/docs/latest/commands/sinterstore/), [`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/), [`SDIFFSTORE`](https://redis.io/docs/latest/commands/sdiffstore/)는 멤버의 만료를 대상 집합에 복사합니다. [`SMOVE`](https://redis.io/docs/latest/commands/smove/)는 멤버를 만료와 함께 옮깁니다. [`ZUNION`](https://redis.io/docs/latest/commands/zunion/)처럼 집합을 입력으로 받는 정렬 집합 명령은 입력 집합에 멤버 만료가 있으면 오류를 반환합니다.

### 멤버 만료의 일반적인 사용 사례

1. **활성 세션 추적**: 활성 세션 ID를 집합에 저장합니다. 일정 시간 활동이 없으면 만료되도록 각 멤버의 TTL을 설정하고, 요청할 때마다 TTL을 갱신합니다. 그러면 집합에는 살아 있는 세션만 남습니다.

1. **중복 제거 윈도**: 윈도 길이와 같은 TTL을 사용해 `SADDEX`와 `MNX` 옵션으로 각 이벤트 ID를 추가합니다. 응답이 `0`이면 윈도 안에서 이미 본 ID라는 뜻입니다.

1. **수명이 짧은 태그**: TTL을 지정해 집합에 추가하는 방식으로 항목에 "신상품"이나 "할인 중" 같은 태그를 붙입니다. TTL이 만료되면 태그가 저절로 사라집니다.

### 멤버 만료 예제

다음 예제는 예약된 자전거 집합을 사용하며, 각 예약은 일정 시간이 지나면 만료됩니다. 멤버가 만료되므로 각 예제는 단독으로 실행할 수 있도록 먼저 `bikes:reserved` 집합을 다시 만듭니다.

!!! note "참고"

    C# 예제는 `StackExchange.Redis` v3.5.0 이상의 집합 멤버 만료 메서드를 사용하며, `NRedisStack` v1.9.0 이상을 설치하면 함께 설치됩니다. 이 메서드들은 실험적이며(진단 `SER011`) 변경될 수 있습니다. `SetMemberGetTimeToLive`와 `SetMemberGetExpireDateTime`은 밀리초를 반환하므로 `STTL`과 `SEXPIRETIME`이 반환하는 초와 값이 다릅니다.

TTL이 15분인 멤버 두 개와 만료가 없는 세 번째 멤버를 추가한 다음 각 멤버의 남은 TTL을 가져옵니다.

```text
> DEL bikes:reserved
(integer) 0
> SADDEX bikes:reserved EX 900 MEMBERS 2 bike:1 bike:2
(integer) 1
> SADD bikes:reserved bike:3
(integer) 1
> STTL bikes:reserved MEMBERS 3 bike:1 bike:2 bike:3
1) (integer) 900
2) (integer) 900
3) (integer) -1
```

멤버 만료: SADDEX로 TTL이 있는 집합 멤버를 추가한 다음 STTL로 각 멤버의 남은 TTL 읽기

멤버의 TTL을 밀리초 단위로 설정하고, 남은 TTL을 밀리초 단위로 가져온 다음, 만료를 제거합니다.

```text
> DEL bikes:reserved
(integer) 1
> SADD bikes:reserved bike:1 bike:2
(integer) 2
> SPEXPIRE bikes:reserved 60000 MEMBERS 1 bike:1
1) (integer) 1
> SPTTL bikes:reserved MEMBERS 2 bike:1 bike:2
1) (integer) 59994
2) (integer) -1
> SPERSIST bikes:reserved MEMBERS 1 bike:1
1) (integer) 1
> SPTTL bikes:reserved MEMBERS 1 bike:1
1) (integer) -1
```

밀리초 단위 멤버 만료: SPEXPIRE로 멤버의 TTL을 설정하고, SPTTL로 읽고, SPERSIST로 제거하기

멤버의 만료를 특정 타임스탬프로 설정한 다음 그 만료 시각을 가져옵니다(둘 다 초 단위 Unix 시간).

```text
> DEL bikes:reserved
(integer) 1
> SADD bikes:reserved bike:1 bike:2
(integer) 2
# Set the expiration to a Unix time in the future
# (4102444800 is an example; use a timestamp appropriate for your use case).
> SEXPIREAT bikes:reserved 4102444800 MEMBERS 1 bike:1
1) (integer) 1
> SEXPIRETIME bikes:reserved MEMBERS 2 bike:1 bike:2
1) (integer) 4102444800
2) (integer) -1
```

타임스탬프로 멤버 만료 지정: SEXPIREAT로 정확한 만료 시각을 설정한 다음 SEXPIRETIME으로 다시 읽기

## 제한

Redis 집합의 최대 크기는 멤버 2^32 - 1(4,294,967,295)개입니다.

## 성능

추가, 제거, 집합 멤버인지 확인하기를 비롯한 대부분의 집합 연산은 O(1)입니다. 매우 효율적이라는 뜻입니다. 그러나 멤버가 수십만 개 이상인 큰 집합에서는 [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/) 명령을 주의해서 실행해야 합니다. 이 명령은 O(n)이며 전체 집합을 단일 응답으로 반환합니다. 대안으로 집합의 모든 멤버를 반복해서 가져올 수 있는 [`SSCAN`](https://redis.io/docs/latest/commands/sscan/)을 고려하세요.

## 대안

큰 데이터셋(또는 스트리밍 데이터)에서 집합 멤버십을 확인하면 메모리를 많이 사용할 수 있습니다. 메모리 사용량이 걱정되고 완벽한 정밀도가 필요하지 않다면 집합 대신 [블룸 필터나 쿠쿠 필터](probabilistic/bloom-filter.md)를 고려하세요.

Redis 집합은 일종의 인덱스로 자주 사용됩니다. 데이터를 인덱싱하고 쿼리해야 한다면 [JSON](json/index.md) 데이터 타입과 [Redis Search](../ai/search-and-query/index.md) 기능을 고려하세요.

## 더 알아보기

- [Redis Sets Explained](https://www.youtube.com/watch?v=PKdCppSNTGQ)와 [Redis Sets Elaborated](https://www.youtube.com/watch?v=aRw5ME_5kMY)는 Redis 집합을 다루는 짧지만 충실한 두 편의 설명 동영상입니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 집합을 자세히 살펴봅니다.
