<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/range/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 범위 쿼리

숫자 범위 쿼리 수행하기

숫자 필드에 대한 범위 쿼리는 주어진 시작 값과 끝 값 사이에 있는 값을 반환합니다.

```
FT.SEARCH index "@field:[start end]"
```

`FILTER` 인수를 사용할 수도 있지만, 쿼리 문자열(예: `*`)을 평가한 후에 필터를 적용하므로 쿼리 실행 계획이 다르다는 점을 알아 두어야 합니다.

```
FT.SEARCH index "*" FILTER field start end
```

## 시작 값과 끝 값

시작 값과 끝 값은 기본적으로 범위에 포함되지만, 값 앞에 `(`를 붙여 범위에서 제외할 수 있습니다.

`-inf`, `inf`, `+inf`는 열린 범위를 정의할 수 있는 유효한 값입니다.

## 결과 집합

열린 범위 쿼리는 큰 결과 집합을 만들 수 있습니다.

기본적으로 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)는 처음 10개의 결과만 반환합니다. `LIMIT` 인수를 사용하면 결과 집합을 스크롤할 수 있습니다. `SORTBY` 인수는 결과 집합의 문서가 지정한 순서로 반환되도록 보장합니다.

```
FT.SEARCH index "@field:[start end]" SORTBY field LIMIT page_start page_end
```

`LIMIT`과 `SORTBY` 사용에 대한 자세한 내용은 [`FT.SEARCH` 명령 레퍼런스](https://redis.io/docs/latest/commands/ft.search/)에서 볼 수 있습니다.

## 예제

이 절의 예제에서는 다음 필드가 있는 스키마를 사용합니다.

| 필드 이름 | 필드 타입 |
| ---------- | ---------- |
| `price` | `NUMERIC` |

다음 쿼리는 가격이 500 USD 이상 1000 USD 이하(`500 <= price <= 1000`)인 자전거를 찾습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@price:[500 1000]"
    1) (integer) 3
    2) "bicycle:2"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-87.6848 41.9331, -87.5748 41.9331, -87.5748 41.8231, -87.6848 41.8231, -87.6848 41.9331))\",\"store_location\":\"-87.6298,41.8781\",\"brand\":\"Nord\",\"model\":\"Chook air 5\",\"price\":815,\"description\":\"The Chook Air 5  gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. The lower  top tube makes it easy to mount and dismount in any situation, giving your kids greater safety on the trails.\",\"condition\":\"used\"}"
    4) "bicycle:5"
    5) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-0.1778 51.5524, 0.0822 51.5524, 0.0822 51.4024, -0.1778 51.4024, -0.1778 51.5524))\",\"store_location\":\"-0.1278,51.5074\",\"brand\":\"Breakout\",\"model\":\"XBN 2.1 Alloy\",\"price\":810,\"description\":\"The XBN 2.1 Alloy is our entry-level road bike \xe2\x80\x93 but that\xe2\x80\x99s not to say that it\xe2\x80\x99s a basic machine. With an internal weld aluminium frame, a full carbon fork, and the slick-shifting Claris gears from Shimano\xe2\x80\x99s, this is a bike which doesn\xe2\x80\x99t break the bank and delivers craved performance.\",\"condition\":\"new\"}"
    6) "bicycle:9"
    7) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((12.4464 42.1028, 12.5464 42.1028, 12.5464 41.7028, 12.4464 41.7028, 12.4464 42.1028))\",\"store_location\":\"12.4964,41.9028\",\"model\":\"ThrillCycle\",\"brand\":\"BikeShind\",\"price\":815,\"description\":\"An artsy,  retro-inspired bicycle that\xe2\x80\x99s as functional as it is pretty: The ThrillCycle steel frame offers a smooth ride. A 9-speed drivetrain has enough gears for coasting in the city, but we wouldn\xe2\x80\x99t suggest taking it to the mountains. Fenders protect you from mud, and a rear basket lets you transport groceries, flowers and books. The ThrillCycle comes with a limited lifetime warranty, so this little guy will last you long past graduation.\",\"condition\":\"refurbished\"}"
    ```

=== "Python"

    ```python
    res = index.search(Query("@price:[500 1000]"))
    print(res.total)
    # >>> 3
    ```

기초: 두 경계 사이의 값을 가진 문서를 찾아야 할 때 양 끝을 포함하는 범위 구문으로 숫자 필드 쿼리하기

이는 의미상 다음과 같습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "*" FILTER price 500 1000
    1) (integer) 3
    2) "bicycle:2"
    3) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-87.6848 41.9331, -87.5748 41.9331, -87.5748 41.8231, -87.6848 41.8231, -87.6848 41.9331))\",\"store_location\":\"-87.6298,41.8781\",\"brand\":\"Nord\",\"model\":\"Chook air 5\",\"price\":815,\"description\":\"The Chook Air 5  gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. The lower  top tube makes it easy to mount and dismount in any situation, giving your kids greater safety on the trails.\",\"condition\":\"used\"}"
    4) "bicycle:5"
    5) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((-0.1778 51.5524, 0.0822 51.5524, 0.0822 51.4024, -0.1778 51.4024, -0.1778 51.5524))\",\"store_location\":\"-0.1278,51.5074\",\"brand\":\"Breakout\",\"model\":\"XBN 2.1 Alloy\",\"price\":810,\"description\":\"The XBN 2.1 Alloy is our entry-level road bike \xe2\x80\x93 but that\xe2\x80\x99s not to say that it\xe2\x80\x99s a basic machine. With an internal weld aluminium frame, a full carbon fork, and the slick-shifting Claris gears from Shimano\xe2\x80\x99s, this is a bike which doesn\xe2\x80\x99t break the bank and delivers craved performance.\",\"condition\":\"new\"}"
    6) "bicycle:9"
    7) 1) "$"
       2) "{\"pickup_zone\":\"POLYGON((12.4464 42.1028, 12.5464 42.1028, 12.5464 41.7028, 12.4464 41.7028, 12.4464 42.1028))\",\"store_location\":\"12.4964,41.9028\",\"model\":\"ThrillCycle\",\"brand\":\"BikeShind\",\"price\":815,\"description\":\"An artsy,  retro-inspired bicycle that\xe2\x80\x99s as functional as it is pretty: The ThrillCycle steel frame offers a smooth ride. A 9-speed drivetrain has enough gears for coasting in the city, but we wouldn\xe2\x80\x99t suggest taking it to the mountains. Fenders protect you from mud, and a rear basket lets you transport groceries, flowers and books. The ThrillCycle comes with a limited lifetime warranty, so this little guy will last you long past graduation.\",\"condition\":\"refurbished\"}"
    ```

=== "Python"

    ```python
    query = Query("*").add_filter(NumericFilter("price", 500, 1000))
    res = index.search(query)
    print(res.total)
    # >>> 3
    ```

기초: 쿼리 실행 의미가 다른 범위 쿼리의 대체 구문이 필요할 때 FILTER 절을 사용하여 숫자 필드 쿼리하기

가격이 1000 USD보다 큰(`price > 1000`) 자전거는 다음과 같이 찾을 수 있습니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@price:[(1000 +inf]"
     1) (integer) 5
     2) "bicycle:1"
     3) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((-118.2887 34.0972, -118.1987 34.0972, -118.1987 33.9872, -118.2887 33.9872, -118.2887 34.0972))\",\"store_location\":\"-118.2437,34.0522\",\"brand\":\"Bicyk\",\"model\":\"Hillcraft\",\"price\":1200,\"description\":\"Kids want to ride with as little weight as possible. Especially on an incline! They may be at the age when a 27.5\\\" wheel bike is just too clumsy coming off a 24\\\" bike. The Hillcraft 26 is just the solution they need!\",\"condition\":\"used\"}"
     4) "bicycle:4"
     5) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((-122.4644 37.8199, -122.3544 37.8199, -122.3544 37.7099, -122.4644 37.7099, -122.4644 37.8199))\",\"store_location\":\"-122.4194,37.7749\",\"brand\":\"Noka Bikes\",\"model\":\"Kahuna\",\"price\":3200,\"description\":\"Whether you want to try your hand at XC racing or are looking for a lively trail bike that's just as inspiring on the climbs as it is over rougher ground, the Wilder is one heck of a bike built specifically for short women. Both the frames and components have been tweaked to include a women\xe2\x80\x99s saddle, different bars and unique colourway.\",\"condition\":\"used\"}"
     6) "bicycle:3"
     7) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((-80.2433 25.8067, -80.1333 25.8067, -80.1333 25.6967, -80.2433 25.6967, -80.2433 25.8067))\",\"store_location\":\"-80.1918,25.7617\",\"brand\":\"Eva\",\"model\":\"Eva 291\",\"price\":3400,\"description\":\"The sister company to Nord, Eva launched in 2005 as the first and only women-dedicated bicycle brand. Designed by women for women, allEva bikes are optimized for the feminine physique using analytics from a body metrics database. If you like 29ers, try the Eva 291. It\xe2\x80\x99s a brand new bike for 2022.. This full-suspension, cross-country ride has been designed for velocity. The 291 has 100mm of front and rear travel, a superlight aluminum frame and fast-rolling 29-inch wheels. Yippee!\",\"condition\":\"used\"}"
     8) "bicycle:6"
     9) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((2.1767 48.9016, 2.5267 48.9016, 2.5267 48.5516, 2.1767 48.5516, 2.1767 48.9016))\",\"store_location\":\"2.3522,48.8566\",\"brand\":\"ScramBikes\",\"model\":\"WattBike\",\"price\":2300,\"description\":\"The WattBike is the best e-bike for people who still feel young at heart. It has a Bafang 1000W mid-drive system and a 48V 17.5AH Samsung Lithium-Ion battery, allowing you to ride for more than 60 miles on one charge. It\xe2\x80\x99s great for tackling hilly terrain or if you just fancy a more leisurely ride. With three working modes, you can choose between E-bike, assisted bicycle, and normal bike modes.\",\"condition\":\"new\"}"
    10) "bicycle:8"
    11) 1) "$"
        2) "{\"pickup_zone\":\"POLYGON((1.9450 41.4301, 2.4018 41.4301, 2.4018 41.1987, 1.9450 41.1987, 1.9450 41.4301))\",\"store_location\":\"2.1734, 41.3851\",\"brand\":\"nHill\",\"model\":\"Summit\",\"price\":1200,\"description\":\"This budget mountain bike from nHill performs well both on bike paths and on the trail. The fork with 100mm of travel absorbs rough terrain. Fat Kenda Booster tires give you grip in corners and on wet trails. The Shimano Tourney drivetrain offered enough gears for finding a comfortable pace to ride uphill, and the Tektro hydraulic disc brakes break smoothly. Whether you want an affordable bike that you can take to work, but also take trail in mountains on the weekends or you\xe2\x80\x99re just after a stable, comfortable ride for the bike path, the Summit gives a good value for money.\",\"condition\":\"new\"}"
    ```

=== "Python"

    ```python
    query = Query("*").add_filter(NumericFilter("price", "(1000", "+inf"))
    res = index.search(query)
    print(res.total)
    # >>> 5
    ```

열린 범위: 임곗값보다 크거나 작은 문서를 찾아야 할 때 무한대 표기와 배타적 경계를 사용하여 열린 범위로 숫자 필드 쿼리하기

아래 예제는 가장 싼 자전거 다섯 대를 반환하여 가격이 2000 USD 이하(`price <= 2000`)인 자전거를 반환합니다.

=== "redis-cli"

    ```text
    > FT.SEARCH idx:bicycle "@price:[-inf 2000]" SORTBY price LIMIT 0 5
     1) (integer) 7
     2) "bicycle:0"
     3) 1) "price"
        2) "270"
        3) "$"
        4) "{\"pickup_zone\":\"POLYGON((-74.0610 40.7578, -73.9510 40.7578, -73.9510 40.6678, -74.0610 40.6678, -74.0610 40.7578))\",\"store_location\":\"-74.0060,40.7128\",\"brand\":\"Velorim\",\"model\":\"Jigger\",\"price\":270,\"description\":\"Small and powerful, the Jigger is the best ride for the smallest of tikes! This is the tiniest kids\xe2\x80\x99 pedal bike on the market available without a coaster brake, the Jigger is the vehicle of choice for the rare tenacious little rider raring to go.\",\"condition\":\"new\"}"
     4) "bicycle:7"
     5) 1) "price"
        2) "430"
        3) "$"
        4) "{\"pickup_zone\":\"POLYGON((13.3260 52.5700, 13.6550 52.5700, 13.6550 52.2700, 13.3260 52.2700, 13.3260 52.5700))\",\"store_location\":\"13.4050,52.5200\",\"brand\":\"Peaknetic\",\"model\":\"Secto\",\"price\":430,\"description\":\"If you struggle with stiff fingers or a kinked neck or back after a few minutes on the road, this lightweight, aluminum bike alleviates those issues and allows you to enjoy the ride. From the ergonomic grips to the lumbar-supporting seat position, the Roll Low-Entry offers incredible comfort. The rear-inclined seat tube facilitates stability by allowing you to put a foot on the ground to balance at a stop, and the low step-over frame makes it accessible for all ability and mobility levels. The saddle is very soft, with a wide back to support your hip joints and a cutout in the center to redistribute that pressure. Rim brakes deliver satisfactory braking control, and the wide tires provide a smooth, stable ride on paved roads and gravel. Rack and fender mounts facilitate setting up the Roll Low-Entry as your preferred commuter, and the BMX-like handlebar offers space for mounting a flashlight, bell, or phone holder.\",\"condition\":\"new\"}"
     6) "bicycle:5"
     7) 1) "price"
        2) "810"
        3) "$"
        4) "{\"pickup_zone\":\"POLYGON((-0.1778 51.5524, 0.0822 51.5524, 0.0822 51.4024, -0.1778 51.4024, -0.1778 51.5524))\",\"store_location\":\"-0.1278,51.5074\",\"brand\":\"Breakout\",\"model\":\"XBN 2.1 Alloy\",\"price\":810,\"description\":\"The XBN 2.1 Alloy is our entry-level road bike \xe2\x80\x93 but that\xe2\x80\x99s not to say that it\xe2\x80\x99s a basic machine. With an internal weld aluminium frame, a full carbon fork, and the slick-shifting Claris gears from Shimano\xe2\x80\x99s, this is a bike which doesn\xe2\x80\x99t break the bank and delivers craved performance.\",\"condition\":\"new\"}"
     8) "bicycle:2"
     9) 1) "price"
        2) "815"
        3) "$"
        4) "{\"pickup_zone\":\"POLYGON((-87.6848 41.9331, -87.5748 41.9331, -87.5748 41.8231, -87.6848 41.8231, -87.6848 41.9331))\",\"store_location\":\"-87.6298,41.8781\",\"brand\":\"Nord\",\"model\":\"Chook air 5\",\"price\":815,\"description\":\"The Chook Air 5  gives kids aged six years and older a durable and uberlight mountain bike for their first experience on tracks and easy cruising through forests and fields. The lower  top tube makes it easy to mount and dismount in any situation, giving your kids greater safety on the trails.\",\"condition\":\"used\"}"
    10) "bicycle:9"
    11) 1) "price"
        2) "815"
        3) "$"
        4) "{\"pickup_zone\":\"POLYGON((12.4464 42.1028, 12.5464 42.1028, 12.5464 41.7028, 12.4464 41.7028, 12.4464 42.1028))\",\"store_location\":\"12.4964,41.9028\",\"model\":\"ThrillCycle\",\"brand\":\"BikeShind\",\"price\":815,\"description\":\"An artsy,  retro-inspired bicycle that\xe2\x80\x99s as functional as it is pretty: The ThrillCycle steel frame offers a smooth ride. A 9-speed drivetrain has enough gears for coasting in the city, but we wouldn\xe2\x80\x99t suggest taking it to the mountains. Fenders protect you from mud, and a rear basket lets you transport groceries, flowers and books. The ThrillCycle comes with a limited lifetime warranty, so this little guy will last you long past graduation.\",\"condition\":\"refurbished\"}"
    ```

=== "Python"

    ```python
    query = Query('@price:[-inf 2000]').sort_by('price').paging(0, 5)
    res = index.search(query)
    print(res.total)
    print(res)
    # >>> Result{7 total, docs: [Document {'id': 'bicycle:0', ... }, Document {'id': 'bicycle:7', ... }, Document {'id': 'bicycle:5', ... }, ...]
    ```

정렬과 페이지 나누기: 큰 결과 집합을 효율적으로 처리해야 할 때 범위 쿼리를 SORTBY 및 LIMIT과 결합하여 정렬된 결과를 페이지 단위로 가져오기

## 숫자가 아닌 범위 쿼리

[지리 공간](geo-spatial.md) 쿼리나 [벡터 검색](vector-search.md) 쿼리 같은 숫자가 아닌 범위 쿼리에 대해서는 각각의 전용 문서에서 자세히 알아볼 수 있습니다.
