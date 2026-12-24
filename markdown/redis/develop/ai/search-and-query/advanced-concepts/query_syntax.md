<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/query_syntax/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 구문

쿼리 구문을 사용하는 방법을 알아봅니다

!!! note "참고"

    RediSearch가 사용하는 쿼리 구문은 시간이 지나면서 새 기능이 추가되고 쿼리를 더 간단하게 작성할 수 있도록 개선되었습니다. 그러나 이처럼 구문을 바꾸면 이전 버전의 구문에 의존하는 기존 쿼리가 깨질 수 있습니다. 이 문제를 피하기 위해 RediSearch는 하위 호환성을 보장하는 서로 다른 쿼리 구문 *방언*을 지원합니다. 구문에 대한 호환되지 않는 변경은 새 방언에 도입하고, RediSearch는 이전 방언을 계속 지원합니다. 따라서 사용 중인 쿼리를 지원하는 올바른 방언을 언제든 선택할 수 있습니다.
    방언과 각 방언을 도입한 RediSearch 버전에 대한 전체 세부 정보는 [쿼리 방언](dialects.md)을 참고하세요.

## 기본 구문

다음 규칙을 사용하면 복잡한 쿼리에도 간단한 구문을 사용할 수 있습니다.

- 정확한 구문은 따옴표로 감쌉니다. 예: `"hello world"`.
- 여러 단어로 된 구문은 토큰의 목록이며(예: `foo bar baz`), 용어의 교집합(AND)을 의미합니다.
- `OR` 합집합은 파이프(`|`) 문자로 표현합니다. 예: `hello|hallo|shalom|hola`.

    **참고**:

    예제 `hello world | "goodbye" moon`에서 파서 동작의 차이를 살펴보세요.

    - DIALECT 1에서 이 쿼리는 `(hello world | "goodbye") moon`을 검색하는 것으로 해석됩니다.
    - DIALECT 2 이상에서 이 쿼리는 `hello world` **또는(OR)** `"goodbye" moon`을 검색하는 것으로 해석됩니다.

- 표현식이나 하위 쿼리의 `NOT` 부정은 빼기 기호(`-`)로 표현합니다. 예: `hello -world`. `-foo`나 `-@title:(foo|bar)` 같은 순수 부정 쿼리도 지원합니다.

    **참고**:

    부정이 있는 간단한 쿼리 `-hello world`를 살펴보세요.

    - DIALECT 1에서 이 쿼리는 "`hello`를 포함하지 않고 **그리고(AND)** `world`를 포함하지 않는 모든 필드의 값 찾기"로 해석됩니다. 이는 `-(hello world)` 또는 `-hello -world`와 같습니다.
    - DIALECT 2 이상에서 이 쿼리는 `as -hello` **그리고(AND)** `world`로 해석됩니다(`hello`만 부정됩니다).
    - DIALECT 2 이상에서 DIALECT 1의 기본 동작을 얻으려면 쿼리를 `-(hello world)`로 업데이트하세요.

- 접두사/중위/접미사 일치(용어로 시작하는/용어를 포함하는/용어로 끝나는 모든 용어)는 별표 `*`로 표현합니다. 성능상의 이유로 최소 용어 길이가 적용됩니다. 기본값은 2이지만 설정할 수 있습니다.
- DIALECT 2 이상에서 와일드카드 패턴 일치는 `"w'foo*bar?'"`로 표현합니다. *w* 패턴을 담기 위해 큰따옴표를 사용한다는 점에 유의하세요.
- 인덱스의 모든 결과를 반환하는 특수 와일드카드 쿼리는 별표 `*` 하나입니다. 이는 다른 옵션과 결합할 수 없습니다.
- v2.6.1부터 `DIALECT 3`은 다중 값 속성에서 스칼라가 아니라 JSON을 반환합니다.
- `hello @field:world` 구문을 사용하여 특정 필드를 선택합니다.
- `@field:[{min} {max}]` 구문으로 숫자 필드에서 숫자 범위 일치를 수행합니다.
- `@field:[{lon} {lat} {radius} {m|km|mi|ft}]` 구문으로 지리 필드에서 지리 반경 일치를 수행합니다.
- 2.6부터 `@field:[VECTOR_RANGE {radius} $query_vec]` 구문으로 벡터 필드에서 범위 쿼리를 수행합니다. 여기서 `query_vec`은 쿼리 매개변수로 제공합니다.
- v2.4부터 `{filter_query}=>[KNN {num} @field $query_vec]` 구문으로 사전 필터링을 하거나 하지 않고 벡터 필드에서 k-최근접 이웃(KNN) 쿼리를 수행합니다.
- `@field:{tag | tag | ...}` 구문으로 태그 필드를 필터링합니다. [태그](tags.md)에 대한 전체 문서를 참고하세요.
- 선택적 용어나 절: `foo ~bar`는 bar가 선택 사항이지만 `bar`를 포함하는 문서의 순위가 더 높아진다는 뜻입니다.
- 용어에 대한 퍼지 일치: `%hello%`는 레벤슈타인 거리가 1인 모든 용어를 의미합니다. 레벤슈타인 거리를 늘리려면 '%' 쌍을 최대 세 겹까지 여러 개 사용하세요.
- 쿼리의 표현식은 모호함을 없애기 위해 괄호로 감쌀 수 있습니다. 예: `(hello|hella) (world|werld)`.
- 쿼리 속성을 개별 절에 적용할 수 있습니다. 예: `(foo bar) => { $weight: 2.0; $slop: 1; $inorder: false; }`.
- 위의 항목을 조합하여 함께 사용할 수 있습니다. 예: `hello (world|foo) "bar baz" bbbb`.

## 순수 부정 쿼리

v0.19.3부터 부정 표현식만으로 이루어진 쿼리를 사용할 수 있습니다. 예를 들어 `-hello`나 `-(@title:(foo|bar))`입니다. 결과는 쿼리 용어를 포함하지 않는 모든 문서입니다.

!!! warning "경고"

    어떤 복잡한 표현식이든 이 방식으로 부정할 수 있지만 주의해야 합니다. 부정 표현식의 결과가 적거나 없으면 이는 인덱스의 모든 문서를 순회하고 순위를 매기는 것과 같으므로 느리고 CPU 사용량이 높아질 수 있습니다.

## 필드 수정자

`INFIELDS` 전역 키워드를 사용하는 것 외에 쿼리에서도 필드 수정자를 지정할 수 있습니다.

쿼리가 일치시킬 필드를 지정하려면 각 표현식이나 하위 표현식 앞에 `@` 기호, 필드 이름, `:`(콜론) 기호를 붙이세요.

필드 수정자가 여러 단어나 표현식 앞에 있으면 DIALECT 1에서는 인접한 표현식에만 적용됩니다. DIALECT 2 이상에서는 쿼리가 다른 필드로 확장됩니다.

간단한 쿼리 `@name:James Brown`을 살펴보세요. 여기서 필드 수정자 `@name` 뒤에는 두 단어 `James`와 `Brown`이 옵니다.

- DIALECT 1에서 이 쿼리는 "`@name` 필드에서 `James Brown` 찾기"로 해석됩니다.
- DIALECT 2 이상에서 이 쿼리는 "`@name` 필드에서 `James`를 찾고 **그리고(AND)** **모든(ANY)** 텍스트 필드에서 `Brown` 찾기"로 해석됩니다. 즉 `(@name:James) Brown`으로 해석됩니다.
- DIALECT 2 이상에서 DIALECT 1의 기본 동작을 얻으려면 쿼리를 `@name:(James Brown)`으로 업데이트하세요.

필드 수정자가 괄호로 묶인 표현식 앞에 있으면 괄호 안의 표현식에만 적용됩니다. 표현식은 지정한 필드에 유효해야 하며, 그렇지 않으면 건너뜁니다.

여러 필드에 대한 복잡한 필터링을 만들려면 여러 수정자를 결합할 수 있습니다. 예를 들어 차종, 원산지 국가, 엔진 타입이 있는 자동차 모델 인덱스가 있다면 다음 쿼리로 하이브리드 또는 디젤 엔진을 장착한 한국산 SUV를 검색할 수 있습니다.

```
FT.SEARCH cars "@country:korea @engine:(diesel|hybrid) @class:suv"
```

같은 용어나 그룹화된 용어에 여러 수정자를 적용할 수 있습니다.

```
FT.SEARCH idx "@title|body:(hello world) @url|image:mydomain"
```

이제 본문이나 제목에 `"hello"`와 `"world"`가 있고 `url` 또는 `image` 필드에 `mydomain`이라는 용어가 있는 문서를 검색합니다.

## 쿼리의 숫자 필터

스키마의 필드가 NUMERIC으로 정의되어 있으면 Redis 요청에서 FILTER 인수를 사용하거나 쿼리에 필터링 규칙을 지정하여 필터링할 수 있습니다. 구문은 `@field:[{min} {max}]`입니다. 예: `@price:[100 200]`.

### 숫자 조건자에 대한 몇 가지 참고 사항

1. 숫자 조건자를 전체 쿼리로 지정할 수 있지만, `FILTER` 인수로는 그렇게 할 수 없습니다.

2. 같은 필드이든 다른 필드이든 하나의 쿼리에서 여러 숫자 필터의 교집합이나 합집합을 구할 수 있습니다.

3. `-inf`, `inf`, `+inf`는 범위에서 허용되는 숫자입니다. 따라서 *100보다 큼*은 `[(100 inf]`로 표현합니다.

4. 숫자 필터는 양 끝을 포함합니다. 배타적 최솟값이나 최댓값은 숫자 앞에 `(`를 붙여 표현합니다. 예: `[(100 (200]`.

5. 필터 앞에 `-` 기호를 붙여 숫자 필터를 부정할 수 있습니다. 예를 들어 가격이 100이 아닌 결과를 반환하는 것은 `@title:foo -@price:[100 100]`으로 표현합니다.

## 태그 필터

v0.91부터 더 단순한 [토큰화](escaping.md#tokenization-rules-for-tag-fields)와 인덱스 인코딩을 사용하는 [*태그 필드*](tags.md)라는 특수 필드 타입을 사용할 수 있습니다. 필드를 지정하지 않는 일반 검색으로는 이 필드의 값에 접근할 수 없습니다. 대신 특수 구문을 사용합니다.

```
@field:{ tag | tag | ...}
```

예제는 다음과 같습니다.

```
@cities:{ New York | Los Angeles | Barcelona }
```

태그는 여러 단어를 가지거나 필드의 구분자(기본값은 `,`) 외의 다른 구두점을 포함할 수 있습니다. 태그에서 `$`, `{`, `}`, `\`, `|` 문자는 백슬래시(`\`)로 이스케이프해야 합니다.

!!! note "참고"

    RediSearch 2.4 이전에는 공백도 이스케이프하는 것이 권장되었습니다. 여러 단어로 된 태그에 불용어가 포함되면 구문 오류가 반환되었기 때문입니다. 따라서 "to be or not to be" 같은 태그는 "to\ be\ or\ not\ to\ be"로 이스케이프해야 했습니다. 확실히 하기 위해 태그 안의 모든 공백을 이스케이프할 수도 있었습니다. RediSearch 2.4부터 [`DIALECT 2`](dialects.md#dialect-2) 이상을 사용하면 불용어가 있더라도 `tag` 쿼리에서 공백을 사용할 수 있습니다.

같은 절에 있는 여러 태그는 태그 중 하나를 포함하는 문서의 합집합을 만든다는 점에 유의하세요. 모든 태그를 포함하는 문서의 교집합을 만들려면 태그 필터를 여러 번 반복해야 합니다. 예를 들면 다음과 같습니다.

```
# Return all documents containing all three cities as tags
@cities:{ New York } @cities:{Los Angeles} @cities:{ Barcelona }

# Now, return all documents containing either city
@cities:{ New York | Los Angeles | Barcelona }
```

태그 절은 어떤 하위 절에든 결합할 수 있고, 부정 표현식이나 선택적 표현식 등으로 사용할 수 있습니다.

## 지리 필터

v0.21부터 `@field:[{lon} {lat} {radius} {m|km|mi|ft}]` 구문으로 지리 반경 쿼리를 쿼리 언어에 직접 추가할 수 있습니다. 이는 미터, 킬로미터, 마일, 피트로 정의된 lon,lat 지점으로부터의 주어진 반경으로 결과를 필터링합니다. 자세한 내용은 Redis의 [`GEORADIUS`](https://redis.io/docs/latest/commands/georadius/) 명령을 참고하세요.

반경 필터는 숫자 필터처럼 쿼리에 추가할 수 있습니다. 예를 들어 업체 데이터베이스에서 샌프란시스코 근처(반경 5km 이내)의 중국 음식점을 찾는 것은 `chinese restaurant @location:[-122.41 37.77 5 km]`로 표현합니다.

## 다각형 검색

지리 공간 데이터베이스는 다양한 산업에서 위치 기반 데이터를 관리하고 분석하는 데 필수적입니다. 조직이 데이터 기반 의사 결정을 내리고, 운영을 최적화하고, 전략적 목표를 더 효율적으로 달성하도록 돕습니다. 다각형 검색은 Redis의 지리 공간 검색 기능을 확장하여 `GEOSHAPE` 속성의 값에 대해 쿼리할 수 있게 합니다. 이 값은 기하 도형의 ["well-known text"](https://en.wikipedia.org/wiki/Well-known_text_representation_of_geometry)(WKT) 표현을 따라야 합니다. 다음 두 가지 기하 도형을 지원합니다.

- `POINT`. 예: `POINT(2 4)`.
- `POLYGON`. 예: `POLYGON((2 2, 2 8, 6 11, 10 8, 10 2, 2 2))`.

`GEOSHAPE`라는 새로운 스키마 필드 타입이 있으며, 다음 중 하나로 지정할 수 있습니다.

- `FLAT`: 데카르트 X Y 좌표용
- `SPHERICAL`: 지리적 경도와 위도 좌표용. 기본 좌표계입니다.

마지막으로, 주어진 지리 도형을 포함하거나 그 안에 있는 다각형을 쿼리할 수 있는 새로운 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 구문이 있습니다.

`@field:[{WITHIN|CONTAINS} $geometry] PARAMS 2 geometry {geometry}`

다음은 집 안에 들어 있는 상자를 나타내는 두 개의 겹친 다각형을 사용하는 예제입니다.

![겹친 두 다각형의 그림: 더 큰 집 모양 안에 있는 작은 직사각형 상자](../../../../../../redis/img/dev_rqe_polygons.png.webp)

먼저 2차원 X Y 좌표계를 나타내는 `FLAT` `GEOSHAPE`를 사용하여 인덱스를 만듭니다.

`FT.CREATE polygon_idx PREFIX 1 shape: SCHEMA g GEOSHAPE FLAT t TEXT`

다음으로 그림의 기하 도형을 나타내는 데이터 구조를 만듭니다.

```bash
HSET shape:1 t "this is my house" g "POLYGON((2 2, 2 8, 6 11, 10 8, 10 2, 2 2))"
HSET shape:2 t "this is a square in my house" g "POLYGON((4 4, 4 6, 6 6, 6 4, 4 4))"
```

마지막으로 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)를 사용하여 기하 도형을 쿼리합니다. 필수인 `DIALECT 3`을 사용한다는 점에 유의하세요. 몇 가지 예제는 다음과 같습니다.

지정한 점을 포함하는 다각형을 검색합니다.

```bash
FT.SEARCH polygon_idx "@g:[CONTAINS $point]" PARAMS 2 point 'POINT(8 8)' DIALECT 3
1) (integer) 1
2) "shape:1"
3) 1) "t"
   2) "this is my house"
   3) "g"
   4) "POLYGON((2 2, 2 8, 6 11, 10 8, 10 2, 2 2))"
```

지정한 다각형에 포함된 기하 도형을 검색합니다.

```bash
FT.SEARCH polygon_idx "@g:[WITHIN $poly]" PARAMS 2 poly 'POLYGON((0 0, 0 100, 100 100, 100 0, 0 0))' DIALECT 3
1) (integer) 2
2) "shape:2"
3) 1) "t"
   2) "this is a square in my house"
   3) "g"
   4) "POLYGON((4 4, 4 6, 6 6, 6 4, 4 4))"
4) "shape:1"
5) 1) "t"
   2) "this is my house"
   3) "g"
   4) "POLYGON((2 2, 2 8, 6 11, 10 8, 10 2, 2 2))"
```

인덱싱된 기하 도형에 포함되지 않은 다각형을 검색합니다.

```bash
FT.SEARCH polygon_idx "@g:[CONTAINS $poly]" PARAMS 2 poly 'POLYGON((14 4, 14 6, 16 6, 16 4, 14 4))' DIALECT 3
1) (integer) 0
```

기하 도형 안에 포함되어 있다고 알려진 다각형(상자)을 검색합니다.

```bash
FT.SEARCH polygon_idx "@g:[CONTAINS $poly]" PARAMS 2 poly 'POLYGON((4 4, 4 6, 6 6, 6 4, 4 4))' DIALECT 3
1) (integer) 2
2) "shape:1"
3) 1) "t"
   2) "this is my house"
   3) "g"
   4) "POLYGON((2 2, 2 8, 6 11, 10 8, 10 2, 2 2))"
4) "shape:2"
5) 1) "t"
   2) "this is a square in my house"
   3) "g"
   4) "POLYGON((4 4, 4 6, 6 6, 6 4, 4 4))"
```

집과 상자 도형이 모두 반환된 것에 유의하세요.

!!! note "참고"

    GEOSHAPE는 JSON 다중 값이나 SORTABLE 옵션을 지원하지 않습니다.

더 많은 예제는 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)와 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 명령 페이지를 참고하세요.

## 벡터 검색

다음과 같이 벡터 유사도 쿼리를 쿼리 언어에 직접 추가할 수 있습니다.

1. `@vector:[VECTOR_RANGE {radius} $query_vec]` 구문의 **범위** 쿼리를 사용합니다. 이는 주어진 쿼리 벡터로부터 주어진 반경으로 결과를 필터링합니다. 거리 지표는 인덱스 스키마의 @vector 필드 정의에서 나옵니다. 예: Cosine 또는 L2(v2.6.1부터).

2. @vector 필드에 k-최근접 이웃(KNN) 쿼리를 실행합니다. 기본 구문은 `"*=>[ KNN {num|$num} @vector $query_vec ]"`입니다.
    필터링된 결과에 하이브리드 쿼리를 실행할 수도 있습니다. 하이브리드 쿼리를 사용하면 KNN 쿼리의 모든 결과가 충족해야 하는 필터 기준을 지정할 수 있습니다. 필터 기준에는 모든 타입의 필드(즉 벡터와 TEXT, PHONETIC, NUMERIC, GEO 등 다른 값 모두에 대해 만든 인덱스)를 포함할 수 있습니다.
    하이브리드 쿼리의 일반 구문은 `{some filter query}=>[ KNN {num|$num} @vector $query_vec]`이며, 여기서 `=>`는 필터 쿼리와 벡터 KNN 쿼리를 구분합니다.

**예제:**

- `query_vec`이 `@vector_field`에 저장된 벡터에 가장 가까운 최근접 이웃 엔터티 10개를 반환합니다.

    `*=>[KNN 10 @vector_field $query_vec]`

- 2020년에서 2022년 사이에 게시된 엔터티 중에서 `query_vec`이 `@vector_field`에 저장된 벡터에 가장 가까운 최근접 이웃 엔터티 10개를 반환합니다.

    `@published_year:[2020 2022]=>[KNN 10 @vector_field $query_vec]`

- @vector_field의 거리 지표를 기준으로, @vector_field에 저장된 벡터와 `query_vec` 사이의 거리가 최대 0.5인 모든 엔터티를 반환합니다.

    `@vector_field:[VECTOR_RANGE 0.5 $query_vec]`

v2.4부터 KNN 벡터 검색은 쿼리에서 최대 한 번 사용할 수 있고, v2.6부터 벡터 범위 필터는 쿼리에서 여러 번 사용할 수 있습니다. 벡터 유사도 구문에 대한 자세한 내용은 [벡터 필드 쿼리하기](../vectors/index.md)와 [벡터 검색 예제](../vectors/index.md#vector-search-examples) 절을 참고하세요.

## 접두사 일치

인덱스가 업데이트될 때 Redis는 인덱스의 모든 용어를 담은 사전을 유지합니다. 이 사전을 사용하여 주어진 접두사로 시작하는 모든 용어와 일치시킬 수 있습니다. 접두사 토큰에 `*`를 덧붙여 접두사 일치를 선택합니다. 예를 들면 다음과 같습니다.

```
hel* world
```

이는 `(hello|help|helm|...) world`를 포함하도록 확장됩니다.

### 접두사 검색에 대한 몇 가지 참고 사항

1. 접두사는 많은 용어로 확장될 수 있으므로 주의해서 사용하세요. 확장하면 모든 접미사의 합집합 연산이 만들어집니다.

2. 너무 많은 용어를 선택하여 단일 스레드인 Redis를 차단하는 것을 막기 위한 보호 조치로 접두사 일치에는 다음과 같은 제한이 있습니다.

    - 접두사는 두 글자 이상으로 제한됩니다. 모듈 명령줄에서 `MINPREFIX` 설정을 사용하여 이 숫자를 바꿀 수 있습니다.

    - 어간을 추출할 최소 단어 길이는 네 글자 이상입니다. 모듈 명령줄에서 `MINSTEMLEN` 설정을 사용하여 이 숫자를 바꿀 수 있습니다.

    - 확장은 200개 이하의 용어로 제한됩니다. 모듈 명령줄에서 `MAXEXPANSIONS` 설정을 사용하여 이 숫자를 바꿀 수 있습니다.

3. 접두사 일치는 유니코드를 완전히 지원하며 대소문자를 구분하지 않습니다.

4. 현재는 접미사 인기도에 따른 정렬이나 편향이 없습니다.

## 중위/접미사 일치

v2.6.0부터 토큰에 `*`를 덧붙여 중위(포함) 쿼리나 접미사 쿼리에 사전을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```
*sun* *ing 
```

이러한 쿼리는 전체 사전을 반복해야 하므로 CPU를 많이 사용합니다.

!!! note "참고"

    접두사 검색에 대한 모든 참고 사항은 중위/접미사 쿼리에도 적용됩니다.

### 접미사 트라이 사용하기

접미사 트라이는 접미사와 일치하는 용어의 목록을 유지합니다. `WITHSUFFIXTRIE` 키워드를 사용하여 필드에 접미사 트라이를 추가하면 전체 사전을 반복할 필요가 없으므로 더 효율적인 중위 및 접미사 쿼리를 만들 수 있습니다. 그러나 합집합에 대한 반복은 바뀌지 않습니다.

접미사 쿼리는 접미사 용어 노드의 용어 목록에 대한 합집합을 만듭니다. 중위 쿼리는 접미사 용어를 트라이의 접두사로 사용하고 일치하는 모든 노드의 모든 용어에 대한 합집합을 만듭니다.

## 와일드카드 일치

v2.6.0부터 다음 매개변수로 와일드카드 일치 쿼리에 사전을 사용할 수 있습니다.

- `?` - 임의의 단일 문자
- `*` - 0번 이상 반복되는 임의의 문자
- `\` - 이스케이프용. 다른 특수 문자는 무시됩니다

구문의 예는 `"w'foo*bar?'"`입니다.

### 접미사 트라이 사용하기

접미사 트라이는 접미사와 일치하는 용어의 목록을 유지합니다. `WITHSUFFIXTRIE` 키워드를 사용하여 필드에 접미사 트라이를 추가하면 전체 사전을 반복할 필요가 없으므로 더 효율적인 와일드카드 일치 쿼리를 만들 수 있습니다. 그러나 합집합에 대한 반복은 바뀌지 않습니다.

접미사 트라이가 있으면 와일드카드 패턴은 `*` 문자마다 토큰으로 나뉩니다. 휴리스틱을 사용하여 용어가 가장 적은 토큰을 선택하고, 각 용어를 와일드카드 패턴과 일치시킵니다.

## 퍼지 일치

v1.2.0부터 인덱스의 모든 용어를 담은 사전을 사용하여 [퍼지 일치](https://en.wikipedia.org/wiki/Approximate_string_matching)를 수행할 수도 있습니다.
퍼지 일치는 [레벤슈타인 거리](https://en.wikipedia.org/wiki/Levenshtein_distance)(LD)를 기반으로 수행됩니다.
용어에 대한 퍼지 일치는 용어를 '%'로 둘러싸서 수행합니다. 예를 들면 다음과 같습니다.

```
%hello% world
```

이는 LD가 1인 모든 용어에 대해 `hello`의 퍼지 일치를 수행합니다.

v1.4.0부터 퍼지 일치의 LD는 용어를 둘러싸는 '%' 문자의 개수로 설정할 수 있으므로, `%%hello%%`는 LD가 2인 모든 용어에 대해 'hello'의 퍼지 일치를 수행합니다.

퍼지 일치의 최대 LD는 3입니다.

## 와일드카드 쿼리

v1.1.0부터 특수 쿼리를 사용하여 인덱스의 모든 문서를 가져올 수 있습니다. 이는 주로 집계 엔진을 위한 것입니다. 쿼리 문자열로 별표 하나만 지정하여, 즉 `FT.SEARCH myIndex *`로 호출할 수 있습니다.

이를 쿼리 안의 다른 필터, 필드 수정자 또는 그 밖의 어떤 것과도 결합할 수 없습니다. 기술적으로는 사용 중단된 `FILTER`와 `GEOFILTER` 요청 매개변수를 쿼리 문자열 밖에서 와일드카드와 함께 사용할 수 있지만, 그러면 와일드카드가 의미 없어지고 성능만 떨어집니다.

## 몇 가지 쿼리 예제

- 간단한 구문 쿼리 - `hello` *그리고(AND)* `world`:

    ```
      hello world
    ```

- 정확한 구문 쿼리 - `hello` *바로 뒤에(FOLLOWED BY)* `world`:

    ```
      "hello world"
    ```

- 합집합 - `hello` *또는(OR)* `world`를 포함하는 문서:

    ```
      hello|world
    ```

- 부정 - `hello`를 포함하지만 `world`는 *포함하지 않는(BUT NOT)* 문서:

    ```
      hello -world
    ```

- 합집합의 교집합:

    ```
      (hello|halo) (world|werld)
    ```

- 합집합의 부정:

    ```
      hello -(world|werld)
    ```

- 구문 안의 합집합:

    ```
      (barack|barrack) obama
    ```

- 더 많이 일치하는 문서에 더 높은 우선순위를 주는 선택적 용어:

    ```
      obama ~barack ~michelle
    ```

- 한 필드의 정확한 구문과 다른 필드의 단어 하나:

    ```
      @title:"barack obama" @job:president
    ```

- 필드 지정자와 결합한 *AND*, *OR*:

    ```
      @title:"hello world" @body:(foo bar) @category:(articles|biographies)
    ```

- 접두사/중위/접미사 쿼리:

    ```
      hello worl*

      hel* *worl

      hello -*worl*
    ```

- 와일드카드 일치 쿼리:

    ```
      "w'foo??bar??baz'"

      "w'???????'"

      "w'hello*world'"
    ```

- 숫자 필터링 - 이름이 `tv`이고 가격 범위가 200에서 500인 제품:

    ```
      @name:tv @price:[200 500]
    ```

- 숫자 필터링 - 나이가 18보다 많은 사용자:

    ```
      @age:[(18 +inf]
    ```

- 클러스터 최적화를 사용한 벡터 검색 - 각 샤드가 결과의 50%를 제공하도록 하여 최근접 이웃 100개 가져오기:

    ```
      *=>[KNN 100 @doc_embedding $BLOB]=>{$SHARD_K_RATIO: 0.5; $YIELD_DISTANCE_AS: vector_distance}
    ```

## 일반적인 SQL 조건자를 Redis Search로 매핑하기

| SQL 조건 | Redis Search의 동등한 표현 | 설명 |
|---------------|-----------------------|----------|
| WHERE x='foo' AND y='bar' | @x:foo @y:bar | 모호함을 줄이려면 다음을 사용 (@x:foo) (@y:bar) |
| WHERE x='foo' AND y!='bar' | @x:foo -@y:bar |
| WHERE x='foo' OR y='bar' | (@x:foo)\|(@y:bar) |
| WHERE x IN ('foo', 'bar','hello world') | @x:(foo\|bar\|"hello world") | 따옴표는 정확한 구문을 의미 |
| WHERE y='foo' AND x NOT IN ('foo','bar') | @y:foo (-@x:foo) (-@x:bar) |
| WHERE x NOT IN ('foo','bar') | -@x:(foo\|bar) |
| WHERE num BETWEEN 10 AND 20 | @num:[10 20] |
| WHERE num >= 10 | @num:[10 +inf] |
| WHERE num > 10 | @num:[(10 +inf] |
| WHERE num < 10 | @num:[-inf (10] |
| WHERE num <= 10 | @num:[-inf 10] |
| WHERE num < 10 OR num > 20 | @num:[-inf (10] \| @num:[(20 +inf] |
| WHERE name LIKE 'john%' | @name:john* |

## 기술 참고 사항

쿼리 파서는 Lemon Parser Generator와 Ragel 기반 렉서를 사용하여 만들어졌습니다. `DIALECT 2` 문법 정의는 [이 git 저장소](https://github.com/RediSearch/RediSearch/blob/master/src/query_parser/v2/parser.y)에서 볼 수 있습니다.

[search-default-dialect](../administration/configuration.md#search-default-dialect) 설정 매개변수도 참고할 수 있습니다.
