<!-- 원문: https://www.postgresql.org/docs/19/view-pg-hba-file-rules.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.11. `pg_hba_file_rules` {#VIEW-PG-HBA-FILE-RULES}

`pg_hba_file_rules` 뷰는 클라이언트 인증 구성 파일인 [`pg_hba.conf`](auth-pg-hba-conf.md)의 내용에 대한 요약을 제공합니다. 파일에서 비어 있지 않고 주석이 아닌 각 줄마다 이 뷰에 행이 하나씩 나타나며, 규칙을 성공적으로 적용할 수 있었는지를 나타내는 주석이 붙습니다.

이 뷰는 인증 구성 파일에 계획한 변경 사항이 작동할지 확인하거나 이전의 실패를 진단하는 데 도움이 될 수 있습니다. 이 뷰는 서버가 마지막으로 로드한 내용이 아니라 파일의 *현재* 내용에 대해 보고한다는 점에 유의하세요.

기본적으로 `pg_hba_file_rules` 뷰는 슈퍼유저만 읽을 수 있습니다.

**표 53.11. `pg_hba_file_rules` 열**

| 열 타입<br>설명 |
| --- |
| `rule_number int4`<br>유효하면 이 규칙의 번호이고, 그렇지 않으면 `NULL`입니다. 이는 인증 중에 일치하는 것을 찾을 때까지 각 규칙을 고려하는 순서를 나타냅니다. |
| `file_name text`<br>이 규칙이 들어 있는 파일의 이름입니다 |
| `line_number int4`<br>`file_name` 안에서 이 규칙의 줄 번호입니다 |
| `type text`<br>연결 유형입니다 |
| `database text[]`<br>이 규칙이 적용되는 데이터베이스 이름의 목록입니다 |
| `user_name text[]`<br>이 규칙이 적용되는 사용자 및 그룹 이름의 목록입니다 |
| `address text`<br>호스트 이름이나 IP 주소, 또는 `all`, `samehost`, `samenet` 가운데 하나입니다. 로컬 연결이면 null입니다 |
| `netmask text`<br>IP 주소 마스크이며, 해당하지 않으면 null입니다 |
| `auth_method text`<br>인증 방법입니다 |
| `options text[]`<br>인증 방법에 대해 지정한 옵션이며, 있는 경우에만 표시됩니다 |
| `error text`<br>null이 아니면 이 줄을 처리할 수 없었던 이유를 나타내는 오류 메시지입니다 |

보통 잘못된 항목을 반영하는 행에는 `line_number`와 `error` 필드에만 값이 있습니다.

클라이언트 인증 구성에 관한 자세한 정보는 [20장](client-authentication.md)을 참고하세요.
