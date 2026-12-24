<!-- 원문: https://www.postgresql.org/docs/19/vacuumlo.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# vacuumlo {#VACUUMLO}

vacuumlo: PostgreSQL 데이터베이스에서 고아가 된 대형 객체를 제거합니다

## 개요

```text
vacuumlo [option]... dbname...
```

## 설명

vacuumlo는 PostgreSQL 데이터베이스에서 "고아가 된" 모든 대형 객체를 제거하는 간단한 유틸리티 프로그램입니다. 고아가 된 대형 객체(LO)란 OID가 데이터베이스의 어떤 `oid` 또는 `lo` 데이터 열에도 나타나지 않는 LO로 간주합니다.

이 프로그램을 사용한다면 [lo](lo.md) 모듈의 `lo_manage` 트리거에도 관심이 있을 수 있습니다. `lo_manage`는 애초에 고아가 된 LO가 만들어지지 않게 하는 데 유용합니다.

명령줄에 이름을 지정한 모든 데이터베이스를 처리합니다.

## 옵션

vacuumlo는 다음 명령줄 인수를 받습니다.

`-l limit`
`--limit=limit`
:   트랜잭션마다 `limit`개 이하의 대형 객체를 제거합니다(기본값 1000). 서버는 제거되는 LO마다 락을 획득하므로, 한 트랜잭션에서 너무 많은 LO를 제거하면 [max_locks_per_transaction](runtime-config-locks.md#GUC-MAX-LOCKS-PER-TRANSACTION)을 초과할 위험이 있습니다. 모든 제거를 단일 트랜잭션에서 수행하려면 제한을 0으로 설정하세요.

`-n`
`--dry-run`
:   아무것도 제거하지 않고 무엇을 할지만 표시합니다.

`-v`
`--verbose`
:   진행 상황 메시지를 많이 출력합니다.

`-V`
`--version`
:   vacuumlo 버전을 출력하고 종료합니다.

`-?`
`--help`
:   vacuumlo 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

vacuumlo는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

`-h host`
`--host=host`
:   데이터베이스 서버의 호스트입니다.

`-p port`
`--port=port`
:   데이터베이스 서버의 포트입니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다.

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   vacuumlo가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 vacuumlo가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 vacuumlo는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

## 환경

`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](libpq-envars.md) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

vacuumlo는 다음과 같은 방법으로 동작합니다. 먼저 vacuumlo는 선택한 데이터베이스에 있는 대형 객체의 모든 OID가 들어 있는 임시 테이블을 만듭니다. 그런 다음 데이터베이스에서 타입이 `oid`나 `lo`인 모든 열을 스캔하고, 일치하는 항목을 임시 테이블에서 제거합니다. (참고: 이 이름을 가진 타입만 고려됩니다. 특히 이 타입에 대한 도메인은 고려되지 않습니다.) 임시 테이블에 남아 있는 항목이 고아가 된 LO를 식별합니다. 이 LO들이 제거됩니다.

## 저자

Peter Mount [peter@retep.org.uk](mailto:peter@retep.org.uk)
