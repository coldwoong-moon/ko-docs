<!-- 원문: https://www.postgresql.org/docs/19/gin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 65.4. GIN 인덱스 {#GIN}

## 65.4.1. 소개 {#GIN-INTRO}

GIN은 Generalized Inverted Index(일반화된 역인덱스)의 약자입니다. GIN은 인덱싱할 항목이 복합 값이고, 인덱스가 처리할 쿼리가 복합 항목 안에 나타나는 요소 값을 검색해야 하는 경우를 처리하도록 설계되었습니다. 예를 들어 항목은 문서이고, 쿼리는 특정 단어가 들어 있는 문서에 대한 검색일 수 있습니다.

*항목(item)*이라는 단어는 인덱싱할 복합 값을 가리키는 데 사용하고, *키(key)*라는 단어는 요소 값을 가리키는 데 사용합니다. GIN은 항상 항목 값 자체가 아니라 키를 저장하고 검색합니다.

GIN 인덱스는 (키, 포스팅 목록) 쌍의 집합을 저장하며, *포스팅 목록*은 그 키가 나타나는 행 ID의 집합입니다. 한 항목에 둘 이상의 키가 들어 있을 수 있으므로 같은 행 ID가 여러 포스팅 목록에 나타날 수 있습니다. 각 키 값은 한 번만 저장되므로, 같은 키가 여러 번 나타나는 경우에 GIN 인덱스는 매우 작습니다.

GIN은 GIN 접근 메서드 코드가 자신이 가속하는 특정 연산을 알 필요가 없다는 의미에서 일반화되어 있습니다. 대신 특정 데이터 타입에 대해 정의된 사용자 정의 전략을 사용합니다. 전략은 인덱싱된 항목과 쿼리 조건에서 키를 추출하는 방법과, 쿼리의 키 값 일부가 들어 있는 행이 실제로 쿼리를 충족하는지 판단하는 방법을 정의합니다.

GIN의 장점 하나는 데이터베이스 전문가가 아니라 데이터 타입 도메인의 전문가가 적절한 접근 메서드를 갖춘 사용자 정의 데이터 타입을 개발할 수 있게 해 준다는 것입니다. 이는 GiST를 사용할 때의 장점과 거의 같습니다.

PostgreSQL의 GIN 구현은 주로 Teodor Sigaev와 Oleg Bartunov가 유지 관리합니다. GIN에 관한 추가 정보는 이들의 [웹사이트](http://www.sai.msu.su/~megera/wiki/Gin)에 있습니다.

## 65.4.2. 내장 연산자 클래스 {#GIN-BUILTIN-OPCLASSES}

핵심 PostgreSQL 배포판에는 [표 65.3](#GIN-BUILTIN-OPCLASSES-TABLE)에 나와 있는 GIN 연산자 클래스가 포함되어 있습니다. ([부록 F](contrib.md)에 설명된 선택적 모듈 가운데 일부는 추가 GIN 연산자 클래스를 제공합니다.)

<a id="GIN-BUILTIN-OPCLASSES-TABLE"></a>**표 65.3. 내장 GIN 연산자 클래스**

| 이름 | 인덱싱 가능한 연산자 |
| --- | --- |
| `array_ops` | `&& (anyarray,anyarray)` |
| `array_ops` | `@> (anyarray,anyarray)` |
| `array_ops` | `<@ (anyarray,anyarray)` |
| `array_ops` | `= (anyarray,anyarray)` |
| `jsonb_ops` | `@> (jsonb,jsonb)` |
| `jsonb_ops` | `@? (jsonb,jsonpath)` |
| `jsonb_ops` | `@@ (jsonb,jsonpath)` |
| `jsonb_ops` | `? (jsonb,text)` |
| `jsonb_ops` | `?| (jsonb,text[])` |
| `jsonb_ops` | `?& (jsonb,text[])` |
| `jsonb_path_ops` | `@> (jsonb,jsonb)` |
| `jsonb_path_ops` | `@? (jsonb,jsonpath)` |
| `jsonb_path_ops` | `@@ (jsonb,jsonpath)` |
| `tsvector_ops` | `@@ (tsvector,tsquery)` |

`jsonb` 타입의 두 연산자 클래스 가운데 `jsonb_ops`가 기본값입니다. `jsonb_path_ops`는 더 적은 연산자를 지원하지만 그 연산자들에 대해 더 나은 성능을 제공합니다. 자세한 내용은 [8.14.4절](datatype-json.md#JSON-INDEXING)을 참고하세요.

## 65.4.3. 확장성 {#GIN-EXTENSIBILITY}

GIN 인터페이스는 추상화 수준이 높아서, 접근 메서드 구현자는 접근하는 데이터 타입의 의미 체계만 구현하면 됩니다. 동시성, 로깅, 트리 구조 검색은 GIN 계층 자체가 처리합니다.

GIN 접근 메서드가 작동하게 하는 데 필요한 것은, 트리에 있는 키의 동작과 키, 인덱싱된 항목, 인덱싱 가능한 쿼리 사이의 관계를 정의하는 몇 가지 사용자 정의 메서드를 구현하는 것뿐입니다. 요컨대 GIN은 확장성을 일반성, 코드 재사용, 깔끔한 인터페이스와 결합합니다.

GIN용 연산자 클래스가 제공해야 하는 메서드는 두 가지입니다.

`Datum *extractValue(Datum itemValue, int32 *nkeys, bool **nullFlags)`
:   인덱싱할 항목이 주어지면 palloc으로 할당한 키 배열을 반환합니다. 반환하는 키의 수를 `*nkeys`에 저장해야 합니다. 키 가운데 하나라도 null일 수 있으면 `*nkeys`개의 `bool` 필드 배열도 palloc으로 할당하여 그 주소를 `*nullFlags`에 저장하고, 필요에 따라 이 null 플래그들을 설정하세요. 모든 키가 null이 아니면 `*nullFlags`를 (초깃값인) `NULL`로 둘 수 있습니다. 항목에 키가 들어 있지 않으면 반환값은 `NULL`일 수 있습니다.

`Datum *extractQuery(Datum query, int32 *nkeys, StrategyNumber n, bool **pmatch, Pointer **extra_data, bool **nullFlags, int32 *searchMode)`
:   쿼리할 값이 주어지면 palloc으로 할당한 키 배열을 반환합니다. 즉 `query`는 왼쪽이 인덱스 열인 인덱싱 가능한 연산자의 오른쪽에 있는 값입니다. `n`은 연산자 클래스 안에서 그 연산자의 전략 번호입니다([36.16.2절](xindex.md#XINDEX-STRATEGIES) 참고). `extractQuery`는 `query`의 데이터 타입과 키 값을 추출하는 데 사용할 방법을 결정하기 위해 `n`을 참조해야 하는 경우가 많습니다. 반환하는 키의 수를 `*nkeys`에 저장해야 합니다. 키 가운데 하나라도 null일 수 있으면 `*nkeys`개의 `bool` 필드 배열도 palloc으로 할당하여 그 주소를 `*nullFlags`에 저장하고, 필요에 따라 이 null 플래그들을 설정하세요. 모든 키가 null이 아니면 `*nullFlags`를 (초깃값인) `NULL`로 둘 수 있습니다. `query`에 키가 들어 있지 않으면 반환값은 `NULL`일 수 있습니다.

    `searchMode`는 `extractQuery`가 검색 방법에 관한 세부 사항을 지정할 수 있게 하는 출력 인수입니다. `*searchMode`를 `GIN_SEARCH_MODE_DEFAULT`(호출 전에 초기화되는 값)로 설정하면, 반환된 키 가운데 적어도 하나와 일치하는 항목만 후보 일치로 간주됩니다. `*searchMode`를 `GIN_SEARCH_MODE_INCLUDE_EMPTY`로 설정하면, 일치하는 키가 적어도 하나 들어 있는 항목에 더해 키가 전혀 없는 항목도 후보 일치로 간주됩니다. (이 모드는 예를 들어 부분 집합 여부를 검사하는 연산자를 구현하는 데 유용합니다.) `*searchMode`를 `GIN_SEARCH_MODE_ALL`로 설정하면, 반환된 키와 일치하는지에 관계없이 인덱스에 있는 null이 아닌 모든 항목이 후보 일치로 간주됩니다. (이 모드는 사실상 인덱스 전체를 스캔해야 하므로 다른 두 선택지보다 훨씬 느리지만, 특수한 경우를 올바르게 구현하는 데 필요할 수 있습니다. 대부분의 경우에 이 모드가 필요한 연산자는 아마 GIN 연산자 클래스에 적합한 후보가 아닐 것입니다.) 이 모드를 설정하는 데 사용할 기호는 `access/gin.h`에 정의되어 있습니다.

    `pmatch`는 부분 일치가 지원될 때 사용하는 출력 인수입니다. 이를 사용하려면 `extractQuery`가 `*nkeys`개의 `bool` 배열을 할당하고 그 주소를 `*pmatch`에 저장해야 합니다. 배열의 각 요소는 해당 키에 부분 일치가 필요하면 true로, 그렇지 않으면 false로 설정해야 합니다. `*pmatch`를 `NULL`로 설정하면 GIN은 부분 일치가 필요하지 않다고 가정합니다. 이 변수는 호출 전에 `NULL`로 초기화되므로, 부분 일치를 지원하지 않는 연산자 클래스는 이 인수를 그냥 무시할 수 있습니다.

    `extra_data`는 `extractQuery`가 `consistent` 메서드와 `comparePartial` 메서드에 추가 데이터를 전달할 수 있게 하는 출력 인수입니다. 이를 사용하려면 `extractQuery`가 `*nkeys`개의 포인터 배열을 할당하고 그 주소를 `*extra_data`에 저장한 다음, 원하는 것을 개별 포인터에 저장해야 합니다. 이 변수는 호출 전에 `NULL`로 초기화되므로, 추가 데이터가 필요하지 않은 연산자 클래스는 이 인수를 그냥 무시할 수 있습니다. `*extra_data`를 설정하면 배열 전체가 `consistent` 메서드에 전달되고, 해당하는 요소가 `comparePartial` 메서드에 전달됩니다.

연산자 클래스는 인덱싱된 항목이 쿼리와 일치하는지 검사하는 함수도 제공해야 합니다. 이 함수에는 불리언 `consistent` 함수와 삼진 `triConsistent` 함수의 두 가지 종류가 있습니다. `triConsistent`는 두 함수의 기능을 모두 포괄하므로 `triConsistent`만 제공해도 충분합니다. 하지만 불리언 변형의 계산 비용이 훨씬 적으면 둘 다 제공하는 것이 유리할 수 있습니다. 불리언 변형만 제공하면, 모든 키를 가져오기 전에 인덱스 항목을 반박하는 데 의존하는 일부 최적화가 비활성화됩니다.

`bool consistent(bool check[], StrategyNumber n, Datum query, int32 nkeys, Pointer extra_data[], bool *recheck, Datum queryKeys[], bool nullFlags[])`
:   인덱싱된 항목이 전략 번호 `n`인 쿼리 연산자를 충족하면(또는 재검사 표시가 반환된 경우 충족할 가능성이 있으면) true를 반환합니다. GIN은 항목을 명시적으로 저장하지 않으므로 이 함수는 인덱싱된 항목의 값에 직접 접근할 수 없습니다. 대신 사용할 수 있는 것은 쿼리에서 추출한 키 값 가운데 어떤 것이 주어진 인덱싱된 항목에 나타나는지에 관한 지식입니다. `check` 배열의 길이는 `nkeys`이며, 이는 이 `query` 데이텀에 대해 이전에 `extractQuery`가 반환한 키의 수와 같습니다. `check` 배열의 각 요소는 인덱싱된 항목에 해당 쿼리 키가 들어 있으면 true입니다. 즉 (check[i] == true)이면 `extractQuery` 결과 배열의 i번째 키가 인덱싱된 항목에 있습니다. `consistent` 메서드가 참조해야 하는 경우를 위해 원래의 `query` 데이텀이 전달되며, 이전에 `extractQuery`가 반환한 `queryKeys[]`와 `nullFlags[]` 배열도 전달됩니다. `extra_data`는 `extractQuery`가 반환한 추가 데이터 배열이며, 없으면 `NULL`입니다.

    `extractQuery`가 `queryKeys[]`에 null 키를 반환하면, 인덱싱된 항목에 null 키가 들어 있을 때 해당 `check[]` 요소가 true입니다. 즉 `check[]`의 의미 체계는 `IS NOT DISTINCT FROM`과 같습니다. 일반 값 일치와 null 일치의 차이를 구별해야 하면 `consistent` 함수가 해당 `nullFlags[]` 요소를 살펴볼 수 있습니다.

    성공 시, 힙 튜플을 쿼리 연산자와 대조하여 재검사해야 하면 `*recheck`를 true로 설정하고, 인덱스 테스트가 정확하면 false로 설정해야 합니다. 즉 false 반환값은 힙 튜플이 쿼리와 일치하지 않음을 보장합니다. `*recheck`가 false로 설정된 true 반환값은 힙 튜플이 쿼리와 일치함을 보장합니다. `*recheck`가 true로 설정된 true 반환값은 힙 튜플이 쿼리와 일치할 수도 있음을 의미하므로, 힙 튜플을 가져와서 원래 인덱싱된 항목에 대해 쿼리 연산자를 직접 평가하여 재검사해야 합니다.

`GinTernaryValue triConsistent(GinTernaryValue check[], StrategyNumber n, Datum query, int32 nkeys, Pointer extra_data[], Datum queryKeys[], bool nullFlags[])`
:   `triConsistent`는 `consistent`와 비슷하지만, `check` 벡터에 불리언 대신 각 키에 대해 `GIN_TRUE`, `GIN_FALSE`, `GIN_MAYBE`의 세 가지 가능한 값이 있습니다. `GIN_FALSE`와 `GIN_TRUE`는 일반 불리언 값과 의미가 같고, `GIN_MAYBE`는 그 키의 존재 여부를 알 수 없다는 의미입니다. `GIN_MAYBE` 값이 있으면, 인덱스 항목에 해당 쿼리 키가 들어 있는지에 관계없이 항목이 확실히 일치하는 경우에만 함수가 `GIN_TRUE`를 반환해야 합니다. 마찬가지로 `GIN_MAYBE` 키가 들어 있는지에 관계없이 항목이 확실히 일치하지 않는 경우에만 함수가 `GIN_FALSE`를 반환해야 합니다. 결과가 `GIN_MAYBE` 항목에 따라 달라지면, 즉 알려진 쿼리 키를 바탕으로 일치를 확인하거나 반박할 수 없으면, 함수는 `GIN_MAYBE`를 반환해야 합니다.

    `check` 벡터에 `GIN_MAYBE` 값이 없으면, `GIN_MAYBE` 반환값은 불리언 `consistent` 함수에서 `recheck` 플래그를 설정하는 것과 같습니다.

또한 GIN에는 인덱스에 저장된 키 값을 정렬할 방법이 있어야 합니다. 연산자 클래스는 비교 메서드를 지정하여 정렬 순서를 정의할 수 있습니다.

`int compare(Datum a, Datum b)`
:   두 키(인덱싱된 항목이 아닙니다!)를 비교하여, 첫 번째 키가 두 번째 키보다 작은지, 같은지, 큰지를 나타내는 0보다 작은 정수, 0, 0보다 큰 정수를 반환합니다. null 키는 이 함수에 절대 전달되지 않습니다.

또는 연산자 클래스가 `compare` 메서드를 제공하지 않으면, GIN은 인덱스 키 데이터 타입에 대한 기본 btree 연산자 클래스를 찾아 그 비교 함수를 사용합니다. btree 연산자 클래스를 찾는 데 몇 사이클의 비용이 들므로, 하나의 데이터 타입만을 위한 GIN 연산자 클래스에서는 비교 함수를 지정하는 것이 좋습니다. 하지만 (`array_ops` 같은) 다형 GIN 연산자 클래스는 보통 단일 비교 함수를 지정할 수 없습니다.

GIN용 연산자 클래스는 선택적으로 다음 메서드를 제공할 수 있습니다.

`int comparePartial(Datum partial_key, Datum key, StrategyNumber n, Pointer extra_data)`
:   부분 일치 쿼리 키를 인덱스 키와 비교합니다. `partial_key`는 부분 일치가 필요하다는 표시와 함께 `extractQuery`가 반환한 쿼리 키이고, `key`는 인덱스 항목입니다. 부호가 결과를 나타내는 정수를 반환합니다. 0보다 작으면 인덱스 키가 쿼리와 일치하지 않지만 인덱스 스캔을 계속해야 한다는 의미이고, 0이면 인덱스 키가 쿼리와 일치한다는 의미이며, 0보다 크면 더 이상의 일치가 불가능하므로 인덱스 스캔을 중지해야 함을 나타냅니다. 스캔을 끝낼 시점을 결정하는 데 의미 체계가 필요한 경우를 위해, 부분 일치 쿼리를 생성한 연산자의 전략 번호 `n`이 제공됩니다. 또한 `extra_data`는 `extractQuery`가 만든 추가 데이터 배열의 해당 요소이며, 없으면 `NULL`입니다. null 키는 이 함수에 절대 전달되지 않습니다.

`void options(local_relopts *relopts)`
:   연산자 클래스의 동작을 제어하는, 사용자에게 보이는 매개변수 집합을 정의합니다.

    `options` 함수에는 `local_relopts` 구조체에 대한 포인터가 전달되며, 이 구조체를 연산자 클래스별 옵션의 집합으로 채워야 합니다. 이 옵션은 `PG_HAS_OPCLASS_OPTIONS()`와 `PG_GET_OPCLASS_OPTIONS()` 매크로를 사용하여 다른 지원 함수에서 접근할 수 있습니다.

    GIN에서는 인덱싱된 값의 키 추출과 키의 표현이 모두 유연하므로, 사용자가 지정한 매개변수에 따라 달라질 수 있습니다.

"부분 일치" 쿼리를 지원하려면 연산자 클래스가 `comparePartial` 메서드를 제공해야 하며, 그 `extractQuery` 메서드는 부분 일치 쿼리를 만났을 때 `pmatch` 매개변수를 설정해야 합니다. 자세한 내용은 [65.4.4.2절](#GIN-PARTIAL-MATCH)을 참고하세요.

위에서 언급한 다양한 `Datum` 값의 실제 데이터 타입은 연산자 클래스에 따라 다릅니다. `extractValue`에 전달되는 항목 값은 항상 연산자 클래스의 입력 타입이며, 모든 키 값은 클래스의 `STORAGE` 타입이어야 합니다. `extractQuery`, `consistent`, `triConsistent`에 전달되는 `query` 인수의 타입은 전략 번호로 식별되는 클래스 멤버 연산자의 오른쪽 입력 타입입니다. 올바른 타입의 키 값을 추출할 수 있는 한 이 타입이 인덱싱된 타입과 같을 필요는 없습니다. 하지만 실제 타입이 연산자에 따라 다른 것일 수 있더라도, 이 세 지원 함수의 SQL 선언에서는 `query` 인수에 연산자 클래스의 인덱싱된 데이터 타입을 사용하는 것이 좋습니다.

## 65.4.4. 구현 {#GIN-IMPLEMENTATION}

내부적으로 GIN 인덱스에는 키에 대해 구축된 B-tree 인덱스가 들어 있습니다. 여기서 각 키는 하나 이상의 인덱싱된 항목의 요소(예를 들어 배열의 멤버)이고, 리프 페이지의 각 튜플에는 힙 포인터의 B-tree에 대한 포인터("포스팅 트리")가 들어 있거나, 목록이 키 값과 함께 단일 인덱스 튜플에 들어갈 만큼 작으면 힙 포인터의 단순한 목록("포스팅 목록")이 들어 있습니다. [그림 65.1](#GIN-INTERNALS-FIGURE)은 GIN 인덱스의 이런 구성 요소를 보여 줍니다.

PostgreSQL 9.1부터 null 키 값을 인덱스에 포함할 수 있습니다. 또한 null이거나 `extractValue`에 따르면 키가 들어 있지 않은 인덱싱된 항목에 대해서는 자리 표시자 null이 인덱스에 포함됩니다. 이렇게 하면 빈 항목을 찾아야 하는 검색이 그 항목을 찾을 수 있습니다.

다중 열 GIN 인덱스는 복합 값(열 번호, 키 값)에 대한 단일 B-tree를 구축하여 구현합니다. 서로 다른 열의 키 값은 타입이 다를 수 있습니다.

<a id="GIN-INTERNALS-FIGURE"></a>**그림 65.1. GIN 내부 구조**

![gin](../../postgresql/images/gin.svg)

### 65.4.4.1. GIN 빠른 업데이트 기법 {#GIN-FAST-UPDATE}

GIN 인덱스를 업데이트하는 것은 역인덱스의 본질적인 특성 때문에 느린 경향이 있습니다. 힙 행 하나를 삽입하거나 업데이트하면 인덱스에 많은 삽입(인덱싱된 항목에서 추출한 키마다 하나씩)이 일어날 수 있습니다. GIN은 새 튜플을 정렬되지 않은 임시 대기 항목 목록에 삽입하여 이 작업의 상당 부분을 미룰 수 있습니다. 테이블이 vacuum되거나 자동 분석될 때, `gin_clean_pending_list` 함수가 호출될 때, 또는 대기 목록이 [gin_pending_list_limit](runtime-config-client.md#GUC-GIN-PENDING-LIST-LIMIT)보다 커지면, 항목들은 초기 인덱스 생성 중에 사용하는 것과 같은 대량 삽입 기법을 사용하여 주 GIN 데이터 구조로 옮겨집니다. 이는 추가적인 vacuum 오버헤드를 감안하더라도 GIN 인덱스 업데이트 속도를 크게 개선합니다. 또한 이 오버헤드 작업은 포그라운드 쿼리 처리 대신 백그라운드 프로세스가 수행할 수 있습니다.

이 방식의 주된 단점은 검색이 일반 인덱스를 검색하는 것에 더해 대기 항목 목록도 스캔해야 한다는 것이며, 따라서 대기 항목 목록이 크면 검색이 상당히 느려집니다. 또 다른 단점은, 대부분의 업데이트는 빠르지만 대기 목록이 "너무 커지게" 하는 업데이트는 즉각적인 정리 주기를 일으키므로 다른 업데이트보다 훨씬 느리다는 것입니다. autovacuum을 적절히 사용하면 이 두 문제를 모두 최소화할 수 있습니다.

업데이트 속도보다 일관된 응답 시간이 더 중요하면, GIN 인덱스의 `fastupdate` 저장 매개변수를 꺼서 대기 항목의 사용을 비활성화할 수 있습니다. 자세한 내용은 [CREATE INDEX](sql-createindex.md)를 참고하세요.

### 65.4.4.2. 부분 일치 알고리즘 {#GIN-PARTIAL-MATCH}

GIN은 "부분 일치" 쿼리를 지원할 수 있습니다. 이런 쿼리에서는 쿼리가 하나 이상의 키에 대한 정확한 일치를 결정하지 않지만, 가능한 일치가 (`compare` 지원 메서드가 결정하는 키 정렬 순서 안에서) 상당히 좁은 키 값 범위 안에 있습니다. `extractQuery` 메서드는 정확히 일치해야 하는 키 값을 반환하는 대신, 검색할 범위의 하한인 키 값을 반환하고 `pmatch` 플래그를 true로 설정합니다. 그런 다음 `comparePartial` 메서드를 사용하여 키 범위를 스캔합니다. `comparePartial`은 일치하는 인덱스 키에 대해서는 0을, 일치하지 않지만 여전히 검색할 범위 안에 있으면 0보다 작은 값을, 인덱스 키가 일치할 수 있는 범위를 지났으면 0보다 큰 값을 반환해야 합니다.

## 65.4.5. GIN 팁과 요령 {#GIN-TIPS}

생성과 삽입의 비교
:   각 항목마다 많은 키가 삽입될 가능성이 있으므로 GIN 인덱스에 삽입하는 것은 느릴 수 있습니다. 따라서 테이블에 대량으로 삽입할 때는 GIN 인덱스를 삭제하고 대량 삽입을 마친 뒤에 다시 생성하는 것이 좋습니다.

    GIN에서 `fastupdate`가 활성화되어 있으면(자세한 내용은 [65.4.4.1절](#GIN-FAST-UPDATE) 참고) 그렇지 않을 때보다 성능 저하가 적습니다. 하지만 매우 큰 업데이트의 경우에는 여전히 인덱스를 삭제하고 다시 생성하는 것이 가장 좋을 수 있습니다.

[maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)
:   GIN 인덱스의 구축 시간은 `maintenance_work_mem` 설정에 매우 민감합니다. 인덱스를 생성하는 동안 작업 메모리를 아끼는 것은 이득이 되지 않습니다.

[gin_pending_list_limit](runtime-config-client.md#GUC-GIN-PENDING-LIST-LIMIT)
:   `fastupdate`가 활성화된 기존 GIN 인덱스에 일련의 삽입을 하는 동안, 시스템은 대기 항목 목록이 `gin_pending_list_limit`보다 커질 때마다 그 목록을 정리합니다. 관찰되는 응답 시간의 변동을 피하려면 대기 목록 정리가 백그라운드에서(즉 autovacuum을 통해) 일어나게 하는 것이 바람직합니다. `gin_pending_list_limit`를 늘리거나 autovacuum을 더 적극적으로 만들면 포그라운드 정리 작업을 피할 수 있습니다. 하지만 정리 작업의 임곗값을 늘리면, 포그라운드 정리가 일어나는 경우 그 작업이 더 오래 걸린다는 의미이기도 합니다.

    저장 매개변수를 변경하여 개별 GIN 인덱스에 대해 `gin_pending_list_limit`를 재정의할 수 있으며, 이를 통해 각 GIN 인덱스가 자체 정리 임곗값을 가질 수 있습니다. 예를 들어 많이 업데이트될 수 있는 GIN 인덱스에 대해서만 임곗값을 늘리고, 그렇지 않으면 줄일 수 있습니다.

[gin_fuzzy_search_limit](runtime-config-client.md#GUC-GIN-FUZZY-SEARCH-LIMIT)
:   GIN 인덱스를 개발한 주된 목표는 PostgreSQL에서 확장성이 매우 높은 전문 검색을 지원하는 것이었으며, 전문 검색이 매우 큰 결과 집합을 반환하는 상황이 자주 있습니다. 게다가 이는 쿼리에 매우 빈번한 단어가 들어 있을 때 자주 발생하므로, 큰 결과 집합은 유용하지도 않습니다. 디스크에서 많은 튜플을 읽고 정렬하는 데 많은 시간이 걸릴 수 있으므로 이는 프로덕션에서 받아들일 수 없습니다. (인덱스 검색 자체는 매우 빠르다는 점에 유의하세요.)

    이런 쿼리의 제어된 실행을 돕기 위해 GIN에는 반환되는 행 수에 대한 구성 가능한 소프트 상한인 `gin_fuzzy_search_limit` 구성 매개변수가 있습니다. 기본적으로 0(제한 없음을 의미)으로 설정됩니다. 0이 아닌 제한을 설정하면 반환되는 집합은 전체 결과 집합에서 무작위로 선택한 부분 집합입니다.

    "소프트"란 쿼리와 시스템 난수 생성기의 품질에 따라 실제로 반환되는 결과의 수가 지정한 제한과 다소 다를 수 있다는 의미입니다.

    경험상 수천 단위의 값(예: 5000~20000)이 잘 작동합니다.

## 65.4.6. 한계 {#GIN-LIMIT}

GIN은 인덱싱 가능한 연산자가 strict라고 가정합니다. 이는 null 항목 값에 대해 `extractValue`가 전혀 호출되지 않으며(대신 자리 표시자 인덱스 항목이 자동으로 생성됩니다), null 쿼리 값에 대해서도 `extractQuery`가 호출되지 않는다는(대신 쿼리를 충족할 수 없다고 간주합니다) 의미입니다. 하지만 null이 아닌 복합 항목이나 쿼리 값 안에 들어 있는 null 키 값은 지원된다는 점에 유의하세요.

## 65.4.7. 예제 {#GIN-EXAMPLES}

핵심 PostgreSQL 배포판에는 앞서 [표 65.3](#GIN-BUILTIN-OPCLASSES-TABLE)에 나온 GIN 연산자 클래스가 포함되어 있습니다. 다음 `contrib` 모듈에도 GIN 연산자 클래스가 들어 있습니다.

`btree_gin`
:   여러 데이터 타입에 대한 B-tree와 동등한 기능

`hstore`
:   (키, 값) 쌍을 저장하는 모듈

`intarray`
:   `int[]`에 대한 향상된 지원

`pg_trgm`
:   트라이그램 일치를 사용한 텍스트 유사도
