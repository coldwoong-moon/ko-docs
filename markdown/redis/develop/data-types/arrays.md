<!-- 원문: https://redis.io/docs/latest/develop/data-types/arrays/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 배열

Redis 배열 소개

!!! note "참고"

    배열은 현재 미리 보기 상태인 새 데이터 타입이며 변경될 수 있습니다.

??? note "배열 명령 요약(명령 18개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=array)

    - [`ARCOUNT`](https://redis.io/docs/latest/commands/arcount/) (v8.8.0): 배열에서 비어 있지 않은 요소의 수를 반환합니다.
    - [`ARDEL`](https://redis.io/docs/latest/commands/ardel/) (v8.8.0): 배열에서 지정한 인덱스의 요소를 삭제합니다.
    - [`ARDELRANGE`](https://redis.io/docs/latest/commands/ardelrange/) (v8.8.0): 하나 이상의 범위에 있는 요소를 삭제합니다.
    - [`ARGET`](https://redis.io/docs/latest/commands/arget/) (v8.8.0): 배열의 한 인덱스에 있는 값을 가져옵니다.
    - [`ARGETRANGE`](https://redis.io/docs/latest/commands/argetrange/) (v8.8.0): 인덱스 범위에 있는 값을 가져옵니다.
    - [`ARGREP`](https://redis.io/docs/latest/commands/argrep/) (v8.8.0): 텍스트 술어를 사용해 범위 안의 배열 요소를 검색합니다.
    - [`ARINFO`](https://redis.io/docs/latest/commands/arinfo/) (v8.8.0): 배열에 관한 메타데이터를 반환합니다.
    - [`ARINSERT`](https://redis.io/docs/latest/commands/arinsert/) (v8.8.0): 연속된 인덱스에 값을 하나 이상 삽입합니다.
    - [`ARLASTITEMS`](https://redis.io/docs/latest/commands/arlastitems/) (v8.8.0): 가장 최근에 삽입된 요소를 반환합니다.
    - [`ARLEN`](https://redis.io/docs/latest/commands/arlen/) (v8.8.0): 배열의 길이(최대 인덱스 + 1)를 반환합니다.
    - [`ARMGET`](https://redis.io/docs/latest/commands/armget/) (v8.8.0): 배열의 여러 인덱스에 있는 값을 가져옵니다.
    - [`ARMSET`](https://redis.io/docs/latest/commands/armset/) (v8.8.0): 배열에 여러 인덱스-값 쌍을 설정합니다.
    - [`ARNEXT`](https://redis.io/docs/latest/commands/arnext/) (v8.8.0): ARINSERT가 사용할 다음 인덱스를 반환합니다.
    - [`AROP`](https://redis.io/docs/latest/commands/arop/) (v8.8.0): 범위 안의 배열 요소에 집계 연산을 수행합니다.
    - [`ARRING`](https://redis.io/docs/latest/commands/arring/) (v8.8.0): 지정한 크기의 링 버퍼에 값을 삽입하고, 필요에 따라 처음으로 되돌아가며 잘라 냅니다.
    - [`ARSCAN`](https://redis.io/docs/latest/commands/arscan/) (v8.8.0): 범위 안에 존재하는 요소를 순회하며 인덱스-값 쌍을 반환합니다.
    - [`ARSEEK`](https://redis.io/docs/latest/commands/arseek/) (v8.8.0): ARINSERT / ARRING 커서를 특정 인덱스로 설정합니다.
    - [`ARSET`](https://redis.io/docs/latest/commands/arset/) (v8.8.0): 배열의 한 인덱스부터 시작해 연속된 값을 하나 이상 설정합니다.

Redis 배열은 정수 인덱스(0부터 2⁶⁴−1까지)를 문자열 값에 매핑하는, 인덱스로 주소를 지정할 수 있는 희소 데이터 구조입니다. 리스트와 달리 시퀀스 안의 위치가 아니라 인덱스로 요소에 직접 접근하며, 채워진 슬롯 사이의 빈 공간을 할당하지 않고도 어떤 인덱스든 설정할 수 있습니다. 따라서 배열은 타임스탬프가 있는 이벤트 로그, 스트리밍 측정값의 링 버퍼, 슬라이딩 윈도 분석, 그 밖에 희소하거나 높은 인덱스에 접근하는 패턴이 있는 워크로드에 잘 맞습니다.

## 기본 사용법

[`ARSET`](https://redis.io/docs/latest/commands/arset/)으로 주어진 인덱스부터 연속된 값을 하나 이상 쓰고, [`ARGET`](https://redis.io/docs/latest/commands/arget/)으로 한 인덱스의 값을 읽습니다. 설정되지 않은 인덱스에 접근하면 nil 응답을 반환합니다.

=== "redis-cli"

    ```text
    > ARSET events:1 0 "login" "click" "purchase"
    (integer) 3
    > ARGET events:1 0
    "login"
    > ARGET events:1 999
    (nil)
    ```

=== "Python"

    ```python
    res1 = r.arset("events:1", 0, "login", "click", "purchase")
    print(res1)
    # >>> 3

    res2 = r.arget("events:1", 0)
    print(res2)
    # >>> login

    res3 = r.arget("events:1", 999)
    print(res3)
    # >>> None
    ```

ARSET으로 연속된 값을 쓰고 ARGET으로 단일 인덱스를 읽습니다. 설정되지 않은 인덱스는 nil을 반환합니다

연속되지 않은 임의의 인덱스에 값을 쓰려면 [`ARMSET`](https://redis.io/docs/latest/commands/armset/)을 사용합니다. 한 번의 왕복으로 여러 인덱스를 읽으려면 [`ARMGET`](https://redis.io/docs/latest/commands/armget/)을 사용합니다.

=== "redis-cli"

    ```text
    > ARMSET metrics 0 "10" 5 "20" 100 "30"
    (integer) 3
    > ARMGET metrics 0 5 100 999
    1) "10"
    2) "20"
    3) "30"
    4) (nil)
    ```

=== "Python"

    ```python
    res4 = r.armset("metrics", {0: "10", 5: "20", 100: "30"})
    print(res4)
    # >>> 3

    res5 = r.armget("metrics", 0, 5, 100, 999)
    print(res5)
    # >>> ['10', '20', '30', None]
    ```

ARMSET으로 연속되지 않은 임의의 인덱스에 쓰고 ARMGET으로 한 번의 왕복에 여러 인덱스 읽기

## 배열 길이와 요소 수

Redis 배열은 서로 다른 두 가지 크기를 제공합니다.

- [`ARLEN`](https://redis.io/docs/latest/commands/arlen/)은 *논리적 길이*, 즉 설정된 가장 높은 인덱스에 1을 더한 값을 반환합니다.
- [`ARCOUNT`](https://redis.io/docs/latest/commands/arcount/)는 *비어 있지 않은* 요소의 수를 반환합니다.

희소 배열에서는 이 값들이 크게 다를 수 있습니다.

=== "redis-cli"

    ```text
    > ARSET sparse 0 "a"
    (integer) 1
    > ARSET sparse 1000000 "b"
    (integer) 1
    > ARLEN sparse
    (integer) 1000001
    > ARCOUNT sparse
    (integer) 2
    ```

=== "Python"

    ```python
    res6 = r.arset("sparse", 0, "a")
    print(res6)
    # >>> 1

    res7 = r.arset("sparse", 1000000, "b")
    print(res7)
    # >>> 1

    res8 = r.arlen("sparse")
    print(res8)
    # >>> 1000001

    res9 = r.arcount("sparse")
    print(res9)
    # >>> 2
    ```

희소 배열에서 논리적 길이(ARLEN)와 비어 있지 않은 요소 수(ARCOUNT) 비교하기

## 범위 읽기

[`ARGETRANGE`](https://redis.io/docs/latest/commands/argetrange/)는 범위 안의 모든 위치를 인덱스 순서대로 반환하며, 빈 슬롯은 nil로 포함합니다. `start`와 `end`를 바꾸면 방향이 반대가 됩니다.

=== "redis-cli"

    ```text
    > ARMSET seq 0 "a" 1 "b" 3 "d"
    (integer) 3
    > ARGETRANGE seq 0 3
    1) "a"
    2) "b"
    3) (nil)
    4) "d"
    ```

=== "Python"

    ```python
    res10 = r.armset("seq", {0: "a", 1: "b", 3: "d"})
    print(res10)
    # >>> 3

    res11 = r.argetrange("seq", 0, 3)
    print(res11)
    # >>> ['a', 'b', None, 'd']
    ```

ARGETRANGE로 범위 안의 모든 위치를 읽습니다. 빈 슬롯은 nil로 반환됩니다

존재하는 요소만 순회하면서 값과 함께 인덱스를 가져오려면 [`ARSCAN`](https://redis.io/docs/latest/commands/arscan/)을 사용합니다. 빈 슬롯을 건너뛰고 인덱스-값 쌍의 배열을 반환하며, 선택적인 `LIMIT`으로 결과 크기를 제한할 수 있습니다.

=== "redis-cli"

    ```text
    > ARSCAN seq 0 3
    1) 1) (integer) 0
       2) "a"
    2) 1) (integer) 1
       2) "b"
    3) 1) (integer) 3
       2) "d"
    ```

=== "Python"

    ```python
    res12 = r.armset("seq", {0: "a", 1: "b", 3: "d"})
    print(res12)
    # >>> 3

    res13 = r.arscan("seq", 0, 3)
    for index, value in res13:
        print(f"{index} -> {value}")
    # >>> 0 -> a
    # >>> 1 -> b
    # >>> 3 -> d
    ```

ARSCAN으로 존재하는 요소만 순회하며 각 인덱스를 값과 함께 가져오기

## 순차 삽입

[`ARINSERT`](https://redis.io/docs/latest/commands/arinsert/)는 호출할 때마다 자동으로 전진하는 내부 커서를 사용해 값을 추가합니다. [`ARNEXT`](https://redis.io/docs/latest/commands/arnext/)로 다음 삽입이 이루어질 위치를 확인하고, [`ARSEEK`](https://redis.io/docs/latest/commands/arseek/)로 커서 위치를 옮길 수 있습니다.

=== "redis-cli"

    ```text
    > ARINSERT log "event1"
    (integer) 0
    > ARINSERT log "event2"
    (integer) 1
    > ARNEXT log
    (integer) 2
    > ARSEEK log 10
    (integer) 1
    > ARINSERT log "event3"
    (integer) 10
    ```

=== "Python"

    ```python
    res14 = r.arinsert("log", "event1")
    print(res14)
    # >>> 0

    res15 = r.arinsert("log", "event2")
    print(res15)
    # >>> 1

    res16 = r.arnext("log")
    print(res16)
    # >>> 2

    res17 = r.arseek("log", 10)
    print(res17)
    # >>> 1

    res18 = r.arinsert("log", "event3")
    print(res18)
    # >>> 10
    ```

자동으로 전진하는 커서를 사용하는 ARINSERT로 값을 추가하고, ARNEXT로 커서를 확인하고, ARSEEK로 위치 옮기기

## 링 버퍼 모드

[`ARRING`](https://redis.io/docs/latest/commands/arring/)은 배열을 고정 크기의 원형 버퍼로 만듭니다. 호출할 때마다 `insert_idx % size` 위치에 값을 삽입하며, 윈도가 가득 차면 인덱스 `0`으로 돌아가 가장 오래된 항목을 덮어씁니다.

=== "redis-cli"

    ```text
    > ARRING readings 3 "v0"
    (integer) 0
    > ARRING readings 3 "v1"
    (integer) 1
    > ARRING readings 3 "v2"
    (integer) 2
    > ARRING readings 3 "v3"
    (integer) 0
    > ARGET readings 0
    "v3"
    ```

=== "Python"

    ```python
    res19 = r.arring("readings", 3, "v0")
    print(res19)
    # >>> 0

    res20 = r.arring("readings", 3, "v1")
    print(res20)
    # >>> 1

    res21 = r.arring("readings", 3, "v2")
    print(res21)
    # >>> 2

    res22 = r.arring("readings", 3, "v3")
    print(res22)
    # >>> 0

    res23 = r.arget("readings", 0)
    print(res23)
    # >>> v3
    ```

ARRING으로 가득 차면 처음으로 돌아가 가장 오래된 항목을 덮어쓰는 고정 크기 원형 버퍼 유지하기

[`ARLASTITEMS`](https://redis.io/docs/latest/commands/arlastitems/)는 가장 최근에 삽입된 *N*개의 요소를 시간 순서대로 가져옵니다. 순서를 뒤집으려면 `REV` 플래그를 전달하세요.

=== "redis-cli"

    ```text
    > ARLASTITEMS readings 3
    1) "v1"
    2) "v2"
    3) "v3"
    > ARLASTITEMS readings 3 REV
    1) "v3"
    2) "v2"
    3) "v1"
    ```

=== "Python"

    ```python
    r.arring("readings", 3, "v0")
    r.arring("readings", 3, "v1")
    r.arring("readings", 3, "v2")
    r.arring("readings", 3, "v3")

    res24 = r.arlastitems("readings", 3)
    print(res24)
    # >>> ['v1', 'v2', 'v3']

    res25 = r.arlastitems("readings", 3, rev=True)
    print(res25)
    # >>> ['v3', 'v2', 'v1']
    ```

ARLASTITEMS로 가장 최근에 삽입된 요소 N개를 가져오고, 선택적으로 REV로 순서 뒤집기

## 집계 연산

[`AROP`](https://redis.io/docs/latest/commands/arop/)은 연속된 요소 범위를 한 번 훑어 집계를 수행합니다.

| 연산 | 설명 |
|-----------|-------------|
| `SUM` | 숫자 값의 합 |
| `MIN` | 최소 숫자 값 |
| `MAX` | 최대 숫자 값 |
| `AND` / `OR` / `XOR` | 정수 값의 비트 단위 연산 |
| `MATCH value` | `value`와 같은 요소의 수 |
| `USED` | 범위 안의 비어 있지 않은 요소의 수 |

=== "redis-cli"

    ```text
    > ARMSET scores 0 "10" 1 "20" 2 "30"
    (integer) 3
    > AROP scores 0 2 SUM
    "60"
    > AROP scores 0 2 MAX
    "30"
    > AROP scores 0 2 MATCH "10"
    (integer) 1
    ```

=== "Python"

    ```python
    res26 = r.armset("scores", {0: "10", 1: "20", 2: "30"})
    print(res26)
    # >>> 3

    res27 = r.arop("scores", 0, 2, ArrayAggregateOperations.SUM)
    print(res27)
    # >>> 60

    res28 = r.arop("scores", 0, 2, ArrayAggregateOperations.MAX)
    print(res28)
    # >>> 30

    res29 = r.arop("scores", 0, 2, ArrayAggregateOperations.MATCH, value="10")
    print(res29)
    # >>> 1
    ```

AROP으로 연속된 범위를 한 번 훑어 SUM, MAX, MATCH 개수 같은 집계 실행하기

## 요소 검색하기

[`ARGREP`](https://redis.io/docs/latest/commands/argrep/)은 범위 안에서 값이 하나 이상의 텍스트 술어와 일치하는 요소를 찾아 인덱스를 반환합니다. 빈 슬롯은 건너뜁니다. 네 가지 술어 형식을 지원합니다. `EXACT`(완전 일치), `MATCH`(부분 문자열), `GLOB`([`SCAN`](https://redis.io/docs/latest/commands/scan/) `MATCH`와 같은 와일드카드 구문), `RE`(정규 표현식)입니다. 여러 술어는 기본적으로 `OR`로 결합되고, 옵션을 지정하면 `AND`로 결합됩니다. 대소문자를 구분하지 않고 비교하려면 `NOCASE`를, 일치하는 값을 인덱스와 함께 반환하려면 `WITHVALUES`를, 일치 항목 수를 제한하려면 `LIMIT`을 전달하세요.

각 요소가 한 줄을 담는 로그 파일처럼 줄 번호로 인덱싱된 텍스트를 배열에 저장할 때 특히 유용합니다.

=== "redis-cli"

    ```text
    > DEL log
    (integer) 1
    > ARMSET log 0 "boot: ok" 1 "warn: disk" 2 "ERROR: cpu" 3 "info: ready" 4 "error: net"
    (integer) 5
    > ARGREP log - + MATCH "error" NOCASE
    1) (integer) 2
    2) (integer) 4
    > ARGREP log 0 4 GLOB "warn:*" OR GLOB "error:*" WITHVALUES
    1) 1) (integer) 1
       2) "warn: disk"
    2) 1) (integer) 4
       2) "error: net"
    ```

=== "Python"

    ```python
    res30 = r.armset(
        "log",
        {
            0: "boot: ok",
            1: "warn: disk",
            2: "ERROR: cpu",
            3: "info: ready",
            4: "error: net",
        },
    )
    print(res30)
    # >>> 5

    res31 = r.argrep(
        "log",
        0,
        4,
        [(ArrayPredicateType.MATCH, "error")],
        nocase=True,
    )
    print(res31)
    # >>> [2, 4]

    res32 = r.argrep(
        "log",
        0,
        4,
        [
            (ArrayPredicateType.GLOB, "warn:*"),
            (ArrayPredicateType.GLOB, "error:*"),
        ],
        combinator=ArrayPredicateCombinator.OR,
        withvalues=True,
    )
    print(res32)
    # >>> [[1, 'warn: disk'], [4, 'error: net']]
    ```

ARGREP으로 텍스트 술어(EXACT, MATCH, GLOB, RE)와 일치하는 요소를 찾고 AND나 OR로 결합하기

특수 값 `-`와 `+`는 배열의 첫 인덱스와 마지막 인덱스를 나타냅니다. [링 버퍼 모드](#ring-buffer-mode)와 결합하면 고정 크기 배열에 최근 로그 *N*줄을 담아 두고 제자리에서 검색할 수 있습니다.

## 요소 삭제하기

[`ARDEL`](https://redis.io/docs/latest/commands/ardel/)은 인덱스로 요소를 하나 이상 삭제하고 실제로 제거한 요소 수를 반환합니다. [`ARDELRANGE`](https://redis.io/docs/latest/commands/ardelrange/)는 인덱스 범위 안의 모든 요소를 제거합니다. `start`와 `end`를 바꾸어 쓸 수도 있습니다.

=== "redis-cli"

    ```text
    > ARDEL scores 1
    (integer) 1
    > ARDELRANGE scores 0 2
    (integer) 2
    ```

=== "Python"

    ```python
    res33 = r.armset("scores", {0: "10", 1: "20", 2: "30"})
    print(res33)
    # >>> 3

    res34 = r.ardel("scores", 1)
    print(res34)
    # >>> 1

    res35 = r.ardelrange("scores", (0, 2))
    print(res35)
    # >>> 2
    ```

ARDEL로 인덱스를 지정해 요소를 삭제하거나 ARDELRANGE로 인덱스 범위 전체 제거하기

마지막으로 남은 요소를 삭제하면 키가 완전히 제거됩니다.

## 내부 정보 확인하기

[`ARINFO`](https://redis.io/docs/latest/commands/arinfo/)는 논리적 길이, 요소 수, 다음 삽입 인덱스 등 배열의 내부 구조에 관한 메타데이터를 반환합니다. 채움 비율, 밀집 슬라이스와 희소 슬라이스의 수 같은 슬라이스별 통계를 포함하려면 `FULL` 옵션을 전달하세요.

```
> ARINFO readings
 1) "len"
 2) (integer) 3
 3) "count"
 4) (integer) 3
 5) "next-insert-index"
 6) (integer) 0
...
```

## 설정

다음 설정 매개변수가 배열의 동작에 영향을 줍니다.

- `array-slice-size`
- `array-sparse-kmax`
- `array-sparse-kmin`

자세한 내용은 [Redis 설정 페이지](../../operate/oss_and_stack/management/config.md)를 참고하세요.

## 성능

[`ARSET`](https://redis.io/docs/latest/commands/arset/), [`ARGET`](https://redis.io/docs/latest/commands/arget/), [`ARDEL`](https://redis.io/docs/latest/commands/ardel/), [`ARINSERT`](https://redis.io/docs/latest/commands/arinsert/), [`ARNEXT`](https://redis.io/docs/latest/commands/arnext/), [`ARSEEK`](https://redis.io/docs/latest/commands/arseek/), [`ARCOUNT`](https://redis.io/docs/latest/commands/arcount/), [`ARLEN`](https://redis.io/docs/latest/commands/arlen/)을 비롯한 대부분의 배열 명령은 O(1)입니다. [`ARGETRANGE`](https://redis.io/docs/latest/commands/argetrange/), [`ARSCAN`](https://redis.io/docs/latest/commands/arscan/), [`ARDELRANGE`](https://redis.io/docs/latest/commands/ardelrange/), [`AROP`](https://redis.io/docs/latest/commands/arop/), [`ARLASTITEMS`](https://redis.io/docs/latest/commands/arlastitems/)처럼 요소 N개를 다루는 연산은 O(N)입니다. 내부의 분할 배열 인코딩은 밀집 접근 패턴과 희소 접근 패턴을 모두 효율적으로 처리하므로 인덱스 사이의 큰 간격은 메모리를 거의 사용하지 않습니다.

## 대안

배열은 다른 Redis 컬렉션 타입을 대체하는 것이 아니라 보완합니다.

- 양쪽 끝에서 넣고 꺼내는 연산이 필요하거나 기존 요소 사이에 요소를 삽입해야 한다면 [Redis 리스트](lists.md)를 사용하세요.
- 숫자 인덱스가 아니라 필드 이름으로 값의 주소를 지정한다면 [Redis 해시](hashes.md)를 사용하세요.
- 소비자 그룹과 확인 응답이 있는 추가 전용 이벤트 로그가 필요하다면 [Redis 스트림](streams/index.md)을 사용하세요.

## 제한

[`ARGETRANGE`](https://redis.io/docs/latest/commands/argetrange/)는 실수로 큰 범위를 읽는 일을 막기 위해 호출당 요소 1,000,000개라는 고정 한도를 적용합니다.

배열은 [Active-Active 데이터베이스](https://redis.io/docs/latest/operate/rs/databases/active-active/)에서 지원되지 않습니다.
