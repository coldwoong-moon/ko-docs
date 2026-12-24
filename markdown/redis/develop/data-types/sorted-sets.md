<!-- 원문: https://redis.io/docs/latest/develop/data-types/sorted-sets/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 정렬 집합

Redis 정렬 집합 소개

??? note "정렬 집합 명령 요약(명령 38개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=sorted-set)

    - [`BZMOVE`](https://redis.io/docs/latest/commands/bzmove/) (v8.12.0): 점수가 가장 높거나 낮은 멤버를 점수를 유지한 채 한 정렬 집합에서 다른 정렬 집합으로 옮깁니다. 없으면 멤버를 사용할 수 있을 때까지 블록합니다. 마지막 멤버를 옮겼으면 원본 정렬 집합을 삭제합니다.
    - [`BZMPOP`](https://redis.io/docs/latest/commands/bzmpop/) (v7.0.0): 하나 이상의 정렬 집합에서 점수에 따라 멤버를 제거하고 반환합니다. 없으면 멤버를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`BZPOPMAX`](https://redis.io/docs/latest/commands/bzpopmax/) (v5.0.0): 하나 이상의 정렬 집합에서 점수가 가장 높은 멤버를 제거하고 반환합니다. 없으면 멤버를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`BZPOPMIN`](https://redis.io/docs/latest/commands/bzpopmin/) (v5.0.0): 하나 이상의 정렬 집합에서 점수가 가장 낮은 멤버를 제거하고 반환합니다. 없으면 멤버를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`ZADD`](https://redis.io/docs/latest/commands/zadd/) (v1.2.0): 정렬 집합에 멤버를 하나 이상 추가하거나 점수를 업데이트합니다. 키가 없으면 만듭니다.
    - [`ZCARD`](https://redis.io/docs/latest/commands/zcard/) (v1.2.0): 정렬 집합의 멤버 수를 반환합니다.
    - [`ZCOUNT`](https://redis.io/docs/latest/commands/zcount/) (v2.0.0): 정렬 집합에서 점수가 범위 안에 있는 멤버의 수를 반환합니다.
    - [`ZDIFF`](https://redis.io/docs/latest/commands/zdiff/) (v6.2.0): 여러 정렬 집합의 차집합을 반환합니다.
    - [`ZDIFFSTORE`](https://redis.io/docs/latest/commands/zdiffstore/) (v6.2.0): 여러 정렬 집합의 차집합을 키에 저장합니다.
    - [`ZINCRBY`](https://redis.io/docs/latest/commands/zincrby/) (v1.2.0): 정렬 집합에 있는 멤버의 점수를 증가시킵니다.
    - [`ZINTER`](https://redis.io/docs/latest/commands/zinter/) (v6.2.0): 여러 정렬 집합의 교집합을 반환합니다.
    - [`ZINTERCARD`](https://redis.io/docs/latest/commands/zintercard/) (v7.0.0): 여러 정렬 집합의 교집합에 있는 멤버 수를 반환합니다.
    - [`ZINTERSTORE`](https://redis.io/docs/latest/commands/zinterstore/) (v2.0.0): 여러 정렬 집합의 교집합을 키에 저장합니다.
    - [`ZLEXCOUNT`](https://redis.io/docs/latest/commands/zlexcount/) (v2.8.9): 정렬 집합에서 사전식 범위 안에 있는 멤버의 수를 반환합니다.
    - [`ZMOVE`](https://redis.io/docs/latest/commands/zmove/) (v8.12.0): 점수가 가장 높거나 낮은 멤버 또는 점수 범위 안의 멤버를 점수를 유지한 채 한 정렬 집합에서 다른 정렬 집합으로 옮깁니다. 마지막 멤버를 옮겼으면 원본 정렬 집합을 삭제합니다.
    - [`ZMOVEMEMBER`](https://redis.io/docs/latest/commands/zmovemember/) (v8.12.0): 지정한 멤버를 점수를 유지한 채 한 정렬 집합에서 다른 정렬 집합으로 옮깁니다. 대상에 없는 멤버나 있는 멤버만 옮기도록 제한할 수 있습니다. 마지막 멤버를 옮겼으면 원본 정렬 집합을 삭제합니다.
    - [`ZMPOP`](https://redis.io/docs/latest/commands/zmpop/) (v7.0.0): 하나 이상의 정렬 집합에서 점수가 가장 높거나 낮은 멤버를 제거한 뒤 반환합니다. 마지막 멤버를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`ZMSCORE`](https://redis.io/docs/latest/commands/zmscore/) (v6.2.0): 정렬 집합에 있는 멤버 하나 이상의 점수를 반환합니다.
    - [`ZPOPMAX`](https://redis.io/docs/latest/commands/zpopmax/) (v5.0.0): 정렬 집합에서 점수가 가장 높은 멤버를 제거한 뒤 반환합니다. 마지막 멤버를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`ZPOPMIN`](https://redis.io/docs/latest/commands/zpopmin/) (v5.0.0): 정렬 집합에서 점수가 가장 낮은 멤버를 제거한 뒤 반환합니다. 마지막 멤버를 꺼냈으면 정렬 집합을 삭제합니다.
    - [`ZRANDMEMBER`](https://redis.io/docs/latest/commands/zrandmember/) (v6.2.0): 정렬 집합에서 임의의 멤버를 하나 이상 반환합니다.
    - [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/) (v1.2.0): 정렬 집합에서 인덱스 범위 안의 멤버를 반환합니다.
    - [`ZRANGEBYLEX`](https://redis.io/docs/latest/commands/zrangebylex/) (v2.8.9): 정렬 집합에서 사전식 범위 안의 멤버를 반환합니다.
    - [`ZRANGEBYSCORE`](https://redis.io/docs/latest/commands/zrangebyscore/) (v1.0.5): 정렬 집합에서 점수 범위 안의 멤버를 반환합니다.
    - [`ZRANGESTORE`](https://redis.io/docs/latest/commands/zrangestore/) (v6.2.0): 정렬 집합의 멤버 범위를 키에 저장합니다.
    - [`ZRANK`](https://redis.io/docs/latest/commands/zrank/) (v2.0.0): 점수 오름차순으로 정렬된 정렬 집합에서 멤버의 인덱스를 반환합니다.
    - [`ZREM`](https://redis.io/docs/latest/commands/zrem/) (v1.2.0): 정렬 집합에서 멤버를 하나 이상 제거합니다. 모든 멤버를 제거했으면 정렬 집합을 삭제합니다.
    - [`ZREMRANGEBYLEX`](https://redis.io/docs/latest/commands/zremrangebylex/) (v2.8.9): 정렬 집합에서 사전식 범위 안의 멤버를 제거합니다. 모든 멤버를 제거했으면 정렬 집합을 삭제합니다.
    - [`ZREMRANGEBYRANK`](https://redis.io/docs/latest/commands/zremrangebyrank/) (v2.0.0): 정렬 집합에서 인덱스 범위 안의 멤버를 제거합니다. 모든 멤버를 제거했으면 정렬 집합을 삭제합니다.
    - [`ZREMRANGEBYSCORE`](https://redis.io/docs/latest/commands/zremrangebyscore/) (v1.2.0): 정렬 집합에서 점수 범위 안의 멤버를 제거합니다. 모든 멤버를 제거했으면 정렬 집합을 삭제합니다.
    - [`ZREVRANGE`](https://redis.io/docs/latest/commands/zrevrange/) (v1.2.0): 정렬 집합에서 인덱스 범위 안의 멤버를 역순으로 반환합니다.
    - [`ZREVRANGEBYLEX`](https://redis.io/docs/latest/commands/zrevrangebylex/) (v2.8.9): 정렬 집합에서 사전식 범위 안의 멤버를 역순으로 반환합니다.
    - [`ZREVRANGEBYSCORE`](https://redis.io/docs/latest/commands/zrevrangebyscore/) (v2.2.0): 정렬 집합에서 점수 범위 안의 멤버를 역순으로 반환합니다.
    - [`ZREVRANK`](https://redis.io/docs/latest/commands/zrevrank/) (v2.0.0): 점수 내림차순으로 정렬된 정렬 집합에서 멤버의 인덱스를 반환합니다.
    - [`ZSCAN`](https://redis.io/docs/latest/commands/zscan/) (v2.8.0): 정렬 집합의 멤버와 점수를 순회합니다.
    - [`ZSCORE`](https://redis.io/docs/latest/commands/zscore/) (v1.2.0): 정렬 집합에 있는 멤버의 점수를 반환합니다.
    - [`ZUNION`](https://redis.io/docs/latest/commands/zunion/) (v6.2.0): 여러 정렬 집합의 합집합을 반환합니다.
    - [`ZUNIONSTORE`](https://redis.io/docs/latest/commands/zunionstore/) (v2.0.0): 여러 정렬 집합의 합집합을 키에 저장합니다.

Redis 정렬 집합은 연결된 점수로 정렬된 고유 문자열(멤버)의 모음입니다. 둘 이상의 문자열이 같은 점수를 가지면 문자열은 사전식으로 정렬됩니다. 정렬 집합의 사용 사례는 다음과 같습니다.

- 순위표. 예를 들어 대규모 온라인 게임에서 정렬 집합을 사용해 최고 점수의 순서 있는 목록을 쉽게 유지할 수 있습니다.
- 속도 제한기. 특히 정렬 집합으로 슬라이딩 윈도 속도 제한기를 만들어 과도한 API 요청을 막을 수 있습니다.

정렬 집합은 집합과 해시를 섞은 것으로 생각할 수 있습니다. 집합처럼 정렬 집합은 반복되지 않는 고유한 문자열 요소로 구성되므로 어떤 의미에서는 정렬 집합도 집합입니다.

그러나 집합 안의 요소에는 순서가 없지만, 정렬 집합의 모든 요소에는 *점수*라고 하는 부동소수점 값이 연결됩니다(모든 요소가 값에 매핑되므로 이 타입이 해시와도 비슷한 이유입니다).

또한 정렬 집합의 요소는 *순서대로 놓입니다*(요청할 때 정렬되는 것이 아니라, 순서는 정렬 집합을 표현하는 데 사용하는 데이터 구조의 특성입니다). 요소는 다음 규칙에 따라 정렬됩니다.

- A와 B가 점수가 다른 두 요소일 때 A.score가 B.score보다 크면 A > B입니다.
- B와 A의 점수가 정확히 같으면 A 문자열이 B 문자열보다 사전식으로 클 때 A > B입니다. 정렬 집합에는 고유한 요소만 있으므로 A와 B 문자열은 같을 수 없습니다.

## 예제

간단한 예제로 시작해 봅시다. 모든 레이서와 첫 경주에서 얻은 점수를 추가합니다.

=== "redis-cli"

    ```text
    > ZADD racer_scores 10 "Norem"
    (integer) 1
    > ZADD racer_scores 12 "Castilla"
    (integer) 1
    > ZADD racer_scores 8 "Sam-Bodden" 10 "Royce" 6 "Ford" 14 "Prickett"
    (integer) 4
    ```

=== "Python"

    ```python
    res1 = r.zadd("racer_scores", {"Norem": 10})
    print(res1)  # >>> 1

    res2 = r.zadd("racer_scores", {"Castilla": 12})
    print(res2)  # >>> 1

    res3 = r.zadd(
        "racer_scores",
        {"Sam-Bodden": 8, "Royce": 10, "Ford": 6, "Prickett": 14, "Castilla": 12},
    )
    print(res3)  # >>> 4
    ```

기초: 정렬 집합에 멤버를 점수와 함께 추가하기(새 멤버를 만들거나 기존 멤버를 업데이트합니다)

보시다시피 [`ZADD`](https://redis.io/docs/latest/commands/zadd/)는 [`SADD`](https://redis.io/docs/latest/commands/sadd/)와 비슷하지만 추가할 요소 앞에 점수라는 인수를 하나 더 받습니다. [`ZADD`](https://redis.io/docs/latest/commands/zadd/)도 가변 인수를 받으므로 위 예제처럼 여러 점수-값 쌍을 지정할 수 있습니다.

정렬 집합에서는 레이서를 점수순으로 정렬한 목록을 반환하기가 아주 쉽습니다. 실제로 *이미 정렬되어 있기* 때문입니다.

구현 참고: 정렬 집합은 스킵 리스트와 해시 테이블을 모두 포함하는 이중 구조로 구현되므로, 요소를 추가할 때마다 Redis는 O(log(N)) 연산을 수행합니다. 덕분에 정렬된 요소를 요청할 때 Redis는 아무 작업도 할 필요가 없습니다. 이미 정렬되어 있기 때문입니다. [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/)의 순서는 낮은 것부터 높은 것이고, `REV` 인수를 추가하면 높은 것부터 낮은 것 순서가 됩니다.

=== "redis-cli"

    ```text
    > ZRANGE racer_scores 0 -1
    1) "Ford"
    2) "Sam-Bodden"
    3) "Norem"
    4) "Royce"
    5) "Castilla"
    6) "Prickett"
    > ZRANGE racer_scores 0 -1 REV
    1) "Prickett"
    2) "Castilla"
    3) "Royce"
    4) "Norem"
    5) "Sam-Bodden"
    6) "Ford"
    ```

=== "Python"

    ```python
    res4 = r.zrange("racer_scores", 0, -1)
    print(res4)  # >>> ['Ford', 'Sam-Bodden', 'Norem', 'Royce', 'Castilla', 'Prickett']

    res5 = r.zrevrange("racer_scores", 0, -1)
    print(res5)  # >>> ['Prickett', 'Castilla', 'Royce', 'Norem', 'Sam-Bodden', 'Ford']
    ```

ZRANGE와 REV를 붙인 ZRANGE로 멤버를 오름차순이나 내림차순으로 가져오기(이미 정렬되어 있으므로 정렬이 필요 없습니다)

참고: 0과 -1은 요소 인덱스 0부터 마지막 요소까지를 뜻합니다(-1은 [`LRANGE`](https://redis.io/docs/latest/commands/lrange/) 명령에서와 똑같이 동작합니다).

`WITHSCORES` 인수를 사용하면 점수도 함께 반환할 수 있습니다.

=== "redis-cli"

    ```text
    > ZRANGE racer_scores 0 -1 withscores
     1) "Ford"
     2) "6"
     3) "Sam-Bodden"
     4) "8"
     5) "Norem"
     6) "10"
     7) "Royce"
     8) "10"
     9) "Castilla"
    10) "12"
    11) "Prickett"
    12) "14"
    ```

=== "Python"

    ```python
    res6 = r.zrange("racer_scores", 0, -1, withscores=True)
    print(
        res6
    )
    # >>> [
    #       ('Ford', 6.0), ('Sam-Bodden', 8.0), ('Norem', 10.0), ('Royce', 10.0),
    #       ('Castilla', 12.0), ('Prickett', 14.0)
    # ]
    ```

멤버와 연결된 점수 값이 모두 필요할 때 WITHSCORES로 멤버를 점수와 함께 가져오기

## 범위 다루기

정렬 집합은 이보다 더 강력합니다. 범위를 다룰 수 있습니다. 점수가 10점 이하인 모든 레이서를 가져와 봅시다. `BYSCORE` 인수와 함께 [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/) 명령을 사용합니다.

=== "redis-cli"

    ```text
    > ZRANGE racer_scores -inf 10 BYSCORE
    1) "Ford"
    2) "Sam-Bodden"
    3) "Norem"
    4) "Royce"
    ```

=== "Python"

    ```python
    res7 = r.zrangebyscore("racer_scores", "-inf", 10)
    print(res7)  # >>> ['Ford', 'Sam-Bodden', 'Norem', 'Royce']
    ```

점수 범위로 쿼리하기: 숫자 값으로 필터링해야 할 때 ZRANGE와 BYSCORE로 점수 범위 안의 멤버 가져오기

점수가 음의 무한대와 10 사이인(양 끝 포함) 모든 요소를 반환하라고 Redis에 요청했습니다.

요소를 제거하려면 레이서의 이름으로 [`ZREM`](https://redis.io/docs/latest/commands/zrem/)을 호출하면 됩니다. 요소의 범위를 제거할 수도 있습니다. 레이서 Castilla와 함께 점수가 10점 미만인 모든 레이서를 제거해 봅시다.

=== "redis-cli"

    ```text
    > ZREM racer_scores "Castilla"
    (integer) 1
    > ZREMRANGEBYSCORE racer_scores -inf 9
    (integer) 2
    > ZRANGE racer_scores 0 -1
    1) "Norem"
    2) "Royce"
    3) "Prickett"
    ```

=== "Python"

    ```python
    res8 = r.zrem("racer_scores", "Castilla")
    print(res8)  # >>> 1

    res9 = r.zremrangebyscore("racer_scores", "-inf", 9)
    print(res9)  # >>> 2

    res10 = r.zrange("racer_scores", 0, -1)
    print(res10)  # >>> ['Norem', 'Royce', 'Prickett']
    ```

데이터를 삭제해야 할 때 개별 요소는 ZREM으로, 점수 범위는 ZREMRANGEBYSCORE로 멤버 제거하기

[`ZREMRANGEBYSCORE`](https://redis.io/docs/latest/commands/zremrangebyscore/)는 아마 가장 좋은 명령 이름은 아니지만 매우 유용하며, 제거한 요소 수를 반환합니다.

정렬 집합 요소에 정의된 또 다른 매우 유용한 연산은 순위 가져오기입니다. 정렬된 요소 집합에서 한 요소의 위치가 무엇인지 물을 수 있습니다. 내림차순으로 정렬된 요소를 기준으로 순위를 얻는 [`ZREVRANK`](https://redis.io/docs/latest/commands/zrevrank/) 명령도 있습니다.

=== "redis-cli"

    ```text
    # Recreate the three remaining racers so this example runs on its own.
    > DEL racer_scores
    (integer) 1
    > ZADD racer_scores 10 "Norem" 10 "Royce" 14 "Prickett"
    (integer) 3
    > ZRANK racer_scores "Norem"
    (integer) 0
    > ZREVRANK racer_scores "Norem"
    (integer) 2
    ```

=== "Python"

    ```python
    res11 = r.zrank("racer_scores", "Norem")
    print(res11)  # >>> 0

    res12 = r.zrevrank("racer_scores", "Norem")
    print(res12)  # >>> 2
    ```

멤버 위치 가져오기: ZRANK와 ZREVRANK로 정렬 집합에서 멤버의 위치 찾기(순위표에 유용합니다)

## 정렬 집합 사이에 멤버 옮기기

Redis 8.12부터 [`ZMOVE`](https://redis.io/docs/latest/commands/zmove/)를 사용해 점수를 유지하면서 정렬 집합 사이에 멤버를 원자적으로 옮길 수 있습니다.

- `MIN`이나 `MAX`는 점수가 가장 낮거나 가장 높은 멤버를 옮깁니다. 둘 이상을 옮기려면 `COUNT count`를 추가하세요. 없으면 멤버 하나를 옮깁니다.
- `BYSCORE score-min score-max`는 점수 범위를 옮깁니다. 배치 크기를 제한하려면 `COUNT count`를 추가하세요. 없으면 일치하는 모든 멤버를 옮깁니다.

이름을 지정한 멤버를 옮기려면 개수가 있는 `MEMBERS num-members member [member ...]` 블록과 함께 [`ZMOVEMEMBER`](https://redis.io/docs/latest/commands/zmovemember/)를 사용하세요. 대상 멤버십 조건인 `NX`나 `XX`를 이 블록의 앞이나 뒤에 둘 수 있습니다. 점수가 가장 낮거나 가장 높은 멤버를 사용할 수 있을 때까지 기다리려면 [`BZMOVE`](https://redis.io/docs/latest/commands/bzmove/)를 사용하세요.

예를 들어 쓰는 쪽이 원본을 계속 업데이트하는 동안, 소비자는 기준 시각 이전에 업데이트된 북마크를 최대 500개까지 가져갈 수 있습니다.

```text
> DEL bookmarks:{user:42} batch:{user:42}:001
(integer) 0
> ZADD bookmarks:{user:42} 1699990000 page:1 1699995000 page:2 1700000500 page:3
(integer) 3
> ZMOVE bookmarks:{user:42} batch:{user:42}:001 BYSCORE -inf (1700000000 COUNT 500
1) 1) "page:1"
   2) "1699990000"
2) 1) "page:2"
   2) "1699995000"
> ZRANGE bookmarks:{user:42} 0 -1 WITHSCORES
1) "page:3"
2) "1700000500"
> ZRANGE batch:{user:42}:001 0 -1 WITHSCORES
1) "page:1"
2) "1699990000"
3) "page:2"
4) "1699995000"
```

점수 범위 옮기기: 동시에 일어나는 업데이트를 잃지 않고 멤버를 처리해야 할 때 ZMOVE와 BYSCORE로 한 정렬 집합의 멤버 배치를 다른 정렬 집합으로 원자적으로 가져오기

!!! note "참고"

    C# 예제는 `StackExchange.Redis` v3.5.0 이상의 `SortedSetMoveByScore`를 사용하며, `NRedisStack` v1.9.0 이상을 설치하면 함께 설치됩니다. 이 메서드는 실험적이며(진단 `SER011`) 변경될 수 있습니다. 명령에서 `(`를 사용하는 자리에 `Exclude.Stop`을 사용합니다.

`(`는 기준값을 제외합니다. 멤버는 점수 오름차순으로 선택되며, 점수가 같으면 사전식 순서를 따릅니다. 세 가지 이동 명령은 모두 멤버/점수 쌍의 배열을 반환하고(멤버가 하나여도 중첩됩니다), 옮긴 것이 없으면 null을 반환합니다. `COUNT`를 지정할 때는 양의 정수여야 합니다.

배치마다 별도의 대상 키를 지정하세요. 멤버를 처리하고 저장한 다음 성공하면 배치 키를 삭제합니다. 원본 멤버에 나중에 이루어진 업데이트는 배치 키를 삭제해도 원본에 남습니다. 이동은 확인 응답, 자동 재시도, 다른 키에 저장된 값의 스냅샷을 제공하지 않습니다. 끝나지 않은 배치의 복구는 애플리케이션이 맡아야 합니다.

옮긴 멤버가 대상에 이미 있으면, `ZMOVEMEMBER` 조건으로 건너뛰지 않는 한 원본 점수가 대상의 점수를 덮어씁니다. 다른 대상 멤버는 유지됩니다. Redis Open Source Cluster에서는 두 키가 해시 슬롯을 공유해야 하며, 이 예제에서는 공통 해시 태그 `{user:42}`가 그 배치를 보장합니다.

## 사전식 점수

Redis 2.8 버전에서는 정렬 집합의 요소가 모두 똑같은 점수로 삽입되었다고 가정할 때 사전식으로 범위를 가져올 수 있는 새 기능이 도입되었습니다(요소는 C의 `memcmp` 함수로 비교하므로 콜레이션이 없음이 보장되고, 모든 Redis 인스턴스가 같은 출력으로 응답합니다).

사전식 범위를 다루는 주요 명령은 `BYLEX` 인수를 사용한 [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/)(역순은 `REV` 추가), [`ZREMRANGEBYLEX`](https://redis.io/docs/latest/commands/zremrangebylex/), [`ZLEXCOUNT`](https://redis.io/docs/latest/commands/zlexcount/)입니다.

예를 들어 유명한 레이서 목록을 다시 추가하되 이번에는 모든 요소에 점수 0을 사용해 봅시다. 정렬 집합의 정렬 규칙 때문에 이미 사전식으로 정렬되어 있음을 볼 수 있습니다. `BYLEX`와 함께 [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/)를 사용하면 사전식 범위를 요청할 수 있습니다.

=== "redis-cli"

    ```text
    > ZADD racer_scores 0 "Norem" 0 "Sam-Bodden" 0 "Royce" 0 "Castilla" 0 "Prickett" 0 "Ford"
    (integer) 3
    > ZRANGE racer_scores 0 -1
    1) "Castilla"
    2) "Ford"
    3) "Norem"
    4) "Prickett"
    5) "Royce"
    6) "Sam-Bodden"
    > ZRANGE racer_scores [A [L BYLEX
    1) "Castilla"
    2) "Ford"
    ```

=== "Python"

    ```python
    res13 = r.zadd(
        "racer_scores",
        {
            "Norem": 0,
            "Sam-Bodden": 0,
            "Royce": 0,
            "Ford": 0,
            "Prickett": 0,
            "Castilla": 0,
        },
    )
    print(res13)  # >>> 3

    res14 = r.zrange("racer_scores", 0, -1)
    print(res14)  # >>> ['Castilla', 'Ford', 'Norem', 'Prickett', 'Royce', 'Sam-Bodden']

    res15 = r.zrangebylex("racer_scores", "[A", "[L")
    print(res15)  # >>> ['Castilla', 'Ford']
    ```

사전식 쿼리: 똑같은 점수로 멤버를 추가하고 ZRANGE와 BYLEX로 문자열 범위 쿼리하기(범용 인덱싱을 가능하게 합니다)

범위는 첫 문자에 따라 끝을 포함하거나 제외할 수 있고, 문자열의 양의 무한대와 음의 무한대는 각각 `+`와 `-` 문자열로 지정합니다. 자세한 내용은 문서를 참고하세요.

이 기능이 중요한 이유는 정렬 집합을 범용 인덱스로 사용할 수 있게 해 주기 때문입니다. 예를 들어 128비트 부호 없는 정수 인수로 요소를 인덱싱하고 싶다면, 같은 점수(예: 0)로 정렬 집합에 요소를 추가하되 **빅 엔디언 128비트 숫자**로 이루어진 16바이트 접두사를 붙이면 됩니다. 빅 엔디언 숫자는 사전식으로(원시 바이트 순서로) 정렬하면 실제로 숫자로도 정렬되므로, 128비트 공간에서 범위를 요청하고 접두사를 버려 요소의 값을 얻을 수 있습니다

점수 업데이트하기: 순위표
---

다음 주제로 넘어가기 전에 정렬 집합에 관한 마지막 참고 사항입니다. 정렬 집합의 점수는 언제든지 업데이트할 수 있습니다. 정렬 집합에 이미 있는 요소에 [`ZADD`](https://redis.io/docs/latest/commands/zadd/)를 호출하기만 하면 O(log(N)) 시간 복잡도로 점수(와 위치)가 업데이트됩니다. 따라서 정렬 집합은 업데이트가 아주 많을 때 적합합니다.

이 특성 때문에 흔한 사용 사례가 순위표입니다. 전형적인 애플리케이션은 Facebook 게임으로, 최고 점수로 정렬된 사용자를 가져오는 기능과 순위 가져오기 연산을 결합해 상위 N명의 사용자와 순위표에서의 사용자 순위(예: "당신은 이 게임에서 #4932번째 최고 점수입니다")를 보여 줍니다.

- 정렬 집합으로 순위표를 표현하는 방법은 두 가지입니다. 레이서의 새 점수를 알고 있다면 [`ZADD`](https://redis.io/docs/latest/commands/zadd/) 명령으로 직접 업데이트할 수 있습니다. 그러나 기존 점수에 점수를 더하고 싶다면 [`ZINCRBY`](https://redis.io/docs/latest/commands/zincrby/) 명령을 사용할 수 있습니다.

=== "redis-cli"

    ```text
    > ZADD racer_scores 100 "Wood"
    (integer) 1
    > ZADD racer_scores 100 "Henshaw"
    (integer) 1
    > ZADD racer_scores 150 "Henshaw"
    (integer) 0
    > ZINCRBY racer_scores 50 "Wood"
    "150"
    > ZINCRBY racer_scores 50 "Henshaw"
    "200"
    ```

=== "Python"

    ```python
    res16 = r.zadd("racer_scores", {"Wood": 100})
    print(res16)  # >>> 1

    res17 = r.zadd("racer_scores", {"Henshaw": 100})
    print(res17)  # >>> 1

    res18 = r.zadd("racer_scores", {"Henshaw": 150})
    print(res18)  # >>> 0

    res19 = r.zincrby("racer_scores", 50, "Wood")
    print(res19)  # >>> 150.0

    res20 = r.zincrby("racer_scores", 50, "Henshaw")
    print(res20)  # >>> 200.0
    ```

실용 패턴: 원자적 연산으로 순위표를 업데이트해야 할 때 ZADD로 점수를 설정하고 ZINCRBY로 증가시키기

멤버가 이미 존재하면(점수가 업데이트됨) [`ZADD`](https://redis.io/docs/latest/commands/zadd/)는 0을 반환하고, [`ZINCRBY`](https://redis.io/docs/latest/commands/zincrby/)는 새 점수를 반환하는 것을 볼 수 있습니다. 레이서 Henshaw의 점수는 100에서 시작해, 이전 점수와 관계없이 150으로 바뀐 다음, 50만큼 증가해 200이 되었습니다.

## 성능

대부분의 정렬 집합 연산은 O(log(n))이며, 여기서 *n*은 멤버의 수입니다.

반환값이 큰(예: 수만 개 이상) [`ZRANGE`](https://redis.io/docs/latest/commands/zrange/) 명령을 실행할 때는 주의하세요. 이 명령의 시간 복잡도는 O(log(n) + m)이며, 여기서 *m*은 반환되는 결과의 수입니다.

## 대안

Redis 정렬 집합은 다른 Redis 데이터 구조를 인덱싱하는 데 사용되기도 합니다. 데이터를 인덱싱하고 쿼리해야 한다면 [JSON](json/index.md) 데이터 타입과 [Redis Search](../ai/search-and-query/index.md) 기능을 고려하세요.

## 더 알아보기

- [Redis Sorted Sets Explained](https://www.youtube.com/watch?v=MUKlxdBQZ7g)는 Redis 정렬 집합을 재미있게 소개합니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 정렬 집합을 자세히 살펴봅니다.
