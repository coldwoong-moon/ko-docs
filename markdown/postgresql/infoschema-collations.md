<!-- 원문: https://www.postgresql.org/docs/19/infoschema-collations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.10. `collations` {#INFOSCHEMA-COLLATIONS}

`collations` 뷰에는 현재 데이터베이스에서 사용할 수 있는 콜레이션이 들어 있습니다.

**표 35.8. `collations` 열**

| 열 타입<br>설명 |
| --- |
| `collation_catalog sql_identifier`<br>콜레이션이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `collation_schema sql_identifier`<br>콜레이션이 들어 있는 스키마의 이름입니다 |
| `collation_name sql_identifier`<br>기본 콜레이션의 이름입니다 |
| `pad_attribute character_data`<br>항상 `NO PAD`입니다(대안인 `PAD SPACE`는 PostgreSQL이 지원하지 않습니다.) |
