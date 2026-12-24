<!-- 원문: https://redis.io/docs/latest/develop/data-types/streams/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 스트림

Redis 스트림 소개

??? note "스트림 명령 요약(명령 30개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=stream)

    - [`XACK`](https://redis.io/docs/latest/commands/xack/) (v5.0.0): 스트림의 소비자 그룹 멤버가 성공적으로 확인 응답한 메시지 수를 반환합니다.
    - [`XACKDEL`](https://redis.io/docs/latest/commands/xackdel/) (v8.2.0): 스트림 소비자 그룹의 메시지를 하나 또는 여러 개 확인 응답하고 삭제합니다.
    - [`XADD`](https://redis.io/docs/latest/commands/xadd/) (v5.0.0): 스트림에 새 메시지를 추가합니다. 키가 없으면 만듭니다.
    - [`XAUTOCLAIM`](https://redis.io/docs/latest/commands/xautoclaim/) (v6.2.0): 메시지가 소비자 그룹 멤버에게 전달된 것처럼 소비자 그룹에 있는 메시지들의 소유권을 변경하거나 획득합니다.
    - [`XCFGSET`](https://redis.io/docs/latest/commands/xcfgset/) (v8.6.0): 스트림의 IDMP 설정 매개변수를 설정합니다.
    - [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/) (v5.0.0): 메시지가 소비자 그룹 멤버에게 전달된 것처럼 소비자 그룹에 있는 메시지의 소유권을 변경하거나 획득합니다.
    - [`XDEL`](https://redis.io/docs/latest/commands/xdel/) (v5.0.0): 스트림에서 메시지를 제거한 뒤 그 수를 반환합니다.
    - [`XDELEX`](https://redis.io/docs/latest/commands/xdelex/) (v8.2.0): 스트림에서 항목을 하나 또는 여러 개 삭제합니다.
    - [`XGROUP`](https://redis.io/docs/latest/commands/xgroup/) (v5.0.0): 소비자 그룹 명령의 컨테이너입니다.
    - [`XGROUP CREATE`](https://redis.io/docs/latest/commands/xgroup-create/) (v5.0.0): 소비자 그룹을 만듭니다.
    - [`XGROUP CREATECONSUMER`](https://redis.io/docs/latest/commands/xgroup-createconsumer/) (v6.2.0): 소비자 그룹에 소비자를 만듭니다.
    - [`XGROUP DELCONSUMER`](https://redis.io/docs/latest/commands/xgroup-delconsumer/) (v5.0.0): 소비자 그룹에서 소비자를 삭제합니다.
    - [`XGROUP DESTROY`](https://redis.io/docs/latest/commands/xgroup-destroy/) (v5.0.0): 소비자 그룹을 제거합니다.
    - [`XGROUP HELP`](https://redis.io/docs/latest/commands/xgroup-help/) (v5.0.0): 여러 하위 명령에 관한 도움말을 반환합니다.
    - [`XGROUP SETID`](https://redis.io/docs/latest/commands/xgroup-setid/) (v5.0.0): 소비자 그룹의 마지막 전달 ID를 설정합니다.
    - [`XIDMPRECORD`](https://redis.io/docs/latest/commands/xidmprecord/) (v8.6.2): 기존 스트림 메시지에 IDMP 메타데이터를 설정하는 내부 명령입니다.
    - [`XINFO`](https://redis.io/docs/latest/commands/xinfo/) (v5.0.0): 스트림 검사 명령의 컨테이너입니다.
    - [`XINFO CONSUMERS`](https://redis.io/docs/latest/commands/xinfo-consumers/) (v5.0.0): 소비자 그룹에 있는 소비자 목록을 반환합니다.
    - [`XINFO GROUPS`](https://redis.io/docs/latest/commands/xinfo-groups/) (v5.0.0): 스트림의 소비자 그룹 목록을 반환합니다.
    - [`XINFO HELP`](https://redis.io/docs/latest/commands/xinfo-help/) (v5.0.0): 여러 하위 명령에 관한 도움말을 반환합니다.
    - [`XINFO STREAM`](https://redis.io/docs/latest/commands/xinfo-stream/) (v5.0.0): 스트림의 정보를 반환합니다.
    - [`XLEN`](https://redis.io/docs/latest/commands/xlen/) (v5.0.0): 스트림의 메시지 수를 반환합니다.
    - [`XNACK`](https://redis.io/docs/latest/commands/xnack/) (v8.8.0): 가져온 메시지를 확인 응답하지 않고 그룹의 PEL로 되돌려 다시 전달할 수 있게 합니다.
    - [`XPENDING`](https://redis.io/docs/latest/commands/xpending/) (v5.0.0): 스트림 소비자 그룹의 대기 항목 목록에서 정보와 항목을 반환합니다.
    - [`XRANGE`](https://redis.io/docs/latest/commands/xrange/) (v5.0.0): 스트림에서 ID 범위 안의 메시지를 반환합니다.
    - [`XREAD`](https://redis.io/docs/latest/commands/xread/) (v5.0.0): 여러 스트림에서 요청한 ID보다 큰 ID를 가진 메시지를 반환합니다. 없으면 메시지를 사용할 수 있을 때까지 블록합니다.
    - [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) (v5.0.0): 그룹의 소비자를 위해 스트림에서 새 메시지나 과거 메시지를 반환합니다. 없으면 메시지를 사용할 수 있을 때까지 블록합니다.
    - [`XREVRANGE`](https://redis.io/docs/latest/commands/xrevrange/) (v5.0.0): 스트림에서 ID 범위 안의 메시지를 역순으로 반환합니다.
    - [`XSETID`](https://redis.io/docs/latest/commands/xsetid/) (v5.0.0): 스트림 값을 복제하는 내부 명령입니다.
    - [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/) (v5.0.0): 스트림의 처음부터 메시지를 삭제합니다.

Redis 스트림은 추가 전용 로그처럼 동작하지만 일반적인 추가 전용 로그의 일부 한계를 극복하는 여러 연산도 구현하는 데이터 구조입니다. 여기에는 O(1) 시간의 임의 접근과 소비자 그룹 같은 복잡한 소비 전략이 포함됩니다.
스트림을 사용하여 이벤트를 실시간으로 기록하는 동시에 배포할 수 있습니다.
Redis 스트림 사용 사례의 예는 다음과 같습니다.

- 이벤트 소싱(예: 사용자 동작, 클릭 등 추적)
- 센서 모니터링(예: 현장 장치의 측정값)
- 알림(예: 각 사용자의 알림 기록을 별도 스트림에 저장)

Redis는 각 스트림 항목에 고유한 ID를 생성합니다.
이 ID를 사용하여 나중에 연결된 항목을 가져오거나 스트림에서 이후의 모든 항목을 읽고 처리할 수 있습니다. 이 ID는 시간과 관련되어 있으므로 여기에 표시된 ID는 직접 실행하는 Redis 인스턴스에서 보는 ID와 다를 수 있습니다.

Redis 스트림은 (스트림이 끝없이 커지는 것을 막기 위한) 여러 잘라내기 전략과 둘 이상의 소비 전략([`XREAD`](https://redis.io/docs/latest/commands/xread/), [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/), [`XRANGE`](https://redis.io/docs/latest/commands/xrange/) 참고)을 지원합니다. Redis 8.2부터 `XACKDEL`, `XDELEX`, `XADD`, `XTRIM` 명령은 스트림 연산이 여러 소비자 그룹과 상호작용하는 방식을 세밀하게 제어할 수 있게 하여, 여러 애플리케이션에 걸친 메시지 처리 조율을 단순하게 해 줍니다.

Redis 8.6부터 Redis 스트림은 최소 한 번 전달 패턴을 사용할 때 중복 항목을 방지하는 멱등 메시지 처리(최대 한 번 생산)를 지원합니다. 이 기능은 자동 중복 제거를 통해 신뢰할 수 있는 메시지 제출을 가능하게 합니다. 자세한 내용은 [멱등 메시지 처리](idempotency.md)를 참고하세요.

## 예제

- 선수들이 체크포인트를 통과하면 선수의 이름, 속도, 순위, 위치 ID가 포함된 스트림 항목을 선수별로 추가합니다.

=== "redis-cli"

    ```text
    > XADD race:france * rider Castilla speed 30.2 position 1 location_id 1
    "1692632086370-0"
    > XADD race:france * rider Norem speed 28.8 position 3 location_id 1
    "1692632094485-0"
    > XADD race:france * rider Prickett speed 29.7 position 2 location_id 1
    "1692632102976-0"
    ```

=== "Python"

    ```python
    res1 = r.xadd(
        "race:france",
        {"rider": "Castilla", "speed": 30.2, "position": 1, "location_id": 1},
    )
    print(res1)  # >>> 1692629576966-0

    res2 = r.xadd(
        "race:france",
        {"rider": "Norem", "speed": 28.8, "position": 3, "location_id": 1},
    )
    print(res2)  # >>> 1692629594113-0

    res3 = r.xadd(
        "race:france",
        {"rider": "Prickett", "speed": 29.7, "position": 2, "location_id": 1},
    )
    print(res3)  # >>> 1692629613374-0
    ```

기초: 자동 생성 ID로 XADD를 사용하여 스트림에 항목 추가하기(필드-값 쌍이 있는 새 항목을 만듭니다)

- ID `1692632086370-0`부터 스트림 항목 두 개를 읽습니다.

=== "redis-cli"

    ```text
    > XRANGE race:france 1692632086370-0 + COUNT 2
    1) 1) "1692632086370-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "30.2"
          5) "position"
          6) "1"
          7) "location_id"
          8) "1"
    2) 1) "1692632094485-0"
       2) 1) "rider"
          2) "Norem"
          3) "speed"
          4) "28.8"
          5) "position"
          6) "3"
          7) "location_id"
          8) "1"
    ```

=== "Python"

    ```python
    res4 = r.xrange("race:france", "1691765278160-0", "+", 2)
    print(
        res4
    )  # >>> [
    #   ('1692629576966-0',
    #       {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #   ),
    #   ('1692629594113-0',
    #       {'rider': 'Norem', 'speed': '28.8', 'position': '3', 'location_id': '1'}
    #   )
    # ]
    ```

기초: 과거 데이터에 접근해야 할 때 XRANGE로 ID 범위 안의 스트림 항목 가져오기

- 스트림의 끝에서부터 새 스트림 항목을 최대 100개 읽고, 기록되는 항목이 없으면 최대 300ms 동안 블로킹합니다.

=== "redis-cli"

    ```text
    > XREAD COUNT 100 BLOCK 300 STREAMS race:france $
    (nil)
    ```

=== "Python"

    ```python
    res5 = r.xread(streams={"race:france": 0}, count=100, block=300)
    print(
        res5
    )
    # >>> [
    #   ['race:france',
    #       [('1692629576966-0',
    #           {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #       ),
    #       ('1692629594113-0',
    #           {'rider': 'Norem', 'speed': '28.8', 'position': '3', 'location_id': '1'}
    #       ),
    #       ('1692629613374-0',
    #           {'rider': 'Prickett', 'speed': '29.7', 'position': '2', 'location_id': '1'}
    #       )]
    # ]
    # ]
    ```

메시지가 도착하는 대로 소비해야 할 때 XREAD에 BLOCK을 사용하여 새 항목 기다리기

## 성능

스트림에 항목을 추가하는 작업은 O(1)입니다.
단일 항목에 접근하는 작업은 O(n)이며, 여기서 *n*은 ID의 길이입니다.
스트림 ID는 보통 짧고 길이가 고정되어 있으므로 사실상 상수 시간 조회가 됩니다.
그 이유는 스트림이 [기수 트리](https://en.wikipedia.org/wiki/Radix_tree)로 구현되어 있기 때문입니다.

간단히 말해 Redis 스트림은 매우 효율적인 삽입과 읽기를 제공합니다.
자세한 내용은 각 명령의 시간 복잡도를 참고하세요.

## 스트림 기본 사항

스트림은 추가 전용 데이터 구조입니다. 기본 쓰기 명령인 [`XADD`](https://redis.io/docs/latest/commands/xadd/)는 지정한 스트림에 새 항목을 추가합니다.

각 스트림 항목은 딕셔너리나 Redis 해시와 비슷하게 하나 이상의 필드-값 쌍으로 구성됩니다.

=== "redis-cli"

    ```text
    > XADD race:france * rider Castilla speed 29.9 position 1 location_id 2
    "1692632147973-0"
    ```

=== "Python"

    ```python
    res6 = r.xadd(
        "race:france",
        {"rider": "Castilla", "speed": 29.9, "position": 1, "location_id": 2},
    )
    print(res6)  # >>> 1692629676124-0
    ```

기초: XADD로 여러 필드-값 쌍이 있는 단일 항목을 스트림에 추가하기

위의 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령 호출은 자동 생성된 항목 ID를 사용하여 `race:france` 키의 스트림에 `rider: Castilla, speed: 29.9, position: 1, location_id: 2` 항목을 추가합니다. 이 ID는 명령이 반환한 것으로, 구체적으로는 `1692632147973-0`입니다. 첫 번째 인수로 키 이름 `race:france`를 받고, 두 번째 인수는 스트림 안의 모든 항목을 식별하는 항목 ID입니다. 하지만 이 경우에는 서버가 새 ID를 생성하기를 원하므로 `*`를 전달했습니다. 새 ID는 모두 단조 증가합니다. 더 간단히 말하면 새로 추가되는 모든 항목은 과거의 모든 항목보다 큰 ID를 갖습니다. 서버의 ID 자동 생성은 거의 언제나 원하는 동작이며, ID를 명시적으로 지정할 이유는 매우 드뭅니다. 이에 대해서는 나중에 더 이야기하겠습니다. 각 스트림 항목에 ID가 있다는 점은 로그 파일과의 또 다른 유사점입니다. 로그 파일에서는 줄 번호나 파일 안의 바이트 오프셋을 사용하여 특정 항목을 식별할 수 있습니다. [`XADD`](https://redis.io/docs/latest/commands/xadd/) 예제로 돌아가면, 키 이름과 ID 다음의 인수는 스트림 항목을 구성하는 필드-값 쌍입니다.

[`XLEN`](https://redis.io/docs/latest/commands/xlen/) 명령을 사용하면 스트림 안의 항목 수를 알 수 있습니다.

=== "redis-cli"

    ```text
    > XLEN race:france
    (integer) 4
    ```

=== "Python"

    ```python
    res7 = r.xlen("race:france")
    print(res7)  # >>> 4
    ```

기초: XLEN으로 스트림의 전체 항목 수 구하기

### 항목 ID

[`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령이 반환하며 주어진 스트림 안의 각 항목을 유일하게 식별하는 항목 ID는 두 부분으로 구성됩니다.

```
<millisecondsTime>-<sequenceNumber>
```

밀리초 시간 부분은 실제로 스트림 ID를 생성하는 로컬 Redis 노드의 로컬 시간입니다. 하지만 현재 밀리초 시간이 이전 항목의 시간보다 작으면 이전 항목의 시간을 대신 사용하므로, 시계가 뒤로 가더라도 ID가 단조 증가한다는 속성은 유지됩니다. 시퀀스 번호는 같은 밀리초에 만들어진 항목에 사용합니다. 시퀀스 번호는 64비트 너비이므로 실질적으로 같은 밀리초 안에 생성할 수 있는 항목 수에는 제한이 없습니다.

이런 ID의 형식은 처음에는 이상해 보일 수 있으며, 왜 시간이 ID의 일부인지 궁금할 수 있습니다. 그 이유는 Redis 스트림이 ID에 의한 범위 쿼리를 지원하기 때문입니다. ID가 항목이 생성된 시간과 관련되어 있으므로 사실상 추가 비용 없이 시간 범위를 쿼리할 수 있습니다. 곧 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/) 명령을 다루면서 이를 살펴보겠습니다.

어떤 이유로 시간과 관련되지 않고 다른 외부 시스템 ID와 연결된 증가하는 ID가 필요하다면, 앞에서 언급했듯이 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령은 자동 생성을 일으키는 `*` 와일드카드 ID 대신 명시적 ID를 받을 수 있습니다. 예를 들면 다음과 같습니다.

=== "redis-cli"

    ```text
    > XADD race:usa 0-1 racer Castilla
    0-1
    > XADD race:usa 0-2 racer Norem
    0-2
    ```

=== "Python"

    ```python
    res8 = r.xadd("race:usa", {"racer": "Castilla"}, id="0-1")
    print(res8)  # >>> 0-1

    res9 = r.xadd("race:usa", {"racer": "Norem"}, id="0-2")
    print(res9)  # >>> 0-2
    ```

외부 시스템 ID를 사용해야 할 때 자동 생성 ID 대신 명시적 스트림 항목 ID 지정하기

이 경우 최소 ID는 0-1이며, 명령은 이전 ID보다 작거나 같은 ID를 받지 않는다는 점에 유의하세요.

=== "redis-cli"

    ```text
    > XADD race:usa 0-1 racer Prickett
    (error) ERR The ID specified in XADD is equal or smaller than the target stream top item
    ```

=== "Python"

    ```python
    try:
        res10 = r.xadd("race:usa", {"racer": "Prickett"}, id="0-1")
        print(res10)  # >>> 0-1
    except redis.exceptions.ResponseError as e:
        print(e)  # >>> WRONGID
    ```

ID 검증 이해하기 - XADD는 단조 증가하지 않는 ID를 거부합니다

Redis 7 이상을 실행한다면 밀리초 부분만으로 구성된 명시적 ID를 제공할 수도 있습니다. 이 경우 ID의 시퀀스 부분은 자동으로 생성됩니다. 이렇게 하려면 아래 구문을 사용합니다.

=== "redis-cli"

    ```text
    > XADD race:usa 0-* racer Prickett
    0-3
    ```

=== "Python"

    ```python
    # Not yet implemented
    ```

XADD에 부분 명시적 ID를 사용하여 밀리초를 지정하고 시퀀스 번호는 Redis가 자동 생성하게 하기

## 스트림에서 데이터 가져오기

이제 [`XADD`](https://redis.io/docs/latest/commands/xadd/)로 스트림에 항목을 추가할 수 있게 되었습니다. 하지만 스트림에 데이터를 추가하는 방법은 꽤 명확한 반면, 데이터를 추출하기 위해 스트림을 쿼리하는 방법은 그리 명확하지 않습니다. 로그 파일의 비유를 이어 가면, 한 가지 분명한 방법은 Unix 명령 `tail -f`로 흔히 하는 일을 흉내 내는 것입니다. 즉 스트림에 추가되는 새 메시지를 받기 위해 수신 대기를 시작할 수 있습니다. 주어진 요소가 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/) 같은 *팝 방식 연산*에서 블로킹 중인 단일 클라이언트에 도달하는 Redis의 블로킹 리스트 연산과 달리, 스트림에서는 (여러 `tail -f` 프로세스가 로그에 추가되는 내용을 볼 수 있는 것처럼) 여러 소비자가 스트림에 추가된 새 메시지를 보기를 원한다는 점에 유의하세요. 전통적인 용어로 말하면 스트림이 메시지를 여러 클라이언트에 *팬아웃*할 수 있기를 원합니다.

하지만 이는 가능한 접근 방식 중 하나일 뿐입니다. 스트림을 메시징 시스템이 아니라 *시계열 저장소*라는 전혀 다른 방식으로 볼 수도 있습니다. 이 경우 추가되는 새 메시지를 받는 것도 유용하겠지만, 또 다른 자연스러운 쿼리 방식은 시간 범위로 메시지를 가져오거나, 커서를 사용해 메시지를 반복하며 전체 이력을 점진적으로 확인하는 것입니다. 이는 분명히 또 하나의 유용한 접근 방식입니다.

마지막으로 소비자의 관점에서 스트림을 보면 또 다른 방식으로 접근하고 싶을 수 있습니다. 즉 메시지를 처리하는 여러 소비자에게 분할할 수 있는 메시지 스트림으로 보아, 소비자 그룹이 단일 스트림에 도착하는 메시지의 일부만 볼 수 있게 하는 것입니다. 이렇게 하면 단일 소비자가 모든 메시지를 처리할 필요 없이 여러 소비자에 걸쳐 메시지 처리를 확장할 수 있습니다. 각 소비자는 처리할 서로 다른 메시지를 받게 됩니다. 이것은 기본적으로 Kafka (TM)가 소비자 그룹으로 하는 일입니다. 소비자 그룹을 통해 메시지를 읽는 것은 Redis 스트림에서 읽는 또 하나의 흥미로운 방식입니다.

Redis 스트림은 위에서 설명한 세 가지 쿼리 방식을 모두 서로 다른 명령으로 지원합니다. 다음 섹션에서는 가장 간단하고 직접적인 범위 쿼리부터 시작하여 모두 살펴보겠습니다.

### 범위로 쿼리하기: XRANGE와 XREVRANGE

범위로 스트림을 쿼리하려면 *start*와 *end* 두 개의 ID만 지정하면 됩니다. 반환되는 범위에는 start나 end를 ID로 가진 요소도 포함되므로 범위는 양 끝을 포함합니다. 두 특수 ID `-`와 `+`는 각각 가능한 가장 작은 ID와 가장 큰 ID를 뜻합니다.

=== "redis-cli"

    ```text
    > XRANGE race:france - +
    1) 1) "1692632086370-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "30.2"
          5) "position"
          6) "1"
          7) "location_id"
          8) "1"
    2) 1) "1692632094485-0"
       2) 1) "rider"
          2) "Norem"
          3) "speed"
          4) "28.8"
          5) "position"
          6) "3"
          7) "location_id"
          8) "1"
    3) 1) "1692632102976-0"
       2) 1) "rider"
          2) "Prickett"
          3) "speed"
          4) "29.7"
          5) "position"
          6) "2"
          7) "location_id"
          8) "1"
    4) 1) "1692632147973-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "29.9"
          5) "position"
          6) "1"
          7) "location_id"
          8) "2"
    ```

=== "Python"

    ```python
    res11 = r.xrange("race:france", "-", "+")
    print(
        res11
    )
    # >>> [
    #   ('1692629576966-0',
    #       {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #   ),
    #   ('1692629594113-0',
    #       {'rider': 'Norem', 'speed': '28.8', 'position': '3', 'location_id': '1'}
    #   ),
    #   ('1692629613374-0',
    #       {'rider': 'Prickett', 'speed': '29.7', 'position': '2', 'location_id': '1'}
    #   ),
    #   ('1692629676124-0',
    #       {'rider': 'Castilla', 'speed': '29.9', 'position': '1', 'location_id': '2'}
    #   )
    # ]
    ```

기초: 특수 ID -와 +를 사용하는 XRANGE로 스트림의 모든 항목 가져오기

반환되는 각 항목은 ID와 필드-값 쌍 목록이라는 두 항목의 배열입니다. 앞에서 항목 ID가 시간과 관련이 있다고 말했습니다. `-` 문자 왼쪽 부분이 스트림 항목을 만든 로컬 노드의, 항목이 만들어진 순간의 Unix 시간(밀리초)이기 때문입니다(다만 스트림은 완전히 지정된 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령으로 복제되므로 복제본은 마스터와 같은 ID를 갖습니다). 이는 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)로 시간 범위를 쿼리할 수 있다는 뜻입니다. 그런데 이를 위해 ID의 시퀀스 부분을 생략하고 싶을 수 있습니다. 생략하면 범위의 시작에서는 0으로, 끝에서는 사용 가능한 최대 시퀀스 번호로 간주됩니다. 이렇게 하면 밀리초 Unix 시간 두 개만으로 쿼리하여 그 시간 범위에 생성된 모든 항목을 양 끝을 포함하여 얻을 수 있습니다. 예를 들어 2밀리초 기간을 쿼리하려면 다음과 같이 할 수 있습니다.

=== "redis-cli"

    ```text
    > XRANGE race:france 1692632086369 1692632086371
    1) 1) "1692632086370-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "30.2"
          5) "position"
          6) "1"
          7) "location_id"
          8) "1"
    ```

=== "Python"

    ```python
    res12 = r.xrange("race:france", 1692629576965, 1692629576967)
    print(
        res12
    )
    # >>> [
    #       ('1692629576966-0',
    #           {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #       )
    # ]
    ```

전체 ID 대신 밀리초 타임스탬프를 사용하여 시간 범위로 스트림 항목 쿼리하기

이 범위에는 항목이 하나뿐입니다. 하지만 실제 데이터셋에서는 몇 시간 범위를 쿼리할 수도 있고, 단 2밀리초에 많은 항목이 있을 수도 있어서 반환되는 결과가 매우 클 수 있습니다. 이런 이유로 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)는 끝에 선택적인 **COUNT** 옵션을 지원합니다. 개수를 지정하면 처음 *N*개 항목만 가져올 수 있습니다. 더 필요하면 마지막으로 반환된 ID를 가져와 시퀀스 부분을 1 증가시켜 다시 쿼리할 수 있습니다. 다음 예제에서 살펴보겠습니다. 스트림 `race:france`에 항목 4개가 채워져 있다고 가정합니다. 명령마다 2개 항목을 가져오는 반복을 시작하기 위해 전체 범위에 개수 2를 지정하여 시작합니다.

=== "redis-cli"

    ```text
    > XRANGE race:france - + COUNT 2
    1) 1) "1692632086370-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "30.2"
          5) "position"
          6) "1"
          7) "location_id"
          8) "1"
    2) 1) "1692632094485-0"
       2) 1) "rider"
          2) "Norem"
          3) "speed"
          4) "28.8"
          5) "position"
          6) "3"
          7) "location_id"
          8) "1"
    ```

=== "Python"

    ```python
    res13 = r.xrange("race:france", "-", "+", 2)
    print(
        res13
    )
    # >>> [
    #   ('1692629576966-0',
    #       {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #   ),
    #   ('1692629594113-0',
    #       {'rider': 'Norem', 'speed': '28.8', 'position': '3', 'location_id': '1'}
    #   )
    # ]
    ```

실용 패턴: XRANGE에 COUNT를 사용하여 스트림 항목을 페이지로 나누어 일괄로 결과 가져오기

다음 두 항목으로 반복을 계속하려면 마지막으로 반환된 ID인 `1692632094485-0`을 가져와 접두사 `(`를 붙입니다. 그 결과로 만들어진 배타적 범위 구간, 이 경우 `(1692632094485-0`을 다음 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/) 호출의 새 *start* 인수로 사용할 수 있습니다.

=== "redis-cli"

    ```text
    > XRANGE race:france (1692632094485-0 + COUNT 2
    1) 1) "1692632102976-0"
       2) 1) "rider"
          2) "Prickett"
          3) "speed"
          4) "29.7"
          5) "position"
          6) "2"
          7) "location_id"
          8) "1"
    2) 1) "1692632147973-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "29.9"
          5) "position"
          6) "1"
          7) "location_id"
          8) "2"
    ```

=== "Python"

    ```python
    res14 = r.xrange("race:france", "(1692629594113-0", "+", 2)
    print(
        res14
    )
    # >>> [
    #   ('1692629613374-0',
    #       {'rider': 'Prickett', 'speed': '29.7', 'position': '2', 'location_id': '1'}
    #   ),
    #   ('1692629676124-0',
    #       {'rider': 'Castilla', 'speed': '29.9', 'position': '1', 'location_id': '2'}
    #   )
    # ]
    ```

실용 패턴: 마지막으로 가져온 항목을 건너뛰도록 ( 접두사의 배타적 범위 구문을 사용하여 페이지 나누기 계속하기

이제 항목이 4개뿐인 스트림에서 항목 4개를 가져왔으므로 더 가져오려고 하면 빈 배열을 받습니다.

=== "redis-cli"

    ```text
    > XRANGE race:france (1692632147973-0 + COUNT 2
    (empty array)
    ```

=== "Python"

    ```python
    res15 = r.xrange("race:france", "(1692629676124-0", "+", 2)
    print(res15)  # >>> []
    ```

실용 패턴: 페이지 나누기가 스트림 끝에 도달했을 때 빈 결과 처리하기

[`XRANGE`](https://redis.io/docs/latest/commands/xrange/)의 복잡도는 탐색에 *O(log(N))*이고 M개의 요소를 반환하는 데 *O(M)*이므로, 개수가 작으면 명령의 시간 복잡도는 로그가 됩니다. 이는 반복의 각 단계가 빠르다는 뜻입니다. 따라서 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)는 사실상의 *스트림 이터레이터*이기도 하며 **XSCAN** 명령이 필요하지 않습니다.

[`XREVRANGE`](https://redis.io/docs/latest/commands/xrevrange/) 명령은 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)와 같지만 요소를 반대 순서로 반환합니다. 따라서 [`XREVRANGE`](https://redis.io/docs/latest/commands/xrevrange/)의 실용적인 용도는 스트림의 마지막 항목을 확인하는 것입니다.

=== "redis-cli"

    ```text
    > XREVRANGE race:france + - COUNT 1
    1) 1) "1692632147973-0"
       2) 1) "rider"
          2) "Castilla"
          3) "speed"
          4) "29.9"
          5) "position"
          6) "1"
          7) "location_id"
          8) "2"
    ```

=== "Python"

    ```python
    res16 = r.xrevrange("race:france", "+", "-", 1)
    print(
        res16
    )
    # >>> [
    #       ('1692629676124-0',
    #           {'rider': 'Castilla', 'speed': '29.9', 'position': '1', 'location_id': '2'}
    #       )
    # ]
    ```

기초: 가장 최근 항목이 먼저 필요할 때 XREVRANGE로 스트림 항목을 역순으로 가져오기

[`XREVRANGE`](https://redis.io/docs/latest/commands/xrevrange/) 명령은 *start*와 *stop* 인수를 반대 순서로 받는다는 점에 유의하세요.

## XREAD로 새 항목 수신 대기하기

스트림에서 범위로 항목에 접근하려는 것이 아니라면 보통 원하는 것은 스트림에 도착하는 새 항목을 *구독*하는 것입니다. 이 개념은 채널을 구독하는 Redis Pub/Sub이나, 키에 가져올 새 요소가 생기기를 기다리는 Redis 블로킹 리스트와 관련 있어 보일 수 있습니다. 하지만 스트림을 소비하는 방식에는 근본적인 차이가 있습니다.

1. 스트림에는 데이터를 기다리는 클라이언트(소비자)가 여럿 있을 수 있습니다. 기본적으로 모든 새 항목은 주어진 스트림에서 데이터를 기다리는 *모든 소비자*에게 전달됩니다. 이 동작은 각 소비자가 다른 요소를 받는 블로킹 리스트와 다릅니다. 하지만 여러 소비자에게 *팬아웃*할 수 있다는 점은 Pub/Sub과 비슷합니다.
2. Pub/Sub에서 메시지는 *보내고 잊는* 방식이며 어차피 저장되지 않고, 블로킹 리스트에서는 클라이언트가 메시지를 받으면 리스트에서 *팝*(사실상 제거)됩니다. 반면 스트림은 근본적으로 다르게 동작합니다. 모든 메시지는 (사용자가 명시적으로 항목 삭제를 요청하지 않는 한) 스트림에 무기한 추가됩니다. 각 소비자는 마지막으로 받은 메시지의 ID를 기억하여 자신의 관점에서 무엇이 새 메시지인지 알 수 있습니다.
3. 스트림 소비자 그룹은 Pub/Sub이나 블로킹 리스트로는 달성할 수 없는 수준의 제어를 제공합니다. 같은 스트림에 대한 여러 그룹, 처리된 항목의 명시적 확인 응답, 대기 중인 항목을 살펴보는 기능, 처리되지 않은 메시지의 소유권 가져오기, 그리고 자신의 비공개 과거 메시지 이력만 볼 수 있는 각 클라이언트에 대한 일관된 이력 가시성을 제공합니다.

스트림에 도착하는 새 메시지를 수신 대기하는 기능을 제공하는 명령은 [`XREAD`](https://redis.io/docs/latest/commands/xread/)입니다. [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)보다 조금 더 복잡하므로 간단한 형식부터 보여 주고 나중에 전체 명령 구성을 설명하겠습니다.

=== "redis-cli"

    ```text
    > XREAD COUNT 2 STREAMS race:france 0
    1) 1) "race:france"
       2) 1) 1) "1692632086370-0"
             2) 1) "rider"
                2) "Castilla"
                3) "speed"
                4) "30.2"
                5) "position"
                6) "1"
                7) "location_id"
                8) "1"
          2) 1) "1692632094485-0"
             2) 1) "rider"
                2) "Norem"
                3) "speed"
                4) "28.8"
                5) "position"
                6) "3"
                7) "location_id"
                8) "1"
    ```

=== "Python"

    ```python
    res17 = r.xread(streams={"race:france": 0}, count=2)
    print(
        res17
    )
    # >>> [
    #       ['race:france', [
    #       ('1692629576966-0',
    #           {'rider': 'Castilla', 'speed': '30.2', 'position': '1', 'location_id': '1'}
    #       ),
    #       ('1692629594113-0',
    #           {'rider': 'Norem', 'speed': '28.8', 'position': '3', 'location_id': '1'}
    #       )
    #       ]
    #       ]
    #   ]
    ```

기초: XREAD로 특정 ID부터 스트림의 항목 읽기(논블로킹 형식)

위는 [`XREAD`](https://redis.io/docs/latest/commands/xread/)의 논블로킹 형식입니다. **COUNT** 옵션은 필수가 아니라는 점에 유의하세요. 사실 이 명령의 유일한 필수 옵션은 **STREAMS** 옵션입니다. 이 옵션은 키 목록과 함께 호출하는 소비자가 각 스트림에서 이미 본 최대 ID를 지정하며, 명령은 지정한 ID보다 큰 ID를 가진 메시지만 클라이언트에 제공합니다.

위 명령에서 `STREAMS race:france 0`이라고 썼으므로 스트림 `race:france`에서 ID가 `0-0`보다 큰 모든 메시지를 원하는 것입니다. 위 예제에서 볼 수 있듯이 명령은 키 이름을 반환합니다. 여러 스트림에서 동시에 읽기 위해 둘 이상의 키로 이 명령을 호출할 수 있기 때문입니다. 예를 들어 `STREAMS race:france race:italy 0 0`이라고 쓸 수 있습니다. **STREAMS** 옵션 뒤에는 키 이름을 먼저 제공하고 그다음에 ID를 제공해야 한다는 점에 유의하세요. 이런 이유로 **STREAMS** 옵션은 항상 마지막 옵션이어야 합니다.
다른 옵션은 모두 **STREAMS** 옵션 앞에 와야 합니다.

[`XREAD`](https://redis.io/docs/latest/commands/xread/)가 여러 스트림에 한 번에 접근할 수 있고, 가지고 있는 마지막 ID를 지정하여 더 새로운 메시지만 가져올 수 있다는 점을 제외하면, 이 간단한 형식에서 명령은 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)와 크게 다르지 않습니다. 하지만 흥미로운 점은 **BLOCK** 인수를 지정하여 [`XREAD`](https://redis.io/docs/latest/commands/xread/)를 쉽게 *블로킹 명령*으로 바꿀 수 있다는 것입니다.

```
> XREAD BLOCK 0 STREAMS race:france $
```

위 예제에서는 **COUNT**를 제거한 것 외에 타임아웃이 0밀리초(타임아웃 없음을 뜻함)인 새 **BLOCK** 옵션을 지정했습니다. 또한 스트림 `race:france`에 일반 ID 대신 특수 ID `$`를 전달했습니다. 이 특수 ID는 [`XREAD`](https://redis.io/docs/latest/commands/xread/)가 스트림 `race:france`에 이미 저장된 최대 ID를 마지막 ID로 사용해야 한다는 뜻이며, 따라서 수신 대기를 시작한 시점부터 *새* 메시지만 받습니다. 이는 어떤 면에서 Unix 명령 `tail -f`와 비슷합니다.

**BLOCK** 옵션을 사용할 때 꼭 특수 ID `$`를 사용해야 하는 것은 아니라는 점에 유의하세요. 유효한 ID는 무엇이든 사용할 수 있습니다. 명령이 블로킹하지 않고 요청을 즉시 처리할 수 있으면 그렇게 하고, 그렇지 않으면 블로킹합니다. 보통 새 항목부터 스트림을 소비하려면 ID `$`로 시작하고, 그다음에는 마지막으로 받은 메시지의 ID를 사용하여 다음 호출을 하는 식으로 이어 갑니다.

[`XREAD`](https://redis.io/docs/latest/commands/xread/)의 블로킹 형식은 여러 키 이름을 지정하기만 하면 여러 스트림을 수신 대기할 수도 있습니다. 지정한 해당 ID보다 큰 요소가 있는 스트림이 하나 이상 있어서 요청을 동기적으로 처리할 수 있으면 결과를 반환합니다. 그렇지 않으면 명령은 블로킹하고, (지정한 ID에 따라) 새 데이터를 받는 첫 번째 스트림의 항목을 반환합니다.

블로킹 리스트 연산과 마찬가지로 블로킹 스트림 읽기는 의미 체계가 FIFO 방식이므로 데이터를 기다리는 클라이언트의 관점에서 *공정*합니다. 주어진 스트림에 대해 처음 블로킹한 클라이언트가 새 항목을 사용할 수 있을 때 가장 먼저 블로킹에서 풀립니다.

[`XREAD`](https://redis.io/docs/latest/commands/xread/)에는 **COUNT**와 **BLOCK** 외에 다른 옵션이 없으므로, 소비자를 하나 이상의 스트림에 연결한다는 특정 목적을 가진 꽤 기본적인 명령입니다. 스트림을 소비하는 더 강력한 기능은 소비자 그룹 API로 사용할 수 있습니다. 다만 소비자 그룹을 통한 읽기는 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)이라는 다른 명령으로 구현되어 있으며, 이 가이드의 다음 섹션에서 다룹니다.

## 소비자 그룹 {#consumer-groups}

같은 스트림을 여러 클라이언트에서 소비하는 것이 목표라면 [`XREAD`](https://redis.io/docs/latest/commands/xread/)가 이미 N개의 클라이언트로 *팬아웃*하는 방법을 제공하며, 읽기 확장성을 높이기 위해 복제본을 사용할 수도 있습니다. 하지만 어떤 문제에서는 같은 메시지 스트림을 많은 클라이언트에 제공하는 것이 아니라, 같은 스트림에서 메시지의 *서로 다른 부분 집합*을 많은 클라이언트에 제공하려고 합니다. 이것이 유용한 명확한 사례는 처리가 느린 메시지입니다. 스트림의 서로 다른 부분을 받는 N개의 워커를 둘 수 있으면, 더 많은 작업을 할 준비가 된 워커들에게 서로 다른 메시지를 라우팅하여 메시지 처리를 확장할 수 있습니다.

실제로 소비자 C1, C2, C3 세 개와 메시지 1, 2, 3, 4, 5, 6, 7이 들어 있는 스트림이 있다고 하면, 다음 그림처럼 메시지를 제공하려는 것입니다.

```
1 -> C1
2 -> C2
3 -> C3
4 -> C1
5 -> C2
6 -> C3
7 -> C1
```

이를 위해 Redis는 *소비자 그룹*이라는 개념을 사용합니다. 구현 관점에서 Redis 소비자 그룹은 Kafka (TM) 소비자 그룹과 아무 관련이 없다는 점을 이해하는 것이 매우 중요합니다. 하지만 기능이 비슷하고 Kafka (TM)가 이 아이디어를 처음 널리 알렸으므로 그 용어를 유지하기로 했습니다.

소비자 그룹은 스트림에서 데이터를 가져와 실제로 여러 소비자에게 제공하는 *유사 소비자*와 같으며, 다음과 같은 보장을 제공합니다.

1. 각 메시지는 서로 다른 소비자에게 제공되므로 같은 메시지가 여러 소비자에게 전달되는 일은 없습니다.
2. 소비자는 소비자 그룹 안에서 이름으로 식별됩니다. 이름은 소비자를 구현하는 클라이언트가 선택해야 하는, 대소문자를 구분하는 문자열입니다. 이는 연결이 끊긴 후에도 클라이언트가 다시 같은 소비자라고 주장하므로 스트림 소비자 그룹이 모든 상태를 유지한다는 뜻입니다. 하지만 고유한 식별자를 제공하는 것은 클라이언트의 책임이라는 뜻이기도 합니다.
3. 각 소비자 그룹에는 *아직 소비되지 않은 첫 번째 ID*라는 개념이 있어서, 소비자가 새 메시지를 요청하면 이전에 전달되지 않은 메시지만 제공할 수 있습니다.
4. 다만 메시지를 소비하려면 특정 명령을 사용한 명시적 확인 응답이 필요합니다. Redis는 확인 응답을 '이 메시지가 올바르게 처리되었으므로 소비자 그룹에서 제거할 수 있다'로 해석합니다.
5. 소비자 그룹은 현재 대기 중인 모든 메시지, 즉 소비자 그룹의 어떤 소비자에게 전달되었지만 아직 처리된 것으로 확인 응답되지 않은 메시지를 추적합니다. 이 기능 덕분에 스트림의 메시지 이력에 접근할 때 각 소비자는 *자신에게 전달된 메시지만 보게 됩니다*.

어떤 면에서 소비자 그룹은 스트림에 대한 *일정량의 상태*로 생각할 수 있습니다.

```
+----------------------------------------+
| consumer_group_name: mygroup           |
| consumer_group_stream: somekey         |
| last_delivered_id: 1292309234234-92    |
|                                        |
| consumers:                             |
|    "consumer-1" with pending messages  |
|       1292309234234-4                  |
|       1292309234232-8                  |
|    "consumer-42" with pending messages |
|       ... (and so forth)               |
+----------------------------------------+
```

이런 관점에서 보면 소비자 그룹이 무엇을 할 수 있는지, 어떻게 소비자에게 대기 중인 메시지 이력만 제공할 수 있는지, 새 메시지를 요청하는 소비자가 어떻게 `last_delivered_id`보다 큰 메시지 ID만 받게 되는지를 아주 쉽게 이해할 수 있습니다. 동시에 소비자 그룹을 Redis 스트림의 보조 데이터 구조로 보면, 단일 스트림에 소비자 집합이 서로 다른 여러 소비자 그룹이 있을 수 있음이 분명합니다. 사실 같은 스트림에서 [`XREAD`](https://redis.io/docs/latest/commands/xread/)로 소비자 그룹 없이 읽는 클라이언트와 서로 다른 소비자 그룹에서 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)으로 읽는 클라이언트가 함께 있을 수도 있습니다.

이제 기본적인 소비자 그룹 명령을 자세히 살펴볼 차례입니다. 다음과 같습니다.

- [`XGROUP`](https://redis.io/docs/latest/commands/xgroup/)은 소비자 그룹을 만들고, 제거하고, 관리하는 데 사용합니다.
- [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)은 소비자 그룹을 통해 스트림에서 읽는 데 사용합니다.
- [`XACK`](https://redis.io/docs/latest/commands/xack/)은 소비자가 대기 중인 메시지를 올바르게 처리된 것으로 표시할 수 있게 하는 명령입니다.
- [`XNACK`](https://redis.io/docs/latest/commands/xnack/)은 소비자가 대기 중인 메시지를 확인 응답하지 않고 그룹에 다시 풀어 주어, 다른 소비자에게 즉시 재전달될 수 있게 하는 명령입니다.
- [`XACKDEL`](https://redis.io/docs/latest/commands/xackdel/)은 소비자 그룹 참조에 대한 향상된 제어와 함께 확인 응답과 삭제를 하나의 원자적 연산으로 결합합니다.

## 소비자 그룹 만들기

스트림 타입의 키 `race:france`가 이미 있다고 가정하면, 소비자 그룹을 만들기 위해 다음과 같이 하면 됩니다.

=== "redis-cli"

    ```text
    > XGROUP CREATE race:france france_riders $
    OK
    ```

=== "Python"

    ```python
    res18 = r.xgroup_create("race:france", "france_riders", "$")
    print(res18)  # >>> True
    ```

기초: 메시지를 조율하여 소비할 수 있도록 XGROUP CREATE로 스트림의 소비자 그룹 만들기

위 명령에서 볼 수 있듯이 소비자 그룹을 만들 때는 ID를 지정해야 하며, 예제에서는 `$`입니다. 소비자 그룹은 다른 상태와 함께, 첫 번째 소비자가 연결될 때 다음에 어떤 메시지를 제공할지, 즉 그룹이 막 만들어졌을 때 *마지막 메시지 ID*가 무엇이었는지 알아야 하기 때문에 이것이 필요합니다. 예제처럼 `$`를 제공하면 지금부터 스트림에 도착하는 새 메시지만 그룹의 소비자에게 제공됩니다. 대신 `0`을 지정하면 소비자 그룹은 스트림 이력의 *모든* 메시지를 처음부터 소비합니다. 물론 다른 유효한 ID를 지정할 수도 있습니다. 분명한 점은 소비자 그룹이 지정한 ID보다 큰 메시지를 전달하기 시작한다는 것입니다. `$`는 스트림에서 현재 가장 큰 ID를 뜻하므로 `$`를 지정하면 새 메시지만 소비하게 됩니다.

[`XGROUP CREATE`](https://redis.io/docs/latest/commands/xgroup-create/)는 마지막 인수로 선택적 하위 명령 `MKSTREAM`을 사용하여, 스트림이 없으면 자동으로 만드는 것도 지원합니다.

=== "redis-cli"

    ```text
    > XGROUP CREATE race:italy italy_riders $ MKSTREAM
    OK
    ```

=== "Python"

    ```python
    res19 = r.xgroup_create("race:italy", "italy_riders", "$", mkstream=True)
    print(res19)  # >>> True
    ```

XGROUP CREATE의 MKSTREAM 옵션으로 소비자 그룹과 스트림을 원자적으로 만들기

이제 소비자 그룹이 만들어졌으므로 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) 명령을 사용하여 소비자 그룹을 통해 메시지를 바로 읽어 볼 수 있습니다. Alice와 Bob이라는 소비자로 읽으면서 시스템이 Alice와 Bob에게 서로 다른 메시지를 반환하는 방식을 살펴보겠습니다.

[`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)은 [`XREAD`](https://redis.io/docs/latest/commands/xread/)와 매우 비슷하며 같은 **BLOCK** 옵션을 제공하고, 이 옵션이 없으면 동기 명령입니다. 하지만 항상 지정해야 하는 *필수* 옵션인 **GROUP**이 있으며, 이 옵션은 소비자 그룹의 이름과 읽으려는 소비자의 이름이라는 두 인수를 받습니다. **COUNT** 옵션도 지원되며 [`XREAD`](https://redis.io/docs/latest/commands/xread/)의 옵션과 같습니다.

race:italy 스트림에 선수를 추가하고 소비자 그룹을 사용하여 읽어 보겠습니다.
참고: *여기서 rider는 필드 이름이고 이름은 연결된 값입니다. 스트림 항목은 작은 딕셔너리라는 점을 기억하세요.*

=== "redis-cli"

    ```text
    > XADD race:italy * rider Castilla
    "1692632639151-0"
    > XADD race:italy * rider Royce
    "1692632647899-0"
    > XADD race:italy * rider Sam-Bodden
    "1692632662819-0"
    > XADD race:italy * rider Prickett
    "1692632670501-0"
    > XADD race:italy * rider Norem
    "1692632678249-0"
    > XREADGROUP GROUP italy_riders Alice COUNT 1 STREAMS race:italy >
    1) 1) "race:italy"
       2) 1) 1) "1692632639151-0"
             2) 1) "rider"
                2) "Castilla"
    ```

=== "Python"

    ```python
    r.xadd("race:italy", {"rider": "Castilla"})
    r.xadd("race:italy", {"rider": "Royce"})
    r.xadd("race:italy", {"rider": "Sam-Bodden"})
    r.xadd("race:italy", {"rider": "Prickett"})
    r.xadd("race:italy", {"rider": "Norem"})

    res20 = r.xreadgroup(
        streams={"race:italy": ">"},
        consumername="Alice",
        groupname="italy_riders",
        count=1,
    )
    print(res20)  # >>> [['race:italy', [('1692629925771-0', {'rider': 'Castilla'})]]]
    ```

기초: XREADGROUP과 특수 ID >로 소비자 그룹을 사용하여 스트림에서 새 메시지 읽기

[`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) 응답은 [`XREAD`](https://redis.io/docs/latest/commands/xread/) 응답과 똑같습니다. 하지만 위에서 제공한 `GROUP <group-name> <consumer-name>`에 주목하세요. 이는 소비자 그룹 `mygroup`을 사용하여 스트림에서 읽으려 하고 내가 소비자 `Alice`라는 것을 나타냅니다. 소비자가 소비자 그룹으로 연산을 수행할 때마다 그룹 안에서 이 소비자를 고유하게 식별하는 이름을 지정해야 합니다.

위 명령줄에는 매우 중요한 세부 사항이 또 하나 있습니다. 필수 옵션 **STREAMS** 뒤에 키 `race:italy`에 대해 요청한 ID는 특수 ID `>`입니다. 이 특수 ID는 소비자 그룹의 맥락에서만 유효하며, **지금까지 다른 소비자에게 전달된 적이 없는 메시지**를 뜻합니다.

이것이 거의 항상 원하는 동작이지만, `0`이나 다른 유효한 ID처럼 실제 ID를 지정할 수도 있습니다. 하지만 이 경우에는 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)에 **대기 중인 메시지 이력**만 제공하도록 요청하는 것이며, 그룹의 새 메시지는 볼 수 없습니다. 즉 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)은 지정한 ID에 따라 다음과 같이 동작합니다.

- ID가 특수 ID `>`이면 명령은 지금까지 다른 소비자에게 전달된 적이 없는 새 메시지만 반환하고, 부수 효과로 소비자 그룹의 *마지막 ID*를 업데이트합니다.
- ID가 다른 유효한 숫자 ID이면 명령은 *대기 중인 메시지 이력*에 접근하게 해 줍니다. 즉 (제공된 이름으로 식별되는) 이 소비자에게 전달되었지만 지금까지 [`XACK`](https://redis.io/docs/latest/commands/xack/)으로 확인 응답되지 않은 메시지의 집합입니다.

**COUNT** 옵션 없이 ID 0을 지정하여 이 동작을 바로 시험해 볼 수 있습니다. 대기 중인 유일한 메시지, 즉 Castilla에 대한 메시지만 보입니다.

=== "redis-cli"

    ```text
    > XREADGROUP GROUP italy_riders Alice STREAMS race:italy 0
    1) 1) "race:italy"
       2) 1) 1) "1692632639151-0"
             2) 1) "rider"
                2) "Castilla"
    ```

=== "Python"

    ```python
    res21 = r.xreadgroup(
        streams={"race:italy": 0},
        consumername="Alice",
        groupname="italy_riders",
        count=1,
    )
    print(res21)  # >>> [['race:italy', [('1692629925771-0', {'rider': 'Castilla'})]]]
    ```

XREADGROUP에 특정 ID를 사용해 대기 중인 메시지 이력에 접근하여 확인 응답되지 않은 메시지 가져오기

하지만 메시지를 처리된 것으로 확인 응답하면 더 이상 대기 중인 메시지 이력에 속하지 않으므로 시스템은 아무것도 보고하지 않습니다.

=== "redis-cli"

    ```text
    > XACK race:italy italy_riders 1692632639151-0
    (integer) 1
    > XREADGROUP GROUP italy_riders Alice STREAMS race:italy 0
    1) 1) "race:italy"
       2) (empty array)
    ```

=== "Python"

    ```python
    res22 = r.xack("race:italy", "italy_riders", "1692629925771-0")
    print(res22)  # >>> 1

    res23 = r.xreadgroup(
        streams={"race:italy": 0},
        consumername="Alice",
        groupname="italy_riders",
        count=1,
    )
    print(res23)  # >>> [['race:italy', []]]
    ```

기초: XACK으로 처리된 메시지를 확인 응답하여 소비자가 처리한 것으로 표시하기

[`XACK`](https://redis.io/docs/latest/commands/xack/)이 어떻게 동작하는지 아직 몰라도 걱정하지 마세요. 요점은 처리된 메시지가 더 이상 접근할 수 있는 이력에 속하지 않는다는 것입니다.

이제 Bob이 읽을 차례입니다.

=== "redis-cli"

    ```text
    > XREADGROUP GROUP italy_riders Bob COUNT 2 STREAMS race:italy >
    1) 1) "race:italy"
       2) 1) 1) "1692632647899-0"
             2) 1) "rider"
                2) "Royce"
          2) 1) "1692632662819-0"
             2) 1) "rider"
                2) "Sam-Bodden"
    ```

=== "Python"

    ```python
    res24 = r.xreadgroup(
        streams={"race:italy": ">"},
        consumername="Bob",
        groupname="italy_riders",
        count=2,
    )
    print(
        res24
    )
    # >>> [
    #       ['race:italy', [
    #           ('1692629925789-0',
    #               {'rider': 'Royce'}
    #           ),
    #           ('1692629925790-0',
    #               {'rider': 'Sam-Bodden'}
    #           )
    #       ]
    #       ]
    # ]
    ```

실용 패턴: 서로 다른 소비자가 같은 스트림에서 서로 다른 메시지를 받는 소비자 그룹의 부하 분산 살펴보기

Bob은 최대 두 개의 메시지를 요청했고 같은 그룹 `mygroup`을 통해 읽고 있습니다. 따라서 Redis는 *새* 메시지만 보고합니다. 보시다시피 "Castilla" 메시지는 이미 Alice에게 전달되었으므로 전달되지 않으며, Bob은 Royce와 Sam-Bodden 등을 받습니다.

이런 방식으로 Alice와 Bob, 그리고 그룹의 다른 모든 소비자는 같은 스트림에서 서로 다른 메시지를 읽거나, 아직 처리하지 않은 메시지의 이력을 읽거나, 메시지를 처리된 것으로 표시할 수 있습니다. 이를 통해 스트림에서 메시지를 소비하는 다양한 토폴로지와 의미 체계를 만들 수 있습니다.

몇 가지 염두에 둘 점이 있습니다.

- 소비자는 처음 언급될 때 자동으로 만들어지므로 명시적으로 만들 필요가 없습니다.
- [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)을 사용해서도 여러 키에서 동시에 읽을 수 있습니다. 하지만 이렇게 하려면 모든 스트림에 같은 이름의 소비자 그룹을 만들어야 합니다. 흔히 필요한 일은 아니지만 이 기능을 기술적으로 사용할 수 있다는 점은 언급할 만합니다.
- [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)은 스트림에서 읽더라도 읽기의 부수 효과로 소비자 그룹이 수정되므로 *쓰기 명령*입니다. 따라서 마스터 인스턴스에서만 호출할 수 있습니다.

다음은 소비자 그룹을 사용하는 소비자를 Ruby 언어로 구현한 예입니다. 이 Ruby 코드는 Ruby를 모르더라도 경험 있는 프로그래머라면 거의 누구나 읽을 수 있도록 작성했습니다.

```ruby
require 'redis'

if ARGV.length == 0
    puts "Please specify a consumer name"
    exit 1
end

ConsumerName = ARGV[0]
GroupName = "mygroup"
r = Redis.new

def process_message(id,msg)
    puts "[#{ConsumerName}] #{id} = #{msg.inspect}"
end

$lastid = '0-0'

puts "Consumer #{ConsumerName} starting..."
check_backlog = true
while true
    # Pick the ID based on the iteration: the first time we want to
    # read our pending messages, in case we crashed and are recovering.
    # Once we consumed our history, we can start getting new messages.
    if check_backlog
        myid = $lastid
    else
        myid = '>'
    end

    items = r.xreadgroup('GROUP',GroupName,ConsumerName,'BLOCK','2000','COUNT','10','STREAMS',:my_stream_key,myid)

    if items == nil
        puts "Timeout!"
        next
    end

    # If we receive an empty reply, it means we were consuming our history
    # and that the history is now empty. Let's start to consume new messages.
    check_backlog = false if items[0][1].length == 0

    items[0][1].each{|i|
        id,fields = i

        # Process the message
        process_message(id,fields)

        # Acknowledge the message as processed
        r.xack(:my_stream_key,GroupName,id)

        $lastid = id
    }
end
```

보시다시피 여기서 핵심은 이력, 즉 대기 중인 메시지 목록을 소비하는 것부터 시작한다는 것입니다. 소비자가 이전에 중단되었을 수 있으므로 다시 시작할 때 확인 응답되지 않은 채 전달된 메시지를 다시 읽으려는 것이며, 그래서 유용합니다. 메시지를 여러 번 처리할 수도 있고 한 번만 처리할 수도 있다는 점에 유의하세요(적어도 소비자 장애의 경우에는 그렇지만, Redis 영속성과 복제의 한계도 관련됩니다. 이 주제에 대한 별도의 섹션을 참고하세요).

이력을 다 소비하고 빈 메시지 목록을 받으면, 특수 ID `>`를 사용하도록 전환하여 새 메시지를 소비할 수 있습니다.

## 영구 장애에서 복구하기

위 예제를 사용하면 같은 소비자 그룹에 참여하는 소비자를 작성할 수 있습니다. 각 소비자는 처리할 메시지의 일부를 맡고, 장애에서 복구될 때는 자신에게 전달된 대기 중인 메시지를 다시 읽습니다. 하지만 실제로는 소비자가 영구적으로 실패하여 복구되지 않을 수 있습니다. 어떤 이유로든 중지된 후 복구되지 않는 소비자의 대기 중인 메시지는 어떻게 될까요?

Redis 소비자 그룹은 이런 상황에서 주어진 소비자의 대기 중인 메시지에 대해 *소유권을 가져오는* 기능을 제공합니다. 그러면 메시지의 소유권이 바뀌어 다른 소비자에게 다시 할당됩니다. 이 기능은 매우 명시적입니다. 소비자는 대기 중인 메시지 목록을 살펴보고 특수 명령을 사용하여 특정 메시지의 소유권을 가져와야 합니다. 그렇지 않으면 서버는 메시지를 영원히 대기 상태로 두고 이전 소비자에게 할당된 채로 남겨 둡니다. 이렇게 하면 애플리케이션마다 이 기능을 사용할지, 그리고 정확히 어떻게 사용할지 선택할 수 있습니다.

이 과정의 첫 단계는 소비자 그룹에서 대기 중인 항목을 관찰할 수 있게 해 주는 [`XPENDING`](https://redis.io/docs/latest/commands/xpending/) 명령입니다.
이는 언제든 안전하게 호출할 수 있는 읽기 전용 명령이며 메시지의 소유권을 바꾸지 않습니다.
가장 간단한 형식에서는 스트림의 이름과 소비자 그룹의 이름이라는 두 인수로 명령을 호출합니다.

=== "redis-cli"

    ```text
    > XPENDING race:italy italy_riders
    1) (integer) 2
    2) "1692632647899-0"
    3) "1692632662819-0"
    4) 1) 1) "Bob"
          2) "2"
    ```

=== "Python"

    ```python
    res25 = r.xpending("race:italy", "italy_riders")
    print(
        res25
    )
    # >>> {
    #       'pending': 2, 'min': '1692629925789-0', 'max': '1692629925790-0',
    #       'consumers': [{'name': 'Bob', 'pending': 2}]
    # }
    ```

확인 응답되지 않은 메시지를 모니터링하기 위해 XPENDING으로 소비자 그룹의 대기 중인 메시지 요약 보기

이렇게 호출하면 명령은 소비자 그룹의 대기 중인 메시지 총수(이 경우 두 개), 대기 중인 메시지 중 가장 작은 메시지 ID와 가장 큰 메시지 ID, 그리고 소비자 목록과 각 소비자의 대기 중인 메시지 수를 출력합니다.
Alice가 요청한 단일 메시지는 [`XACK`](https://redis.io/docs/latest/commands/xack/)으로 확인 응답했으므로 대기 중인 메시지가 두 개인 Bob만 있습니다.

[`XPENDING`](https://redis.io/docs/latest/commands/xpending/)에 더 많은 인수를 전달하여 더 많은 정보를 요청할 수 있습니다. 전체 명령 시그니처는 다음과 같습니다.

```
XPENDING <key> <groupname> [[IDLE <min-idle-time>] <start-id> <end-id> <count> [<consumer-name>]]
```

시작 및 끝 ID([`XRANGE`](https://redis.io/docs/latest/commands/xrange/)에서처럼 그냥 `-`와 `+`일 수 있음)와 명령이 반환하는 정보의 양을 제어하는 개수를 제공하면 대기 중인 메시지에 대해 더 많이 알 수 있습니다. 선택적인 마지막 인수인 소비자 이름은 출력을 주어진 소비자의 대기 중인 메시지로 제한하려는 경우에 사용하지만, 다음 예제에서는 이 기능을 사용하지 않습니다.

=== "redis-cli"

    ```text
    > XPENDING race:italy italy_riders - + 10
    1) 1) "1692632647899-0"
       2) "Bob"
       3) (integer) 74642
       4) (integer) 1
    2) 1) "1692632662819-0"
       2) "Bob"
       3) (integer) 74642
       4) (integer) 1
    ```

=== "Python"

    ```python
    res26 = r.xpending_range("race:italy", "italy_riders", "-", "+", 10)
    print(
        res26
    )
    # >>> [
    #       {
    #           'message_id': '1692629925789-0', 'consumer': 'Bob',
    #           'time_since_delivered': 31084, 'times_delivered': 1
    #       },
    #       {
    #           'message_id': '1692629925790-0', 'consumer': 'Bob',
    #           'time_since_delivered': 31084, 'times_delivered': 1
    #       }
    # ]
    ```

범위를 지정한 XPENDING으로 유휴 시간과 전달 횟수를 포함한 대기 중인 메시지의 자세한 정보 가져오기

이제 각 메시지의 세부 정보를 얻었습니다. ID, 소비자 이름, 메시지가 마지막으로 어떤 소비자에게 전달된 이후 지난 밀리초 수인 *유휴 시간*, 그리고 메시지가 전달된 횟수입니다.
Bob의 메시지가 두 개 있으며, 유휴 시간은 60000밀리초 이상, 약 1분입니다.

[`XRANGE`](https://redis.io/docs/latest/commands/xrange/)를 사용하여 첫 번째 메시지의 내용이 무엇이었는지 언제든 확인할 수 있다는 점에 유의하세요.

=== "redis-cli"

    ```text
    > XRANGE race:italy 1692632647899-0 1692632647899-0
    1) 1) "1692632647899-0"
       2) 1) "rider"
          2) "Royce"
    ```

=== "Python"

    ```python
    res27 = r.xrange("race:italy", "1692629925789-0", "1692629925789-0")
    print(res27)  # >>> [('1692629925789-0', {'rider': 'Royce'})]
    ```

처리해야 할 내용을 살펴보기 위해 XRANGE로 대기 중인 메시지의 내용 가져오기

인수에 같은 ID를 두 번 반복하기만 하면 됩니다. 이제 상황을 파악했으니, Alice는 메시지가 1분 동안 처리되지 않았으므로 Bob이 빨리 복구되지 않을 것이라고 판단하고, 그 메시지의 *소유권을 가져와* Bob 대신 처리를 재개할 때라고 결정할 수 있습니다. 이를 위해 [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/) 명령을 사용합니다.

이 명령은 소비자 그룹 변경의 복제에 사용되므로 전체 형식은 매우 복잡하고 옵션이 많지만, 여기서는 보통 필요한 인수만 사용하겠습니다. 이 경우에는 다음과 같이 간단합니다.

```
XCLAIM <key> <group> <consumer> <min-idle-time> <ID-1> <ID-2> ... <ID-N>
```

기본적으로 이 특정 키와 그룹에 대해 지정한 메시지 ID의 소유권을 바꾸어 지정한 소비자 이름 `<consumer>`에 할당하라는 뜻입니다. 하지만 최소 유휴 시간도 제공하므로, 언급된 메시지의 유휴 시간이 지정한 유휴 시간보다 클 때만 연산이 동작합니다. 두 클라이언트가 동시에 메시지의 소유권을 가져오려고 시도할 수 있으므로 이것이 유용합니다.

```
Client 1: XCLAIM race:italy italy_riders Alice 60000 1692632647899-0
Client 2: XCLAIM race:italy italy_riders Lora 60000 1692632647899-0
```

하지만 부수 효과로, 메시지의 소유권을 가져오면 유휴 시간이 재설정되고 전달 횟수 카운터가 증가하므로 두 번째 클라이언트는 소유권을 가져오지 못합니다. 이렇게 하여 메시지의 사소한 재처리를 피합니다(일반적인 경우 정확히 한 번 처리를 얻을 수는 없더라도 말입니다).

명령 실행 결과는 다음과 같습니다.

=== "redis-cli"

    ```text
    > XCLAIM race:italy italy_riders Alice 60000 1692632647899-0
    1) 1) "1692632647899-0"
       2) 1) "rider"
          2) "Royce"
    ```

=== "Python"

    ```python
    res28 = r.xclaim("race:italy", "italy_riders", "Alice", 60000, ["1692629925789-0"])
    print(res28)  # >>> [('1692629925789-0', {'rider': 'Royce'})]
    ```

소비자가 메시지 처리에 실패했을 때 XCLAIM으로 다른 소비자의 대기 중인 메시지 소유권 가져오기

Alice가 메시지의 소유권을 성공적으로 가져왔습니다. 이제 원래 소비자가 복구되지 않더라도 Alice가 메시지를 처리하고 확인 응답하여 일을 진행할 수 있습니다.

위 예제에서 볼 수 있듯이, 메시지의 소유권을 성공적으로 가져오면 부수 효과로 [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/) 명령이 그 메시지도 반환합니다. 하지만 이는 필수가 아닙니다. **JUSTID** 옵션을 사용하면 소유권을 성공적으로 가져온 메시지의 ID만 반환합니다. 이는 클라이언트와 서버 사이에 사용하는 대역폭을 줄이고(명령의 성능도 개선하고) 싶고, 소비자가 대기 중인 메시지 이력을 때때로 다시 스캔하도록 구현되어 있어 메시지 자체에는 관심이 없을 때 유용합니다.

소유권 가져오기는 별도의 프로세스로 구현할 수도 있습니다. 대기 중인 메시지 목록을 확인하고 유휴 메시지를 활성으로 보이는 소비자에게 할당하기만 하는 프로세스입니다. 활성 소비자는 Redis 스트림의 관찰 가능성 기능 중 하나를 사용하여 얻을 수 있습니다. 이는 다음 섹션의 주제입니다.

## 자동 소유권 가져오기

Redis 6.2에서 추가된 [`XAUTOCLAIM`](https://redis.io/docs/latest/commands/xautoclaim/) 명령은 위에서 설명한 소유권 가져오기 과정을 구현합니다.
[`XPENDING`](https://redis.io/docs/latest/commands/xpending/)과 [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/)은 다양한 복구 메커니즘을 위한 기본 구성 요소를 제공합니다.
이 명령은 Redis가 일반적인 과정을 관리하게 하여 최적화하며, 대부분의 복구 요구에 간단한 해결책을 제공합니다.

[`XAUTOCLAIM`](https://redis.io/docs/latest/commands/xautoclaim/)은 유휴 상태의 대기 중인 메시지를 찾아 소유권을 소비자에게 넘깁니다.
명령의 시그니처는 다음과 같습니다.

```
XAUTOCLAIM <key> <group> <consumer> <min-idle-time> <start> [COUNT count] [JUSTID]
```

따라서 위 예제에서 다음과 같이 자동 소유권 가져오기를 사용하여 단일 메시지의 소유권을 가져올 수도 있었습니다.

=== "redis-cli"

    ```text
    > XAUTOCLAIM race:italy italy_riders Alice 60000 0-0 COUNT 1
    1) "0-0"
    2) 1) 1) "1692632662819-0"
          2) 1) "rider"
             2) "Sam-Bodden"
    ```

=== "Python"

    ```python
    res29 = r.xautoclaim("race:italy", "italy_riders", "Alice", 1, "0-0", 1)
    print(res29)  # >>> ['1692629925790-0', [('1692629925789-0', {'rider': 'Royce'})]]
    ```

실용 패턴: 소비자 장애 복구를 단순화하기 위해 XAUTOCLAIM으로 유휴 상태의 대기 중인 메시지 소유권을 자동으로 가져오기

[`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/)과 마찬가지로 이 명령은 소유권을 가져온 메시지의 배열로 응답하지만, 대기 중인 항목을 반복할 수 있게 해 주는 스트림 ID도 반환합니다.
이 스트림 ID는 커서이며, 다음 호출에 사용하여 유휴 상태의 대기 중인 메시지 소유권을 계속 가져올 수 있습니다.

=== "redis-cli"

    ```text
    > XAUTOCLAIM race:italy italy_riders Lora 60000 (1692632662819-0 COUNT 1
    1) "1692632662819-0"
    2) 1) 1) "1692632647899-0"
          2) 1) "rider"
             2) "Royce"
    ```

=== "Python"

    ```python
    res30 = r.xautoclaim("race:italy", "italy_riders", "Alice", 1, "(1692629925789-0", 1)
    print(res30)  # >>> ['0-0', [('1692629925790-0', {'rider': 'Sam-Bodden'})]]
    ```

XAUTOCLAIM이 반환한 커서를 사용해 대기 중인 메시지를 반복하며 자동 소유권 가져오기 계속하기

[`XAUTOCLAIM`](https://redis.io/docs/latest/commands/xautoclaim/)이 커서로 스트림 ID "0-0"을 반환하면 소비자 그룹의 대기 중인 항목 목록의 끝에 도달했다는 뜻입니다.
그렇다고 유휴 상태의 대기 중인 메시지가 새로 생기지 않는다는 뜻은 아니므로, 스트림의 처음부터 [`XAUTOCLAIM`](https://redis.io/docs/latest/commands/xautoclaim/)을 호출하여 과정을 계속합니다.

## 소유권 가져오기와 전달 횟수 카운터

[`XPENDING`](https://redis.io/docs/latest/commands/xpending/) 출력에서 보이는 카운터는 각 메시지의 전달 횟수입니다. 카운터는 두 가지 방식으로 증가합니다. [`XCLAIM`](https://redis.io/docs/latest/commands/xclaim/)으로 메시지의 소유권을 성공적으로 가져올 때, 또는 대기 중인 메시지 이력에 접근하기 위해 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) 호출을 사용할 때입니다.

장애가 있을 때 메시지가 여러 번 전달되는 것은 정상이며, 보통 결국에는 처리되고 확인 응답됩니다. 하지만 특정 메시지가 손상되었거나 처리 코드의 버그를 일으키도록 만들어져 있어서 처리에 문제가 있을 수 있습니다. 이런 경우 소비자들은 이 특정 메시지를 계속 처리하지 못합니다. 전달 시도 횟수 카운터가 있으므로 이를 사용하여 어떤 이유로 처리할 수 없는 메시지를 감지할 수 있습니다. 따라서 전달 횟수 카운터가 선택한 큰 수에 도달하면 그런 메시지를 다른 스트림에 넣고 시스템 관리자에게 알림을 보내는 것이 현명할 것입니다. 이것이 기본적으로 Redis 스트림이 *배달 못 한 편지(dead letter)* 개념을 구현하는 방식입니다.

## 메시지를 그룹에 다시 풀어 주기: XNACK

Redis 8.8부터 [`XNACK`](https://redis.io/docs/latest/commands/xnack/) 명령은 소비자가 대기 중인 메시지를 확인 응답하지 않고 명시적으로 그룹에 다시 풀어 주는 방법을 제공합니다. 이는 소유권 가져오기의 반대입니다. 다른 소비자의 메시지 소유권을 가져오는 대신, 소비자가 자신의 메시지를 그룹에 다시 풀어 주어 즉시 재전달되게 할 수 있습니다.

이 기능은 몇 가지 흔한 상황을 해결합니다.

1. **정상 종료**: 소비자가 종료될 때 대기 중인 모든 메시지를 풀어 주면 다른 소비자가 유휴 타임아웃을 기다리지 않고 즉시 가져갈 수 있습니다.

2. **소비자 측 장애**: 소비자가 (네트워크 연결 문제나 리소스 제약 같은) 소비자 측 문제를 겪을 때, 처리할 수 없는 메시지를 유휴 상태로 두는 대신 풀어 줄 수 있습니다.

3. **리소스 관리**: 리소스 압박을 받는 소비자가 처리할 수 없는 복잡하거나 큰 메시지를 풀어 주어, 리소스가 더 많은 다른 소비자가 처리하게 할 수 있습니다.

4. **독성 메시지 처리**: 소비자가 유효하지 않거나 악의적인 내용을 감지하면 메시지를 영구 실패로 표시할 수 있습니다.

이 명령은 전달 횟수 카운터를 조정하는 방식을 제어하는 세 가지 모드를 제공합니다.

- **SILENT**: 전달 횟수 카운터를 감소시켜 사실상 전달을 "취소"합니다. 정상 종료나 장애가 메시지 내용과 관련 없을 때 사용합니다.
- **FAIL**: 전달 횟수 카운터를 그대로 유지합니다. 현재 소비자는 메시지를 처리할 수 없지만 다른 소비자는 처리할 수 있을 때 사용합니다.
- **FATAL**: 전달 횟수 카운터를 최댓값으로 설정하여, 배달 못 한 편지 처리를 위해 메시지를 영구 실패로 표시합니다.

풀어 준 메시지는 소비자 그룹 PEL의 맨 앞에 있는 특별한 "NACK 영역"에 놓이므로, 다른 유휴 상태의 대기 중인 메시지보다 우선하여 재전달됩니다. 따라서 유휴 타임아웃에 의존하는 기존의 소유권 가져오기 메커니즘보다 복구가 훨씬 빠릅니다.

```
> XNACK mystream mygroup FAIL IDS 1 1526569498055-0
(integer) 1
```

NACK한 메시지는 [`XPENDING`](https://redis.io/docs/latest/commands/xpending/) 출력에 빈 소비자로 나타나며, 즉시 소유권을 가져오거나 CLAIM 옵션을 사용한 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)으로 소비할 수 있게 됩니다.

## 여러 소비자 그룹 사용하기

Redis 스트림은 여러 소비자 그룹과 연결할 수 있으며, 각 항목은 스트림의 모든 소비자 그룹에 전달됩니다. 각 소비자 그룹 안에서는 소비자들이 항목의 일부를 협력하여 처리합니다. 이 설계 덕분에 서로 다른 애플리케이션이나 서비스가 같은 스트림 데이터를 독립적으로 처리할 수 있습니다.

전통적으로 소비자는 메시지를 처리하면 [`XACK`](https://redis.io/docs/latest/commands/xack/) 명령으로 확인 응답했고, 이는 그 특정 소비자 그룹의 대기 항목 목록(PEL)에서 항목 참조를 제거했습니다. 하지만 다른 소비자 그룹도 확인 응답할 때까지 항목은 스트림과 다른 소비자 그룹의 PEL에 남아 있었습니다. 애플리케이션은 모든 소비자 그룹이 확인 응답한 후에만 스트림에서 항목을 삭제하는 복잡한 로직을 구현해야 했습니다. 이런 조율을 올바르고 효율적으로 구현하기는 어려웠습니다.

### Redis 8.2의 향상된 삭제 제어

Redis 8.2부터 여러 명령이 여러 소비자 그룹과 관련하여 항목을 처리하는 방식에 대한 향상된 제어를 제공합니다.

- 잘라내기 옵션이 있는 [`XADD`](https://redis.io/docs/latest/commands/xadd/)는 이제 `KEEPREF`, `DELREF`, `ACKED` 모드를 지원합니다
- [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)은 같은 참조 처리 옵션을 지원합니다
- [`XDELEX`](https://redis.io/docs/latest/commands/xdelex/)는 세밀한 삭제 제어를 제공합니다
- [`XACKDEL`](https://redis.io/docs/latest/commands/xackdel/)은 확인 응답과 삭제를 원자적으로 결합합니다

다음 옵션은 소비자 그룹 참조를 처리하는 방식을 제어합니다.

- **KEEPREF**(기본값): 모든 소비자 그룹의 PEL에 있는 항목의 기존 참조를 유지하여 하위 호환성을 지킵니다
- **DELREF**: 모든 소비자 그룹의 PEL에서 항목에 대한 모든 참조를 제거하여 메시지의 모든 흔적을 사실상 정리합니다
- **ACKED**: 모든 소비자 그룹이 확인 응답한 항목만 처리합니다

`ACKED` 옵션은 여러 소비자 그룹에 걸쳐 삭제를 조율하는 복잡한 로직을 자동화하여 모든 그룹이 처리를 마쳤을 때만 항목이 제거되도록 보장하므로 특히 유용합니다.

## 스트림 관찰 가능성

관찰 가능성이 없는 메시징 시스템은 다루기가 매우 어렵습니다. 누가 메시지를 소비하는지, 어떤 메시지가 대기 중인지, 주어진 스트림에서 활성 상태인 소비자 그룹이 무엇인지 모르면 모든 것이 불투명해집니다. 이런 이유로 Redis 스트림과 소비자 그룹에는 무슨 일이 일어나고 있는지 관찰하는 여러 방법이 있습니다. 앞에서 이미 [`XPENDING`](https://redis.io/docs/latest/commands/xpending/)을 다루었는데, 이 명령을 사용하면 주어진 시점에 처리 중인 메시지 목록을 유휴 시간 및 전달 횟수와 함께 살펴볼 수 있습니다.

하지만 그 이상을 하고 싶을 수 있습니다. [`XINFO`](https://redis.io/docs/latest/commands/xinfo/) 명령은 하위 명령과 함께 사용하여 스트림이나 소비자 그룹에 대한 정보를 얻을 수 있는 관찰 가능성 인터페이스입니다.

이 명령은 하위 명령을 사용하여 스트림과 소비자 그룹의 상태에 대한 다양한 정보를 보여 줍니다. 예를 들어 **XINFO STREAM <key>**는 스트림 자체에 대한 정보를 보고합니다.

=== "redis-cli"

    ```text
    > XINFO STREAM race:italy
     1) "length"
     2) (integer) 5
     3) "radix-tree-keys"
     4) (integer) 1
     5) "radix-tree-nodes"
     6) (integer) 2
     7) "last-generated-id"
     8) "1692632678249-0"
     9) "groups"
    10) (integer) 1
    11) "first-entry"
    12) 1) "1692632639151-0"
        2) 1) "rider"
           2) "Castilla"
    13) "last-entry"
    14) 1) "1692632678249-0"
        2) 1) "rider"
           2) "Norem"
    ```

=== "Python"

    ```python
    res31 = r.xinfo_stream("race:italy")
    print(
        res31
    )
    # >>> {
    #       'length': 5, 'radix-tree-keys': 1, 'radix-tree-nodes': 2,
    #       'last-generated-id': '1692629926436-0', 'groups': 1,
    #       'first-entry': ('1692629925771-0', {'rider': 'Castilla'}),
    #       'last-entry': ('1692629926436-0', {'rider': 'Norem'})
    # }
    ```

XINFO STREAM으로 길이, 인코딩, 소비자 그룹을 포함한 자세한 스트림 정보 가져오기

출력은 스트림이 내부적으로 어떻게 인코딩되어 있는지에 대한 정보와 스트림의 첫 번째 메시지와 마지막 메시지를 보여 줍니다. 얻을 수 있는 또 다른 정보는 이 스트림과 연결된 소비자 그룹의 수입니다. 소비자 그룹에 대한 더 많은 정보를 요청하여 더 깊이 살펴볼 수 있습니다.

=== "redis-cli"

    ```text
    > XINFO GROUPS race:italy
    1) 1) "name"
       2) "italy_riders"
       3) "consumers"
       4) (integer) 3
       5) "pending"
       6) (integer) 2
       7) "last-delivered-id"
       8) "1692632662819-0"
    ```

=== "Python"

    ```python
    res32 = r.xinfo_groups("race:italy")
    print(
        res32
    )
    # >>> [
    #       {
    #           'name': 'italy_riders', 'consumers': 2, 'pending': 2,
    #           'last-delivered-id': '1692629925790-0'
    #       }
    # ]
    ```

XINFO GROUPS로 스트림의 모든 소비자 그룹을 나열하여 그룹 상태와 대기 중인 메시지 수 보기

이 출력과 이전 출력에서 볼 수 있듯이 [`XINFO`](https://redis.io/docs/latest/commands/xinfo/) 명령은 일련의 필드-값 항목을 출력합니다. 관찰 가능성 명령이므로 사람이 어떤 정보가 보고되는지 즉시 이해할 수 있고, 이전 클라이언트와의 호환성을 깨지 않고 앞으로 필드를 추가하여 더 많은 정보를 보고할 수 있습니다. [`XPENDING`](https://redis.io/docs/latest/commands/xpending/)처럼 대역폭을 더 효율적으로 사용해야 하는 다른 명령은 필드 이름 없이 정보만 보고합니다.

**GROUPS** 하위 명령을 사용한 위 예제의 출력은 필드 이름을 보면 명확할 것입니다. 그룹에 등록된 소비자를 확인하여 특정 소비자 그룹의 상태를 더 자세히 확인할 수 있습니다.

=== "redis-cli"

    ```text
    > XINFO CONSUMERS race:italy italy_riders
    1) 1) "name"
       2) "Alice"
       3) "pending"
       4) (integer) 1
       5) "idle"
       6) (integer) 177546
    2) 1) "name"
       2) "Bob"
       3) "pending"
       4) (integer) 0
       5) "idle"
       6) (integer) 424686
    3) 1) "name"
       2) "Lora"
       3) "pending"
       4) (integer) 1
       5) "idle"
       6) (integer) 72241
    ```

=== "Python"

    ```python
    res33 = r.xinfo_consumers("race:italy", "italy_riders")
    print(
        res33
    )
    # >>> [
    #       {'name': 'Alice', 'pending': 2, 'idle': 199332},
    #       {'name': 'Bob', 'pending': 0, 'idle': 489170}
    # ]
    ```

XINFO CONSUMERS로 그룹의 자세한 소비자 정보를 가져와 개별 소비자 상태 모니터링하기

명령의 구문이 기억나지 않으면 명령 자체에 도움말을 요청하면 됩니다.

```
> XINFO HELP
1) XINFO <subcommand> [<arg> [value] [opt] ...]. Subcommands are:
2) CONSUMERS <key> <groupname>
3)     Show consumers of <groupname>.
4) GROUPS <key>
5)     Show the stream consumer groups.
6) STREAM <key> [FULL [COUNT <count>]
7)     Show information about the stream.
8) HELP
9)     Prints this help.
```

스트림별 보기가 아니라 데이터셋 전체 보기를 원한다면 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령의 `keysizes` 섹션이 데이터베이스의 모든 스트림에 걸친 항목 수와 메모리 크기의 히스토그램을 보고합니다. Redis 8.12부터는 `stream-stats` 구성 지시문이 활성화되어 있으면 `INFO`의 `streams` 섹션이 스트림별 소비자 그룹 수, 그룹별 대기 중인 항목 수, 그룹별 소비자 수의 히스토그램도 보고합니다.

## Kafka (TM) 파티션과의 차이점

Redis 스트림의 소비자 그룹은 어떤 면에서 Kafka (TM)의 파티션 기반 소비자 그룹과 비슷할 수 있지만, 실질적으로 Redis 스트림은 매우 다르다는 점에 유의하세요. 파티션은 *논리적*일 뿐이고 메시지는 단일 Redis 키에 들어가므로, 여러 클라이언트에 제공하는 방식은 클라이언트가 어느 파티션에서 읽는지가 아니라 누가 새 메시지를 처리할 준비가 되었는지에 기반합니다. 예를 들어 소비자 C3이 어느 시점에 영구적으로 실패하면 Redis는 이제 *논리적* 파티션이 두 개뿐인 것처럼 도착하는 모든 새 메시지를 C1과 C2에 계속 제공합니다.

마찬가지로 어떤 소비자가 다른 소비자보다 메시지를 훨씬 빠르게 처리하면 그 소비자는 같은 시간 동안 그에 비례하여 더 많은 메시지를 받습니다. Redis가 확인 응답되지 않은 모든 메시지를 명시적으로 추적하고, 누가 어떤 메시지를 받았는지와 어떤 소비자에게도 전달되지 않은 첫 번째 메시지의 ID를 기억하기 때문에 가능합니다.

하지만 이는 Redis에서 같은 스트림의 메시지를 여러 Redis 인스턴스로 정말 분할하려면 여러 키와 Redis Cluster 같은 샤딩 시스템이나 다른 애플리케이션별 샤딩 시스템을 사용해야 한다는 뜻이기도 합니다. 단일 Redis 스트림은 여러 인스턴스로 자동 분할되지 않습니다.

도식적으로 다음과 같이 말할 수 있습니다.

- 스트림 1개 -> 소비자 1개를 사용하면 메시지를 순서대로 처리합니다.
- N개의 스트림과 N개의 소비자를 사용하여 주어진 소비자가 N개 스트림의 일부만 다루게 하면, 위의 스트림 1개 -> 소비자 1개 모델을 확장할 수 있습니다.
- 스트림 1개 -> 소비자 N개를 사용하면 N개의 소비자로 부하를 분산합니다. 하지만 이 경우 어떤 소비자가 메시지 3을 처리하는 속도가 다른 소비자가 메시지 4를 처리하는 속도보다 빠를 수 있으므로 같은 논리적 항목에 대한 메시지가 순서대로 소비되지 않을 수 있습니다.

즉 기본적으로 Kafka 파티션은 N개의 서로 다른 Redis 키를 사용하는 것과 더 비슷하고, Redis 소비자 그룹은 주어진 스트림의 메시지를 N개의 서로 다른 소비자에게 분산하는 서버 측 부하 분산 시스템입니다.

## 크기가 제한된 스트림

많은 애플리케이션은 스트림에 데이터를 영원히 모으기를 원하지 않습니다. 때로는 스트림 안에 최대로 주어진 수의 항목만 두는 것이 유용하고, 때로는 주어진 크기에 도달하면 데이터를 Redis에서 메모리에 있지 않고 그만큼 빠르지는 않지만 앞으로 수십 년 동안의 이력을 저장하기에 적합한 저장소로 옮기는 것이 유용합니다. Redis 스트림은 이를 어느 정도 지원합니다. 그중 하나가 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령의 **MAXLEN** 옵션입니다. 이 옵션은 사용하기 매우 간단합니다.

=== "redis-cli"

    ```text
    > XADD race:italy MAXLEN 2 * rider Jones
    "1692633189161-0"
    > XADD race:italy MAXLEN 2 * rider Wood
    "1692633198206-0"
    > XADD race:italy MAXLEN 2 * rider Henshaw
    "1692633208557-0"
    > XLEN race:italy
    (integer) 2
    > XRANGE race:italy - +
    1) 1) "1692633198206-0"
       2) 1) "rider"
          2) "Wood"
    2) 1) "1692633208557-0"
       2) 1) "rider"
          2) "Henshaw"
    ```

=== "Python"

    ```python
    r.xadd("race:italy", {"rider": "Jones"}, maxlen=2)
    r.xadd("race:italy", {"rider": "Wood"}, maxlen=2)
    r.xadd("race:italy", {"rider": "Henshaw"}, maxlen=2)

    res34 = r.xlen("race:italy")
    print(res34)  # >>> 8

    res35 = r.xrange("race:italy", "-", "+")
    print(
        res35
    )
    # >>> [
    #       ('1692629925771-0', {'rider': 'Castilla'}),
    #       ('1692629925789-0', {'rider': 'Royce'}),
    #       ('1692629925790-0', {'rider': 'Sam-Bodden'}),
    #       ('1692629925791-0', {'rider': 'Prickett'}),
    #       ('1692629926436-0', {'rider': 'Norem'}),
    #       ('1692630612602-0', {'rider': 'Jones'}),
    #       ('1692630641947-0', {'rider': 'Wood'}),
    #       ('1692630648281-0', {'rider': 'Henshaw'})
    # ]

    r.xadd("race:italy", {"rider": "Smith"}, maxlen=2, approximate=False)

    res36 = r.xrange("race:italy", "-", "+")
    print(
        res36
    )
    # >>> [
    #       ('1692630648281-0', {'rider': 'Henshaw'}),
    #       ('1692631018238-0', {'rider': 'Smith'})
    # ]
    ```

XADD의 MAXLEN 옵션으로 스트림 크기를 제한하여 오래된 항목을 자동으로 제거하고 메모리 사용량을 일정하게 유지하기

**MAXLEN**을 사용하면 지정한 길이에 도달했을 때 오래된 항목이 자동으로 제거되어 스트림이 일정한 크기로 유지됩니다. 현재 주어진 기간보다 오래되지 않은 항목만 보존하도록 스트림에 지시하는 옵션은 없습니다. 그런 명령을 일관되게 실행하려면 항목을 제거하기 위해 오랫동안 블로킹할 수 있기 때문입니다. 예를 들어 삽입이 급증한 뒤 오래 멈췄다가 다시 삽입이 있고 모두 최대 시간이 같은 경우를 상상해 보세요. 스트림은 멈춘 동안 너무 오래된 데이터를 제거하기 위해 블로킹하게 됩니다. 따라서 계획을 세우고 원하는 최대 스트림 길이를 파악하는 것은 사용자의 몫입니다. 또한 스트림의 길이는 사용하는 메모리에 비례하지만, 시간에 따른 잘라내기는 제어하고 예측하기가 더 어렵습니다. 시간에 따라 자주 바뀌는 삽입 속도에 좌우되기 때문입니다(바뀌지 않는다면 크기로 잘라내는 것은 간단합니다).

하지만 **MAXLEN**으로 잘라내는 작업은 비용이 클 수 있습니다. 스트림은 메모리 효율을 매우 높이기 위해 기수 트리 안의 매크로 노드로 표현됩니다. 수십 개의 요소로 구성된 단일 매크로 노드를 변경하는 것은 최적이 아닙니다. 그래서 다음과 같은 특별한 형식으로 명령을 사용할 수 있습니다.

```
XADD race:italy MAXLEN ~ 1000 * ... entry fields here ...
```

**MAXLEN** 옵션과 실제 개수 사이의 `~` 인수는 정확히 1000개 항목일 필요는 없다는 뜻입니다. 1000개나 1010개나 1030개일 수 있으며, 최소한 1000개 항목만 확실히 저장하면 됩니다. 이 인수를 사용하면 전체 노드를 제거할 수 있을 때만 잘라내기를 수행합니다. 따라서 훨씬 더 효율적이며, 보통 원하는 동작입니다. 클라이언트 라이브러리마다 이를 다양하게 구현한다는 점에 유의하세요. 예를 들어 Python 클라이언트는 기본적으로 근사 방식을 사용하며, 정확한 길이를 원하면 명시적으로 설정해야 합니다.

위의 **MAXLEN** 옵션과 매우 비슷한 일을 하지만 단독으로 실행할 수 있는 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/) 명령도 있습니다.

=== "redis-cli"

    ```text
    > XTRIM race:italy MAXLEN 10
    (integer) 0
    ```

=== "Python"

    ```python
    res37 = r.xtrim("race:italy", maxlen=10, approximate=False)
    print(res37)  # >>> 0
    ```

XTRIM MAXLEN으로 스트림을 최대 길이로 잘라내어 오래된 항목 제거하기

또는 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 옵션에서처럼 다음과 같이 할 수 있습니다.

=== "redis-cli"

    ```text
    > XTRIM mystream MAXLEN ~ 10
    (integer) 0
    ```

=== "Python"

    ```python
    res38 = r.xtrim("race:italy", maxlen=10)
    print(res38)  # >>> 0
    ```

더 효율적인 메모리 관리를 위해 XTRIM MAXLEN ~로 근사 잘라내기 사용하기

하지만 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)은 여러 잘라내기 전략을 받도록 설계되었습니다. 또 다른 잘라내기 전략은 **MINID**로, 지정한 ID보다 작은 ID를 가진 항목을 제거합니다.

[`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)은 명시적인 명령이므로 사용자가 여러 잘라내기 전략의 단점을 알고 있어야 합니다.

### 소비자 그룹을 인식하는 잘라내기

Redis 8.2부터 잘라내기 옵션이 있는 [`XADD`](https://redis.io/docs/latest/commands/xadd/)와 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)은 모두 `KEEPREF`, `DELREF`, `ACKED` 옵션을 통해 잘라내기가 소비자 그룹과 상호작용하는 방식에 대한 향상된 제어를 지원합니다.

```
XADD mystream KEEPREF MAXLEN 1000 * field value
XTRIM mystream ACKED MAXLEN 1000
```

- **KEEPREF**(기본값): 전략에 따라 항목을 잘라내지만 소비자 그룹 PEL의 참조는 유지합니다
- **DELREF**: 항목을 잘라내고 소비자 그룹 PEL에서 모든 참조를 제거합니다
- **ACKED**: 모든 소비자 그룹이 확인 응답한 항목만 잘라냅니다

`ACKED` 옵션은 여러 소비자 그룹에 걸쳐 데이터 무결성을 유지하는 데 특히 유용하며, 모든 그룹이 처리를 마쳤을 때만 항목이 제거되도록 보장합니다.

앞으로 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)에 추가될 수 있는 또 다른 유용한 제거 전략은 ID 범위로 제거하는 것입니다. 필요할 때 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/)와 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)을 사용하여 Redis에서 다른 저장 시스템으로 데이터를 옮기기가 쉬워집니다.

## 스트림 API의 특수 ID

Redis API에서 사용할 수 있는 특수 ID가 여러 개 있다는 것을 눈치챘을 것입니다. 앞으로 더 잘 이해할 수 있도록 간단히 정리합니다.

처음 두 특수 ID는 `-`와 `+`이며 [`XRANGE`](https://redis.io/docs/latest/commands/xrange/) 명령의 범위 쿼리에서 사용합니다. 이 두 ID는 각각 가능한 가장 작은 ID(기본적으로 `0-1`)와 가능한 가장 큰 ID(`18446744073709551615-18446744073709551615`)를 뜻합니다. 보시다시피 이런 숫자 대신 `-`와 `+`를 쓰는 것이 훨씬 깔끔합니다.

그다음으로 스트림 안에서 가장 큰 ID를 가진 항목의 ID를 말하고 싶은 API가 있습니다. 이것이 `$`의 뜻입니다. 예를 들어 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)으로 새 항목만 원한다면 이 ID를 사용하여 기존 항목은 이미 모두 가지고 있지만 앞으로 삽입될 새 항목은 가지고 있지 않다는 것을 나타냅니다. 마찬가지로 소비자 그룹을 만들거나 ID를 설정할 때 마지막으로 전달된 항목을 `$`로 설정하여 그룹의 소비자에게 새 항목만 전달하게 할 수 있습니다.

보시다시피 `$`는 `+`를 뜻하지 않으며 둘은 서로 다릅니다. `+`는 가능한 모든 스트림에서 가능한 가장 큰 ID이고, `$`는 주어진 항목이 들어 있는 주어진 스트림에서 가장 큰 ID입니다. 또한 API는 보통 `+`나 `$` 중 하나만 이해하지만, 하나의 기호에 여러 의미를 싣지 않는 것이 유용했습니다.

또 다른 특수 ID는 `>`입니다. 이 ID는 소비자 그룹과 관련해서만, 그리고 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) 명령을 사용할 때만 특별한 의미를 갖습니다. 이 특수 ID는 지금까지 다른 소비자에게 전달된 적이 없는 항목만 원한다는 뜻입니다. 따라서 기본적으로 `>` ID는 소비자 그룹의 *마지막으로 전달된 ID*입니다.

마지막으로 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령에서만 사용할 수 있는 특수 ID `*`는 새 항목의 ID를 자동으로 선택하라는 뜻입니다.

이렇게 `-`, `+`, `$`, `>`, `*`가 있으며, 모두 의미가 다르고 대부분 서로 다른 상황에서 사용할 수 있습니다.

## 영속성, 복제, 메시지 안전성

스트림은 다른 Redis 데이터 구조와 마찬가지로 복제본에 비동기적으로 복제되고 AOF와 RDB 파일에 영속화됩니다. 하지만 그리 분명하지 않을 수 있는 점은 소비자 그룹의 전체 상태도 AOF, RDB, 복제본으로 전파된다는 것입니다. 따라서 마스터에서 메시지가 대기 중이면 복제본에도 같은 정보가 있습니다. 마찬가지로 다시 시작한 후 AOF는 소비자 그룹의 상태를 복원합니다.

하지만 Redis 스트림과 소비자 그룹은 Redis 기본 복제를 사용하여 영속화되고 복제되므로 다음에 유의하세요.

- 애플리케이션에서 메시지의 영속성이 중요하다면 강력한 fsync 정책으로 AOF를 사용해야 합니다.
- 기본적으로 비동기 복제는 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령이나 소비자 그룹 상태 변경이 복제됨을 보장하지 않습니다. 장애 조치 후에는 복제본이 마스터에서 데이터를 받을 수 있었는지에 따라 무언가 누락될 수 있습니다.
- [`WAIT`](https://redis.io/docs/latest/commands/wait/) 명령을 사용하여 변경 사항을 복제본 집합으로 강제로 전파할 수 있습니다. 하지만 이렇게 하면 데이터가 손실될 가능성이 매우 낮아지더라도, Sentinel이나 Redis Cluster가 수행하는 Redis 장애 조치 과정은 가장 최신 상태인 복제본으로 장애 조치하기 위해 *최선 노력* 확인만 수행하며, 특정 장애 조건에서는 일부 데이터가 없는 복제본을 승격할 수 있다는 점에 유의하세요.

따라서 Redis 스트림과 소비자 그룹을 사용하는 애플리케이션을 설계할 때는 장애 중에 애플리케이션이 가져야 할 의미상의 속성을 이해하고, 그에 맞게 구성하여 사용 사례에 충분히 안전한지 평가해야 합니다.

## 스트림에서 단일 항목 제거하기

스트림에는 ID만으로 스트림 중간의 항목을 제거하는 특수 명령도 있습니다. 보통 추가 전용 데이터 구조에서는 이상한 기능으로 보일 수 있지만, 예를 들어 개인정보 보호 규정이 관련된 애플리케이션에서는 실제로 유용합니다. 이 명령은 [`XDEL`](https://redis.io/docs/latest/commands/xdel/)이며, 스트림의 이름과 삭제할 ID를 차례로 받습니다.

=== "redis-cli"

    ```text
    > XRANGE race:italy - + COUNT 2
    1) 1) "1692633198206-0"
       2) 1) "rider"
          2) "Wood"
    2) 1) "1692633208557-0"
       2) 1) "rider"
          2) "Henshaw"
    > XDEL race:italy 1692633208557-0
    (integer) 1
    > XRANGE race:italy - + COUNT 2
    1) 1) "1692633198206-0"
       2) 1) "rider"
          2) "Wood"
    ```

=== "Python"

    ```python
    res39 = r.xrange("race:italy", "-", "+")
    print(
        res39
    )
    # >>> [
    #       ('1692630648281-0', {'rider': 'Henshaw'}),
    #       ('1692631018238-0', {'rider': 'Smith'})
    # ]

    res40 = r.xdel("race:italy", "1692631018238-0")
    print(res40)  # >>> 1

    res41 = r.xrange("race:italy", "-", "+")
    print(res41)  # >>> [('1692630648281-0', {'rider': 'Henshaw'})]
    ```

개인정보 보호나 데이터 정리를 위해 XDEL로 스트림에서 ID별로 특정 항목 삭제하기

### XDELEX를 사용한 향상된 삭제

Redis 8.2부터 [`XDELEX`](https://redis.io/docs/latest/commands/xdelex/) 명령은 특히 소비자 그룹을 사용할 때 항목 삭제에 대한 향상된 제어를 제공합니다. 다른 향상된 명령과 마찬가지로 `KEEPREF`, `DELREF`, `ACKED` 옵션을 지원합니다.

```
XDELEX mystream ACKED IDS 2 1692633198206-0 1692633208557-0
```

이를 통해 모든 소비자 그룹이 확인 응답했을 때만 항목을 삭제하거나(`ACKED`), 모든 소비자 그룹 참조를 제거하거나(`DELREF`), 기존 참조를 유지할(`KEEPREF`) 수 있습니다.

## 길이가 0인 스트림

스트림과 다른 Redis 데이터 구조의 차이점 하나는, 다른 데이터 구조는 더 이상 요소가 없으면 요소를 제거하는 명령을 호출한 부수 효과로 키 자체가 제거된다는 것입니다. 예를 들어 정렬 집합은 [`ZREM`](https://redis.io/docs/latest/commands/zrem/) 호출이 마지막 요소를 제거하면 완전히 제거됩니다. 반면 스트림은 개수를 0으로 한 **MAXLEN** 옵션([`XADD`](https://redis.io/docs/latest/commands/xadd/)와 [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/) 명령)을 사용했거나 [`XDEL`](https://redis.io/docs/latest/commands/xdel/)을 호출하여 요소가 0개가 되어도 남아 있을 수 있습니다.

이런 비대칭이 있는 이유는 스트림에 연결된 소비자 그룹이 있을 수 있고, 스트림에 더 이상 항목이 없다는 이유만으로 소비자 그룹이 정의한 상태를 잃고 싶지 않기 때문입니다. 현재는 연결된 소비자 그룹이 없을 때도 스트림이 삭제되지 않습니다.

## 메시지 소비의 총 지연 시간

[`XRANGE`](https://redis.io/docs/latest/commands/xrange/)와, BLOCK 옵션이 없는 [`XREAD`](https://redis.io/docs/latest/commands/xread/)나 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/) 같은 논블로킹 스트림 명령은 다른 Redis 명령과 마찬가지로 동기적으로 처리되므로 이런 명령의 지연 시간을 논하는 것은 의미가 없습니다. Redis 문서에서 명령의 시간 복잡도를 확인하는 것이 더 흥미롭습니다. 스트림 명령은 범위를 추출할 때 최소한 정렬 집합 명령만큼 빠르며, [`XADD`](https://redis.io/docs/latest/commands/xadd/)는 매우 빨라서 파이프라이닝을 사용하면 평균적인 머신에서 초당 50만~100만 개의 항목을 쉽게 삽입할 수 있다는 정도로 충분할 것입니다.

하지만 소비자 그룹에서 블로킹 소비자의 맥락에서, [`XADD`](https://redis.io/docs/latest/commands/xadd/)로 메시지가 생산된 순간부터 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)이 메시지와 함께 반환되어 소비자가 메시지를 얻는 순간까지의 메시지 처리 지연을 이해하려 한다면 지연 시간은 흥미로운 매개변수가 됩니다.

## 블로킹된 소비자를 처리하는 방식

수행한 테스트의 결과를 제공하기 전에, Redis가 스트림 메시지를 라우팅하는 데(그리고 일반적으로 데이터를 기다리는 모든 블로킹 연산을 관리하는 데) 어떤 모델을 사용하는지 이해하면 흥미롭습니다.

- 블로킹된 클라이언트는 블로킹 소비자가 하나 이상 있는 키를 그 키를 기다리는 소비자 목록에 매핑하는 해시 테이블에서 참조됩니다. 이렇게 하면 데이터를 받은 키가 주어졌을 때 그 데이터를 기다리는 모든 클라이언트를 찾을 수 있습니다.
- 쓰기가 발생하면, 즉 이 경우 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령이 호출되면 `signalKeyAsReady()` 함수를 호출합니다. 이 함수는 블로킹된 소비자를 위한 새 데이터가 있을 수 있으므로 처리해야 할 키 목록에 키를 넣습니다. 이런 *준비된 키*는 나중에 처리되므로 같은 이벤트 루프 주기 동안 키가 다른 쓰기를 받을 수 있다는 점에 유의하세요.
- 마지막으로 이벤트 루프로 돌아가기 전에 *준비된 키*가 처리됩니다. 각 키에 대해 데이터를 기다리는 클라이언트 목록을 스캔하고, 해당하는 경우 그 클라이언트가 도착한 새 데이터를 받습니다. 스트림의 경우 데이터는 소비자가 요청한 해당 범위의 메시지입니다.

보시다시피 기본적으로 이벤트 루프로 돌아가기 전에 [`XADD`](https://redis.io/docs/latest/commands/xadd/)를 호출하는 클라이언트와 메시지를 소비하려고 블로킹된 클라이언트 모두 출력 버퍼에 응답이 들어가므로, [`XADD`](https://redis.io/docs/latest/commands/xadd/) 호출자는 소비자가 새 메시지를 받는 것과 거의 같은 시점에 Redis의 응답을 받아야 합니다.

소비자 버퍼에 데이터를 추가하는 작업이 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 호출 동작에 의해 직접 수행되므로 이 모델은 *푸시 기반*이며, 따라서 지연 시간이 꽤 예측 가능한 편입니다.

## 지연 시간 테스트 결과

이런 지연 시간 특성을 확인하기 위해, 컴퓨터의 밀리초 시간을 추가 필드로 가진 메시지를 푸시하는 여러 Ruby 프로그램 인스턴스와 소비자 그룹에서 메시지를 읽어 처리하는 Ruby 프로그램을 사용하여 테스트를 수행했습니다. 메시지 처리 단계는 총 지연 시간을 파악하기 위해 현재 컴퓨터 시간과 메시지 타임스탬프를 비교하는 것으로 구성되었습니다.

얻은 결과는 다음과 같습니다.

```
Processed between 0 and 1 ms -> 74.11%
Processed between 1 and 2 ms -> 25.80%
Processed between 2 and 3 ms -> 0.06%
Processed between 3 and 4 ms -> 0.01%
Processed between 4 and 5 ms -> 0.02%
```

따라서 요청의 99.9%는 지연 시간이 2밀리초 이하이며, 이상값도 평균에 매우 가깝습니다.

확인 응답되지 않은 메시지 수백만 개를 스트림에 추가해도 벤치마크의 요지는 바뀌지 않으며, 대부분의 쿼리는 여전히 매우 짧은 지연 시간으로 처리됩니다.

몇 가지 참고 사항은 다음과 같습니다.

- 여기서는 반복마다 최대 10k개의 메시지를 처리했습니다. 즉 [`XREADGROUP`](https://redis.io/docs/latest/commands/xreadgroup/)의 `COUNT` 매개변수를 10000으로 설정했습니다. 이 때문에 지연 시간이 많이 늘어나지만, 느린 소비자가 메시지 흐름을 따라갈 수 있게 하려면 필요합니다. 따라서 실제 지연 시간은 훨씬 짧을 것으로 예상할 수 있습니다.
- 이 벤치마크에 사용한 시스템은 오늘날의 기준에 비해 매우 느립니다.

## 더 알아보기

- [Redis Streams Explained](https://www.youtube.com/watch?v=Z8qcpXyMAiA)는 Redis 스트림에 대한 재미있는 소개입니다.
- [Redis University의 RU202](https://university.redis.com/courses/ru202/)는 Redis 스트림만을 다루는 무료 온라인 강좌입니다.
