<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/geo-spatial/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 지리 공간 쿼리

지리 데이터를 기반으로 쿼리하기

Redis Open Source의 지리 공간 기능을 사용하면 지리적 위치와 연결된 데이터를 쿼리할 수 있습니다. 특정 반경 안의 위치를 쿼리하거나 다각형 같은 기하 도형을 기반으로 쿼리할 수 있습니다. 예를 들어 다각형 도형은 호수나 건물의 배치를 나타낼 수 있습니다.

이 문서의 예제에서는 다음 스키마를 사용합니다.

| 필드 이름       | 필드 타입   |
| --------------   | ----------   |
| `store_location` | `GEO`        |
| `pickup_zone`    | `GEOSHAPE`   |

!!! note "참고"

    `GEOSHAPE` 필드 타입을 사용하려면 Redis 7.2.0 이상 버전이 필요합니다.

## 반경

[FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/) 명령에 중심 좌표(경도, 위도), 반경, 거리 단위를 전달하여 반경 쿼리를 구성할 수 있습니다.

```
FT.SEARCH index "@geo_field:[lon lat radius unit]"
```

허용되는 단위는 `m`, `km`, `mi`, `ft`입니다.

다음 쿼리는 런던 주변 반경 20마일 이내의 모든 자전거 매장을 찾습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@store_location:[-0.1778 51.5524 20 mi]"
    ```

=== "Python"

    ```python
    params_dict = {"lon": -0.1778, "lat": 51.5524, "radius": 20, "units": "mi"}
    q = Query("@store_location:[$lon $lat $radius $units]").dialect(2)
    res = index.search(q, query_params=params_dict)
    print(res)
    # >>> Result{1 total, docs: [Document {'id': 'bicycle:5', ...
    ```

기초: 근처의 관심 지점을 찾아야 할 때 중심 좌표와 거리를 사용하여 반경 안의 지리적 위치 쿼리하기

## 도형

지원되는 도형은 점과 다각형뿐입니다. 주어진 기하 도형을 포함하거나 그 안에 있는 다각형 또는 점을 쿼리할 수 있습니다.

```
FT.SEARCH index "@geo_shape_field:[{WITHIN|CONTAINS|INTERSECTS|DISJOINT} $shape] PARAMS 2 shape "shape_as_wkt" DIALECT 3
```

이 쿼리에 대한 더 자세한 설명은 다음과 같습니다.

1. **필드 이름**: `geo_shape_field`를 쿼리하려는 `GEOSHAPE` 필드의 이름으로 바꿔야 합니다.
2. **공간 연산자**: 공간 연산자는 데이터베이스에 있는 도형과 검색하려는 도형 사이의 관계를 정의합니다. `WITHIN`, `CONTAINS`, `INTERSECTS`, `DISJOINT`를 사용할 수 있습니다. `WITHIN`은 데이터베이스에서 주어진 도형 안에 있는 모든 도형을 찾습니다. `CONTAINS`는 주어진 도형을 둘러싸는 모든 도형을 쿼리합니다. `INTERSECTS`는 제공된 도형과 공통 좌표를 가진 모든 도형을 찾습니다. `DISJOINT`는 제공된 도형과 공통점이 전혀 없는 모든 도형을 찾습니다. `INTERSECTS`와 `DISJOINT`는 v2.10에서 도입되었습니다.
3. **매개변수**: 쿼리는 `shape`라는 매개변수를 참조합니다. 여기에는 어떤 매개변수 이름이든 사용할 수 있습니다. 매개변수 값을 설정하려면 `PARAMS` 절을 사용해야 합니다. 값은 [기하 도형의 well-known text 표현](https://en.wikipedia.org/wiki/Well-known_text_representation_of_geometry)을 따릅니다. 지원되는 타입은 `POINT(x y)`와 `POLYGON((x1 y1, x2 y2, ...))`입니다.
4. **방언**: 도형 기반 쿼리는 `DIALECT 1`에서 지원되지 않습니다.

다음 예제 쿼리는 자전거가 픽업 구역 안에 있는지 확인합니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@pickup_zone:[CONTAINS $bike]" PARAMS 2 bike "POINT(-0.1278 51.5074)" DIALECT 2
    ```

=== "Python"

    ```python
    params_dict = {"bike": "POINT(-0.1278 51.5074)"}
    q = Query("@pickup_zone:[CONTAINS $bike]").dialect(3)
    res = index.search(q, query_params=params_dict)
    print(res.total) # >>> 1
    ```

공간 연산자: 경계 영역을 찾아야 할 때 CONTAINS로 기하 도형을 쿼리하여 어떤 도형이 다른 도형을 둘러싸는지 확인하기

대략 유럽 안에 있는 모든 픽업 구역을 찾으려면 다음 쿼리를 사용할 수 있습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@pickup_zone:[WITHIN $europe]" PARAMS 2 europe "POLYGON((-25 35, 40 35, 40 70, -25 70, -25 35))" DIALECT 2
    ```

=== "Python"

    ```python
    params_dict = {"europe": "POLYGON((-25 35, 40 35, 40 70, -25 70, -25 35))"}
    q = Query("@pickup_zone:[WITHIN $europe]").dialect(3)
    res = index.search(q, query_params=params_dict)
    print(res.total) # >>> 5
    ```

공간 연산자: 지리적 경계 안의 항목을 식별해야 할 때 WITHIN 연산자로 기하 도형을 쿼리하여 지역에 포함된 도형 찾기
