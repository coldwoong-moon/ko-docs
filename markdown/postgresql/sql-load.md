<!-- 원문: https://www.postgresql.org/docs/19/sql-load.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# LOAD {#SQL-LOAD}

LOAD: 공유 라이브러리 파일을 로드합니다

## 개요

```text
LOAD 'filename'
```

## 설명 {#SQL-LOAD-DESCRIPTION}

이 명령은 공유 라이브러리 파일을 PostgreSQL 서버의 주소 공간에 로드합니다. 파일이 이미 로드되어 있으면 명령은 아무것도 하지 않습니다. C 함수가 들어 있는 공유 라이브러리 파일은 그 함수 가운데 하나가 호출될 때마다 자동으로 로드됩니다. 따라서 명시적인 `LOAD`는 보통 함수 집합을 제공하는 대신 "훅"을 통해 서버의 동작을 수정하는 라이브러리를 로드하는 데만 필요합니다.

라이브러리 파일 이름은 일반적으로 단순한 파일 이름으로 지정하며, 서버의 라이브러리 검색 경로([dynamic_library_path](runtime-config-client.md#GUC-DYNAMIC-LIBRARY-PATH)로 설정)에서 찾습니다. 또는 전체 경로 이름으로 지정할 수도 있습니다. 두 경우 모두 플랫폼의 표준 공유 라이브러리 파일 이름 확장자는 생략할 수 있습니다. 이 주제에 관한 자세한 정보는 [36.10.1절](xfunc-c.md#XFUNC-C-DYNLOAD)을 참고하세요.

슈퍼유저가 아닌 사용자는 `$libdir/plugins/`에 있는 라이브러리 파일에만 `LOAD`를 적용할 수 있습니다. 지정하는 `filename`은 정확히 그 문자열로 시작해야 합니다. (거기에 "안전한" 라이브러리만 설치되도록 하는 것은 데이터베이스 관리자의 책임입니다.)

## 호환성 {#SQL-LOAD-COMPAT}

`LOAD`는 PostgreSQL 확장입니다.

## 함께 보기

[CREATE FUNCTION](sql-createfunction.md)
