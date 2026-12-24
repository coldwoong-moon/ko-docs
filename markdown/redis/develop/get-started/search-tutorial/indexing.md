<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/indexing/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱스 만들기

FT.CREATE로 JSON 문서에 검색 인덱스를 만들고, 알맞은 필드 타입을 고르고, Redis가 배열을 인덱싱하는 방법을 이해합니다.

이 페이지는 [Redis Search 튜토리얼](index.md)의 2단계입니다.

지금은 키를 이미 알고 있을 때만 제품을 가져올 수 있습니다. **인덱스**가 이를 바꿉니다. 인덱스는 주 데이터와 함께 유지되는 조회 구조이므로 *보조 인덱스*라고도 합니다. 어떤 필드를 어떻게 추적할지 Redis에 알려 주므로 "어떤 제품이 $100보다 싼가?" 또는 "*wireless*를 언급하는 것은 무엇인가?" 같은 질문을 하고 빠르게 답을 얻을 수 있습니다.

## 인덱스가 하는 일

인덱스를 만들 때 Redis에 세 가지를 알려 줍니다.

1. **무엇을 인덱싱할지**: 인덱스에 속할 키를 키 접두사(여기서는 `product:`)로 선택합니다.
2. **데이터 타입**: 그 키가 해시(`ON HASH`)를 담는지 JSON 문서(`ON JSON`)를 담는지 지정합니다.
3. **스키마**: 어떤 필드를 인덱싱할지, 각 필드의 경로와 타입이 무엇인지 지정합니다.

인덱스가 만들어지면 Redis가 자동으로 최신 상태를 유지합니다. 인덱스를 만든 뒤에 추가하거나 변경한 `product:` 문서는 즉시 인덱싱되고, 이전에 로드한 문서도 바로 인덱싱됩니다.

## 필드 타입

Redis Search에는 몇 가지 핵심 필드 타입이 있습니다. 필드마다 어떤 타입을 고르는지에 따라 쿼리하는 방법이 정해집니다.

| 필드 타입 | 용도 | 쿼리 예 |
| --- | --- | --- |
| `TEXT` | 단어와 부분 일치로 검색하려는 사람의 언어. | 설명에 *wireless*가 들어 있는 제품 찾기 |
| `TAG` | 전체 값으로 필터링하는, 값이 정확한 레이블과 카테고리. | 카테고리가 정확히 *Audio*인 제품 찾기 |
| `NUMERIC` | 범위로 필터링하거나 정렬에 쓰는 숫자. | 가격이 0과 100 사이인 제품 찾기 |
| `VECTOR` | 유사도 검색용 임베딩([마지막 단계](vector-search.md)에서 다룹니다). | 쿼리와 의미가 비슷한 제품 찾기 |

카탈로그에 알맞은 매핑은 다음과 같습니다. `name`과 `description`은 `TEXT`(단어 검색이 필요함), `brand`와 `category`는 `TAG`(정확한 레이블), `price`, `rating`, `review_count`, `stock`, `release_year`는 `NUMERIC`입니다. `features` 필드는 정확한 레이블의 목록이므로 역시 `TAG`입니다.

## 인덱스 만들기

??? note "제품 데이터 다시 로드하기"

    === "redis-cli"

        ```text
        > JSON.SET product:1 $ '{"name":"Aurora AcousticPro Headphones","brand":"Aurora","category":"Audio","price":199.99,"rating":4.6,"features":["wireless","noise-cancelling","bluetooth"],"specs":{"color":"midnight black","weight_grams":268}}'
        > JSON.SET product:2 $ '{"name":"Aurora BudsMini Earbuds","brand":"Aurora","category":"Audio","description":"Tiny true-wireless earbuds with a secure in-ear fit and sweat resistance for workouts. The compact charging case slips into a pocket and delivers three full recharges on the go.","price":89.99,"rating":4.3,"review_count":942,"stock":130,"release_year":2023,"features":["wireless","bluetooth","in-ear","water-resistant"],"specs":{"color":"pearl white","weight_grams":5,"warranty_years":1}}'
        > JSON.SET product:3 $ '{"name":"Sonus Boom Portable Speaker","brand":"Sonus","category":"Audio","description":"A rugged portable Bluetooth speaker with deep bass and a waterproof shell. Toss it in a bag for the beach or a campsite and enjoy room-filling sound for up to 20 hours per charge.","price":129.5,"rating":4.5,"review_count":512,"stock":64,"release_year":2024,"features":["wireless","bluetooth","portable","waterproof"],"specs":{"color":"slate gray","weight_grams":540,"warranty_years":1}}'
        > JSON.SET product:4 $ '{"name":"Pixma Vortex 15 Laptop","brand":"Pixma","category":"Computers","description":"A thin-and-light 15-inch laptop with a fast multi-core processor, 16 GB of memory, and a speedy solid-state drive. The backlit keyboard and bright display make it a capable companion for work and study.","price":1399.0,"rating":4.7,"review_count":318,"stock":18,"release_year":2024,"features":["laptop","ssd","backlit-keyboard","lightweight"],"specs":{"color":"space silver","weight_grams":1600,"warranty_years":2}}'
        > JSON.SET product:5 $ '{"name":"Pixma UltraView 27 Monitor","brand":"Pixma","category":"Computers","description":"A 27-inch 4K monitor with an IPS panel for accurate colors and wide viewing angles. A single USB-C cable carries video and power, keeping your desk tidy.","price":329.99,"rating":4.4,"review_count":221,"stock":27,"release_year":2023,"features":["monitor","4k","ips","usb-c"],"specs":{"color":"black","weight_grams":5200,"warranty_years":3}}'
        > JSON.SET product:6 $ '{"name":"Clackr Mechanical Keyboard","brand":"Clackr","category":"Accessories","description":"A compact mechanical keyboard with tactile switches, per-key RGB lighting, and wireless connectivity. Hot-swappable switches let you tune the typing feel without soldering.","price":119.0,"rating":4.8,"review_count":1502,"stock":88,"release_year":2024,"features":["keyboard","mechanical","rgb","wireless"],"specs":{"color":"graphite","weight_grams":720,"warranty_years":2}}'
        > JSON.SET product:7 $ '{"name":"Glide Pro Wireless Mouse","brand":"Glide","category":"Accessories","description":"An ergonomic wireless mouse with a high-precision sensor and a contoured shape that reduces wrist strain. A single charge lasts for weeks of everyday use.","price":59.99,"rating":4.2,"review_count":869,"stock":150,"release_year":2022,"features":["mouse","wireless","ergonomic"],"specs":{"color":"charcoal","weight_grams":98,"warranty_years":1}}'
        > JSON.SET product:8 $ '{"name":"Pulse Series 6 Smartwatch","brand":"Pulse","category":"Wearables","description":"A sleek smartwatch with built-in GPS, continuous heart-rate monitoring, and water resistance for swimming. Track workouts, sleep, and notifications from your wrist.","price":249.0,"rating":4.5,"review_count":1733,"stock":51,"release_year":2024,"features":["smartwatch","gps","heart-rate","water-resistant"],"specs":{"color":"rose gold","weight_grams":38,"warranty_years":1}}'
        > JSON.SET product:9 $ '{"name":"Pulse Band Fitness Tracker","brand":"Pulse","category":"Wearables","description":"A lightweight fitness band that tracks steps, heart rate, and sleep stages. The slim screen shows daily progress and the battery lasts a full week between charges.","price":79.99,"rating":4.1,"review_count":2210,"stock":200,"release_year":2023,"features":["fitness-tracker","heart-rate","sleep-tracking"],"specs":{"color":"ocean blue","weight_grams":24,"warranty_years":1}}'
        > JSON.SET product:10 $ '{"name":"Lumi Glow Smart Bulb","brand":"Lumi","category":"Home","description":"A color-changing smart bulb that connects over Wi-Fi and works with voice assistants. Dim it for movie night or set a warm white for reading, all from your phone.","price":24.99,"rating":4.0,"review_count":640,"stock":320,"release_year":2022,"features":["smart-home","wifi","dimmable","color"],"specs":{"color":"white","weight_grams":70,"warranty_years":2}}'
        > JSON.SET product:11 $ '{"name":"Lumi Climate Smart Thermostat","brand":"Lumi","category":"Home","description":"A learning smart thermostat that adjusts heating and cooling to your routine and helps lower energy bills. The crisp display and Wi-Fi app make scheduling effortless.","price":149.0,"rating":4.6,"review_count":388,"stock":75,"release_year":2024,"features":["smart-home","wifi","energy-saving"],"specs":{"color":"white","weight_grams":210,"warranty_years":3}}'
        > JSON.SET product:12 $ '{"name":"Vista Action Cam 4K","brand":"Vista","category":"Cameras","description":"A pocket-sized action camera that shoots stabilized 4K video and is waterproof without a case. Mount it on a helmet or bike and capture your adventures in sharp detail.","price":299.0,"rating":4.3,"review_count":455,"stock":33,"release_year":2023,"features":["camera","4k","waterproof","wifi"],"specs":{"color":"black","weight_grams":128,"warranty_years":1}}'
        ```

    === "Python"

        ```python
        catalog = [
            {
                "name": "Aurora AcousticPro Headphones",
                "brand": "Aurora",
                "category": "Audio",
                "description": (
                    "Over-ear wireless headphones with active noise cancelling and a "
                    "40-hour battery. Plush memory-foam earcups and a lightweight frame "
                    "make them comfortable for all-day listening, whether you are "
                    "commuting, working, or relaxing at home."
                ),
                "price": 199.99,
                "rating": 4.6,
                "review_count": 1284,
                "stock": 42,
                "release_year": 2024,
                "features": ["wireless", "noise-cancelling", "bluetooth", "over-ear"],
                "specs": {"color": "midnight black", "weight_grams": 268, "warranty_years": 2},
            },
            {
                "name": "Aurora BudsMini Earbuds",
                "brand": "Aurora",
                "category": "Audio",
                "description": (
                    "Tiny true-wireless earbuds with a secure in-ear fit and sweat "
                    "resistance for workouts. The compact charging case slips into a "
                    "pocket and delivers three full recharges on the go."
                ),
                "price": 89.99,
                "rating": 4.3,
                "review_count": 942,
                "stock": 130,
                "release_year": 2023,
                "features": ["wireless", "bluetooth", "in-ear", "water-resistant"],
                "specs": {"color": "pearl white", "weight_grams": 5, "warranty_years": 1},
            },
            {
                "name": "Sonus Boom Portable Speaker",
                "brand": "Sonus",
                "category": "Audio",
                "description": (
                    "A rugged portable Bluetooth speaker with deep bass and a waterproof "
                    "shell. Toss it in a bag for the beach or a campsite and enjoy "
                    "room-filling sound for up to 20 hours per charge."
                ),
                "price": 129.5,
                "rating": 4.5,
                "review_count": 512,
                "stock": 64,
                "release_year": 2024,
                "features": ["wireless", "bluetooth", "portable", "waterproof"],
                "specs": {"color": "slate gray", "weight_grams": 540, "warranty_years": 1},
            },
            {
                "name": "Pixma Vortex 15 Laptop",
                "brand": "Pixma",
                "category": "Computers",
                "description": (
                    "A thin-and-light 15-inch laptop with a fast multi-core processor, "
                    "16 GB of memory, and a speedy solid-state drive. The backlit keyboard "
                    "and bright display make it a capable companion for work and study."
                ),
                "price": 1399.0,
                "rating": 4.7,
                "review_count": 318,
                "stock": 18,
                "release_year": 2024,
                "features": ["laptop", "ssd", "backlit-keyboard", "lightweight"],
                "specs": {"color": "space silver", "weight_grams": 1600, "warranty_years": 2},
            },
            {
                "name": "Pixma UltraView 27 Monitor",
                "brand": "Pixma",
                "category": "Computers",
                "description": (
                    "A 27-inch 4K monitor with an IPS panel for accurate colors and wide "
                    "viewing angles. A single USB-C cable carries video and power, keeping "
                    "your desk tidy."
                ),
                "price": 329.99,
                "rating": 4.4,
                "review_count": 221,
                "stock": 27,
                "release_year": 2023,
                "features": ["monitor", "4k", "ips", "usb-c"],
                "specs": {"color": "black", "weight_grams": 5200, "warranty_years": 3},
            },
            {
                "name": "Clackr Mechanical Keyboard",
                "brand": "Clackr",
                "category": "Accessories",
                "description": (
                    "A compact mechanical keyboard with tactile switches, per-key RGB "
                    "lighting, and wireless connectivity. Hot-swappable switches let you "
                    "tune the typing feel without soldering."
                ),
                "price": 119.0,
                "rating": 4.8,
                "review_count": 1502,
                "stock": 88,
                "release_year": 2024,
                "features": ["keyboard", "mechanical", "rgb", "wireless"],
                "specs": {"color": "graphite", "weight_grams": 720, "warranty_years": 2},
            },
            {
                "name": "Glide Pro Wireless Mouse",
                "brand": "Glide",
                "category": "Accessories",
                "description": (
                    "An ergonomic wireless mouse with a high-precision sensor and a "
                    "contoured shape that reduces wrist strain. A single charge lasts for "
                    "weeks of everyday use."
                ),
                "price": 59.99,
                "rating": 4.2,
                "review_count": 869,
                "stock": 150,
                "release_year": 2022,
                "features": ["mouse", "wireless", "ergonomic"],
                "specs": {"color": "charcoal", "weight_grams": 98, "warranty_years": 1},
            },
            {
                "name": "Pulse Series 6 Smartwatch",
                "brand": "Pulse",
                "category": "Wearables",
                "description": (
                    "A sleek smartwatch with built-in GPS, continuous heart-rate "
                    "monitoring, and water resistance for swimming. Track workouts, sleep, "
                    "and notifications from your wrist."
                ),
                "price": 249.0,
                "rating": 4.5,
                "review_count": 1733,
                "stock": 51,
                "release_year": 2024,
                "features": ["smartwatch", "gps", "heart-rate", "water-resistant"],
                "specs": {"color": "rose gold", "weight_grams": 38, "warranty_years": 1},
            },
            {
                "name": "Pulse Band Fitness Tracker",
                "brand": "Pulse",
                "category": "Wearables",
                "description": (
                    "A lightweight fitness band that tracks steps, heart rate, and sleep "
                    "stages. The slim screen shows daily progress and the battery lasts a "
                    "full week between charges."
                ),
                "price": 79.99,
                "rating": 4.1,
                "review_count": 2210,
                "stock": 200,
                "release_year": 2023,
                "features": ["fitness-tracker", "heart-rate", "sleep-tracking"],
                "specs": {"color": "ocean blue", "weight_grams": 24, "warranty_years": 1},
            },
            {
                "name": "Lumi Glow Smart Bulb",
                "brand": "Lumi",
                "category": "Home",
                "description": (
                    "A color-changing smart bulb that connects over Wi-Fi and works with "
                    "voice assistants. Dim it for movie night or set a warm white for "
                    "reading, all from your phone."
                ),
                "price": 24.99,
                "rating": 4.0,
                "review_count": 640,
                "stock": 320,
                "release_year": 2022,
                "features": ["smart-home", "wifi", "dimmable", "color"],
                "specs": {"color": "white", "weight_grams": 70, "warranty_years": 2},
            },
            {
                "name": "Lumi Climate Smart Thermostat",
                "brand": "Lumi",
                "category": "Home",
                "description": (
                    "A learning smart thermostat that adjusts heating and cooling to your "
                    "routine and helps lower energy bills. The crisp display and Wi-Fi app "
                    "make scheduling effortless."
                ),
                "price": 149.0,
                "rating": 4.6,
                "review_count": 388,
                "stock": 75,
                "release_year": 2024,
                "features": ["smart-home", "wifi", "energy-saving"],
                "specs": {"color": "white", "weight_grams": 210, "warranty_years": 3},
            },
            {
                "name": "Vista Action Cam 4K",
                "brand": "Vista",
                "category": "Cameras",
                "description": (
                    "A pocket-sized action camera that shoots stabilized 4K video and is "
                    "waterproof without a case. Mount it on a helmet or bike and capture "
                    "your adventures in sharp detail."
                ),
                "price": 299.0,
                "rating": 4.3,
                "review_count": 455,
                "stock": 33,
                "release_year": 2023,
                "features": ["camera", "4k", "waterproof", "wifi"],
                "specs": {"color": "black", "weight_grams": 128, "warranty_years": 1},
            },
        ]

        for product_id, product in enumerate(catalog, start=1):
            r.json().set(f"product:{product_id}", Path.root_path(), product)
        ```

    기초: JSON.SET을 사용해 공통 키 접두사 아래에 튜토리얼 데이터셋을 JSON 문서로 로드하기

[FT.CREATE](https://redis.io/docs/latest/commands/ft.create/)로 인덱스를 정의합니다. 데이터가 JSON이므로 각 필드는 [JSONPath](../../data-types/json/path.md) 표현식으로 식별하고, `AS`로 쿼리에서 사용할 짧은 별칭을 붙입니다.

=== "redis-cli"

    ```text
    > FT.CREATE idx:catalog ON JSON PREFIX 1 product: SCHEMA $.name AS name TEXT $.brand AS brand TAG SORTABLE $.category AS category TAG $.description AS description TEXT $.price AS price NUMERIC SORTABLE $.rating AS rating NUMERIC SORTABLE $.review_count AS review_count NUMERIC $.stock AS stock NUMERIC $.release_year AS release_year NUMERIC SORTABLE $.features[*] AS features TAG
    ```

=== "Python"

    ```python
    schema = (
        TextField("$.name", as_name="name"),
        TagField("$.brand", as_name="brand", sortable=True),
        TagField("$.category", as_name="category"),
        TextField("$.description", as_name="description"),
        NumericField("$.price", as_name="price", sortable=True),
        NumericField("$.rating", as_name="rating", sortable=True),
        NumericField("$.review_count", as_name="review_count"),
        NumericField("$.stock", as_name="stock"),
        NumericField("$.release_year", as_name="release_year", sortable=True),
        TagField("$.features[*]", as_name="features"),
    )
    index = r.ft("idx:catalog")
    index.create_index(
        schema,
        definition=IndexDefinition(prefix=["product:"], index_type=IndexType.JSON),
    )
    ```

기초: FT.CREATE로 JSONPath를 TEXT, TAG, NUMERIC 필드에 매핑해 JSON 문서에 인덱스 만들기

몇 가지 눈여겨볼 점이 있습니다.

- **`PREFIX 1 product:`**는 "`product:`로 시작하는 모든 키를 인덱싱하라"는 뜻입니다. `1`은 뒤에 오는 접두사의 개수입니다.
- **`AS name`, `AS price`, ...**는 쿼리에서 사용할 별칭(`@name`, `@price`)을 정의합니다. 별칭이 없으면 모든 쿼리에 전체 JSONPath를 써야 합니다.
- 필드에 **`SORTABLE`**을 지정하면 그 필드로 결과를 효율적으로 정렬할 수 있습니다. `price`나 `rating`처럼 정렬에 사용할 필드에 추가하세요.
- **`$.features[*]`**는 `[*]`로 끝나며, 배열에서 중요합니다. 바로 다음에 자세히 설명합니다.

인덱스는 한 번만 만듭니다. 실수했다면 [FT.DROPINDEX](https://redis.io/docs/latest/commands/ft.dropindex/)로 제거하고(문서가 아니라 인덱스를 삭제합니다) 다시 만드세요.

## 배열 인덱싱: 잊지 말아야 할 `[*]`

`features` 필드는 `["wireless", "bluetooth", "waterproof"]` 같은 JSON 배열입니다. 각 요소를 별도의 태그로 인덱싱하려면 JSONPath가 `[*]`로 끝나야 합니다.

```
$.features[*] AS features TAG
```

JSON을 인덱싱할 때 가장 흔히 혼동하는 부분이므로 이해해 둘 가치가 있습니다.

- **`$.features[*]`를 사용하면** Redis는 `wireless`, `bluetooth`, `waterproof`를 세 개의 별도 태그로 인덱싱합니다. `@features:{waterproof}` 쿼리는 이 문서와 일치합니다.
- JSON 배열에 **`$.features`를 사용하면**(`[*]` 없음) 요소별 필터링에 원하는 동작이 되지 않습니다.

!!! note "참고"

    이 동작은 해시와 JSON에서 서로 달라 처음 접하는 사람이 많이 걸려 넘어집니다. **해시**에서는 `TAG` 필드가 기본적으로 쉼표에서 분할되므로 `"wireless,bluetooth"`가 자동으로 두 개의 태그가 됩니다. **JSON**에서는 자동 분할이 없습니다. `[*]`로 배열 요소를 인덱싱하거나, 쉼표로 구분된 문자열을 저장한다면 필드 정의에 `SEPARATOR ","`를 추가하세요. 자세한 설명은 [JSON 배열을 TAG로 인덱싱하기](../../ai/search-and-query/indexing/index.md#index-json-arrays-as-tag)를 참고하세요.

## 인덱스 확인하기

인덱스를 만든 뒤 문서를 제대로 가져왔는지 확인할 수 있습니다. [FT.INFO](https://redis.io/docs/latest/commands/ft.info)는 인덱스에 담긴 문서 수를 비롯한 세부 정보를 보고합니다.

=== "redis-cli"

    ```text
    > FT.INFO idx:catalog
    ```

=== "Python"

    ```python
    info = r.ft("idx:catalog").info()
    print("Documents indexed:", info["num_docs"])  # >>> Documents indexed: 12
    ```

기초: FT.INFO로 인덱스를 검사해 인덱스가 존재하는지, 문서가 몇 개 들어 있는지 확인하기

출력에서 `num_docs`를 찾으세요. 로드한 제품마다 하나씩 `12`여야 합니다.

!!! note "Redis Insight에서 해 보기"

    [Redis Insight 검색 작업 공간](https://redis.io/docs/latest/develop/tools/insight/search-workspace/)에서 새 `idx:catalog` 인덱스가 인덱스 목록에 나타납니다. 선택하면 원시 `FT.INFO` 출력을 읽지 않고도 방금 정의한 스키마, 즉 필드와 타입, 별칭을 볼 수 있습니다.

## 다음 단계

데이터가 인덱싱되었습니다. [검색과 필터링](search.md)으로 넘어가 데이터에 질문을 시작하세요.
