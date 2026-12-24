<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 대화형 데모

음식 배달 앱의 식당과 주문에 대해 전문 검색, 필터, 집계, 위치 쿼리를 실행하고 각 redis-cli 명령과 응답을 살펴봅니다.

Redis Search를 사용하면 직접 만든 인덱스를 통해 데이터를 쿼리할 수 있습니다. 이 데모는 해시로 저장된 음식 배달 앱의 식당 데이터와 주문 데이터를 사용합니다. 먼저 데이터와 가능한 인덱스를 보여 줍니다. 그다음 전문 검색, 필터와 정렬, 집계, 위치라는 네 가지 쿼리를 시연합니다. 쿼리마다 명령, 일치하는 데이터, 정확한 응답을 보여 줍니다.

데모는 브라우저에서 실행되며 Redis에 연결하지 않습니다. 데모의 명령과 응답은 Redis에서 기록한 것이며, 자신의 데이터베이스에 데이터와 인덱스를 로드하면 각 명령이 표시된 대로 동작합니다. [직접 해 보기](#try-it-yourself)를 참고하세요. 식당과 주문은 [Redis Iris 대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/concepts/interactive-demo/)와 같은 샘플 데이터입니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/search-and-query/query/interactive-demo)

## 데모가 보여 주는 것

1. **데이터.** 각 식당은 해시입니다. [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)로 만든 인덱스는 Redis Search에 어떤 필드를 어떻게 검색할지 알려 줍니다. [인덱싱](../indexing/index.md)을 참고하세요.
2. **전문 검색.** [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)는 `TEXT` 필드에서 복수형 같은 각 단어의 다른 형태를 포함하여 단어를 찾습니다. 정확한 구문, 접두사, 퍼지 일치와 `|`, `-`, `@field:` 연산자도 처리합니다. `HIGHLIGHT`는 일치한 단어를 표시합니다. [전문 검색](full-text.md)을 참고하세요.
3. **필터와 정렬.** `TAG`와 `NUMERIC` 필드는 정확한 조건을 받으며, 나란히 놓인 조건은 모두 일치해야 합니다. `SORTBY`는 일치한 결과를 정렬합니다. [정확한 일치 쿼리](exact-match.md)와 [범위 쿼리](range.md)를 참고하세요.
4. **집계.** [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)는 `GROUPBY`로 일치하는 주문을 그룹화하고 `REDUCE`로 각 그룹을 리듀스합니다. 여기서는 `COUNT`, `SUM`, `AVG`를 사용합니다. [집계 쿼리](aggregation.md)를 참고하세요.
5. **위치.** `GEO` 필드는 점을 담으며, 반경 쿼리는 어떤 지점에서 주어진 거리 안에 있는 점을 찾습니다. `GEOSHAPE` 필드는 배달 구역 같은 도형을 담으며, `CONTAINS`는 점을 포함하는 도형을 찾습니다. [지리 공간 쿼리](geo-spatial.md)를 참고하세요.

## 직접 해 보기

자신의 Redis 데이터베이스에서 데모의 쿼리를 실행할 수 있습니다. 먼저 설정 명령으로 샘플 데이터와 세 개의 인덱스를 로드합니다. 그런 다음 데모의 **Copy** 버튼으로 쿼리를 복사하여 실행합니다.

Redis Open Source 8.0 이상 또는 Redis Stack 7.2 이상이 필요합니다. 무료 [Redis Cloud](https://redis.io/docs/latest/operate/rc/rc-quickstart/) 데이터베이스 같은 빈 데이터베이스를 사용하세요. 이 설정은 키가 `restaurant:`과 `order:`로 시작하는 해시 19개와 인덱스 3개를 추가합니다.

설정은 31개의 명령입니다. 사용하는 도구의 탭에서 복사하세요.

=== "Redis Insight"

    ```text
    FT.CREATE idx:restaurants ON HASH PREFIX 1 restaurant: SCHEMA name TEXT description TEXT cuisine TAG city TAG rating NUMERIC SORTABLE price_level NUMERIC SORTABLE avg_delivery_min NUMERIC SORTABLE
    FT.CREATE idx:orders ON HASH PREFIX 1 order: SCHEMA customer_id TAG restaurant_id TAG status TAG total NUMERIC SORTABLE placed_ts NUMERIC SORTABLE items TEXT
    FT.CREATE idx:places ON HASH PREFIX 1 restaurant: SCHEMA name TEXT SORTABLE location GEO delivery_zone GEOSHAPE
    HSET restaurant:r201 name "Bangkok Street Kitchen" cuisine thai city austin rating 4.7 price_level 2 avg_delivery_min 30 description "Thai street food: pad thai, green and red curries, and tofu dishes, made spicy on request."
    HSET restaurant:r202 name "Smokehouse 512" cuisine bbq city austin rating 4.4 price_level 3 avg_delivery_min 40 description "Texas barbecue: slow-smoked brisket, ribs, and mac and cheese."
    HSET restaurant:r203 name "Green Bowl" cuisine vegan city seattle rating 4.8 price_level 2 avg_delivery_min 25 description "Plant-based bowls, salads, and smoothies. Everything on the menu is vegan."
    HSET restaurant:r204 name "Sakura Sushi Bar" cuisine sushi city denver rating 4.6 price_level 3 avg_delivery_min 35 description "Fresh sushi and sashimi, nigiri sets, and miso soup."
    HSET restaurant:r205 name "Nonna's Trattoria" cuisine italian city seattle rating 4.5 price_level 3 avg_delivery_min 45 description "Homemade pasta, risotto, and tiramisu from family recipes."
    HSET restaurant:r206 name "Slice Society" cuisine pizza city denver rating 4.2 price_level 1 avg_delivery_min 30 description "New York-style pizza by the slice or the whole pie, made for sharing."
    HSET restaurant:r207 name "Olive & Za'atar" cuisine mediterranean city austin rating 4.6 price_level 2 avg_delivery_min 30 description "Falafel, shawarma, hummus, and fresh salads from the eastern Mediterranean."
    HSET restaurant:r208 name "Spice Route" cuisine indian city seattle rating 4.3 price_level 2 avg_delivery_min 40 description "Indian curries, chana masala, and tandoori, with plenty of fiery vegetarian dishes."
    HSET restaurant:r209 name "Lotus Thai" cuisine thai city austin rating 4.1 price_level 1 avg_delivery_min 25 description "Thai curries and noodle dishes, known for its spicy green curry. Most dishes can be made vegetarian."
    HSET order:o3001 customer_id u101 restaurant_id r201 status delivered total 34.5 placed_ts 1788375600 items "Pad thai with tofu, spring rolls"
    HSET order:o3002 customer_id u101 restaurant_id r207 status delivered total 28 placed_ts 1789045200 items "Falafel wrap, hummus"
    HSET order:o3003 customer_id u101 restaurant_id r209 status on_the_way total 22.75 placed_ts 1790272800 items "Green curry without fish sauce, jasmine rice"
    HSET order:o3004 customer_id u102 restaurant_id r202 status delivered total 61.2 placed_ts 1788638400 items "Brisket platter, mac and cheese"
    HSET order:o3005 customer_id u102 restaurant_id r201 status cancelled total 19.9 placed_ts 1787918400 items "Pad see ew"
    HSET order:o3006 customer_id u103 restaurant_id r203 status delivered total 24 placed_ts 1789214400 items "Buddha bowl, oat latte"
    HSET order:o3007 customer_id u103 restaurant_id r208 status delivered total 38.4 placed_ts 1789758000 items "Chana masala, garlic naan"
    HSET order:o3008 customer_id u104 restaurant_id r206 status delivered total 42 placed_ts 1788724800 items "Two large pizzas"
    HSET order:o3009 customer_id u104 restaurant_id r204 status delivered total 67.8 placed_ts 1789930800 items "Omakase set for two"
    HSET order:o3010 customer_id u105 restaurant_id r205 status delivered total 54.3 placed_ts 1788897600 items "Mushroom risotto, tiramisu"
    HSET restaurant:r201 location -97.7230,30.2640 delivery_zone "POLYGON((-97.6960 30.2640, -97.7067 30.2781, -97.7230 30.2899, -97.7402 30.2790, -97.7514 30.2640, -97.7383 30.2507, -97.7230 30.2370, -97.7048 30.2482, -97.6960 30.2640))"
    HSET restaurant:r202 location -97.7500,30.2470 delivery_zone "POLYGON((-97.7136 30.2470, -97.7281 30.2660, -97.7500 30.2818, -97.7732 30.2671, -97.7882 30.2470, -97.7706 30.2291, -97.7500 30.2106, -97.7256 30.2257, -97.7136 30.2470))"
    HSET restaurant:r203 location -122.3200,47.6200 delivery_zone "POLYGON((-122.2800 47.6200, -122.2960 47.6363, -122.3200 47.6498, -122.3454 47.6373, -122.3620 47.6200, -122.3426 47.6047, -122.3200 47.5888, -122.2931 47.6018, -122.2800 47.6200))"
    HSET restaurant:r204 location -104.9990,39.7530 delivery_zone "POLYGON((-104.9639 39.7530, -104.9779 39.7693, -104.9990 39.7828, -105.0213 39.7703, -105.0358 39.7530, -105.0188 39.7377, -104.9990 39.7218, -104.9755 39.7348, -104.9639 39.7530))"
    HSET restaurant:r205 location -122.3840,47.6680 delivery_zone "POLYGON((-122.3306 47.6680, -122.3519 47.6897, -122.3840 47.7078, -122.4180 47.6910, -122.4400 47.6680, -122.4142 47.6475, -122.3840 47.6264, -122.3482 47.6437, -122.3306 47.6680))"
    HSET restaurant:r206 location -104.9780,39.7330 delivery_zone "POLYGON((-104.9675 39.7330, -104.9717 39.7379, -104.9780 39.7420, -104.9847 39.7382, -104.9890 39.7330, -104.9839 39.7284, -104.9780 39.7236, -104.9709 39.7275, -104.9675 39.7330))"
    HSET restaurant:r207 location -97.7300,30.3050 delivery_zone "POLYGON((-97.7040 30.3050, -97.7144 30.3186, -97.7300 30.3299, -97.7466 30.3194, -97.7573 30.3050, -97.7447 30.2922, -97.7300 30.2790, -97.7125 30.2898, -97.7040 30.3050))"
    HSET restaurant:r208 location -122.3380,47.6100 delivery_zone "POLYGON((-122.3047 47.6100, -122.3180 47.6236, -122.3380 47.6349, -122.3592 47.6244, -122.3730 47.6100, -122.3568 47.5972, -122.3380 47.5840, -122.3156 47.5948, -122.3047 47.6100))"
    HSET restaurant:r209 location -97.7420,30.2690 delivery_zone "POLYGON((-97.7212 30.2690, -97.7295 30.2799, -97.7420 30.2889, -97.7552 30.2805, -97.7638 30.2690, -97.7538 30.2588, -97.7420 30.2482, -97.7280 30.2568, -97.7212 30.2690))"
    ```

=== "redis-cli"

    ```bash
    redis-cli -h <host> -p <port> <<'EOF'
    FT.CREATE idx:restaurants ON HASH PREFIX 1 restaurant: SCHEMA name TEXT description TEXT cuisine TAG city TAG rating NUMERIC SORTABLE price_level NUMERIC SORTABLE avg_delivery_min NUMERIC SORTABLE
    FT.CREATE idx:orders ON HASH PREFIX 1 order: SCHEMA customer_id TAG restaurant_id TAG status TAG total NUMERIC SORTABLE placed_ts NUMERIC SORTABLE items TEXT
    FT.CREATE idx:places ON HASH PREFIX 1 restaurant: SCHEMA name TEXT SORTABLE location GEO delivery_zone GEOSHAPE
    HSET restaurant:r201 name "Bangkok Street Kitchen" cuisine thai city austin rating 4.7 price_level 2 avg_delivery_min 30 description "Thai street food: pad thai, green and red curries, and tofu dishes, made spicy on request."
    HSET restaurant:r202 name "Smokehouse 512" cuisine bbq city austin rating 4.4 price_level 3 avg_delivery_min 40 description "Texas barbecue: slow-smoked brisket, ribs, and mac and cheese."
    HSET restaurant:r203 name "Green Bowl" cuisine vegan city seattle rating 4.8 price_level 2 avg_delivery_min 25 description "Plant-based bowls, salads, and smoothies. Everything on the menu is vegan."
    HSET restaurant:r204 name "Sakura Sushi Bar" cuisine sushi city denver rating 4.6 price_level 3 avg_delivery_min 35 description "Fresh sushi and sashimi, nigiri sets, and miso soup."
    HSET restaurant:r205 name "Nonna's Trattoria" cuisine italian city seattle rating 4.5 price_level 3 avg_delivery_min 45 description "Homemade pasta, risotto, and tiramisu from family recipes."
    HSET restaurant:r206 name "Slice Society" cuisine pizza city denver rating 4.2 price_level 1 avg_delivery_min 30 description "New York-style pizza by the slice or the whole pie, made for sharing."
    HSET restaurant:r207 name "Olive & Za'atar" cuisine mediterranean city austin rating 4.6 price_level 2 avg_delivery_min 30 description "Falafel, shawarma, hummus, and fresh salads from the eastern Mediterranean."
    HSET restaurant:r208 name "Spice Route" cuisine indian city seattle rating 4.3 price_level 2 avg_delivery_min 40 description "Indian curries, chana masala, and tandoori, with plenty of fiery vegetarian dishes."
    HSET restaurant:r209 name "Lotus Thai" cuisine thai city austin rating 4.1 price_level 1 avg_delivery_min 25 description "Thai curries and noodle dishes, known for its spicy green curry. Most dishes can be made vegetarian."
    HSET order:o3001 customer_id u101 restaurant_id r201 status delivered total 34.5 placed_ts 1788375600 items "Pad thai with tofu, spring rolls"
    HSET order:o3002 customer_id u101 restaurant_id r207 status delivered total 28 placed_ts 1789045200 items "Falafel wrap, hummus"
    HSET order:o3003 customer_id u101 restaurant_id r209 status on_the_way total 22.75 placed_ts 1790272800 items "Green curry without fish sauce, jasmine rice"
    HSET order:o3004 customer_id u102 restaurant_id r202 status delivered total 61.2 placed_ts 1788638400 items "Brisket platter, mac and cheese"
    HSET order:o3005 customer_id u102 restaurant_id r201 status cancelled total 19.9 placed_ts 1787918400 items "Pad see ew"
    HSET order:o3006 customer_id u103 restaurant_id r203 status delivered total 24 placed_ts 1789214400 items "Buddha bowl, oat latte"
    HSET order:o3007 customer_id u103 restaurant_id r208 status delivered total 38.4 placed_ts 1789758000 items "Chana masala, garlic naan"
    HSET order:o3008 customer_id u104 restaurant_id r206 status delivered total 42 placed_ts 1788724800 items "Two large pizzas"
    HSET order:o3009 customer_id u104 restaurant_id r204 status delivered total 67.8 placed_ts 1789930800 items "Omakase set for two"
    HSET order:o3010 customer_id u105 restaurant_id r205 status delivered total 54.3 placed_ts 1788897600 items "Mushroom risotto, tiramisu"
    HSET restaurant:r201 location -97.7230,30.2640 delivery_zone "POLYGON((-97.6960 30.2640, -97.7067 30.2781, -97.7230 30.2899, -97.7402 30.2790, -97.7514 30.2640, -97.7383 30.2507, -97.7230 30.2370, -97.7048 30.2482, -97.6960 30.2640))"
    HSET restaurant:r202 location -97.7500,30.2470 delivery_zone "POLYGON((-97.7136 30.2470, -97.7281 30.2660, -97.7500 30.2818, -97.7732 30.2671, -97.7882 30.2470, -97.7706 30.2291, -97.7500 30.2106, -97.7256 30.2257, -97.7136 30.2470))"
    HSET restaurant:r203 location -122.3200,47.6200 delivery_zone "POLYGON((-122.2800 47.6200, -122.2960 47.6363, -122.3200 47.6498, -122.3454 47.6373, -122.3620 47.6200, -122.3426 47.6047, -122.3200 47.5888, -122.2931 47.6018, -122.2800 47.6200))"
    HSET restaurant:r204 location -104.9990,39.7530 delivery_zone "POLYGON((-104.9639 39.7530, -104.9779 39.7693, -104.9990 39.7828, -105.0213 39.7703, -105.0358 39.7530, -105.0188 39.7377, -104.9990 39.7218, -104.9755 39.7348, -104.9639 39.7530))"
    HSET restaurant:r205 location -122.3840,47.6680 delivery_zone "POLYGON((-122.3306 47.6680, -122.3519 47.6897, -122.3840 47.7078, -122.4180 47.6910, -122.4400 47.6680, -122.4142 47.6475, -122.3840 47.6264, -122.3482 47.6437, -122.3306 47.6680))"
    HSET restaurant:r206 location -104.9780,39.7330 delivery_zone "POLYGON((-104.9675 39.7330, -104.9717 39.7379, -104.9780 39.7420, -104.9847 39.7382, -104.9890 39.7330, -104.9839 39.7284, -104.9780 39.7236, -104.9709 39.7275, -104.9675 39.7330))"
    HSET restaurant:r207 location -97.7300,30.3050 delivery_zone "POLYGON((-97.7040 30.3050, -97.7144 30.3186, -97.7300 30.3299, -97.7466 30.3194, -97.7573 30.3050, -97.7447 30.2922, -97.7300 30.2790, -97.7125 30.2898, -97.7040 30.3050))"
    HSET restaurant:r208 location -122.3380,47.6100 delivery_zone "POLYGON((-122.3047 47.6100, -122.3180 47.6236, -122.3380 47.6349, -122.3592 47.6244, -122.3730 47.6100, -122.3568 47.5972, -122.3380 47.5840, -122.3156 47.5948, -122.3047 47.6100))"
    HSET restaurant:r209 location -97.7420,30.2690 delivery_zone "POLYGON((-97.7212 30.2690, -97.7295 30.2799, -97.7420 30.2889, -97.7552 30.2805, -97.7638 30.2690, -97.7538 30.2588, -97.7420 30.2482, -97.7280 30.2568, -97.7212 30.2690))"
    EOF
    ```

### Redis Insight

1. [Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)에서 데이터베이스에 연결하고 **Workbench**를 엽니다.
2. **Redis Insight** 탭의 명령을 편집기에 붙여 넣고 실행합니다.
3. 데모에서 쿼리를 복사하여 Workbench에 붙여 넣고 실행합니다. Workbench는 데모와 같은 결과를 반환하지만, `redis-cli`가 출력하는 형식 대신 표로 배치할 수 있습니다.

### redis-cli

1. **redis-cli** 탭의 명령을 터미널에 붙여 넣고 `<host>`와 `<port>`를 자신의 데이터베이스 값으로 바꿉니다. 데이터베이스에 사용자 이름과 비밀번호가 필요하면 포트 뒤에 `--user <username> --pass <password>`를 추가하세요.
2. 명령을 실행합니다. 31개의 설정 명령을 한꺼번에 로드합니다.
3. `redis-cli -h <host> -p <port>`로 연결하고(1단계에서 `--user <username> --pass <password>`를 사용했다면 추가), 데모에서 쿼리를 복사하여 실행합니다. 응답은 데모의 **The output**과 같습니다.

### 정리하기

샘플 데이터와 인덱스를 제거하려면 다음 명령을 실행하세요.

```text
FT.DROPINDEX idx:places
FT.DROPINDEX idx:restaurants DD
FT.DROPINDEX idx:orders DD
```

`DD`는 인덱스와 함께 인덱스의 해시를 삭제합니다. `idx:places`는 `idx:restaurants`와 같은 식당 해시를 다루므로 먼저 `DD` 없이 삭제하세요.
