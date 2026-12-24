<!-- 원문: https://redis.io/docs/latest/develop/data-types/strings/bitmaps/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 비트맵

Redis 비트맵 소개

??? note "비트맵/비트필드 명령 요약(명령 8개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=bitmap)

    - [`BITCOUNT`](https://redis.io/docs/latest/commands/bitcount/) (v2.6.0): 문자열에서 설정된 비트의 수를 셉니다(population counting).
    - [`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/) (v3.2.0): 문자열에 임의의 비트필드 정수 연산을 수행합니다.
    - [`BITFIELD_RO`](https://redis.io/docs/latest/commands/bitfield_ro/) (v6.0.0): 문자열에 임의의 읽기 전용 비트필드 정수 연산을 수행합니다.
    - [`BITOP`](https://redis.io/docs/latest/commands/bitop/) (v2.6.0): 여러 문자열에 비트 연산을 수행하고 결과를 저장합니다.
    - [`BITPOS`](https://redis.io/docs/latest/commands/bitpos/) (v2.8.7): 문자열에서 처음으로 설정된(1) 비트나 해제된(0) 비트를 찾습니다.
    - [`BITRANGEINTARRAY`](https://redis.io/docs/latest/commands/bitrangeintarray/) (v8.12.0): 비트맵의 범위에서 설정된 비트나 해제된 비트의 오프셋을 반환합니다.
    - [`GETBIT`](https://redis.io/docs/latest/commands/getbit/) (v2.2.0): 오프셋으로 비트 값을 반환합니다.
    - [`SETBIT`](https://redis.io/docs/latest/commands/setbit/) (v2.2.0): 문자열 값의 오프셋에 있는 비트를 설정하거나 해제합니다. 키가 없으면 만듭니다.

Redis 8.12부터 Redis는 두 가지 표현으로 비트맵을 저장할 수 있습니다.

- 기본적으로 비트맵은 비트 벡터처럼 취급되는 문자열에 정의된 비트 지향 연산의 집합입니다.
- 활성화하면 Redis는 대신 `bitmap-roaring` 압축 인코딩을 사용하는 별개의 네이티브 `bitmap` 타입으로 비트맵을 저장할 수 있습니다.

두 표현 모두 기존 비트 지향 명령을 지원합니다. 네이티브 비트맵은 설정된 비트의 오프셋을 정수 배열로 가져오는 것도 지원합니다. 기본 512MB `proto-max-bulk-len`을 사용하면 최대 2^32개의 서로 다른 비트를 주소로 지정할 수 있습니다.
네이티브 비트맵은 문자열이 아니므로 일반 문자열 명령이 작동하지 않습니다. 네이티브 표현을 활성화하기 전에 [Roaring 압축 비트맵](#roaring-compressed-bitmaps)을 참고하세요.

하나 이상의 비트맵에 비트 연산을 수행할 수 있습니다.
비트맵 사용 사례의 몇 가지 예는 다음과 같습니다.

- 집합의 멤버가 정수 0-N에 해당하는 경우의 효율적인 집합 표현.
- 각 비트가 특정 권한을 나타내는 객체 권한. 파일 시스템이 권한을 저장하는 방식과 비슷합니다.

## 예제

시골길을 달리는 사이클 선수 1000명이 있고, 자전거에 0-999로 번호가 매겨진 센서가 있다고 가정해 보겠습니다.
선수의 상태를 확인하기 위해 주어진 센서가 한 시간 안에 추적 서버에 핑을 보냈는지 빠르게 확인하려고 합니다.

키가 현재 시간을 참조하는 비트맵을 사용하여 이 시나리오를 나타낼 수 있습니다.

- 선수 123이 2024년 1월 1일 00:00 시간대에 서버에 핑을 보냅니다. 그런 다음 선수 123이 서버에 핑을 보냈는지 확인할 수 있습니다. 선수 456이 같은 시간대에 서버에 핑을 보냈는지도 확인할 수 있습니다.

=== "redis-cli"

    ```text
    > SETBIT pings:2024-01-01-00:00 123 1
    (integer) 0
    > GETBIT pings:2024-01-01-00:00 123
    1
    > GETBIT pings:2024-01-01-00:00 456
    0
    ```

=== "Python"

    ```python
    res1 = r.setbit("pings:2024-01-01-00:00", 123, 1)
    print(res1)  # >>> 0

    res2 = r.getbit("pings:2024-01-01-00:00", 123)
    print(res2)  # >>> 1

    res3 = r.getbit("pings:2024-01-01-00:00", 456)
    print(res3)  # >>> 0
    ```

기초: SETBIT과 GETBIT을 사용하여 개별 비트를 설정하고 가져와 이진 상태 추적하기

## 비트 연산

비트 연산은 두 그룹으로 나뉩니다. 비트를 1 또는 0으로 설정하거나 값을 가져오는 것과 같은 상수 시간 단일 비트 연산과, 주어진 비트 범위에서 설정된 비트 수를 세는 것(예: 모집단 계수)과 같은 비트 그룹에 대한 연산입니다.

비트맵의 가장 큰 장점 중 하나는 정보를 저장할 때 공간을 극도로 절약하는 경우가 많다는 것입니다. 예를 들어 서로 다른 사용자를 증가하는 사용자 ID로 나타내는 시스템에서는, 단 512MB의 메모리를 사용하여 40억 명의 사용자에 대한 단일 비트 정보(예: 사용자가 뉴스레터를 받고 싶어 하는지 여부)를 기억할 수 있습니다.

[`SETBIT`](https://redis.io/docs/latest/commands/setbit/) 명령은 첫 번째 인수로 비트 번호를, 두 번째 인수로 비트에 설정할 값인 1 또는 0을 받습니다. 주소로 지정한 비트가 현재 문자열 길이를 벗어나면 명령이 문자열을 자동으로 확장합니다.

[`GETBIT`](https://redis.io/docs/latest/commands/getbit/)은 지정된 인덱스에 있는 비트의 값을 반환하기만 합니다.
범위를 벗어난 비트(대상 키에 저장된 문자열의 길이를 벗어난 비트를 주소로 지정하는 경우)는 항상 0으로 간주합니다.

비트 그룹에 작동하는 명령은 세 가지입니다.

1. [`BITOP`](https://redis.io/docs/latest/commands/bitop/)은 서로 다른 문자열 사이에 비트 연산을 수행합니다. 제공되는 연산자는 `AND`, `OR`, `XOR`, `NOT`, `DIFF`, `DIFF1`, `ANDOR`, `ONE`입니다.
2. [`BITCOUNT`](https://redis.io/docs/latest/commands/bitcount/)는 모집단 계수를 수행하여 1로 설정된 비트의 수를 보고합니다.
3. [`BITPOS`](https://redis.io/docs/latest/commands/bitpos/)는 지정된 값 0 또는 1을 가진 첫 번째 비트를 찾습니다.

[`BITPOS`](https://redis.io/docs/latest/commands/bitpos/)와 [`BITCOUNT`](https://redis.io/docs/latest/commands/bitcount/)는 모두 문자열 전체 길이에 대해 실행하는 대신 문자열의 바이트 범위로 작동할 수 있습니다. 비트맵에 설정된 비트의 수를 간단하게 확인할 수 있습니다.

=== "redis-cli"

    ```text
    > BITCOUNT pings:2024-01-01-00:00
    (integer) 1
    ```

=== "Python"

    ```python
    res4 = r.bitcount("pings:2024-01-01-00:00")
    print(res4)  # >>> 1
    ```

비트 세기: 모집단 수를 구해야 할 때 BITCOUNT를 사용하여 비트맵에 설정된 비트 수 세기

예를 들어 웹 사이트 사용자의 가장 긴 연속 일일 방문 기록을 알고 싶다고 가정해 보겠습니다. 웹 사이트를 공개한 날인 0부터 날짜를 세기 시작하고, 사용자가 웹 사이트를 방문할 때마다 [`SETBIT`](https://redis.io/docs/latest/commands/setbit/)으로 비트를 설정합니다. 비트 인덱스로는 현재 unix 시간에서 초기 오프셋을 뺀 다음 하루의 초 수(일반적으로 3600\*24)로 나누면 됩니다.

이렇게 하면 각 사용자에 대해 매일의 방문 정보가 들어 있는 작은 문자열을 갖게 됩니다. [`BITCOUNT`](https://redis.io/docs/latest/commands/bitcount/)를 사용하면 주어진 사용자가 웹 사이트를 방문한 일수를 쉽게 구할 수 있고, [`BITPOS`](https://redis.io/docs/latest/commands/bitpos/)를 몇 번 호출하거나 클라이언트 쪽에서 비트맵을 가져와 분석하기만 하면 가장 긴 연속 기록을 쉽게 계산할 수 있습니다.

### 비트 연산

[`BITOP`](https://redis.io/docs/latest/commands/bitop/) 명령은 둘 이상의 원본 키에 비트 연산을 수행하고 결과를 대상 키에 저장합니다.

아래 예제에서는 세 개의 키 `A`(비트 패턴 `11011000`), `B`(`00011001`), `C`(`01101100`)를 사용하여 사용 가능한 연산을 보여 줍니다.

![Bitop 설정](../../../../../redis/img/dev_bitmap_BitopSetup.svg)

비트에 왼쪽에서 오른쪽으로 0부터 번호를 매기면, 다음 `SETBIT` 명령으로 이러한 비트맵을 만들 수 있습니다.

=== "redis-cli"

    ```text
    > SETBIT A 0 1
    (integer) 0
    > SETBIT A 1 1
    (integer) 0
    > SETBIT A 3 1
    (integer) 0
    > SETBIT A 4 1
    (integer) 0
    > GET A
    "\xd8"
    # Hex value: 0xd8 = 0b11011000

    > SETBIT B 3 1
    (integer) 0
    > SETBIT B 4 1
    (integer) 0
    > SETBIT B 7 1
    (integer) 0
    > GET B
    "\x19"
    # Hex value: 0x19 = 0b00011001

    > SETBIT C 1 1
    (integer) 0
    > SETBIT C 2 1
    (integer) 0
    > SETBIT C 4 1
    (integer) 0
    > SETBIT C 5 1
    (integer) 0
    > GET C
    "l"
    # ASCII "l" = hex 0x6c = 0b01101100
    ```

=== "Python"

    ```python
    r.setbit("A", 0, 1)
    r.setbit("A", 1, 1)
    r.setbit("A", 3, 1)
    r.setbit("A", 4, 1)

    res5 = r.get("A")
    print("{:08b}".format(int.from_bytes(res5, "big")))
    # >>> 11011000

    r.setbit("B", 3, 1)
    r.setbit("B", 4, 1)
    r.setbit("B", 7, 1)

    res6 = r.get("B")
    print("{:08b}".format(int.from_bytes(res6, "big")))
    # >>> 00011001

    r.setbit("C", 1, 1)
    r.setbit("C", 2, 1)
    r.setbit("C", 4, 1)
    r.setbit("C", 5, 1)

    res7 = r.get("C")
    print("{:08b}".format(int.from_bytes(res7, "big")))
    # >>> 01101100
    ```

비트 연산을 위한 설정: SETBIT을 사용하여 비트 연산을 시연하기 위한 여러 비트맵 만들기

#### `AND`

모든 원본 키에서 비트가 설정된 경우에만 대상 키의 비트를 1로 설정합니다.

![Bitop AND](../../../../../redis/img/dev_bitmap_BitopAnd.svg)

=== "redis-cli"

    ```text
    > BITOP AND R A B C
    (integer) 1
    > GET R
    "\b"
    # ASCII "\b" (backspace) = hex 0x08 = 0b00001000
    ```

=== "Python"

    ```python
    r.bitop("AND", "R", "A", "B", "C")
    res8 = r.get("R")
    print("{:08b}".format(int.from_bytes(res8, "big")))
    # >>> 00001000
    ```

AND 연산: 여러 집합에서 공통 비트를 찾아야 할 때 BITOP AND를 사용하여 모든 원본 비트맵에 설정된 비트 찾기

#### `OR`

원본 키 중 하나 이상에서 비트가 설정되어 있으면 대상 키의 비트를 1로 설정합니다.

![Bitop OR](../../../../../redis/img/dev_bitmap_BitopOr.svg)

=== "redis-cli"

    ```text
    > BITOP OR R A B C
    (integer) 1
    > GET R
    "\xfd"
    # Hex value: 0xfd = 0b11111101
    ```

=== "Python"

    ```python
    r.bitop("OR", "R", "A", "B", "C")
    res9 = r.get("R")
    print("{:08b}".format(int.from_bytes(res9, "big")))
    # >>> 11111101
    ```

OR 연산: 여러 집합을 결합해야 할 때 BITOP OR를 사용하여 하나 이상의 원본 비트맵에 설정된 비트 찾기

#### `XOR`

원본 키가 두 개인 경우, 두 키에서 비트의 값이 다르면 대상 키의 비트를 1로 설정합니다. 원본 키가 세 개 이상인 경우, 처음 두 키를 XOR한 결과를 다음 키와 XOR하는 식으로 계속합니다.

![Bitop XOR](../../../../../redis/img/dev_bitmap_BitopXor.svg)

=== "redis-cli"

    ```text
    > BITOP XOR R A B
    (integer) 1
    > GET R
    "\xc1"
    # Hex value: 0xc1 = 0b11000001
    ```

=== "Python"

    ```python
    r.bitop("XOR", "R", "A", "B")
    res10 = r.get("R")
    print("{:08b}".format(int.from_bytes(res10, "big")))
    # >>> 11000001
    ```

XOR 연산: 차이점을 식별해야 할 때 BITOP XOR를 사용하여 비트맵 간에 다른 비트 찾기

#### `NOT`

원본 키에서 비트가 설정되어 있지 않으면 대상 키의 비트를 1로 설정합니다(유일한 단항 연산자입니다).

![Bitop NOT](../../../../../redis/img/dev_bitmap_BitopNot.svg)

=== "redis-cli"

    ```text
    > BITOP NOT R A
    (integer) 1
    > GET R
    "'"
    # ASCII "'" (single quote) = hex 0x27 = 0b00100111
    ```

=== "Python"

    ```python
    r.bitop("NOT", "R", "A")
    res11 = r.get("R")
    print("{:08b}".format(int.from_bytes(res11, "big")))
    # >>> 00100111
    ```

NOT 연산: 집합을 부정해야 할 때 BITOP NOT을 사용하여 비트맵의 모든 비트 반전하기

#### `DIFF`

첫 번째 원본 키에는 비트가 설정되어 있지만 다른 원본 키에는 전혀 설정되어 있지 않으면 대상 키의 비트를 1로 설정합니다.

![Bitop DIFF](../../../../../redis/img/dev_bitmap_BitopDiff.svg)

=== "redis-cli"

    ```text
    > BITOP DIFF R A B C
    (integer) 1
    > GET R
    "\x80"
    # Hex value: 0x80 = 0b10000000
    ```

=== "Python"

    ```python
    r.bitop("DIFF", "R", "A", "B", "C")
    res12 = r.get("R")
    print("{:08b}".format(int.from_bytes(res12, "big")))
    # >>> 10000000
    ```

DIFF 연산: 집합의 차집합이 필요할 때 BITOP DIFF를 사용하여 첫 번째 비트맵에는 설정되어 있지만 다른 비트맵에는 설정되지 않은 비트 찾기

#### `DIFF1`

첫 번째 원본 키에는 비트가 설정되어 있지 않지만 다른 원본 키 중 하나 이상에 설정되어 있으면 대상 키의 비트를 1로 설정합니다.

![Bitop DIFF1](../../../../../redis/img/dev_bitmap_BitopDiff1.svg)

=== "redis-cli"

    ```text
    > BITOP DIFF1 R A B C
    (integer) 1
    > GET R
    "%"
    # ASCII "%" (percent) = hex 0x25 = 0b00100101
    ```

=== "Python"

    ```python
    r.bitop("DIFF1", "R", "A", "B", "C")
    res13 = r.get("R")
    print("{:08b}".format(int.from_bytes(res13, "big")))
    # >>> 00100101
    ```

DIFF1 연산: 역차집합이 필요할 때 BITOP DIFF1을 사용하여 첫 번째 비트맵에는 없지만 다른 비트맵 중 하나 이상에 있는 비트 찾기

#### `ANDOR`

첫 번째 원본 키에 비트가 설정되어 있고 다른 원본 키 중 하나 이상에도 설정되어 있으면 대상 키의 비트를 1로 설정합니다.

![Bitop ANDOR](../../../../../redis/img/dev_bitmap_BitopAndOr.svg)

=== "redis-cli"

    ```text
    > BITOP ANDOR R A B C
    (integer) 1
    > GET R
    "X"
    # ASCII "X" = hex 0x58 = 0b01011000
    ```

=== "Python"

    ```python
    r.bitop("ANDOR", "R", "A", "B", "C")
    res14 = r.get("R")
    print("{:08b}".format(int.from_bytes(res14, "big")))
    # >>> 01011000
    ```

ANDOR 연산: 합집합과의 교집합이 필요할 때 BITOP ANDOR를 사용하여 첫 번째 비트맵과 다른 비트맵 중 하나 이상에 있는 비트 찾기

#### `ONE`

원본 키 중 정확히 하나에만 비트가 설정되어 있으면 대상 키의 비트를 1로 설정합니다.

![Bitop ONE](../../../../../redis/img/dev_bitmap_BitopOne.svg)

=== "redis-cli"

    ```text
    > BITOP ONE R A B C
    (integer) 1
    > GET R
    "\xa5"
    # Hex value: 0xa5 = 0b10100101
    ```

=== "Python"

    ```python
    r.bitop("ONE", "R", "A", "B", "C")
    res15 = r.get("R")
    print("{:08b}".format(int.from_bytes(res15, "big")))
    # >>> 10100101
    ```

ONE 연산: 배타적 멤버십이 필요할 때 BITOP ONE을 사용하여 정확히 하나의 비트맵에만 설정된 비트 찾기

## Roaring 압축 비트맵 {#roaring-compressed-bitmaps}

문자열 기반 비트맵은 주소로 지정된 가장 높은 비트까지 바이트를 할당합니다. 이는 밀집된 비트맵에는 효율적이지만, 넓은 범위에 적은 수의 설정된 비트가 퍼져 있으면 문자열의 대부분이 0으로 채워질 수 있습니다.

네이티브 Roaring 비트맵은 같은 논리적 바이트 길이와 비트맵 명령 동작을 유지하면서 설정된 비트의 위치를 압축된 컨테이너에 저장합니다. 이는 큰 정수 ID 공간에 대한 멤버십 인덱스나 이벤트 인덱스 같은 희소 비트맵의 메모리 사용을 줄일 수 있습니다. 설정된 비트가 길게 이어지는 경우에도 잘 압축될 수 있습니다. 압축된 컨테이너에는 자체 메타데이터가 있으므로, 작은 비트맵과 불규칙하게 밀집된 비트맵은 문자열과 같거나 더 많은 메모리를 사용할 수 있습니다. 워크로드에 Roaring 비트맵을 활성화하기 전에 대표적인 데이터로 [`MEMORY USAGE`](https://redis.io/docs/latest/commands/memory-usage/)와 명령 지연 시간을 비교하세요.

### Roaring 비트맵 생성 활성화하기

`bitmap-default-roaring` 구성 매개변수는 기본적으로 `no`입니다. Redis 구성 파일에서 `yes`로 설정하거나, 실행 중에 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)으로 활성화하세요.

```redis
> CONFIG SET bitmap-default-roaring yes
OK
> SETBIT events:2026-07 1000000 1
(integer) 0
> TYPE events:2026-07
bitmap
> OBJECT ENCODING events:2026-07
"bitmap-roaring"
> BITCOUNT events:2026-07
(integer) 1
> GET events:2026-07
(error) WRONGTYPE Operation against a key holding the wrong kind of value
```

구성을 변경해도 기존 키가 즉시 변환되지는 않습니다.

- `bitmap-default-roaring no`를 사용하면 [`SETBIT`](https://redis.io/docs/latest/commands/setbit/)과 [`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/)의 쓰기 형식은 문자열 기반 비트맵을 만듭니다. 기존 네이티브 비트맵은 네이티브로 유지되며 계속 비트맵 명령을 받습니다.
- `bitmap-default-roaring yes`를 사용하면 이러한 명령은 없는 키를 네이티브 비트맵으로 만듭니다. 기존 문자열에 쓰면 쓰기를 적용하기 전에 전체 문자열을 네이티브 비트맵으로 변환합니다. 변환할 때 비트, 논리적 길이, 만료 시간, 키 메타데이터가 유지됩니다.
- 읽기 전용 비트맵 명령은 문자열의 저장된 표현을 변경하지 않습니다. 이 설정과 관계없이 [`SET`](https://redis.io/docs/latest/commands/set/)도 계속 문자열을 만듭니다.
- 설정이 `yes`이면 [`BITOP`](https://redis.io/docs/latest/commands/bitop/)은 비어 있지 않은 결과를 네이티브 대상으로 저장합니다. 설정이 `no`이면 원본 중 하나 이상이 네이티브인 경우 대상이 네이티브가 되고, 원본이 문자열뿐인 연산은 문자열 대상을 생성합니다.

네이티브 비트맵의 내용을 유지하면서 다시 문자열로 변환하는 명령은 없습니다. `SET`은 다른 모든 Redis 타입을 대체할 수 있는 것처럼 네이티브 비트맵을 새 문자열 값으로 대체할 수 있습니다.

### 명령과 타입의 호환성

[`SETBIT`](https://redis.io/docs/latest/commands/setbit/),
[`GETBIT`](https://redis.io/docs/latest/commands/getbit/),
[`BITCOUNT`](https://redis.io/docs/latest/commands/bitcount/),
[`BITPOS`](https://redis.io/docs/latest/commands/bitpos/),
[`BITOP`](https://redis.io/docs/latest/commands/bitop/),
[`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/),
[`BITFIELD_RO`](https://redis.io/docs/latest/commands/bitfield_ro/)는 두 표현 모두에서 작동하며 기존 응답 및 범위 의미 체계를 유지합니다. 현재 논리적 끝을 넘어선 위치에 0 비트를 설정하면 어느 표현이든 확장되고, 이전 끝과 새 끝 사이의 비트는 0으로 읽힙니다. 이 목록의 읽기 전용 명령은 `bitmap-default-roaring`과 관계없이 문자열과 네이티브 비트맵을 받습니다.

[`BITRANGEINTARRAY`](https://redis.io/docs/latest/commands/bitrangeintarray/)도 어느 설정에서든 두 표현을 모두 읽습니다. 문자열을 변환하지 않고 직접 읽으며 바이트, 타입, 만료 시간을 변경하지 않습니다.

표현은 의도적으로 클라이언트에 보이도록 되어 있습니다.

- [`TYPE`](https://redis.io/docs/latest/commands/type/)은 문자열 기반 비트맵에 대해 `string`을, 네이티브 비트맵에 대해 `bitmap`을 반환합니다.
- [`OBJECT ENCODING`](https://redis.io/docs/latest/commands/object-encoding/)은 네이티브 비트맵에 대해 `bitmap-roaring`을 반환합니다.
- [`GET`](https://redis.io/docs/latest/commands/get/), [`STRLEN`](https://redis.io/docs/latest/commands/strlen/), [`GETRANGE`](https://redis.io/docs/latest/commands/getrange/), [`APPEND`](https://redis.io/docs/latest/commands/append/)와 같은 일반 문자열 명령은 네이티브 비트맵에 대해 잘못된 타입 오류를 반환합니다. 문자열 명령으로 비트맵 바이트를 읽거나 수정하는 애플리케이션은 기본 문자열 표현을 계속 사용해야 합니다.

두 표현 모두 `proto-max-bulk-len`에 따라 허용되는 비트 오프셋을 제한합니다. 이 제한이 더 높았을 때 만들거나 로드한 기존 비트맵은 논리적 길이가 더 길 수 있습니다. [`BITOP`](https://redis.io/docs/latest/commands/bitop/)은 이러한 원본의 전체 논리적 길이에 작동합니다. 특히 `BITOP NOT`은 해당 길이의 밀집된 결과를 할당할 수 있으므로, 제한을 낮추기 전에 메모리 비용을 고려하세요.

### 일치하는 비트 오프셋 가져오기

[`BITRANGEINTARRAY`](https://redis.io/docs/latest/commands/bitrangeintarray/)는 설정된 비트의 오프셋을 오름차순으로 반환하거나, `ZEROS`를 사용하면 해제된 비트의 오프셋을 반환합니다.
`BITRANGEINTARRAY key start end [BYTE|BIT] [LIMIT count] [ZEROS]`.
key, start, end는 필수입니다. 범위는 `BITCOUNT`를 따릅니다. 기본적으로 바이트 오프셋이고, `BIT`을 사용하면 비트 오프셋이며, 음수 인덱스는 끝에서부터 셉니다.
반환되는 오프셋은 항상 비트 오프셋입니다.

```text
> CONFIG SET bitmap-default-roaring yes
OK
> SETBIT members 1 1
(integer) 0
> SETBIT members 7 1
(integer) 0
> SETBIT members 9 1
(integer) 0
> SETBIT members 30 1
(integer) 0
> BITRANGEINTARRAY members 0 -1
1) (integer) 1
2) (integer) 7
3) (integer) 9
4) (integer) 30
> BITRANGEINTARRAY members 28 31 BIT ZEROS
1) (integer) 28
2) (integer) 29
3) (integer) 31
> BITRANGEINTARRAY members 0 -1 BIT LIMIT 2
1) (integer) 1
2) (integer) 7
> BITRANGEINTARRAY members 8 -1 BIT LIMIT 2
1) (integer) 9
2) (integer) 30
> BITRANGEINTARRAY members 0 -1 BYTE LIMIT 1
1) (integer) 1
2) (integer) 7
> BITRANGEINTARRAY members 1 -1 BYTE LIMIT 1
1) (integer) 9
```

오프셋 가져오기: 개수만이 아니라 비트의 위치가 필요할 때 BITRANGEINTARRAY를 사용하여 범위 안의 설정된 비트나 해제된 비트의 오프셋을 나열하고 LIMIT으로 페이지 단위로 처리하기

!!! note "참고"

    C# 예제는 `StackExchange.Redis` v3.5.0 이상의 `StringBitPositions`를 사용하며, `NRedisStack` v1.9.0 이상이 이를 설치합니다. 이 메서드는 실험적(진단 `SER011`)이며 변경될 수 있습니다. `ZEROS`처럼 해제된 비트를 나열하려면 `bit` 인수에 `false`를 전달하세요.

설정된 비트와 해제된 비트의 열거는 모두 값의 논리적 길이 안에서 이루어집니다.
없는 키, 빈 값, 빈 범위는 빈 배열을 반환합니다.
문자열과 네이티브 비트맵은 `bitmap-default-roaring`의 어느 설정에서든 작동하며, 다른 타입은 `WRONGTYPE`을 반환합니다.

페이지 전체에서 같은 끝, 단위, `ZEROS` 설정을 유지하세요.
페이지를 나누는 경우 `BIT LIMIT count`는 최대 `count`개의 오프셋을 반환합니다. 마지막으로 반환된 오프셋 + 1에서 다시 시작하세요. `BYTE LIMIT count`는 `count`번째 일치 항목이 들어 있는 바이트를 끝까지 처리하므로 최대 7개의 오프셋을 더 반환할 수 있습니다. floor(마지막 오프셋 / 8) + 1에서 다시 시작하세요. `LIMIT 0`은 빈 배열을 반환하며, 음수 개수는 오류입니다. 페이지에 `count`개보다 적은 결과가 있으면 중지하세요. 가득 찬 페이지 뒤에 마지막 빈 페이지가 이어질 수 있습니다.

개별 호출은 스냅샷을 공유하지 않으므로, 쓰기로 인해 나머지 일치 항목이 변경될 수 있습니다.
문자열은 변환 없이 요청된 범위에서 제자리에서 스캔합니다.
`LIMIT`은 페이지가 완성되면 스캔을 중지합니다. 응답 크기는 오프셋 수에 따라 커지며, 클라이언트 출력 버퍼 제한은 여전히 적용됩니다.

범위와 페이지 나누기에 대한 자세한 내용은 [명령 레퍼런스](https://redis.io/docs/latest/commands/bitrangeintarray/)를, 벤치마크 방법론과 redis-roaring과의 과거 비교는 [정수 배열 명령 벤치마크](bitmap-intarray-benchmarks.md)를 참고하세요.

### 영속성과 복제

RDB 스냅샷, [`DUMP`](https://redis.io/docs/latest/commands/dump/)와 [`RESTORE`](https://redis.io/docs/latest/commands/restore/), AOF 재작성, 복제는 네이티브 비트맵 타입을 유지합니다. `bitmap-default-roaring`이 `yes`여서 쓰기가 네이티브 비트맵을 만들거나 변환하면, Redis는 표현 전환을 명시적으로 전파하므로 복제본의 로컬 설정이 다르더라도 같은 타입이 생성됩니다.

`SETBIT`과 쓰기 `BITFIELD` 작업의 경우, Redis는 비트맵 명령 앞에 표현 전환을 [`BITCONVERT`](https://redis.io/docs/latest/commands/bitconvert/)로 기록합니다. `BITOP`의 경우 Redis는 `bitmap-default-roaring`으로 선택된 네이티브 결과를 유지하기 위해 [`BITROAROP`](https://redis.io/docs/latest/commands/bitroarop/)을 사용합니다.
이러한 명령은 내부 복제와 AOF 로드용으로 예약되어 있습니다. 일반 클라이언트는 이를 호출하거나 `COMMAND` 내부 검사를 통해 발견할 수 없으며, 직접 호출하면 `ERR unknown command`를 반환합니다. 애플리케이션은 공개 비트맵 명령과 `bitmap-default-roaring`을 사용하여 네이티브 비트맵을 만들고 수정해야 합니다.

!!! warning "경고"

    프라이머리에서 Roaring 비트맵 생성을 활성화하기 전에, 모든 복제본과 해당 RDB, DUMP 페이로드 또는 AOF를 로드할 모든 Redis 서버를 업그레이드하세요. 이전 버전은 네이티브 비트맵 영속성 형식을 이해하지 못합니다.

## 비트맵을 여러 키로 나누기

비트맵은 여러 키로 나누기가 간단합니다. 예를 들어 데이터세트를 샤딩하기 위해서, 그리고 일반적으로 거대한 키로 작업하는 것을 피하는 편이 좋기 때문입니다. 모든 비트를 한 키에 설정하는 대신 비트맵을 여러 키로 나누는 간단한 전략은, 키당 M비트를 저장하고 `bit-number/M`으로 키 이름을, `bit-number MOD M`으로 키 안에서 주소로 지정할 N번째 비트를 얻는 것입니다.

## 성능

[`SETBIT`](https://redis.io/docs/latest/commands/setbit/)과 [`GETBIT`](https://redis.io/docs/latest/commands/getbit/)은 O(1)입니다.
[`BITOP`](https://redis.io/docs/latest/commands/bitop/)은 O(n)이며, 여기서 *n*은 가장 긴 원본 비트맵의 논리적 길이입니다.
Roaring 비트맵의 경우 실제 CPU 및 메모리 비용은 설정된 비트의 분포와 그 결과로 생기는 압축된 컨테이너에도 달려 있습니다. 특히 `BITOP NOT`은 희소 비트맵을 밀집된 결과로 바꿀 수 있습니다. 표현을 선택할 때는 대표적인 데이터와 작업으로 벤치마크하세요.

## 더 알아보기

- [Redis Bitmaps Explained](https://www.youtube.com/watch?v=oj8LdJQjhJo)에서는 온라인 게임의 맵 탐험에 비트맵을 사용하는 방법을 알려 줍니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)에서는 Redis 비트맵을 자세히 다룹니다.
