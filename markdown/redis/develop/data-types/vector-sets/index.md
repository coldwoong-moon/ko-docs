<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 벡터 집합

Redis 벡터 집합 소개

??? note "벡터 집합 명령 요약(명령 13개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=vector_set)

    - [`VADD`](https://redis.io/docs/latest/commands/vadd/) (v8.0.0): 벡터 집합에 요소를 하나 이상 추가하거나, 이미 있으면 벡터를 업데이트합니다
    - [`VCARD`](https://redis.io/docs/latest/commands/vcard/) (v8.0.0): 벡터 집합의 요소 수를 반환합니다
    - [`VDIM`](https://redis.io/docs/latest/commands/vdim/) (v8.0.0): 벡터 집합에 있는 벡터의 차원을 반환합니다
    - [`VEMB`](https://redis.io/docs/latest/commands/vemb/) (v8.0.0): 요소와 연결된 벡터를 반환합니다
    - [`VGETATTR`](https://redis.io/docs/latest/commands/vgetattr/) (v8.0.0): 요소의 JSON 속성을 가져옵니다
    - [`VINFO`](https://redis.io/docs/latest/commands/vinfo/) (v8.0.0): 벡터 집합의 정보를 반환합니다
    - [`VISMEMBER`](https://redis.io/docs/latest/commands/vismember/) (v8.2.0): 벡터 집합에 요소가 있는지 확인합니다
    - [`VLINKS`](https://redis.io/docs/latest/commands/vlinks/) (v8.0.0): HNSW 그래프의 각 계층에서 요소의 이웃을 반환합니다
    - [`VRANDMEMBER`](https://redis.io/docs/latest/commands/vrandmember/) (v8.0.0): 벡터 집합에서 임의의 멤버를 하나 또는 여러 개 반환합니다
    - [`VRANGE`](https://redis.io/docs/latest/commands/vrange/) (v8.4.0): 사전식 범위 안의 벡터 집합 요소를 반환합니다
    - [`VREM`](https://redis.io/docs/latest/commands/vrem/) (v8.0.0): 벡터 집합에서 요소를 제거합니다
    - [`VSETATTR`](https://redis.io/docs/latest/commands/vsetattr/) (v8.0.0): 요소에 JSON 속성을 연결하거나 제거합니다
    - [`VSIM`](https://redis.io/docs/latest/commands/vsim/) (v8.0.0): 벡터 유사도로 요소를 반환합니다

벡터 집합은 정렬 집합과 비슷한 데이터 타입이지만, 벡터 집합의 요소에는 점수 대신 벡터의 문자열 표현이 있습니다. 벡터 집합을 사용하면 집합에 항목을 추가한 다음 아래 중 하나를 할 수 있습니다.

- 지정한 벡터와 가장 비슷한 항목의 부분 집합을 가져옵니다.
- 이미 벡터 집합에 속한 요소의 벡터와 가장 비슷한 항목의 부분 집합을 가져옵니다.

벡터 집합은 선택적인 [필터링된 검색](filtered-search.md)도 제공합니다. 벡터 집합의 모든 요소나 일부 요소에 속성을 연결한 다음 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 명령의 `FILTER` 옵션을 사용하여, 그 속성에 간단한 수학적 필터를 적용하면서 주어진 벡터와 비슷한 항목을 가져올 수 있습니다. 필터의 예는 `".year > 1950"`입니다.

## FP32 형식의 엔디언 고려 사항

[`VADD`](https://redis.io/docs/latest/commands/vadd/)와 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 같은 벡터 집합 명령에 FP32 블롭 형식을 사용할 때는 바이너리 데이터를 리틀 엔디언 바이트 순서로 인코딩해야 합니다. 일부 ARM 변형과 다른 아키텍처는 다른 엔디언을 사용할 수 있으므로 플랫폼 간 호환성을 위해 중요합니다.

플랫폼이 빅 엔디언이나 혼합 엔디언 인코딩을 사용한다면 두 가지 방법이 있습니다.

- 블롭을 Redis에 전달하기 전에 바이트 순서를 직접 리틀 엔디언으로 변환합니다.
- 대신 부동소수점 수를 문자열로 받으며 플랫폼에 독립적인 `VALUES` 구문을 사용합니다.

## 예제

다음 예제는 벡터 집합을 사용하는 방법을 개괄적으로 보여 줍니다. 명확하게 설명하기 위해 데카르트 좌표 평면의 점을 나타내는 2차원 벡터의 집합을 사용합니다. 하지만 실제 사용 사례에서 벡터는 보통 *텍스트 임베딩*을 나타내며 수백 개의 차원을 가집니다. 텍스트 임베딩 사용에 대한 자세한 내용은 [AI를 위한 Redis](../../ai/index.md)를 참고하세요.

사용할 점은 A: (1.0, 1.0), B: (-1.0, -1.0), C: (-1.0, 1.0), D: (1.0. -1.0), E: (1.0, 0)이며 아래 그림에 나와 있습니다.

![좌표 평면의 예제 점.](../../../../../redis/img/vecsets_VecSetExamplePoints.drawio.svg)
{width="400px"}

### 기본 연산

먼저 [`VADD`](https://redis.io/docs/latest/commands/vadd/)를 사용하여 점 벡터를 `points`라는 집합에 추가합니다. 이때 벡터 집합 객체도 만들어집니다. [`TYPE`](https://redis.io/docs/latest/commands/type/) 명령은 이 객체에 대해 `vectorset` 타입을 반환합니다.

=== "redis-cli"

    ```text
    > VADD points VALUES 2 1.0 1.0 pt:A
    (integer) 1
    > VADD points VALUES 2 -1.0 -1.0 pt:B
    (integer) 1
    > VADD points VALUES 2 -1.0 1.0 pt:C
    (integer) 1
    > VADD points VALUES 2 1.0 -1.0 pt:D
    (integer) 1
    > VADD points VALUES 2 1.0 0 pt:E
    (integer) 1
    > TYPE points
    vectorset
    ```

=== "Python"

    ```python
    res1 = r.vset().vadd("points", [1.0, 1.0], "pt:A")
    print(res1)  # >>> 1

    res2 = r.vset().vadd("points", [-1.0, -1.0], "pt:B")
    print(res2)  # >>> 1

    res3 = r.vset().vadd("points", [-1.0, 1.0], "pt:C")
    print(res3)  # >>> 1

    res4 = r.vset().vadd("points", [1.0, -1.0], "pt:D")
    print(res4)  # >>> 1

    res5 = r.vset().vadd("points", [1.0, 0], "pt:E")
    print(res5)  # >>> 1

    res6 = r.type("points")
    print(res6)  # >>> vectorset
    ```

기초: VADD로 새 벡터 집합을 만들고 벡터로 채우기

[`VCARD`](https://redis.io/docs/latest/commands/vcard/)로 집합의 요소 수(집합의 *카디널리티*라고도 합니다)를, [`VDIM`](https://redis.io/docs/latest/commands/vdim/)으로 벡터의 차원 수를 가져옵니다.

=== "redis-cli"

    ```text
    > VCARD points
    (integer) 5
    > VDIM points
    (integer) 2
    ```

=== "Python"

    ```python
    res7 = r.vset().vcard("points")
    print(res7)  # >>> 5

    res8 = r.vset().vdim("points")
    print(res8)  # >>> 2
    ```

메타데이터 가져오기: 벡터 집합의 속성을 살펴봐야 할 때 VCARD로 요소 수를, VDIM으로 벡터 차원 가져오기

[`VEMB`](https://redis.io/docs/latest/commands/vemb/)로 요소의 좌푯값을 가져옵니다. 성능을 높이기 위해 [양자화](performance.md#quantization-effects)가 적용되므로 일반적으로 벡터를 추가할 때 제공한 값과 정확히 같지는 않다는 점에 유의하세요.

=== "redis-cli"

    ```text
    > VEMB points pt:A
    1) "0.9999999403953552"
    2) "0.9999999403953552"
    > VEMB points pt:B
    1) "-0.9999999403953552"
    2) "-0.9999999403953552"
    > VEMB points pt:C
    1) "-0.9999999403953552"
    2) "0.9999999403953552"
    > VEMB points pt:D
    1) "0.9999999403953552"
    2) "-0.9999999403953552"
    > VEMB points pt:E
    1) "1"
    2) "0"
    ```

=== "Python"

    ```python
    res9 = r.vset().vemb("points", "pt:A")
    print(res9)  # >>> [0.9999999403953552, 0.9999999403953552]

    res10 = r.vset().vemb("points", "pt:B")
    print(res10)  # >>> [-0.9999999403953552, -0.9999999403953552]

    res11 = r.vset().vemb("points", "pt:C")
    print(res11)  # >>> [-0.9999999403953552, 0.9999999403953552]

    res12 = r.vset().vemb("points", "pt:D")
    print(res12)  # >>> [0.9999999403953552, -0.9999999403953552]

    res13 = r.vset().vemb("points", "pt:E")
    print(res13)  # >>> [1, 0]
    ```

벡터 가져오기: 집합에 저장된 실제 벡터 데이터를 살펴봐야 할 때 VEMB로 요소의 근사 벡터 값 가져오기

[`VREM`](https://redis.io/docs/latest/commands/vrem/)으로 원하지 않는 요소를 제거합니다

=== "redis-cli"

    ```text
    > VADD points VALUES 2 0 0 pt:F
    (integer) 1
    > VCARD points
    (integer) 6
    > VREM points pt:F
    (integer) 1
    > VCARD points
    (integer) 5
    ```

=== "Python"

    ```python
    res18 = r.vset().vadd("points", [0, 0], "pt:F")
    print(res18)  # >>> 1

    res19 = r.vset().vcard("points")
    print(res19)  # >>> 6

    res20 = r.vset().vrem("points", "pt:F")
    print(res20)  # >>> 1

    res21 = r.vset().vcard("points")
    print(res21)  # >>> 5
    ```

요소 제거: 모음에서 벡터를 제거해야 할 때 VREM으로 벡터 집합에서 요소 삭제하기

[`VSETATTR`](https://redis.io/docs/latest/commands/vsetattr/)와 [`VGETATTR`](https://redis.io/docs/latest/commands/vgetattr/)로 요소의 JSON 속성 데이터를 설정하고 가져옵니다. `VSETATTR`에 빈 문자열을 전달하여 속성 데이터를 삭제할 수도 있습니다.

=== "redis-cli"

    ```text
    > VSETATTR points pt:A "{\"name\": \"Point A\", \"description\": \"First point added\"}"
    (integer) 1
    > VGETATTR points pt:A
    "{\"name\": \"Point A\", \"description\": \"First point added\"}"
    > VSETATTR points pt:A ""
    (integer) 1
    > VGETATTR points pt:A
    (nil)
    ```

=== "Python"

    ```python
    res14 = r.vset().vsetattr("points", "pt:A", {
        "name": "Point A",
        "description": "First point added"
    })
    print(res14)  # >>> 1

    res15 = r.vset().vgetattr("points", "pt:A")
    print(res15)
    # >>> {'name': 'Point A', 'description': 'First point added'}

    res16 = r.vset().vsetattr("points", "pt:A", "")
    print(res16)  # >>> 1

    res17 = r.vset().vgetattr("points", "pt:A")
    print(res17)  # >>> None
    ```

속성 관리: 벡터에 메타데이터를 연결해야 할 때 VSETATTR로 요소에 JSON 속성을 저장하고 VGETATTR로 가져오기

### 벡터 유사도 검색

[`VSIM`](https://redis.io/docs/latest/commands/vsim/)을 사용하여 표본 점과의 벡터 거리 순으로 점의 순위를 매깁니다.

=== "redis-cli"

    ```text
    > VSIM points values 2 0.9 0.1
    1) "pt:E"
    2) "pt:A"
    3) "pt:D"
    4) "pt:C"
    5) "pt:B"
    ```

=== "Python"

    ```python
    res22 = r.vset().vsim("points", [0.9, 0.1])
    print(res22)
    # >>> ['pt:E', 'pt:A', 'pt:D', 'pt:C', 'pt:B']
    ```

유사도 검색: 벡터 유사도 검색을 수행해야 할 때 VSIM으로 쿼리 벡터와 가장 비슷한 요소 찾기

점 A에 가장 가까운 요소 네 개를 찾고 거리 "점수"를 표시합니다.

=== "redis-cli"

    ```text
    > VSIM points ELE pt:A WITHSCORES COUNT 4
    1) "pt:A"
    2) "1"
    3) "pt:E"
    4) "0.8535534143447876"
    5) "pt:C"
    6) "0.5"
    7) "pt:D"
    8) "0.5"
    ```

=== "Python"

    ```python
    res23 = r.vset().vsim(
        "points", "pt:A",
        with_scores=True,
        count=4
    )
    print(res23)
    # >>> {'pt:A': 1.0, 'pt:E': 0.8535534143447876, 'pt:D': 0.5, 'pt:C': 0.5}
    ```

옵션을 사용한 유사도: 자세한 유사도 결과가 필요할 때 VSIM에 ELE, WITHSCORES, COUNT 옵션을 사용해 점수와 개수 제한을 적용하여 비슷한 요소 찾기

JSON 속성을 추가하고 [필터 표현식](filtered-search.md)을 사용하여 검색에 포함합니다.

=== "redis-cli"

    ```text
    > VSETATTR points pt:A "{\"size\":\"large\",\"price\": 18.99}"
    (integer) 1
    > VSETATTR points pt:B "{\"size\":\"large\",\"price\": 35.99}"
    (integer) 1
    > VSETATTR points pt:C "{\"size\":\"large\",\"price\": 25.99}"
    (integer) 1
    > VSETATTR points pt:D "{\"size\":\"small\",\"price\": 21.00}"
    (integer) 1
    > VSETATTR points pt:E "{\"size\":\"small\",\"price\": 17.75}"
    (integer) 1

    # Return elements in order of distance from point A whose
    # `size` attribute is `large`.
    > VSIM points ELE pt:A FILTER '.size == "large"'
    1) "pt:A"
    2) "pt:C"
    3) "pt:B"

    # Return elements in order of distance from point A whose size is
    # `large` and whose price is greater than 20.00.
    > VSIM points ELE pt:A FILTER '.size == "large" && .price > 20.00'
    1) "pt:C"
    2) "pt:B"
    ```

=== "Python"

    ```python
    res24 = r.vset().vsetattr("points", "pt:A", {
        "size": "large",
        "price": 18.99
    })
    print(res24)  # >>> 1

    res25 = r.vset().vsetattr("points", "pt:B", {
        "size": "large",
        "price": 35.99
    })
    print(res25)  # >>> 1

    res26 = r.vset().vsetattr("points", "pt:C", {
        "size": "large",
        "price": 25.99
    })
    print(res26)  # >>> 1

    res27 = r.vset().vsetattr("points", "pt:D", {
        "size": "small",
        "price": 21.00
    })
    print(res27)  # >>> 1

    res28 = r.vset().vsetattr("points", "pt:E", {
        "size": "small",
        "price": 17.75
    })
    print(res28)  # >>> 1

    # Return elements in order of distance from point A whose
    # `size` attribute is `large`.
    res29 = r.vset().vsim(
        "points", "pt:A",
        filter='.size == "large"'
    )
    print(res29)  # >>> ['pt:A', 'pt:C', 'pt:B']

    # Return elements in order of distance from point A whose size is
    # `large` and whose price is greater than 20.00.
    res30 = r.vset().vsim(
        "points", "pt:A",
        filter='.size == "large" && .price > 20.00'
    )
    print(res30)  # >>> ['pt:C', 'pt:B']
    ```

필터링된 유사도 검색: 벡터 유사도와 속성 필터링을 결합해야 할 때 VSIM의 FILTER 옵션으로 유사도 결과에 속성 기반 조건 적용하기

!!! note "사용해 보기"

    [Redis 플레이그라운드](https://redis.io/try/sandbox)에서 설치 없이 벡터 집합 명령을 대화형으로 실험해 보세요.

## 추가 정보

벡터 집합의 기능과 성능 매개변수에 대해 더 알아보려면 이 섹션의 다른 페이지를 참고하세요.
