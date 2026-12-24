<!-- 원문: https://redis.io/docs/latest/develop/data-types/lists/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 리스트

Redis 리스트 소개

??? note "리스트 명령 요약(명령 24개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=list)

    - [`BLMOVE`](https://redis.io/docs/latest/commands/blmove/) (v6.2.0): 리스트에서 요소를 꺼내 다른 리스트에 넣고 반환합니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 옮겼으면 리스트를 삭제합니다.
    - [`BLMOVEM`](https://redis.io/docs/latest/commands/blmovem/) (v8.10.0): 한 리스트에서 다른 리스트로 최대(또는 정확히) 지정한 수의 요소를 옮기고 반환합니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 원본 리스트가 비면 삭제합니다.
    - [`BLMPOP`](https://redis.io/docs/latest/commands/blmpop/) (v7.0.0): 여러 리스트 중 하나에서 첫 번째 요소를 꺼냅니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`BLPOP`](https://redis.io/docs/latest/commands/blpop/) (v2.0.0): 리스트의 첫 번째 요소를 제거하고 반환합니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`BRPOP`](https://redis.io/docs/latest/commands/brpop/) (v2.0.0): 리스트의 마지막 요소를 제거하고 반환합니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`BRPOPLPUSH`](https://redis.io/docs/latest/commands/brpoplpush/) (v2.2.0): 리스트에서 요소를 꺼내 다른 리스트에 넣고 반환합니다. 없으면 요소를 사용할 수 있을 때까지 블록합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`LINDEX`](https://redis.io/docs/latest/commands/lindex/) (v1.0.0): 인덱스로 리스트의 요소를 반환합니다.
    - [`LINSERT`](https://redis.io/docs/latest/commands/linsert/) (v2.2.0): 리스트에서 다른 요소의 앞이나 뒤에 요소를 삽입합니다.
    - [`LLEN`](https://redis.io/docs/latest/commands/llen/) (v1.0.0): 리스트의 길이를 반환합니다.
    - [`LMOVE`](https://redis.io/docs/latest/commands/lmove/) (v6.2.0): 한 리스트에서 요소를 꺼내 다른 리스트에 넣은 뒤 반환합니다. 마지막 요소를 옮겼으면 리스트를 삭제합니다.
    - [`LMOVEM`](https://redis.io/docs/latest/commands/lmovem/) (v8.10.0): 한 리스트에서 다른 리스트로 최대(또는 정확히) 지정한 수의 요소를 옮기고 반환합니다. 원본 리스트가 비면 삭제합니다.
    - [`LMPOP`](https://redis.io/docs/latest/commands/lmpop/) (v7.0.0): 리스트에서 여러 요소를 제거한 뒤 반환합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`LPOP`](https://redis.io/docs/latest/commands/lpop/) (v1.0.0): 리스트의 첫 요소들을 제거한 뒤 반환합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`LPOS`](https://redis.io/docs/latest/commands/lpos/) (v6.0.6): 리스트에서 일치하는 요소의 인덱스를 반환합니다.
    - [`LPUSH`](https://redis.io/docs/latest/commands/lpush/) (v1.0.0): 리스트의 앞에 요소를 하나 이상 추가합니다. 키가 없으면 만듭니다.
    - [`LPUSHX`](https://redis.io/docs/latest/commands/lpushx/) (v2.2.0): 리스트가 있을 때만 리스트의 앞에 요소를 하나 이상 추가합니다.
    - [`LRANGE`](https://redis.io/docs/latest/commands/lrange/) (v1.0.0): 리스트에서 요소의 범위를 반환합니다.
    - [`LREM`](https://redis.io/docs/latest/commands/lrem/) (v1.0.0): 리스트에서 요소를 제거합니다. 마지막 요소를 제거했으면 리스트를 삭제합니다.
    - [`LSET`](https://redis.io/docs/latest/commands/lset/) (v1.0.0): 인덱스로 리스트 요소의 값을 설정합니다.
    - [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/) (v1.0.0): 리스트의 양쪽 끝에서 요소를 제거합니다. 모든 요소를 잘라 냈으면 리스트를 삭제합니다.
    - [`RPOP`](https://redis.io/docs/latest/commands/rpop/) (v1.0.0): 리스트의 마지막 요소들을 반환하고 제거합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`RPOPLPUSH`](https://redis.io/docs/latest/commands/rpoplpush/) (v1.2.0): 리스트의 마지막 요소를 제거해 다른 리스트에 넣은 뒤 반환합니다. 마지막 요소를 꺼냈으면 리스트를 삭제합니다.
    - [`RPUSH`](https://redis.io/docs/latest/commands/rpush/) (v1.0.0): 리스트의 끝에 요소를 하나 이상 추가합니다. 키가 없으면 만듭니다.
    - [`RPUSHX`](https://redis.io/docs/latest/commands/rpushx/) (v2.2.0): 리스트가 있을 때만 리스트의 끝에 요소를 추가합니다.

Redis 리스트는 문자열 값의 연결 리스트입니다. Redis 리스트는 다음과 같은 용도로 자주 사용됩니다.

- 스택과 큐 구현하기.
- 백그라운드 워커 시스템을 위한 큐 관리 구축하기.

## 예제

- 리스트를 큐처럼 다루기(선입선출):

=== "redis-cli"

    ```text
    > LPUSH bikes:repairs bike:1
    (integer) 1
    > LPUSH bikes:repairs bike:2
    (integer) 2
    > RPOP bikes:repairs
    "bike:1"
    > RPOP bikes:repairs
    "bike:2"
    ```

=== "Python"

    ```python
    res1 = r.lpush("bikes:repairs", "bike:1")
    print(res1)  # >>> 1

    res2 = r.lpush("bikes:repairs", "bike:2")
    print(res2)  # >>> 2

    res3 = r.rpop("bikes:repairs")
    print(res3)  # >>> bike:1

    res4 = r.rpop("bikes:repairs")
    print(res4)  # >>> bike:2
    ```

큐 패턴: 추가된 순서대로 항목을 처리해야 할 때 LPUSH로 항목을 추가하고 RPOP으로 FIFO 순서로 제거하기

- 리스트를 스택처럼 다루기(선입후출):

=== "redis-cli"

    ```text
    > LPUSH bikes:repairs bike:1
    (integer) 1
    > LPUSH bikes:repairs bike:2
    (integer) 2
    > LPOP bikes:repairs
    "bike:2"
    > LPOP bikes:repairs
    "bike:1"
    ```

=== "Python"

    ```python
    res5 = r.lpush("bikes:repairs", "bike:1")
    print(res5)  # >>> 1

    res6 = r.lpush("bikes:repairs", "bike:2")
    print(res6)  # >>> 2

    res7 = r.lpop("bikes:repairs")
    print(res7)  # >>> bike:2

    res8 = r.lpop("bikes:repairs")
    print(res8)  # >>> bike:1
    ```

스택 패턴: 역순으로 항목을 처리해야 할 때 LPUSH로 항목을 추가하고 LPOP으로 LIFO 순서로 제거하기

- 리스트의 길이 확인하기:

=== "redis-cli"

    ```text
    > LLEN bikes:repairs
    (integer) 0
    ```

=== "Python"

    ```python
    res9 = r.llen("bikes:repairs")
    print(res9)  # >>> 0
    ```

기초: LLEN으로 리스트의 요소 수를 가져와 리스트 크기 확인하기

- 한 리스트에서 요소를 꺼내 다른 리스트에 원자적으로 넣기:

=== "redis-cli"

    ```text
    > LPUSH bikes:repairs bike:1
    (integer) 1
    > LPUSH bikes:repairs bike:2
    (integer) 2
    > LMOVE bikes:repairs bikes:finished LEFT LEFT
    "bike:2"
    > LRANGE bikes:repairs 0 -1
    1) "bike:1"
    > LRANGE bikes:finished 0 -1
    1) "bike:2"
    ```

=== "Python"

    ```python
    res10 = r.lpush("bikes:repairs", "bike:1")
    print(res10)  # >>> 1

    res11 = r.lpush("bikes:repairs", "bike:2")
    print(res11)  # >>> 2

    res12 = r.lmove("bikes:repairs", "bikes:finished", "LEFT", "LEFT")
    print(res12)  # >>> 'bike:2'

    res13 = r.lrange("bikes:repairs", 0, -1)
    print(res13)  # >>> ['bike:1']

    res14 = r.lrange("bikes:finished", 0, -1)
    print(res14)  # >>> ['bike:2']
    ```

원자적 전송: 경쟁 상태 없이 항목을 옮겨야 할 때 LMOVE로 단일 연산에서 리스트 사이에 요소 옮기기

- 리스트의 길이를 제한하려면 [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/)을 호출할 수 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1 bike:2 bike:3 bike:4 bike:5
    (integer) 5
    > LTRIM bikes:repairs 0 2
    OK
    > LRANGE bikes:repairs 0 -1
    1) "bike:1"
    2) "bike:2"
    3) "bike:3"
    ```

=== "Python"

    ```python
    res48 = r.lpush("bikes:repairs", "bike:1", "bike:2", "bike:3", "bike:4", "bike:5")
    print(res48)  # >>> 5

    res49 = r.ltrim("bikes:repairs", 0, 2)
    print(res49)  # >>> True

    res50 = r.lrange("bikes:repairs", 0, -1)
    print(res50)  # >>> ['bike:5', 'bike:4', 'bike:3']
    ```

제한된 리스트: 고정 크기 리스트를 유지해야 할 때 LTRIM으로 특정 범위의 요소만 남기기

### 리스트란 무엇인가요?

리스트 데이터 타입을 설명하려면 약간의 이론부터 시작하는 것이 좋습니다. 정보 기술 분야에서는 *리스트*라는 용어를 부적절하게 쓰는 일이 많기 때문입니다. 예를 들어 "Python 리스트"는 이름이 암시하는 것(연결 리스트)이 아니라 배열입니다(실제로 Ruby에서는 같은 데이터 타입을 Array라고 부릅니다).

아주 일반적인 관점에서 리스트는 순서가 있는 요소의 시퀀스일 뿐입니다. 10,20,1,2,3은 리스트입니다. 그러나 배열로 구현한 리스트의 특성은 *연결 리스트*로 구현한 리스트의 특성과 매우 다릅니다.

Redis 리스트는 연결 리스트로 구현됩니다. 즉 리스트 안에 요소가 수백만 개 있어도 리스트의 헤드나 테일에 새 요소를 추가하는 연산은 *상수 시간에* 수행됩니다. [`LPUSH`](https://redis.io/docs/latest/commands/lpush/) 명령으로 요소가 10개인 리스트의 헤드에 새 요소를 추가하는 속도는 요소가 1,000만 개인 리스트의 헤드에 요소를 추가하는 속도와 같습니다.

단점은 무엇일까요? *인덱스로* 요소에 접근하는 것은 배열로 구현한 리스트에서는 매우 빠르지만(상수 시간 인덱스 접근), 연결 리스트로 구현한 리스트에서는 그리 빠르지 않습니다(접근하는 요소의 인덱스에 비례하는 작업이 필요합니다).

Redis 리스트를 연결 리스트로 구현한 이유는 데이터베이스 시스템에서는 아주 긴 리스트에 요소를 매우 빠르게 추가할 수 있는 것이 중요하기 때문입니다. 곧 보게 될 또 다른 강점은 Redis 리스트를 상수 시간에 일정한 길이로 유지할 수 있다는 점입니다.

큰 요소 모음의 중간에 빠르게 접근하는 것이 중요할 때는 정렬 집합이라는 다른 데이터 구조를 사용할 수 있습니다. 정렬 집합은 [정렬 집합](sorted-sets.md) 튜토리얼 페이지에서 다룹니다.

### Redis 리스트 첫걸음

[`LPUSH`](https://redis.io/docs/latest/commands/lpush/) 명령은 리스트의 왼쪽(헤드)에 새 요소를 추가하고, [`RPUSH`](https://redis.io/docs/latest/commands/rpush/) 명령은 리스트의 오른쪽(테일)에 새 요소를 추가합니다. [`LRANGE`](https://redis.io/docs/latest/commands/lrange/) 명령은 리스트에서 요소의 범위를 추출합니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1
    (integer) 1
    > RPUSH bikes:repairs bike:2
    (integer) 2
    > LPUSH bikes:repairs bike:important_bike
    (integer) 3
    > LRANGE bikes:repairs 0 -1
    1) "bike:important_bike"
    2) "bike:1"
    3) "bike:2"
    ```

=== "Python"

    ```python
    res15 = r.rpush("bikes:repairs", "bike:1")
    print(res15)  # >>> 1

    res16 = r.rpush("bikes:repairs", "bike:2")
    print(res16)  # >>> 2

    res17 = r.lpush("bikes:repairs", "bike:important_bike")
    print(res17)  # >>> 3

    res18 = r.lrange("bikes:repairs", 0, -1)
    print(res18)  # >>> ['bike:important_bike', 'bike:1', 'bike:2']
    ```

기초: LPUSH(왼쪽/헤드)와 RPUSH(오른쪽/테일)로 리스트의 양쪽 끝에 요소를 추가해 순서 있는 시퀀스 만들기

[`LRANGE`](https://redis.io/docs/latest/commands/lrange/)는 반환할 범위의 첫 요소와 마지막 요소를 가리키는 두 개의 인덱스를 받습니다. 두 인덱스 모두 음수일 수 있으며, 이 경우 Redis는 끝에서부터 셉니다. 즉 -1은 마지막 요소, -2는 리스트의 끝에서 두 번째 요소이며 그 앞도 같은 방식입니다.

보시다시피 [`RPUSH`](https://redis.io/docs/latest/commands/rpush/)는 리스트의 오른쪽에 요소를 추가했고, 마지막 [`LPUSH`](https://redis.io/docs/latest/commands/lpush/)는 왼쪽에 요소를 추가했습니다.

두 명령 모두 *가변 인수 명령*이므로 한 번의 호출로 여러 요소를 리스트에 넣을 수 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1 bike:2 bike:3
    (integer) 3
    > LPUSH bikes:repairs bike:important_bike bike:very_important_bike
    > LRANGE bikes:repairs 0 -1
    1) "bike:very_important_bike"
    2) "bike:important_bike"
    3) "bike:1"
    4) "bike:2"
    5) "bike:3"
    ```

=== "Python"

    ```python
    res19 = r.rpush("bikes:repairs", "bike:1", "bike:2", "bike:3")
    print(res19)  # >>> 3

    res20 = r.lpush("bikes:repairs", "bike:important_bike", "bike:very_important_bike")
    print(res20)  # >>> 5

    res21 = r.lrange("bikes:repairs", 0, -1)
    print(
        res21
    )  # >>> ['bike:very_important_bike', 'bike:important_bike', 'bike:1', ...
    ```

가변 인수 연산: 서버와의 왕복 횟수를 줄여야 할 때 LPUSH나 RPUSH 단일 명령으로 여러 요소 추가하기

Redis 리스트에 정의된 중요한 연산은 *요소 꺼내기(pop)*입니다. 요소를 꺼내는 것은 리스트에서 요소를 가져오는 동시에 리스트에서 제거하는 연산입니다. 리스트의 양쪽에 요소를 넣을 수 있는 것처럼 왼쪽과 오른쪽에서 요소를 꺼낼 수 있습니다. 요소 세 개를 추가하고 세 개를 꺼내면, 이 명령들을 모두 실행한 뒤 리스트는 비고 꺼낼 요소가 더 없습니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1 bike:2 bike:3
    (integer) 3
    > RPOP bikes:repairs
    "bike:3"
    > LPOP bikes:repairs
    "bike:1"
    > RPOP bikes:repairs
    "bike:2"
    > RPOP bikes:repairs
    (nil)
    ```

=== "Python"

    ```python
    res22 = r.rpush("bikes:repairs", "bike:1", "bike:2", "bike:3")
    print(res22)  # >>> 3

    res23 = r.rpop("bikes:repairs")
    print(res23)  # >>> 'bike:3'

    res24 = r.lpop("bikes:repairs")
    print(res24)  # >>> 'bike:1'

    res25 = r.rpop("bikes:repairs")
    print(res25)  # >>> 'bike:2'

    res26 = r.rpop("bikes:repairs")
    print(res26)  # >>> None
    ```

기초: LPOP(왼쪽/헤드)과 RPOP(오른쪽/테일)으로 리스트의 양쪽 끝에서 요소를 제거하고 가져와 항목 소비하기

Redis는 리스트에 요소가 없음을 알리기 위해 NULL 값을 반환했습니다.

### 리스트의 일반적인 사용 사례

리스트는 여러 작업에 유용하며, 매우 대표적인 두 가지 사용 사례는 다음과 같습니다.

- 소셜 네트워크에 사용자가 올린 최신 업데이트를 기억합니다.
- 생산자가 리스트에 항목을 넣고 소비자(보통 *워커*)가 그 항목을 소비해 동작을 실행하는 생산자-소비자 패턴으로 프로세스 사이에 통신합니다. Redis에는 이 사용 사례를 더 안정적이고 효율적으로 만드는 특별한 리스트 명령이 있습니다.

예를 들어 널리 쓰이는 Ruby 라이브러리 [resque](https://github.com/resque/resque)와 [sidekiq](https://github.com/mperham/sidekiq)는 모두 백그라운드 작업을 구현하기 위해 내부적으로 Redis 리스트를 사용합니다.

널리 쓰이는 소셜 네트워크 Twitter는 사용자가 올린 [최신 트윗을](http://www.infoq.com/presentations/Real-Time-Delivery-Twitter) Redis 리스트에 넣습니다.

일반적인 사용 사례를 단계별로 설명하기 위해, 홈 페이지에 사진 공유 소셜 네트워크에 게시된 최신 사진을 보여 주고 접근 속도를 높이고 싶다고 상상해 봅시다.

- 사용자가 새 사진을 올릴 때마다 [`LPUSH`](https://redis.io/docs/latest/commands/lpush/)로 그 ID를 리스트에 추가합니다.
- 사용자가 홈 페이지를 방문하면 `LRANGE 0 9`를 사용해 최근에 게시된 항목 10개를 가져옵니다.

### 제한된 리스트

많은 사용 사례에서는 소셜 네트워크 업데이트, 로그, 그 밖의 무엇이든 *최신 항목*만 리스트에 저장하고 싶어 합니다.

Redis에서는 [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/) 명령으로 최신 항목 N개만 기억하고 가장 오래된 항목을 모두 버리는 제한된 컬렉션으로 리스트를 사용할 수 있습니다.

[`LTRIM`](https://redis.io/docs/latest/commands/ltrim/) 명령은 [`LRANGE`](https://redis.io/docs/latest/commands/lrange/)와 비슷하지만, **지정한 범위의 요소를 표시하는 대신** 이 범위를 새 리스트 값으로 설정합니다. 주어진 범위 밖의 모든 요소는 제거됩니다.

예를 들어 수리 목록의 끝에 자전거를 추가하지만 목록에 가장 오래 있었던 3대만 신경 쓰고 싶다면 다음과 같이 합니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 0
    > RPUSH bikes:repairs bike:1 bike:2 bike:3 bike:4 bike:5
    (integer) 5
    > LTRIM bikes:repairs 0 2
    OK
    > LRANGE bikes:repairs 0 -1
    1) "bike:1"
    2) "bike:2"
    3) "bike:3"
    ```

=== "Python"

    ```python
    res27 = r.rpush("bikes:repairs", "bike:1", "bike:2", "bike:3", "bike:4", "bike:5")
    print(res27)  # >>> 5

    res28 = r.ltrim("bikes:repairs", 0, 2)
    print(res28)  # >>> True

    res29 = r.lrange("bikes:repairs", 0, -1)
    print(res29)  # >>> ['bike:1', 'bike:2', 'bike:3']
    ```

제한된 리스트: 고정 크기 리스트를 유지해야 할 때 양수 인덱스로 LTRIM을 사용해 처음부터의 요소 범위 남기기

위의 [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/) 명령은 인덱스 0부터 2까지의 리스트 요소만 남기고 나머지는 모두 버리라고 Redis에 지시합니다. 이를 통해 리스트 넣기 연산과 리스트 자르기 연산을 함께 수행해 새 요소를 추가하고 한도를 넘는 요소를 버리는 매우 간단하지만 유용한 패턴을 쓸 수 있습니다. 그런 다음 음수 인덱스로 [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/)을 사용하면 가장 최근에 추가된 3개만 남길 수 있습니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1 bike:2 bike:3 bike:4 bike:5
    (integer) 5
    > LTRIM bikes:repairs -3 -1
    OK
    > LRANGE bikes:repairs 0 -1
    1) "bike:3"
    2) "bike:4"
    3) "bike:5"
    ```

=== "Python"

    ```python
    res27 = r.rpush("bikes:repairs", "bike:1", "bike:2", "bike:3", "bike:4", "bike:5")
    print(res27)  # >>> 5

    res28 = r.ltrim("bikes:repairs", -3, -1)
    print(res28)  # >>> True

    res29 = r.lrange("bikes:repairs", 0, -1)
    print(res29)  # >>> ['bike:3', 'bike:4', 'bike:5']
    ```

음수 인덱스를 사용한 제한된 리스트: 최신 항목의 고정 크기 리스트를 유지해야 할 때 음수 인덱스로 LTRIM을 사용해 가장 최근 요소 남기기

위의 조합은 새 요소를 추가하고 리스트에 가장 새로운 요소 3개만 남깁니다. [`LRANGE`](https://redis.io/docs/latest/commands/lrange/)를 사용하면 아주 오래된 데이터를 기억할 필요 없이 상위 항목에 접근할 수 있습니다.

참고: [`LRANGE`](https://redis.io/docs/latest/commands/lrange/)는 엄밀히 말해 O(N) 명령이지만, 리스트의 헤드나 테일 쪽의 작은 범위에 접근하는 것은 상수 시간 연산입니다.

## 리스트의 블로킹 연산

리스트에는 큐를 구현하고 일반적으로 프로세스 간 통신 시스템의 구성 요소로 쓰기에 알맞은 특별한 기능이 있습니다. 바로 블로킹 연산입니다.

한 프로세스로 리스트에 항목을 넣고, 다른 프로세스에서 그 항목으로 실제 작업을 하고 싶다고 상상해 봅시다. 이것은 흔한 생산자/소비자 구성이며 다음과 같은 간단한 방식으로 구현할 수 있습니다.

- 리스트에 항목을 넣으려면 생산자가 [`LPUSH`](https://redis.io/docs/latest/commands/lpush/)를 호출합니다.
- 리스트에서 항목을 추출/처리하려면 소비자가 [`RPOP`](https://redis.io/docs/latest/commands/rpop/)을 호출합니다.

그러나 때로는 리스트가 비어 있어 처리할 것이 없을 수 있고, 이때 [`RPOP`](https://redis.io/docs/latest/commands/rpop/)은 NULL을 반환할 뿐입니다. 이 경우 소비자는 잠시 기다렸다가 [`RPOP`](https://redis.io/docs/latest/commands/rpop/)으로 다시 시도해야 합니다. 이를 *폴링*이라고 하며, 여러 단점이 있어 이 상황에서는 좋은 방법이 아닙니다.

1. Redis와 클라이언트가 쓸모없는 명령을 처리하게 합니다(리스트가 비어 있을 때의 모든 요청은 실제 작업 없이 NULL만 반환합니다).
2. 워커가 NULL을 받은 뒤 잠시 기다리므로 항목 처리가 지연됩니다. 지연을 줄이려고 [`RPOP`](https://redis.io/docs/latest/commands/rpop/) 호출 사이에 덜 기다리면 1번 문제, 즉 Redis에 대한 쓸모없는 호출이 더 심해집니다.

그래서 Redis는 리스트가 비어 있으면 블록할 수 있는 [`RPOP`](https://redis.io/docs/latest/commands/rpop/)과 [`LPOP`](https://redis.io/docs/latest/commands/lpop/)의 변형인 [`BRPOP`](https://redis.io/docs/latest/commands/brpop/)과 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/) 명령을 구현합니다. 이 명령들은 리스트에 새 요소가 추가되거나 사용자가 지정한 타임아웃에 도달했을 때만 호출자에게 돌아옵니다.

다음은 워커에서 사용할 수 있는 [`BRPOP`](https://redis.io/docs/latest/commands/brpop/) 호출의 예입니다.

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > RPUSH bikes:repairs bike:1 bike:2
    (integer) 2
    > BRPOP bikes:repairs 1
    1) "bikes:repairs"
    2) "bike:2"
    > BRPOP bikes:repairs 1
    1) "bikes:repairs"
    2) "bike:1"
    > BRPOP bikes:repairs 1
    (nil)
    (2.01s)
    ```

=== "Python"

    ```python
    res31 = r.rpush("bikes:repairs", "bike:1", "bike:2")
    print(res31)  # >>> 2

    res32 = r.brpop("bikes:repairs", timeout=1)
    print(res32)  # >>> ('bikes:repairs', 'bike:2')

    res33 = r.brpop("bikes:repairs", timeout=1)
    print(res33)  # >>> ('bikes:repairs', 'bike:1')

    res34 = r.brpop("bikes:repairs", timeout=1)
    print(res34)  # >>> None
    ```

블로킹 연산: 폴링 없이 생산자-소비자 패턴을 구현해야 할 때 BRPOP으로 타임아웃을 두고 요소 기다리기

이는 "`bikes:repairs` 리스트의 요소를 기다리되, 1초 뒤에도 사용할 수 있는 요소가 없으면 반환하라"는 뜻입니다.

타임아웃으로 0을 사용하면 요소를 영원히 기다릴 수 있습니다. 또한 리스트를 하나가 아니라 여러 개 지정해 동시에 여러 리스트를 기다리고, 첫 번째 리스트가 요소를 받으면 알림을 받을 수 있습니다.

[`BRPOP`](https://redis.io/docs/latest/commands/brpop/)에 관해 몇 가지 유의할 점은 다음과 같습니다.

1. 클라이언트는 순서대로 처리됩니다. 리스트를 기다리며 가장 먼저 블록된 클라이언트가 다른 클라이언트가 요소를 넣었을 때 가장 먼저 처리되고, 그다음도 마찬가지입니다.
2. 반환값이 [`RPOP`](https://redis.io/docs/latest/commands/rpop/)과 다릅니다. [`BRPOP`](https://redis.io/docs/latest/commands/brpop/)과 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/)은 여러 리스트의 요소를 기다리며 블록할 수 있으므로 키 이름도 포함하는 요소 두 개짜리 배열을 반환합니다.
3. 타임아웃에 도달하면 NULL을 반환합니다.

리스트와 블로킹 연산에 관해 더 알아 두어야 할 것이 있습니다. 다음 내용을 더 읽어 보기를 권합니다.

- [`LMOVE`](https://redis.io/docs/latest/commands/lmove/)를 사용하면 더 안전한 큐나 순환 큐를 만들 수 있습니다.
- 이 명령의 블로킹 변형인 [`BLMOVE`](https://redis.io/docs/latest/commands/blmove/)도 있습니다.

## 키의 자동 생성과 제거

지금까지의 예제에서는 요소를 넣기 전에 빈 리스트를 만들거나, 안에 요소가 없어진 빈 리스트를 제거할 필요가 없었습니다. 리스트가 비면 키를 삭제하고, 키가 없는데 예를 들어 [`LPUSH`](https://redis.io/docs/latest/commands/lpush/)로 요소를 추가하려고 하면 빈 리스트를 만드는 것은 Redis의 책임입니다.

이는 리스트에만 해당하지 않고 여러 요소로 구성된 모든 Redis 데이터 타입, 즉 스트림, 집합, 정렬 집합, 해시에 적용됩니다.

기본적으로 이 동작을 세 가지 규칙으로 요약할 수 있습니다.

1. 집합체 데이터 타입에 요소를 추가할 때 대상 키가 없으면, 요소를 추가하기 전에 빈 집합체 데이터 타입이 만들어집니다.
2. 집합체 데이터 타입에서 요소를 제거할 때 값이 비면 키가 자동으로 삭제됩니다. 스트림 데이터 타입만 이 규칙의 예외입니다.
3. 빈 키에 [`LLEN`](https://redis.io/docs/latest/commands/llen/)(리스트의 길이를 반환)같은 읽기 전용 명령이나 요소를 제거하는 쓰기 명령을 호출하면, 항상 키가 해당 명령이 기대하는 타입의 빈 집합체를 담고 있는 것과 같은 결과가 나옵니다.

규칙 1의 예:

=== "redis-cli"

    ```text
    > DEL new_bikes
    (integer) 0
    > LPUSH new_bikes bike:1 bike:2 bike:3
    (integer) 3
    ```

=== "Python"

    ```python
    res35 = r.delete("new_bikes")
    print(res35)  # >>> 0

    res36 = r.lpush("new_bikes", "bike:1", "bike:2", "bike:3")
    print(res36)  # >>> 3
    ```

자동 생성: 존재하지 않는 키에 넣으면 Redis가 자동으로 리스트를 만들어 초기화가 간단해집니다

그러나 키가 존재하면 잘못된 타입에 연산을 수행할 수 없습니다.

=== "redis-cli"

    ```text
    > DEL new_bikes
    (integer) 1
    > SET new_bikes bike:1
    OK
    > TYPE new_bikes
    string
    > LPUSH new_bikes bike:2 bike:3
    (error) WRONGTYPE Operation against a key holding the wrong kind of value
    ```

=== "Python"

    ```python
    res37 = r.set("new_bikes", "bike:1")
    print(res37)  # >>> True

    res38 = r.type("new_bikes")
    print(res38)  # >>> 'string'

    try:
        res39 = r.lpush("new_bikes", "bike:2", "bike:3")
        # >>> redis.exceptions.ResponseError:
        # >>> WRONGTYPE Operation against a key holding the wrong kind of value
    except redis.exceptions.ResponseError as e:
        print(e)
    ```

타입 안전성: 리스트가 아닌 키에 리스트 명령을 사용하려고 하면 Redis는 WRONGTYPE 오류를 반환해 잘못된 데이터 타입에 대한 연산을 막습니다

규칙 2의 예:

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > LPUSH bikes:repairs bike:1 bike:2 bike:3
    (integer) 3
    > EXISTS bikes:repairs
    (integer) 1
    > LPOP bikes:repairs
    "bike:3"
    > LPOP bikes:repairs
    "bike:2"
    > LPOP bikes:repairs
    "bike:1"
    > EXISTS bikes:repairs
    (integer) 0
    ```

=== "Python"

    ```python
    r.lpush("bikes:repairs", "bike:1", "bike:2", "bike:3")
    print(res36)  # >>> 3

    res40 = r.exists("bikes:repairs")
    print(res40)  # >>> 1

    res41 = r.lpop("bikes:repairs")
    print(res41)  # >>> 'bike:3'

    res42 = r.lpop("bikes:repairs")
    print(res42)  # >>> 'bike:2'

    res43 = r.lpop("bikes:repairs")
    print(res43)  # >>> 'bike:1'

    res44 = r.exists("bikes:repairs")
    print(res44)  # >>> False
    ```

자동 제거: 마지막 요소가 제거되면 Redis가 빈 리스트를 자동으로 삭제해 메모리를 해제합니다

모든 요소를 꺼낸 뒤에는 키가 더 이상 존재하지 않습니다.

규칙 3의 예:

=== "redis-cli"

    ```text
    > DEL bikes:repairs
    (integer) 1
    > LLEN bikes:repairs
    (integer) 0
    > LPOP bikes:repairs
    (nil)
    ```

=== "Python"

    ```python
    res45 = r.delete("bikes:repairs")
    print(res45)  # >>> 0

    res46 = r.llen("bikes:repairs")
    print(res46)  # >>> 0

    res47 = r.lpop("bikes:repairs")
    print(res47)  # >>> None
    ```

nil 처리: 존재하지 않는 키에 대한 읽기 전용 명령은 빈 리스트로 취급해 오류 대신 빈 결과(0 또는 nil)를 반환합니다

## 제한

Redis 리스트의 최대 길이는 요소 2^32 - 1(4,294,967,295)개입니다.

## 성능

리스트의 헤드나 테일에 접근하는 연산은 O(1)이므로 매우 효율적입니다. 그러나 리스트 안의 요소를 다루는 명령은 보통 O(n)입니다. [`LINDEX`](https://redis.io/docs/latest/commands/lindex/), [`LINSERT`](https://redis.io/docs/latest/commands/linsert/), [`LSET`](https://redis.io/docs/latest/commands/lset/) 등이 그 예입니다. 특히 큰 리스트를 다룰 때 이러한 명령을 주의해서 실행하세요.

## 대안

끝이 정해지지 않은 일련의 이벤트를 저장하고 처리해야 한다면 리스트 대신 [Redis 스트림](streams/index.md)을 고려하세요.

## 더 알아보기

- [Redis Lists Explained](https://www.youtube.com/watch?v=PB5SeOkkxQc)는 Redis 리스트를 짧고 포괄적으로 설명하는 동영상입니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 리스트를 자세히 다룹니다.
