<!-- 원문: https://redis.io/docs/latest/develop/data-types/geospatial/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 지리 공간

Redis 지리 공간(Geospatial) 데이터 타입 소개

??? note "지리 공간 명령 요약(명령 10개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=geo)

    - [`GEOADD`](https://redis.io/docs/latest/commands/geoadd/) (v3.2.0): 지리 공간 인덱스에 멤버를 하나 이상 추가합니다. 키가 없으면 만듭니다.
    - [`GEODIST`](https://redis.io/docs/latest/commands/geodist/) (v3.2.0): 지리 공간 인덱스의 두 멤버 사이의 거리를 반환합니다.
    - [`GEOHASH`](https://redis.io/docs/latest/commands/geohash/) (v3.2.0): 지리 공간 인덱스의 멤버를 지오해시 문자열로 반환합니다.
    - [`GEOPOS`](https://redis.io/docs/latest/commands/geopos/) (v3.2.0): 지리 공간 인덱스에 있는 멤버의 경도와 위도를 반환합니다.
    - [`GEORADIUS`](https://redis.io/docs/latest/commands/georadius/) (v3.2.0): 지리 공간 인덱스에서 좌표로부터 일정 거리 안에 있는 멤버를 쿼리하고, 선택적으로 결과를 저장합니다.
    - [`GEORADIUSBYMEMBER`](https://redis.io/docs/latest/commands/georadiusbymember/) (v3.2.0): 지리 공간 인덱스에서 한 멤버로부터 일정 거리 안에 있는 멤버를 쿼리하고, 선택적으로 결과를 저장합니다.
    - [`GEORADIUSBYMEMBER_RO`](https://redis.io/docs/latest/commands/georadiusbymember_ro/) (v3.2.10): 지리 공간 인덱스에서 한 멤버로부터 일정 거리 안에 있는 멤버를 반환합니다.
    - [`GEORADIUS_RO`](https://redis.io/docs/latest/commands/georadius_ro/) (v3.2.10): 지리 공간 인덱스에서 좌표로부터 일정 거리 안에 있는 멤버를 반환합니다.
    - [`GEOSEARCH`](https://redis.io/docs/latest/commands/geosearch/) (v6.2.0): 지리 공간 인덱스에서 상자나 원 영역 안에 있는 멤버를 쿼리합니다.
    - [`GEOSEARCHSTORE`](https://redis.io/docs/latest/commands/geosearchstore/) (v6.2.0): 지리 공간 인덱스에서 상자나 원 영역 안에 있는 멤버를 쿼리하고, 선택적으로 결과를 저장합니다.

Redis 지리 공간 인덱스를 사용하면 좌표를 저장하고 검색할 수 있습니다. 이 데이터 구조는 주어진 반경이나 경계 상자 안에서 가까운 지점을 찾는 데 유용합니다.

!!! note "참고"

    지리 공간 데이터 타입을 [Redis Search](../ai/search-and-query/index.md)의 [지리 공간](../ai/search-and-query/advanced-concepts/geo.md) 기능과 혼동하지 않도록 주의하세요. 두 기능에는 비슷한 점이 있지만, 이 데이터 타입은 더 단순한 사용 사례를 위한 것이며 Redis Search에서 사용할 수 있는 다양한 형식 옵션과 쿼리를 제공하지 않습니다.

## 예제

현재 위치에서 가장 가까운 자전거 대여소를 모두 찾을 수 있는 모바일 앱을 만든다고 가정해 봅시다.

지리 공간 인덱스에 여러 위치를 추가합니다.

=== "redis-cli"

    ```text
    > GEOADD bikes:rentable -122.27652 37.805186 station:1
    (integer) 1
    > GEOADD bikes:rentable -122.2674626 37.8062344 station:2
    (integer) 1
    > GEOADD bikes:rentable -122.2469854 37.8104049 station:3
    (integer) 1
    ```

=== "Python"

    ```python
    res1 = r.geoadd("bikes:rentable", [-122.27652, 37.805186, "station:1"])
    print(res1)  # >>> 1

    res2 = r.geoadd("bikes:rentable", [-122.2674626, 37.8062344, "station:2"])
    print(res2)  # >>> 1

    res3 = r.geoadd("bikes:rentable", [-122.2469854, 37.8104049, "station:3"])
    print(res3)  # >>> 1
    ```

기초: GEOADD로 지리 공간 인덱스에 지리 좌표를 추가해 위치 데이터 저장하기

주어진 위치에서 반경 5킬로미터 안에 있는 모든 위치를 찾고 각 위치까지의 거리를 반환합니다.

=== "redis-cli"

    ```text
    > GEOSEARCH bikes:rentable FROMLONLAT -122.2612767 37.7936847 BYRADIUS 5 km WITHDIST
    1) 1) "station:1"
       2) "1.8523"
    2) 1) "station:2"
       2) "1.4979"
    3) 1) "station:3"
       2) "2.2441"
    ```

=== "Python"

    ```python
    res4 = r.geosearch(
        "bikes:rentable",
        longitude=-122.27652,
        latitude=37.805186,
        radius=5,
        unit="km",
    )
    print(res4)  # >>> ['station:1', 'station:2', 'station:3']
    ```

근접 검색: 가까운 지점을 찾아야 할 때 GEOSEARCH로 반경이나 경계 상자 안의 위치 찾기

## 더 알아보기

- [Redis Geospatial Explained](https://www.youtube.com/watch?v=qftiVQraxmI)는 지역 공원 명소 지도를 만드는 방법을 보여 주면서 지리 공간 인덱스를 소개합니다.
- [Redis University의 RU101](https://university.redis.com/courses/ru101/)은 Redis 지리 공간 인덱스를 자세히 다룹니다.
