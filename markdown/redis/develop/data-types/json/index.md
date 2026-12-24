<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# JSON

Redis의 JSON 지원

??? note "JSON 명령 요약(명령 25개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=json)

    - [`JSON.ARRAPPEND`](https://redis.io/docs/latest/commands/json.arrappend/) (v1.0.0): path에 있는 배열의 마지막 요소 뒤에 JSON 값을 추가합니다
    - [`JSON.ARRINDEX`](https://redis.io/docs/latest/commands/json.arrindex/) (v1.0.0): 배열에서 JSON 값이 처음 나타나는 위치를 검색합니다
    - [`JSON.ARRINSERT`](https://redis.io/docs/latest/commands/json.arrinsert/) (v1.0.0): path에 있는 배열에서 인덱스 앞에 json 값을 삽입합니다(오른쪽으로 밀어냅니다)
    - [`JSON.ARRLEN`](https://redis.io/docs/latest/commands/json.arrlen/) (v1.0.0): 키의 path에 있는 JSON 배열의 길이를 보고합니다
    - [`JSON.ARRPOP`](https://redis.io/docs/latest/commands/json.arrpop/) (v1.0.0): path에 있는 배열에서 지정한 인덱스의 요소를 제거하고 반환합니다
    - [`JSON.ARRTRIM`](https://redis.io/docs/latest/commands/json.arrtrim/) (v1.0.0): 지정한 양 끝 포함 범위의 요소만 남도록 배열을 잘라 냅니다
    - [`JSON.CLEAR`](https://redis.io/docs/latest/commands/json.clear/) (v2.0.0): 컨테이너 값(배열/객체)을 비우고 숫자 값을 0으로 설정합니다
    - [`JSON.DEBUG`](https://redis.io/docs/latest/commands/json.debug/) (v1.0.0): 디버깅 관련 작업을 위한 컨테이너 명령입니다
    - [`JSON.DEL`](https://redis.io/docs/latest/commands/json.del/) (v1.0.0): 값을 삭제합니다
    - [`JSON.FORGET`](https://redis.io/docs/latest/commands/json.forget/) (v1.0.0): 값을 삭제합니다
    - [`JSON.GET`](https://redis.io/docs/latest/commands/json.get/) (v1.0.0): path에 있는 JSON 값을 가져옵니다
    - [`JSON.MERGE`](https://redis.io/docs/latest/commands/json.merge/) (v2.6.0): 주어진 JSON 값을 일치하는 경로에 병합합니다. 그 결과 일치하는 경로의 JSON 값이 업데이트되거나 삭제되거나 새 하위 항목으로 확장됩니다
    - [`JSON.MGET`](https://redis.io/docs/latest/commands/json.mget/) (v1.0.0): 여러 키 인수에서 path에 있는 값을 반환합니다
    - [`JSON.MSET`](https://redis.io/docs/latest/commands/json.mset/) (v2.6.0): 지정한 키-경로-값 세 쌍에 따라 하나 이상의 JSON 값을 설정하거나 업데이트합니다
    - [`JSON.NUMINCRBY`](https://redis.io/docs/latest/commands/json.numincrby/) (v1.0.0): path에 저장된 숫자 값을 지정한 수만큼 증가시킵니다
    - [`JSON.NUMMULTBY`](https://redis.io/docs/latest/commands/json.nummultby/) (v1.0.0): path에 저장된 숫자 값에 지정한 수를 곱합니다
    - [`JSON.NUMPOWBY`](https://redis.io/docs/latest/commands/json.numpowby/) (v1.0.0): path에 저장된 숫자 값을 지정한 수만큼 거듭제곱합니다
    - [`JSON.OBJKEYS`](https://redis.io/docs/latest/commands/json.objkeys/) (v1.0.0): path가 참조하는 객체의 키를 반환합니다
    - [`JSON.OBJLEN`](https://redis.io/docs/latest/commands/json.objlen/) (v1.0.0): 키의 path에 있는 JSON 객체의 키 개수를 보고합니다
    - [`JSON.RESP`](https://redis.io/docs/latest/commands/json.resp/) (v1.0.0): 키에 있는 JSON을 Redis 직렬화 프로토콜 명세 형식으로 반환합니다
    - [`JSON.SET`](https://redis.io/docs/latest/commands/json.set/) (v1.0.0): 키의 path에 JSON 값을 설정합니다
    - [`JSON.STRAPPEND`](https://redis.io/docs/latest/commands/json.strappend/) (v1.0.0): path에 있는 문자열에 json-string 값을 덧붙입니다
    - [`JSON.STRLEN`](https://redis.io/docs/latest/commands/json.strlen/) (v1.0.0): 키의 path에 있는 JSON 문자열의 길이를 보고합니다
    - [`JSON.TOGGLE`](https://redis.io/docs/latest/commands/json.toggle/) (v2.0.0): path에 저장된 불리언 값을 뒤집습니다
    - [`JSON.TYPE`](https://redis.io/docs/latest/commands/json.type/) (v1.0.0): path에 있는 JSON 값의 타입을 보고합니다

[![Discord](https://img.shields.io/discord/697882427875393627?style=flat-square)](https://discord.gg/QUkjSsk)
[![Github](https://img.shields.io/static/v1?label=&message=repository&color=5961FF&logo=github)](https://github.com/RedisJSON/RedisJSON/)

Redis Open Source의 JSON 기능은 Redis에서 JSON(JavaScript Object Notation)을 지원합니다. 다른 Redis 데이터 타입과 비슷하게 Redis 데이터베이스에서 JSON 값을 저장, 업데이트, 조회할 수 있습니다. Redis JSON은 [Redis Search](../../ai/search-and-query/index.md)와도 매끄럽게 동작하므로 [JSON 문서를 인덱싱하고 쿼리](../../ai/search-and-query/indexing/index.md)할 수 있습니다.

## 주요 기능

- JSON 표준 완전 지원
- 문서 안의 요소를 선택/업데이트하는 [JSONPath](http://goessner.net/articles/JsonPath/) 구문([JSONPath 구문](path.md#jsonpath-syntax) 참고)
- 하위 요소에 빠르게 접근할 수 있도록 문서를 트리 구조의 바이너리 데이터로 저장
- 모든 JSON 값 타입에 대한 타입별 원자적 연산

## Redis에서 JSON 사용하기

처음 시도해 볼 JSON 명령은 Redis 키에 JSON 값을 설정하는 [`JSON.SET`](https://redis.io/docs/latest/commands/json.set)입니다. [`JSON.SET`](https://redis.io/docs/latest/commands/json.set)은 모든 JSON 값 타입을 받습니다. 다음 예제는 JSON 문자열을 만듭니다.

=== "redis-cli"

    ```text
    > JSON.SET bike $ '"Hyperion"'
    OK
    > JSON.GET bike $
    "[\"Hyperion\"]"
    > JSON.TYPE bike $
    1) "string"
    ```

=== "Python"

    ```python
    res1 = r.json().set("bike", "$", '"Hyperion"')
    print(res1)  # >>> True

    res2 = r.json().get("bike", "$")
    print(res2)  # >>> ['"Hyperion"']

    res3 = r.json().type("bike", "$")
    print(res3)  # >>> ['string']
    ```

기초: JSON.SET과 JSON.GET으로 JSON 값을 설정하고 가져와 JSON 문서 저장하고 접근하기

명령에 달러 기호 문자 `$`가 포함된 점에 주목하세요. 이것은 JSON 문서에 있는 값의 [경로](path.md)입니다(이 경우에는 단순히 루트를 뜻합니다).

문자열 연산을 몇 가지 더 살펴보겠습니다. [`JSON.STRLEN`](https://redis.io/docs/latest/commands/json.strlen/)은 문자열의 길이를 알려 주고, [`JSON.STRAPPEND`](https://redis.io/docs/latest/commands/json.strappend/)로 다른 문자열을 뒤에 덧붙일 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.STRLEN bike $
    1) (integer) 8
    > JSON.STRAPPEND bike $ '" (Enduro bikes)"'
    1) (integer) 23
    > JSON.GET bike $
    "[\"Hyperion (Enduro bikes)\"]"
    ```

=== "Python"

    ```python
    res4 = r.json().strlen("bike", "$")
    print(res4)  # >>> [10]

    res5 = r.json().strappend("bike", '" (Enduro bikes)"')
    print(res5)  # >>> 27

    res6 = r.json().get("bike", "$")
    print(res6)  # >>> ['"Hyperion"" (Enduro bikes)"']
    ```

문자열 연산: JSON.STRLEN으로 길이를 구하고 JSON.STRAPPEND로 값을 이어 붙여 JSON 문자열 다루기

숫자는 [증가](https://redis.io/docs/latest/commands/json.numincrby/)시키거나 [곱할](https://redis.io/docs/latest/commands/json.nummultby/) 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.SET crashes $ 0
    OK
    > JSON.NUMINCRBY crashes $ 1
    "[1]"
    > JSON.NUMINCRBY crashes $ 1.5
    "[2.5]"
    > JSON.NUMINCRBY crashes $ -0.75
    "[1.75]"
    > JSON.NUMMULTBY crashes $ 24
    "[42.0]"
    ```

=== "Python"

    ```python
    res7 = r.json().set("crashes", "$", 0)
    print(res7)  # >>> True

    res8 = r.json().numincrby("crashes", "$", 1)
    print(res8)  # >>> [1]

    res9 = r.json().numincrby("crashes", "$", 1.5)
    print(res9)  # >>> [2.5]

    res10 = r.json().numincrby("crashes", "$", -0.75)
    print(res10)  # >>> [1.75]
    ```

숫자 연산: JSON.NUMINCRBY로 증가시키고 JSON.NUMMULTBY로 곱하여 JSON 숫자에 원자적 산술 수행하기

다음은 JSON 배열과 객체가 포함된 더 흥미로운 예제입니다.

=== "redis-cli"

    ```text
    > JSON.SET newbike $ '["Deimos", {"crashes": 0}, null]'
    OK
    > JSON.GET newbike $
    "[[\"Deimos\",{\"crashes\":0},null]]"
    > JSON.GET newbike $[1].crashes
    "[0]"
    > JSON.DEL newbike $[-1]
    (integer) 1
    > JSON.GET newbike $
    "[[\"Deimos\",{\"crashes\":0}]]"
    ```

=== "Python"

    ```python
    res11 = r.json().set("newbike", "$", ["Deimos", {"crashes": 0}, None])
    print(res11)  # >>> True

    res12 = r.json().get("newbike", "$")
    print(res12)  # >>> ['["Deimos", { "crashes": 0 }, null]']

    res13 = r.json().get("newbike", "$[1].crashes")
    print(res13)  # >>> [0]

    res14 = r.json().delete("newbike", "$.[-1]")
    print(res14)  # >>> [1]

    res15 = r.json().get("newbike", "$")
    print(res15)  # >>> [['Deimos', {'crashes': 0}]]
    ```

배열과 객체: JSONPath로 중첩된 요소에 접근하고 JSON.DEL로 값을 제거하여 복잡한 JSON 구조 다루기

Redis 8.8부터 JSON 데이터 타입은 [`JSON.SET`](https://redis.io/docs/latest/commands/json.set) 명령의 `FPHA BF16|FP16|FP32|FP64` 옵션을 사용하여 동종 부동소수점 배열(FPHA)을 저장할 때 특정 타입을 강제할 수 있습니다. 예제는 다음과 같습니다.

```
> JSON.SET fp_array $ '[[1,2,3,4e3],[5,6.0,7,8]]' FPHA FP16
OK
> JSON.GET fp_array $
"[[[1.0,2.0,3.0,4000.0],[5.0,6.0,7.0,8.0]]]"
```

[`JSON.DEL`](https://redis.io/docs/latest/commands/json.del) 명령은 `path` 매개변수로 지정한 모든 JSON 값을 삭제합니다.

JSON 명령 중 배열 전용 명령으로 배열을 조작할 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.SET riders $ []
    OK
    > JSON.ARRAPPEND riders $ '"Norem"'
    1) (integer) 1
    > JSON.GET riders $
    "[[\"Norem\"]]"
    > JSON.ARRINSERT riders $ 1 '"Prickett"' '"Royce"' '"Castilla"'
    1) (integer) 4
    > JSON.GET riders $
    "[[\"Norem\",\"Prickett\",\"Royce\",\"Castilla\"]]"
    > JSON.ARRTRIM riders $ 1 1
    1) (integer) 1
    > JSON.GET riders $
    "[[\"Prickett\"]]"
    > JSON.ARRPOP riders $
    1) "\"Prickett\""
    > JSON.ARRPOP riders $
    1) (nil)
    ```

=== "Python"

    ```python
    res16 = r.json().set("riders", "$", [])
    print(res16)  # >>> True

    res17 = r.json().arrappend("riders", "$", "Norem")
    print(res17)  # >>> [1]

    res18 = r.json().get("riders", "$")
    print(res18)  # >>> [['Norem']]

    res19 = r.json().arrinsert("riders", "$", 1, "Prickett", "Royce", "Castilla")
    print(res19)  # >>> [4]

    res20 = r.json().get("riders", "$")
    print(res20)  # >>> [['Norem', 'Prickett', 'Royce', 'Castilla']]

    res21 = r.json().arrtrim("riders", "$", 1, 1)
    print(res21)  # >>> [1]

    res22 = r.json().get("riders", "$")
    print(res22)  # >>> [['Prickett']]

    res23 = r.json().arrpop("riders", "$")
    print(res23)  # >>> ['"Prickett"']

    res24 = r.json().arrpop("riders", "$")
    print(res24)  # >>> [None]
    ```

배열 조작: JSON.ARRAPPEND로 요소를 추가하고, JSON.ARRINSERT로 특정 위치에 삽입하고, JSON.ARRTRIM으로 범위를 유지하고, JSON.ARRPOP으로 요소 제거하기

JSON 객체에도 전용 명령이 있습니다.

=== "redis-cli"

    ```text
    > JSON.SET bike:1 $ '{"model": "Deimos", "brand": "Ergonom", "price": 4972}'
    OK
    > JSON.OBJLEN bike:1 $
    1) (integer) 3
    > JSON.OBJKEYS bike:1 $
    1) 1) "model"
       2) "brand"
       3) "price"
    ```

=== "Python"

    ```python
    res25 = r.json().set(
        "bike:1", "$", {"model": "Deimos", "brand": "Ergonom", "price": 4972}
    )
    print(res25)  # >>> True

    res26 = r.json().objlen("bike:1", "$")
    print(res26)  # >>> [3]

    res27 = r.json().objkeys("bike:1", "$")
    print(res27)  # >>> [['model', 'brand', 'price']]
    ```

객체 연산: JSON.OBJLEN으로 필드 수를 세고 JSON.OBJKEYS로 모든 키를 가져와 JSON 객체 살펴보기

## CLI 출력 서식 지정하기

CLI에는 [`JSON.GET`](https://redis.io/docs/latest/commands/json.get)의 출력을 읽기 쉽게 서식을 지정할 수 있는 원시 출력 모드가 있습니다. 이를 사용하려면 `--raw` 옵션으로 `redis-cli`를 실행하고 [`JSON.GET`](https://redis.io/docs/latest/commands/json.get)에 `INDENT`, `NEWLINE`, `SPACE` 같은 서식 키워드를 넣습니다.

```bash
$ redis-cli --raw
> JSON.GET obj INDENT "\t" NEWLINE "\n" SPACE " " $
[
    {
        "name": "Leonard Cohen",
        "lastSeen": 1478476800,
        "loggedOut": true
    }
]
```

## Redis JSON 활성화하기

Redis JSON 데이터 타입은 Redis Open Source의 일부이며 Redis Software와 Redis Cloud에서도 사용할 수 있습니다. 전체 설치 방법은 [Redis Open Source 설치](../../../operate/oss_and_stack/install/install-stack/index.md) 또는 [Redis Software 설치](https://redis.io/docs/latest/operate/rs/installing-upgrading/install/)를 참고하세요.

JSON 쓰기 명령이 없는 경로를 처리하는 방식을 바꾸려면 [구성 매개변수](configuration.md)를 참고하세요.

## 제한 사항

명령에 전달하는 JSON 값의 깊이는 최대 128까지 가능합니다. 중첩 수준이 128을 넘는 객체나 배열이 포함된 JSON 값을 명령에 전달하면 명령이 오류를 반환합니다.

## 추가 정보

Redis JSON에 대해 더 알아보려면 이 섹션의 다른 페이지를 읽어 보세요
