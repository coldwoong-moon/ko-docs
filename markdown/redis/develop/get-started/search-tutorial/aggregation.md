<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/aggregation/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 데이터 집계하기

FT.AGGREGATE로 GROUPBY, REDUCE, APPLY를 사용해 데이터를 그룹화하고 요약하고 변환합니다.

이 페이지는 [Redis Search 튜토리얼](index.md)의 4단계입니다. [인덱스](indexing.md)와 [이전 단계](search.md)의 쿼리를 바탕으로 합니다.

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

`FT.SEARCH`는 "*어떤 레코드가 일치하는가?*"에 답합니다. 종종 다른 종류의 질문에 답하고 싶을 때가 있습니다.

- 카테고리마다 제품이 몇 개 있는가?
- 카테고리별 평균 가격은 얼마인가?
- 평균 평점이 가장 높은 브랜드는 무엇인가?

이것이 **집계** 질문입니다. 문서를 하나씩 반환하는 대신 여러 문서를 요약합니다. [FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/) 명령은 결과를 여러 단계의 파이프라인에 통과시켜 이런 질문을 처리합니다. 가장 많이 사용할 세 가지는 다음과 같습니다.

- **`GROUPBY`**: 필드 값이 같은 문서를 그룹으로 모읍니다.
- **`REDUCE`**: 그룹마다 개수나 평균 같은 값을 계산합니다.
- **`APPLY`**: 기존 필드에서 새 값을 계산합니다.

## 그룹별 문서 수 세기

가장 흔한 집계는 그룹별 개수입니다. 다음은 모든 제품을 `category`로 그룹화하고 각각 몇 개인지 셉니다. `REDUCE COUNT 0`은 그룹마다 문서 수를 세고 `AS count`는 결과에 이름을 붙입니다.

=== "redis-cli"

    ```text
    > FT.AGGREGATE idx:catalog "*" GROUPBY 1 @category REDUCE COUNT 0 AS count
    1) (integer) 6
    2) 1) "category"
       2) "Audio"
       3) "count"
       4) "3"
    3) 1) "category"
       2) "Computers"
       3) "count"
       4) "2"
    4) 1) "category"
       2) "Accessories"
       3) "count"
       4) "2"
    5) 1) "category"
       2) "Home"
       3) "count"
       4) "2"
    6) 1) "category"
       2) "Wearables"
       3) "count"
       4) "2"
    7) 1) "category"
       2) "Cameras"
       3) "count"
       4) "1"
    ```

=== "Python"

    ```python
    req = aggregations.AggregateRequest("*").group_by(
        "@category", reducers.count().alias("count")
    )
    res = index.aggregate(req).rows
    print(res)
    # >>> [['category', 'Audio', 'count', '3'], ['category', 'Computers', 'count', '2'], ...]
    ```

그룹별 개수: GROUPBY와 REDUCE COUNT로 그룹마다 문서 수 세기

인덱스 이름 뒤의 `"*"`는 `FT.SEARCH`에서와 똑같은 쿼리 표현식입니다. 여기서는 "모든 문서를 집계하라"는 뜻이지만, 먼저 입력을 좁힐 수도 있습니다. 예를 들어 `@price:[0 100]`은 더 싼 제품만 집계합니다. `GROUPBY 1 @category`는 "`category`라는 필드 하나로 그룹화하라"로 읽습니다.

## 그룹별 평균 계산하기

`COUNT`를 다른 리듀서로 바꾸면 다른 요약을 계산할 수 있습니다. 다음은 카테고리마다 평균 가격을 계산하고 `SORTBY`로 비싼 그룹부터 싼 그룹 순으로 정렬합니다.

=== "redis-cli"

    ```text
    > FT.AGGREGATE idx:catalog "*" GROUPBY 1 @category REDUCE AVG 1 @price AS avg_price SORTBY 2 @avg_price DESC
    1) (integer) 6
    2) 1) "category"
       2) "Computers"
       3) "avg_price"
       4) "864.495"
    3) 1) "category"
       2) "Cameras"
       3) "avg_price"
       4) "299"
    4) 1) "category"
       2) "Wearables"
       3) "avg_price"
       4) "164.495"
    5) 1) "category"
       2) "Audio"
       3) "avg_price"
       4) "139.826666667"
    6) 1) "category"
       2) "Accessories"
       3) "avg_price"
       4) "89.495"
    7) 1) "category"
       2) "Home"
       3) "avg_price"
       4) "86.995"
    ```

=== "Python"

    ```python
    req = (
        aggregations.AggregateRequest("*")
        .group_by("@category", reducers.avg("@price").alias("avg_price"))
        .sort_by(aggregations.Desc("@avg_price"))
    )
    res = index.aggregate(req).rows
    print(res)
    # >>> [['category', 'Computers', 'avg_price', '864.495'], ...]
    ```

그룹별 평균: REDUCE AVG로 그룹마다 숫자 필드의 평균을 구한 다음 SORTBY로 그룹 정렬하기

`REDUCE AVG 1 @price`는 "`price`라는 필드 하나에 AVG 리듀서를 적용하라"로 읽습니다. `SORTBY 2 @avg_price DESC` 절은 계산된 `avg_price` 값으로 정렬하며, `2`는 뒤에 오는 인수의 개수(`@avg_price`와 `DESC`)입니다. 다른 리듀서로는 `SUM`, `MIN`, `MAX`, `COUNT_DISTINCT` 등이 있습니다. 전체 목록은 [집계 레퍼런스](../../ai/search-and-query/advanced-concepts/aggregations.md)를 참고하세요.

## APPLY로 새 값 계산하기

`APPLY`는 레코드마다 표현식을 평가하고 결과를 새 필드로 추가합니다. 다음은 Audio 제품을 가져와 이름과 가격을 로드하고 10% 할인된 `sale_price`를 계산합니다.

=== "redis-cli"

    ```text
    > FT.AGGREGATE idx:catalog "@category:{Audio}" LOAD 2 name price APPLY "@price - (@price * 0.1)" AS sale_price
    1) (integer) 3
    2) 1) "name"
       2) "Aurora AcousticPro Headphones"
       3) "price"
       4) "199.99"
       5) "sale_price"
       6) "179.991"
    3) 1) "name"
       2) "Sonus Boom Portable Speaker"
       3) "price"
       4) "129.5"
       5) "sale_price"
       6) "116.55"
    4) 1) "name"
       2) "Aurora BudsMini Earbuds"
       3) "price"
       4) "89.99"
       5) "sale_price"
       6) "80.991"
    ```

=== "Python"

    ```python
    req = (
        aggregations.AggregateRequest("@category:{Audio}")
        .load("name", "price")
        .apply(sale_price="@price - (@price * 0.1)")
    )
    res = index.aggregate(req).rows
    print(res)
    # >>> [['name', 'Aurora AcousticPro Headphones', 'price', '199.99', 'sale_price', '179.991'], ...]
    ```

계산 필드: APPLY로 기존 필드에서 새 값(할인 가격) 도출하기

`LOAD 2 name price` 절은 표현식에서 사용하고 출력에 나타나도록 그 두 필드를 파이프라인으로 가져옵니다. `APPLY`는 아무것도 그룹화하지 않고 각 레코드를 제자리에서 변환합니다.

## 파이프라인 만들기

`FT.AGGREGATE`의 진정한 힘은 이 단계들을 연결하는 데 있습니다. 다음은 브랜드별 평균 평점을 구하고 평점이 가장 높은 브랜드부터 반환합니다. 간단한 "최고의 브랜드" 순위표입니다.

=== "redis-cli"

    ```text
    > FT.AGGREGATE idx:catalog "*" GROUPBY 1 @brand REDUCE AVG 1 @rating AS avg_rating SORTBY 2 @avg_rating DESC
    1) (integer) 8
    2) 1) "brand"
       2) "Clackr"
       3) "avg_rating"
       4) "4.8"
    3) 1) "brand"
       2) "Pixma"
       3) "avg_rating"
       4) "4.55"
    4) 1) "brand"
       2) "Sonus"
       3) "avg_rating"
       4) "4.5"
    5) 1) "brand"
       2) "Aurora"
       3) "avg_rating"
       4) "4.45"
    ```

=== "Python"

    ```python
    req = (
        aggregations.AggregateRequest("*")
        .group_by("@brand", reducers.avg("@rating").alias("avg_rating"))
        .sort_by(aggregations.Desc("@avg_rating"))
    )
    res = index.aggregate(req).rows
    print(res)
    # >>> [['brand', 'Clackr', 'avg_rating', '4.8'], ['brand', 'Pixma', 'avg_rating', '4.55'], ...]
    ```

파이프라인: GROUPBY, REDUCE, SORTBY를 결합해 평균 평점으로 브랜드 순위 매기기

(출력은 일부만 표시했습니다. 전체로는 브랜드 여덟 개가 반환됩니다.) 파이프라인을 계속 확장할 수 있습니다. 하나의 `GROUPBY` 아래에 여러 리듀서를 적용하거나, 두 번째 `GROUPBY`를 연결하거나, `FILTER`와 `LIMIT` 단계를 추가하는 등입니다. 더 깊이 있는 예제는 [집계 쿼리](../../ai/search-and-query/query/aggregation.md) 안내를 참고하세요.

!!! note "Redis Insight에서 해 보기"

    집계 결과는 본질적으로 표 형식이므로 [Redis Insight 검색 작업 공간](https://redis.io/docs/latest/develop/tools/insight/search-workspace/)에서 특히 읽기 쉽습니다. 이 페이지의 `FT.AGGREGATE` 명령을 쿼리 편집기에 붙여 넣으면 그룹마다 한 행으로 볼 수 있습니다.

## 다음 단계

이제 구조화된 데이터를 찾고 필터링하고 요약할 수 있습니다. 마지막 단계에서는 키워드와 정확한 값을 넘어 *의미*로 검색합니다. [벡터 검색과 하이브리드 검색](vector-search.md)으로 넘어가세요.
