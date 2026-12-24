<!-- 원문: https://www.postgresql.org/docs/19/view-pg-available-extensions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.3. `pg_available_extensions` {#VIEW-PG-AVAILABLE-EXTENSIONS}

`pg_available_extensions` 뷰는 설치할 수 있는 확장을 나열합니다. 현재 설치된 확장을 보여 주는 [`pg_extension`](https://www.postgresql.org/docs/19/catalog-pg-extension.html) 카탈로그도 참고하세요.

**표 53.3. `pg_available_extensions` 열**

| 열 타입<br>설명 |
| --- |
| `name name`<br>확장 이름입니다 |
| `default_version text`<br>기본 버전의 이름이며, 지정되지 않았으면 `NULL`입니다 |
| `installed_version text`<br>현재 설치된 확장의 버전이며, 설치되지 않았으면 `NULL`입니다 |
| `location text`<br>확장이 설치된 위치입니다. 표준 시스템 위치에 있으면 값은 `$system`이고, [`extension_control_path`](runtime-config-client.md#GUC-EXTENSION-CONTROL-PATH) GUC로 지정한 경로에서 찾았으면 전체 경로가 표시됩니다. 슈퍼유저만 이 정보를 볼 수 있습니다. |
| `comment text`<br>확장의 제어 파일에 있는 주석 문자열입니다 |

`pg_available_extensions` 뷰는 읽기 전용입니다.
