<!-- 원문: https://www.postgresql.org/docs/19/infoschema-character-sets.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.7. `character_sets` {#INFOSCHEMA-CHARACTER-SETS}

`character_sets` 뷰는 현재 데이터베이스에서 사용할 수 있는 문자 집합을 식별합니다. PostgreSQL은 한 데이터베이스 안에서 여러 문자 집합을 지원하지 않으므로, 이 뷰는 데이터베이스 인코딩인 하나만 표시합니다.

SQL 표준에서 다음 용어가 어떻게 사용되는지 유의하세요.

문자 레퍼토리(character repertoire)
:   추상적인 문자 모음입니다. 예를 들면 `UNICODE`, `UCS`, `LATIN1`입니다. SQL 객체로 노출되지는 않지만 이 뷰에서 볼 수 있습니다.

문자 인코딩 형식(character encoding form)
:   어떤 문자 레퍼토리의 인코딩입니다. 대부분의 오래된 문자 레퍼토리는 하나의 인코딩 형식만 사용하므로 별도의 이름이 없습니다(예를 들어 `LATIN2`는 `LATIN2` 레퍼토리에 적용할 수 있는 인코딩 형식입니다). 하지만 예를 들어 유니코드에는 `UTF8`, `UTF16` 등의 인코딩 형식이 있습니다(PostgreSQL이 모두 지원하지는 않습니다). 인코딩 형식은 SQL 객체로 노출되지는 않지만 이 뷰에서 볼 수 있습니다.

문자 집합(character set)
:   문자 레퍼토리, 문자 인코딩, 기본 콜레이션을 식별하는, 이름이 있는 SQL 객체입니다. 미리 정의된 문자 집합은 보통 인코딩 형식과 이름이 같지만, 사용자는 다른 이름을 정의할 수 있습니다. 예를 들어 문자 집합 `UTF8`은 보통 문자 레퍼토리 `UCS`, 인코딩 형식 `UTF8`, 그리고 어떤 기본 콜레이션을 식별합니다.

PostgreSQL의 "인코딩"은 문자 집합으로도 문자 인코딩 형식으로도 생각할 수 있습니다. 둘은 이름이 같으며, 한 데이터베이스에는 하나만 있을 수 있습니다.

**표 35.5. `character_sets` 열**

| 열 타입<br>설명 |
| --- |
| `character_set_catalog sql_identifier`<br>문자 집합은 현재 스키마 객체로 구현되어 있지 않으므로 이 열은 null입니다. |
| `character_set_schema sql_identifier`<br>문자 집합은 현재 스키마 객체로 구현되어 있지 않으므로 이 열은 null입니다. |
| `character_set_name sql_identifier`<br>문자 집합의 이름이며, 현재 데이터베이스 인코딩의 이름을 표시하는 것으로 구현되어 있습니다 |
| `character_repertoire sql_identifier`<br>문자 레퍼토리이며, 인코딩이 `UTF8`이면 `UCS`를, 그렇지 않으면 인코딩 이름을 그대로 표시합니다 |
| `form_of_use sql_identifier`<br>문자 인코딩 형식이며, 데이터베이스 인코딩과 같습니다 |
| `default_collate_catalog sql_identifier`<br>기본 콜레이션이 들어 있는 데이터베이스의 이름입니다(콜레이션이 식별되면 항상 현재 데이터베이스) |
| `default_collate_schema sql_identifier`<br>기본 콜레이션이 들어 있는 스키마의 이름입니다 |
| `default_collate_name sql_identifier`<br>기본 콜레이션의 이름입니다. 기본 콜레이션은 현재 데이터베이스의 `COLLATE` 및 `CTYPE` 설정과 일치하는 콜레이션으로 식별됩니다. 그런 콜레이션이 없으면 이 열과 연관된 스키마 및 카탈로그 열은 null입니다. |
