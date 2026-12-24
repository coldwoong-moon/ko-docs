<!-- 원문: https://www.postgresql.org/docs/19/view-pg-ident-file-mappings.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.12. `pg_ident_file_mappings` {#VIEW-PG-IDENT-FILE-MAPPINGS}

`pg_ident_file_mappings` 뷰는 클라이언트 사용자 이름 매핑 구성 파일인 [`pg_ident.conf`](auth-username-maps.md)의 내용을 요약하여 제공합니다. 파일에서 비어 있지 않고 주석이 아닌 줄마다 이 뷰에 행이 하나씩 나타나며, 매핑을 성공적으로 적용할 수 있었는지를 나타내는 주석이 함께 표시됩니다.

이 뷰는 인증 구성 파일에 계획한 변경 사항이 작동할지 확인하거나 이전의 실패를 진단하는 데 도움이 될 수 있습니다. 이 뷰는 서버가 마지막으로 로드한 내용이 아니라 파일의 *현재* 내용에 대해 보고한다는 점에 유의하세요.

기본적으로 `pg_ident_file_mappings` 뷰는 슈퍼유저만 읽을 수 있습니다.

**표 53.12. `pg_ident_file_mappings` 열**

| 열 타입<br>설명 |
| --- |
| `map_number int4`<br>유효하면 우선순위 순서에 따른 이 매핑의 번호이고, 그렇지 않으면 `NULL`입니다 |
| `file_name text`<br>이 매핑이 들어 있는 파일의 이름입니다 |
| `line_number int4`<br>`file_name`에서 이 매핑이 있는 줄 번호입니다 |
| `map_name text`<br>매핑의 이름입니다 |
| `sys_name text`<br>감지된 클라이언트의 사용자 이름입니다 |
| `pg_username text`<br>요청한 PostgreSQL 사용자 이름입니다 |
| `error text`<br>`NULL`이 아니면 이 줄을 처리할 수 없었던 이유를 나타내는 오류 메시지입니다 |

보통 잘못된 항목을 반영하는 행에는 `line_number`와 `error` 필드에만 값이 있습니다.

클라이언트 인증 구성에 관한 자세한 정보는 [20장](client-authentication.md)을 참고하세요.
