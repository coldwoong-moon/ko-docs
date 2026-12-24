<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/path/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 경로

JSON 문서 안의 특정 요소에 접근하기

경로를 사용하면 JSON 문서 안의 특정 요소에 접근할 수 있습니다. JSON 경로 구문에 대한 표준이 없으므로 Redis JSON은 자체 구문을 구현합니다. JSON의 구문은 일반적인 모범 사례를 바탕으로 하며 의도적으로 [JSONPath](http://goessner.net/articles/JsonPath/)와 비슷합니다.

JSON은 두 가지 쿼리 구문, 즉 [JSONPath 구문](#jsonpath-syntax)과 JSON 첫 버전의 [레거시 경로 구문](#legacy-path-syntax)을 지원합니다.

JSON은 경로 쿼리의 첫 문자에 따라 어떤 구문을 사용할지 판단합니다. 쿼리가 `$` 문자로 시작하면 JSONPath 구문을 사용합니다. 그렇지 않으면 레거시 경로 구문이 기본으로 사용됩니다.

반환값은 JSON 직렬화 문자열의 최상위 배열이 있는 JSON 문자열입니다.
여러 경로를 사용하면 반환값은 최상위 객체가 있는 JSON 문자열이며, 그 값은 직렬화된 JSON 값의 배열입니다.

## JSONPath 지원

RedisJSON v2.0에서 [JSONPath](http://goessner.net/articles/JsonPath/) 지원이 도입되었습니다. 이 지원은 Goessner가 [글](http://goessner.net/articles/JsonPath/)에서 설명한 구문을 따릅니다.

JSONPath 쿼리는 JSON 문서의 여러 위치로 해석될 수 있습니다. 이 경우 JSON 명령은 가능한 모든 위치에 연산을 적용합니다. 이는 첫 번째 경로에만 작동하는 [레거시 경로](#legacy-path-syntax) 쿼리에 비해 크게 개선된 점입니다.

JSONPath를 사용하면 명령 응답의 구조가 다른 경우가 많다는 점에 유의하세요. 자세한 내용은 [명령](https://redis.io/docs/latest/commands/?group=json) 페이지를 참고하세요.

새 구문은 대괄호 표기법을 지원하므로 키 이름에 콜론 ":"이나 공백 같은 특수 문자를 사용할 수 있습니다.

CLI에서 쿼리에 큰따옴표를 포함하려면 JSONPath를 작은따옴표로 감쌉니다. 예를 들면 다음과 같습니다.

```bash
JSON.GET store '$.inventory["mountain_bikes"]'
```

## JSONPath 구문 {#jsonpath-syntax}

다음 JSONPath 구문 표는 Goessner의 [경로 구문 비교](https://goessner.net/articles/JsonPath/index.html#e2)를 바탕으로 했습니다.

| 구문&nbsp;요소 | 설명 |
|----------------|-------------|
| $ | 루트(가장 바깥쪽 JSON 요소)이며 경로를 시작합니다. |
| . or [] | 자식 요소를 선택합니다. |
| .. | JSON 문서를 재귀적으로 내려갑니다. |
| * | 와일드카드이며 모든 요소를 반환합니다. |
| [] | 첨자 연산자이며 배열 요소에 접근합니다. |
| [,] | 합집합이며 여러 요소를 선택합니다. |
| [start\:end\:step] | 배열 슬라이스이며 *start*, *end*, *step*은 인덱스 값입니다. 슬라이스에서 값을 생략하면(예: `[3:]`, `[:8:2]`) 기본값이 사용됩니다. *start*의 기본값은 첫 인덱스, *end*의 기본값은 마지막 인덱스, *step*의 기본값은 `1`입니다. 모든 요소를 선택하려면 `[*]` 또는 `[:]`를 사용합니다. |
| ?() | JSON 객체나 배열을 필터링합니다. 비교 연산자 <nobr>(`==`, `!=`, `<`, `<=`, `>`, `>=`, `=~`)</nobr>, 논리 연산자 <nobr>(`&&`, `\|\|`, `!`)</nobr>, 산술 연산자 <nobr>(`+`, `-`, `*`, `/`, `%`)</nobr>, 소속 연산자 <nobr>(`in`, `nin`)</nobr>, 집합 관계 연산자 <nobr>(`subsetof`, `anyof`, `noneof`)</nobr>, <nobr>(`size`/`sizeof`, `empty`)</nobr> 연산자, 괄호 <nobr>(`(`, `)`)</nobr>를 지원합니다. |
| () | 스크립트 표현식입니다. |
| @ | 필터나 스크립트 표현식에서 사용하는 현재 요소입니다. |
| ~ | 객체 멤버의 이름을 문자열 리스트로 반환합니다. |

Redis 8.10부터 JSON 데이터 타입은 연산자와 함수가 추가된 더 풍부한 JSONPath 구문을 지원합니다.

- JSONPath 쿼리 최상위의 [투영 표현식](#projection-expressions)
- 이제 [`==`와 `!=`](#comparing-array-and-object-literals)로 배열과 객체 리터럴을 포함한 모든 리터럴 비교 가능
- 필터 부정 연산자: [`!`](#negation)
- 문자열, 배열, 객체, 노드 목록에 대한 [`size`/`sizeof` 및 `empty`](#size-sizeof-and-empty) 연산자
- [`in`과 `nin`](#membership-in-and-nin) 연산자: 배열과 노드 목록에 대한 소속 검사
- [숫자에 대한 연산자](#arithmetic-operators): 이항 `-`, `+`, `*`, `/`, `%`, 단항 `-`와 `+`
- 객체에 대한 연산자: [`~`](#get-keys-operator)
- 배열, 객체, 문자열에 대한 [`length()`](#length) 함수
- 숫자에 대한 함수: [`abs()`, `ceiling()`, `floor()`](#abs-ceiling-and-floor)
- 문자열에 대한 함수: [`match()`, `search()`](#match-and-search)
- [`concat()`](#concat)을 사용한 문자열 연결
- 배열에 대한 함수: [`first()`, `last()`, `index()`](#first-last-and-index), [`append()`](#append)
- 배열에 대한 집계 함수: [`min()`, `max()`, `avg()`, `sum()`, `stddev()`](#min-max-avg-sum-and-stddev)
- 객체에 대한 함수: [`keys()`](#keys)
- 노드 목록에 대한 함수: [`count()`](#count)
- 노드가 정확히 하나인 노드 목록에 대한 함수: [`value()`](#value)
- 배열과 노드 목록에 대한 관계 함수: [`subsetof()`, `anyof()`, `noneof()`](#set-relations-subsetof-anyof-and-noneof)

이 연산자들은 필터 표현식(`?()`) 안에서 사용할 수 있습니다. 함수는 필터 표현식 안에 올 수 있으며, 값을 반환하는 경우 최상위 [투영 표현식](#projection-expressions)으로도 사용할 수 있습니다. 함수는 전위 형식 `length($.arr)` 또는 후위(메서드) 형식 `$.arr.length()`로 쓸 수 있습니다. 경로 세그먼트 바로 뒤에 `(`가 오면 메서드 호출이므로 `$.arr.length()`는 함수 호출이고 `$.arr.length`는 `length`라는 필드에 대한 참조입니다.

!!! warning "경고"

    Redis 8.10부터 경로 파싱의 두 가지 변경 사항이 기존 쿼리에 영향을 줄 수 있습니다.

    - 이름에 물결표(`~`)가 포함된 필드에 접근하려면 대괄호 표기법을 사용합니다(예: `$["a~b"]`). 점 표기법을 사용하는 필드 이름에는 물결표가 더 이상 유효하지 않습니다.
    - `in`, `nin`, `subsetof`, `anyof`, `noneof`, `size`, `sizeof`, `empty`라는 단어는 이제 연산자로 예약되어 있습니다. 이런 이름의 필드에 접근하려면 `$.size` 또는 `$["size"]`를 사용합니다.

## 평가 의미 체계 {#evaluation-semantics}

다음 규칙은 아래에서 설명하는 연산자와 함수에 적용됩니다.

- **"Nothing" 결과.** 평가할 수 없는 피연산자(숫자가 아닌 산술 피연산자, 0으로 나누기 또는 나머지 연산, 범위를 벗어난 인덱스, 잘못된 인수 수, 타입 불일치, 유한하지 않은 값으로의 산술 오버플로)는 *Nothing*으로 평가됩니다. 필터 안에서 *Nothing* 결과는 둘러싼 조건을 거짓으로 만들므로 요소를 건너뜁니다. 투영으로 쓰이면 빈 응답(`[]`)이 됩니다. 이런 경우 평가가 오류를 반환하거나 쿼리를 실패시키는 일은 없습니다.
- **숫자 변환.** `==`, `!=`, `in`, `nin` 및 집합 관계 연산자는 값이 같은 정수와 부동소수점 수를 같다고 처리합니다(예: `1`은 `1.0`과 같습니다). 순서 연산자(`<`, `<=`, `>`, `>=`)는 배열이나 객체 리터럴과 비교할 수 없으므로 그런 비교는 일치하지 않습니다.
- **노드 목록은 "하나라도"로 일치합니다.** 피연산자가 노드를 둘 이상 선택하면(예: `@.*`) 선택된 노드 중 *하나라도* 만족할 때 비교나 연산자가 성립합니다.
- **산술 연산자는 공백으로 둘러싸야 합니다.** `@.a + 1`은 덧셈이지만 `@.a+1`은 이름이 말 그대로 `a+1`인 필드에 대한 참조입니다. 필드 이름 문자 집합에 `+`, `-`, `/`, `%`, `$`, `^`, `:`, `_` 같은 문자가 포함되기 때문입니다.
- **함수는 인수 수를 검사합니다.** 잘못된 수의 인수로 함수를 호출하면 인수의 일부를 조용히 사용하는 대신 *Nothing*이 됩니다.

## JSONPath 예제

다음 예제들은 상점 재고 항목의 세부 정보를 저장하는 이 JSON 문서를 사용합니다.

```json
{
    "inventory": {
        "mountain_bikes": [
            {
                "id": "bike:1",
                "model": "Phoebe",
                "description": "This is a mid-travel trail slayer that is a fantastic daily driver or one bike quiver. The Shimano Claris 8-speed groupset gives plenty of gear range to tackle hills and there\u2019s room for mudguards and a rack too.  This is the bike for the rider who wants trail manners with low fuss ownership.",
                "price": 1920,
                "specs": {"material": "carbon", "weight": 13.1},
                "colors": ["black", "silver"]
            },
            {
                "id": "bike:2",
                "model": "Quaoar",
                "description": "Redesigned for the 2020 model year, this bike impressed our testers and is the best all-around trail bike we've ever tested. The Shimano gear system effectively does away with an external cassette, so is super low maintenance in terms of wear and tear. All in all it's an impressive package for the price, making it very competitive.",
                "price": 2072,
                "specs": {"material": "aluminium", "weight": 7.9},
                "colors": ["black", "white"]
            },
            {
                "id": "bike:3",
                "model": "Weywot",
                "description": "This bike gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. A set of powerful Shimano hydraulic disc brakes provide ample stopping ability. If you're after a budget option, this is one of the best bikes you could get.",
                "price": 3264,
                "specs": {"material": "alloy", "weight": 13.8}
            }
        ],
        "commuter_bikes": [
            {
                "id": "bike:4",
                "model": "Salacia",
                "description": "This bike is a great option for anyone who just wants a bike to get about on With a slick-shifting Claris gears from Shimano\u2019s, this is a bike which doesn\u2019t break the bank and delivers craved performance.  It\u2019s for the rider who wants both efficiency and capability.",
                "price": 1475,
                "specs": {"material": "aluminium", "weight": 16.6},
                "colors": ["black", "silver"]
            },
            {
                "id": "bike:5",
                "model": "Mimas",
                "description": "A real joy to ride, this bike got very high scores in last years Bike of the year report. The carefully crafted 50-34 tooth chainset and 11-32 tooth cassette give an easy-on-the-legs bottom gear for climbing, and the high-quality Vittoria Zaffiro tires give balance and grip.It includes a low-step frame , our memory foam seat, bump-resistant shocks and conveniently placed thumb throttle. Put it all together and you get a bike that helps redefine what can be done for this price.",
                "price": 3941,
                "specs": {"material": "alloy", "weight": 11.6}
            }
        ]
    }
}
```

먼저 데이터베이스에 JSON 문서를 만듭니다.

=== "redis-cli"

    ```text
    > JSON.SET bikes:inventory $ '{ "inventory": { "mountain_bikes": [ { "id": "bike:1", "model": "Phoebe", "description": "This is a mid-travel trail slayer that is a fantastic daily driver or one bike quiver. The Shimano Claris 8-speed groupset gives plenty of gear range to tackle hills and there\'s room for mudguards and a rack too. This is the bike for the rider who wants trail manners with low fuss ownership.", "price": 1920, "specs": {"material": "carbon", "weight": 13.1}, "colors": ["black", "silver"] }, { "id": "bike:2", "model": "Quaoar", "description": "Redesigned for the 2020 model year, this bike impressed our testers and is the best all-around trail bike we\'ve ever tested. The Shimano gear system effectively does away with an external cassette, so is super low maintenance in terms of wear and tear. All in all it\'s an impressive package for the price, making it very competitive.", "price": 2072, "specs": {"material": "aluminium", "weight": 7.9}, "colors": ["black", "white"] }, { "id": "bike:3", "model": "Weywot", "description": "This bike gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. A set of powerful Shimano hydraulic disc brakes provide ample stopping ability. If you\'re after a budget option, this is one of the best bikes you could get.", "price": 3264, "specs": {"material": "alloy", "weight": 13.8} } ], "commuter_bikes": [ { "id": "bike:4", "model": "Salacia", "description": "This bike is a great option for anyone who just wants a bike to get about on With a slick-shifting Claris gears from Shimano\'s, this is a bike which doesn\'t break the bank and delivers craved performance. It\'s for the rider who wants both efficiency and capability.", "price": 1475, "specs": {"material": "aluminium", "weight": 16.6}, "colors": ["black", "silver"] }, { "id": "bike:5", "model": "Mimas", "description": "A real joy to ride, this bike got very high scores in last years Bike of the year report. The carefully crafted 50-34 tooth chainset and 11-32 tooth cassette give an easy-on-the-legs bottom gear for climbing, and the high-quality Vittoria Zaffiro tires give balance and grip.It includes a low-step frame , our memory foam seat, bump-resistant shocks and conveniently placed thumb throttle. Put it all together and you get a bike that helps redefine what can be done for this price.", "price": 3941, "specs": {"material": "alloy", "weight": 11.6} } ] }}'
    ```

=== "Python"

    ```python
    res1 = r.json().set("bikes:inventory", "$", inventory_json)
    print(res1)  # >>> True
    ```

설정: JSONPath 예제에 사용할 중첩 객체와 배열이 있는 복잡한 JSON 문서 만들기

### 접근 예제

다음 예제들은 [`JSON.GET`](https://redis.io/docs/latest/commands/json.get) 명령을 사용하여 JSON 문서의 여러 경로에서 데이터를 가져옵니다.

와일드카드 연산자 `*`를 사용하여 재고의 모든 항목 목록을 반환할 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory $.inventory.*
    "[[{\"id\":\"bike:1\",\"model\":\"Phoebe\",\"description\":\"This is a mid-travel trail slayer that is a fantastic daily driver or one bike quiver. The Shimano Claris 8-speed groupset gives plenty of gear range to tackle hills and there's room for mudguards and a rack too. This is the bike for the rider who wants trail manners with low fuss ownership.\",\"price\":1920,\"specs\":{\"material\":\"carbon\",\"weight\":13.1},\"colors\":[\"black\",\"silver\"]},{\"id\":\"bike:2\",\"model\":\"Quaoar\",\"description\":\"Redesigned for the 2020 model year, this bike impressed our testers and is the best all-around trail bike we've ever tested. The Shimano gear system effectively does away with an external cassette, so is super low maintenance in terms of wear and tear. All in all it's an impressive package for the price, making it very competitive.\",\"price\":2072,\"specs\":{\"material\":\"aluminium\",\"weight\":7.9},\"colors\":[\"black\",\"white\"]},{\"id\":\"bike:3\",\"model\":\"Weywot\",\"description\":\"This bike gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. A set of powerful Shimano hydraulic disc brakes provide ample stopping ability. If you're after a budget option, this is one of the best bikes you could get.\",\"price\":3264,\"specs\":{\"material\":\"alloy\",\"weight\":13.8}}],[{\"id\":\"bike:4\",\"model\":\"Salacia\",\"description\":\"This bike is a great option for anyone who just wants a bike to get about on With a slick-shifting Claris gears from Shimano's, this is a bike which doesn't break the bank and delivers craved performance. It's for the rider who wants both efficiency and capability.\",\"price\":1475,\"specs\":{\"material\":\"aluminium\",\"weight\":16.6},\"colors\":[\"black\",\"silver\"]},{\"id\":\"bike:5\",\"model\":\"Mimas\",\"description\":\"A real joy to ride, this bike got very high scores in last years Bike of the year report. The carefully crafted 50-34 tooth chainset and 11-32 tooth cassette give an easy-on-the-legs bottom gear for climbing, and the high-quality Vittoria Zaffiro tires give balance and grip.It includes a low-step frame , our memory foam seat, bump-resistant shocks and conveniently placed thumb throttle. Put it all together and you get a bike that helps redefine what can be done for this price.\",\"price\":3941,\"specs\":{\"material\":\"alloy\",\"weight\":11.6}}]]"
    ```

=== "Python"

    ```python
    res2 = r.json().get("bikes:inventory", "$.inventory.*")
    print(res2)
    # >>>    [[{'id': 'bike:1', 'model': 'Phoebe',
    # >>>       'description': 'This is a mid-travel trail slayer...
    ```

와일드카드 쿼리: 특정 수준의 모든 요소에 접근해야 할 때 * 연산자로 모음의 모든 항목 가져오기

일부 쿼리에서는 여러 경로가 같은 결과를 낼 수 있습니다. 예를 들어 다음 경로들은 모든 산악 자전거의 이름을 반환합니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory $.inventory.mountain_bikes[*].model
    "[\"Phoebe\",\"Quaoar\",\"Weywot\"]"
    > JSON.GET bikes:inventory '$.inventory["mountain_bikes"][*].model'
    "[\"Phoebe\",\"Quaoar\",\"Weywot\"]"
    > JSON.GET bikes:inventory '$..mountain_bikes[*].model'
    "[\"Phoebe\",\"Quaoar\",\"Weywot\"]"
    ```

=== "Python"

    ```python
    res3 = r.json().get("bikes:inventory", "$.inventory.mountain_bikes[*].model")
    print(res3)  # >>> [['Phoebe', 'Quaoar', 'Weywot']]

    res4 = r.json().get("bikes:inventory", '$.inventory["mountain_bikes"][*].model')
    print(res4)  # >>> [['Phoebe', 'Quaoar', 'Weywot']]

    res5 = r.json().get("bikes:inventory", "$..mountain_bikes[*].model")
    print(res5)  # >>> [['Phoebe', 'Quaoar', 'Weywot']]
    ```

배열 요소 접근: 배열에서 값을 가져와야 할 때 대괄호 표기법과 배열 첨자로 특정 배열 요소에, 또는 [*]로 모든 요소에 접근하기

재귀 하강 연산자 `..`는 JSON 문서의 여러 부분에서 필드를 가져올 수 있습니다. 다음 예제는 모든 재고 항목의 이름을 반환합니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory $..model
    "[\"Phoebe\",\"Quaoar\",\"Weywot\",\"Salacia\",\"Mimas\"]"
    ```

=== "Python"

    ```python
    res6 = r.json().get("bikes:inventory", "$..model")
    print(res6)  # >>> [['Phoebe', 'Quaoar', 'Weywot', 'Salacia', 'Mimas']]
    ```

재귀 하강: 여러 중첩 수준에 걸쳐 값을 찾아야 할 때 .. 연산자로 JSON 문서의 모든 깊이에서 필드 검색하기

배열 슬라이스를 사용하여 배열에서 요소 범위를 선택할 수 있습니다. 이 예제는 처음 2개 산악 자전거의 이름을 반환합니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory $..mountain_bikes[0:2].model
    "[\"Phoebe\",\"Quaoar\"]"
    ```

=== "Python"

    ```python
    res7 = r.json().get("bikes:inventory", "$..mountain_bikes[0:2].model")
    print(res7)  # >>> [['Phoebe', 'Quaoar']]
    ```

배열 슬라이싱: 배열에서 항목의 일부를 가져와야 할 때 [start:end] 구문으로 배열 요소 범위 선택하기

필터 표현식 `?()`을 사용하면 특정 조건에 따라 JSON 요소를 선택할 수 있습니다. 이 표현식 안에서 비교 연산자(`==`, `!=`, `<`, `<=`, `>`, `>=`, v2.4.2 버전부터는 `=~`도), 논리 연산자(`&&`, `||`), 괄호(`(`, `)`)를 사용할 수 있습니다. 필터 표현식은 배열이나 객체에 적용할 수 있으며, 배열의 모든 **요소** 또는 객체의 모든 **값**을 순회하면서 필터 조건과 일치하는 것만 가져옵니다.

필터 조건 안의 경로는 점 표기법을 사용하며, `@`는 현재 배열 요소나 현재 객체 값을, `$`는 최상위 요소를 나타냅니다. 예를 들어 중첩된 값을 참조하려면 `@.key_name`을, 최상위 값을 참조하려면 `$.top_level_key_name`을 사용합니다.

v2.4.2 버전부터 비교 연산자 `=~`를 사용하여 왼쪽의 문자열 값 경로를 오른쪽의 정규 표현식 패턴과 매칭할 수 있습니다. 자세한 내용은 [지원되는 정규 표현식 구문 문서](https://docs.rs/regex/latest/regex/#syntax)를 참고하세요.

문자열이 아닌 값은 일치하지 않습니다. 왼쪽이 문자열 값의 경로이고 오른쪽이 하드코딩된 문자열이거나 문자열 값의 경로일 때만 일치할 수 있습니다. 아래 [예제](#path)를 참고하세요.

정규식 매칭은 부분 매칭입니다. 즉 `"foo"` 같은 정규식 패턴은 `"barefoots"` 같은 문자열과 일치합니다.
정확히 일치하게 하려면 정규식 패턴 `"^foo$"`를 사용합니다.

다른 JSONPath 엔진은 슬래시로 감싼 정규식 패턴(예: `/foo/`)을 사용할 수 있으며 매칭이 정확합니다. 이 엔진들은 `/.*foo.*/` 같은 정규식 패턴으로 부분 매칭을 수행할 수 있습니다.

### 필터 예제

다음 예제에서 필터는 가격이 3000 미만이고 무게가 10 미만인 산악 자전거만 반환합니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory '$..mountain_bikes[?(@.price < 3000 && @.specs.weight < 10)]'
    "[{\"id\":\"bike:2\",\"model\":\"Quaoar\",\"description\":\"Redesigned for the 2020 model year, this bike impressed our testers and is the best all-around trail bike we've ever tested. The Shimano gear system effectively does away with an external cassette, so is super low maintenance in terms of wear and tear. All in all it's an impressive package for the price, making it very competitive.\",\"price\":2072,\"specs\":{\"material\":\"aluminium\",\"weight\":7.9},\"colors\":[\"black\",\"white\"]}]"
    ```

=== "Python"

    ```python
    res8 = r.json().get(
        "bikes:inventory",
        "$..mountain_bikes[?(@.price < 3000 && @.specs.weight < 10)]",
    )
    print(res8)
    # >>> [{'id': 'bike:2', 'model': 'Quaoar',
    #           'description': "Redesigned for the 2020 model year...
    ```

필터 표현식: 여러 기준으로 쿼리해야 할 때 ?()와 비교 및 논리 연산자로 특정 조건에 일치하는 요소 선택하기

이 예제는 합금으로 만든 자전거의 모델 이름을 재고에서 필터링합니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory '$..[?(@.specs.material == "alloy")].model'
    "[\"Weywot\",\"Mimas\"]"
    ```

=== "Python"

    ```python
    res9 = r.json().get("bikes:inventory", "$..[?(@.specs.material == 'alloy')].model")
    print(res9)  # >>> ['Weywot', 'Mimas']
    ```

같음 필터: 정확한 기준에 일치하는 항목을 찾아야 할 때 필터 표현식의 == 연산자로 특정 필드 값을 가진 요소 선택하기

v2.4.2 버전부터 유효한 이 예제는 정규식 매칭을 사용하여 재질이 "al-"로 시작하는 자전거만 필터링합니다. 정규 표현식 패턴 `"(?i)al"`의 접두사 `(?i)` 때문에 이 매칭은 대소문자를 구분하지 않는다는 점에 유의하세요.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory '$..[?(@.specs.material =~ "(?i)al")].model'
    "[\"Quaoar\",\"Weywot\",\"Salacia\",\"Mimas\"]"
    ```

=== "Python"

    ```python
    res10 = r.json().get("bikes:inventory", "$..[?(@.specs.material =~ '(?i)al')].model")
    print(res10)  # >>> ['Quaoar', 'Weywot', 'Salacia', 'Mimas']
    ```

정규식 필터: 유연한 패턴 기반 필터링이 필요할 때 필터 표현식에서 =~ 연산자와 정규 표현식으로 문자열 값의 패턴 매칭하기

JSON 객체 자체의 속성을 사용하여 정규식 패턴을 지정할 수도 있습니다. 예를 들어 앞의 예제처럼 재질과 매칭하도록 값이 `"(?i)al"`인 `regex_pat`이라는 문자열 속성을 각 산악 자전거에 추가할 수 있습니다. 그런 다음 `regex_pat`을 자전거의 재질과 매칭할 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.SET bikes:inventory $.inventory.mountain_bikes[0].regex_pat '"(?i)al"'
    OK
    > JSON.SET bikes:inventory $.inventory.mountain_bikes[1].regex_pat '"(?i)al"'
    OK
    > JSON.SET bikes:inventory $.inventory.mountain_bikes[2].regex_pat '"(?i)al"'
    OK
    > JSON.GET bikes:inventory '$.inventory.mountain_bikes[?(@.specs.material =~ @.regex_pat)].model'
    "[\"Quaoar\",\"Weywot\"]"
    ```

=== "Python"

    ```python
    res11 = r.json().set(
        "bikes:inventory", "$.inventory.mountain_bikes[0].regex_pat", "(?i)al"
    )
    res12 = r.json().set(
        "bikes:inventory", "$.inventory.mountain_bikes[1].regex_pat", "(?i)al"
    )
    res13 = r.json().set(
        "bikes:inventory", "$.inventory.mountain_bikes[2].regex_pat", "(?i)al"
    )

    res14 = r.json().get(
        "bikes:inventory",
        "$.inventory.mountain_bikes[?(@.specs.material =~ @.regex_pat)].model",
    )
    print(res14)  # >>> ['Quaoar', 'Weywot']
    ```

동적 정규식 필터: 문서 자체에 정의된 패턴을 적용해야 할 때 JSON 속성에 저장된 정규식 패턴으로 요소 필터링하기

Redis 8.10부터 JSONPath 필터 구문은 다음 연산자를 지원합니다.

#### 부정 `!` {#negation}

`!` 연산자는 필터 조건을 부정합니다. 논리 연산자 `&&`와 `||`보다 더 강하게 결합하므로 복합 조건을 부정하려면 괄호를 사용하세요. 이중 부정(`!!`)은 존재 검사와 같습니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '[{"a":1,"b":1},{"b":2},{"a":1},{"c":3}]'
    OK
    > JSON.GET doc '$[?!@.a]'
    "[{\"b\":2},{\"c\":3}]"
    > JSON.GET doc '$[?!(@.a==1)]'
    "[{\"b\":2},{\"c\":3}]"
    > JSON.GET doc '$[?!@.a && @.b]'
    "[{\"b\":2}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", [{"a": 1, "b": 1}, {"b": 2}, {"a": 1}, {"c": 3}])
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$[?!@.a]")
    print(res2)
    # >>> [{'b': 2}, {'c': 3}]

    res3 = r.json().get("doc", "$[?!(@.a==1)]")
    print(res3)
    # >>> [{'b': 2}, {'c': 3}]

    res4 = r.json().get("doc", "$[?!@.a && @.b]")
    print(res4)
    # >>> [{'b': 2}]
    ```

필터 부정: 일치하지 않는 요소를 선택해야 할 때 ! 연산자로 필터 조건 뒤집기

#### 배열과 객체 리터럴 비교하기 {#comparing-array-and-object-literals}

`==`와 `!=` 연산자는 연산자의 어느 쪽에서든 배열과 객체 리터럴을 포함한 모든 JSON 리터럴을 비교할 수 있습니다. 비교는 구조적(깊은) 동등성을 기준으로 합니다. 서로 다른 타입의 값끼리 비교하면 항상 거짓입니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"arrs":[[1],[2],[1,2],[1,[2]]],"objs":[{"x":1},{"x":2},{"y":1}]}'
    OK
    > JSON.GET doc '$.arrs[?(@ == [1])]'
    "[[1]]"
    > JSON.GET doc '$.arrs[?(@ == [1,[2]])]'
    "[[1,[2]]]"
    > JSON.GET doc '$.objs[?(@ == {"x":1})]'
    "[{\"x\":1}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set(
        "doc",
        "$",
        {"arrs": [[1], [2], [1, 2], [1, [2]]], "objs": [{"x": 1}, {"x": 2}, {"y": 1}]},
    )
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.arrs[?(@ == [1])]")
    print(res2)
    # >>> [[1]]

    res3 = r.json().get("doc", "$.arrs[?(@ == [1,[2]])]")
    print(res3)
    # >>> [[1, [2]]]

    res4 = r.json().get("doc", '$.objs[?(@ == {"x":1})]')
    print(res4)
    # >>> [{'x': 1}]
    ```

리터럴 비교: 중첩된 값 전체를 매칭해야 할 때 ==와 !=로 배열과 객체 리터럴을 구조적 동등성으로 비교하기

#### 산술 연산자 {#arithmetic-operators}

이항 연산자 `+`, `-`, `*`, `/`, `%`와 단항 연산자 `-`, `+`는 숫자에 대해 동작합니다. 우선순위는 높은 것부터 단항 `-`/`+`, `*`/`/`/`%`, `+`/`-` 순입니다. 우선순위를 바꾸려면 괄호를 사용합니다. 나눗셈은 항상 부동소수점 결과를 냅니다. 0으로 나누거나 나머지를 구하면 *Nothing*이 되므로 일치하는 요소가 없습니다.

산술 연산자는 공백으로 둘러싸야 한다는 점을 기억하세요([평가 의미 체계](#evaluation-semantics) 참고).

=== "redis-cli"

    ```text
    > JSON.SET doc $ '[{"a":2,"b":3},{"a":5,"b":2}]'
    OK
    > JSON.GET doc '$[?@.a + 1 == 3]'
    "[{\"a\":2,\"b\":3}]"
    > JSON.GET doc '$[?@.a + @.b * 2 == 8]'
    "[{\"a\":2,\"b\":3}]"
    > JSON.GET doc '$[?(@.a + @.b) * 2 == 10]'
    "[{\"a\":2,\"b\":3}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", [{"a": 2, "b": 3}, {"a": 5, "b": 2}])
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$[?@.a + 1 == 3]")
    print(res2)
    # >>> [{'a': 2, 'b': 3}]

    res3 = r.json().get("doc", "$[?@.a + @.b * 2 == 8]")
    print(res3)
    # >>> [{'a': 2, 'b': 3}]

    res4 = r.json().get("doc", "$[?(@.a + @.b) * 2 == 10]")
    print(res4)
    # >>> [{'a': 2, 'b': 3}]
    ```

필터의 산술: 비교하기 전에 값을 계산해야 할 때 필터 조건 안에서 +, -, *, /, % 사용하기

#### 소속: `in`과 `nin` {#membership-in-and-nin}

`value in array`는 `value`가 `array`의 멤버일 때 일치하며, `value nin array`는 그 엄격한 부정입니다. 오른쪽은 배열 리터럴이나 배열의 경로일 수 있습니다. 소속 검사는 `==`와 같은 구조적 비교와 숫자 변환을 사용합니다. 오른쪽이 배열이 아니면 `in`은 거짓입니다(따라서 `nin`은 참입니다).

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[1,2,3,4],"allow":[2,3]}'
    OK
    > JSON.GET doc '$.a[?@ in [2,4]]'
    "[2,4]"
    > JSON.GET doc '$.a[?@ nin [2,4]]'
    "[1,3]"
    > JSON.GET doc '$.a[?@ in $.allow]'
    "[2,3]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [1, 2, 3, 4], "allow": [2, 3]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?@ in [2,4]]")
    print(res2)
    # >>> [2, 4]

    res3 = r.json().get("doc", "$.a[?@ nin [2,4]]")
    print(res3)
    # >>> [1, 3]

    res4 = r.json().get("doc", "$.a[?@ in $.allow]")
    print(res4)
    # >>> [2, 3]
    ```

소속 필터: 집합 방식의 매칭이 필요할 때 in과 nin으로 값이 배열의 멤버인지 검사하기

#### 집합 관계: `subsetof`, `anyof`, `noneof` {#set-relations-subsetof-anyof-and-noneof}

이 연산자들은 두 배열을 비교합니다(각 쪽은 배열 리터럴이나 배열의 경로일 수 있습니다).

- `subsetof`는 왼쪽 배열의 모든 요소가 오른쪽 배열의 멤버일 때 일치합니다. 빈 배열은 모든 배열의 부분 집합입니다.
- `anyof`는 두 배열의 교집합이 비어 있지 않을 때 일치합니다. 빈 배열은 일치하지 않습니다.
- `noneof`는 두 배열의 교집합이 비어 있을 때 일치합니다. 빈 배열은 항상 일치합니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[[1,2],[1,5],[]]}'
    OK
    > JSON.GET doc '$.a[?@ subsetof [1,2,3]]'
    "[[1,2],[]]"
    > JSON.SET doc $ '{"a":[[1,9],[8,9],[]]}'
    OK
    > JSON.GET doc '$.a[?@ anyof [1,2,3]]'
    "[[1,9]]"
    > JSON.SET doc $ '{"a":[[4,5],[1,9],[]]}'
    OK
    > JSON.GET doc '$.a[?@ noneof [1,2,3]]'
    "[[4,5],[]]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [[1, 2], [1, 5], []]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?@ subsetof [1,2,3]]")
    print(res2)
    # >>> [[1, 2], []]

    res3 = r.json().set("doc", "$", {"a": [[1, 9], [8, 9], []]})
    print(res3)
    # >>> True

    res4 = r.json().get("doc", "$.a[?@ anyof [1,2,3]]")
    print(res4)
    # >>> [[1, 9]]

    res5 = r.json().set("doc", "$", {"a": [[4, 5], [1, 9], []]})
    print(res5)
    # >>> True

    res6 = r.json().get("doc", "$.a[?@ noneof [1,2,3]]")
    print(res6)
    # >>> [[4, 5], []]
    ```

집합 관계 필터: 겹치는 정도에 따라 매칭해야 할 때 subsetof, anyof, noneof로 두 배열 비교하기

#### `size`(`sizeof`)와 `empty` {#size-sizeof-and-empty}

`left sizeof n`은 `left`의 크기가 정수 `n`과 같을 때 일치합니다. 여기서 크기는 문자열의 문자 수, 배열의 요소 수, 객체의 멤버 수입니다. 정수가 아닌 `n`은 0 방향으로 잘리고, 숫자가 아닌 `n`은 일치하지 않습니다. `size`는 `sizeof`의 별칭입니다.

`left empty true`는 빈 문자열, 배열, 객체와 일치하고 `left empty false`는 비어 있지 않은 것과 일치합니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[[4,5],[1],[7,8,9]]}'
    OK
    > JSON.GET doc '$.a[?@ sizeof 2]'
    "[[4,5]]"
    > JSON.SET doc $ '{"a":[[],[1],"",[2,3],{},{"k":1}]}'
    OK
    > JSON.GET doc '$.a[?@ empty true]'
    "[[],\"\",{}]"
    > JSON.GET doc '$.a[?@ empty false]'
    "[[1],[2,3],{\"k\":1}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [[4, 5], [1], [7, 8, 9]]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?@ sizeof 2]")
    print(res2)
    # >>> [[4, 5]]

    res3 = r.json().set("doc", "$", {"a": [[], [1], "", [2, 3], {}, {"k": 1}]})
    print(res3)
    # >>> True

    res4 = r.json().get("doc", "$.a[?@ empty true]")
    print(res4)
    # >>> [[], '', {}]

    res5 = r.json().get("doc", "$.a[?@ empty false]")
    print(res5)
    # >>> [[1], [2, 3], {'k': 1}]
    ```

크기와 비어 있음 필터: sizeof와 empty로 문자열, 배열, 객체의 크기나 비어 있는지 여부에 따라 필터링하기

#### 키 가져오기 연산자 `~` {#get-keys-operator}

종결 연산자 `~`는 객체의 멤버 이름을 평평한 문자열 리스트로 반환합니다. 루트에 적용하면(`$~`) 최상위 키를 반환합니다. 여러 개가 일치하는 대상에 적용하면 일치한 모든 객체의 키를 평평하게 합칩니다. 객체가 아닌 대상은 키를 제공하지 않습니다.

`~`는 종결 연산자이므로 `$.obj~.x`, `$.obj~~`, `$.obj.keys()~` 같은 표현식은 파싱 오류입니다. 다른 함수와 연결할 수 있는 조합 가능한 대안으로는 [`keys()`](#keys) 함수를 사용하세요.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"obj":{"x":1,"y":2},"books":[{"t":"a"},{"t":"b"}]}'
    OK
    > JSON.GET doc '$.obj~'
    "[\"x\",\"y\"]"
    > JSON.GET doc '$~'
    "[\"obj\",\"books\"]"
    > JSON.GET doc '$.books~'
    "[]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"obj": {"x": 1, "y": 2}, "books": [{"t": "a"}, {"t": "b"}]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.obj~")
    print(res2)
    # >>> ['x', 'y']

    res3 = r.json().get("doc", "$~")
    print(res3)
    # >>> ['obj', 'books']

    res4 = r.json().get("doc", "$.books~")
    print(res4)
    # >>> []
    ```

키 가져오기 필터: ~ 연산자로 객체의 멤버 이름을 문자열 리스트로 가져오기

함수는 필터 표현식 안에 올 수 있으며, 값을 반환하는 경우 최상위 [투영 표현식](#projection-expressions)으로도 사용할 수 있습니다. Redis 8.10부터 JSONPath는 다음 함수를 지원합니다.

#### `length()`

문자열의 문자 수, 배열의 요소 수, 객체의 멤버 수를 반환합니다. 다른 타입은 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[[1,2,3],[1],"abcd","x"]}'
    OK
    > JSON.GET doc '$.a[?length(@) > 2]'
    "[[1,2,3],\"abcd\"]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [[1, 2, 3], [1], "abcd", "x"]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?length(@) > 2]")
    print(res2)
    # >>> [[1, 2, 3], 'abcd']
    ```

길이 함수: length()로 문자열의 문자 수, 배열의 요소 수, 객체의 멤버 수 구하기

#### `count()`

쿼리가 선택한 노드의 수를 반환합니다. 없는 경로는 `0`으로, 단일 노드는 `1`로 셉니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '[{"a":1,"b":2,"c":3},{"a":1}]'
    OK
    > JSON.GET doc '$[?count(@.*) == 3]'
    "[{\"a\":1,\"b\":2,\"c\":3}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", [{"a": 1, "b": 2, "c": 3}, {"a": 1}])
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$[?count(@.*) == 3]")
    print(res2)
    # >>> [{'a': 1, 'b': 2, 'c': 3}]
    ```

개수 함수: count()로 쿼리가 선택한 노드의 수 구하기

#### `value()`

정확히 하나의 노드를 선택하는 쿼리의 값을 반환합니다. 노드를 선택하지 않거나 둘 이상 선택하는 쿼리는 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '[{"a":1},{"a":2}]'
    OK
    > JSON.GET doc '$[?value(@.a) == 1]'
    "[{\"a\":1}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", [{"a": 1}, {"a": 2}])
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$[?value(@.a) == 1]")
    print(res2)
    # >>> [{'a': 1}]
    ```

값 함수: value()로 정확히 하나의 노드를 선택하는 쿼리의 값 가져오기

#### `keys()`

`~` 연산자처럼 객체의 멤버 이름을 문자열 리스트로 반환합니다. `~`와 달리 `keys()`는 조합할 수 있으며 다른 함수와 연결할 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"obj":{"x":1,"y":2}}'
    OK
    > JSON.GET doc '$.obj.keys()'
    "[\"x\",\"y\"]"
    > JSON.GET doc '$.obj.keys().count()'
    "[2]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"obj": {"x": 1, "y": 2}})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.obj.keys()")
    print(res2)
    # >>> ['x', 'y']

    res3 = r.json().get("doc", "$.obj.keys().count()")
    print(res3)
    # >>> [2]
    ```

키 함수: keys()로 객체의 멤버 이름을 조합하고 연결할 수 있는 문자열 리스트로 가져오기

#### `match()`와 `search()` {#match-and-search}

둘 다 문자열을 정규 표현식 패턴([RFC 9485](https://datatracker.ietf.org/doc/rfc9485/) I-Regexp)으로 검사합니다. `match()`는 문자열 전체가 일치해야 하고(앵커 적용), `search()`는 모든 부분 문자열과 일치합니다(`=~` 연산자와 같은 동작). 유효하지 않은 패턴은 일치하지 않습니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":["abc","xabc","a","b"]}'
    OK
    > JSON.GET doc '$.a[?match(@, "a.*")]'
    "[\"abc\",\"a\"]"
    > JSON.SET doc $ '{"a":["abc","xyz","b"]}'
    OK
    > JSON.GET doc '$.a[?search(@, "b")]'
    "[\"abc\",\"b\"]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": ["abc", "xabc", "a", "b"]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", '$.a[?match(@, "a.*")]')
    print(res2)
    # >>> ['abc', 'a']

    res3 = r.json().set("doc", "$", {"a": ["abc", "xyz", "b"]})
    print(res3)
    # >>> True

    res4 = r.json().get("doc", '$.a[?search(@, "b")]')
    print(res4)
    # >>> ['abc', 'b']
    ```

정규식 함수: match()로 앵커가 적용된(문자열 전체) 정규 표현식 매칭을, search()로 부분 매칭 수행하기

#### `concat()`

문자열 인수들을 하나의 문자열로 연결합니다. 인수가 최소 하나 필요하며, 문자열이 아닌 인수가 있으면 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[{"x":"a","y":"b"},{"x":"a","y":"c"}]}'
    OK
    > JSON.GET doc '$.a[?concat(@.x, @.y) == "ab"]'
    "[{\"x\":\"a\",\"y\":\"b\"}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [{"x": "a", "y": "b"}, {"x": "a", "y": "c"}]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", '$.a[?concat(@.x, @.y) == "ab"]')
    print(res2)
    # >>> [{'x': 'a', 'y': 'b'}]
    ```

연결 함수: 필터에서 비교할 수 있도록 concat()으로 문자열 인수를 하나의 문자열로 결합하기

#### `abs()`, `ceiling()`, `floor()` {#abs-ceiling-and-floor}

숫자에 대해 동작합니다. `abs()`는 절댓값을 반환하고, `ceiling()`은 가장 가까운 정수로 올림하고, `floor()`는 내림합니다. 정수 인수는 정수로, 부동소수점 인수는 부동소수점으로 유지됩니다. 부호 있는 64비트 정수 범위를 넘는 결과는 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[2.1,3.9,1.0]}'
    OK
    > JSON.GET doc '$.a[?ceiling(@) == 3]'
    "[2.1]"
    > JSON.SET doc $ '{"a":[2.1,2.9,3.5]}'
    OK
    > JSON.GET doc '$.a[?floor(@) == 2]'
    "[2.1,2.9]"
    > JSON.SET doc $ '{"a":[{"n":-5},{"n":5},{"n":-3}]}'
    OK
    > JSON.GET doc '$.a[?abs(@.n) == 5]'
    "[{\"n\":-5},{\"n\":5}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [2.1, 3.9, 1.0]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?ceiling(@) == 3]")
    print(res2)
    # >>> [2.1]

    res3 = r.json().set("doc", "$", {"a": [2.1, 2.9, 3.5]})
    print(res3)
    # >>> True

    res4 = r.json().get("doc", "$.a[?floor(@) == 2]")
    print(res4)
    # >>> [2.1, 2.9]

    res5 = r.json().set("doc", "$", {"a": [{"n": -5}, {"n": 5}, {"n": -3}]})
    print(res5)
    # >>> True

    res6 = r.json().get("doc", "$.a[?abs(@.n) == 5]")
    print(res6)
    # >>> [{'n': -5}, {'n': 5}]
    ```

숫자 함수: 필터에서 비교하기 전에 abs(), ceiling(), floor()로 숫자 변환하기

#### `first()`, `last()`, `index()` {#first-last-and-index}

`first(array)`와 `last(array)`는 배열의 첫 요소와 마지막 요소를 반환합니다. `index(array, n)`은 인덱스 `n`의 요소를 반환합니다. 음수 `n`은 끝에서부터 세고, 소수 `n`은 0 방향으로 잘리며, 범위를 벗어난 인덱스는 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[{"n":[1,2]},{"n":[9,8]}]}'
    OK
    > JSON.GET doc '$.a[?first(@.n) == 1]'
    "[{\"n\":[1,2]}]"
    > JSON.GET doc '$.a[?last(@.n) == 8]'
    "[{\"n\":[9,8]}]"
    > JSON.GET doc '$.a[?index(@.n, -1) == 2]'
    "[{\"n\":[1,2]}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [{"n": [1, 2]}, {"n": [9, 8]}]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?first(@.n) == 1]")
    print(res2)
    # >>> [{'n': [1, 2]}]

    res3 = r.json().get("doc", "$.a[?last(@.n) == 8]")
    print(res3)
    # >>> [{'n': [9, 8]}]

    res4 = r.json().get("doc", "$.a[?index(@.n, -1) == 2]")
    print(res4)
    # >>> [{'n': [1, 2]}]
    ```

배열 접근 함수: 비교하기 전에 first(), last(), index()로 배열에서 요소 하나 고르기

#### `min()`, `max()`, `avg()`, `sum()`, `stddev()` {#min-max-avg-sum-and-stddev}

이 집계 함수들은 숫자 배열에 대해 동작합니다. `stddev()`는 *모집단* 표준 편차(N으로 나눔)를 반환합니다. 이 함수들은 엄격하여 숫자가 아닌 요소가 하나라도 있는 배열이나 빈 배열은 *Nothing*이 됩니다. 요소를 조용히 건너뛰는 일은 없습니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":[{"n":[3,1,2]},{"n":[5,6]}]}'
    OK
    > JSON.GET doc '$.a[?sum(@.n) == 6]'
    "[{\"n\":[3,1,2]}]"
    > JSON.GET doc '$.a[?avg(@.n) == 2]'
    "[{\"n\":[3,1,2]}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": [{"n": [3, 1, 2]}, {"n": [5, 6]}]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a[?sum(@.n) == 6]")
    print(res2)
    # >>> [{'n': [3, 1, 2]}]

    res3 = r.json().get("doc", "$.a[?avg(@.n) == 2]")
    print(res3)
    # >>> [{'n': [3, 1, 2]}]
    ```

집계 함수: 필터에서 sum(), avg(), min(), max(), stddev()로 숫자 배열을 단일 값으로 축약하기

#### `append()`

`append(value, ...)`는 일치한 배열의 요소 뒤에 주어진 값을 하나 이상 추가하여 반환합니다. 이는 쿼리 시점의 읽기 전용 투영이며 저장된 문서를 수정하지 않습니다. 배열을 제자리에서 변경하려면 대신 [`JSON.ARRAPPEND`](https://redis.io/docs/latest/commands/json.arrappend/) 명령을 사용하세요. 여러 값을 가진 인수는 (펼쳐지지 않고) 단일 요소로 추가되며, *Nothing* 인수가 있으면 전체 결과가 *Nothing*이 됩니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"arr":[1,2,3]}'
    OK
    > JSON.GET doc '$.arr.append(9)'
    "[1,2,3,9]"
    > JSON.SET doc $ '{"books":[{"t":"a","price":30},{"t":"b","price":5}]}'
    OK
    > JSON.GET doc '$.books[?(@.price >= 10)].append({"t":"X"})'
    "[{\"t\":\"a\",\"price\":30},{\"t\":\"X\"}]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"arr": [1, 2, 3]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.arr.append(9)")
    print(res2)
    # >>> [1, 2, 3, 9]

    res3 = r.json().set("doc", "$", {"books": [{"t": "a", "price": 30}, {"t": "b", "price": 5}]})
    print(res3)
    # >>> True

    res4 = r.json().get("doc", '$.books[?(@.price >= 10)].append({"t":"X"})')
    print(res4)
    # >>> [{'t': 'a', 'price': 30}, {'t': 'X'}]
    ```

덧붙이기 함수: 저장된 문서를 수정하지 않고 배열 요소 뒤에 값을 추가하는 쿼리 시점의 읽기 전용 투영으로 append() 사용하기

### 업데이트 예제

JSON 문서의 특정 부분을 업데이트하려는 경우에도 JSONPath 쿼리를 사용할 수 있습니다.

예를 들어 [`JSON.SET`](https://redis.io/docs/latest/commands/json.set) 명령에 JSONPath를 전달하여 특정 필드를 업데이트할 수 있습니다. 이 예제는 headphones 목록의 첫 번째 항목의 가격을 바꿉니다.

=== "redis-cli"

    ```text
    > JSON.GET bikes:inventory $..price
    "[1920,2072,3264,1475,3941]"
    > JSON.NUMINCRBY bikes:inventory $..price -100
    "[1820,1972,3164,1375,3841]"
    > JSON.NUMINCRBY bikes:inventory $..price 100
    "[1920,2072,3264,1475,3941]"
    ```

=== "Python"

    ```python
    res15 = r.json().get("bikes:inventory", "$..price")
    print(res15)  # >>> [1920, 2072, 3264, 1475, 3941]

    res16 = r.json().numincrby("bikes:inventory", "$..price", -100)
    print(res16)  # >>> [1820, 1972, 3164, 1375, 3841]

    res17 = r.json().numincrby("bikes:inventory", "$..price", 100)
    print(res17)  # >>> [1920, 2072, 3264, 1475, 3941]
    ```

일괄 업데이트: 여러 필드에 산술 연산을 적용해야 할 때 JSON.NUMINCRBY에 JSONPath를 사용하여 문서 전체의 여러 숫자 값 업데이트하기

필터 표현식을 사용하여 특정 조건에 일치하는 JSON 요소만 업데이트할 수 있습니다. 다음 예제는 가격이 이미 2000 미만인 자전거의 가격을 1500으로 설정합니다.

=== "redis-cli"

    ```text
    > JSON.SET bikes:inventory '$.inventory.*[?(@.price<2000)].price' 1500
    OK
    > JSON.GET bikes:inventory $..price
    "[1500,2072,3264,1500,3941]"
    ```

=== "Python"

    ```python
    res18 = r.json().set("bikes:inventory", "$.inventory.*[?(@.price<2000)].price", 1500)
    res19 = r.json().get("bikes:inventory", "$..price")
    print(res19)  # >>> [1500, 2072, 3264, 1500, 3941]
    ```

조건부 업데이트: 선택적으로 수정해야 할 때 JSON.SET에 필터 표현식을 사용하여 특정 조건에 일치하는 요소만 업데이트하기

JSONPath 쿼리는 경로를 인수로 받는 다른 JSON 명령에서도 동작합니다. 예를 들어 [`JSON.ARRAPPEND`](https://redis.io/docs/latest/commands/json.arrappend/)로 헤드폰에 새 색상 옵션을 추가할 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.ARRAPPEND bikes:inventory '$.inventory.*[?(@.price<2000)].colors' '"pink"'
    1) (integer) 3
    2) (integer) 3
    > JSON.GET bikes:inventory $..[*].colors
    "[[\"black\",\"silver\",\"pink\"],[\"black\",\"white\"],[\"black\",\"silver\",\"pink\"]]"
    ```

=== "Python"

    ```python
    res20 = r.json().arrappend(
        "bikes:inventory", "$.inventory.*[?(@.price<2000)].colors", "pink"
    )
    print(res20)  # >>> [3, 3]

    res21 = r.json().get("bikes:inventory", "$..[*].colors")
    print(
        res21
    )  # >>> [['black', 'silver', 'pink'], ['black', 'white'], ['black', 'silver', 'pink']]
    ```

필터를 사용한 배열 업데이트: 모음을 선택적으로 수정해야 할 때 JSON.ARRAPPEND에 필터 표현식을 사용하여 조건에 일치하는 배열에 요소 추가하기

Redis 8.12부터 [`json-auto-create-deep-paths`](configuration.md#json-auto-create-deep-paths) 구성 매개변수를 사용하면 쓰기 명령이 업데이트 경로에 없는 객체를 만들 수 있습니다.

## 투영 표현식 {#projection-expressions}

JSONPath 쿼리의 최상위는 문서에서 노드를 선택하기만 하는 것이 아니라 산술, 함수 호출, 키 가져오기 연산자 등으로 값을 *계산*하는 표현식일 수 있습니다. 일반 경로인 쿼리(예: `$.a.b`, `$..x`, 또는 `($.a)`처럼 전체를 괄호로 감싼 경로)는 여전히 노드를 선택합니다. 그 밖의 것(예: `$.a + 1`, `-$.a`, `$.arr.length()`, `length($.arr)`, `$.obj~`, `$.obj.keys()`)은 투영입니다.

*Nothing*으로 평가되는 투영은 빈 응답(`[]`)을 냅니다.

=== "redis-cli"

    ```text
    > JSON.SET doc $ '{"a":2,"b":4,"arr":[1,2,3]}'
    OK
    > JSON.GET doc '$.a + 1'
    "[3]"
    > JSON.GET doc '$.a * $.b'
    "[8]"
    > JSON.GET doc '($.a + $.b) / 2'
    "[3.0]"
    > JSON.GET doc '$.arr.length()'
    "[3]"
    > JSON.GET doc '$.a / 0'
    "[]"
    ```

=== "Python"

    ```python
    res1 = r.json().set("doc", "$", {"a": 2, "b": 4, "arr": [1, 2, 3]})
    print(res1)
    # >>> True

    res2 = r.json().get("doc", "$.a + 1")
    print(res2)
    # >>> [3]

    res3 = r.json().get("doc", "$.a * $.b")
    print(res3)
    # >>> [8]

    res4 = r.json().get("doc", "($.a + $.b) / 2")
    print(res4)
    # >>> [3.0]

    res5 = r.json().get("doc", "$.arr.length()")
    print(res5)
    # >>> [3]

    res6 = r.json().get("doc", "$.a / 0")
    print(res6)
    # >>> []
    ```

투영 표현식: 노드를 선택하기만 하는 대신 산술, 함수 호출, 경로의 길이를 값을 계산하는 최상위 쿼리로 사용하기

[`JSON.GET`](https://redis.io/docs/latest/commands/json.get)에 경로를 둘 이상 전달하면 투영과 일반 경로를 섞을 수 있으며, 각 경로는 반환된 객체의 키가 됩니다. 이 객체의 키 순서는 보장되지 않습니다.

=== "redis-cli"

    ```text
    > JSON.GET doc '$.a + 1' '$.b'
    "{\"$.a + 1\":[3],\"$.b\":[4]}"
    ```

=== "Python"

    ```python
    res7 = r.json().set("doc", "$", {"a": 2, "b": 4, "arr": [1, 2, 3]})
    print(res7)
    # >>> True

    res8 = r.json().get("doc", "$.a + 1", "$.b")
    print(res8)
    # >>> {'$.a + 1': [3], '$.b': [4]}
    ```

다중 경로 쿼리: JSON.GET에 둘 이상의 경로를 전달하여 한 번의 응답에서 각 경로의 결과를 자체 키 아래로 반환받기

[`JSON.MGET`](https://redis.io/docs/latest/commands/json.mget)은 각 키에 대해 투영을 독립적으로 평가합니다. 키가 없거나 키별 평가 오류가 있으면 전체 요청이 실패하는 대신 그 키에 대해 null 응답을 냅니다.

## 레거시 경로 구문 {#legacy-path-syntax}

RedisJSON v1에는 다음과 같은 경로 구현이 있었습니다. JSON v2는 JSONPath 외에 이 레거시 경로도 계속 지원합니다.

경로는 항상 Redis JSON 값의 루트에서 시작합니다. 루트는 마침표 문자(`.`)로 나타냅니다. 루트의 자식을 참조하는 경로에서는 경로 앞에 루트를 붙이는 것이 선택 사항입니다.

Redis JSON은 객체 키 접근에 점 표기법과 대괄호 표기법을 모두 지원합니다. 다음 경로들은 루트 아래 *inventory*의 자식인 *headphones*를 참조합니다.

- `.inventory.headphones`
- `inventory["headphones"]`
- `['inventory']["headphones"]`

배열 요소에 접근하려면 인덱스를 대괄호 쌍으로 감쌉니다. 인덱스는 0부터 시작하며 0이 배열의 첫 번째 요소, 1이 다음 요소입니다. 음수 오프셋을 사용하여 배열 끝에서부터 요소에 접근할 수 있습니다. 예를 들어 -1은 배열의 마지막 요소이고 -2는 끝에서 두 번째 요소입니다.

### JSON 키 이름과 경로 호환성

정의상 JSON 키는 유효한 JSON 문자열이면 무엇이든 될 수 있습니다. 반면 경로는 전통적으로 JavaScript(와 Java)의 변수 이름 규칙을 바탕으로 합니다.

JSON은 임의의 키 이름이 포함된 객체를 저장할 수 있지만, 레거시 경로로는 다음 이름 구문 규칙을 따르는 키에만 접근할 수 있습니다.

1. 이름은 문자, 달러 기호(`$`), 밑줄(`_`) 문자로 시작해야 합니다
2. 이름에는 문자, 숫자, 달러 기호, 밑줄을 포함할 수 있습니다
3. 이름은 대소문자를 구분합니다

## 경로 평가의 시간 복잡도

경로에서 요소를 검색(탐색)하는 시간 복잡도는 다음으로 계산합니다.

1. 자식 수준 - 경로의 각 수준마다 검색이 추가됩니다
2. 키 검색 - O(N)<sup>&#8224;</sup>, 여기서 N은 부모 객체의 키 수입니다
3. 배열 검색 - O(1)

따라서 경로 검색의 전체 시간 복잡도는 *O(N\*M)*이며, 여기서 N은 깊이이고 M은 부모 객체의 키 수입니다.

<sup>&#8224;</sup> N이 작은 객체에서는 이 정도로 충분하지만, 더 큰 객체에서는 접근을 최적화할 수 있습니다.
