<!-- 원문: https://www.postgresql.org/docs/19/functions-xml.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.16. XML 함수 {#FUNCTIONS-XML}

이 절에서 설명하는 함수와 함수형 표현식은 `xml` 타입의 값에 작용합니다. `xml` 타입에 관한 정보는 [8.13절](datatype-xml.md)을 참고하세요. `xml` 타입으로 또는 그 타입에서 변환하는 함수형 표현식 `xmlparse`와 `xmlserialize`는 이 절이 아니라 그곳에서 설명합니다.

이 함수들 대부분을 사용하려면 PostgreSQL이 `configure --with-libxml`로 빌드되어 있어야 합니다.

## 9.16.1. XML 내용 생성 {#FUNCTIONS-PRODUCING-XML}

SQL 데이터에서 XML 내용을 생성하는 데 사용할 수 있는 함수와 함수형 표현식이 있습니다. 따라서 이들은 클라이언트 애플리케이션에서 처리할 수 있도록 쿼리 결과를 XML 문서로 형식화하는 데 특히 적합합니다.

### 9.16.1.1. `xmltext` {#FUNCTIONS-PRODUCING-XML-XMLTEXT}

```text
xmltext ( text ) → xml
```

함수 `xmltext`는 입력 인수를 내용으로 하는 단일 텍스트 노드가 있는 XML 값을 반환합니다. 앰퍼샌드(`&`), 왼쪽과 오른쪽 꺾쇠괄호(`< >`), 따옴표(`""`) 같은 미리 정의된 엔티티는 이스케이프됩니다.

예를 들면 다음과 같습니다.

```text
SELECT xmltext('< foo & bar >');
         xmltext
-------------------------
 &lt; foo &amp; bar &gt;
```

### 9.16.1.2. `xmlcomment` {#FUNCTIONS-PRODUCING-XML-XMLCOMMENT}

```text
xmlcomment ( text ) → xml
```

함수 `xmlcomment`는 지정한 텍스트를 내용으로 하는 XML 주석이 들어 있는 XML 값을 만듭니다. 텍스트에는 "`--`"가 들어가거나 끝이 "`-`"일 수 없습니다. 그러면 결과 구성이 유효한 XML 주석이 아니게 되기 때문입니다. 인수가 null이면 결과는 null입니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlcomment('hello');

  xmlcomment
--------------
 <!--hello-->
```

### 9.16.1.3. `xmlconcat` {#FUNCTIONS-PRODUCING-XML-XMLCONCAT}

```text
xmlconcat ( xml [, ...] ) → xml
```

함수 `xmlconcat`은 개별 XML 값의 목록을 연결하여 XML 내용 조각이 들어 있는 단일 값을 만듭니다. null 값은 생략되며, null이 아닌 인수가 없을 때만 결과가 null입니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlconcat('<abc/>', '<bar>foo</bar>');

      xmlconcat
----------------------
 <abc/><bar>foo</bar>
```

XML 선언이 있으면 다음과 같이 결합됩니다. 모든 인수 값의 XML 버전 선언이 같으면 결과에 그 버전을 사용하고, 그러지 않으면 버전을 사용하지 않습니다. 모든 인수 값의 standalone 선언 값이 "yes"이면 결과에 그 값을 사용합니다. 모든 인수 값에 standalone 선언 값이 있고 하나 이상이 "no"이면 결과에 그 값을 사용합니다. 그러지 않으면 결과에 standalone 선언이 없습니다. 결과에 standalone 선언이 필요하지만 버전 선언이 없는 것으로 판단되면 버전 1.0의 버전 선언을 사용합니다. XML에서는 XML 선언에 버전 선언이 있어야 하기 때문입니다. 인코딩 선언은 모든 경우에 무시되고 제거됩니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlconcat('<?xml version="1.1"?><foo/>', '<?xml version="1.1" standalone="no"?><bar/>');

             xmlconcat
-----------------------------------
 <?xml version="1.1"?><foo/><bar/>
```

### 9.16.1.4. `xmlelement` {#FUNCTIONS-PRODUCING-XML-XMLELEMENT}

```text
xmlelement ( NAME name [, XMLATTRIBUTES ( attvalue [ AS attname ] [, ...] ) ] [, content [, ...]] ) → xml
```

`xmlelement` 표현식은 주어진 이름, 속성, 내용을 가진 XML 요소를 생성합니다. 구문에 나온 `name`과 `attname` 항목은 값이 아니라 단순 식별자입니다. `attvalue`와 `content` 항목은 표현식이며 임의의 PostgreSQL 데이터 타입을 낼 수 있습니다. `XMLATTRIBUTES` 안의 인수는 XML 요소의 속성을 생성하고, `content` 값은 연결되어 요소의 내용을 이룹니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlelement(NAME foo);

 xmlelement
------------
 <foo/>

SELECT xmlelement(NAME foo, xmlattributes('xyz' AS bar));

    xmlelement
------------------
 <foo bar="xyz"/>

SELECT xmlelement(NAME foo, xmlattributes(current_date AS bar), 'cont', 'ent');

             xmlelement
-------------------------------------
 <foo bar="2007-01-26">content</foo>
```

유효한 XML 이름이 아닌 요소와 속성 이름은 문제가 되는 문자를 `_xHHHH_` 시퀀스로 바꾸어 이스케이프합니다. 여기에서 `HHHH`는 문자의 유니코드 코드 포인트를 16진수로 표기한 것입니다. 예를 들면 다음과 같습니다.

```text
SELECT xmlelement(NAME "foo$bar", xmlattributes('xyz' AS "a&b"));

            xmlelement
----------------------------------
 <foo_x0024_bar a_x0026_b="xyz"/>
```

속성 값이 열 참조이면 명시적인 속성 이름을 지정할 필요가 없으며, 이 경우 기본적으로 열의 이름이 속성 이름으로 사용됩니다. 다른 경우에는 속성에 명시적인 이름을 주어야 합니다. 따라서 다음 예제는 유효합니다.

```text
CREATE TABLE test (a xml, b xml);
SELECT xmlelement(NAME test, xmlattributes(a, b)) FROM test;
```

하지만 다음은 유효하지 않습니다.

```text
SELECT xmlelement(NAME test, xmlattributes('constant'), a, b) FROM test;
SELECT xmlelement(NAME test, xmlattributes(func(a, b))) FROM test;
```

요소 내용을 지정하면 데이터 타입에 따라 형식이 지정됩니다. 내용 자체가 `xml` 타입이면 복잡한 XML 문서를 구성할 수 있습니다. 예를 들면 다음과 같습니다.

```text
SELECT xmlelement(NAME foo, xmlattributes('xyz' AS bar),
                            xmlelement(NAME abc),
                            xmlcomment('test'),
                            xmlelement(NAME xyz));

                  xmlelement
----------------------------------------------
 <foo bar="xyz"><abc/><!--test--><xyz/></foo>
```

다른 타입의 내용은 유효한 XML 문자 데이터로 형식화됩니다. 이는 특히 문자 &lt;, >, &가 엔티티로 변환됨을 의미합니다. 바이너리 데이터(데이터 타입 `bytea`)는 구성 매개변수 [xmlbinary](runtime-config-client.md#GUC-XMLBINARY)의 설정에 따라 base64나 hex 인코딩으로 표현됩니다. 개별 데이터 타입에 대한 구체적인 동작은 [D.3.1.3절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-CASTS)에서 다루는 것처럼 PostgreSQL 매핑을 SQL:2006 이후에 지정된 것과 맞추기 위해 발전할 것으로 예상됩니다.

### 9.16.1.5. `xmlforest` {#FUNCTIONS-PRODUCING-XML-XMLFOREST}

```text
xmlforest ( content [ AS name ] [, ...] ) → xml
```

`xmlforest` 표현식은 주어진 이름과 내용을 사용하여 요소의 XML 포리스트(시퀀스)를 생성합니다. `xmlelement`와 마찬가지로 각 `name`은 단순 식별자여야 하지만, `content` 표현식은 어떤 데이터 타입이든 될 수 있습니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlforest('abc' AS foo, 123 AS bar);

          xmlforest
------------------------------
 <foo>abc</foo><bar>123</bar>


SELECT xmlforest(table_name, column_name)
FROM information_schema.columns
WHERE table_schema = 'pg_catalog';

                                xmlforest
------------------------------------​-----------------------------------
 <table_name>pg_authid</table_name>​<column_name>rolname</column_name>
 <table_name>pg_authid</table_name>​<column_name>rolsuper</column_name>
 ...
```

두 번째 예제에서 볼 수 있듯이 내용 값이 열 참조이면 요소 이름을 생략할 수 있으며, 이 경우 기본적으로 열 이름이 사용됩니다. 그러지 않으면 이름을 지정해야 합니다.

유효한 XML 이름이 아닌 요소 이름은 위에서 `xmlelement`에 대해 나온 것처럼 이스케이프됩니다. 마찬가지로 내용 데이터는 이미 `xml` 타입이 아닌 한 유효한 XML 내용이 되도록 이스케이프됩니다.

XML 포리스트가 둘 이상의 요소로 이루어지면 유효한 XML 문서가 아니므로, `xmlforest` 표현식을 `xmlelement`로 감싸는 것이 유용할 수 있다는 점에 유의하세요.

### 9.16.1.6. `xmlpi` {#FUNCTIONS-PRODUCING-XML-XMLPI}

```text
xmlpi ( NAME name [, content ] ) → xml
```

`xmlpi` 표현식은 XML 처리 명령을 만듭니다. `xmlelement`와 마찬가지로 `name`은 단순 식별자여야 하지만, `content` 표현식은 어떤 데이터 타입이든 될 수 있습니다. `content`가 있으면 문자 시퀀스 `?>`가 들어가지 않아야 합니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlpi(name php, 'echo "hello world";');

            xmlpi
-----------------------------
 <?php echo "hello world";?>
```

### 9.16.1.7. `xmlroot` {#FUNCTIONS-PRODUCING-XML-XMLROOT}

```text
xmlroot ( xml, VERSION {text|NO VALUE} [, STANDALONE {YES|NO|NO VALUE} ] ) → xml
```

`xmlroot` 표현식은 XML 값의 루트 노드 속성을 변경합니다. 버전을 지정하면 루트 노드의 버전 선언에 있는 값을 바꾸고, standalone 설정을 지정하면 루트 노드의 standalone 선언에 있는 값을 바꿉니다.

```text
SELECT xmlroot(xmlparse(document '<?xml version="1.1"?><content>abc</content>'),
               version '1.0', standalone yes);

                xmlroot
----------------------------------------
 <?xml version="1.0" standalone="yes"?>
 <content>abc</content>
```

### 9.16.1.8. `xmlagg` {#FUNCTIONS-XML-XMLAGG}

```text
xmlagg ( xml ) → xml
```

함수 `xmlagg`는 여기에서 설명하는 다른 함수와 달리 집계 함수입니다. `xmlconcat`과 매우 비슷하게 집계 함수 호출의 입력 값을 연결하지만, 단일 행의 표현식들이 아니라 여러 행에 걸쳐 연결한다는 점이 다릅니다. 집계 함수에 관한 추가 정보는 [9.22절](functions-aggregate.md)을 참고하세요.

예를 들면 다음과 같습니다.

```text
CREATE TABLE test (y int, x xml);
INSERT INTO test VALUES (1, '<foo>abc</foo>');
INSERT INTO test VALUES (2, '<bar/>');
SELECT xmlagg(x) FROM test;
        xmlagg
----------------------
 <foo>abc</foo><bar/>
```

연결 순서를 결정하기 위해 [4.2.7절](sql-expressions.md#SYNTAX-AGGREGATES)에서 설명하는 것처럼 집계 호출에 `ORDER BY` 절을 추가할 수 있습니다. 예를 들면 다음과 같습니다.

```text
SELECT xmlagg(x ORDER BY y DESC) FROM test;
        xmlagg
----------------------
 <bar/><foo>abc</foo>
```

이전 버전에서는 다음과 같은 비표준 방법을 권장했으며, 특정한 경우에는 여전히 유용할 수 있습니다.

```text
SELECT xmlagg(x) FROM (SELECT * FROM test ORDER BY y DESC) AS tab;
        xmlagg
----------------------
 <bar/><foo>abc</foo>
```

## 9.16.2. XML 술어 {#FUNCTIONS-XML-PREDICATES}

이 절에서 설명하는 표현식은 `xml` 값의 속성을 검사합니다.

### 9.16.2.1. `IS DOCUMENT` {#FUNCTIONS-PRODUCING-XML-IS-DOCUMENT}

```text
xml IS DOCUMENT → boolean
```

표현식 `IS DOCUMENT`는 인수 XML 값이 올바른 XML 문서이면 참을, 그렇지 않으면(즉, 내용 조각이면) 거짓을, 인수가 null이면 null을 반환합니다. 문서와 내용 조각의 차이에 관해서는 [8.13절](datatype-xml.md)을 참고하세요.

### 9.16.2.2. `IS NOT DOCUMENT` {#FUNCTIONS-PRODUCING-XML-IS-NOT-DOCUMENT}

```text
xml IS NOT DOCUMENT → boolean
```

표현식 `IS NOT DOCUMENT`는 인수 XML 값이 올바른 XML 문서이면 거짓을, 그렇지 않으면(즉, 내용 조각이면) 참을, 인수가 null이면 null을 반환합니다.

### 9.16.2.3. `XMLEXISTS` {#XML-EXISTS}

```text
XMLEXISTS ( text PASSING [BY {REF|VALUE}] xml [BY {REF|VALUE}] ) → boolean
```

함수 `xmlexists`는 전달된 XML 값을 컨텍스트 항목으로 하여 XPath 1.0 표현식(첫 번째 인수)을 평가합니다. 이 함수는 평가 결과가 빈 노드 집합이면 거짓을, 다른 값이면 참을 반환합니다. 인수 가운데 하나라도 null이면 null을 반환합니다. 컨텍스트 항목으로 전달하는 null이 아닌 값은 XML 문서여야 하며, 내용 조각이나 XML이 아닌 값은 안 됩니다.

예를 들면 다음과 같습니다.

```text
SELECT xmlexists('//town[text() = ''Toronto'']' PASSING BY VALUE '<towns><town>Toronto</town><town>Ottawa</town></towns>');

 xmlexists
------------
 t
(1 row)
```

[D.3.2절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-POSTGRESQL)에서 다루는 것처럼 PostgreSQL은 `BY REF`와 `BY VALUE` 절을 받아들이지만 무시합니다.

SQL 표준에서 `xmlexists` 함수는 XML Query 언어로 된 표현식을 평가하지만, [D.3.1절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-XPATH1)에서 다루는 것처럼 PostgreSQL은 XPath 1.0 표현식만 허용합니다.

### 9.16.2.4. `xml_is_well_formed` {#XML-IS-WELL-FORMED}

```text
xml_is_well_formed ( text ) → boolean
xml_is_well_formed_document ( text ) → boolean
xml_is_well_formed_content ( text ) → boolean
```

이 함수들은 `text` 문자열이 올바른 형식의(well-formed) XML을 나타내는지 검사하여 불리언 결과를 반환합니다. `xml_is_well_formed_document`는 올바른 형식의 문서인지, `xml_is_well_formed_content`는 올바른 형식의 내용인지 검사합니다. `xml_is_well_formed`는 [xmloption](runtime-config-client.md#GUC-XMLOPTION) 구성 매개변수가 `DOCUMENT`로 설정되어 있으면 전자를, `CONTENT`로 설정되어 있으면 후자를 수행합니다. 이는 `xml_is_well_formed`가 `xml` 타입으로의 단순한 캐스트가 성공할지 확인하는 데 유용하고, 다른 두 함수는 `XMLPARSE`의 대응하는 변형이 성공할지 확인하는 데 유용하다는 의미입니다.

예를 들면 다음과 같습니다.

```text
SET xmloption TO DOCUMENT;
SELECT xml_is_well_formed('<>');
 xml_is_well_formed
--------------------
 f
(1 row)

SELECT xml_is_well_formed('<abc/>');
 xml_is_well_formed
--------------------
 t
(1 row)

SET xmloption TO CONTENT;
SELECT xml_is_well_formed('abc');
 xml_is_well_formed
--------------------
 t
(1 row)

SELECT xml_is_well_formed_document('<pg:foo xmlns:pg="http://postgresql.org/stuff">bar</pg:foo>');
 xml_is_well_formed_document
-----------------------------
 t
(1 row)

SELECT xml_is_well_formed_document('<pg:foo xmlns:pg="http://postgresql.org/stuff">bar</my:foo>');
 xml_is_well_formed_document
-----------------------------
 f
(1 row)
```

마지막 예제는 네임스페이스가 올바르게 일치하는지도 검사에 포함된다는 것을 보여 줍니다.

## 9.16.3. XML 처리 {#FUNCTIONS-XML-PROCESSING}

데이터 타입 `xml`의 값을 처리하기 위해 PostgreSQL은 XPath 1.0 표현식을 평가하는 함수 `xpath`와 `xpath_exists`, 그리고 `XMLTABLE` 테이블 함수를 제공합니다.

### 9.16.3.1. `xpath` {#FUNCTIONS-XML-PROCESSING-XPATH}

```text
xpath ( xpath text, xml xml [, nsarray text[] ] ) → xml[]
```

함수 `xpath`는 XML 값 `xml`에 대해 (텍스트로 주어진) XPath 1.0 표현식 `xpath`를 평가합니다. XPath 표현식이 생성한 노드 집합에 해당하는 XML 값의 배열을 반환합니다. XPath 표현식이 노드 집합이 아니라 스칼라 값을 반환하면 단일 요소 배열이 반환됩니다.

두 번째 인수는 올바른 형식의 XML 문서여야 합니다. 특히 단일 루트 노드 요소가 있어야 합니다.

함수의 선택적인 세 번째 인수는 네임스페이스 매핑의 배열입니다. 이 배열은 두 번째 축의 길이가 2인 2차원 `text` 배열이어야 합니다(즉, 각각 정확히 2개의 요소로 이루어진 배열의 배열이어야 합니다). 각 배열 항목의 첫 번째 요소는 네임스페이스 이름(별칭)이고 두 번째는 네임스페이스 URI입니다. 이 배열에 제공하는 별칭이 XML 문서 자체에서 사용하는 별칭과 같을 필요는 없습니다(즉, XML 문서와 `xpath` 함수 컨텍스트 모두에서 별칭은 *지역적*입니다).

예를 들면 다음과 같습니다.

```text
SELECT xpath('/my:a/text()', '<my:a xmlns:my="http://example.com">test</my:a>',
             ARRAY[ARRAY['my', 'http://example.com']]);

 xpath
--------
 {test}
(1 row)
```

기본(익명) 네임스페이스를 처리하려면 다음과 같이 합니다.

```text
SELECT xpath('//mydefns:b/text()', '<a xmlns="http://example.com"><b>test</b></a>',
             ARRAY[ARRAY['mydefns', 'http://example.com']]);

 xpath
--------
 {test}
(1 row)
```

### 9.16.3.2. `xpath_exists` {#FUNCTIONS-XML-PROCESSING-XPATH-EXISTS}

```text
xpath_exists ( xpath text, xml xml [, nsarray text[] ] ) → boolean
```

함수 `xpath_exists`는 `xpath` 함수의 특수한 형식입니다. 이 함수는 XPath 1.0 표현식을 만족하는 개별 XML 값을 반환하는 대신, 쿼리가 만족되었는지(구체적으로는 빈 노드 집합이 아닌 값을 생성했는지)를 나타내는 불리언을 반환합니다. 이 함수는 네임스페이스 매핑 인수도 지원한다는 점을 제외하면 `XMLEXISTS` 술어와 동등합니다.

예를 들면 다음과 같습니다.

```text
SELECT xpath_exists('/my:a/text()', '<my:a xmlns:my="http://example.com">test</my:a>',
                     ARRAY[ARRAY['my', 'http://example.com']]);

 xpath_exists
--------------
 t
(1 row)
```

### 9.16.3.3. `xmltable` {#FUNCTIONS-XML-PROCESSING-XMLTABLE}

```text
XMLTABLE (
    [ XMLNAMESPACES ( namespace_uri AS namespace_name [, ...] ), ]
    row_expression PASSING [BY {REF|VALUE}] document_expression [BY {REF|VALUE}]
    COLUMNS name { type [PATH column_expression] [DEFAULT default_expression] [NOT NULL | NULL]
                  | FOR ORDINALITY }
            [, ...]
) → setof record
```

`xmltable` 표현식은 XML 값, 행을 추출하는 XPath 필터, 열 정의의 집합을 기반으로 테이블을 생성합니다. 구문상 함수와 비슷하지만 쿼리의 `FROM` 절에서 테이블로만 나타날 수 있습니다.

선택적인 `XMLNAMESPACES` 절은 쉼표로 구분된 네임스페이스 정의 목록을 제공합니다. 여기에서 각 `namespace_uri`는 `text` 표현식이고 각 `namespace_name`은 단순 식별자입니다. 이 절은 문서에서 사용하는 XML 네임스페이스와 그 별칭을 지정합니다. 기본 네임스페이스 지정은 현재 지원하지 않습니다.

필수인 `row_expression` 인수는 XML 값 `document_expression`을 컨텍스트 항목으로 전달하여 평가하고 XML 노드의 집합을 얻는 (`text`로 주어진) XPath 1.0 표현식입니다. `xmltable`은 이 노드들을 출력 행으로 변환합니다. `document_expression`이 null이거나, `row_expression`이 빈 노드 집합이나 노드 집합이 아닌 값을 생성하면 행이 생성되지 않습니다.

`document_expression`은 `row_expression`의 컨텍스트 항목을 제공합니다. 올바른 형식의 XML 문서여야 하며 조각이나 포리스트는 받아들이지 않습니다. [D.3.2절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-POSTGRESQL)에서 다루는 것처럼 `BY REF`와 `BY VALUE` 절은 받아들이지만 무시됩니다.

SQL 표준에서 `xmltable` 함수는 XML Query 언어로 된 표현식을 평가하지만, [D.3.1절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-XPATH1)에서 다루는 것처럼 PostgreSQL은 XPath 1.0 표현식만 허용합니다.

필수인 `COLUMNS` 절은 출력 테이블에 생성할 열을 지정합니다. 형식은 위의 구문 요약을 참고하세요. 각 열에는 이름이 필요하며 데이터 타입도 필요합니다(`FOR ORDINALITY`를 지정한 경우는 제외하며, 이때는 `integer` 타입이 암시됩니다). 경로, 기본값, null 허용 여부 절은 선택 사항입니다.

`FOR ORDINALITY`로 표시한 열은 `row_expression`의 결과 노드 집합에서 가져온 노드의 순서대로 1부터 시작하는 행 번호로 채워집니다. `FOR ORDINALITY`로 표시할 수 있는 열은 최대 하나입니다.

!!! note "Note"

    XPath 1.0은 노드 집합에 있는 노드의 순서를 지정하지 않으므로, 결과의 특정 순서에 의존하는 코드는 구현에 의존하게 됩니다. 자세한 내용은 [D.3.1.2절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#XML-XPATH-1-SPECIFICS)에서 찾을 수 있습니다.

열의 `column_expression`은 `row_expression` 결과의 현재 노드를 컨텍스트 항목으로 하여 각 행에 대해 평가하고 열의 값을 찾는 XPath 1.0 표현식입니다. `column_expression`을 주지 않으면 열 이름이 암시적 경로로 사용됩니다.

열의 XPath 표현식이 XML이 아닌 값(XPath 1.0에서는 문자열, 불리언, double로 제한됨)을 반환하고 열의 PostgreSQL 타입이 `xml`이 아니면, 열은 값의 문자열 표현을 PostgreSQL 타입에 할당한 것처럼 설정됩니다. (값이 불리언이면 출력 열의 타입 범주가 숫자인 경우 문자열 표현은 `1`이나 `0`으로, 그러지 않으면 `true`나 `false`로 간주합니다.)

열의 XPath 표현식이 비어 있지 않은 XML 노드 집합을 반환하고 열의 PostgreSQL 타입이 `xml`이면, 표현식 결과가 문서 형식이나 내용 형식인 경우 열에 정확히 그 결과가 할당됩니다. [^1]

`xml` 출력 열에 할당된 XML이 아닌 결과는 내용, 즉 결과의 문자열 값을 가진 단일 텍스트 노드를 생성합니다. 다른 타입의 열에 할당된 XML 결과에는 노드가 둘 이상 있을 수 없으며, 그러면 오류가 발생합니다. 노드가 정확히 하나이면 열은 (XPath 1.0 `string` 함수에 정의된 대로) 노드의 문자열 값을 PostgreSQL 타입에 할당한 것처럼 설정됩니다.

XML 요소의 문자열 값은 그 요소와 하위 요소에 들어 있는 모든 텍스트 노드를 문서 순서로 연결한 것입니다. 하위 텍스트 노드가 없는 요소의 문자열 값은 (`NULL`이 아니라) 빈 문자열입니다. 모든 `xsi:nil` 속성은 무시됩니다. 텍스트가 아닌 두 요소 사이에 있는 공백만으로 된 `text()` 노드는 보존되고, `text()` 노드의 앞쪽 공백은 합쳐지지 않는다는 점에 유의하세요. 다른 XML 노드 유형과 XML이 아닌 값의 문자열 값을 정의하는 규칙은 XPath 1.0 `string` 함수를 참고할 수 있습니다.

[D.3.1.3절](https://www.postgresql.org/docs/19/xml-limits-conformance.html#FUNCTIONS-XML-LIMITS-CASTS)에서 다루는 것처럼 여기에 제시한 변환 규칙은 SQL 표준의 규칙과 정확히 같지는 않습니다.

주어진 행에 대해 경로 표현식이 빈 노드 집합을 반환하면(보통 일치하지 않을 때), `default_expression`을 지정하지 않은 한 열은 `NULL`로 설정됩니다. 지정했다면 그 표현식을 평가한 결과 값을 사용합니다.

`default_expression`은 `xmltable`을 호출할 때 즉시 평가되는 것이 아니라 열에 기본값이 필요할 때마다 평가됩니다. 표현식이 stable이나 immutable로 인정되면 반복 평가를 건너뛸 수 있습니다. 이는 `default_expression`에서 `nextval` 같은 변동성 함수를 유용하게 사용할 수 있다는 의미입니다.

열을 `NOT NULL`로 표시할 수 있습니다. `NOT NULL` 열의 `column_expression`이 아무것과도 일치하지 않고 `DEFAULT`가 없거나 `default_expression`도 null로 평가되면 오류가 보고됩니다.

예를 들면 다음과 같습니다.

```text
CREATE TABLE xmldata AS SELECT
xml $$
<ROWS>
  <ROW id="1">
    <COUNTRY_ID>AU</COUNTRY_ID>
    <COUNTRY_NAME>Australia</COUNTRY_NAME>
  </ROW>
  <ROW id="5">
    <COUNTRY_ID>JP</COUNTRY_ID>
    <COUNTRY_NAME>Japan</COUNTRY_NAME>
    <PREMIER_NAME>Shinzo Abe</PREMIER_NAME>
    <SIZE unit="sq_mi">145935</SIZE>
  </ROW>
  <ROW id="6">
    <COUNTRY_ID>SG</COUNTRY_ID>
    <COUNTRY_NAME>Singapore</COUNTRY_NAME>
    <SIZE unit="sq_km">697</SIZE>
  </ROW>
</ROWS>
$$ AS data;

SELECT xmltable.*
  FROM xmldata,
       XMLTABLE('//ROWS/ROW'
                PASSING data
                COLUMNS id int PATH '@id',
                        ordinality FOR ORDINALITY,
                        "COUNTRY_NAME" text,
                        country_id text PATH 'COUNTRY_ID',
                        size_sq_km float PATH 'SIZE[@unit = "sq_km"]',
                        size_other text PATH
                             'concat(SIZE[@unit!="sq_km"], " ", SIZE[@unit!="sq_km"]/@unit)',
                        premier_name text PATH 'PREMIER_NAME' DEFAULT 'not specified');

 id | ordinality | COUNTRY_NAME | country_id | size_sq_km |  size_other  | premier_name
----+------------+--------------+------------+------------+--------------+---------------
  1 |          1 | Australia    | AU         |            |              | not specified
  5 |          2 | Japan        | JP         |            | 145935 sq_mi | Shinzo Abe
  6 |          3 | Singapore    | SG         |        697 |              | not specified
```

다음 예제는 여러 text() 노드의 연결, 열 이름을 XPath 필터로 사용하는 것, 공백과 XML 주석 및 처리 명령의 취급을 보여 줍니다.

```text
CREATE TABLE xmlelements AS SELECT
xml $$
  <root>
   <element>  Hello<!-- xyxxz -->2a2<?aaaaa?> <!--x-->  bbb<x>xxx</x>CC  </element>
  </root>
$$ AS data;

SELECT xmltable.*
  FROM xmlelements, XMLTABLE('/root' PASSING data COLUMNS element text);
         element
-------------------------
   Hello2a2   bbbxxxCC
```

다음 예제는 `XMLNAMESPACES` 절을 사용하여 XML 문서와 XPath 표현식에서 사용하는 네임스페이스 목록을 지정하는 방법을 보여 줍니다.

```text
WITH xmldata(data) AS (VALUES ('
<example xmlns="http://example.com/myns" xmlns:B="http://example.com/b">
 <item foo="1" B:bar="2"/>
 <item foo="3" B:bar="4"/>
 <item foo="4" B:bar="5"/>
</example>'::xml)
)
SELECT xmltable.*
  FROM XMLTABLE(XMLNAMESPACES('http://example.com/myns' AS x,
                              'http://example.com/b' AS "B"),
             '/x:example/x:item'
                PASSING (SELECT data FROM xmldata)
                COLUMNS foo int PATH '@foo',
                  bar int PATH '@B:bar');
 foo | bar
-----+-----
   1 |   2
   3 |   4
   4 |   5
(3 rows)
```

## 9.16.4. 테이블을 XML로 매핑 {#FUNCTIONS-XML-MAPPING}

다음 함수는 관계형 테이블의 내용을 XML 값으로 매핑합니다. XML 내보내기 기능으로 생각할 수 있습니다.

```text
table_to_xml ( tbl regclass, nulls boolean,
               tableforest boolean, targetns text ) → xml
query_to_xml ( query text, nulls boolean,
               tableforest boolean, targetns text ) → xml
cursor_to_xml ( cursor refcursor, count integer, nulls boolean,
                tableforest boolean, targetns text ) → xml
```

`table_to_xml`은 매개변수 `tbl`로 전달한 이름의 테이블 내용을 매핑합니다. `regclass` 타입은 선택적인 스키마 한정과 큰따옴표를 포함하여 일반적인 표기로 테이블을 식별하는 문자열을 받아들입니다(자세한 내용은 [8.19절](datatype-oid.md) 참고). `query_to_xml`은 매개변수 `query`로 텍스트를 전달한 쿼리를 실행하고 결과 집합을 매핑합니다. `cursor_to_xml`은 매개변수 `cursor`가 지정하는 커서에서 표시된 수의 행을 가져옵니다. 각 함수가 결과 값을 메모리에 구성하므로, 큰 테이블을 매핑해야 한다면 이 변형을 권장합니다.

`tableforest`가 거짓이면 결과 XML 문서는 다음과 같습니다.

```text
<tablename>
  <row>
    <columnname1>data</columnname1>
    <columnname2>data</columnname2>
  </row>

  <row>
    ...
  </row>

  ...
</tablename>
```

`tableforest`가 참이면 결과는 다음과 같은 XML 내용 조각입니다.

```text
<tablename>
  <columnname1>data</columnname1>
  <columnname2>data</columnname2>
</tablename>

<tablename>
  ...
</tablename>

...
```

사용할 수 있는 테이블 이름이 없으면, 즉 쿼리나 커서를 매핑할 때는 첫 번째 형식에서 문자열 `table`을, 두 번째 형식에서 `row`를 사용합니다.

이 형식 가운데 무엇을 선택할지는 사용자에게 달려 있습니다. 첫 번째 형식은 올바른 XML 문서이며, 많은 애플리케이션에서 중요합니다. 두 번째 형식은 나중에 결과 값을 하나의 문서로 다시 조립할 경우 `cursor_to_xml` 함수에서 더 유용한 편입니다. 위에서 다룬 XML 내용을 생성하는 함수, 특히 `xmlelement`를 사용하여 결과를 취향에 맞게 바꿀 수 있습니다.

데이터 값은 위에서 함수 `xmlelement`에 대해 설명한 것과 같은 방식으로 매핑됩니다.

매개변수 `nulls`는 null 값을 출력에 포함할지 결정합니다. 참이면 열의 null 값은 다음과 같이 표현됩니다.

```text
<columnname xsi:nil="true"/>
```

여기에서 `xsi`는 XML Schema Instance의 XML 네임스페이스 접두사입니다. 적절한 네임스페이스 선언이 결과 값에 추가됩니다. 거짓이면 null 값이 있는 열은 출력에서 단순히 생략됩니다.

매개변수 `targetns`는 결과의 원하는 XML 네임스페이스를 지정합니다. 특정 네임스페이스를 원하지 않으면 빈 문자열을 전달해야 합니다.

다음 함수는 위의 대응하는 함수가 수행하는 매핑을 설명하는 XML Schema 문서를 반환합니다.

```text
table_to_xmlschema ( tbl regclass, nulls boolean,
                     tableforest boolean, targetns text ) → xml
query_to_xmlschema ( query text, nulls boolean,
                     tableforest boolean, targetns text ) → xml
cursor_to_xmlschema ( cursor refcursor, nulls boolean,
                      tableforest boolean, targetns text ) → xml
```

서로 일치하는 XML 데이터 매핑과 XML Schema 문서를 얻으려면 반드시 같은 매개변수를 전달해야 합니다.

다음 함수는 XML 데이터 매핑과 그에 대응하는 XML Schema를 서로 연결하여 하나의 문서(또는 포리스트)로 생성합니다. 독립적이고 자기 설명적인 결과를 원할 때 유용할 수 있습니다.

```text
table_to_xml_and_xmlschema ( tbl regclass, nulls boolean,
                             tableforest boolean, targetns text ) → xml
query_to_xml_and_xmlschema ( query text, nulls boolean,
                             tableforest boolean, targetns text ) → xml
```

또한 전체 스키마나 현재 데이터베이스 전체에 대한 유사한 매핑을 생성하는 데 다음 함수를 사용할 수 있습니다.

```text
schema_to_xml ( schema name, nulls boolean,
                tableforest boolean, targetns text ) → xml
schema_to_xmlschema ( schema name, nulls boolean,
                      tableforest boolean, targetns text ) → xml
schema_to_xml_and_xmlschema ( schema name, nulls boolean,
                              tableforest boolean, targetns text ) → xml

database_to_xml ( nulls boolean,
                  tableforest boolean, targetns text ) → xml
database_to_xmlschema ( nulls boolean,
                        tableforest boolean, targetns text ) → xml
database_to_xml_and_xmlschema ( nulls boolean,
                                tableforest boolean, targetns text ) → xml
```

이 함수들은 현재 사용자가 읽을 수 없는 테이블을 무시합니다. 데이터베이스 전체에 대한 함수는 현재 사용자에게 `USAGE`(조회) 권한이 없는 스키마도 무시합니다.

이 함수들은 메모리에 구성해야 하는 많은 데이터를 생성할 수 있다는 점에 유의하세요. 큰 스키마나 데이터베이스의 내용 매핑을 요청할 때는 대신 테이블을 따로 매핑하는 것, 어쩌면 커서를 통해 매핑하는 것도 고려할 만합니다.

스키마 내용 매핑의 결과는 다음과 같습니다.

```text
<schemaname>

table1-mapping

table2-mapping

...

</schemaname>
```

여기에서 테이블 매핑의 형식은 위에서 설명한 것처럼 `tableforest` 매개변수에 따라 달라집니다.

데이터베이스 내용 매핑의 결과는 다음과 같습니다.

```text
<dbname>

<schema1name>
  ...
</schema1name>

<schema2name>
  ...
</schema2name>

...

</dbname>
```

여기에서 스키마 매핑은 위와 같습니다.

이 함수들이 생성한 출력을 사용하는 예로, [예제 9.1](#XSLT-XML-HTML)은 `table_to_xml_and_xmlschema`의 출력을 테이블 데이터를 표로 나타낸 HTML 문서로 변환하는 XSLT 스타일시트를 보여 줍니다. 비슷한 방식으로 이 함수들의 결과를 다른 XML 기반 형식으로 변환할 수 있습니다.

<a id="XSLT-XML-HTML"></a>**예제 9.1. SQL/XML 출력을 HTML로 변환하는 XSLT 스타일시트**

```text
<?xml version="1.0"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:xsd="http://www.w3.org/2001/XMLSchema"
    xmlns="http://www.w3.org/1999/xhtml"
>

  <xsl:output method="xml"
      doctype-system="http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd"
      doctype-public="-//W3C/DTD XHTML 1.0 Strict//EN"
      indent="yes"/>

  <xsl:template match="/*">
    <xsl:variable name="schema" select="//xsd:schema"/>
    <xsl:variable name="tabletypename"
                  select="$schema/xsd:element[@name=name(current())]/@type"/>
    <xsl:variable name="rowtypename"
                  select="$schema/xsd:complexType[@name=$tabletypename]/xsd:sequence/xsd:element[@name='row']/@type"/>

    <html>
      <head>
        <title><xsl:value-of select="name(current())"/></title>
      </head>
      <body>
        <table>
          <tr>
            <xsl:for-each select="$schema/xsd:complexType[@name=$rowtypename]/xsd:sequence/xsd:element/@name">
              <th><xsl:value-of select="."/></th>
            </xsl:for-each>
          </tr>

          <xsl:for-each select="row">
            <tr>
              <xsl:for-each select="*">
                <td><xsl:value-of select="."/></td>
              </xsl:for-each>
            </tr>
          </xsl:for-each>
        </table>
      </body>
    </html>
  </xsl:template>

</xsl:stylesheet>
```

[^1]: 최상위 수준에 요소 노드가 둘 이상 있거나 요소 밖에 공백이 아닌 텍스트가 있는 결과는 내용 형식의 예입니다. XPath 결과는 어느 형식도 아닐 수 있습니다. 예를 들어 속성 노드를 그것이 들어 있는 요소에서 선택하여 반환하는 경우입니다. 그런 결과는 허용되지 않는 각 노드를 XPath 1.0 `string` 함수에 정의된 문자열 값으로 바꾸어 내용 형식으로 만듭니다.
