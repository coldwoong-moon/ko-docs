<!-- 원문: https://www.postgresql.org/docs/19/view-pg-config.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.6. `pg_config` {#VIEW-PG-CONFIG}

`pg_config` 뷰는 현재 설치된 PostgreSQL 버전의 컴파일 시점 구성 매개변수를 설명합니다. 예를 들어 PostgreSQL과 연동하려는 소프트웨어 패키지가 필요한 헤더 파일과 라이브러리를 쉽게 찾는 데 사용하도록 만들어졌습니다. 이 뷰는 PostgreSQL 클라이언트 애플리케이션 [pg_config](app-pgconfig.md)와 같은 기본 정보를 제공합니다.

기본적으로 `pg_config` 뷰는 슈퍼유저만 읽을 수 있습니다.

**표 53.6. `pg_config` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>매개변수 이름입니다 |
| `setting text`<br>매개변수 값입니다 |
