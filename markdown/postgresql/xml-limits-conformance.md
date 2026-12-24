<!-- 원문: https://www.postgresql.org/docs/19/xml-limits-conformance.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# D.3. XML 제한과 SQL/XML 적합성 {#XML-LIMITS-CONFORMANCE}

ISO/IEC 9075-14(SQL/XML)의 XML 관련 명세는 SQL:2006에서 크게 개정되었습니다. PostgreSQL의 XML 데이터 타입과 관련 함수 구현은 대체로 이전의 2003년 판을 따르며, 이후 판에서 일부를 가져왔습니다. 특히 다음과 같습니다.

-   현재 표준은 "document" 또는 "content"를 타입이 지정되지 않은 변형이나 XML Schema로 타입이 지정된 변형으로 담는 XML 데이터 타입 계열과, 임의의 XML 콘텐츠 조각을 담는 `XML(SEQUENCE)` 타입을 제공합니다. 반면 PostgreSQL은 "document" 또는 "content"를 담을 수 있는 단일 `xml` 타입을 제공합니다. 표준의 "sequence" 타입에 해당하는 것은 없습니다.

-   PostgreSQL은 SQL:2006에 도입된 함수 두 개를 제공하지만, 표준에서 지정한 XML Query 대신 XPath 1.0 언어를 사용하는 변형으로 제공합니다.

-   PostgreSQL은 `RETURNING CONTENT` 또는 `RETURNING SEQUENCE` 절을 지원하지 않습니다. 명세에서 이러한 절을 갖도록 정의된 함수는 암시적으로 content를 반환합니다.

이 절에서는 그 결과로 마주칠 수 있는 차이점 일부를 설명합니다.

## D.3.1. 쿼리는 XPath 1.0으로 제한됨 {#FUNCTIONS-XML-LIMITS-XPATH1}

PostgreSQL 고유 함수인 `xpath()`와 `xpath_exists()`는 XPath 언어를 사용하여 XML 문서를 쿼리합니다. PostgreSQL은 공식적으로 XQuery 언어를 사용하는 표준 함수 `XMLEXISTS`와 `XMLTABLE`의 XPath 전용 변형도 제공합니다. 이 모든 함수에서 PostgreSQL은 XPath 1.0만 제공하는 libxml2 라이브러리에 의존합니다.

XQuery 언어와 XPath 버전 2.0 이상 사이에는 밀접한 관계가 있습니다. 구문적으로 유효하고 양쪽에서 성공적으로 실행되는 표현식은 같은 결과를 산출합니다(숫자 문자 참조나 미리 정의된 엔티티 참조가 들어 있는 표현식에는 사소한 예외가 있습니다. XQuery는 이를 해당 문자로 대체하지만 XPath는 그대로 둡니다). 그러나 이러한 언어와 XPath 1.0 사이에는 그런 관계가 없습니다. XPath 1.0은 더 이전의 언어이며 많은 면에서 다릅니다.

염두에 두어야 할 제한에는 두 가지 범주가 있습니다. SQL 표준에 지정된 함수가 XQuery에서 XPath로 제한되는 것과, 표준 함수와 PostgreSQL 고유 함수 모두에서 XPath가 버전 1.0으로 제한되는 것입니다.

### D.3.1.1. XQuery를 XPath로 제한 {#FUNCTIONS-XML-LIMITS-XPATH1-XQUERY-RESTRICTION}

XPath에는 없는 XQuery의 기능은 다음과 같습니다.

-   XQuery 표현식은 가능한 모든 XPath 값에 더해 새로운 XML 노드를 생성하고 반환할 수 있습니다. XPath는 원자 타입(숫자, 문자열 등)의 값을 생성하고 반환할 수 있지만, XML 노드는 표현식의 입력으로 제공된 문서에 이미 있던 것만 반환할 수 있습니다.

-   XQuery에는 반복, 정렬, 그룹화를 위한 제어 구조가 있습니다.

-   XQuery에서는 로컬 함수를 선언하고 사용할 수 있습니다.

최근의 XPath 버전은 이와 겹치는 기능(함수형 스타일의 `for-each`와 `sort`, 익명 함수, 문자열로 노드를 만드는 `parse-xml` 등)을 제공하기 시작했지만, 이러한 기능은 XPath 3.0 이전에는 사용할 수 없었습니다.

### D.3.1.2. XPath를 1.0으로 제한 {#XML-XPATH-1-SPECIFICS}

XQuery와 XPath 2.0 이상에 익숙한 개발자에게 XPath 1.0은 여러 가지 다뤄야 할 차이점을 제시합니다.

-   XQuery/XPath 표현식의 기본 타입이며 XML 노드, 원자 값 또는 둘 다를 담을 수 있는 `sequence`가 XPath 1.0에는 없습니다. 1.0 표현식은 (0개 이상의 XML 노드가 들어 있는) 노드 집합이나 단일 원자 값만 산출할 수 있습니다.

-   원하는 항목을 원하는 순서로 담을 수 있는 XQuery/XPath 시퀀스와 달리, XPath 1.0 노드 집합은 순서가 보장되지 않으며 다른 집합과 마찬가지로 같은 항목이 여러 번 나타나는 것을 허용하지 않습니다.

    !!! note "Note"

        libxml2 라이브러리는 항상 입력 문서에서와 같은 상대 순서로 구성원을 담은 노드 집합을 PostgreSQL에 반환하는 것으로 보입니다. 그러나 라이브러리 문서는 이 동작을 약속하지 않으며, XPath 1.0 표현식으로 이를 제어할 수도 없습니다.

-   XQuery/XPath는 XML Schema에 정의된 모든 타입과 그 타입에 대한 많은 연산자와 함수를 제공하지만, XPath 1.0에는 노드 집합과 세 가지 원자 타입 `boolean`, `double`, `string`만 있습니다.

-   XPath 1.0에는 조건 연산자가 없습니다. `if ( hat ) then hat/@size else "no hat"` 같은 XQuery/XPath 표현식에 해당하는 XPath 1.0 표현식은 없습니다.

-   XPath 1.0에는 문자열에 대한 순서 비교 연산자가 없습니다. `"cat" < "dog"`와 `"cat" > "dog"`는 모두 false입니다. 각각 두 `NaN`의 숫자 비교이기 때문입니다. 반면 `=`와 `!=`는 문자열을 문자열로 비교합니다.

-   XPath 1.0은 XQuery/XPath가 정의하는 *값 비교*와 *일반 비교* 사이의 구분을 흐립니다. `sale/@hatsize = 7`과 `sale/@customer = "alice"`는 모두 존재 한정 비교로, 해당 어트리뷰트에 주어진 값이 있는 `sale`이 하나라도 있으면 true입니다. 그러나 `sale/@taxable = false()`는 전체 노드 집합의 *유효 불리언 값(effective boolean value)*에 대한 값 비교입니다. 이는 `taxable` 어트리뷰트를 가진 `sale`이 전혀 없을 때만 true입니다.

-   XQuery/XPath 데이터 모델에서 *문서 노드(document node)*는 document 형식(즉, 최상위 요소가 정확히 하나 있고 그 밖에는 주석과 처리 명령만 있는 형식)이거나 content 형식(이러한 제약이 완화된 형식)일 수 있습니다. XPath 1.0에서 이에 해당하는 *루트 노드(root node)*는 document 형식일 수만 있습니다. PostgreSQL의 XPath 기반 함수에 컨텍스트 항목으로 전달하는 `xml` 값이 document 형식이어야 하는 이유 중 일부가 바로 이것입니다.

여기서 강조한 차이점이 전부는 아닙니다. XQuery와 XPath 2.0 이상 버전에는 XPath 1.0 호환 모드가 있으며, 그 모드에서 적용되는 [함수 라이브러리 변경](https://www.w3.org/TR/2010/REC-xpath-functions-20101214/#xpath1-compatibility)과 [언어 변경](https://www.w3.org/TR/xpath20/#id-backwards-compatibility)에 대한 W3C 목록이 차이점을 더 완전하게(그래도 모두는 아니지만) 설명합니다. 호환 모드를 사용해도 이후 언어를 XPath 1.0과 정확히 같게 만들 수는 없습니다.

### D.3.1.3. SQL과 XML의 데이터 타입 및 값 사이의 매핑 {#FUNCTIONS-XML-LIMITS-CASTS}

SQL:2006 이후에는 표준 SQL 데이터 타입과 XML Schema 타입 사이의 변환이 양방향 모두 정확하게 지정되어 있습니다. 그러나 그 규칙은 XQuery/XPath의 타입과 의미론을 사용하여 표현되며, XPath 1.0의 다른 데이터 모델에는 직접 적용되지 않습니다.

PostgreSQL은 (`xmlelement`에서처럼) SQL 데이터 값을 XML로 매핑하거나 (`xmltable`의 출력 열에서처럼) XML을 SQL로 매핑할 때, 특별하게 처리하는 몇 가지 경우를 제외하면 단순히 XML 데이터 타입의 XPath 1.0 문자열 형식이 SQL 데이터 타입의 텍스트 입력 형식으로 유효하고 그 반대도 마찬가지라고 가정합니다. 이 규칙은 단순하다는 장점이 있으면서도 많은 데이터 타입에서 표준에 지정된 매핑과 비슷한 결과를 산출합니다.

다른 시스템과의 상호 운용성이 중요하다면, 일부 데이터 타입에서는 표준 매핑을 산출하기 위해 데이터 타입 서식 함수([9.8절](functions-formatting.md)의 함수 등)를 명시적으로 사용해야 할 수 있습니다.

## D.3.2. 구현의 부수적인 제한 {#FUNCTIONS-XML-LIMITS-POSTGRESQL}

이 절에서는 libxml2 라이브러리에 내재된 것이 아니라 PostgreSQL의 현재 구현에 적용되는 제한을 다룹니다.

### D.3.2.1. `BY VALUE` 전달 메커니즘만 지원됨 {#FUNCTIONS-XML-LIMITS-POSTGRESQL-BY-VALUE-ONLY}

SQL 표준은 SQL에서 XML 함수로 XML 인수를 전달하거나 결과를 받을 때 적용되는 두 가지 *전달 메커니즘*을 정의합니다. `BY REF`에서는 특정 XML 값이 노드 정체성을 유지하고, `BY VALUE`에서는 XML의 내용은 전달되지만 노드 정체성이 보존되지 않습니다. 메커니즘은 매개변수 목록 앞에 지정하여 모든 매개변수의 기본 메커니즘으로 삼거나, 매개변수 뒤에 지정하여 기본값을 재정의할 수 있습니다.

차이를 설명하기 위해, `x`가 XML 값이라면 SQL:2006 환경에서 다음 두 쿼리는 각각 true와 false를 산출합니다.

```sql
SELECT XMLQUERY('$a is $b' PASSING BY REF x AS a, x AS b NULL ON EMPTY);
SELECT XMLQUERY('$a is $b' PASSING BY VALUE x AS a, x AS b NULL ON EMPTY);
```

PostgreSQL은 `XMLEXISTS` 또는 `XMLTABLE` 구문에서 `BY VALUE` 또는 `BY REF`를 받아들이지만 이를 무시합니다. `xml` 데이터 타입은 문자열로 직렬화된 표현을 담으므로 보존할 노드 정체성이 없으며, 전달은 사실상 항상 `BY VALUE`입니다.

### D.3.2.2. 쿼리에 이름 있는 매개변수를 전달할 수 없음 {#FUNCTIONS-XML-LIMITS-POSTGRESQL-NAMED-PARAMETERS}

XPath 기반 함수는 XPath 표현식의 컨텍스트 항목으로 사용할 매개변수 하나를 전달하는 것을 지원하지만, 표현식에서 이름 있는 매개변수로 사용할 추가 값을 전달하는 것은 지원하지 않습니다.

### D.3.2.3. `XML(SEQUENCE)` 타입 없음 {#FUNCTIONS-XML-LIMITS-POSTGRESQL-NO-XML-SEQUENCE}

PostgreSQL의 `xml` 데이터 타입은 `DOCUMENT` 또는 `CONTENT` 형식의 값만 담을 수 있습니다. XQuery/XPath 표현식의 컨텍스트 항목은 단일 XML 노드 또는 원자 값이어야 하지만, XPath 1.0은 이를 XML 노드로만 더 제한하며 `CONTENT`를 허용하는 노드 타입이 없습니다. 결과적으로 PostgreSQL이 XPath 컨텍스트 항목으로 제공할 수 있는 XML 값의 형식은 올바른 형식의 `DOCUMENT`뿐입니다.
