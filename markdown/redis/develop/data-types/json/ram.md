<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/ram/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis JSON RAM 사용량

메모리 사용량 디버깅

!!! note "참고"

    기능 추가, 개선, 최적화가 계속 진행되므로 JSON 메모리 사용량은 Redis 버전에 따라 다를 수 있습니다.
    이 페이지의 예제에는 Redis Open Source의 Redis 8을 사용했습니다.

Redis의 모든 키는 메모리를 차지하며, 최소한 키 이름을 저장할 RAM과 Redis가 사용하는 키별 오버헤드가 필요합니다. 여기에 더해 키의 값에도 RAM이 필요합니다.

Redis JSON은 역직렬화한 JSON 값을 바이너리 데이터로 저장합니다. 이 표현은 크기 면에서 직렬화된 형식보다 비용이 큰 경우가 많습니다. 각 JSON 값은 포인터를 감싼 얇은 래퍼로 표현되므로 모든 값은 최소 8바이트(64비트 아키텍처)를 차지합니다. 타입 정보는 포인터의 하위 비트에 저장되는데, 이 비트는 정렬 제약 때문에 0임이 보장됩니다. 따라서 이 비트를 보조 데이터를 저장하는 데 활용할 수 있습니다.

일부 JSON 값 타입은 8바이트만 있으면 됩니다. null과 불리언은 추가 저장 공간이 필요하지 않습니다. 작은 정수는 자주 사용되므로 정적 메모리에 저장되어 역시 처음 8바이트만 사용합니다. 마찬가지로 빈 문자열, 배열, 객체도 별도의 관리 정보가 필요하지 않으며 대신 *null* 문자열, 배열, 객체의 정적 인스턴스를 가리킵니다. 다음은 [JSON.DEBUG MEMORY](https://redis.io/docs/latest/commands/json.debug-memory/) 명령으로 메모리 사용량을 보고하는 예제입니다.

```
127.0.0.1:6379> JSON.SET boolean . 'true'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY boolean
(integer) 8

127.0.0.1:6379> JSON.SET null . null
OK
127.0.0.1:6379> JSON.DEBUG MEMORY null
(integer) 8

127.0.0.1:6379> JSON.SET emptystring . '""'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY emptystring
(integer) 8

127.0.0.1:6379> JSON.SET emptyarr . '[]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY emptyarr
(integer) 8

127.0.0.1:6379> JSON.SET emptyobj . '{}'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY emptyobj
(integer) 8
```

이 RAM 요구량은 모든 스칼라 값에서 같지만 문자열은 길이에 따라 추가 공간이 필요합니다. 예를 들어 3글자 문자열은 3바이트를 추가로 사용합니다.

```
127.0.0.1:6379> JSON.SET foo . '"bar"'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY foo
(integer) 11
```

다음 네 가지 예제에서 각 배열에는 56바이트가 필요합니다. 내역은 다음과 같습니다.

- 초기 배열 값 포인터 8바이트
- 메타데이터 16바이트: 할당된 용량 8바이트와 해당 시점의 배열 크기 8바이트
- 배열 32바이트. 배열의 초기 용량은 4이므로 계산은 `4 * 8`바이트입니다

```
127.0.0.1:6379> JSON.SET arr . '[""]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY arr
(integer) 56
```

```
127.0.0.1:6379> JSON.SET arr . '["", ""]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY arr
(integer) 56
```

```
127.0.0.1:6379> JSON.SET arr . '["", "", ""]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY arr
(integer) 56
```

```
127.0.0.1:6379> JSON.SET arr . '["", "", "", ""]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY arr
(integer) 56
```

현재 용량이 새 값을 담기에 부족해지면 배열은 용량을 두 배로 늘려 재할당합니다. 요소가 5개인 배열의 용량은 8이므로 `8 + 16 + 8 * 8 = 88`바이트를 사용합니다.

```
127.0.0.1:6379> JSON.SET arr . '["", "", "", "", ""]'
OK
127.0.0.1:6379> JSON.DEBUG MEMORY arr
(integer) 88
```

재할당 작업은 비용이 클 수 있으므로 Redis는 JSON 배열을 선형이 아니라 기하급수적으로 늘립니다. 이 방식은 비용을 많은 삽입에 걸쳐 분산합니다.

이 표는 [모듈 저장소](https://github.com/RedisJSON/RedisJSON/tree/master/tests/files)의 테스트 파일 몇 개를 JSON으로 저장했을 때의 크기(바이트)를 보여 줍니다. *MessagePack* 열은 참고용이며 [MessagePack](https://msgpack.org/index.html)으로 저장했을 때 값의 길이를 나타냅니다.

| 파일                                     | 파일 크기 | Redis JSON | MessagePack |
| --------------------------------------- | --------- | ---------- | ----------- |
| /tests/files/pass-100.json              | 381       | 1069       | 140         |
| /tests/files/pass-jsonsl-1.json         | 1387      | 2190       | 757         |
| /tests/files/pass-json-parser-0000.json | 3718      | 5469       | 2393        |
| /tests/files/pass-jsonsl-yahoo2.json    | 22466     | 26901      | 16869       |
| /tests/files/pass-jsonsl-yelp.json      | 46333     | 57513      | 35529       |

> 참고: 현재 버전에서는 컨테이너에서 값을 삭제해도 컨테이너에

할당된 메모리가 해제되지 **않습니다**.

## JSON 문자열 재사용 메커니즘

Redis는 메모리 사용량을 줄이기 위해 전역 문자열 재사용 메커니즘을 사용합니다. 같은 JSON 문서 안에서든 같은 노드의 여러 문서에 걸쳐서든 문자열 값이 여러 번 나타나면 Redis는 그 문자열의 복사본을 하나만 저장하고 참조를 사용합니다. 이 방식은 많은 문서가 비슷한 구조를 공유할 때 특히 효율적입니다.

하지만 `JSON.DEBUG MEMORY` 명령은 실제로 재사용되는 경우에도 각 문자열 인스턴스가 독립적으로 저장된 것처럼 메모리 사용량을 보고합니다. 예를 들어 문서 `{"foo": ["foo", "foo"]}`는 내부적으로 문자열 `"foo"`를 재사용하지만, 보고되는 메모리 사용량은 문자열을 세 번 셉니다. 키에 대해 한 번, 배열 요소마다 한 번씩입니다.
