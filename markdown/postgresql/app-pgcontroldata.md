<!-- 원문: https://www.postgresql.org/docs/19/app-pgcontroldata.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_controldata {#APP-PGCONTROLDATA}

pg_controldata: PostgreSQL 데이터베이스 클러스터의 제어 정보를 표시합니다

## 개요

```text
pg_controldata [option] [[-D | --pgdata] datadir]
```

## 설명 {#R1-APP-PGCONTROLDATA-1}

`pg_controldata`는 카탈로그 버전과 같이 `initdb` 중에 초기화된 정보를 출력합니다. 또한 미리 쓰기 로깅과 체크포인트 처리에 관한 정보도 표시합니다. 이 정보는 클러스터 전체에 관한 것이며 특정 데이터베이스에 관한 것이 아닙니다.

이 유틸리티는 데이터 디렉터리에 대한 읽기 접근이 필요하므로 클러스터를 초기화한 사용자만 실행할 수 있습니다. 명령줄에서 데이터 디렉터리를 지정하거나 환경 변수 `PGDATA`를 사용할 수 있습니다.

## 옵션

`-D datadir`
`--pgdata=datadir`
:   데이터베이스 클러스터가 저장된 디렉터리를 지정합니다.

`-V`
`--version`
:   pg_controldata 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_controldata 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

`PGDATA`
:   기본 데이터 디렉터리 위치

`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.
