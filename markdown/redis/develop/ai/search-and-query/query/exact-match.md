<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/exact-match/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 정확한 일치 쿼리

간단한 정확한 일치 쿼리 수행하기

정확한 일치 쿼리를 사용하면 필드가 특정 값과 일치하는 모든 문서를 선택할 수 있습니다.

여러 필드 타입에 정확한 일치 쿼리를 사용할 수 있습니다. 쿼리 구문은 타입에 따라 다릅니다.

이 문서의 예제에서는 다음 필드가 있는 스키마를 사용합니다.

| 필드 이름 | 필드 타입 |
| ---------- | ---------- |
| `description`| `TEXT` |
| `condition` | `TAG` |
| `price` | `NUMERIC` |

인덱스를 만들고 데모 데이터를 로드하는 방법에 대한 자세한 내용은 [빠른 시작 안내](../../../get-started/search-tutorial/index.md)에서 볼 수 있습니다.

## 숫자 필드

숫자 필드에 정확한 일치 쿼리를 수행하려면 시작 값과 끝 값이 같은 범위 쿼리를 구성해야 합니다.

```
FT.SEARCH index "@field:[value value]"

or

FT.SEARCH index "@field:[value]" DIALECT 2 # requires v2.10

or

FT.SEARCH index "@field==value" DIALECT 2 # requires v2.10
```

[범위 쿼리 문서](range.md)에서 설명한 대로 `FILTER` 인수를 사용할 수도 있습니다.

```
FT.SEARCH index "*" FILTER field start end
```

다음 예제는 가격이 정확히 270 USD인 자전거를 쿼리하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@price:[270 270]"
    1) (integer) 1
    2) "bicycle:0"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, ...

    > FT.SEARCH idx:bicycle "@price:[270]" # requires v2.10
    1) (integer) 1
    2) "bicycle:0"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, ...

    > FT.SEARCH idx:bicycle "@price==270" # requires v2.10
    1) (integer) 1
    2) "bicycle:0"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, ...

    > FT.SEARCH idx:bicycle "*" FILTER price 270 270
    1) (integer) 1
    2) "bicycle:0"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, ...
    ```

=== "Python"

    ```python
    res = index.search(Query("@price:[270 270]"))
    print(res.total)
    # >>> 1

    try:
        res = index.search(Query("@price:[270]")) # not yet supported in redis-py
        print(res.total)
        # >>> 1
        assert res.total == 1
    except Exception:
        print("'@price:[270]' syntax not yet supported.")

    try:
        res = index.search(Query("@price==270")) # not yet supported in redis-py
        print(res.total)
        # >>> 1
        assert res.total == 1
    except Exception:
        print("'@price==270' syntax not yet supported.")

    query = Query("*").add_filter(NumericFilter("price", 270, 270))
    res = index.search(query)
    print(res.total)
    # >>> 1
    ```

기초: 특정 숫자 값을 가진 문서를 찾아야 할 때 범위 구문이나 동등 연산자를 사용하여 숫자 필드를 정확한 일치로 쿼리하기

## 태그 필드

태그는 "new"나 "Los Angeles" 같은 짧은 텍스트 시퀀스입니다.

!!! note "중요"

    짧은 텍스트를 쿼리해야 한다면 전문 쿼리 대신 태그 쿼리를 사용하세요. 태그 필드는 인덱스 항목을 저장할 때 공간 효율이 더 높고, 정확한 일치 쿼리의 복잡도가 더 낮아지는 경우가 많습니다.

단일 태그에 대한 태그 쿼리는 다음과 같이 구성할 수 있습니다.

```
FT.SEARCH index "@field:{tag}"
```

!!! note "참고"

    태그 쿼리에는 중괄호가 필수입니다.

다음의 짧은 예제는 새 자전거를 쿼리하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@condition:{new}"
     1) (integer) 5
     2) "bicycle:0"
     3) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, -73.9510 40.7578, -73.9510 40.6678, -74.0610 40.6678, -74.0610 40.7578))\",\"store_location\":\"-74.0060,40.7128\",\"brand\":\"Velorim\",\"model\":\"Jigger\",\"price\":270,\"description\":\"Small and powerful, the Jigger is the best ride for the smallest of tikes! This is the tiniest kids\xe2\x80\x99 pedal bike on the market available without a coaster brake, the Jigger is the vehicle of choice for the rare tenacious little rider raring to go.\",\"condition\":\"new\"}"
     4) "bicycle:5"
     5) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((-0.1778 51.5524, 0.0822 51.5524, 0.0822 51.4024, -0.1778 51.4024, -0.1778 51.5524))\",\"store_location\":\"-0.1278,51.5074\",\"brand\":\"Breakout\",\"model\":\"XBN 2.1 Alloy\",\"price\":810,\"description\":\"The XBN 2.1 Alloy is our entry-level road bike \xe2\x80\x93 but that\xe2\x80\x99s not to say that it\xe2\x80\x99s a basic machine. With an internal weld aluminium frame, a full carbon fork, and the slick-shifting Claris gears from Shimano\xe2\x80\x99s, this is a bike which doesn\xe2\x80\x99t break the bank and delivers craved performance.\",\"condition\":\"new\"}"
     6) "bicycle:6"
     7) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((2.1767 48.9016, 2.5267 48.9016, 2.5267 48.5516, 2.1767 48.5516, 2.1767 48.9016))\",\"store_location\":\"2.3522,48.8566\",\"brand\":\"ScramBikes\",\"model\":\"WattBike\",\"price\":2300,\"description\":\"The WattBike is the best e-bike for people who still feel young at heart. It has a Bafang 1000W mid-drive system and a 48V 17.5AH Samsung Lithium-Ion battery, allowing you to ride for more than 60 miles on one charge. It\xe2\x80\x99s great for tackling hilly terrain or if you just fancy a more leisurely ride. With three working modes, you can choose between E-bike, assisted bicycle, and normal bike modes.\",\"condition\":\"new\"}"
     8) "bicycle:7"
     9) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((13.3260 52.5700, 13.6550 52.5700, 13.6550 52.2700, 13.3260 52.2700, 13.3260 52.5700))\",\"store_location\":\"13.4050,52.5200\",\"brand\":\"Peaknetic\",\"model\":\"Secto\",\"price\":430,\"description\":\"If you struggle with stiff fingers or a kinked neck or back after a few minutes on the road, this lightweight, aluminum bike alleviates those issues and allows you to enjoy the ride. From the ergonomic grips to the lumbar-supporting seat position, the Roll Low-Entry offers incredible comfort. The rear-inclined seat tube facilitates stability by allowing you to put a foot on the ground to balance at a stop, and the low step-over frame makes it accessible for all ability and mobility levels. The saddle is very soft, with a wide back to support your hip joints and a cutout in the center to redistribute that pressure. Rim brakes deliver satisfactory braking control, and the wide tires provide a smooth, stable ride on paved roads and gravel. Rack and fender mounts facilitate setting up the Roll Low-Entry as your preferred commuter, and the BMX-like handlebar offers space for mounting a flashlight, bell, or phone holder.\",\"condition\":\"new\"}"
    10) "bicycle:8"
    11) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((1.9450 41.4301, 2.4018 41.4301, 2.4018 41.1987, 1.9450 41.1987, 1.9450 41.4301))\",\"store_location\":\"2.1734, 41.3851\",\"brand\":\"nHill\",\"model\":\"Summit\",\"price\":1200,\"description\":\"This budget mountain bike from nHill performs well both on bike paths and on the trail. The fork with 100mm of travel absorbs rough terrain. Fat Kenda Booster tires give you grip in corners and on wet trails. The Shimano Tourney drivetrain offered enough gears for finding a comfortable pace to ride uphill, and the Tektro hydraulic disc brakes break smoothly. Whether you want an affordable bike that you can take to work, but also take trail in mountains on the weekends or you\xe2\x80\x99re just after a stable, comfortable ride for the bike path, the Summit gives a good value for money.\",\"condition\":\"new\"}"
    ```

=== "Python"

    ```python
    res = index.search(Query("@condition:{new}"))
    print(res.total)
    # >>> 5
    ```

기초: 특정 범주형 값을 가진 문서를 찾아야 할 때 중괄호 구문을 사용하여 태그 필드를 정확한 일치로 쿼리하기

특수 문자가 포함된 태그를 사용하는 정확한 일치 쿼리에는 큰따옴표와 [DIALECT 2](../advanced-concepts/dialects.md#dialect-2)를 사용하세요. v2.10부터 큰따옴표로 묶은 태그를 사용하는 쿼리에서 이스케이프해야 하는 문자는 큰따옴표 문자뿐입니다. 다음은 특수 문자가 포함된 태그를 큰따옴표로 묶어 사용하는 예제입니다.

=== "redis-cli"

    ```text
    > FT.CREATE idx:email ON JSON PREFIX 1 key: SCHEMA $.email AS email TAG
    OK
    > JSON.SET key:1 $ '{"email": "test@redis.com"}'
    OK
    > FT.SEARCH idx:email '@email:{"test@redis.com"}' DIALECT 2
    1) (integer) 1
    2) "key:1"
    3) 1) "$"
       2) "{\"email\":\"test@redis.com\"}"
    ```

=== "Python"

    ```python
    schema = (
        TagField("$.email", as_name="email")
    )

    idx_email = r.ft("idx:email")
    idx_email.create_index(
        schema,
        definition=IndexDefinition(prefix=["key:"], index_type=IndexType.JSON),
    )
    r.json().set('key:1', Path.root_path(), '{"email": "test@redis.com"}')

    try:
        res = idx_email.search(Query("test@redis.com").dialect(2))
        print(res)
    except Exception:
        print("'test@redis.com' syntax not yet supported.")
    ```

태그 필드: 기호나 공백이 포함된 태그를 일치시켜야 할 때 큰따옴표 구문과 DIALECT 2를 사용하여 특수 문자가 있는 태그 필드 쿼리하기

## 전문 필드

전문 쿼리에 대한 자세한 설명은 [전문 쿼리 문서](full-text.md)에서 볼 수 있습니다. 텍스트 필드 안에서 구문의 정확한 일치를 쿼리할 수도 있습니다.

```
FT.SEARCH index "@field:\"phrase\""
```

!!! note "중요"

    정확한 일치 쿼리에서는 구문을 이스케이프한 큰따옴표로 감싸야 합니다.

    [불용어](../advanced-concepts/stopwords.md)로 시작하는 구문은 사용할 수 없습니다.

다음은 설명에 정확히 'rough terrain'이라는 텍스트가 포함된 모든 자전거를 찾는 예제입니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@description:\"rough terrain\""
    1) (integer) 1
    2) "bicycle:8"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((1.9450 41.4301, 2.4018 41.4301, 2.4018 41.1987, 1.9450 41.1987, 1.9450 41.4301))\",\"store_location\":\"2.1734, 41.3851\",\"brand\":\"nHill\",\"model\":\"Summit\",\"price\":1200,\"description\":\"This budget mountain bike from nHill performs well both on bike paths and on the trail. The fork with 100mm of travel absorbs rough terrain. Fat Kenda Booster tires give you grip in corners and on wet trails. The Shimano Tourney drivetrain offered enough gears for finding a comfortable pace to ride uphill, and the Tektro hydraulic disc brakes break smoothly. Whether you want an affordable bike that you can take to work, but also take trail in mountains on the weekends or you\xe2\x80\x99re just after a stable, comfortable ride for the bike path, the Summit gives a good value for money.\",\"condition\":\"new\"}"
    ```

=== "Python"

    ```python
    res = index.search(Query("@description:\"rough terrain\""))
    print(res.total)
    # >>> 1 (Result{1 total, docs: [Document {'id': 'bicycle:8'...)
    ```

텍스트 필드: 여러 단어로 된 특정 구문이 포함된 문서를 찾아야 할 때 이스케이프한 큰따옴표를 사용하여 텍스트 필드를 정확한 구문 일치로 쿼리하기
