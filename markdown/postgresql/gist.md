<!-- 원문: https://www.postgresql.org/docs/19/gist.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 65.2. GiST 인덱스 {#GIST}

## 65.2.1. 소개 {#GIST-INTRO}

GiST는 Generalized Search Tree(일반화된 검색 트리)의 약자입니다. 이는 임의의 인덱싱 방식을 구현할 기본 템플릿 역할을 하는, 균형 잡힌 트리 구조의 접근 메서드입니다. B-tree, R-tree를 비롯한 많은 인덱싱 방식을 GiST로 구현할 수 있습니다.

GiST의 장점 하나는 데이터베이스 전문가가 아니라 데이터 타입 도메인의 전문가가 적절한 접근 메서드를 갖춘 사용자 정의 데이터 타입을 개발할 수 있게 해 준다는 것입니다.

여기에 있는 정보 가운데 일부는 캘리포니아 대학교 버클리의 GiST 인덱싱 프로젝트 [웹사이트](http://gist.cs.berkeley.edu/)와 Marcel Kornacker의 논문 [Access Methods for Next-Generation Database Systems](http://www.sai.msu.su/~megera/postgres/gist/papers/concurrency/access-methods-for-next-generation.pdf.gz)에서 가져온 것입니다. PostgreSQL의 GiST 구현은 주로 Teodor Sigaev와 Oleg Bartunov가 유지 관리하며, 추가 정보는 이들의 [웹사이트](http://www.sai.msu.su/~megera/postgres/gist/)에 있습니다.

## 65.2.2. 내장 연산자 클래스 {#GIST-BUILTIN-OPCLASSES}

핵심 PostgreSQL 배포판에는 [표 65.1](#GIST-BUILTIN-OPCLASSES-TABLE)에 나와 있는 GiST 연산자 클래스가 포함되어 있습니다. ([부록 F](contrib.md)에 설명된 선택적 모듈 가운데 일부는 추가 GiST 연산자 클래스를 제공합니다.)

<a id="GIST-BUILTIN-OPCLASSES-TABLE"></a>**표 65.1. 내장 GiST 연산자 클래스**

| 이름 | 인덱싱 가능한 연산자 | 정렬 연산자 |
| --- | --- | --- |
| `box_ops` | `<< (box, box)` | `<-> (box, point)` |
| `box_ops` | `&< (box, box)` | `<-> (box, point)` |
| `box_ops` | `&& (box, box)` | `<-> (box, point)` |
| `box_ops` | `&> (box, box)` | `<-> (box, point)` |
| `box_ops` | `>> (box, box)` | `<-> (box, point)` |
| `box_ops` | `~= (box, box)` | `<-> (box, point)` |
| `box_ops` | `@> (box, box)` | `<-> (box, point)` |
| `box_ops` | `<@ (box, box)` | `<-> (box, point)` |
| `box_ops` | `&<| (box, box)` | `<-> (box, point)` |
| `box_ops` | `<<| (box, box)` | `<-> (box, point)` |
| `box_ops` | `|>> (box, box)` | `<-> (box, point)` |
| `box_ops` | `|&> (box, box)` | `<-> (box, point)` |
| `circle_ops` | `<< (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `&< (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `&> (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `>> (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `<@ (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `@> (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `~= (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `&& (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `|>> (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `<<| (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `&<| (circle, circle)` | `<-> (circle, point)` |
| `circle_ops` | `|&> (circle, circle)` | `<-> (circle, point)` |
| `inet_ops` | `<< (inet, inet)` |  |
| `inet_ops` | `<<= (inet, inet)` |  |
| `inet_ops` | `>> (inet, inet)` |  |
| `inet_ops` | `>>= (inet, inet)` |  |
| `inet_ops` | `= (inet, inet)` |  |
| `inet_ops` | `<> (inet, inet)` |  |
| `inet_ops` | `< (inet, inet)` |  |
| `inet_ops` | `<= (inet, inet)` |  |
| `inet_ops` | `> (inet, inet)` |  |
| `inet_ops` | `>= (inet, inet)` |  |
| `inet_ops` | `&& (inet, inet)` |  |
| `multirange_ops` | `= (anymultirange, anymultirange)` |  |
| `multirange_ops` | `&& (anymultirange, anymultirange)` |  |
| `multirange_ops` | `&& (anymultirange, anyrange)` |  |
| `multirange_ops` | `@> (anymultirange, anyelement)` |  |
| `multirange_ops` | `@> (anymultirange, anymultirange)` |  |
| `multirange_ops` | `@> (anymultirange, anyrange)` |  |
| `multirange_ops` | `<@ (anymultirange, anymultirange)` |  |
| `multirange_ops` | `<@ (anymultirange, anyrange)` |  |
| `multirange_ops` | `<< (anymultirange, anymultirange)` |  |
| `multirange_ops` | `<< (anymultirange, anyrange)` |  |
| `multirange_ops` | `>> (anymultirange, anymultirange)` |  |
| `multirange_ops` | `>> (anymultirange, anyrange)` |  |
| `multirange_ops` | `&< (anymultirange, anymultirange)` |  |
| `multirange_ops` | `&< (anymultirange, anyrange)` |  |
| `multirange_ops` | `&> (anymultirange, anymultirange)` |  |
| `multirange_ops` | `&> (anymultirange, anyrange)` |  |
| `multirange_ops` | `-|- (anymultirange, anymultirange)` |  |
| `multirange_ops` | `-|- (anymultirange, anyrange)` |  |
| `point_ops` | `|>> (point, point)` | `<-> (point, point)` |
| `point_ops` | `<< (point, point)` | `<-> (point, point)` |
| `point_ops` | `>> (point, point)` | `<-> (point, point)` |
| `point_ops` | `<<| (point, point)` | `<-> (point, point)` |
| `point_ops` | `~= (point, point)` | `<-> (point, point)` |
| `point_ops` | `<@ (point, box)` | `<-> (point, point)` |
| `point_ops` | `<@ (point, polygon)` | `<-> (point, point)` |
| `point_ops` | `<@ (point, circle)` | `<-> (point, point)` |
| `poly_ops` | `<< (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `&< (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `&> (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `>> (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `<@ (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `@> (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `~= (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `&& (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `<<| (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `&<| (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `|&> (polygon, polygon)` | `<-> (polygon, point)` |
| `poly_ops` | `|>> (polygon, polygon)` | `<-> (polygon, point)` |
| `range_ops` | `= (anyrange, anyrange)` |  |
| `range_ops` | `&& (anyrange, anyrange)` |  |
| `range_ops` | `&& (anyrange, anymultirange)` |  |
| `range_ops` | `@> (anyrange, anyelement)` |  |
| `range_ops` | `@> (anyrange, anyrange)` |  |
| `range_ops` | `@> (anyrange, anymultirange)` |  |
| `range_ops` | `<@ (anyrange, anyrange)` |  |
| `range_ops` | `<@ (anyrange, anymultirange)` |  |
| `range_ops` | `<< (anyrange, anyrange)` |  |
| `range_ops` | `<< (anyrange, anymultirange)` |  |
| `range_ops` | `>> (anyrange, anyrange)` |  |
| `range_ops` | `>> (anyrange, anymultirange)` |  |
| `range_ops` | `&< (anyrange, anyrange)` |  |
| `range_ops` | `&< (anyrange, anymultirange)` |  |
| `range_ops` | `&> (anyrange, anyrange)` |  |
| `range_ops` | `&> (anyrange, anymultirange)` |  |
| `range_ops` | `-|- (anyrange, anyrange)` |  |
| `range_ops` | `-|- (anyrange, anymultirange)` |  |
| `tsquery_ops` | `<@ (tsquery, tsquery)` |  |
| `tsquery_ops` | `@> (tsquery, tsquery)` |  |
| `tsvector_ops` | `@@ (tsvector, tsquery)` |  |

역사적인 이유로 `inet_ops` 연산자 클래스는 `inet`과 `cidr` 타입의 기본 클래스가 아닙니다. 사용하려면 `CREATE INDEX`에서 클래스 이름을 언급하세요. 예를 들면 다음과 같습니다

```sql
CREATE INDEX ON my_table USING GIST (my_inet_column inet_ops);
```

## 65.2.3. 확장성 {#GIST-EXTENSIBILITY}

전통적으로 새로운 인덱스 접근 메서드를 구현하는 것은 어려운 작업이 많이 필요한 일이었습니다. 잠금 관리자와 미리 쓰기 로그 같은 데이터베이스의 내부 작동 방식을 이해해야 했습니다. GiST 인터페이스는 추상화 수준이 높아서, 접근 메서드 구현자는 접근하는 데이터 타입의 의미 체계만 구현하면 됩니다. 동시성, 로깅, 트리 구조 검색은 GiST 계층 자체가 처리합니다.

이 확장성을, 처리할 수 있는 데이터 측면에서 다른 표준 검색 트리가 갖는 확장성과 혼동해서는 안 됩니다. 예를 들어 PostgreSQL은 확장 가능한 B-tree와 해시 인덱스를 지원합니다. 이는 PostgreSQL을 사용하여 원하는 모든 데이터 타입에 대해 B-tree나 해시를 구축할 수 있다는 의미입니다. 하지만 B-tree는 범위 술어(`<`, `=`, `>`)만 지원하고, 해시 인덱스는 같음 쿼리만 지원합니다.

따라서 예를 들어 이미지 모음을 PostgreSQL B-tree로 인덱싱하면 "imagex가 imagey와 같은가", "imagex가 imagey보다 작은가", "imagex가 imagey보다 큰가"와 같은 쿼리만 실행할 수 있습니다. 이 맥락에서 "같음", "보다 작음", "보다 큼"을 어떻게 정의하느냐에 따라 이것이 유용할 수도 있습니다. 하지만 GiST 기반 인덱스를 사용하면 "말의 모든 이미지를 찾아라"나 "노출이 과도한 모든 이미지를 찾아라"와 같은 도메인별 질문을 할 방법을 만들 수 있습니다.

GiST 접근 메서드가 작동하게 하는 데 필요한 것은 트리에 있는 키의 동작을 정의하는 몇 가지 사용자 정의 메서드를 구현하는 것뿐입니다. 물론 멋진 쿼리를 지원하려면 이 메서드들도 꽤 정교해야 하지만, 모든 표준 쿼리(B-tree, R-tree 등)에 대해서는 비교적 간단합니다. 요컨대 GiST는 확장성을 일반성, 코드 재사용, 깔끔한 인터페이스와 결합합니다.

GiST용 인덱스 연산자 클래스가 반드시 제공해야 하는 메서드는 다섯 가지이고, 선택적인 메서드는 일곱 가지입니다. 인덱스의 정확성은 `same`, `consistent`, `union` 메서드를 올바르게 구현하여 보장되고, 인덱스의 효율성(크기와 속도)은 `penalty`와 `picksplit` 메서드에 달려 있습니다. 선택적 메서드 두 가지는 `compress`와 `decompress`로, 인덱스가 인덱싱하는 데이터와 다른 타입의 키나 그 타입의 압축된 표현인 키를 저장할 수 있게 합니다. 선택적인 여덟 번째 메서드 `distance`는 연산자 클래스가 순서 있는 스캔(최근접 이웃 검색)을 지원하려는 경우에 필요합니다. 선택적인 아홉 번째 메서드 `fetch`는 `compress` 메서드를 생략한 경우를 제외하고 연산자 클래스가 인덱스 전용 스캔을 지원하려는 경우에 필요합니다. 선택적인 열 번째 메서드 `options`는 연산자 클래스에 사용자가 지정하는 매개변수가 있는 경우에 필요합니다. 선택적인 열한 번째 메서드 `sortsupport`는 GiST 인덱스 구축 속도를 높이는 데 사용됩니다. 선택적인 열두 번째 메서드 `stratnum`은 (`src/include/access/cmptype.h`의) 비교 타입을 연산자 클래스가 사용하는 전략 번호로 변환하는 데 사용됩니다. 이를 통해 핵심 코드가 시간 제약 조건 인덱스를 위한 연산자를 찾을 수 있습니다. 이 모든 메서드는 아래에서 더 자세히 설명합니다.

`consistent`
:   인덱스 항목 `p`와 쿼리 값 `q`가 주어지면, 이 함수는 인덱스 항목이 쿼리와 "일관되는지" 결정합니다. 즉 인덱스 항목이 나타내는 어떤 행에 대해 술어 "`indexed_column indexable_operator q`"가 참일 수 있는지를 결정합니다. 리프 인덱스 항목의 경우 이는 인덱싱 가능한 조건을 테스트하는 것과 같고, 내부 트리 노드의 경우 이는 트리 노드가 나타내는 인덱스의 하위 트리를 스캔할 필요가 있는지를 결정합니다. 결과가 `true`이면 `recheck` 플래그도 반환해야 합니다. 이 플래그는 술어가 확실히 참인지 아니면 참일 가능성이 있을 뿐인지를 나타냅니다. `recheck` = `false`이면 인덱스가 술어 조건을 정확하게 테스트한 것이고, `recheck` = `true`이면 그 행은 후보 일치일 뿐입니다. 이 경우 시스템은 실제 행 값에 대해 `indexable_operator`를 자동으로 평가하여 정말로 일치하는지 확인합니다. 이 관례 덕분에 GiST는 손실이 없는 인덱스 구조와 손실이 있는 인덱스 구조를 모두 지원할 수 있습니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_consistent(internal, data_type, smallint, oid, internal)
    RETURNS bool
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_consistent);

    Datum
    my_consistent(PG_FUNCTION_ARGS)
    {
        GISTENTRY  *entry = (GISTENTRY *) PG_GETARG_POINTER(0);
        data_type  *query = PG_GETARG_DATA_TYPE_P(1);
        StrategyNumber strategy = (StrategyNumber) PG_GETARG_UINT16(2);
    #ifdef NOT_USED
        Oid         subtype = PG_GETARG_OID(3);
    #endif
        bool       *recheck = (bool *) PG_GETARG_POINTER(4);
        data_type  *key = DatumGetDataType(entry->key);
        bool        retval;

        /*
         * determine return value as a function of strategy, key and query.
         *
         * Use GIST_LEAF(entry) to know where you're called in the index tree,
         * which comes handy when supporting the = operator for example (you could
         * check for non empty union() in non-leaf nodes and equality in leaf
         * nodes).
         */

        *recheck = true;        /* or false if check is exact */

        PG_RETURN_BOOL(retval);
    }
    ```

    여기에서 `key`는 인덱스의 요소이고 `query`는 인덱스에서 찾는 값입니다. `StrategyNumber` 매개변수는 연산자 클래스의 어떤 연산자가 적용되는지를 나타냅니다. 이는 `CREATE OPERATOR CLASS` 명령에 있는 연산자 번호 가운데 하나와 일치합니다.

    클래스에 어떤 연산자를 포함했는지에 따라 `query`의 데이터 타입이 연산자마다 다를 수 있습니다. 그 타입은 연산자의 오른쪽에 있는 타입이 되며, 이는 왼쪽에 나타나는 인덱싱된 데이터 타입과 다를 수 있기 때문입니다. (위의 코드 골격은 한 가지 타입만 가능하다고 가정합니다. 그렇지 않으면 `query` 인수 값을 가져오는 방법이 연산자에 따라 달라져야 합니다.) 실제 타입이 연산자에 따라 다른 것일 수 있더라도, `consistent` 함수의 SQL 선언에서는 `query` 인수에 연산자 클래스의 인덱싱된 데이터 타입을 사용하는 것이 좋습니다.

`union`
:   이 메서드는 트리의 정보를 통합합니다. 항목의 집합이 주어지면, 이 함수는 주어진 모든 항목을 나타내는 새 인덱스 항목을 생성합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_union(internal, internal)
    RETURNS storage_type
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_union);

    Datum
    my_union(PG_FUNCTION_ARGS)
    {
        GistEntryVector *entryvec = (GistEntryVector *) PG_GETARG_POINTER(0);
        GISTENTRY  *ent = entryvec->vector;
        data_type  *out,
                   *tmp,
                   *old;
        int         numranges,
                    i = 0;

        numranges = entryvec->n;
        tmp = DatumGetDataType(ent[0].key);
        out = tmp;

        if (numranges == 1)
        {
            out = data_type_deep_copy(tmp);

            PG_RETURN_DATA_TYPE_P(out);
        }

        for (i = 1; i < numranges; i++)
        {
            old = out;
            tmp = DatumGetDataType(ent[i].key);
            out = my_union_implementation(out, tmp);
        }

        PG_RETURN_DATA_TYPE_P(out);
    }
    ```

    보시다시피 이 골격에서는 `union(X, Y, Z) = union(union(X, Y), Z)`인 데이터 타입을 다루고 있습니다. 이 GiST 지원 메서드에 적절한 합집합 알고리즘을 구현하면, 그렇지 않은 데이터 타입도 쉽게 지원할 수 있습니다.

    `union` 함수의 결과는 인덱스의 저장 타입이 무엇이든 그 타입의 값이어야 합니다(저장 타입은 인덱스 열의 타입과 다를 수도 있고 같을 수도 있습니다). `union` 함수는 새로 `palloc()`한 메모리에 대한 포인터를 반환해야 합니다. 타입 변경이 없더라도 입력 값을 그대로 반환할 수는 없습니다.

    위에 나와 있듯이 `union` 함수의 첫 번째 `internal` 인수는 실제로 `GistEntryVector` 포인터입니다. 두 번째 인수는 정수 변수에 대한 포인터이며 무시할 수 있습니다. (예전에는 `union` 함수가 결과 값의 크기를 그 변수에 저장해야 했지만 이제는 그럴 필요가 없습니다.)

`compress`
:   데이터 항목을 인덱스 페이지의 물리적 저장에 적합한 형식으로 변환합니다. `compress` 메서드를 생략하면 데이터 항목이 수정 없이 인덱스에 저장됩니다.

    인덱스에 저장되는 데이터 타입이 인덱싱하는 데이터 타입과 다르면, `CREATE OPERATOR CLASS` 명령의 `STORAGE` 옵션을 사용하여 이를 정의하세요. 하지만 `STORAGE` 데이터 타입은 인덱스 항목의 물리적 속성(`typlen`, `typbyval`, `typalign` 어트리뷰트)을 정의하는 데에만 사용된다는 점에 유의하세요. 저장된 데이텀이 그 속성과 일치하는 한, 인덱스 데이텀에 실제로 무엇이 들어 있는지는 `compress`와 `decompress` 메서드가 제어합니다. 두 표현이 모두 `STORAGE` 데이터 타입과 일치하는 한, `compress`가 리프 키에 대해 더 높은 수준의 인덱스 페이지에 있는 키와 다른 표현을 만들어 내는 것이 허용됩니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_compress(internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_compress);

    Datum
    my_compress(PG_FUNCTION_ARGS)
    {
        GISTENTRY  *entry = (GISTENTRY *) PG_GETARG_POINTER(0);
        GISTENTRY  *retval;

        if (entry->leafkey)
        {
            /* replace entry->key with a compressed version */
            compressed_data_type *compressed_data = palloc_object(compressed_data_type);

            /* fill *compressed_data from entry->key ... */

            retval = palloc_object(GISTENTRY);
            gistentryinit(*retval, PointerGetDatum(compressed_data),
                          entry->rel, entry->page, entry->offset, FALSE);
        }
        else
        {
            /* typically we needn't do anything with non-leaf entries */
            retval = entry;
        }

        PG_RETURN_POINTER(retval);
    }
    ```

    물론 리프 노드를 압축하려면 `compressed_data_type`을 변환할 특정 타입에 맞게 바꿔야 합니다.

`decompress`
:   데이터 항목의 저장된 표현을 연산자 클래스의 다른 GiST 메서드가 조작할 수 있는 형식으로 변환합니다. `decompress` 메서드를 생략하면 다른 GiST 메서드가 저장된 데이터 형식을 직접 다룰 수 있다고 가정합니다. (`decompress`가 반드시 `compress` 메서드의 역은 아닙니다. 특히 `compress`에 손실이 있으면 `decompress`가 원래 데이터를 정확하게 재구성하는 것은 불가능합니다. 다른 GiST 메서드에 데이터의 완전한 재구성이 필요하지 않을 수 있으므로, `decompress`가 반드시 `fetch`와 동등한 것도 아닙니다.)

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_decompress(internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_decompress);

    Datum
    my_decompress(PG_FUNCTION_ARGS)
    {
        PG_RETURN_POINTER(PG_GETARG_POINTER(0));
    }
    ```

    위의 골격은 압축 해제가 필요하지 않은 경우에 적합합니다. (물론 이런 경우에는 메서드를 아예 생략하는 것이 훨씬 더 쉬우며 권장됩니다.)

`penalty`
:   트리의 특정 가지에 새 항목을 삽입하는 "비용"을 나타내는 값을 반환합니다. 항목은 트리에서 `penalty`가 가장 작은 경로를 따라 삽입됩니다. `penalty`가 반환하는 값은 음수가 아니어야 합니다. 음수 값이 반환되면 0으로 취급됩니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_penalty(internal, internal, internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;  -- in some cases penalty functions need not be strict
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_penalty);

    Datum
    my_penalty(PG_FUNCTION_ARGS)
    {
        GISTENTRY  *origentry = (GISTENTRY *) PG_GETARG_POINTER(0);
        GISTENTRY  *newentry = (GISTENTRY *) PG_GETARG_POINTER(1);
        float      *penalty = (float *) PG_GETARG_POINTER(2);
        data_type  *orig = DatumGetDataType(origentry->key);
        data_type  *new = DatumGetDataType(newentry->key);

        *penalty = my_penalty_implementation(orig, new);
        PG_RETURN_POINTER(penalty);
    }
    ```

    역사적인 이유로 `penalty` 함수는 단순히 `float` 결과를 반환하지 않습니다. 대신 세 번째 인수가 가리키는 위치에 값을 저장해야 합니다. 그 인수의 주소를 다시 전달하는 것이 관례이기는 하지만 반환값 자체는 무시됩니다.

    `penalty` 함수는 인덱스의 좋은 성능에 매우 중요합니다. 삽입할 때 트리에서 새 항목을 추가할 위치를 고르면서 어떤 가지를 따라갈지 결정하는 데 사용됩니다. 쿼리할 때는 인덱스의 균형이 잘 잡혀 있을수록 조회가 빨라집니다.

`picksplit`
:   인덱스 페이지 분할이 필요할 때, 이 함수는 페이지의 어떤 항목을 이전 페이지에 남기고 어떤 항목을 새 페이지로 옮길지 결정합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_picksplit(internal, internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_picksplit);

    Datum
    my_picksplit(PG_FUNCTION_ARGS)
    {
        GistEntryVector *entryvec = (GistEntryVector *) PG_GETARG_POINTER(0);
        GIST_SPLITVEC *v = (GIST_SPLITVEC *) PG_GETARG_POINTER(1);
        OffsetNumber maxoff = entryvec->n - 1;
        GISTENTRY  *ent = entryvec->vector;
        int         i,
                    nbytes;
        OffsetNumber *left,
                   *right;
        data_type  *tmp_union;
        data_type  *unionL;
        data_type  *unionR;
        GISTENTRY **raw_entryvec;

        maxoff = entryvec->n - 1;
        nbytes = (maxoff + 1) * sizeof(OffsetNumber);

        v->spl_left = (OffsetNumber *) palloc(nbytes);
        left = v->spl_left;
        v->spl_nleft = 0;

        v->spl_right = (OffsetNumber *) palloc(nbytes);
        right = v->spl_right;
        v->spl_nright = 0;

        unionL = NULL;
        unionR = NULL;

        /* Initialize the raw entry vector. */
        raw_entryvec = (GISTENTRY **) malloc(entryvec->n * sizeof(void *));
        for (i = FirstOffsetNumber; i <= maxoff; i = OffsetNumberNext(i))
            raw_entryvec[i] = &(entryvec->vector[i]);

        for (i = FirstOffsetNumber; i <= maxoff; i = OffsetNumberNext(i))
        {
            int         real_index = raw_entryvec[i] - entryvec->vector;

            tmp_union = DatumGetDataType(entryvec->vector[real_index].key);
            Assert(tmp_union != NULL);

            /*
             * Choose where to put the index entries and update unionL and unionR
             * accordingly. Append the entries to either v->spl_left or
             * v->spl_right, and care about the counters.
             */

            if (my_choice_is_left(unionL, curl, unionR, curr))
            {
                if (unionL == NULL)
                    unionL = tmp_union;
                else
                    unionL = my_union_implementation(unionL, tmp_union);

                *left = real_index;
                ++left;
                ++(v->spl_nleft);
            }
            else
            {
                /*
                 * Same on the right
                 */
            }
        }

        v->spl_ldatum = DataTypeGetDatum(unionL);
        v->spl_rdatum = DataTypeGetDatum(unionR);
        PG_RETURN_POINTER(v);
    }
    ```

    `picksplit` 함수의 결과는 전달받은 `v` 구조체를 수정하는 방식으로 전달된다는 점에 주목하세요. `v`의 주소를 다시 전달하는 것이 관례이기는 하지만 반환값 자체는 무시됩니다.

    `penalty`와 마찬가지로 `picksplit` 함수도 인덱스의 좋은 성능에 매우 중요합니다. 적절한 `penalty`와 `picksplit` 구현을 설계하는 것이 성능 좋은 GiST 인덱스를 구현하는 일의 어려운 점입니다.

`same`
:   두 인덱스 항목이 동일하면 true를, 그렇지 않으면 false를 반환합니다. ("인덱스 항목"은 인덱스의 저장 타입의 값이며, 반드시 원래 인덱스 열의 타입인 것은 아닙니다.)

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_same(storage_type, storage_type, internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_same);

    Datum
    my_same(PG_FUNCTION_ARGS)
    {
        prefix_range *v1 = PG_GETARG_PREFIX_RANGE_P(0);
        prefix_range *v2 = PG_GETARG_PREFIX_RANGE_P(1);
        bool       *result = (bool *) PG_GETARG_POINTER(2);

        *result = my_eq(v1, v2);
        PG_RETURN_POINTER(result);
    }
    ```

    역사적인 이유로 `same` 함수는 단순히 불리언 결과를 반환하지 않습니다. 대신 세 번째 인수가 가리키는 위치에 플래그를 저장해야 합니다. 그 인수의 주소를 다시 전달하는 것이 관례이기는 하지만 반환값 자체는 무시됩니다.

`distance`
:   인덱스 항목 `p`와 쿼리 값 `q`가 주어지면, 이 함수는 쿼리 값에서 인덱스 항목까지의 "거리"를 결정합니다. 연산자 클래스에 순서 연산자가 하나라도 들어 있으면 이 함수를 제공해야 합니다. 순서 연산자를 사용하는 쿼리는 "거리" 값이 가장 작은 인덱스 항목을 먼저 반환하는 방식으로 구현되므로, 결과는 연산자의 의미 체계와 일관되어야 합니다. 리프 인덱스 항목의 경우 결과는 단순히 그 인덱스 항목까지의 거리를 나타냅니다. 내부 트리 노드의 경우 결과는 어떤 자식 항목이든 가질 수 있는 가장 작은 거리여야 합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_distance(internal, data_type, smallint, oid, internal)
    RETURNS float8
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_distance);

    Datum
    my_distance(PG_FUNCTION_ARGS)
    {
        GISTENTRY  *entry = (GISTENTRY *) PG_GETARG_POINTER(0);
        data_type  *query = PG_GETARG_DATA_TYPE_P(1);
        StrategyNumber strategy = (StrategyNumber) PG_GETARG_UINT16(2);
    #ifdef NOT_USED
        Oid         subtype = PG_GETARG_OID(3);
        bool       *recheck = (bool *) PG_GETARG_POINTER(4);
    #endif
        data_type  *key = DatumGetDataType(entry->key);
        double      retval;

        /*
         * determine return value as a function of strategy, key and query.
         */

        PG_RETURN_FLOAT8(retval);
    }
    ```

    `distance` 함수의 인수는 `consistent` 함수의 인수와 동일합니다.

    결과가 항목의 실제 거리보다 절대 크지 않은 한, 거리를 결정할 때 어느 정도의 근사가 허용됩니다. 따라서 예를 들어 기하 응용에서는 보통 경계 상자까지의 거리로 충분합니다. 내부 트리 노드의 경우 반환하는 거리는 어떤 자식 노드까지의 거리보다도 크지 않아야 합니다. 반환하는 거리가 정확하지 않으면 함수가 `*recheck`를 true로 설정해야 합니다. (내부 트리 노드에는 그럴 필요가 없습니다. 내부 트리 노드의 계산은 항상 정확하지 않은 것으로 가정합니다.) 이 경우 실행기는 힙에서 튜플을 가져온 뒤에 정확한 거리를 계산하고, 필요하면 튜플의 순서를 다시 정합니다.

    거리 함수가 어떤 리프 노드에 대해서든 `*recheck = true`를 반환하면, 원래 순서 연산자의 반환 타입은 `float8`이나 `float4`여야 하고 거리 함수의 결과 값은 원래 순서 연산자의 결과 값과 비교할 수 있어야 합니다. 실행기가 거리 함수의 결과와 다시 계산한 순서 연산자의 결과를 모두 사용하여 정렬하기 때문입니다. 그 밖의 경우에는 결과 값의 상대적 순서가 순서 연산자가 반환하는 순서와 일치하는 한, 거리 함수의 결과 값은 어떤 유한한 `float8` 값이든 될 수 있습니다. (무한대와 음의 무한대는 null 같은 경우를 처리하는 데 내부적으로 사용되므로, `distance` 함수가 이 값들을 반환하는 것은 권장되지 않습니다.)

`fetch`
:   인덱스 전용 스캔을 위해, 데이터 항목의 압축된 인덱스 표현을 원래 데이터 타입으로 변환합니다. 반환하는 데이터는 원래 인덱싱된 값의 정확하고 손실 없는 사본이어야 합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_fetch(internal)
    RETURNS internal
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    인수는 `GISTENTRY` 구조체에 대한 포인터입니다. 진입 시 그 `key` 필드에는 NULL이 아닌 리프 데이텀이 압축된 형식으로 들어 있습니다. 반환값은 또 다른 `GISTENTRY` 구조체이며, 그 `key` 필드에는 같은 데이텀이 압축되지 않은 원래 형식으로 들어 있습니다. 연산자 클래스의 compress 함수가 리프 항목에 대해 아무것도 하지 않으면 `fetch` 메서드는 인수를 그대로 반환할 수 있습니다. 또는 연산자 클래스에 compress 함수가 없으면, `fetch` 메서드는 필연적으로 아무 작업도 하지 않게 되므로 마찬가지로 생략할 수 있습니다.

    그러면 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_fetch);

    Datum
    my_fetch(PG_FUNCTION_ARGS)
    {
        GISTENTRY  *entry = (GISTENTRY *) PG_GETARG_POINTER(0);
        input_data_type *in = DatumGetPointer(entry->key);
        fetched_data_type *fetched_data;
        GISTENTRY  *retval;

        retval = palloc_object(GISTENTRY);
        fetched_data = palloc_object(fetched_data_type);

        /*
         * Convert 'fetched_data' into the a Datum of the original datatype.
         */

        /* fill *retval from fetched_data. */
        gistentryinit(*retval, PointerGetDatum(converted_datum),
                      entry->rel, entry->page, entry->offset, FALSE);

        PG_RETURN_POINTER(retval);
    }
    ```

    compress 메서드가 리프 항목에 대해 손실이 있으면, 연산자 클래스는 인덱스 전용 스캔을 지원할 수 없으며 `fetch` 함수를 정의해서는 안 됩니다.

`options`
:   연산자 클래스의 동작을 제어하는, 사용자에게 보이는 매개변수를 정의할 수 있게 합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_options(internal)
    RETURNS void
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    이 함수에는 `local_relopts` 구조체에 대한 포인터가 전달되며, 이 구조체를 연산자 클래스별 옵션의 집합으로 채워야 합니다. 이 옵션은 `PG_HAS_OPCLASS_OPTIONS()`와 `PG_GET_OPCLASS_OPTIONS()` 매크로를 사용하여 다른 지원 함수에서 접근할 수 있습니다.

    my_options()의 구현과 다른 지원 함수에서 매개변수를 사용하는 예는 다음과 같습니다.

    ```text
    typedef enum MyEnumType
    {
        MY_ENUM_ON,
        MY_ENUM_OFF,
        MY_ENUM_AUTO
    } MyEnumType;

    typedef struct
    {
        int32   vl_len_;    /* varlena header (do not touch directly!) */
        int     int_param;  /* integer parameter */
        double  real_param; /* real parameter */
        MyEnumType enum_param; /* enum parameter */
        int     str_param;  /* string parameter */
    } MyOptionsStruct;

    /* String representation of enum values */
    static relopt_enum_elt_def myEnumValues[] =
    {
        {"on", MY_ENUM_ON},
        {"off", MY_ENUM_OFF},
        {"auto", MY_ENUM_AUTO},
        {(const char *) NULL}   /* list terminator */
    };

    static char *str_param_default = "default";

    /*
     * Sample validator: checks that string is not longer than 8 bytes.
     */
    static void
    validate_my_string_relopt(const char *value)
    {
        if (strlen(value) > 8)
            ereport(ERROR,
                    (errcode(ERRCODE_INVALID_PARAMETER_VALUE),
                     errmsg("str_param must be at most 8 bytes")));
    }

    /*
     * Sample filler: switches characters to lower case.
     */
    static Size
    fill_my_string_relopt(const char *value, void *ptr)
    {
        char   *tmp = str_tolower(value, strlen(value), DEFAULT_COLLATION_OID);
        int     len = strlen(tmp);

        if (ptr)
            strcpy(ptr, tmp);

        pfree(tmp);
        return len + 1;
    }

    PG_FUNCTION_INFO_V1(my_options);

    Datum
    my_options(PG_FUNCTION_ARGS)
    {
        local_relopts *relopts = (local_relopts *) PG_GETARG_POINTER(0);

        init_local_reloptions(relopts, sizeof(MyOptionsStruct));
        add_local_int_reloption(relopts, "int_param", "integer parameter",
                                100, 0, 1000000,
                                offsetof(MyOptionsStruct, int_param));
        add_local_real_reloption(relopts, "real_param", "real parameter",
                                 1.0, 0.0, 1000000.0,
                                 offsetof(MyOptionsStruct, real_param));
        add_local_enum_reloption(relopts, "enum_param", "enum parameter",
                                 myEnumValues, MY_ENUM_ON,
                                 "Valid values are: \"on\", \"off\" and \"auto\".",
                                 offsetof(MyOptionsStruct, enum_param));
        add_local_string_reloption(relopts, "str_param", "string parameter",
                                   str_param_default,
                                   &validate_my_string_relopt,
                                   &fill_my_string_relopt,
                                   offsetof(MyOptionsStruct, str_param));

        PG_RETURN_VOID();
    }

    PG_FUNCTION_INFO_V1(my_compress);

    Datum
    my_compress(PG_FUNCTION_ARGS)
    {
        int     int_param = 100;
        double  real_param = 1.0;
        MyEnumType enum_param = MY_ENUM_ON;
        char   *str_param = str_param_default;

        /*
         * Normally, when opclass contains 'options' method, then options are always
         * passed to support functions.  However, if you add 'options' method to
         * existing opclass, previously defined indexes have no options, so the
         * check is required.
         */
        if (PG_HAS_OPCLASS_OPTIONS())
        {
            MyOptionsStruct *options = (MyOptionsStruct *) PG_GET_OPCLASS_OPTIONS();

            int_param = options->int_param;
            real_param = options->real_param;
            enum_param = options->enum_param;
            str_param = GET_STRING_RELOPTION(options, str_param);
        }

        /* the rest implementation of support function */
    }
    ```

    GiST에서 키의 표현은 유연하므로 사용자가 지정한 매개변수에 따라 달라질 수 있습니다. 예를 들어 키 시그니처의 길이를 지정할 수 있습니다. 예제는 `gtsvector_options()`를 참고하세요.

`sortsupport`
:   지역성을 보존하는 방식으로 데이터를 정렬하는 비교 함수를 반환합니다. `CREATE INDEX`와 `REINDEX` 명령이 이를 사용합니다. 생성된 인덱스의 품질은 비교 함수가 결정하는 정렬 순서가 입력의 지역성을 얼마나 잘 보존하는지에 달려 있습니다.

    `sortsupport` 메서드는 선택 사항입니다. 제공하지 않으면 `CREATE INDEX`는 `penalty`와 `picksplit` 함수를 사용하여 각 튜플을 트리에 삽입하는 방식으로 인덱스를 구축하는데, 이는 훨씬 느립니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_sortsupport(internal)
    RETURNS void
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    인수는 `SortSupport` 구조체에 대한 포인터입니다. 최소한 함수는 이 구조체의 comparator 필드를 채워야 합니다. comparator는 비교할 두 개의 Datum과 `SortSupport` 구조체에 대한 포인터, 이렇게 세 인수를 받습니다. 두 Datum은 인덱스에 저장되는 형식, 즉 `compress` 메서드가 반환하는 형식으로 된 두 개의 인덱싱된 값입니다. 전체 API는 `src/include/utils/sortsupport.h`에 정의되어 있습니다.

    그러면 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_sortsupport);

    static int
    my_fastcmp(Datum x, Datum y, SortSupport ssup)
    {
      /* establish order between x and y by computing some sorting value z */

      int z1 = ComputeSpatialCode(x);
      int z2 = ComputeSpatialCode(y);

      return z1 == z2 ? 0 : z1 > z2 ? 1 : -1;
    }

    Datum
    my_sortsupport(PG_FUNCTION_ARGS)
    {
      SortSupport ssup = (SortSupport) PG_GETARG_POINTER(0);

      ssup->comparator = my_fastcmp;
      PG_RETURN_VOID();
    }
    ```

`translate_cmptype`
:   `src/include/access/cmptype.h`의 `CompareType` 값이 주어지면, 일치하는 기능에 대해 이 연산자 클래스가 사용하는 전략 번호를 반환합니다. 연산자 클래스에 일치하는 전략이 없으면 함수는 `InvalidStrategy`를 반환해야 합니다.

    이는 시간 인덱스 제약 조건(즉 `PRIMARY KEY`와 `UNIQUE`)에 사용됩니다. 연산자 클래스가 이 함수를 제공하고 이 함수가 `COMPARE_EQ`에 대한 결과를 반환하면, 그 연산자 클래스를 인덱스 제약 조건에서 `WITHOUT OVERLAPS`가 아닌 부분에 사용할 수 있습니다.

    이 지원 함수는 인덱스 접근 메서드 콜백 함수 `amtranslatecmptype`에 해당합니다([63.2절](https://www.postgresql.org/docs/19/index-functions.html) 참고). GiST 인덱스 접근 메서드 자체에는 고정된 전략 번호가 없으므로, GiST 인덱스의 `amtranslatecmptype` 콜백 함수는 단지 해당 연산자 패밀리의 `translate_cmptype` 지원 함수를 호출하기만 합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_translate_cmptype(integer)
    RETURNS smallint
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    그리고 연산자 패밀리 등록은 다음과 같아야 합니다.

    ```sql
    ALTER OPERATOR FAMILY my_opfamily USING gist ADD
        FUNCTION 12 ("any", "any") my_translate_cmptype(int);
    ```

    그러면 C 모듈의 해당 코드는 다음 골격을 따를 수 있습니다.

    ```text
    PG_FUNCTION_INFO_V1(my_translate_cmptype);

    Datum
    my_translate_cmptype(PG_FUNCTION_ARGS)
    {
        CompareType cmptype = PG_GETARG_INT32(0);
        StrategyNumber ret = InvalidStrategy;

        switch (cmptype)
        {
            case COMPARE_EQ:
                ret = BTEqualStrategyNumber;
        }

        PG_RETURN_UINT16(ret);
    }
    ```

    PostgreSQL은 변환 함수 하나를 제공합니다. `gist_translate_cmptype_common`은 `RT*StrategyNumber` 상수를 사용하는 연산자 클래스를 위한 것입니다. `btree_gist` 확장은 `BT*StrategyNumber` 상수를 사용하는 연산자 클래스를 위한 두 번째 변환 함수인 `gist_translate_cmptype_btree`를 정의합니다.

모든 GiST 지원 메서드는 보통 수명이 짧은 메모리 컨텍스트에서 호출됩니다. 즉 각 튜플을 처리한 뒤에 `CurrentMemoryContext`가 재설정됩니다. 따라서 palloc한 모든 것을 pfree하는 데 크게 신경 쓸 필요가 없습니다. 하지만 지원 메서드가 반복된 호출에 걸쳐 데이터를 캐시하는 것이 유용한 경우도 있습니다. 그렇게 하려면 수명이 더 긴 데이터를 `fcinfo->flinfo->fn_mcxt`에 할당하고, 이에 대한 포인터를 `fcinfo->flinfo->fn_extra`에 보관하세요. 이런 데이터는 인덱스 작업(예: 단일 GiST 인덱스 스캔, 인덱스 구축, 인덱스 튜플 삽입)의 수명 동안 유지됩니다. `fn_extra` 값을 교체할 때는 이전 값을 pfree하도록 주의하세요. 그렇지 않으면 작업이 진행되는 동안 누수가 누적됩니다.

## 65.2.4. 구현 {#GIST-IMPLEMENTATION}

### 65.2.4.1. GiST 인덱스 구축 방법 {#GIST-BUFFERING-BUILD}

GiST 인덱스를 구축하는 가장 간단한 방법은 모든 항목을 하나씩 삽입하는 것입니다. 큰 인덱스에서는 이 방법이 느린 경향이 있습니다. 인덱스 튜플이 인덱스 전체에 흩어져 있고 인덱스가 캐시에 들어가지 않을 만큼 크면, 많은 랜덤 I/O가 필요하기 때문입니다. PostgreSQL은 GiST 인덱스의 초기 구축을 위해 *정렬(sorted)* 모드와 *버퍼링(buffered)* 모드의 두 가지 대체 방법을 지원합니다.

정렬 방법은 [65.2.3절](#GIST-EXTENSIBILITY)에 설명된 대로 인덱스가 사용하는 각 연산자 클래스가 `sortsupport` 함수를 제공하는 경우에만 사용할 수 있습니다. 제공한다면 보통 이 방법이 가장 좋으므로 기본적으로 사용됩니다.

버퍼링 방법은 튜플을 인덱스에 곧바로 직접 삽입하지 않는 방식으로 작동합니다. 정렬되지 않은 데이터 집합에 필요한 랜덤 I/O의 양을 극적으로 줄일 수 있습니다. 잘 정렬된 데이터 집합에서는 이점이 더 작거나 없습니다. 한 번에 적은 수의 페이지만 새 튜플을 받으며, 인덱스 전체가 캐시에 들어가지 않더라도 그 페이지들은 캐시에 들어가기 때문입니다.

버퍼링 방법은 단순한 방법보다 `penalty` 함수를 더 자주 호출해야 하므로 추가 CPU 리소스를 소비합니다. 또한 버퍼에는 결과 인덱스의 크기까지의 임시 디스크 공간이 필요합니다. 버퍼링은 결과 인덱스의 품질에도 긍정적인 방향과 부정적인 방향 모두로 영향을 줄 수 있습니다. 그 영향은 입력 데이터의 분포와 연산자 클래스의 구현 같은 다양한 요인에 따라 달라집니다.

정렬이 가능하지 않으면, 기본적으로 GiST 인덱스 구축은 인덱스 크기가 [effective_cache_size](runtime-config-query.md#GUC-EFFECTIVE-CACHE-SIZE)에 도달했을 때 버퍼링 방법으로 전환합니다. CREATE INDEX 명령의 `buffering` 매개변수로 버퍼링을 수동으로 강제하거나 막을 수 있습니다. 대부분의 경우에는 기본 동작이 좋지만, 입력 데이터가 정렬되어 있으면 버퍼링을 끄는 것이 구축 속도를 다소 높일 수 있습니다.

## 65.2.5. 예제 {#GIST-EXAMPLES}

PostgreSQL 소스 배포판에는 GiST를 사용하여 구현한 인덱스 메서드의 여러 예제가 포함되어 있습니다. 핵심 시스템은 현재 텍스트 검색 지원(`tsvector`와 `tsquery`에 대한 인덱싱)과, 일부 내장 기하 데이터 타입에 대한 R-Tree와 동등한 기능을 제공합니다(`src/backend/access/gist/gistproc.c` 참고). 다음 `contrib` 모듈에도 GiST 연산자 클래스가 들어 있습니다.

`btree_gist`
:   여러 데이터 타입에 대한 B-tree와 동등한 기능

`cube`
:   다차원 큐브에 대한 인덱싱

`hstore`
:   (키, 값) 쌍을 저장하는 모듈

`intarray`
:   int4 값의 1차원 배열에 대한 RD-Tree

`ltree`
:   트리와 비슷한 구조에 대한 인덱싱

`pg_trgm`
:   트라이그램 일치를 사용한 텍스트 유사도

`seg`
:   "부동소수점 범위"에 대한 인덱싱
