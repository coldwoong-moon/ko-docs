<!-- 원문: https://www.postgresql.org/docs/19/sql-checkpoint.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CHECKPOINT {#SQL-CHECKPOINT}

CHECKPOINT: 미리 쓰기 로그 체크포인트를 강제합니다

## 개요

```text
CHECKPOINT [ ( option [, ...] ) ]

where option can be one of:

    FLUSH_UNLOGGED [ boolean ]
    MODE { FAST | SPREAD }
```

## 설명

체크포인트는 영구 릴레이션의 모든 데이터 파일이 로그의 정보를 반영하도록 갱신된, 미리 쓰기 로그 시퀀스의 한 지점입니다. 영구 릴레이션 파일의 모든 데이터가 디스크로 플러시됩니다. 로그를 남기지 않는 릴레이션의 더티 버퍼는 `FLUSH_UNLOGGED`를 지정하지 않으면 플러시되지 않습니다. 체크포인트 중에 일어나는 일에 관한 자세한 내용은 [28.5절](wal-configuration.md)을 참고하세요.

기본적으로 `CHECKPOINT` 명령은 시스템이 예약한 정기 체크포인트([19.5.2절](runtime-config-wal.md#RUNTIME-CONFIG-WAL-CHECKPOINTS)의 설정으로 제어)를 기다리지 않고, 명령을 실행하는 즉시 빠른 체크포인트를 강제합니다. 체크포인트를 더 긴 간격에 걸쳐 분산하도록 요청하려면 `MODE` 옵션을 `SPREAD`로 설정하세요. `CHECKPOINT`는 정상 작동 중에 사용하도록 만들어진 것이 아닙니다.

서버는 동시에 요청된 체크포인트를 통합할 수 있습니다. 그렇게 통합된 요청에는 결합된 옵션 집합이 들어 있습니다. 예를 들어 한 세션이 빠른 체크포인트를 요청하고 다른 세션이 분산 체크포인트를 요청하면, 서버는 그 요청들을 결합하여 빠른 체크포인트를 한 번 수행할 수 있습니다.

복구 중에 실행하면 `CHECKPOINT` 명령은 새 체크포인트를 쓰는 대신 재시작 지점([28.5절](wal-configuration.md) 참고)을 강제합니다.

슈퍼유저나 [pg_checkpoint](predefined-roles.md#PREDEFINED-ROLE-PG-CHECKPOINT) 역할의 권한이 있는 사용자만 `CHECKPOINT`를 호출할 수 있습니다.

## 매개변수

`FLUSH_UNLOGGED`
:   보통 `CHECKPOINT`는 로그를 남기지 않는 릴레이션의 더티 버퍼를 플러시하지 않습니다. 기본적으로 비활성화되어 있는 이 옵션은 로그를 남기지 않는 릴레이션을 디스크로 플러시하게 합니다.

`MODE`
:   기본값인 `FAST`로 설정하면 요청된 체크포인트가 가능한 한 빨리 완료되며, 이로 인해 체크포인트 중 I/O 속도가 크게 높아질 수 있습니다.

    `MODE`를 `SPREAD`로 설정하여 시스템이 예약한 정기 체크포인트처럼 체크포인트를 더 긴 간격([19.5.2절](runtime-config-wal.md#RUNTIME-CONFIG-WAL-CHECKPOINTS)의 설정으로 제어)에 걸쳐 분산하도록 요청할 수도 있습니다. 이렇게 하면 체크포인트 중 I/O 속도를 줄일 수 있습니다.

`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

## 호환성

`CHECKPOINT` 명령은 PostgreSQL 언어 확장입니다.
