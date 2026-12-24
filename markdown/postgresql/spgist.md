<!-- 원문: https://www.postgresql.org/docs/19/spgist.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 65.3. SP-GiST 인덱스 {#SPGIST}

## 65.3.1. 소개 {#SPGIST-INTRO}

SP-GiST는 공간 분할 GiST(space-partitioned GiST)의 약자입니다. SP-GiST는 분할된 검색 트리를 지원하며, 이를 통해 쿼드트리, k-d 트리, 기수 트리(트라이) 같은 매우 다양한 비균형 데이터 구조를 쉽게 개발할 수 있습니다. 이 구조들의 공통된 특징은 검색 공간을 크기가 같을 필요가 없는 파티션으로 반복해서 나눈다는 것입니다. 분할 규칙에 잘 맞는 검색은 매우 빠를 수 있습니다.

이 널리 쓰이는 데이터 구조들은 원래 메모리 안에서 사용하기 위해 개발되었습니다. 주 메모리에서는 보통 포인터로 연결된, 동적으로 할당된 노드의 집합으로 설계됩니다. 이런 포인터 체인은 상당히 길 수 있어 너무 많은 디스크 접근이 필요하므로, 디스크에 직접 저장하기에는 적합하지 않습니다. 이와 대조적으로 디스크 기반 데이터 구조는 I/O를 최소화하기 위해 팬아웃이 높아야 합니다. SP-GiST가 다루는 과제는 검색이 많은 노드를 통과하더라도 적은 수의 디스크 페이지에만 접근하면 되도록 검색 트리 노드를 디스크 페이지에 매핑하는 것입니다.

GiST와 마찬가지로 SP-GiST도 데이터베이스 전문가가 아니라 데이터 타입 도메인의 전문가가 적절한 접근 메서드를 갖춘 사용자 정의 데이터 타입을 개발할 수 있게 하기 위한 것입니다.

여기에 있는 정보 가운데 일부는 퍼듀 대학교의 SP-GiST 인덱싱 프로젝트 [웹사이트](https://www.cs.purdue.edu/spgist/)에서 가져온 것입니다. PostgreSQL의 SP-GiST 구현은 주로 Teodor Sigaev와 Oleg Bartunov가 유지 관리하며, 추가 정보는 이들의 [웹사이트](http://www.sai.msu.su/~megera/wiki/spgist_dev)에 있습니다.

## 65.3.2. 내장 연산자 클래스 {#SPGIST-BUILTIN-OPCLASSES}

핵심 PostgreSQL 배포판에는 [표 65.2](#SPGIST-BUILTIN-OPCLASSES-TABLE)에 나와 있는 SP-GiST 연산자 클래스가 포함되어 있습니다.

<a id="SPGIST-BUILTIN-OPCLASSES-TABLE"></a>**표 65.2. 내장 SP-GiST 연산자 클래스**

| 이름 | 인덱싱 가능한 연산자 | 정렬 연산자 |
| --- | --- | --- |
| `box_ops` | `<< (box,box)` | `<-> (box,point)` |
| `box_ops` | `&< (box,box)` | `<-> (box,point)` |
| `box_ops` | `&> (box,box)` | `<-> (box,point)` |
| `box_ops` | `>> (box,box)` | `<-> (box,point)` |
| `box_ops` | `<@ (box,box)` | `<-> (box,point)` |
| `box_ops` | `@> (box,box)` | `<-> (box,point)` |
| `box_ops` | `~= (box,box)` | `<-> (box,point)` |
| `box_ops` | `&& (box,box)` | `<-> (box,point)` |
| `box_ops` | `<<| (box,box)` | `<-> (box,point)` |
| `box_ops` | `&<| (box,box)` | `<-> (box,point)` |
| `box_ops` | `|&> (box,box)` | `<-> (box,point)` |
| `box_ops` | `|>> (box,box)` | `<-> (box,point)` |
| `inet_ops` | `<< (inet,inet)` |  |
| `inet_ops` | `<<= (inet,inet)` |  |
| `inet_ops` | `>> (inet,inet)` |  |
| `inet_ops` | `>>= (inet,inet)` |  |
| `inet_ops` | `= (inet,inet)` |  |
| `inet_ops` | `<> (inet,inet)` |  |
| `inet_ops` | `< (inet,inet)` |  |
| `inet_ops` | `<= (inet,inet)` |  |
| `inet_ops` | `> (inet,inet)` |  |
| `inet_ops` | `>= (inet,inet)` |  |
| `inet_ops` | `&& (inet,inet)` |  |
| `kd_point_ops` | `|>> (point,point)` | `<-> (point,point)` |
| `kd_point_ops` | `<< (point,point)` | `<-> (point,point)` |
| `kd_point_ops` | `>> (point,point)` | `<-> (point,point)` |
| `kd_point_ops` | `<<| (point,point)` | `<-> (point,point)` |
| `kd_point_ops` | `~= (point,point)` | `<-> (point,point)` |
| `kd_point_ops` | `<@ (point,box)` | `<-> (point,point)` |
| `poly_ops` | `<< (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `&< (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `&> (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `>> (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `<@ (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `@> (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `~= (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `&& (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `<<| (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `&<| (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `|>> (polygon,polygon)` | `<-> (polygon,point)` |
| `poly_ops` | `|&> (polygon,polygon)` | `<-> (polygon,point)` |
| `quad_point_ops` | `|>> (point,point)` | `<-> (point,point)` |
| `quad_point_ops` | `<< (point,point)` | `<-> (point,point)` |
| `quad_point_ops` | `>> (point,point)` | `<-> (point,point)` |
| `quad_point_ops` | `<<| (point,point)` | `<-> (point,point)` |
| `quad_point_ops` | `~= (point,point)` | `<-> (point,point)` |
| `quad_point_ops` | `<@ (point,box)` | `<-> (point,point)` |
| `range_ops` | `= (anyrange,anyrange)` |  |
| `range_ops` | `&& (anyrange,anyrange)` |  |
| `range_ops` | `@> (anyrange,anyelement)` |  |
| `range_ops` | `@> (anyrange,anyrange)` |  |
| `range_ops` | `<@ (anyrange,anyrange)` |  |
| `range_ops` | `<< (anyrange,anyrange)` |  |
| `range_ops` | `>> (anyrange,anyrange)` |  |
| `range_ops` | `&< (anyrange,anyrange)` |  |
| `range_ops` | `&> (anyrange,anyrange)` |  |
| `range_ops` | `-|- (anyrange,anyrange)` |  |
| `text_ops` | `= (text,text)` |  |
| `text_ops` | `< (text,text)` |  |
| `text_ops` | `<= (text,text)` |  |
| `text_ops` | `> (text,text)` |  |
| `text_ops` | `>= (text,text)` |  |
| `text_ops` | `~<~ (text,text)` |  |
| `text_ops` | `~<=~ (text,text)` |  |
| `text_ops` | `~>=~ (text,text)` |  |
| `text_ops` | `~>~ (text,text)` |  |
| `text_ops` | `^@ (text,text)` |  |

`point` 타입의 두 연산자 클래스 가운데 `quad_point_ops`가 기본값입니다. `kd_point_ops`는 같은 연산자를 지원하지만, 일부 응용에서 더 나은 성능을 제공할 수 있는 다른 인덱스 데이터 구조를 사용합니다.

`quad_point_ops`, `kd_point_ops`, `poly_ops` 연산자 클래스는 `<->` 순서 연산자를 지원하며, 이를 통해 인덱싱된 점 또는 다각형 데이터 집합에 대한 k-최근접 이웃(`k-NN`) 검색을 할 수 있습니다.

## 65.3.3. 확장성 {#SPGIST-EXTENSIBILITY}

SP-GiST는 추상화 수준이 높은 인터페이스를 제공하므로, 접근 메서드 개발자는 주어진 데이터 타입에 고유한 메서드만 구현하면 됩니다. 효율적인 디스크 매핑과 트리 구조 검색은 SP-GiST 코어가 담당합니다. 동시성과 로깅에 관한 고려 사항도 코어가 처리합니다.

SP-GiST 트리의 리프 튜플에는 보통 인덱스 열과 같은 데이터 타입의 값이 들어 있지만, 인덱스 열의 손실 있는 표현이 들어 있을 수도 있습니다. 루트 수준에 저장된 리프 튜플은 원래의 인덱싱된 데이터 값을 직접 나타내지만, 더 낮은 수준의 리프 튜플에는 접미사 같은 부분적인 값만 들어 있을 수 있습니다. 이 경우 연산자 클래스 지원 함수는 리프 수준에 도달하기 위해 통과한 내부 튜플에서 누적한 정보를 사용하여 원래 값을 재구성할 수 있어야 합니다.

`INCLUDE` 열이 있는 SP-GiST 인덱스를 생성하면 그 열의 값도 리프 튜플에 저장됩니다. `INCLUDE` 열은 SP-GiST 연산자 클래스와 관련이 없으므로 여기에서는 더 다루지 않습니다.

내부 튜플은 검색 트리의 분기점이므로 더 복잡합니다. 각 내부 튜플에는 비슷한 리프 값의 그룹을 나타내는 하나 이상의 *노드* 집합이 들어 있습니다. 노드에는 더 낮은 수준의 다른 내부 튜플이나, 모두 같은 인덱스 페이지에 있는 리프 튜플의 짧은 목록으로 이어지는 다운링크가 들어 있습니다. 각 노드에는 보통 그 노드를 설명하는 *레이블*이 있습니다. 예를 들어 기수 트리에서 노드 레이블은 문자열 값의 다음 문자일 수 있습니다. (또는 연산자 클래스가 모든 내부 튜플에 대해 고정된 노드 집합을 다룬다면 노드 레이블을 생략할 수 있습니다. [65.3.4.2절](#SPGIST-NULL-LABELS)을 참고하세요.) 선택적으로 내부 튜플은 모든 멤버를 설명하는 *접두사* 값을 가질 수 있습니다. 기수 트리에서 이는 표현되는 문자열들의 공통 접두사일 수 있습니다. 접두사 값은 반드시 실제 접두사일 필요는 없으며 연산자 클래스에 필요한 어떤 데이터든 될 수 있습니다. 예를 들어 쿼드트리에서는 네 사분면을 측정하는 기준이 되는 중심점을 저장할 수 있습니다. 그러면 쿼드트리 내부 튜플에는 이 중심점 주위의 사분면에 해당하는 네 개의 노드도 들어 있게 됩니다.

일부 트리 알고리즘에는 현재 튜플의 수준(또는 깊이)에 관한 지식이 필요하므로, SP-GiST 코어는 트리를 내려가는 동안 연산자 클래스가 수준 계산을 관리할 수 있는 방법을 제공합니다. 필요할 때 표현된 값을 점진적으로 재구성하는 기능과, 트리를 내려가는 동안 추가 데이터(*순회 값(traverse value)*이라고 함)를 아래로 전달하는 기능도 지원합니다.

!!! note "Note"

    null 항목은 SP-GiST 코어 코드가 처리합니다. SP-GiST 인덱스는 인덱스 열의 null에 대한 항목을 저장하지만, 이는 인덱스 연산자 클래스 코드에는 숨겨져 있습니다. null 인덱스 항목이나 null 검색 조건은 연산자 클래스 메서드에 절대 전달되지 않습니다. (SP-GiST 연산자는 strict이며 따라서 null 값에 대해 성공할 수 없다고 가정합니다.) 따라서 여기에서는 null 값을 더 다루지 않습니다.

SP-GiST용 인덱스 연산자 클래스가 제공해야 하는 사용자 정의 메서드는 다섯 가지이고, 선택적인 메서드는 두 가지입니다. 다섯 가지 필수 메서드는 모두 두 개의 `internal` 인수를 받는 관례를 따릅니다. 첫 번째 인수는 지원 메서드의 입력 값이 들어 있는 C 구조체에 대한 포인터이고, 두 번째 인수는 출력 값을 넣어야 하는 C 구조체에 대한 포인터입니다. 필수 메서드 가운데 네 가지는 모든 결과가 출력 구조체에 나타나므로 그냥 `void`를 반환하지만, `leaf_consistent`는 `boolean` 결과를 반환합니다. 메서드는 입력 구조체의 어떤 필드도 수정해서는 안 됩니다. 모든 경우에 출력 구조체는 사용자 정의 메서드를 호출하기 전에 0으로 초기화됩니다. 선택적인 여섯 번째 메서드 `compress`는 인덱싱할 `datum`을 유일한 인수로 받아 리프 튜플의 물리적 저장에 적합한 값을 반환합니다. 선택적인 일곱 번째 메서드 `options`는 연산자 클래스별 매개변수를 넣어야 하는 C 구조체에 대한 `internal` 포인터를 받아 `void`를 반환합니다.

다섯 가지 필수 사용자 정의 메서드는 다음과 같습니다.

`config`
:   접두사와 노드 레이블 데이터 타입의 데이터 타입 OID를 포함하여 인덱스 구현에 관한 정적 정보를 반환합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE FUNCTION my_config(internal, internal) RETURNS void ...
    ```

    첫 번째 인수는 함수의 입력 데이터가 들어 있는 `spgConfigIn` C 구조체에 대한 포인터입니다. 두 번째 인수는 함수가 결과 데이터로 채워야 하는 `spgConfigOut` C 구조체에 대한 포인터입니다.

    ```text
    typedef struct spgConfigIn
    {
        Oid         attType;        /* Data type to be indexed */
    } spgConfigIn;

    typedef struct spgConfigOut
    {
        Oid         prefixType;     /* Data type of inner-tuple prefixes */
        Oid         labelType;      /* Data type of inner-tuple node labels */
        Oid         leafType;       /* Data type of leaf-tuple values */
        bool        canReturnData;  /* Opclass can reconstruct original data */
        bool        longValuesOK;   /* Opclass can cope with values > 1 page */
    } spgConfigOut;
    ```

    `attType`은 다형 인덱스 연산자 클래스를 지원하기 위해 전달됩니다. 고정된 데이터 타입의 일반 연산자 클래스에서는 항상 같은 값을 가지므로 무시할 수 있습니다.

    접두사를 사용하지 않는 연산자 클래스에서는 `prefixType`을 `VOIDOID`로 설정할 수 있습니다. 마찬가지로 노드 레이블을 사용하지 않는 연산자 클래스에서는 `labelType`을 `VOIDOID`로 설정할 수 있습니다. 연산자 클래스가 원래 제공된 인덱스 값을 재구성할 수 있으면 `canReturnData`를 true로 설정해야 합니다. `longValuesOK`는 `attType`이 가변 길이이고 연산자 클래스가 반복적으로 접미사를 취하여 긴 값을 분할할 수 있는 경우에만 true로 설정해야 합니다([65.3.4.1절](#SPGIST-LIMITS) 참고).

    `leafType`은 연산자 클래스의 `opckeytype` 카탈로그 항목으로 정의된 인덱스 저장 타입과 일치해야 합니다. (`opckeytype`은 0일 수 있으며, 이는 저장 타입이 연산자 클래스의 입력 타입과 같다는 것을 의미하고, 이것이 가장 흔한 상황이라는 점에 유의하세요.) 하위 호환성을 위해 `config` 메서드는 `leafType`을 다른 값으로 설정할 수 있으며, 그러면 그 값이 사용됩니다. 하지만 이 경우 인덱스 내용이 카탈로그에서 잘못 식별되므로 이는 사용 중단되었습니다. 또한 `leafType`을 초기화되지 않은 상태(0)로 두는 것도 허용됩니다. 이는 `opckeytype`에서 도출된 인덱스 저장 타입을 의미하는 것으로 해석됩니다.

    `attType`과 `leafType`이 다르면 선택적 메서드 `compress`를 제공해야 합니다. `compress` 메서드는 인덱싱할 데이텀을 `attType`에서 `leafType`으로 변환하는 일을 담당합니다.

`choose`
:   내부 튜플에 새 값을 삽입하는 방법을 선택합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE FUNCTION my_choose(internal, internal) RETURNS void ...
    ```

    첫 번째 인수는 함수의 입력 데이터가 들어 있는 `spgChooseIn` C 구조체에 대한 포인터입니다. 두 번째 인수는 함수가 결과 데이터로 채워야 하는 `spgChooseOut` C 구조체에 대한 포인터입니다.

    ```text
    typedef struct spgChooseIn
    {
        Datum       datum;          /* original datum to be indexed */
        Datum       leafDatum;      /* current datum to be stored at leaf */
        int         level;          /* current level (counting from zero) */

        /* Data from current inner tuple */
        bool        allTheSame;     /* tuple is marked all-the-same? */
        bool        hasPrefix;      /* tuple has a prefix? */
        Datum       prefixDatum;    /* if so, the prefix value */
        int         nNodes;         /* number of nodes in the inner tuple */
        Datum      *nodeLabels;     /* node label values (NULL if none) */
    } spgChooseIn;

    typedef enum spgChooseResultType
    {
        spgMatchNode = 1,           /* descend into existing node */
        spgAddNode,                 /* add a node to the inner tuple */
        spgSplitTuple               /* split inner tuple (change its prefix) */
    } spgChooseResultType;

    typedef struct spgChooseOut
    {
        spgChooseResultType resultType;     /* action code, see above */
        union
        {
            struct                  /* results for spgMatchNode */
            {
                int         nodeN;      /* descend to this node (index from 0) */
                int         levelAdd;   /* increment level by this much */
                Datum       restDatum;  /* new leaf datum */
            }           matchNode;
            struct                  /* results for spgAddNode */
            {
                Datum       nodeLabel;  /* new node's label */
                int         nodeN;      /* where to insert it (index from 0) */
            }           addNode;
            struct                  /* results for spgSplitTuple */
            {
                /* Info to form new upper-level inner tuple with one child tuple */
                bool        prefixHasPrefix;    /* tuple should have a prefix? */
                Datum       prefixPrefixDatum;  /* if so, its value */
                int         prefixNNodes;       /* number of nodes */
                Datum      *prefixNodeLabels;   /* their labels (or NULL for
                                                 * no labels) */
                int         childNodeN;         /* which node gets child tuple */

                /* Info to form new lower-level inner tuple with all old nodes */
                bool        postfixHasPrefix;   /* tuple should have a prefix? */
                Datum       postfixPrefixDatum; /* if so, its value */
            }           splitTuple;
        }           result;
    } spgChooseOut;
    ```

    `datum`은 인덱스에 삽입하려던 `spgConfigIn.attType` 타입의 원래 데이텀입니다. `leafDatum`은 `spgConfigOut.leafType` 타입의 값이며, 처음에는 `compress` 메서드가 제공된 경우 `datum`에 `compress` 메서드를 적용한 결과이고, 그렇지 않으면 `datum`과 같은 값입니다. `choose`나 `picksplit` 메서드가 `leafDatum`을 변경하면 트리의 더 낮은 수준에서 `leafDatum`이 바뀔 수 있습니다. 삽입 검색이 리프 페이지에 도달하면, `leafDatum`의 현재 값이 새로 생성되는 리프 튜플에 저장됩니다. `level`은 현재 내부 튜플의 수준이며, 루트 수준은 0부터 시작합니다. `allTheSame`은 현재 내부 튜플이 동등한 여러 노드가 들어 있는 것으로 표시되어 있으면 true입니다([65.3.4.3절](#SPGIST-ALL-THE-SAME) 참고). `hasPrefix`는 현재 내부 튜플에 접두사가 들어 있으면 true이며, 그런 경우 `prefixDatum`이 그 값입니다. `nNodes`는 내부 튜플에 들어 있는 자식 노드의 수이고, `nodeLabels`는 그 레이블 값의 배열이며 레이블이 없으면 NULL입니다.

    `choose` 함수는 새 값이 기존 자식 노드 가운데 하나와 일치한다고 결정하거나, 새 자식 노드를 추가해야 한다고 결정하거나, 새 값이 튜플 접두사와 일관되지 않으므로 덜 제한적인 접두사를 만들기 위해 내부 튜플을 분할해야 한다고 결정할 수 있습니다.

    새 값이 기존 자식 노드 가운데 하나와 일치하면 `resultType`을 `spgMatchNode`로 설정하세요. `nodeN`을 노드 배열에서 그 노드의 인덱스(0부터)로 설정하세요. `levelAdd`를 그 노드를 통해 내려가면서 생기는 `level`의 증가분으로 설정하거나, 연산자 클래스가 수준을 사용하지 않으면 0으로 두세요. 연산자 클래스가 한 수준에서 다음 수준으로 가면서 데이텀을 수정하지 않으면 `restDatum`을 `leafDatum`과 같게 설정하고, 그렇지 않으면 다음 수준에서 `leafDatum`으로 사용할 수정된 값으로 설정하세요.

    새 자식 노드를 추가해야 하면 `resultType`을 `spgAddNode`로 설정하세요. `nodeLabel`을 새 노드에 사용할 레이블로 설정하고, `nodeN`을 노드 배열에서 노드를 삽입할 인덱스(0부터)로 설정하세요. 노드가 추가된 뒤에 수정된 내부 튜플로 `choose` 함수가 다시 호출됩니다. 그 호출은 `spgMatchNode` 결과를 내야 합니다.

    새 값이 튜플 접두사와 일관되지 않으면 `resultType`을 `spgSplitTuple`로 설정하세요. 이 동작은 기존의 모든 노드를 더 낮은 수준의 새 내부 튜플로 옮기고, 기존 내부 튜플을 더 낮은 수준의 새 내부 튜플을 가리키는 다운링크 하나가 있는 튜플로 교체합니다. 새 상위 튜플에 접두사가 있어야 하는지를 나타내도록 `prefixHasPrefix`를 설정하고, 있어야 하면 `prefixPrefixDatum`을 접두사 값으로 설정하세요. 이 새 접두사 값은 인덱싱할 새 값을 받아들일 수 있을 만큼 원래보다 충분히 덜 제한적이어야 합니다. `prefixNNodes`를 새 튜플에 필요한 노드의 수로 설정하고, `prefixNodeLabels`를 그 레이블을 담은, palloc으로 할당한 배열로 설정하거나, 노드 레이블이 필요하지 않으면 NULL로 설정하세요. 새 상위 튜플의 전체 크기는 교체하는 튜플의 전체 크기보다 크지 않아야 한다는 점에 유의하세요. 이로 인해 새 접두사와 새 레이블의 길이가 제한됩니다. `childNodeN`을 더 낮은 수준의 새 내부 튜플로 다운링크할 노드의 인덱스(0부터)로 설정하세요. 더 낮은 수준의 새 내부 튜플에 접두사가 있어야 하는지를 나타내도록 `postfixHasPrefix`를 설정하고, 있어야 하면 `postfixPrefixDatum`을 접두사 값으로 설정하세요. 더 낮은 수준의 새 튜플로 옮겨지는 노드 레이블을 바꾸거나 자식 인덱스 항목을 변경할 기회가 없으므로, 이 두 접두사와 (있다면) 다운링크 노드의 레이블을 조합한 것은 원래 접두사와 같은 의미를 가져야 합니다. 노드가 분할된 뒤에 교체된 내부 튜플로 `choose` 함수가 다시 호출됩니다. `spgSplitTuple` 동작으로 적절한 노드가 생성되지 않았으면 그 호출은 `spgAddNode` 결과를 반환할 수 있습니다. 결국에는 삽입이 다음 수준으로 내려갈 수 있도록 `choose`가 `spgMatchNode`를 반환해야 합니다.

`picksplit`
:   리프 튜플의 집합에 대해 새 내부 튜플을 만드는 방법을 결정합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE FUNCTION my_picksplit(internal, internal) RETURNS void ...
    ```

    첫 번째 인수는 함수의 입력 데이터가 들어 있는 `spgPickSplitIn` C 구조체에 대한 포인터입니다. 두 번째 인수는 함수가 결과 데이터로 채워야 하는 `spgPickSplitOut` C 구조체에 대한 포인터입니다.

    ```text
    typedef struct spgPickSplitIn
    {
        int         nTuples;        /* number of leaf tuples */
        Datum      *datums;         /* their datums (array of length nTuples) */
        int         level;          /* current level (counting from zero) */
    } spgPickSplitIn;

    typedef struct spgPickSplitOut
    {
        bool        hasPrefix;      /* new inner tuple should have a prefix? */
        Datum       prefixDatum;    /* if so, its value */

        int         nNodes;         /* number of nodes for new inner tuple */
        Datum      *nodeLabels;     /* their labels (or NULL for no labels) */

        int        *mapTuplesToNodes;   /* node index for each leaf tuple */
        Datum      *leafTupleDatums;    /* datum to store in each new leaf tuple */
    } spgPickSplitOut;
    ```

    `nTuples`는 제공된 리프 튜플의 수입니다. `datums`는 `spgConfigOut.leafType` 타입인 그 데이텀 값의 배열입니다. `level`은 모든 리프 튜플이 공유하는 현재 수준이며, 새 내부 튜플의 수준이 됩니다.

    새 내부 튜플에 접두사가 있어야 하는지를 나타내도록 `hasPrefix`를 설정하고, 있어야 하면 `prefixDatum`을 접두사 값으로 설정하세요. 새 내부 튜플에 들어 있을 노드의 수를 나타내도록 `nNodes`를 설정하고, `nodeLabels`를 그 레이블 값의 배열로 설정하거나, 노드 레이블이 필요하지 않으면 NULL로 설정하세요. `mapTuplesToNodes`를 각 리프 튜플을 할당할 노드의 인덱스(0부터)를 제공하는 배열로 설정하세요. `leafTupleDatums`를 새 리프 튜플에 저장할 값의 배열로 설정하세요(연산자 클래스가 한 수준에서 다음 수준으로 가면서 데이텀을 수정하지 않으면 입력 `datums`와 같습니다). `nodeLabels`, `mapTuplesToNodes`, `leafTupleDatums` 배열을 palloc으로 할당하는 것은 `picksplit` 함수의 책임이라는 점에 유의하세요.

    둘 이상의 리프 튜플이 제공되면 `picksplit` 함수가 이들을 둘 이상의 노드로 분류할 것으로 예상됩니다. 그렇지 않으면 이 작업의 궁극적인 목적인, 리프 튜플을 여러 페이지에 나누는 것이 불가능합니다. 따라서 `picksplit` 함수가 결국 모든 리프 튜플을 같은 노드에 넣으면, 핵심 SP-GiST 코드는 그 결정을 무시하고 레이블이 동일한 여러 노드에 리프 튜플이 무작위로 할당된 내부 튜플을 생성합니다. 이런 일이 일어났음을 알리기 위해 그런 튜플은 `allTheSame`으로 표시됩니다. `choose`와 `inner_consistent` 함수는 이런 내부 튜플을 적절히 주의하여 다루어야 합니다. 자세한 정보는 [65.3.4.3절](#SPGIST-ALL-THE-SAME)을 참고하세요.

    `picksplit`은 `config` 함수가 `longValuesOK`를 true로 설정했고 한 페이지보다 큰 입력 값이 제공된 경우에만 단일 리프 튜플에 적용될 수 있습니다. 이 경우 작업의 목적은 접두사를 떼어 내어 더 짧은 새 리프 데이텀 값을 만드는 것입니다. 한 페이지에 들어갈 만큼 짧은 리프 데이텀이 만들어질 때까지 호출이 반복됩니다. 자세한 정보는 [65.3.4.1절](#SPGIST-LIMITS)을 참고하세요.

`inner_consistent`
:   트리를 검색하는 동안 따라갈 노드(가지)의 집합을 반환합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE FUNCTION my_inner_consistent(internal, internal) RETURNS void ...
    ```

    첫 번째 인수는 함수의 입력 데이터가 들어 있는 `spgInnerConsistentIn` C 구조체에 대한 포인터입니다. 두 번째 인수는 함수가 결과 데이터로 채워야 하는 `spgInnerConsistentOut` C 구조체에 대한 포인터입니다.

    ```text
    typedef struct spgInnerConsistentIn
    {
        ScanKey     scankeys;       /* array of operators and comparison values */
        ScanKey     orderbys;       /* array of ordering operators and comparison
                                     * values */
        int         nkeys;          /* length of scankeys array */
        int         norderbys;      /* length of orderbys array */

        Datum       reconstructedValue;     /* value reconstructed at parent */
        void       *traversalValue; /* opclass-specific traverse value */
        MemoryContext traversalMemoryContext;   /* put new traverse values here */
        int         level;          /* current level (counting from zero) */
        bool        returnData;     /* original data must be returned? */

        /* Data from current inner tuple */
        bool        allTheSame;     /* tuple is marked all-the-same? */
        bool        hasPrefix;      /* tuple has a prefix? */
        Datum       prefixDatum;    /* if so, the prefix value */
        int         nNodes;         /* number of nodes in the inner tuple */
        Datum      *nodeLabels;     /* node label values (NULL if none) */
    } spgInnerConsistentIn;

    typedef struct spgInnerConsistentOut
    {
        int         nNodes;         /* number of child nodes to be visited */
        int        *nodeNumbers;    /* their indexes in the node array */
        int        *levelAdds;      /* increment level by this much for each */
        Datum      *reconstructedValues;    /* associated reconstructed values */
        void      **traversalValues;        /* opclass-specific traverse values */
        double    **distances;              /* associated distances */
    } spgInnerConsistentOut;
    ```

    길이가 `nkeys`인 배열 `scankeys`는 인덱스 검색 조건을 설명합니다. 이 조건들은 AND로 결합됩니다. 모든 조건을 충족하는 인덱스 항목만 관심 대상입니다. (`nkeys` = 0은 모든 인덱스 항목이 쿼리를 충족한다는 의미임에 유의하세요.) 보통 consistent 함수는 각 배열 항목의 `sk_strategy`와 `sk_argument` 필드에만 신경 쓰며, 이들은 각각 인덱싱 가능한 연산자와 비교 값을 제공합니다. 특히 비교 값이 NULL인지 확인하기 위해 `sk_flags`를 검사할 필요가 없습니다. SP-GiST 코어 코드가 그런 조건을 걸러 내기 때문입니다. 길이가 `norderbys`인 배열 `orderbys`는 (있는 경우) 순서 연산자를 같은 방식으로 설명합니다. `reconstructedValue`는 부모 튜플에 대해 재구성된 값입니다. 루트 수준이거나 부모 수준에서 `inner_consistent` 함수가 값을 제공하지 않았으면 `(Datum) 0`입니다. `traversalValue`는 부모 인덱스 튜플에 대한 이전 `inner_consistent` 호출에서 아래로 전달된 순회 데이터에 대한 포인터이며, 루트 수준에서는 NULL입니다. `traversalMemoryContext`는 출력 순회 값을 저장할 메모리 컨텍스트입니다(아래 참고). `level`은 현재 내부 튜플의 수준이며, 루트 수준은 0부터 시작합니다. `returnData`는 이 쿼리에 재구성된 데이터가 필요하면 `true`입니다. 이는 `config` 함수가 `canReturnData`를 설정한 경우에만 그렇게 됩니다. `allTheSame`은 현재 내부 튜플이 "모두 같음(all-the-same)"으로 표시되어 있으면 true입니다. 이 경우 모든 노드의 레이블이 (있다면) 같으므로, 노드 전부가 쿼리와 일치하거나 아무것도 일치하지 않습니다([65.3.4.3절](#SPGIST-ALL-THE-SAME) 참고). `hasPrefix`는 현재 내부 튜플에 접두사가 들어 있으면 true이며, 그런 경우 `prefixDatum`이 그 값입니다. `nNodes`는 내부 튜플에 들어 있는 자식 노드의 수이고, `nodeLabels`는 그 레이블 값의 배열이며 노드에 레이블이 없으면 NULL입니다.

    `nNodes`를 검색이 방문해야 하는 자식 노드의 수로 설정해야 하며, `nodeNumbers`를 그 인덱스의 배열로 설정해야 합니다. 연산자 클래스가 수준을 추적하면, `levelAdds`를 방문할 각 노드로 내려갈 때 필요한 수준 증가분의 배열로 설정하세요. (이 증가분은 모든 노드에서 같은 경우가 많지만 반드시 그렇지는 않으므로 배열을 사용합니다.) 값의 재구성이 필요하면 `reconstructedValues`를 방문할 각 자식 노드에 대해 재구성한 값의 배열로 설정하고, 그렇지 않으면 `reconstructedValues`를 NULL로 두세요. 재구성된 값은 `spgConfigOut.leafType` 타입이라고 가정합니다. (하지만 핵심 시스템은 이 값들을 복사할 수 있다는 점 외에는 아무것도 하지 않으므로, `leafType`과 같은 `typlen` 및 `typbyval` 속성을 갖는 것으로 충분합니다.) 순서 있는 검색을 수행하면 `distances`를 `orderbys` 배열에 따른 거리 값의 배열로 설정하세요(거리가 가장 작은 노드가 먼저 처리됩니다). 그렇지 않으면 NULL로 두세요. 트리 검색의 더 낮은 수준으로 추가적인 대역 외 정보("순회 값")를 전달하고 싶으면, `traversalValues`를 방문할 각 자식 노드마다 하나씩 적절한 순회 값의 배열로 설정하고, 그렇지 않으면 `traversalValues`를 NULL로 두세요. 현재 메모리 컨텍스트에서 `nodeNumbers`, `levelAdds`, `distances`, `reconstructedValues`, `traversalValues` 배열을 palloc으로 할당하는 것은 `inner_consistent` 함수의 책임이라는 점에 유의하세요. 하지만 `traversalValues` 배열이 가리키는 출력 순회 값은 `traversalMemoryContext`에 할당해야 합니다. 각 순회 값은 palloc으로 할당한 단일 청크여야 합니다.

`leaf_consistent`
:   리프 튜플이 쿼리를 충족하면 true를 반환합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE FUNCTION my_leaf_consistent(internal, internal) RETURNS bool ...
    ```

    첫 번째 인수는 함수의 입력 데이터가 들어 있는 `spgLeafConsistentIn` C 구조체에 대한 포인터입니다. 두 번째 인수는 함수가 결과 데이터로 채워야 하는 `spgLeafConsistentOut` C 구조체에 대한 포인터입니다.

    ```text
    typedef struct spgLeafConsistentIn
    {
        ScanKey     scankeys;       /* array of operators and comparison values */
        ScanKey     orderbys;       /* array of ordering operators and comparison
                                     * values */
        int         nkeys;          /* length of scankeys array */
        int         norderbys;      /* length of orderbys array */

        Datum       reconstructedValue;     /* value reconstructed at parent */
        void       *traversalValue; /* opclass-specific traverse value */
        int         level;          /* current level (counting from zero) */
        bool        returnData;     /* original data must be returned? */

        Datum       leafDatum;      /* datum in leaf tuple */
    } spgLeafConsistentIn;

    typedef struct spgLeafConsistentOut
    {
        Datum       leafValue;        /* reconstructed original data, if any */
        bool        recheck;          /* set true if operator must be rechecked */
        bool        recheckDistances; /* set true if distances must be rechecked */
        double     *distances;        /* associated distances */
    } spgLeafConsistentOut;
    ```

    길이가 `nkeys`인 배열 `scankeys`는 인덱스 검색 조건을 설명합니다. 이 조건들은 AND로 결합됩니다. 모든 조건을 충족하는 인덱스 항목만 쿼리를 충족합니다. (`nkeys` = 0은 모든 인덱스 항목이 쿼리를 충족한다는 의미임에 유의하세요.) 보통 consistent 함수는 각 배열 항목의 `sk_strategy`와 `sk_argument` 필드에만 신경 쓰며, 이들은 각각 인덱싱 가능한 연산자와 비교 값을 제공합니다. 특히 비교 값이 NULL인지 확인하기 위해 `sk_flags`를 검사할 필요가 없습니다. SP-GiST 코어 코드가 그런 조건을 걸러 내기 때문입니다. 길이가 `norderbys`인 배열 `orderbys`는 순서 연산자를 같은 방식으로 설명합니다. `reconstructedValue`는 부모 튜플에 대해 재구성된 값입니다. 루트 수준이거나 부모 수준에서 `inner_consistent` 함수가 값을 제공하지 않았으면 `(Datum) 0`입니다. `traversalValue`는 부모 인덱스 튜플에 대한 이전 `inner_consistent` 호출에서 아래로 전달된 순회 데이터에 대한 포인터이며, 루트 수준에서는 NULL입니다. `level`은 현재 리프 튜플의 수준이며, 루트 수준은 0부터 시작합니다. `returnData`는 이 쿼리에 재구성된 데이터가 필요하면 `true`입니다. 이는 `config` 함수가 `canReturnData`를 설정한 경우에만 그렇게 됩니다. `leafDatum`은 현재 리프 튜플에 저장된 `spgConfigOut.leafType`의 키 값입니다.

    함수는 리프 튜플이 쿼리와 일치하면 `true`를, 그렇지 않으면 `false`를 반환해야 합니다. `true`인 경우, `returnData`가 `true`이면 `leafValue`를 이 리프 튜플에 대해 원래 인덱싱하도록 제공된 (`spgConfigIn.attType` 타입의) 값으로 설정해야 합니다. 또한 일치가 불확실하여 일치를 확인하려면 실제 힙 튜플에 연산자를 다시 적용해야 하는 경우 `recheck`를 `true`로 설정할 수 있습니다. 순서 있는 검색을 수행하면 `distances`를 `orderbys` 배열에 따른 거리 값의 배열로 설정하세요. 그렇지 않으면 NULL로 두세요. 반환된 거리 가운데 적어도 하나가 정확하지 않으면 `recheckDistances`를 true로 설정하세요. 이 경우 실행기는 힙에서 튜플을 가져온 뒤에 정확한 거리를 계산하고, 필요하면 튜플의 순서를 다시 정합니다.

선택적 사용자 정의 메서드는 다음과 같습니다.

`Datum compress(Datum in)`
:   데이터 항목을 인덱스의 리프 튜플에 물리적으로 저장하기에 적합한 형식으로 변환합니다. `spgConfigIn.attType` 타입의 값을 받아 `spgConfigOut.leafType` 타입의 값을 반환합니다. 출력 값에 행 외부 TOAST 포인터가 들어 있어서는 안 됩니다.

    참고: `compress` 메서드는 저장할 값에만 적용됩니다. consistent 메서드는 `compress`를 사용한 변환 없이 쿼리 `scankeys`를 그대로 받습니다.

`options`
:   연산자 클래스의 동작을 제어하는, 사용자에게 보이는 매개변수 집합을 정의합니다.

    이 함수의 SQL 선언은 다음과 같아야 합니다.

    ```sql
    CREATE OR REPLACE FUNCTION my_options(internal)
    RETURNS void
    AS 'MODULE_PATHNAME'
    LANGUAGE C STRICT;
    ```

    이 함수에는 `local_relopts` 구조체에 대한 포인터가 전달되며, 이 구조체를 연산자 클래스별 옵션의 집합으로 채워야 합니다. 이 옵션은 `PG_HAS_OPCLASS_OPTIONS()`와 `PG_GET_OPCLASS_OPTIONS()` 매크로를 사용하여 다른 지원 함수에서 접근할 수 있습니다.

    SP-GiST에서 키의 표현은 유연하므로 사용자가 지정한 매개변수에 따라 달라질 수 있습니다.

모든 SP-GiST 지원 메서드는 보통 수명이 짧은 메모리 컨텍스트에서 호출됩니다. 즉 각 튜플을 처리한 뒤에 `CurrentMemoryContext`가 재설정됩니다. 따라서 palloc한 모든 것을 pfree하는 데 크게 신경 쓸 필요가 없습니다. (`config` 메서드는 예외입니다. 이 메서드는 메모리 누수를 피하려고 해야 합니다. 하지만 보통 `config` 메서드는 전달된 매개변수 구조체에 상수를 할당하는 것 외에는 아무것도 할 필요가 없습니다.)

인덱스 열이 콜레이션을 적용할 수 있는 데이터 타입이면, 표준 `PG_GET_COLLATION()` 메커니즘을 사용하여 인덱스 콜레이션이 모든 지원 메서드에 전달됩니다.

## 65.3.4. 구현 {#SPGIST-IMPLEMENTATION}

이 절에서는 SP-GiST 연산자 클래스의 구현자가 알아 두면 유용한 구현 세부 사항과 그 밖의 요령을 다룹니다.

### 65.3.4.1. SP-GiST 제한 {#SPGIST-LIMITS}

개별 리프 튜플과 내부 튜플은 단일 인덱스 페이지(기본적으로 8kB)에 들어가야 합니다. 따라서 가변 길이 데이터 타입의 값을 인덱싱할 때 긴 값은 기수 트리 같은 방법으로만 지원할 수 있습니다. 이런 방법에서는 트리의 각 수준에 페이지에 들어갈 만큼 짧은 접두사가 포함되고, 마지막 리프 수준에는 역시 페이지에 들어갈 만큼 짧은 접미사가 포함됩니다. 연산자 클래스는 이렇게 되도록 할 준비가 되어 있는 경우에만 `longValuesOK`를 true로 설정해야 합니다. 그렇지 않으면 SP-GiST 코어는 인덱스 페이지에 들어가기에 너무 큰 값을 인덱싱하라는 모든 요청을 거부합니다.

마찬가지로 내부 튜플이 인덱스 페이지에 들어가지 못할 만큼 커지지 않게 하는 것은 연산자 클래스의 책임입니다. 이로 인해 하나의 내부 튜플에서 사용할 수 있는 자식 노드의 수와 접두사 값의 최대 크기가 제한됩니다.

또 다른 제한은 내부 튜플의 노드가 리프 튜플의 집합을 가리킬 때, 그 튜플들이 모두 같은 인덱스 페이지에 있어야 한다는 것입니다. (이는 탐색을 줄이고 그런 튜플을 함께 연결하는 링크의 공간을 절약하기 위한 설계 결정입니다.) 리프 튜플의 집합이 한 페이지에 비해 너무 커지면, 분할을 수행하고 중간 내부 튜플을 삽입합니다. 이렇게 하여 문제가 해결되려면 새 내부 튜플이 리프 값의 집합을 *반드시* 둘 이상의 노드 그룹으로 나누어야 합니다. 연산자 클래스의 `picksplit` 함수가 그렇게 하지 못하면, SP-GiST 코어는 [65.3.4.3절](#SPGIST-ALL-THE-SAME)에 설명된 비상 조치를 취합니다.

`longValuesOK`가 true이면, SP-GiST 트리의 연속된 수준이 내부 튜플의 접두사와 노드 레이블에 점점 더 많은 정보를 흡수하여 필요한 리프 데이텀이 점점 작아지고, 결국 한 페이지에 들어가게 될 것으로 예상됩니다. 연산자 클래스의 버그로 무한 삽입 루프가 발생하는 것을 막기 위해, `choose` 메서드 호출이 열 번 반복되는 동안 리프 데이텀이 조금도 작아지지 않으면 SP-GiST 코어가 오류를 발생시킵니다.

### 65.3.4.2. 노드 레이블 없는 SP-GiST {#SPGIST-NULL-LABELS}

일부 트리 알고리즘은 각 내부 튜플에 고정된 노드 집합을 사용합니다. 예를 들어 쿼드트리에는 내부 튜플의 중심점 주위의 네 사분면에 해당하는 노드가 항상 정확히 네 개 있습니다. 이런 경우 코드는 보통 번호로 노드를 다루므로 명시적인 노드 레이블이 필요하지 않습니다. 노드 레이블을 사용하지 않으려면(그리고 그렇게 하여 공간을 조금 절약하려면) `picksplit` 함수가 `nodeLabels` 배열에 대해 NULL을 반환할 수 있으며, 마찬가지로 `choose` 함수는 `spgSplitTuple` 동작 중에 `prefixNodeLabels` 배열에 대해 NULL을 반환할 수 있습니다. 그러면 이후의 `choose`와 `inner_consistent` 호출에서 `nodeLabels`가 NULL이 됩니다. 원칙적으로는 같은 인덱스에서 일부 내부 튜플에는 노드 레이블을 사용하고 다른 내부 튜플에서는 생략할 수 있습니다.

레이블이 없는 노드가 있는 내부 튜플을 다룰 때, `choose`가 `spgAddNode`를 반환하는 것은 오류입니다. 이런 경우에는 노드 집합이 고정되어 있어야 하기 때문입니다.

### 65.3.4.3. "모두 같은(All-the-Same)" 내부 튜플 {#SPGIST-ALL-THE-SAME}

`picksplit`이 제공된 리프 값을 적어도 두 개의 노드 범주로 나누지 못하면, SP-GiST 코어가 연산자 클래스의 `picksplit` 함수의 결과를 재정의할 수 있습니다. 이런 일이 발생하면, `picksplit`이 실제로 사용한 노드 하나에 부여한 것과 같은 레이블을 (있다면) 각각 가진 여러 노드로 새 내부 튜플이 생성되고, 리프 값은 이 동등한 노드들 사이에 무작위로 나뉩니다. 그 튜플에 `choose`와 `inner_consistent` 함수가 달리 예상할 수 있는 노드 집합이 없다는 것을 이 함수들에 경고하기 위해 내부 튜플에 `allTheSame` 플래그가 설정됩니다.

`allTheSame` 튜플을 다룰 때, `choose`의 `spgMatchNode` 결과는 새 값을 동등한 노드 가운데 어느 것에든 할당할 수 있다는 의미로 해석됩니다. 핵심 코드는 제공된 `nodeN` 값을 무시하고 (트리의 균형을 유지하도록) 노드 가운데 하나로 무작위로 내려갑니다. `choose`가 `spgAddNode`를 반환하는 것은 오류입니다. 그렇게 하면 모든 노드가 동등하지는 않게 되기 때문입니다. 삽입할 값이 기존 노드와 일치하지 않으면 `spgSplitTuple` 동작을 사용해야 합니다.

`allTheSame` 튜플을 다룰 때, 모든 노드가 동등하므로 `inner_consistent` 함수는 인덱스 검색을 계속할 대상으로 노드 전부를 반환하거나 아무것도 반환하지 않아야 합니다. `inner_consistent` 함수가 노드의 의미에 관해 보통 얼마나 많은 것을 가정하는지에 따라 특수한 경우를 위한 코드가 필요할 수도 있고 필요하지 않을 수도 있습니다.

## 65.3.5. 예제 {#SPGIST-EXAMPLES}

PostgreSQL 소스 배포판에는 [표 65.2](#SPGIST-BUILTIN-OPCLASSES-TABLE)에 설명된 대로 SP-GiST용 인덱스 연산자 클래스의 여러 예제가 포함되어 있습니다. 코드를 보려면 `src/backend/access/spgist/`와 `src/backend/utils/adt/`를 살펴보세요.
