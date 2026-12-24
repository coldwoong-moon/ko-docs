<!-- 원문: https://redis.io/docs/latest/develop/data-types/strings/bitfields/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 비트필드

Redis 비트필드 소개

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

Redis 비트필드를 사용하면 임의의 비트 길이를 가진 정수 값을 설정하고 증가시키고 가져올 수 있습니다. 예를 들어 부호 없는 1비트 정수부터 부호 있는 63비트 정수까지 무엇이든 다룰 수 있습니다.

이 값들은 바이너리로 인코딩된 Redis 문자열로 저장됩니다. 비트필드는 원자적인 읽기, 쓰기, 증가 연산을 지원하므로 카운터와 비슷한 숫자 값을 관리하기에 좋습니다.

## 예제

여러 자전거에 대해 두 가지 지표, 즉 현재 가격과 시간에 따른 소유자 수를 유지하고 싶다고 가정해 봅시다. 자전거마다 32비트 너비의 비트필드로 이 카운터를 표현할 수 있습니다.

- 자전거 1의 처음 가격은 1,000(오프셋 0의 카운터)이고 소유자가 있었던 적이 없습니다. 판매된 뒤에는 중고로 간주되어 새 상태를 반영해 가격이 즉시 떨어지고, 이제 소유자가 한 명 있습니다(오프셋 1). 꽤 시간이 지나 이 자전거는 클래식이 됩니다. 원래 소유자가 이익을 남기고 팔아 가격이 오르고 소유자 수도 늘어납니다. 마지막으로 자전거의 현재 가격과 소유자 수를 확인할 수 있습니다.

=== "redis-cli"

    ```text
    > BITFIELD bike:1:stats SET u32 #0 1000
    1) (integer) 0
    > BITFIELD bike:1:stats INCRBY u32 #0 -50 INCRBY u32 #1 1
    1) (integer) 950
    2) (integer) 1
    > BITFIELD bike:1:stats INCRBY u32 #0 500 INCRBY u32 #1 1
    1) (integer) 1450
    2) (integer) 2
    > BITFIELD bike:1:stats GET u32 #0 GET u32 #1
    1) (integer) 1450
    2) (integer) 2
    ```

=== "Python"

    ```python
    bf = r.bitfield("bike:1:stats")
    res1 = bf.set("u32", "#0", 1000).execute()
    print(res1)  # >>> [0]

    res2 = bf.incrby("u32", "#0", -50).incrby("u32", "#1", 1).execute()
    print(res2)  # >>> [950, 1]

    res3 = bf.incrby("u32", "#0", 500).incrby("u32", "#1", 1).execute()
    print(res3)  # >>> [1450, 2]

    res4 = bf.get("u32", "#0").get("u32", "#1").execute()
    print(res4)  # >>> [1450, 2]
    ```

비트필드 연산: 여러 카운터를 효율적으로 관리해야 할 때 BITFIELD로 임의의 비트 길이를 가진 정수 값을 원자적으로 설정하고 증가시키고 가져오기

## 성능

[`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/)는 O(n)이며, 여기서 *n*은 접근하는 카운터의 수입니다.
