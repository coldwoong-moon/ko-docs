<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/search/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 데이터 검색하고 필터링하기

FT.SEARCH로 전문 검색, 태그, 숫자 범위를 사용해 문서를 찾고 원하는 필드만 반환합니다.

이 페이지는 [Redis Search 튜토리얼](index.md)의 3단계입니다.

??? note "제품 데이터를 다시 로드하고 인덱스 다시 만들기"

    ```text
    redis> FT.CREATE idx:catalog ON JSON PREFIX 1 product: SCHEMA $.name AS name TEXT $.brand AS brand TAG SORTABLE $.category AS category TAG $.description AS description TEXT $.price AS price NUMERIC SORTABLE $.rating AS rating NUMERIC SORTABLE $.review_count AS review_count NUMERIC $.stock AS stock NUMERIC $.release_year AS release_year NUMERIC SORTABLE $.features[*] AS features TAG
    OK
    redis> JSON.SET product:1 $ '{"name":"Aurora AcousticPro Headphones","brand":"Aurora","category":"Audio","price":199.99,"rating":4.6,"features":["wireless","noise-cancelling","bluetooth"],"specs":{"color":"midnight black","weight_grams":268}}'
    OK
    redis> JSON.SET product:2 $ '{"name":"Aurora BudsMini Earbuds","brand":"Aurora","category":"Audio","description":"Tiny true-wireless earbuds with a secure in-ear fit and sweat resistance for workouts. The compact charging case slips into a pocket and delivers three full recharges on the go.","price":89.99,"rating":4.3,"review_count":942,"stock":130,"release_year":2023,"features":["wireless","bluetooth","in-ear","water-resistant"],"specs":{"color":"pearl white","weight_grams":5,"warranty_years":1}}'
    OK
    redis> JSON.SET product:3 $ '{"name":"Sonus Boom Portable Speaker","brand":"Sonus","category":"Audio","description":"A rugged portable Bluetooth speaker with deep bass and a waterproof shell. Toss it in a bag for the beach or a campsite and enjoy room-filling sound for up to 20 hours per charge.","price":129.5,"rating":4.5,"review_count":512,"stock":64,"release_year":2024,"features":["wireless","bluetooth","portable","waterproof"],"specs":{"color":"slate gray","weight_grams":540,"warranty_years":1}}'
    OK
    redis> JSON.SET product:4 $ '{"name":"Pixma Vortex 15 Laptop","brand":"Pixma","category":"Computers","description":"A thin-and-light 15-inch laptop with a fast multi-core processor, 16 GB of memory, and a speedy solid-state drive. The backlit keyboard and bright display make it a capable companion for work and study.","price":1399.0,"rating":4.7,"review_count":318,"stock":18,"release_year":2024,"features":["laptop","ssd","backlit-keyboard","lightweight"],"specs":{"color":"space silver","weight_grams":1600,"warranty_years":2}}'
    OK
    redis> JSON.SET product:5 $ '{"name":"Pixma UltraView 27 Monitor","brand":"Pixma","category":"Computers","description":"A 27-inch 4K monitor with an IPS panel for accurate colors and wide viewing angles. A single USB-C cable carries video and power, keeping your desk tidy.","price":329.99,"rating":4.4,"review_count":221,"stock":27,"release_year":2023,"features":["monitor","4k","ips","usb-c"],"specs":{"color":"black","weight_grams":5200,"warranty_years":3}}'
    OK
    redis> JSON.SET product:6 $ '{"name":"Clackr Mechanical Keyboard","brand":"Clackr","category":"Accessories","description":"A compact mechanical keyboard with tactile switches, per-key RGB lighting, and wireless connectivity. Hot-swappable switches let you tune the typing feel without soldering.","price":119.0,"rating":4.8,"review_count":1502,"stock":88,"release_year":2024,"features":["keyboard","mechanical","rgb","wireless"],"specs":{"color":"graphite","weight_grams":720,"warranty_years":2}}'
    OK
    redis> JSON.SET product:7 $ '{"name":"Glide Pro Wireless Mouse","brand":"Glide","category":"Accessories","description":"An ergonomic wireless mouse with a high-precision sensor and a contoured shape that reduces wrist strain. A single charge lasts for weeks of everyday use.","price":59.99,"rating":4.2,"review_count":869,"stock":150,"release_year":2022,"features":["mouse","wireless","ergonomic"],"specs":{"color":"charcoal","weight_grams":98,"warranty_years":1}}'
    OK
    redis> JSON.SET product:8 $ '{"name":"Pulse Series 6 Smartwatch","brand":"Pulse","category":"Wearables","description":"A sleek smartwatch with built-in GPS, continuous heart-rate monitoring, and water resistance for swimming. Track workouts, sleep, and notifications from your wrist.","price":249.0,"rating":4.5,"review_count":1733,"stock":51,"release_year":2024,"features":["smartwatch","gps","heart-rate","water-resistant"],"specs":{"color":"rose gold","weight_grams":38,"warranty_years":1}}'
    OK
    redis> JSON.SET product:9 $ '{"name":"Pulse Band Fitness Tracker","brand":"Pulse","category":"Wearables","description":"A lightweight fitness band that tracks steps, heart rate, and sleep stages. The slim screen shows daily progress and the battery lasts a full week between charges.","price":79.99,"rating":4.1,"review_count":2210,"stock":200,"release_year":2023,"features":["fitness-tracker","heart-rate","sleep-tracking"],"specs":{"color":"ocean blue","weight_grams":24,"warranty_years":1}}'
    OK
    redis> JSON.SET product:10 $ '{"name":"Lumi Glow Smart Bulb","brand":"Lumi","category":"Home","description":"A color-changing smart bulb that connects over Wi-Fi and works with voice assistants. Dim it for movie night or set a warm white for reading, all from your phone.","price":24.99,"rating":4.0,"review_count":640,"stock":320,"release_year":2022,"features":["smart-home","wifi","dimmable","color"],"specs":{"color":"white","weight_grams":70,"warranty_years":2}}'
    OK
    redis> JSON.SET product:11 $ '{"name":"Lumi Climate Smart Thermostat","brand":"Lumi","category":"Home","description":"A learning smart thermostat that adjusts heating and cooling to your routine and helps lower energy bills. The crisp display and Wi-Fi app make scheduling effortless.","price":149.0,"rating":4.6,"review_count":388,"stock":75,"release_year":2024,"features":["smart-home","wifi","energy-saving"],"specs":{"color":"white","weight_grams":210,"warranty_years":3}}'
    OK
    redis> JSON.SET product:12 $ '{"name":"Vista Action Cam 4K","brand":"Vista","category":"Cameras","description":"A pocket-sized action camera that shoots stabilized 4K video and is waterproof without a case. Mount it on a helmet or bike and capture your adventures in sharp detail.","price":299.0,"rating":4.3,"review_count":455,"stock":33,"release_year":2023,"features":["camera","4k","waterproof","wifi"],"specs":{"color":"black","weight_grams":128,"warranty_years":1}}'
    OK
    ```

이제 재미있는 부분인 질문하기입니다. [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/) 명령은 두 가지 일을 합니다.

- **선택(Selection)**: 텍스트, 태그, 숫자 범위를 일치시켜 *어떤* 문서를 반환할지 고릅니다.
- **프로젝션(Projection)**: 일치하는 각 문서에서 *어떤 필드*를 반환할지 고릅니다.

모든 쿼리의 기본 형태는 같습니다. `FT.SEARCH <index> "<query>"` 뒤에 무엇을 돌려받을지 제어하는 절을 선택적으로 붙입니다.

## 모두 반환하기

`*` 쿼리는 모든 문서와 일치합니다. 인덱스가 동작하는지 확인하는 데 사용하세요. 결과의 첫 줄은 일치하는 전체 개수입니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "*" LIMIT 0 0
    1) (integer) 12
    ```

=== "Python"

    ```python
    res = index.search(Query("*").paging(0, 0))
    print("Total products:", res.total)  # >>> Total products: 12
    ```

기초: 와일드카드 쿼리로 모든 문서를 일치시켜 인덱스가 동작하는지 확인하기

`LIMIT 0 0` 절은 문서를 0개 요청하므로 개수만 얻습니다. 기본적으로 `FT.SEARCH`는 일치하는 항목마다 전체 문서를 반환하므로 출력이 장황합니다. 이 페이지의 나머지 부분에서는 출력을 읽기 쉽게 유지하려고 `RETURN`을 사용합니다.

## 전문 검색

`TEXT`로 인덱싱한 필드는 전문 검색을 지원합니다. 위치나 주변 텍스트와 관계없이 단어로 일치시킵니다. 특정 필드를 검색하려면 검색어 앞에 `@fieldname:`을 붙입니다.

다음은 `name`에 단어 *headphones*가 들어 있는 제품을 찾습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@name:headphones" RETURN 1 name
    1) (integer) 1
    2) "product:1"
    3) 1) "name"
       2) "Aurora AcousticPro Headphones"
    ```

=== "Python"

    ```python
    res = index.search(Query("@name:headphones").return_field("name"))
    print(res.docs)
    # >>> [Document {'id': 'product:1', ... 'name': 'Aurora AcousticPro Headphones'}]
    ```

전문 검색: @field:term 구문으로 TEXT 필드 안의 단어 일치시키기

전문 검색은 대소문자를 구분하지 않고 단어 단위로 일치시키므로 `headphones`는 `Headphones`와 일치합니다. `@field:` 접두사를 생략하면 모든 `TEXT` 필드를 한 번에 검색할 수도 있습니다. 예를 들어 `FT.SEARCH idx:catalog "wireless"`는 이름이나 설명에 *wireless*가 있는 모든 제품과 일치합니다.

### 정확한 구문 일치시키기

정확한 구문, 즉 순서대로 함께 나타나야 하는 여러 단어를 일치시키려면 구문을 이스케이프한 큰따옴표로 감쌉니다. 다음은 설명에 구문 *noise cancelling*이 들어 있는 제품을 찾습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@description:\"noise cancelling\"" RETURN 1 name
    1) (integer) 1
    2) "product:1"
    3) 1) "name"
       2) "Aurora AcousticPro Headphones"
    ```

=== "Python"

    ```python
    res = index.search(Query('@description:"noise cancelling"').return_field("name"))
    print(res.total, [d.name for d in res.docs])
    # >>> 1 ['Aurora AcousticPro Headphones']
    ```

정확한 구문: 이스케이프한 큰따옴표로 감싸 TEXT 필드에서 순서대로 이어지는 구문 일치시키기

따옴표가 없으면 `@description:noise cancelling`은 두 단어를 독립적으로 일치시킵니다. 둘 다 있어야 하지만 필드 어디에서든 어떤 순서로든 나타날 수 있습니다. 두 단어가 하나의 구문으로 붙어 있도록 요구하는 것이 따옴표입니다.

## 태그로 필터링하기

`TAG`로 인덱싱한 필드는 정확한 값으로 일치시킵니다. 태그 값은 중괄호 안에 넣습니다: `@field:{value}`.

다음은 `Audio` 카테고리의 모든 제품을 찾아 각각의 이름과 가격을 반환합니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@category:{Audio}" RETURN 2 name price
    1) (integer) 3
    2) "product:2"
    3) 1) "name"
       2) "Aurora BudsMini Earbuds"
       3) "price"
       4) "89.99"
    4) "product:3"
    5) 1) "name"
       2) "Sonus Boom Portable Speaker"
       3) "price"
       4) "129.5"
    6) "product:1"
    7) 1) "name"
       2) "Aurora AcousticPro Headphones"
       3) "price"
       4) "199.99"
    ```

=== "Python"

    ```python
    res = index.search(Query("@category:{Audio}").return_fields("name", "price"))
    print(res.total, [d.name for d in res.docs])
    # >>> 3 ['Aurora BudsMini Earbuds', 'Sonus Boom Portable Speaker', ...]
    ```

태그 필터: @field:{value} 구문으로 정확한 TAG 값 일치시키기

`features`는 다중 값 태그로 인덱싱했으므로([이전 단계](indexing.md)의 `[*]`), 같은 구문으로 개별 목록 요소를 필터링할 수 있습니다. 다음은 모든 `waterproof` 제품을 찾습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@features:{waterproof}" RETURN 1 name
    1) (integer) 2
    2) "product:3"
    3) 1) "name"
       2) "Sonus Boom Portable Speaker"
    4) "product:12"
    5) 1) "name"
       2) "Vista Action Cam 4K"
    ```

=== "Python"

    ```python
    res = index.search(Query("@features:{waterproof}").return_field("name"))
    print(res.total, [d.name for d in res.docs])
    # >>> 2 ['Sonus Boom Portable Speaker', 'Vista Action Cam 4K']
    ```

배열의 태그 필터: 다중 값 TAG 필드의 단일 요소 일치시키기

## 숫자 범위로 필터링하기

`NUMERIC`으로 인덱싱한 필드는 `@field:[min max]`로 쓰는 범위로 일치시킵니다. 다음은 가격이 $100 이하인 제품을 찾아 `SORTBY`로 싼 것부터 비싼 것 순으로 정렬합니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@price:[0 100]" SORTBY price ASC RETURN 2 name price
    1) (integer) 4
    2) "product:10"
    3) 1) "price"
       2) "24.99"
       3) "name"
       4) "Lumi Glow Smart Bulb"
    4) "product:7"
    5) 1) "price"
       2) "59.99"
       3) "name"
       4) "Glide Pro Wireless Mouse"
    6) "product:9"
    7) 1) "price"
       2) "79.99"
       3) "name"
       4) "Pulse Band Fitness Tracker"
    8) "product:2"
    9) 1) "price"
       2) "89.99"
       3) "name"
       4) "Aurora BudsMini Earbuds"
    ```

=== "Python"

    ```python
    res = index.search(
        Query("@price:[0 100]").sort_by("price", asc=True).return_fields("name", "price")
    )
    print([(d.name, d.price) for d in res.docs])
    # >>> [('Lumi Glow Smart Bulb', '24.99'), ('Glide Pro Wireless Mouse', '59.99'), ...]
    ```

숫자 범위: [min max] 안의 NUMERIC 필드를 일치시키고 SORTBY로 결과 정렬하기

끝이 열린 범위에는 `-inf`와 `+inf`를 사용합니다. 예를 들어 `@price:[1000 +inf]`는 가격이 $1000 이상인 모든 것과 일치합니다.

## 조건 결합하기

실제 질문은 보통 여러 조건을 결합합니다. 표현식을 차례로 나열하면 **AND**를 뜻하며 모든 조건이 일치해야 합니다. 다음은 가격도 $100 이하인 Audio 제품을 찾습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "@category:{Audio} @price:[0 100]" RETURN 2 name price
    1) (integer) 1
    2) "product:2"
    3) 1) "name"
       2) "Aurora BudsMini Earbuds"
       3) "price"
       4) "89.99"
    ```

=== "Python"

    ```python
    res = index.search(
        Query("@category:{Audio} @price:[0 100]").return_fields("name", "price")
    )
    print(res.total, [d.name for d in res.docs])
    # >>> 1 ['Aurora BudsMini Earbuds']
    ```

결합 쿼리: 여러 조건을 함께 나열해 AND로 결합하기(태그와 숫자 범위)

BudsMini Earbuds만 두 조건을 모두 만족합니다. `|`로 OR를, `-`로 부정을 표현할 수도 있습니다. 전체 연산자는 [결합 쿼리](../../ai/search-and-query/query/combined.md)를 참고하세요.

## 프로젝션: 필요한 것만 반환하기

이미 `RETURN`으로 필드를 골라 왔습니다. 필요한 필드만 반환하면 응답이 작고 빠르게 유지되므로 따로 짚어 볼 가치가 있습니다.

- `RETURN 2 name price`는 그 두 필드만 반환합니다.
- `RETURN`이 없으면 일치하는 항목마다 전체 문서가 돌아옵니다.
- `LIMIT <offset> <count>`는 결과를 몇 개 받을지 제어하며 페이지 나누기의 기초가 됩니다. 기본적으로 `FT.SEARCH`는 처음 10개의 일치 항목을 반환합니다.

다음은 가장 비싼 제품 세 개를 높은 가격부터 이름과 가격만 포함해 반환합니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:catalog "*" SORTBY price DESC RETURN 2 name price LIMIT 0 3
    1) (integer) 12
    2) "product:4"
    3) 1) "price"
       2) "1399"
       3) "name"
       4) "Pixma Vortex 15 Laptop"
    4) "product:5"
    5) 1) "price"
       2) "329.99"
       3) "name"
       4) "Pixma UltraView 27 Monitor"
    6) "product:12"
    7) 1) "price"
       2) "299"
       3) "name"
       4) "Vista Action Cam 4K"
    ```

=== "Python"

    ```python
    res = index.search(
        Query("*").sort_by("price", asc=False).return_fields("name", "price").paging(0, 3)
    )
    print([(d.name, d.price) for d in res.docs])
    # >>> [('Pixma Vortex 15 Laptop', '1399'), ('Pixma UltraView 27 Monitor', '329.99'), ...]
    ```

프로젝션과 페이지 나누기: RETURN, SORTBY, LIMIT로 선택한 필드만 반환하고 정렬하고 페이지 나누기

전체 개수는 여전히 `12`(모든 일치 항목의 수)이지만 `LIMIT 0 3` 때문에 문서는 세 개만 반환됩니다.

!!! note "Redis Insight에서 해 보기"

    [Redis Insight 검색 작업 공간](https://redis.io/docs/latest/develop/tools/insight/search-workspace/)에는 인덱스 스키마를 이해하는 쿼리 편집기가 있습니다. `@`를 입력하면 필드 이름과 태그 값을 제안하고, `redis-cli`에서 보이는 번호 목록 대신 표로 결과를 표시합니다. 이 페이지의 쿼리를 실험하기에 편한 곳입니다.

## 다음 단계

`FT.SEARCH`는 문서를 찾아 반환합니다. 많은 문서를 *요약*해야 할 때, 즉 그룹별 개수, 평균, 합계가 필요할 때는 다른 명령을 사용합니다. [집계](aggregation.md)로 넘어가세요.
