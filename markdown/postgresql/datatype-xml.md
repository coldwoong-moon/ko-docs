<!-- 원문: https://www.postgresql.org/docs/19/datatype-xml.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.13. XML 타입 {#DATATYPE-XML}

`xml` 데이터 타입은 XML 데이터를 저장하는 데 사용할 수 있습니다. XML 데이터를 `text` 필드에 저장하는 것에 비해 입력 값의 형식이 올바른지 검사하고, 타입 안전 연산을 수행하는 지원 함수가 있다는 장점이 있습니다. [9.16절](functions-xml.md)을 참고하세요. 이 데이터 타입을 사용하려면 `configure --with-libxml`로 설치를 빌드했어야 합니다.

`xml` 타입은 XML 표준에서 정의하는 형식이 올바른 "문서"뿐만 아니라, XQuery와 XPath 데이터 모델의 더 관대한 ["문서 노드(document node)"](https://www.w3.org/TR/2010/REC-xpath-datamodel-20101214/#DocumentNode)를 참조하여 정의되는 "내용(content)" 조각도 저장할 수 있습니다. 대략 말하면 내용 조각에는 최상위 요소나 문자 노드가 둘 이상 있을 수 있다는 뜻입니다. `xmlvalue IS DOCUMENT` 표현식을 사용하여 특정 `xml` 값이 완전한 문서인지 내용 조각일 뿐인지 평가할 수 있습니다.

`xml` 데이터 타입의 한계와 호환성 참고 사항은 [D.3절](https://www.postgresql.org/docs/19/xml-limits-conformance.html)에 있습니다.

## 8.13.1. XML 값 생성 {#DATATYPE-XML-CREATING}

문자 데이터에서 `xml` 타입의 값을 생성하려면 `xmlparse` 함수를 사용하세요.

```text
XMLPARSE ( { DOCUMENT | CONTENT } value)
```

예를 들면 다음과 같습니다.

```text
XMLPARSE (DOCUMENT '<?xml version="1.0"?><book><title>Manual</title><chapter>...</chapter></book>')
XMLPARSE (CONTENT 'abc<foo>bar</foo><bar>foo</bar>')
```

SQL 표준에 따르면 이것이 문자열을 XML 값으로 변환하는 유일한 방법이지만, 다음과 같은 PostgreSQL 고유 구문도

```text
xml '<foo>bar</foo>'
'<foo>bar</foo>'::xml
```

사용할 수 있습니다.

`xml` 타입은 입력 값이 문서 타입 선언(DTD)을 지정하더라도 입력 값을 DTD에 비추어 검증하지 않습니다. 또한 현재 XML Schema 같은 다른 XML 스키마 언어에 비추어 검증하는 기능도 내장되어 있지 않습니다.

`xml`에서 문자열 값을 생성하는 역연산에는 `xmlserialize` 함수를 사용합니다.

```text
XMLSERIALIZE ( { DOCUMENT | CONTENT } value AS type [ [ NO ] INDENT ] )
```

`type`은 `character`, `character varying`, `text`(또는 이들의 별칭)일 수 있습니다. 역시 SQL 표준에 따르면 이것이 `xml` 타입과 문자 타입 사이를 변환하는 유일한 방법이지만, PostgreSQL에서는 단순히 값을 캐스트할 수도 있습니다.

`INDENT` 옵션은 결과를 보기 좋게 출력하고, `NO INDENT`(기본값)는 원래 입력 문자열을 그대로 내보냅니다. 문자 타입으로 캐스트하는 것도 마찬가지로 원래 문자열을 생성합니다.

문자열 값을 `XMLPARSE`나 `XMLSERIALIZE`를 거치지 않고 각각 `xml` 타입으로 또는 그 타입에서 캐스트하면, `DOCUMENT`와 `CONTENT` 가운데 어느 것을 선택할지는 "XML option" 세션 구성 매개변수로 결정됩니다. 이 매개변수는 다음과 같은 표준 명령이나

```text
SET XML OPTION { DOCUMENT | CONTENT };
```

더 PostgreSQL다운 다음 구문을 사용하여 설정할 수 있습니다.

```text
SET xmloption TO { DOCUMENT | CONTENT };
```

기본값은 `CONTENT`이므로 모든 형태의 XML 데이터가 허용됩니다.

## 8.13.2. 인코딩 처리 {#DATATYPE-XML-ENCODING-HANDLING}

클라이언트, 서버, 그리고 이들을 거쳐 전달되는 XML 데이터에서 여러 문자 인코딩을 다룰 때는 주의해야 합니다. 텍스트 모드(일반 모드)를 사용하여 서버로 쿼리를 전달하고 클라이언트로 쿼리 결과를 전달할 때, PostgreSQL은 클라이언트와 서버 사이에 전달되는 모든 문자 데이터를 받는 쪽의 문자 인코딩으로 변환합니다. [23.3절](multibyte.md)을 참고하세요. 여기에는 위의 예제와 같은 XML 값의 문자열 표현도 포함됩니다. 내장된 인코딩 선언은 변경되지 않으므로, 보통 이는 클라이언트와 서버 사이를 오가는 동안 문자 데이터가 다른 인코딩으로 변환되면서 XML 데이터에 들어 있는 인코딩 선언이 유효하지 않게 될 수 있음을 의미합니다. 이 동작에 대처하기 위해 `xml` 타입의 입력으로 제공된 문자열에 들어 있는 인코딩 선언은 *무시*되고, 내용은 현재 서버 인코딩으로 되어 있다고 가정합니다. 따라서 올바르게 처리하려면 클라이언트가 XML 데이터의 문자열을 현재 클라이언트 인코딩으로 보내야 합니다. 문서를 서버로 보내기 전에 현재 클라이언트 인코딩으로 변환하거나 클라이언트 인코딩을 적절히 조정하는 것은 클라이언트의 책임입니다. 출력할 때 `xml` 타입의 값에는 인코딩 선언이 없으므로, 클라이언트는 모든 데이터가 현재 클라이언트 인코딩으로 되어 있다고 가정해야 합니다.

바이너리 모드를 사용하여 서버로 쿼리 매개변수를 전달하고 클라이언트로 쿼리 결과를 돌려줄 때는 인코딩 변환이 수행되지 않으므로 상황이 다릅니다. 이 경우 XML 데이터의 인코딩 선언을 따르며, 선언이 없으면 데이터가 UTF-8로 되어 있다고 가정합니다(XML 표준이 요구하는 대로입니다. PostgreSQL은 UTF-16을 지원하지 않는다는 점에 유의하세요). 출력할 때 데이터에는 클라이언트 인코딩을 지정하는 인코딩 선언이 들어갑니다. 단, 클라이언트 인코딩이 UTF-8이면 생략됩니다.

말할 필요도 없이 XML 데이터 인코딩, 클라이언트 인코딩, 서버 인코딩이 모두 같으면 PostgreSQL로 XML 데이터를 처리할 때 오류가 적고 더 효율적입니다. XML 데이터는 내부적으로 UTF-8로 처리되므로 서버 인코딩도 UTF-8이면 계산이 가장 효율적입니다.

!!! caution "Caution"

    일부 XML 관련 함수는 서버 인코딩이 UTF-8이 아니면 ASCII가 아닌 데이터에서 전혀 작동하지 않을 수 있습니다. 특히 `xmltable()`과 `xpath()`에 이 문제가 있는 것으로 알려져 있습니다.

## 8.13.3. XML 값 접근 {#DATATYPE-XML-ACCESSING-XML-VALUES}

`xml` 데이터 타입은 비교 연산자를 전혀 제공하지 않는다는 점에서 특이합니다. XML 데이터에 대해 잘 정의되고 보편적으로 유용한 비교 알고리즘이 없기 때문입니다. 그 결과 가운데 하나는 `xml` 열을 검색 값과 비교하여 행을 가져올 수 없다는 것입니다. 따라서 XML 값에는 보통 ID 같은 별도의 키 필드가 함께 있어야 합니다. XML 값을 비교하는 다른 해결책은 먼저 문자열로 변환하는 것이지만, 문자열 비교는 유용한 XML 비교 방법과 거의 관련이 없다는 점에 유의하세요.

`xml` 데이터 타입에는 비교 연산자가 없으므로 이 타입의 열에 직접 인덱스를 생성할 수 없습니다. XML 데이터에서 빠른 검색을 원한다면, 표현식을 문자열 타입으로 캐스트하고 그것을 인덱싱하거나 XPath 표현식을 인덱싱하는 방법으로 우회할 수 있습니다. 물론 인덱싱된 표현식으로 검색하도록 실제 쿼리를 조정해야 합니다.

PostgreSQL의 텍스트 검색 기능을 사용하여 XML 데이터의 전체 문서 검색 속도를 높일 수도 있습니다. 하지만 필요한 전처리 지원은 아직 PostgreSQL 배포판에 없습니다.
