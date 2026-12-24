<!-- 원문: https://www.postgresql.org/docs/19/pgtestfsync.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_test_fsync {#PGTESTFSYNC}

pg_test_fsync: PostgreSQL에 가장 빠른 `wal_sync_method`를 결정합니다

## 개요

```text
pg_test_fsync [option]...
```

## 설명

pg_test_fsync는 특정 시스템에서 가장 빠른 [wal_sync_method](runtime-config-wal.md#GUC-WAL-SYNC-METHOD)가 무엇인지 적당히 알려 주고, I/O 문제가 확인된 경우 진단 정보를 제공하기 위한 것입니다. 하지만 많은 데이터베이스 서버의 속도가 미리 쓰기 로그 때문에 제한되는 것은 아니므로, pg_test_fsync가 보여 주는 차이가 실제 데이터베이스 처리량에서는 큰 차이를 만들지 않을 수 있습니다. pg_test_fsync는 각 `wal_sync_method`에 대한 평균 파일 동기화 작업 시간을 마이크로초 단위로 보고하며, 이는 [commit_delay](runtime-config-wal.md#GUC-COMMIT-DELAY)의 값을 최적화하려는 노력에 참고하는 데도 사용할 수 있습니다.

## 옵션

pg_test_fsync는 다음 명령줄 옵션을 받습니다.

`-f`
`--filename`
:   테스트 데이터를 쓸 파일 이름을 지정합니다. 이 파일은 `pg_wal` 디렉터리가 있거나 있게 될 것과 같은 파일 시스템에 있어야 합니다. (`pg_wal`에는 WAL 파일이 들어 있습니다.) 기본값은 현재 디렉터리의 `pg_test_fsync.out`입니다.

`-s`
`--secs-per-test`
:   각 테스트의 시간(초)을 지정합니다. 테스트당 시간이 길수록 테스트의 정확도가 높아지지만 실행 시간도 길어집니다. 기본값은 5초이며, 이 경우 프로그램이 2분 안에 완료됩니다.

`-V`
`--version`
:   pg_test_fsync 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_test_fsync 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 함께 보기

-   [postgres](app-postgres.md)
