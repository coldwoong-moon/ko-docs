<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/vector-search/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 검색과 하이브리드 검색

벡터 임베딩으로 의미를 검색하고, FT.SEARCH로 KNN 쿼리를 실행하고, FT.HYBRID로 키워드와 의미적 유사도를 결합합니다.

이 페이지는 [Redis Search 튜토리얼](index.md)의 마지막 단계입니다. 지금까지 다룬 모든 것, 즉 [카탈로그](data-modeling.md), [인덱스](indexing.md), [검색](search.md) 구문을 바탕으로 합니다.

!!! note "버전 요구 사항"

    하이브리드 검색 절에서는 Redis 8.8 이상이 필요한 [FT.HYBRID](https://redis.io/docs/latest/commands/ft.hybrid/)를 사용합니다. `FT.SEARCH`를 사용한 벡터 검색은 Redis Search가 있는 이전 버전에서도 동작합니다.

지금까지는 제품에 담긴 단어와 필드의 정확한 값으로 제품을 일치시켰습니다. 하지만 "*달리면서 음악을 들을 만한 것*"을 찾는 구매자는 *headphones*나 *earbuds*라는 단어를 쓰지 않을 것이고, 키워드 검색은 이런 제품을 놓칩니다. **벡터 검색**은 정확한 단어가 아니라 *의미*로 일치시켜 이 문제를 해결합니다.

!!! note "어떤 클라이언트 라이브러리를 사용할까요?"

    이 튜토리얼에서는 `redis-cli`와 핵심 Redis 명령으로 벡터 검색을 수행하고, Python용으로는 `redis-py`를 보여 줍니다. 더 높은 수준의 Python 경험을 원한다면 [RedisVL](https://redis.io/docs/latest/develop/clients/redis-vl/)이 벡터 워크플로를 위해 만들어진 클라이언트 라이브러리입니다. 다른 클라이언트 라이브러리의 벡터 검색 예제도 있습니다.

    - [`redis-py`(Python)](../../clients/redis-py/vecsearch.md)
    - [`NRedisStack`(C#/.NET)](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/vecsearch/)
    - [`node-redis`(JavaScript/Node.js)](https://redis.io/docs/latest/develop/clients/nodejs/vecsearch/)
    - [`jedis`(Java)](https://redis.io/docs/latest/develop/clients/jedis/vecsearch/)
    - [`go-redis`(Go)](https://redis.io/docs/latest/develop/clients/go/vecsearch/)

## 벡터 검색의 작동 방식

머신 러닝 **임베딩 모델**은 텍스트를 그 의미를 담은 숫자 목록인 **벡터**로 바꿉니다. 의미가 비슷한 텍스트는 공간에서 서로 가까운 벡터를 만듭니다. 의미로 검색하려면 다음과 같이 합니다.

1. 제품마다 임베딩을 생성하고(여기서는 설명에서 생성) 문서에 저장합니다.
2. Redis가 임베딩을 검색할 수 있도록 인덱스에 `VECTOR` 필드를 추가합니다.
3. 쿼리할 때 검색 구문을 임베딩하고, 벡터가 가장 가까운 제품을 Redis에 요청합니다.

"가장 가까운" 정도는 **거리 지표(distance metric)**로 측정합니다. 이 튜토리얼에서는 코사인 거리를 사용하며, 거리가 작을수록 더 비슷합니다.

## 임베딩 생성하고 저장하기

임베딩은 모델에서 나오므로 이 단계에서는 `redis-cli`가 아니라 클라이언트 라이브러리를 사용합니다. 아래 예제는 Python [SentenceTransformers](https://www.sbert.net/) 프레임워크로 각 제품 설명을 임베딩하고 결과를 문서의 `$.embedding` 아래에 저장합니다. 여기서 사용한 모델은 768차원 벡터를 만듭니다.

```python
from redis import Redis
from sentence_transformers import SentenceTransformer

r = Redis(host="localhost", port=6379, decode_responses=True)
embedder = SentenceTransformer("msmarco-distilbert-base-v4")  # 768-dimensional vectors

# Embed each product's description and store it on the document.
for key in r.scan_iter(match="product:*"):
    description = r.json().get(key, "$.description")[0]
    embedding = embedder.encode(description).astype("float32").tolist()
    r.json().set(key, "$.embedding", embedding)
```

Redis는 해시나 JSON 문서에 벡터를 저장할 수 있습니다. 이 튜토리얼에서는 JSON을 사용하므로 각 임베딩을 숫자의 JSON 배열로 저장하며, 이제 모든 제품에 다른 속성과 함께 `embedding` 필드가 있습니다.

## 인덱스에 벡터 필드 추가하기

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

앞에서 만든 인덱스는 새 `embedding` 필드를 알지 못합니다. `VECTOR` 필드를 포함하도록 인덱스를 다시 만드세요. 인덱스를 삭제해도 문서는 삭제되지 않으며, 방금 저장한 임베딩은 새 인덱스가 만들어지자마자 인덱싱됩니다.

=== "redis-cli"

    ```text
    > FT.DROPINDEX idx:catalog
    OK
    > FT.CREATE idx:catalog ON JSON PREFIX 1 product: SCHEMA $.name AS name TEXT $.brand AS brand TAG SORTABLE $.category AS category TAG $.description AS description TEXT $.price AS price NUMERIC SORTABLE $.rating AS rating NUMERIC SORTABLE $.features[*] AS features TAG $.embedding AS embedding VECTOR FLAT 6 TYPE FLOAT32 DIM 768 DISTANCE_METRIC COSINE
    OK
    ```

=== "Python"

    ```python
    r.ft("idx:catalog").dropindex()
    schema = (
        TextField("$.name", as_name="name"),
        TagField("$.brand", as_name="brand", sortable=True),
        TagField("$.category", as_name="category"),
        TextField("$.description", as_name="description"),
        NumericField("$.price", as_name="price", sortable=True),
        NumericField("$.rating", as_name="rating", sortable=True),
        TagField("$.features[*]", as_name="features"),
        VectorField(
            "$.embedding",
            "FLAT",
            {"TYPE": "FLOAT32", "DIM": 768, "DISTANCE_METRIC": "COSINE"},
            as_name="embedding",
        ),
    )
    index = r.ft("idx:catalog")
    index.create_index(
        schema,
        definition=IndexDefinition(prefix=["product:"], index_type=IndexType.JSON),
    )
    ```

기초: 임베딩을 검색할 수 있도록 VECTOR 필드가 있는 인덱스 다시 만들기

벡터 필드 정의는 다음과 같이 읽습니다. `$.embedding`을 `FLAT` 알고리즘을 사용하는 `VECTOR` 필드로 인덱싱하고, 뒤에 `6`개의 속성, 즉 `TYPE FLOAT32`, `DIM 768`(모델의 차원), `DISTANCE_METRIC COSINE`이 옵니다. `FLAT`은 정확한 검색을 수행하며 작은 데이터셋에 좋은 기본값입니다. 큰 데이터셋에는 `HNSW`를 선택합니다. 모든 옵션은 [벡터 검색 개념](../../ai/search-and-query/vectors/index.md) 페이지를 참고하세요.

## K-최근접 이웃(KNN)

KNN 쿼리는 임베딩이 쿼리 벡터에 가장 가까운 제품 `k`개를 요청합니다. *같은* 모델로 검색 구문을 임베딩한 다음 결과 벡터를 `FT.SEARCH`에 전달합니다.

```
FT.SEARCH idx:catalog "(*)=>[KNN 3 @embedding $query_vector AS score]" PARAMS 2 query_vector "\x9a\x99\x19\x3f..." SORTBY score ASC RETURN 2 score name DIALECT 2
```

각 부분의 역할은 다음과 같습니다.

- **`(*)`**는 벡터 검색 *전에* 실행되는 사전 필터입니다. `(*)`는 "모든 제품을 고려하라"는 뜻입니다. 여기에 어떤 쿼리든 넣어 후보를 제한할 수 있습니다(다음에 보여 줍니다).
- **`=>[KNN 3 @embedding $query_vector AS score]`**는 `embedding` 필드에서 최근접 이웃 3개를 요청하고 각 결과의 거리에 `score`라는 이름을 붙입니다.
- **`PARAMS 2 query_vector "..."`**는 쿼리 벡터의 바이너리 값을 제공합니다. `2`는 매개변수 이름과 값, 두 개의 인수가 뒤따른다는 뜻입니다.
- **`SORTBY score ASC`**는 가까운 순으로 결과를 정렬하고, **`DIALECT 2`**는 벡터 검색에 필요한 쿼리 방언을 선택합니다.

!!! note "참고"

    쿼리 벡터의 바이너리 값은 길기 때문에 위 예제에서는 줄여서 표시했습니다. 실제 애플리케이션에서는 위의 [임베딩 단계](#generate-and-store-embeddings)에서처럼 클라이언트 라이브러리가 모델의 출력에서 값을 만들어 줍니다.

"*야외용 휴대용 음악*" 같은 구문에 대해 이 쿼리는 설명의 의미가 가장 가까운 제품을 반환합니다. 휴대용 스피커와 이어버드는 쿼리와 공유하는 특정 키워드가 없어도 높은 순위에 오릅니다.

### 후보 사전 필터링하기

사전 필터는 벡터 검색이 이미 아는 필터링과 만나는 지점입니다. `(*)`를 아무 `FT.SEARCH` 쿼리로 바꾸면 *부분 집합 안에서* 비슷한 제품을 검색합니다. 다음은 **Audio 제품 중에서만** 가장 가까운 제품 3개를 찾습니다.

```
FT.SEARCH idx:catalog "(@category:{Audio})=>[KNN 3 @embedding $query_vector AS score]" PARAMS 2 query_vector "\x9a\x99\x19\x3f..." SORTBY score ASC RETURN 2 score name DIALECT 2
```

## 하이브리드 검색

키워드 검색과 벡터 검색에는 각각 장점이 있습니다. 키워드 검색은 사용자가 정확한 용어를 알 때 정밀하고, 벡터 검색은 원하는 것을 자신의 말로 설명할 때 너그럽습니다. **하이브리드 검색**은 둘을 동시에 실행하고 결과를 융합해 각각의 장점을 모두 제공합니다.

[FT.HYBRID](https://redis.io/docs/latest/commands/ft.hybrid/) 명령은 `SEARCH` 절(`FT.SEARCH`와 똑같은 전문 검색 쿼리)과 `VSIM` 절(벡터 유사도 쿼리)을 받아 순위를 결합합니다. 다음은 키워드 *wireless*를 검색하는 동시에 쿼리 벡터(여기서는 "*wireless headphones for listening to music*"의 임베딩)와 의미적으로 비슷한 제품을 검색합니다.

```
FT.HYBRID idx:catalog SEARCH "wireless" VSIM @embedding $query_vector KNN 2 K 5 LOAD 1 @name PARAMS 2 query_vector "\x9a\x99\x19\x3f..."
```

KNN 예제와 마찬가지로 위에서도 쿼리 벡터의 바이너리 값을 줄였습니다. 클라이언트 라이브러리가 모델의 출력에서 값을 만듭니다.

결과에는 두 순위가 섞입니다. *wireless*를 문자 그대로 언급하는 제품과 쿼리 벡터에 의미가 가장 가까운 제품입니다. 이 쿼리에서는 키워드와 의미를 모두 만족하는 무선 헤드폰과 이어버드가 맨 위에 오르고, 다른 무선 제품과 휴대용 스피커처럼 의미가 가장 가까운 항목이 그 뒤를 잇습니다.

기본적으로 `FT.HYBRID`는 상호 순위 융합(Reciprocal Rank Fusion)이라는 방법으로 두 순위를 융합합니다. `COMBINE` 절로 균형을 조정할 수 있고, 집계에서처럼 `FILTER`, `LOAD`, `APPLY`, `SORTBY` 단계를 추가할 수 있습니다. 전체 구문은 [FT.HYBRID](https://redis.io/docs/latest/commands/ft.hybrid/) 레퍼런스를 참고하세요.

!!! note "Redis Insight에서 해 보기"

    [Redis Insight 검색 작업 공간](https://redis.io/docs/latest/develop/tools/insight/search-workspace/)은 바로 이런 작업을 위해 만들어졌습니다. 시작 화면에서 전문 검색, 벡터 검색, 하이브리드 검색을 소개하고, 준비된 벡터 데이터셋을 로드할 수 있으며, 편집기가 벡터 매개변수를 대신 처리합니다. 바이너리 블롭을 `redis-cli`에 붙여 넣는 것보다 훨씬 친근하게 벡터 쿼리와 하이브리드 쿼리를 실험할 수 있습니다.

## 배운 내용

축하합니다. 빈 데이터베이스에서 시작해 하이브리드 시맨틱 검색을 실행하는 데까지 왔습니다. 그 과정에서 다음을 했습니다.

1. 레코드를 JSON 문서로 모델링하고 해시가 더 잘 맞는 경우를 배웠습니다.
2. 인덱스를 만들고 `TEXT`, `TAG`, `NUMERIC` 필드 타입을 골랐습니다.
3. `FT.SEARCH`로 검색하고 필터링하고 프로젝션했습니다.
4. `FT.AGGREGATE`로 데이터를 그룹화하고 요약했습니다.
5. 벡터 KNN으로 의미를 검색하고 `FT.HYBRID`로 키워드와 결합했습니다.

## 다음에 볼 내용

- **쿼리 더 깊이 알아보기**: [쿼리 문서](../../ai/search-and-query/query/index.md)에서 퍼지 매칭, 지리 공간 쿼리, 점수 매기기 등을 다룹니다.
- **벡터 튜닝하기**: [벡터 검색 개념](../../ai/search-and-query/vectors/index.md)에서 `FLAT`과 `HNSW` 인덱스 타입, 벡터 범위 쿼리, 둘 중 하나를 선택하는 방법을 설명합니다.
- **벡터 전용 Python 라이브러리 사용하기**: [RedisVL](https://redis.io/docs/latest/develop/clients/redis-vl/)은 Redis에서 벡터 검색과 AI 애플리케이션을 만들기 위한 더 높은 수준의 API를 제공합니다.
- **AI 애플리케이션 만들기**: [RAG 빠른 시작](../rag.md)과 [AI를 위한 Redis](../../ai/index.md)에서 Redis가 검색 증강 생성을 어떻게 뒷받침하는지 볼 수 있습니다.
- **함께 보기**: 전체 검색 인덱스 없이 독립적인 유사도 검색이 필요하다면 Redis는 [벡터 집합](../../data-types/vector-sets/index.md) 데이터 타입도 제공합니다.
