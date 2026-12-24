<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/scaniter/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 스캔 반복

`SCAN`, `HSCAN` 등의 결과를 반복 처리하기

Redis에는 키와, 경우에 따라 연결된 값을 가져오는 관련 명령의 작은 모음이 있습니다.

- [`SCAN`](https://redis.io/docs/latest/commands/scan/)은 기본 Redis 키스페이스에서 키를 가져옵니다.
- [`HSCAN`](https://redis.io/docs/latest/commands/hscan/)은 [해시](../../data-types/hashes.md) 객체에서 키를 가져오며, 선택적으로 값도 가져옵니다.
- [`SSCAN`](https://redis.io/docs/latest/commands/sscan/)은 [집합](../../data-types/sets.md) 객체에서 키를 가져옵니다.
- [`ZSCAN`](https://redis.io/docs/latest/commands/zscan/)은 [정렬 집합](../../data-types/sorted-sets.md) 객체에서 키와 점수 값을 가져옵니다.

이러한 명령은 많은 수의 결과를 반환할 수 있으므로, Redis는 결과를 작은 별도의 배치로 접근할 수 있는 페이징 메커니즘을 제공합니다.
기본 명령을 사용하면 현재 페이지를 추적하기 위해 코드에서 커서 값을 유지해야 합니다. 편리한 대안으로 `redis-py`에서는 [이터레이터](https://docs.python.org/3/glossary.html#term-iterable)를 사용하여 결과에 접근할 수도 있습니다.
이터레이터는 페이징을 투명하게 처리하므로, 반환되는 항목을 `for` 루프에서 하나씩 처리하거나 [시퀀스](https://docs.python.org/3/glossary.html#term-sequence) 대신 이터레이터 객체 자체를 전달하기만 하면 됩니다.

각 명령에는 동등한 자체 이터레이터가 있습니다. 다음 예제는 Redis 키스페이스에서 `SCAN` 이터레이터를 사용하는 방법을 보여 줍니다. `SCAN` 명령과 마찬가지로 결과는 특정한 순서로 정렬되지 않는다는 점에 유의하세요. 또한 `scan_iter()`에 `match`, `count`, `_type` 매개변수를 전달하여 반환되는 키 집합을 제한할 수 있습니다(예제는 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령 페이지 참고).

```python
import redis

r = redis.Redis(decode_responses=True)

r.set("key:1", "a")
r.set("key:2", "b")
r.set("key:3", "c")
r.set("key:4", "d")
r.set("key:5", "e")

for key in r.scan_iter():
    print(f"Key: {key}, value: {r.get(key)}")
# >>> Key: key:1, value: a
# >>> Key: key:4, value: d
# >>> Key: key:3, value: c
# >>> Key: key:2, value: b
# >>> Key: key:5, value: e
```

다른 명령의 이터레이터도 기본 명령의 이름 뒤에 `_iter()`를 붙인 이름을 사용합니다(`hscan_iter()`, `sscan_iter()`, `zscan_iter()`).
이들은 `scan_iter()`와 비슷하게 작동하지만, 스캔하려는 객체를 식별하는 키를 전달해야 한다는 점이 다릅니다. 아래 예제는 `zscan_iter()`를 사용하여 정렬 집합의 항목을 반복 처리하는 방법을 보여 줍니다.

```python
r.zadd("battles", mapping={
    "hastings": 1066,
    "agincourt": 1415,
    "trafalgar": 1805,
    "somme": 1916,
})

for item in r.zscan_iter("battles"):
    print(f"Key: {item[0]}, value: {int(item[1])}")
# >>> Key: hastings, value: 1066
# >>> Key: agincourt, value: 1415
# >>> Key: trafalgar, value: 1805
# >>> Key: somme, value: 1916
```

이 경우 이터레이터가 반환하는 항목은 키와 점수를 나타내는 두 요소로 이루어진 [튜플](https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences)이라는 점에 유의하세요. 기본적으로 `hscan_iter()`도 키와 값을 나타내는 2-튜플을 반환하지만, `no_values` 매개변수에 `True` 값을 전달하면 키만 가져올 수 있습니다.

```python
r.hset("details", mapping={
    "name": "Mr Benn",
    "address": "52 Festive Road",
    "hobbies": "Cosplay"
})

for key in r.hscan_iter("details", no_values=True):
    print(f"Key: {key}, value: {r.hget('details', key)}")
# >>> Key: name, value: Mr Benn
# >>> Key: address, value: 52 Festive Road
# >>> Key: hobbies, value: Cosplay
```
