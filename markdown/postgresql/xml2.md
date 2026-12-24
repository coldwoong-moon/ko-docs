<!-- 원문: https://www.postgresql.org/docs/19/xml2.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.52. xml2: XPath 쿼리와 XSLT 기능 {#XML2}

`xml2` 모듈은 XPath 쿼리와 XSLT 기능을 제공합니다.

## F.52.1. 사용 중단 안내 {#XML2-DEPRECATION}

PostgreSQL 8.3부터 핵심 서버에 SQL/XML 표준을 바탕으로 한 XML 관련 기능이 있습니다. 그 기능은 이 모듈이 하는 일인 XML 구문 검사와 XPath 쿼리는 물론 그 이상을 다루지만, API는 전혀 호환되지 않습니다. 향후 PostgreSQL 버전에서는 더 새로운 표준 API를 위해 이 모듈을 제거할 계획이므로, 애플리케이션을 변환해 볼 것을 권장합니다. 이 모듈의 기능 중 일부를 새 API에서 적절한 형태로 사용할 수 없다면, 그 부족한 점을 해결할 수 있도록 [pgsql-hackers@lists.postgresql.org](mailto:pgsql-hackers@lists.postgresql.org)로 문제를 설명해 주세요.

## F.52.2. 함수 설명 {#XML2-FUNCTIONS}

[표 F.38](#XML2-FUNCTIONS-TABLE)은 이 모듈이 제공하는 함수를 보여 줍니다. 이 함수들은 간단한 XML 파싱과 XPath 쿼리를 제공합니다.

<a id="XML2-FUNCTIONS-TABLE"></a>**표 F.38. `xml2` 함수**

| 함수<br>설명 |
| --- |
| `xml_valid ( document text )` → `boolean`<br>주어진 문서를 파싱하고, 문서가 올바른 형식의(well-formed) XML이면 true를 반환합니다. (참고: 이는 표준 PostgreSQL 함수 `xml_is_well_formed()`의 별칭입니다. XML에서 유효성(validity)과 올바른 형식(well-formedness)은 의미가 다르므로 `xml_valid()`라는 이름은 기술적으로 올바르지 않습니다.) |
| `xpath_string ( document text, query text )` → `text`<br>제공된 문서에 대해 XPath 쿼리를 평가하고 결과를 `text`로 캐스트합니다. |
| `xpath_number ( document text, query text )` → `real`<br>제공된 문서에 대해 XPath 쿼리를 평가하고 결과를 `real`로 캐스트합니다. |
| `xpath_bool ( document text, query text )` → `boolean`<br>제공된 문서에 대해 XPath 쿼리를 평가하고 결과를 `boolean`으로 캐스트합니다. |
| `xpath_nodeset ( document text, query text, toptag text, itemtag text )` → `text`<br>문서에 대해 쿼리를 평가하고 결과를 XML 태그로 감쌉니다. 결과에 값이 여러 개 있으면 출력은 다음과 같습니다.<br>`<toptag>`<br>`<itemtag>Value 1 which could be an XML fragment</itemtag>`<br>`<itemtag>Value 2....</itemtag>`<br>`</toptag>`<br>`toptag`나 `itemtag`가 빈 문자열이면 해당 태그는 생략됩니다. |
| `xpath_nodeset ( document text, query text, itemtag text )` → `text`<br>`xpath_nodeset(document, query, toptag, itemtag)`과 비슷하지만 결과에서 `toptag`를 생략합니다. |
| `xpath_nodeset ( document text, query text )` → `text`<br>`xpath_nodeset(document, query, toptag, itemtag)`과 비슷하지만 결과에서 두 태그를 모두 생략합니다. |
| `xpath_list ( document text, query text, separator text )` → `text`<br>문서에 대해 쿼리를 평가하고 지정된 구분자로 구분된 여러 값을 반환합니다. 예를 들어 `separator`가 `,`이면 `Value 1,Value 2,Value 3`을 반환합니다. |
| `xpath_list ( document text, query text )` → `text`<br>이는 `,`를 구분자로 사용하는 위 함수의 래퍼입니다. |

## F.52.3. `xpath_table` {#XML2-XPATH-TABLE}

```text
xpath_table(text key, text document, text relation, text xpaths, text criteria) returns setof record
```

`xpath_table`은 문서 집합의 각 문서에 대해 XPath 쿼리 집합을 평가하고 그 결과를 테이블로 반환하는 테이블 함수입니다. 원본 문서 테이블의 기본 키 필드가 결과의 첫 번째 열로 반환되므로 결과 집합을 조인에 쉽게 사용할 수 있습니다. 매개변수는 [표 F.39](#XML2-XPATH-TABLE-PARAMETERS)에 설명되어 있습니다.

<a id="XML2-XPATH-TABLE-PARAMETERS"></a>**표 F.39. `xpath_table` 매개변수**

| 매개변수 | 설명 |
| --- | --- |
| `key` | "키" 필드의 이름입니다. 이는 출력 테이블의 첫 번째 열로 사용되는 필드일 뿐입니다. 즉, 각 출력 행이 어느 레코드에서 왔는지를 식별합니다(여러 값에 관한 아래의 참고 사항을 보세요) |
| `document` | XML 문서가 들어 있는 필드의 이름입니다 |
| `relation` | 문서가 들어 있는 테이블 또는 뷰의 이름입니다 |
| `xpaths` | `|`로 구분된 하나 이상의 XPath 표현식입니다 |
| `criteria` | WHERE 절의 내용입니다. 이는 생략할 수 없으므로, 릴레이션의 모든 행을 처리하려면 `true`나 `1=1`을 사용하세요 |

이 매개변수들은 (XPath 문자열을 제외하고) 단순히 일반 SQL SELECT 문에 치환되므로 어느 정도 유연성이 있습니다. 그 문은 다음과 같습니다.

`SELECT <key>, <document> FROM <relation> WHERE <criteria>`

따라서 이 매개변수들은 해당하는 위치에서 유효한 것이면 *무엇이든* 될 수 있습니다. 이 SELECT의 결과는 정확히 두 개의 열을 반환해야 합니다(키나 문서에 여러 필드를 나열하려고 하지 않는 한 그렇게 됩니다). 이 단순한 접근 방식에서는 SQL 인젝션 공격을 피하기 위해 사용자가 제공한 모든 값을 검증해야 한다는 점에 주의하세요.

이 함수는 출력 열을 지정하는 `AS` 절과 함께 `FROM` 표현식에서 사용해야 합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM
xpath_table('article_id',
            'article_xml',
            'articles',
            '/article/author|/article/pages|/article/title',
            'date_entered > ''2003-01-01'' ')
AS t(article_id integer, author text, page_count integer, title text);
```

`AS` 절은 출력 테이블에 있는 열의 이름과 타입을 정의합니다. 첫 번째는 "키" 필드이고 나머지는 XPath 쿼리에 해당합니다. 결과 열보다 XPath 쿼리가 더 많으면 추가 쿼리는 무시됩니다. XPath 쿼리보다 결과 열이 더 많으면 추가 열은 NULL이 됩니다.

이 예제에서는 결과 열 `page_count`를 정수로 정의한다는 점에 주목하세요. 이 함수는 내부적으로 문자열 표현을 다루므로, 출력에 정수를 원한다고 하면 XPath 결과의 문자열 표현을 가져와 PostgreSQL 입력 함수를 사용하여 정수(또는 `AS` 절이 요청하는 타입)로 변환합니다. 이렇게 할 수 없으면, 예를 들어 결과가 비어 있으면 오류가 발생합니다. 따라서 데이터에 문제가 있다고 생각되면 그냥 열 타입으로 `text`를 고수하는 것이 좋을 수 있습니다.

호출하는 `SELECT` 문이 반드시 `SELECT *`일 필요는 없습니다. 출력 열을 이름으로 참조하거나 다른 테이블과 조인할 수 있습니다. 이 함수는 원하는 모든 작업(예: 집계, 조인, 정렬 등)을 수행할 수 있는 가상 테이블을 생성합니다. 따라서 더 복잡한 예로 다음과 같이 할 수도 있습니다.

```sql
SELECT t.title, p.fullname, p.email
FROM xpath_table('article_id', 'article_xml', 'articles',
                 '/article/title|/article/author/@id',
                 'xpath_string(article_xml,''/article/@date'') > ''2003-03-20'' ')
       AS t(article_id integer, title text, author_id integer),
     tblPeopleInfo AS p
WHERE t.author_id = p.person_id;
```

물론 편의를 위해 이 모든 것을 뷰로 감쌀 수 있습니다.

### F.52.3.1. 다중 값 결과 {#XML2-XPATH-TABLE-MULTIVALUED-RESULTS}

`xpath_table` 함수는 각 XPath 쿼리의 결과에 값이 여러 개 있을 수 있다고 가정하므로, 함수가 반환하는 행의 수는 입력 문서의 수와 같지 않을 수 있습니다. 반환되는 첫 번째 행에는 각 쿼리의 첫 번째 결과가 들어 있고, 두 번째 행에는 각 쿼리의 두 번째 결과가 들어 있습니다. 쿼리 중 하나의 값이 다른 쿼리보다 적으면 대신 null 값이 반환됩니다.

경우에 따라 사용자는 주어진 XPath 쿼리가 단일 결과만 반환할 것임을 알고 있을 수 있습니다(아마도 고유한 문서 식별자일 것입니다). 여러 결과를 반환하는 XPath 쿼리와 함께 사용하면 단일 값 결과는 결과의 첫 번째 행에만 나타납니다. 이에 대한 해결책은 더 단순한 XPath 쿼리와의 조인에서 키 필드를 사용하는 것입니다. 예를 들면 다음과 같습니다.

```text
CREATE TABLE test (
    id int PRIMARY KEY,
    xml text
);

INSERT INTO test VALUES (1, '<doc num="C1">
<line num="L1"><a>1</a><b>2</b><c>3</c></line>
<line num="L2"><a>11</a><b>22</b><c>33</c></line>
</doc>');

INSERT INTO test VALUES (2, '<doc num="C2">
<line num="L1"><a>111</a><b>222</b><c>333</c></line>
<line num="L2"><a>111</a><b>222</b><c>333</c></line>
</doc>');

SELECT * FROM
  xpath_table('id','xml','test',
              '/doc/@num|/doc/line/@num|/doc/line/a|/doc/line/b|/doc/line/c',
              'true')
  AS t(id int, doc_num varchar(10), line_num varchar(10), val1 int, val2 int, val3 int)
WHERE id = 1 ORDER BY doc_num, line_num

 id | doc_num | line_num | val1 | val2 | val3
----+---------+----------+------+------+------
  1 | C1      | L1       |    1 |    2 |    3
  1 |         | L2       |   11 |   22 |   33
```

모든 줄에 `doc_num`이 나오게 하려면 `xpath_table`을 두 번 호출하고 그 결과를 조인하면 됩니다.

```text
SELECT t.*,i.doc_num FROM
  xpath_table('id', 'xml', 'test',
              '/doc/line/@num|/doc/line/a|/doc/line/b|/doc/line/c',
              'true')
    AS t(id int, line_num varchar(10), val1 int, val2 int, val3 int),
  xpath_table('id', 'xml', 'test', '/doc/@num', 'true')
    AS i(id int, doc_num varchar(10))
WHERE i.id=t.id AND i.id=1
ORDER BY doc_num, line_num;

 id | line_num | val1 | val2 | val3 | doc_num
----+----------+------+------+------+---------
  1 | L1       |    1 |    2 |    3 | C1
  1 | L2       |   11 |   22 |   33 | C1
(2 rows)
```

## F.52.4. XSLT 함수 {#XML2-XSLT}

libxslt가 설치되어 있으면 다음 함수를 사용할 수 있습니다.

### F.52.4.1. `xslt_process` {#XML2-XSLT-XSLT-PROCESS}

```text
xslt_process(text document, text stylesheet, text paramlist) returns text
```

이 함수는 문서에 XSL 스타일시트를 적용하고 변환된 결과를 반환합니다. `paramlist`는 변환에 사용할 매개변수 할당의 목록이며 `a=1,b=2` 형식으로 지정합니다. 매개변수 파싱은 매우 단순하다는 점에 유의하세요. 매개변수 값에는 쉼표가 들어 있을 수 없습니다!

변환에 아무런 매개변수도 전달하지 않는, 매개변수가 두 개인 버전의 `xslt_process`도 있습니다.

## F.52.5. 저자 {#XML2-AUTHOR}

John Gray [jgray@azuli.co.uk](mailto:jgray@azuli.co.uk)

이 모듈의 개발은 Torchbox Ltd.(www.torchbox.com)가 후원했습니다. PostgreSQL과 같은 BSD 라이선스를 가지고 있습니다.
