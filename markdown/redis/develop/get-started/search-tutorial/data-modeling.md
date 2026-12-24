<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/data-modeling/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 검색을 위한 데이터 모델링

검색할 수 있도록 Redis에 레코드를 저장하는 방법과 해시와 JSON 문서 가운데 무엇을 선택할지 알아봅니다.

이 페이지는 [Redis Search 튜토리얼](index.md)의 1단계입니다.

무엇이든 검색하려면 먼저 저장 방법을 정해야 합니다. Redis에서 제품 같은 구조화된 레코드를 표현하는 자연스러운 방법은 두 가지입니다. **해시** 또는 **JSON 문서**입니다. 둘 다 인덱싱하고 검색할 수 있습니다. 이 페이지에서는 차이를 설명하고, 선택을 돕고, 튜토리얼 데이터셋을 로드합니다.

## 해시로 표현한 레코드

[해시](../../data-types/hashes.md)는 단일 키 아래에 평평한 필드-값 쌍 집합을 저장합니다. 레코드를 표현하는 가장 간단한 방법이며 필드로 이루어진 행에 잘 대응합니다.

=== "redis-cli"

    ```text
    > HSET hproduct:1 name "Aurora AcousticPro Headphones" brand "Aurora" category "Audio" price 199.99 rating 4.6
    (integer) 5
    ```

=== "Python"

    ```python
    r.hset(
        "product:1",
        mapping={
            "name": "Aurora AcousticPro Headphones",
            "brand": "Aurora",
            "category": "Audio",
            "price": 199.99,
            "rating": 4.6,
        },
    )
    # >>> 5
    ```

기초: 데이터가 평평한 필드 집합일 때 HSET으로 레코드를 해시로 저장하기

해시는 간결하고 빠르지만 **평평**합니다. 모든 값은 문자열이나 숫자입니다. 직접 평탄화하거나 인코딩하지 않으면 중첩 객체(`specs` 하위 레코드 등)나 값 목록(여러 개의 `features` 등)을 자연스럽게 넣을 자리가 없습니다.

## JSON 문서로 표현한 레코드

[JSON](../../data-types/json/index.md) 데이터 타입은 키 아래에 전체 JSON 문서를 저장합니다. 중첩 객체와 배열을 직접 표현할 수 있어 애플리케이션 데이터의 일반적인 모습과 일치합니다.

=== "redis-cli"

    ```text
    > JSON.SET product:1 $ '{"name":"Aurora AcousticPro Headphones","brand":"Aurora","category":"Audio","price":199.99,"rating":4.6,"features":["wireless","noise-cancelling","bluetooth"],"specs":{"color":"midnight black","weight_grams":268}}'
    ```

=== "Python"

    ```python
    r.json().set(
        "product:1",
        Path.root_path(),
        {
            "name": "Aurora AcousticPro Headphones",
            "brand": "Aurora",
            "category": "Audio",
            "price": 199.99,
            "rating": 4.6,
            "features": ["wireless", "noise-cancelling", "bluetooth"],
            "specs": {"color": "midnight black", "weight_grams": 268},
        },
    )
    # >>> True
    ```

기초: 데이터에 중첩 객체나 배열이 있을 때 JSON.SET으로 레코드를 JSON 문서로 저장하기

`features`는 진짜 배열이고 `specs`는 진짜 중첩 객체라는 점에 주목하세요. 평탄화할 필요가 없었습니다.

## 어느 것을 사용해야 하나요?

해시와 JSON 문서 모두 Redis Search로 인덱싱하고 검색할 수 있으므로 어느 쪽이든 검색할 수 있습니다. 다음을 기준으로 삼으세요.

| **해시**를 선택할 때... | **JSON**을 선택할 때... |
| --- | --- |
| 레코드가 평평합니다(중첩 없음). | 레코드에 중첩 객체나 배열이 있습니다. |
| 메모리 사용량을 최대한 줄이고 싶습니다. | 저장된 형태가 애플리케이션 객체와 일치하기를 원합니다. |
| 개별 필드를 자주 업데이트합니다. | 중첩된 경로를 직접 읽거나 업데이트하거나 인덱싱하고 싶습니다. |

이 튜토리얼의 카탈로그 레코드에는 배열(`features`)과 중첩 객체(`specs`)가 있으므로 나머지 튜토리얼에서는 **JSON 문서를 사용합니다**. 모든 레코드가 평평한 행인 환경에 익숙하다면, JSON은 기존 객체 형태를 유지하는 부담 없는 방법이기도 합니다.

!!! note "참고"

    이것은 모델링의 선택이지 제약이 아닙니다. 앞으로 배울 인덱싱과 쿼리 명령(`FT.CREATE`, `FT.SEARCH`, `FT.AGGREGATE`)은 해시와 JSON 모두에서 동작합니다. 실질적인 차이는 주로 배열을 인덱싱할 때 나타나며, [다음 페이지](indexing.md)에서 볼 수 있습니다.

## 데이터셋 로드하기

이제 12개 제품으로 이루어진 전체 카탈로그를 로드합니다. 각 제품은 접두사가 `product:`인 키 아래에 JSON 문서로 저장됩니다. 키 접두사는 중요합니다. 다음 단계에서 `product:`로 시작하는 모든 키를 인덱싱하도록 Redis에 지시하기 때문입니다.

=== "redis-cli"

    ```text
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

[JSON.GET](https://redis.io/docs/latest/commands/json.get)에 키를 지정해 문서 하나를 다시 읽을 수 있습니다.

=== "redis-cli"

    ```text
    > JSON.GET product:1 $.name
    "[\"Aurora AcousticPro Headphones\"]"
    ```

=== "Python"

    ```python
    res = r.json().get("product:1", "$.name")
    print(res)  # >>> ['Aurora AcousticPro Headphones']
    ```

기초: JSON.GET으로 키를 지정해 JSON 문서 하나를 다시 읽기

이제 데이터가 Redis에 있지만 한 번에 키 하나씩만 가져올 수 있습니다. 모든 제품을 *검색*하려면 인덱스가 필요합니다.

## 다음 단계

[인덱스 만들기](indexing.md)로 넘어가 이 데이터를 검색할 수 있게 만드세요.
