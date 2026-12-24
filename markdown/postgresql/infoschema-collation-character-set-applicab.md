<!-- 원문: https://www.postgresql.org/docs/19/infoschema-collation-character-set-applicab.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.11. `collation_character_set_​applicability` {#INFOSCHEMA-COLLATION-CHARACTER-SET-APPLICAB}

`collation_character_set_applicability` 뷰는 사용할 수 있는 콜레이션을 어떤 문자 집합에 적용할 수 있는지 식별합니다. PostgreSQL에는 데이터베이스마다 문자 집합이 하나만 있으므로([35.7절](infoschema-character-sets.md)의 설명 참고), 이 뷰는 유용한 정보를 그다지 제공하지 않습니다.

**표 35.9. `collation_character_set_applicability` 열**

| 열 타입<br>설명 |
| --- |
| `collation_catalog sql_identifier`<br>콜레이션이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `collation_schema sql_identifier`<br>콜레이션이 들어 있는 스키마의 이름입니다 |
| `collation_name sql_identifier`<br>기본 콜레이션의 이름입니다 |
| `character_set_catalog sql_identifier`<br>문자 집합은 현재 스키마 객체로 구현되어 있지 않으므로 이 열은 null입니다 |
| `character_set_schema sql_identifier`<br>문자 집합은 현재 스키마 객체로 구현되어 있지 않으므로 이 열은 null입니다 |
| `character_set_name sql_identifier`<br>문자 집합의 이름입니다 |
