<!-- 원문: https://redis.io/docs/latest/develop/data-types/strings/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 문자열

Redis 문자열 소개

??? note "문자열 명령 요약(명령 26개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=string)

    - [`APPEND`](https://redis.io/docs/latest/commands/append/) (v2.0.0): 키의 값에 문자열을 덧붙입니다. 키가 없으면 만듭니다.
    - [`DECR`](https://redis.io/docs/latest/commands/decr/) (v1.0.0): 키의 정수 값을 1만큼 감소시킵니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`DECRBY`](https://redis.io/docs/latest/commands/decrby/) (v1.0.0): 키의 정수 값에서 지정한 수를 뺍니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`DELEX`](https://redis.io/docs/latest/commands/delex/) (v8.4.0): 값 또는 다이제스트 비교에 따라 지정한 키를 조건부로 제거합니다.
    - [`DIGEST`](https://redis.io/docs/latest/commands/digest/) (v8.4.0): 문자열 값의 XXH3 해시를 반환합니다.
    - [`GET`](https://redis.io/docs/latest/commands/get/) (v1.0.0): 키의 문자열 값을 반환합니다.
    - [`GETDEL`](https://redis.io/docs/latest/commands/getdel/) (v6.2.0): 키를 삭제한 뒤 그 문자열 값을 반환합니다.
    - [`GETEX`](https://redis.io/docs/latest/commands/getex/) (v6.2.0): 키의 만료 시간을 설정한 뒤 그 문자열 값을 반환합니다.
    - [`GETRANGE`](https://redis.io/docs/latest/commands/getrange/) (v2.4.0): 키에 저장된 문자열의 부분 문자열을 반환합니다.
    - [`GETSET`](https://redis.io/docs/latest/commands/getset/) (v1.0.0): 키를 새 값으로 설정한 뒤 이전 문자열 값을 반환합니다.
    - [`INCR`](https://redis.io/docs/latest/commands/incr/) (v1.0.0): 키의 정수 값을 1만큼 증가시킵니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`INCRBY`](https://redis.io/docs/latest/commands/incrby/) (v1.0.0): 키의 정수 값을 지정한 수만큼 증가시킵니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`INCRBYFLOAT`](https://redis.io/docs/latest/commands/incrbyfloat/) (v2.6.0): 키의 부동소수점 값을 지정한 수만큼 증가시킵니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`INCREX`](https://redis.io/docs/latest/commands/increx/) (v8.8.0): 키의 숫자 값을 지정한 수만큼 증가시키고 만료 시간을 설정합니다. 키가 없으면 초깃값으로 0을 사용합니다.
    - [`LCS`](https://redis.io/docs/latest/commands/lcs/) (v7.0.0): 가장 긴 공통 부분 문자열을 찾습니다.
    - [`MGET`](https://redis.io/docs/latest/commands/mget/) (v1.0.0): 키 하나 이상의 문자열 값을 원자적으로 반환합니다.
    - [`MSET`](https://redis.io/docs/latest/commands/mset/) (v1.0.1): 키 하나 이상의 문자열 값을 원자적으로 만들거나 수정합니다.
    - [`MSETEX`](https://redis.io/docs/latest/commands/msetex/) (v8.4.0): 단일 연산으로 여러 문자열 키를 공통 만료와 함께 원자적으로 설정합니다. 조건 플래그와 만료 플래그가 어떤 순서로든 나타날 수 있는 유연한 인수 구문 분석을 지원합니다.
    - [`MSETNX`](https://redis.io/docs/latest/commands/msetnx/) (v1.0.1): 모든 키가 존재하지 않을 때만 키 하나 이상의 문자열 값을 원자적으로 수정합니다.
    - [`PSETEX`](https://redis.io/docs/latest/commands/psetex/) (v2.6.0): 키의 문자열 값과 밀리초 단위 만료 시간을 함께 설정합니다. 키가 없으면 만듭니다.
    - [`SET`](https://redis.io/docs/latest/commands/set/) (v1.0.0): 타입에 관계없이 키의 문자열 값을 설정합니다. 키가 없으면 만듭니다.
    - [`SETEX`](https://redis.io/docs/latest/commands/setex/) (v2.0.0): 키의 문자열 값과 만료 시간을 설정합니다. 키가 없으면 만듭니다.
    - [`SETNX`](https://redis.io/docs/latest/commands/setnx/) (v1.0.0): 키가 없을 때만 키의 문자열 값을 설정합니다.
    - [`SETRANGE`](https://redis.io/docs/latest/commands/setrange/) (v2.2.0): 오프셋을 기준으로 문자열 값의 일부를 다른 값으로 덮어씁니다. 키가 없으면 만듭니다.
    - [`STRLEN`](https://redis.io/docs/latest/commands/strlen/) (v2.2.0): 문자열 값의 길이를 반환합니다.
    - [`SUBSTR`](https://redis.io/docs/latest/commands/substr/) (v1.0.0): 문자열 값에서 부분 문자열을 반환합니다.

Redis 문자열은 텍스트, 직렬화된 객체, 바이너리 배열을 포함한 바이트 시퀀스를 저장합니다. 따라서 문자열은 Redis 키에 연결할 수 있는 가장 간단한 타입의 값입니다. 캐싱에 자주 사용하지만, 카운터를 구현하고 비트 단위 연산을 수행하는 추가 기능도 지원합니다.

Redis 키는 문자열이므로 값으로도 문자열 타입을 사용하면 문자열을 다른 문자열에 매핑하는 셈입니다. 문자열 데이터 타입은 HTML 조각이나 페이지를 캐싱하는 등 여러 사용 사례에 유용합니다.

## 예제

=== "redis-cli"

    ```text
    > SET bike:1 Deimos
    OK
    > GET bike:1
    "Deimos"
    ```

=== "Python"

    ```python
    res1 = r.set("bike:1", "Deimos")
    print(res1)  # True
    res2 = r.get("bike:1")
    print(res2)  # Deimos
    ```

기초: SET과 GET으로 문자열 값을 설정하고 가져오기(기존 값을 덮어씁니다)

보시다시피 [`SET`](https://redis.io/docs/latest/commands/set/)과 [`GET`](https://redis.io/docs/latest/commands/get/) 명령으로 문자열 값을 설정하고 가져옵니다. 키가 이미 존재하면, 문자열이 아닌 값과 연결되어 있더라도 [`SET`](https://redis.io/docs/latest/commands/set/)은 키에 저장된 기존 값을 대체합니다. 즉 [`SET`](https://redis.io/docs/latest/commands/set/)은 대입을 수행합니다.

값은 모든 종류의 문자열(바이너리 데이터 포함)이 될 수 있습니다. 예를 들어 값 안에 jpeg 이미지를 저장할 수 있습니다. 값은 512MB보다 클 수 없습니다.

[`SET`](https://redis.io/docs/latest/commands/set/) 명령에는 추가 인수로 제공하는 흥미로운 옵션이 있습니다. 예를 들어 키가 이미 존재하면 [`SET`](https://redis.io/docs/latest/commands/set/)이 실패하게 하거나, 반대로 키가 이미 존재할 때만 성공하게 할 수 있습니다.

=== "redis-cli"

    ```text
    # Recreate the bike:1 key so this example runs on its own.
    > SET bike:1 Deimos
    OK
    > SET bike:1 bike NX
    (nil)
    > SET bike:1 bike XX
    OK
    ```

=== "Python"

    ```python
    res3 = r.set("bike:1", "bike", nx=True)
    print(res3)  # None
    print(r.get("bike:1"))  # Deimos
    res4 = r.set("bike:1", "bike", xx=True)
    print(res4)  # True
    ```

조건부 SET 연산: NX와 XX 옵션으로 키가 아직 없을 때만 또는 이미 있을 때만 키 설정하기

Redis 8.4부터 [`SET`](https://redis.io/docs/latest/commands/set/)은 쓰기 전에 키의 현재 값을 확인할 수도 있습니다. `IFEQ` 옵션을 사용하면 현재 값이 전달한 값과 같을 때만 `SET`이 성공합니다. 따라서 클라이언트는 그 사이에 다른 클라이언트가 변경한 내용을 덮어쓰지 않고 앞서 읽은 값을 업데이트할 수 있습니다. 이 패턴을 비교 후 교체(compare-and-swap, CAS)라고 합니다. [`DELEX`](https://redis.io/docs/latest/commands/delex/) 명령은 삭제에 같은 확인을 적용합니다(비교 후 삭제).

```text
> SET bike:1 Deimos
OK
> SET bike:1 Ares IFEQ Deimos
OK
> SET bike:1 Zeus IFEQ Deimos
(nil)
> GET bike:1
"Ares"
> DELEX bike:1 IFEQ Deimos
(integer) 0
> DELEX bike:1 IFEQ Ares
(integer) 1
```

비교 후 교체와 비교 후 삭제: SET과 DELEX에 IFEQ 옵션을 사용해, 읽은 뒤 값이 바뀌지 않았을 때만 키를 업데이트하거나 삭제하기

`IFNE` 옵션은 확인을 반대로 하고, `IFDEQ`와 `IFDNE` 옵션은 값 자체 대신 값의 해시 다이제스트를 비교합니다. 키 값의 다이제스트를 얻으려면 [`DIGEST`](https://redis.io/docs/latest/commands/digest/)를 사용하세요.

문자열을 다루는 다른 명령도 많습니다. 예를 들어 [`GETSET`](https://redis.io/docs/latest/commands/getset/) 명령은 키를 새 값으로 설정하고 이전 값을 결과로 반환합니다. 웹사이트에 새 방문자가 올 때마다 [`INCR`](https://redis.io/docs/latest/commands/incr/)로 Redis 키를 증가시키는 시스템이 있다면 이 명령을 사용할 수 있습니다. 증가분을 하나도 잃지 않으면서 한 시간에 한 번씩 이 정보를 수집하고 싶을 수 있습니다. 키에 [`GETSET`](https://redis.io/docs/latest/commands/getset/)을 실행해 새 값 "0"을 대입하고 이전 값을 읽으면 됩니다.

단일 명령으로 여러 키의 값을 설정하거나 가져오는 기능도 지연 시간을 줄이는 데 유용합니다. 이를 위해 [`MSET`](https://redis.io/docs/latest/commands/mset/)과 [`MGET`](https://redis.io/docs/latest/commands/mget/) 명령이 있습니다.

=== "redis-cli"

    ```text
    > MSET bike:1 "Deimos" bike:2 "Ares" bike:3 "Vanth"
    OK
    > MGET bike:1 bike:2 bike:3
    1) "Deimos"
    2) "Ares"
    3) "Vanth"
    ```

=== "Python"

    ```python
    res5 = r.mset({"bike:1": "Deimos", "bike:2": "Ares", "bike:3": "Vanth"})
    print(res5)  # True
    res6 = r.mget(["bike:1", "bike:2", "bike:3"])
    print(res6)  # ['Deimos', 'Ares', 'Vanth']
    ```

서버와의 왕복 횟수를 줄여야 할 때 MSET과 MGET으로 여러 값을 설정하고 가져오기

[`MGET`](https://redis.io/docs/latest/commands/mget/)을 사용하면 Redis는 값의 배열을 반환합니다.

## 카운터로 쓰는 문자열

문자열이 Redis의 기본적인 값이지만 문자열로 수행할 수 있는 흥미로운 연산이 있습니다. 그중 하나가 원자적 증가입니다.

=== "redis-cli"

    ```text
    > SET total_crashes 0
    OK
    > INCR total_crashes
    (integer) 1
    > INCRBY total_crashes 10
    (integer) 11
    ```

=== "Python"

    ```python
    r.set("total_crashes", 0)
    res7 = r.incr("total_crashes")
    print(res7)  # 1
    res8 = r.incrby("total_crashes", 10)
    print(res8)  # 11
    ```

원자적 카운터: 스레드 안전한 연산이 필요할 때 INCR과 INCRBY로 문자열 값 증가시키기(키가 없으면 0으로 초기화)

[`INCR`](https://redis.io/docs/latest/commands/incr/) 명령은 문자열 값을 정수로 해석하고, 1만큼 증가시킨 뒤, 얻은 값을 새 값으로 설정합니다. [`INCRBY`](https://redis.io/docs/latest/commands/incrby/), [`DECR`](https://redis.io/docs/latest/commands/decr/), [`DECRBY`](https://redis.io/docs/latest/commands/decrby/) 같은 비슷한 명령도 있습니다. 내부적으로는 언제나 같은 명령이 조금 다른 방식으로 동작하는 것입니다.

INCR이 원자적이라는 것은 무슨 뜻일까요? 여러 클라이언트가 같은 키에 INCR을 실행해도 경쟁 상태에 빠지지 않는다는 뜻입니다. 예를 들어 클라이언트 1이 "10"을 읽고 클라이언트 2도 동시에 "10"을 읽어, 둘 다 11로 증가시키고 새 값을 11로 설정하는 일은 절대 일어나지 않습니다. 최종 값은 항상 12이며, 읽기-증가-설정 연산은 다른 모든 클라이언트가 동시에 명령을 실행하지 않는 동안 수행됩니다.

## 제한

기본적으로 단일 Redis 문자열의 최대 크기는 512MB입니다.

## 비트 단위 연산과 비트필드 연산

문자열에 비트 단위 연산을 수행하려면 [비트맵 데이터 타입](bitmaps.md) 문서를 참고하세요. 문자열 안에 정수 값을 저장하고 다루려면 [비트필드 데이터 타입](bitfields.md) 문서를 참고하세요.

## 성능

대부분의 문자열 연산은 O(1)이므로 매우 효율적입니다. 그러나 O(n)이 될 수 있는 [`SUBSTR`](https://redis.io/docs/latest/commands/substr/), [`GETRANGE`](https://redis.io/docs/latest/commands/getrange/), [`SETRANGE`](https://redis.io/docs/latest/commands/setrange/) 명령은 주의해서 사용하세요. 이러한 임의 접근 문자열 명령은 큰 문자열을 다룰 때 성능 문제를 일으킬 수 있습니다.

## 대안

구조화된 데이터를 직렬화된 문자열로 저장하고 있다면 Redis [해시](../hashes.md)나 [JSON](../json/index.md)도 고려해 보세요.

## 더 알아보기

- [Redis Strings Explained](https://www.youtube.com/watch?v=7CUt4yWeRQE)는 Redis 문자열을 짧고 포괄적으로 설명하는 동영상입니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 문자열을 자세히 다룹니다.
