<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/indexing/geoindex/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 지리 공간 인덱싱

지리 공간 데이터를 인덱싱하는 옵션

Redis는 지리 공간 데이터를 위해 두 가지 [스키마 타입](field-and-type-options.md)을 지원합니다.

- [`GEO`](#geo): 개별 지리 공간 지점을 숫자로 된 경도-위도 쌍으로 지정하는 단순한 형식을 사용합니다.
- [`GEOSHAPE`](#geoshape): [Well-Known Text(WKT)](https://en.wikipedia.org/wiki/Well-known_text_representation_of_geometry) 형식의 일부를 사용하여 지리 좌표나 데카르트 좌표로 점과 다각형을 모두 지정합니다.

아래 절에서는 이 스키마 타입을 인덱싱하는 방법을 설명합니다. 두 타입에 대한 전체 설명은 [지리 공간](../advanced-concepts/geo.md) 레퍼런스 페이지를 참고하세요.

## `GEO`

다음 예제는 `location`이라는 필드에 지리 공간 데이터를 저장하는 JSON 객체의 `GEO` 인덱스를 만들고, 제품 문서 두 개를 추가한 다음(`product:` 접두사와 `location` 필드가 있는 모든 JSON 객체는 자동으로 인덱싱됩니다), 콜로라도스프링스(경도=-104.800644, 위도=38.846127)에서 반경 100마일 이내에 있는 제품을 쿼리합니다. 이 쿼리는 덴버의 위치만 반환하지만, 반경을 200마일로 하면 포트콜린스의 위치도 포함됩니다.

=== "redis-cli"

    ```text
    > FT.CREATE productidx ON JSON PREFIX 1 product: SCHEMA $.location AS location GEO
    OK
    > JSON.SET product:46885 $ '{"description": "Navy Blue Slippers","price": 45.99,"city": "Denver","location": "-104.991531, 39.742043"}'
    OK
    > JSON.SET product:46886 $ '{"description": "Bright Green Socks","price": 25.50,"city": "Fort Collins","location": "-105.0618814,40.5150098"}'
    OK
    > FT.SEARCH productidx '@location:[-104.800644 38.846127 100 mi]'
    1) (integer) 1
    2) "product:46885"
    3) 1) "$"
       2) "{\"description\":\"Navy Blue Slippers\",\"price\":45.99,\"city\":\"Denver\",\"location\":\"-104.991531, 39.742043\"}"
    ```

=== "Python"

    ```python
    geo_schema = (
        GeoField("$.location", as_name="location")
    )

    geo_index_create_result = r.ft("productidx").create_index(
        geo_schema,
        definition=IndexDefinition(
            prefix=["product:"], index_type=IndexType.JSON
        )
    )
    print(geo_index_create_result)  # >>> True

    prd46885 = {
        "description": "Navy Blue Slippers",
        "price": 45.99,
        "city": "Denver",
        "location": "-104.991531, 39.742043"
    }

    json_add_result_1 = r.json().set("product:46885", Path.root_path(), prd46885)
    print(json_add_result_1)  # >>> True

    prd46886 = {
        "description": "Bright Green Socks",
        "price": 25.50,
        "city": "Fort Collins",
        "location": "-105.0618814,40.5150098"
    }

    json_add_result_2 = r.json().set("product:46886", Path.root_path(), prd46886)
    print(json_add_result_2)  # >>> True

    geo_result = r.ft("productidx").search(
        "@location:[-104.800644 38.846127 100 mi]"
    )
    print(geo_result)
    # >>> Result{1 total, docs: [Document {'id': 'product:46885'...
    ```

GEO 인덱스: GEO 인덱스를 만들고, 지리 공간 점 문서를 추가한 다음, 반경 쿼리를 실행하여 근처 위치 찾기

사용할 수 있는 옵션에 대한 자세한 내용은 [지리 공간 쿼리](../query/geo-spatial.md)를 참고하세요.

## `GEOSHAPE`

다음 예제는 `geom`이라는 필드에 지리 공간 데이터를 포함하는 JSON 객체의 인덱스를 만듭니다. 필드 정의 끝의 `FLAT` 옵션은 기본값인 구면 지리 좌표 대신 데카르트 좌표를 지정합니다(좌표 공간을 명시적으로 선택하려면 `FLAT` 자리에 `SPHERICAL`을 사용하세요). 그런 다음 `shape:` 접두사를 사용하여 여러 도형을 추가하고, 초록색 정사각형의 경계 안에 있는 도형을 반환하되 초록색 정사각형 자체는 제외하는 쿼리를 실행합니다.

=== "redis-cli"

    ```text
    > FT.CREATE geomidx ON JSON PREFIX 1 shape: SCHEMA $.name AS name TEXT $.geom AS geom GEOSHAPE FLAT
    OK
    > JSON.SET shape:1 $ '{"name": "Green Square", "geom": "POLYGON ((1 1, 1 3, 3 3, 3 1, 1 1))"}'
    OK
    > JSON.SET shape:2 $ '{"name": "Red Rectangle", "geom": "POLYGON ((2 2.5, 2 3.5, 3.5 3.5, 3.5 2.5, 2 2.5))"}'
    OK
    > JSON.SET shape:3 $ '{"name": "Blue Triangle", "geom": "POLYGON ((3.5 1, 3.75 2, 4 1, 3.5 1))"}'
    OK
    > JSON.SET shape:4 $ '{"name": "Purple Point", "geom": "POINT (2 2)"}'
    OK
    > FT.SEARCH geomidx "(-@name:(Green Square) @geom:[WITHIN $qshape])" PARAMS 2 qshape "POLYGON ((1 1, 1 3, 3 3, 3 1, 1 1))" RETURN 1 name DIALECT 2
    1) (integer) 1
    2) "shape:4"
    3) 1) "name"
       2) "Purple Point"
    ```

=== "Python"

    ```python
    geom_schema = (
        TextField("$.name", as_name="name"),
        GeoShapeField(
            "$.geom", as_name="geom", coord_system=GeoShapeField.FLAT
        )
    )

    geom_index_create_result = r.ft("geomidx").create_index(
        geom_schema,
        definition=IndexDefinition(
            prefix=["shape:"], index_type=IndexType.JSON
        )
    )
    print(geom_index_create_result)  # True

    shape1 = {
        "name": "Green Square",
        "geom": "POLYGON ((1 1, 1 3, 3 3, 3 1, 1 1))"
    }

    gm_json_res_1 = r.json().set("shape:1", Path.root_path(), shape1)
    print(gm_json_res_1)  # >>> True

    shape2 = {
        "name": "Red Rectangle",
        "geom": "POLYGON ((2 2.5, 2 3.5, 3.5 3.5, 3.5 2.5, 2 2.5))"
    }

    gm_json_res_2 = r.json().set("shape:2", Path.root_path(), shape2)
    print(gm_json_res_2)  # >>> True

    shape3 = {
        "name": "Blue Triangle",
        "geom": "POLYGON ((3.5 1, 3.75 2, 4 1, 3.5 1))"
    }

    gm_json_res_3 = r.json().set("shape:3", Path.root_path(), shape3)
    print(gm_json_res_3)  # >>> True

    shape4 = {
        "name": "Purple Point",
        "geom": "POINT (2 2)"
    }

    gm_json_res_4 = r.json().set("shape:4", Path.root_path(), shape4)
    print(gm_json_res_4)  # >>> True

    geom_result = r.ft("geomidx").search(
        Query(
            "(-@name:(Green Square) @geom:[WITHIN $qshape])"
        ).dialect(4).paging(0, 1),
        query_params={
            "qshape": "POLYGON ((1 1, 1 3, 3 3, 3 1, 1 1))"
        }
    )
    print(geom_result)
    # >>> Result{1 total, docs: [Document {'id': 'shape:4'...
    ```

GEOSHAPE 인덱스: GEOSHAPE 인덱스를 만들고, 다각형과 점 문서를 추가한 다음, WITHIN 쿼리를 실행하여 도형의 포함 관계 확인하기

인덱스의 도형이 서로 완전히 포함하는지 또는 겹치는지 찾는 쿼리를 실행할 수도 있습니다. 자세한 내용은 [지리 공간 쿼리](../query/geo-spatial.md)를 참고하세요.
