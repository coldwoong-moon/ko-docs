<!-- 원문: https://www.postgresql.org/docs/19/view-pg-available-extension-versions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.4. `pg_available_extension_versions` {#VIEW-PG-AVAILABLE-EXTENSION-VERSIONS}

`pg_available_extension_versions` 뷰는 설치할 수 있는 특정 확장 버전을 나열합니다. 현재 설치된 확장을 보여 주는 [`pg_extension`](https://www.postgresql.org/docs/19/catalog-pg-extension.html) 카탈로그도 참고하세요.

**표 53.4. `pg_available_extension_versions` 열**

| 열 타입<br>설명 |
| --- |
| `name name`<br>확장 이름입니다 |
| `version text`<br>버전 이름입니다 |
| `installed bool`<br>이 확장의 이 버전이 현재 설치되어 있으면 참입니다 |
| `superuser bool`<br>이 확장을 슈퍼유저만 설치할 수 있으면 참입니다(단, `trusted`를 참고하세요) |
| `trusted bool`<br>적절한 권한이 있는 슈퍼유저가 아닌 사용자가 확장을 설치할 수 있으면 참입니다 |
| `relocatable bool`<br>확장을 다른 스키마로 옮길 수 있으면 참입니다 |
| `schema name`<br>확장을 설치해야 하는 스키마의 이름이며, 부분적으로 또는 완전히 재배치할 수 있으면 `NULL`입니다 |
| `requires name[]`<br>선행 확장의 이름이며, 없으면 `NULL`입니다 |
| `location text`<br>확장이 설치된 위치입니다. 표준 시스템 위치에 있으면 값은 `$system`이고, [`extension_control_path`](runtime-config-client.md#GUC-EXTENSION-CONTROL-PATH) GUC로 지정한 경로에서 찾았으면 전체 경로가 표시됩니다. 슈퍼유저만 이 정보를 볼 수 있습니다. |
| `comment text`<br>확장의 제어 파일에 있는 주석 문자열입니다 |

`pg_available_extension_versions` 뷰는 읽기 전용입니다.
