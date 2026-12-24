<!-- 원문: https://www.postgresql.org/docs/19/app-pgcreatesubscriber.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_createsubscriber {#APP-PGCREATESUBSCRIBER}

pg_createsubscriber: 물리적 복제본을 새 논리적 복제본으로 변환합니다

## 개요

```text
pg_createsubscriber [option]... {-d | --database} dbname {-D | --pgdata} datadir {-P | --publisher-server} connstr
```

## 설명

pg_createsubscriber는 물리적 대기 서버에서 새 논리적 복제본을 만듭니다. 지정한 데이터베이스의 모든 테이블이 [논리적 복제](logical-replication.md) 구성에 포함됩니다. 각 데이터베이스마다 발행물 객체와 구독 객체의 쌍이 만들어집니다. 대상 서버에서 실행해야 합니다.

실행에 성공한 후 대상 서버의 상태는 새로 구성한 논리적 복제와 비슷합니다. 논리적 복제 구성과 pg_createsubscriber의 주된 차이는 데이터 동기화가 이루어지는 방식입니다. pg_createsubscriber는 초기 테이블 데이터를 복사하지 않습니다. 각 테이블이 동기화된 상태가 되도록 보장하는 동기화 단계만 수행합니다.

논리적 복제 구성에서는 대부분의 시간이 초기 데이터 복사에 소요되므로 pg_createsubscriber는 대규모 데이터베이스 시스템을 대상으로 합니다. 또한 데이터를 동기화하는 데 이렇게 오랜 시간이 걸리면 보통 그 부작용으로 적용해야 할 (초기 데이터 복사 중에 생성된) 변경의 양이 많아지며, 이 때문에 논리적 복제본을 사용할 수 있게 되기까지의 시간이 더욱 늘어납니다. 더 작은 데이터베이스의 경우 초기 데이터 동기화로 논리적 복제를 구성하는 것이 좋습니다. 자세한 내용은 `CREATE SUBSCRIPTION`의 [`copy_data`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-COPY-DATA) 옵션을 참고하세요.

## 옵션

pg_createsubscriber는 다음 명령줄 인수를 받습니다.

`-a`
`--all`
:   대상 서버의 데이터베이스마다 구독을 하나씩 만듭니다. 템플릿 데이터베이스와 연결을 허용하지 않는 데이터베이스는 예외입니다. 모든 데이터베이스의 목록을 알아내기 위해 `--publisher-server` 연결 문자열에 지정한 데이터베이스 이름을 사용하여 원본 서버에 연결합니다. 지정하지 않으면 `postgres` 데이터베이스가 사용되며, 그것이 존재하지 않으면 `template1`이 사용됩니다. 이 옵션을 지정하면 구독, 발행물, 복제 슬롯에 자동으로 생성된 이름이 사용됩니다. 이 옵션은 `--database`, `--publication`, `--replication-slot`, `--subscription`과 함께 사용할 수 없습니다.

`-d dbname`
`--database=dbname`
:   구독을 만들 데이터베이스의 이름입니다. `-d` 스위치를 여러 개 써서 여러 데이터베이스를 선택할 수 있습니다. 이 옵션은 `-a`와 함께 사용할 수 없습니다. `-d` 옵션을 제공하지 않으면 데이터베이스 이름을 `-P` 옵션에서 얻습니다. 데이터베이스 이름이 `-d` 옵션에도 `-P` 옵션에도 지정되어 있지 않고 `-a` 옵션도 지정하지 않으면 오류가 보고됩니다.

`-D datadir`
`--pgdata=datadir`
:   물리적 복제본의 클러스터 디렉터리가 들어 있는 대상 디렉터리입니다.

`-l directory`
`--logdir=directory`
:   로그 디렉터리의 이름을 지정합니다. 존재하지 않으면 이 이름으로 새 디렉터리가 만들어집니다. pg_createsubscriber를 실행한 시각을 나타내는 타임스탬프가 있는 하위 디렉터리가 만들어집니다. 하위 디렉터리에는 다음 두 로그 파일이 만들어집니다.

    -   `pg_createsubscriber_server.log`. 대기 서버의 중지 및 시작과 관련된 로그를 기록합니다.

    -   `pg_createsubscriber_internal.log`. 내부 진단 출력(검증, 검사 등)을 기록합니다

    기본적으로 명령을 실행하는 사용자만 로그 파일을 읽을 수 있도록 umask가 077로 설정됩니다. 하지만 대상 데이터 디렉터리가 그룹 읽기 접근을 허용하도록 구성되어 있으면 pg_createsubscriber는 이에 맞게 로그 파일 권한을 조정합니다. 이렇게 하면 로그 파일의 보안이 데이터베이스 클러스터 자체와 일관되게 유지됩니다.

`-n`
`--dry-run`
:   대상 디렉터리를 실제로 수정하는 것을 제외하고 모든 작업을 수행합니다.

`-p port`
`--subscriber-port=port`
:   대상 서버가 연결을 수신 대기하는 포트 번호입니다. 의도하지 않은 클라이언트 연결을 피하기 위해 기본적으로 포트 50432에서 대상 서버를 실행합니다.

`-P connstr`
`--publisher-server=connstr`
:   발행자에 대한 연결 문자열입니다. 자세한 내용은 [32.1.1절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)을 참고하세요.

`-s dir`
`--socketdir=dir`
:   대상 서버에서 postmaster 소켓에 사용할 디렉터리입니다. 기본값은 현재 디렉터리입니다.

`-t seconds`
`--recovery-timeout=seconds`
:   복구가 끝나기를 기다리는 최대 시간(초)입니다. 0으로 설정하면 비활성화됩니다. 기본값은 0입니다.

`-T`
`--enable-two-phase`
:   구독에 대해 [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE) 커밋을 활성화합니다. 여러 데이터베이스를 지정하면 이 옵션은 그 데이터베이스들에 만들어지는 모든 구독에 똑같이 적용됩니다. 기본값은 `false`입니다.

`-U username`
`--subscriber-username=username`
:   대상 서버에 연결할 사용자 이름입니다. 기본값은 현재 운영 체제 사용자 이름입니다.

`-v`
`--verbose`
:   상세 모드를 활성화합니다. 이렇게 하면 pg_createsubscriber가 진행 상황 메시지와 각 단계에 관한 상세 정보를 표준 오류로 출력합니다. 옵션을 반복하면 추가 디버그 수준 메시지가 표준 오류에 나타납니다.

`--clean=objtype`
:   대상 서버의 지정한 데이터베이스에서 지정한 유형의 모든 객체를 삭제합니다.

    -   `publications`: 이 구독자를 위해 설정된 `FOR ALL TABLES` 발행물은 항상 삭제됩니다. 이 객체 유형을 지정하면 원본 서버에서 복제된 다른 모든 발행물도 삭제됩니다.

    삭제하도록 선택된 객체는 `--dry-run` 중에도 개별적으로 로그에 기록됩니다. 선택된 객체의 삭제에 개입하거나 이를 중지할 기회는 없으므로, pg_dump를 사용하여 백업을 만드는 것을 고려하세요.

`--config-file=filename`
:   대상 데이터 디렉터리에 지정한 주 서버 구성 파일을 사용합니다. pg_createsubscriber는 내부적으로 pg_ctl 명령을 사용하여 대상 서버를 시작하고 중지합니다. 이 옵션을 사용하면 실제 `postgresql.conf` 구성 파일이 데이터 디렉터리 밖에 저장되어 있는 경우 그 파일을 지정할 수 있습니다.

`--publication=name`
:   논리적 복제를 설정할 발행물 이름입니다. `--publication` 스위치를 여러 개 써서 여러 발행물을 지정할 수 있습니다. 발행물 이름의 수는 지정한 데이터베이스의 수와 일치해야 하며, 그렇지 않으면 오류가 보고됩니다. 여러 발행물 이름 스위치의 순서는 데이터베이스 스위치의 순서와 일치해야 합니다. 이 옵션을 지정하지 않으면 생성된 이름이 발행물 이름에 할당됩니다. 이 옵션은 `--all`과 함께 사용할 수 없습니다.

    지정한 발행물이 발행자에 이미 존재하면 재사용됩니다. 지정한 발행물에 테이블 목록이 포함되어 있으면 데이터베이스를 부분적으로 복제하는 데 유용합니다. 발행물이 존재하지 않으면 `FOR ALL TABLES`로 자동으로 만들어집니다. 어떤 발행물이 재사용되고 어떤 발행물이 만들어지는지 미리 보려면 `--dry-run` 옵션을 사용하세요.

`--replication-slot=name`
:   논리적 복제를 설정할 복제 슬롯 이름입니다. `--replication-slot` 스위치를 여러 개 써서 여러 복제 슬롯을 지정할 수 있습니다. 복제 슬롯 이름의 수는 지정한 데이터베이스의 수와 일치해야 하며, 그렇지 않으면 오류가 보고됩니다. 여러 복제 슬롯 이름 스위치의 순서는 데이터베이스 스위치의 순서와 일치해야 합니다. 이 옵션을 지정하지 않으면 구독 이름이 복제 슬롯 이름에 할당됩니다. 이 옵션은 `--all`과 함께 사용할 수 없습니다.

`--subscription=name`
:   논리적 복제를 설정할 구독 이름입니다. `--subscription` 스위치를 여러 개 써서 여러 구독을 지정할 수 있습니다. 구독 이름의 수는 지정한 데이터베이스의 수와 일치해야 하며, 그렇지 않으면 오류가 보고됩니다. 여러 구독 이름 스위치의 순서는 데이터베이스 스위치의 순서와 일치해야 합니다. 이 옵션을 지정하지 않으면 생성된 이름이 구독 이름에 할당됩니다. 이 옵션은 `--all`과 함께 사용할 수 없습니다.

`-V`
`--version`
:   pg_createsubscriber 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_createsubscriber 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 참고

### 전제 조건

pg_createsubscriber가 대상 서버를 논리적 복제본으로 변환하려면 몇 가지 전제 조건이 있습니다. 이 조건이 충족되지 않으면 오류가 보고됩니다. 원본 서버와 대상 서버의 메이저 버전은 pg_createsubscriber와 같아야 합니다. 지정한 대상 데이터 디렉터리의 시스템 식별자는 원본 데이터 디렉터리와 같아야 합니다. 대상 데이터 디렉터리에 지정한 데이터베이스 사용자에게는 [구독](sql-createsubscription.md)을 만들고 [`pg_replication_origin_advance()`](functions-admin.md#PG-REPLICATION-ORIGIN-ADVANCE)를 사용할 권한이 있어야 합니다.

대상 서버는 물리적 대기 서버로 사용되고 있어야 합니다. 대상 서버에는 [max_active_replication_origins](runtime-config-replication.md#GUC-MAX-ACTIVE-REPLICATION-ORIGINS)와 [max_logical_replication_workers](runtime-config-replication.md#GUC-MAX-LOGICAL-REPLICATION-WORKERS)가 지정한 데이터베이스의 수 이상의 값으로 구성되어 있어야 합니다. 대상 서버에는 [max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)가 지정한 데이터베이스의 수보다 큰 값으로 구성되어 있어야 합니다. 대상 서버는 로컬 연결을 받아들여야 합니다. `--enable-two-phase` 스위치를 사용할 계획이면 [max_prepared_transactions](runtime-config-resource.md#GUC-MAX-PREPARED-TRANSACTIONS)도 적절하게 설정해야 합니다.

원본 서버는 대상 서버의 연결을 받아들여야 합니다. 원본 서버는 복구 중이어서는 안 됩니다. 원본 서버의 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)은 `replica`나 `logical`이어야 합니다. 원본 서버에는 [max_replication_slots](runtime-config-replication.md#GUC-MAX-REPLICATION-SLOTS)가 지정한 데이터베이스의 수에 기존 복제 슬롯을 더한 값 이상으로 구성되어 있어야 합니다. 원본 서버에는 [max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)가 지정한 데이터베이스의 수에 기존 WAL 송신 프로세스를 더한 값 이상으로 구성되어 있어야 합니다.

### 경고

대상 서버가 승격된 후 pg_createsubscriber가 실패하면 데이터 디렉터리는 복구할 수 있는 상태가 아닐 가능성이 높습니다. 그런 경우 새 대기 서버를 만드는 것이 좋습니다.

pg_createsubscriber는 보통 변환 중에 다른 연결 설정으로 대상 서버를 시작합니다. 따라서 대상 서버에 대한 연결은 실패합니다.

DDL 명령은 논리적 복제로 복제되지 않으므로, pg_createsubscriber를 실행하는 동안 데이터베이스 스키마를 변경하는 DDL 명령을 실행하지 마세요. 대상 서버가 이미 논리적 복제본으로 변환되었으면 DDL 명령이 복제되지 않을 수 있으며, 이 때문에 오류가 발생할 수 있습니다.

처리하는 동안 pg_createsubscriber가 실패하면 원본 서버에 만든 객체(발행물, 복제 슬롯)가 제거됩니다. 대상 서버가 원본 서버에 연결할 수 없으면 제거가 실패할 수 있습니다. 그런 경우 경고 메시지가 남아 있는 객체를 알려 줍니다. 대상 서버가 실행 중이면 중지됩니다.

복제에서 [primary_slot_name](runtime-config-replication.md#GUC-PRIMARY-SLOT-NAME)을 사용하고 있으면 논리적 복제를 설정한 후 원본 서버에서 제거됩니다.

대상 서버가 동기 복제본이면, pg_createsubscriber를 실행하는 동안 주 서버의 트랜잭션 커밋이 복제를 기다릴 수 있습니다.

`--enable-two-phase` 스위치를 지정하지 않는 한 pg_createsubscriber는 2단계 커밋을 비활성화한 상태로 논리적 복제를 설정합니다. 즉 준비된 트랜잭션은 사전 준비 없이 `COMMIT PREPARED` 시점에 복제됩니다. 설정이 완료되면 [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE) 옵션을 활성화하여 구독을 수동으로 삭제하고 다시 만들 수 있습니다.

pg_createsubscriber는 pg_resetwal을 사용하여 시스템 식별자를 변경합니다. 이렇게 하면 대상 서버가 원본 서버의 WAL 파일을 사용할 수 있는 상황을 피할 수 있습니다. 대상 서버에 대기 서버가 있으면 복제가 깨지므로 새 대기 서버를 만들어야 합니다.

필요한 WAL 파일이 없으면 복제 실패가 발생할 수 있습니다. 이를 막으려면 필요한 WAL 파일이 너무 일찍 제거되지 않도록 원본 서버에서 [max_slot_wal_keep_size](runtime-config-replication.md#GUC-MAX-SLOT-WAL-KEEP-SIZE)를 `-1`로 설정해야 합니다.

### 동작 방식

기본 아이디어는 원본 서버에서 복제 시작점을 얻고 이 지점부터 시작하도록 논리적 복제를 설정하는 것입니다.

1.  지정한 명령줄 옵션으로 대상 서버를 시작합니다. 대상 서버가 이미 실행 중이면 pg_createsubscriber는 오류와 함께 종료합니다.

2.  대상 서버를 변환할 수 있는지 확인합니다. 원본 서버에 대해서도 몇 가지를 확인합니다. 전제 조건 가운데 하나라도 충족되지 않으면 pg_createsubscriber는 오류와 함께 종료합니다.

3.  원본 서버에서 지정한 각 데이터베이스마다 발행물과 복제 슬롯을 만듭니다. 각 발행물은 [`FOR ALL TABLES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES)를 사용하여 만듭니다. `--publication` 옵션을 지정하지 않으면 발행물의 이름 패턴은 "`pg_createsubscriber_%u_%x`"입니다(매개변수: 데이터베이스 `oid`, 임의의 `int`). `--replication-slot` 옵션을 지정하지 않으면 복제 슬롯의 이름 패턴은 "`pg_createsubscriber_%u_%x`"입니다(매개변수: 데이터베이스 `oid`, 임의의 `int`). 이 복제 슬롯은 이후 단계에서 구독이 사용합니다. 마지막 복제 슬롯 LSN은 [recovery_target_lsn](runtime-config-wal.md#GUC-RECOVERY-TARGET-LSN) 매개변수에서 중지 지점으로, 그리고 구독에서 복제 시작점으로 사용됩니다. 이렇게 하면 트랜잭션이 손실되지 않도록 보장됩니다.

4.  대상 데이터 디렉터리에서 `include_if_exists`를 사용하여 `postgresql.auto.conf`에 포함되는 별도의 구성 파일 `pg_createsubscriber.conf`에 복구 매개변수를 쓴 다음, 대상 서버를 다시 시작합니다. 복구를 진행할 미리 쓰기 로그 위치의 LSN([recovery_target_lsn](runtime-config-wal.md#GUC-RECOVERY-TARGET-LSN))을 지정합니다. 또한 복구 목표에 도달했을 때 서버가 취해야 할 동작으로 `promote`를 지정합니다. 일관된 상태에 도달하는 즉시 복구가 끝나거나(WAL은 복제 시작 위치까지 적용되어야 함) 여러 복구 목표 때문에 실패하는 것과 같이 복구 과정에서 예기치 않은 동작이 발생하는 것을 피하기 위해 추가 [복구 매개변수](runtime-config-wal.md#RUNTIME-CONFIG-WAL-RECOVERY-TARGET)를 추가합니다. 이 단계는 서버가 대기 모드를 끝내고 읽기/쓰기 트랜잭션을 받아들이면 끝납니다. `--recovery-timeout` 옵션을 설정하면 지정한 시간(초) 안에 복구가 끝나지 않을 때 pg_createsubscriber가 종료합니다. 완료되면 포함된 구성 파일은 이후의 재시작에서 더 이상 로드되지 않도록 `pg_createsubscriber.conf.disabled`로 이름이 바뀝니다.

5.  대상 서버에서 지정한 각 데이터베이스마다 구독을 만듭니다. `--subscription` 옵션을 지정하지 않으면 구독의 이름 패턴은 "`pg_createsubscriber_%u_%x`"입니다(매개변수: 데이터베이스 `oid`, 임의의 `int`). 원본 서버에서 기존 데이터를 복사하지 않습니다. 복제 슬롯을 만들지 않습니다. 대신 이전 단계에서 만든 복제 슬롯을 사용합니다. 구독은 만들어지지만 아직 활성화되지 않습니다. 복제를 시작하기 전에 복제 진행 상황을 복제 시작점으로 설정해야 하기 때문입니다.

6.  복제 시작 위치 이전에 만들어져 복제된 발행물을 대상 서버에서 삭제합니다. 이 발행물은 구독자에서 쓸모가 없습니다.

7.  각 구독에 대해 복제 진행 상황을 복제 시작점으로 설정합니다. 대상 서버는 복구 과정을 시작하면 복제 시작점까지 따라잡습니다. 이는 각 구독의 초기 복제 위치로 사용할 정확한 LSN입니다. 구독이 만들어졌으므로 복제 원본 이름을 얻습니다. 복제 원본 이름과 복제 시작점을 [`pg_replication_origin_advance()`](functions-admin.md#PG-REPLICATION-ORIGIN-ADVANCE)에 사용하여 초기 복제 위치를 설정합니다.

8.  대상 서버에서 지정한 각 데이터베이스의 구독을 활성화합니다. 구독은 복제 시작점부터 트랜잭션을 적용하기 시작합니다.

9.  대기 서버가 [primary_slot_name](runtime-config-replication.md#GUC-PRIMARY-SLOT-NAME)을 사용하고 있었으면 이제부터 쓸모가 없으므로 삭제합니다.

10. 대기 서버에 [장애 조치 복제 슬롯](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION)이 있으면 더 이상 동기화할 수 없으므로 삭제합니다.

11. 대상 서버의 시스템 식별자를 갱신합니다. 시스템 식별자를 수정하기 위해 [pg_resetwal](app-pgresetwal.md)을 실행합니다. `pg_resetwal`의 요구 사항에 따라 대상 서버를 중지합니다.

## 예제

`foo`에 있는 물리적 복제본에서 데이터베이스 `hr`과 `finance`의 논리적 복제본을 만들려면 다음과 같이 합니다.

```bash
$ pg_createsubscriber -D /usr/local/pgsql/data -P "host=foo" -d hr -d finance
```

## 함께 보기

-   [pg_basebackup](app-pgbasebackup.md)
