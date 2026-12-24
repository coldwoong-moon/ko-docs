<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-wal.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.5. 미리 쓰기 로그 {#RUNTIME-CONFIG-WAL}

이 설정들을 조정하는 방법에 대한 추가 정보는 [28.5절](wal-configuration.md)을 참고하세요.

## 19.5.1. 설정 {#RUNTIME-CONFIG-WAL-SETTINGS}

<a id="GUC-WAL-LEVEL"></a>`wal_level` (`enum`)
:   `wal_level`은 WAL에 얼마나 많은 정보를 쓸지 결정합니다. 기본값은 `replica`이며, 대기 서버에서 읽기 전용 쿼리를 실행하는 것을 포함하여 WAL 아카이빙과 복제를 지원하기에 충분한 데이터를 씁니다. `minimal`은 충돌이나 즉시 종료에서 복구하는 데 필요한 정보를 제외한 모든 로깅을 제거합니다. 마지막으로 `logical`은 논리적 디코딩을 지원하는 데 필요한 정보를 추가합니다. 각 수준에는 그보다 낮은 모든 수준에서 기록하는 정보가 포함됩니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    `minimal` 수준은 WAL을 가장 적게 생성합니다. 영구 릴레이션을 생성하거나 다시 쓰는 트랜잭션에서는 해당 릴레이션의 행 정보를 기록하지 않습니다. 그러면 작업이 훨씬 빨라질 수 있습니다([14.4.7절](populate.md#POPULATE-PITR) 참고). 이 최적화를 시작하는 작업은 다음과 같습니다.

    -   `ALTER ... SET TABLESPACE`
    -   `CLUSTER`
    -   `CREATE TABLE`
    -   `REFRESH MATERIALIZED VIEW`(`CONCURRENTLY` 없이)
    -   `REINDEX`
    -   `TRUNCATE`

    하지만 minimal WAL에는 시점 복구에 필요한 정보가 충분하지 않으므로, 연속 아카이빙([archive_mode](#GUC-ARCHIVE-MODE))과 스트리밍 바이너리 복제를 활성화하려면 `replica` 이상을 사용해야 합니다. 사실 `max_wal_senders`가 0이 아니면 서버는 이 모드로 시작조차 하지 않습니다. `wal_level`을 `minimal`로 변경하면 이전의 베이스 백업을 시점 복구와 대기 서버에 사용할 수 없게 된다는 점에 유의하세요.

    `logical` 수준에서는 `replica`와 같은 정보에 더해, WAL에서 논리적 변경 집합을 추출하는 데 필요한 정보도 기록합니다. `logical` 수준을 사용하면 WAL의 양이 늘어나며, 특히 많은 테이블이 `REPLICA IDENTITY FULL`로 구성되어 있고 `UPDATE`와 `DELETE` 문을 많이 실행하는 경우에 그렇습니다.

    `wal_level`이 `replica`로 설정되어 있을 때, 유효 WAL 수준은 [논리적 복제 슬롯](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS)의 존재 여부에 따라 자동으로 변경될 수 있다는 점을 알아 두는 것이 중요합니다. 시스템은 첫 번째 논리적 복제 슬롯을 만들 때 유효 WAL 수준을 `logical`로 자동으로 높이고, 마지막 논리적 복제 슬롯을 삭제하거나 무효화할 때 다시 `replica`로 낮춥니다. 현재의 유효 WAL 수준은 [effective_wal_level](runtime-config-preset.md#GUC-EFFECTIVE-WAL-LEVEL) 매개변수로 모니터링할 수 있습니다.

    9.6 이전 릴리스에서는 이 매개변수에 `archive`와 `hot_standby` 값도 사용할 수 있었습니다. 이 값들은 여전히 받아들여지지만 `replica`로 매핑됩니다.

<a id="GUC-FSYNC"></a>`fsync` (`boolean`)
:   이 매개변수가 켜져 있으면 PostgreSQL 서버는 `fsync()` 시스템 호출이나 이에 해당하는 여러 방법([wal_sync_method](#GUC-WAL-SYNC-METHOD) 참고)을 실행하여 업데이트가 디스크에 물리적으로 기록되도록 합니다. 이렇게 하면 운영 체제나 하드웨어가 충돌한 후 데이터베이스 클러스터가 일관된 상태로 복구될 수 있습니다.

    `fsync`를 끄면 성능이 좋아지는 경우가 많지만, 정전이나 시스템 충돌이 발생했을 때 복구할 수 없는 데이터 손상이 생길 수 있습니다. 따라서 외부 데이터로 전체 데이터베이스를 쉽게 다시 만들 수 있는 경우에만 `fsync`를 끄는 것이 바람직합니다.

    `fsync`를 꺼도 안전한 상황의 예로는 백업 파일에서 새 데이터베이스 클러스터를 처음 로드하는 경우, 데이터 묶음을 처리한 후 데이터베이스를 버리고 다시 만들 데이터베이스 클러스터를 사용하는 경우, 자주 다시 만들고 장애 조치에 사용하지 않는 읽기 전용 데이터베이스 복제본의 경우가 있습니다. 고품질 하드웨어라는 것만으로는 `fsync`를 끌 충분한 근거가 되지 않습니다.

    `fsync`를 off에서 on으로 변경할 때 안정적으로 복구하려면 커널의 수정된 모든 버퍼를 영구 저장소로 강제로 내보내야 합니다. 클러스터가 종료된 동안 또는 `fsync`가 켜져 있는 동안 `initdb --sync-only` 실행, `sync` 실행, 파일 시스템 마운트 해제, 서버 재부팅 중 하나로 할 수 있습니다.

    많은 상황에서 중요하지 않은 트랜잭션에 대해 [synchronous_commit](#GUC-SYNCHRONOUS-COMMIT)을 끄면, 데이터 손상의 위험 없이 `fsync`를 끄는 것의 잠재적인 성능 이점을 상당 부분 얻을 수 있습니다.

    `fsync`는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 이 매개변수를 끈다면 [full_page_writes](#GUC-FULL-PAGE-WRITES)도 끄는 것을 고려하세요.

<a id="GUC-SYNCHRONOUS-COMMIT"></a>`synchronous_commit` (`enum`)
:   데이터베이스 서버가 클라이언트에 "성공"을 알리기 전에 WAL 처리가 얼마나 완료되어야 하는지 지정합니다. 유효한 값은 `remote_apply`, `on`(기본값), `remote_write`, `local`, `off`입니다.

    `synchronous_standby_names`가 비어 있으면 의미 있는 설정은 `on`과 `off`뿐이며, `remote_apply`, `remote_write`, `local`은 모두 `on`과 같은 로컬 동기화 수준을 제공합니다. `off`가 아닌 모든 모드의 로컬 동작은 WAL이 로컬에서 디스크로 플러시될 때까지 기다리는 것입니다. `off` 모드에서는 기다리지 않으므로, 클라이언트에 성공을 보고한 시점과 나중에 트랜잭션이 서버 충돌에도 안전하다고 보장되는 시점 사이에 지연이 있을 수 있습니다. (최대 지연은 [wal_writer_delay](#GUC-WAL-WRITER-DELAY)의 세 배입니다.) [fsync](#GUC-FSYNC)와 달리 이 매개변수를 `off`로 설정해도 데이터베이스가 일관성을 잃을 위험은 없습니다. 운영 체제나 데이터베이스가 충돌하면 커밋된 것으로 알려진 최근 트랜잭션 일부가 사라질 수 있지만, 데이터베이스 상태는 그 트랜잭션들이 깔끔하게 중단된 것과 똑같습니다. 따라서 트랜잭션의 영속성에 대한 정확한 확신보다 성능이 더 중요할 때 `synchronous_commit`을 끄는 것이 유용한 대안이 될 수 있습니다. 더 자세한 논의는 [28.4절](wal-async-commit.md)을 참고하세요.

    [synchronous_standby_names](runtime-config-replication.md#GUC-SYNCHRONOUS-STANDBY-NAMES)가 비어 있지 않으면 `synchronous_commit`은 트랜잭션 커밋이 해당 WAL 레코드가 대기 서버에서 처리될 때까지 기다릴지도 제어합니다.

    `remote_apply`로 설정하면, 현재 동기 대기 서버가 트랜잭션의 커밋 레코드를 받아 적용했다고 응답할 때까지 커밋이 기다립니다. 즉 대기 서버의 쿼리에서 트랜잭션이 보이게 되고 대기 서버의 영구 저장소에도 기록된 상태입니다. WAL 재생을 기다리므로 이전 설정들보다 커밋 지연이 훨씬 커집니다. `on`으로 설정하면, 현재 동기 대기 서버가 트랜잭션의 커밋 레코드를 받아 영구 저장소로 플러시했다고 응답할 때까지 커밋이 기다립니다. 이렇게 하면 주 서버와 모든 동기 대기 서버의 데이터베이스 저장소가 함께 손상되지 않는 한 트랜잭션이 사라지지 않습니다. `remote_write`로 설정하면, 현재 동기 대기 서버가 트랜잭션의 커밋 레코드를 받아 파일 시스템에 썼다고 응답할 때까지 커밋이 기다립니다. 이 설정은 PostgreSQL의 대기 서버 인스턴스가 충돌하는 경우에는 데이터 보존을 보장하지만, 대기 서버에서 운영 체제 수준의 충돌이 발생하는 경우에는 보장하지 않습니다. 데이터가 대기 서버의 영구 저장소에 도달했다고 볼 수 없기 때문입니다. `local` 설정은 커밋이 로컬에서 디스크로 플러시되기를 기다리게 하지만 복제는 기다리지 않습니다. 동기 복제를 사용할 때는 보통 바람직하지 않지만, 완전성을 위해 제공됩니다.

    이 매개변수는 언제든지 변경할 수 있으며, 어떤 트랜잭션의 동작은 커밋할 때 적용되는 설정에 따라 결정됩니다. 따라서 일부 트랜잭션은 동기적으로, 다른 트랜잭션은 비동기적으로 커밋하는 것이 가능하고 유용합니다. 예를 들어 기본값이 그 반대일 때 여러 문장으로 된 트랜잭션 하나를 비동기적으로 커밋하려면 트랜잭션 안에서 `SET LOCAL synchronous_commit TO OFF`를 실행합니다.

    [표 19.1](#SYNCHRONOUS-COMMIT-MATRIX)에 `synchronous_commit` 설정의 기능이 요약되어 있습니다.

    <a id="SYNCHRONOUS-COMMIT-MATRIX"></a>**표 19.1. synchronous_commit 모드**

    | synchronous_commit 설정 | 로컬 영속 커밋 | PG 충돌 후 대기 서버 영속 커밋 | OS 충돌 후 대기 서버 영속 커밋 | 대기 서버 쿼리 일관성 |
    | --- | --- | --- | --- | --- |
    | remote_apply | • | • | • | • |
    | on | • | • | • |  |
    | remote_write | • | • |  |  |
    | local | • |  |  |  |
    | off |  |  |  |  |

<a id="GUC-WAL-SYNC-METHOD"></a>`wal_sync_method` (`enum`)
:   WAL 업데이트를 디스크로 강제로 내보내는 데 사용하는 방법입니다. `fsync`가 꺼져 있으면 WAL 파일 업데이트를 강제로 내보내지 않으므로 이 설정은 의미가 없습니다. 가능한 값은 다음과 같습니다.

    -   `open_datasync`(`open()` 옵션 `O_DSYNC`로 WAL 파일 쓰기)

    -   `fdatasync`(커밋할 때마다 `fdatasync()` 호출)

    -   `fsync`(커밋할 때마다 `fsync()` 호출)

    -   `fsync_writethrough`(커밋할 때마다 `fsync()`를 호출하고, 디스크 쓰기 캐시를 강제로 통과하여 기록)

    -   `open_sync`(`open()` 옵션 `O_SYNC`로 WAL 파일 쓰기)

    모든 플랫폼에서 이 선택지를 모두 사용할 수 있는 것은 아닙니다. 기본값은 위 목록에서 플랫폼이 지원하는 첫 번째 방법이며, 예외적으로 Linux와 FreeBSD에서는 `fdatasync`가 기본값입니다. 기본값이 반드시 이상적인 것은 아닙니다. 충돌에 안전한 구성을 만들거나 최적의 성능을 얻으려면 이 설정이나 시스템 구성의 다른 측면을 변경해야 할 수 있습니다. 이런 측면은 [28.1절](wal-reliability.md)에서 설명합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-FULL-PAGE-WRITES"></a>`full_page_writes` (`boolean`)
:   이 매개변수가 켜져 있으면 PostgreSQL 서버는 체크포인트 후 각 디스크 페이지를 처음 수정할 때 해당 페이지의 전체 내용을 WAL에 씁니다. 운영 체제가 충돌할 때 진행 중이던 페이지 쓰기가 일부만 완료되어, 디스크상의 페이지에 이전 데이터와 새 데이터가 섞일 수 있기 때문에 필요합니다. 일반적으로 WAL에 저장되는 행 수준 변경 데이터만으로는 충돌 후 복구할 때 이런 페이지를 완전히 복원하기에 충분하지 않습니다. 전체 페이지 이미지를 저장하면 페이지를 올바르게 복원할 수 있다고 보장되지만, 그 대가로 WAL에 써야 하는 데이터의 양이 늘어납니다. (WAL 재생은 항상 체크포인트에서 시작하므로, 체크포인트 후 각 페이지를 처음 변경할 때만 이렇게 하면 충분합니다. 따라서 전체 페이지 쓰기의 비용을 줄이는 한 가지 방법은 체크포인트 간격 매개변수를 늘리는 것입니다.)

    이 매개변수를 끄면 일반적인 작업이 빨라지지만, 시스템 장애가 발생한 후 복구할 수 없는 데이터 손상이나 드러나지 않는 데이터 손상이 생길 수 있습니다. 위험은 `fsync`를 끄는 것과 비슷하지만 더 작으며, 그 매개변수에 대해 권장한 것과 같은 상황에서만 꺼야 합니다.

    이 매개변수를 꺼도 시점 복구(PITR)를 위한 WAL 아카이빙 사용에는 영향이 없습니다([25.3절](continuous-archiving.md) 참고).

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `on`입니다.

<a id="GUC-WAL-LOG-HINTS"></a>`wal_log_hints` (`boolean`)
:   이 매개변수가 `on`이면 PostgreSQL 서버는 체크포인트 후 각 디스크 페이지를 처음 수정할 때 해당 페이지의 전체 내용을 WAL에 쓰며, 이른바 힌트 비트의 중요하지 않은 수정에 대해서도 그렇게 합니다.

    데이터 체크섬이 활성화되어 있으면 힌트 비트 업데이트는 항상 WAL에 기록되며 이 설정은 무시됩니다. 이 설정을 사용하여 데이터베이스에서 데이터 체크섬을 활성화하면 추가 WAL 로깅이 얼마나 발생할지 테스트할 수 있습니다.

    이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 기본값은 `off`입니다.

<a id="GUC-WAL-COMPRESSION"></a>`wal_compression` (`enum`)
:   이 매개변수는 지정한 압축 방법을 사용한 WAL 압축을 활성화합니다. 활성화하면 PostgreSQL 서버는 WAL에 쓰는 전체 페이지 이미지를 압축합니다(예: [full_page_writes](#GUC-FULL-PAGE-WRITES)가 켜져 있을 때, 베이스 백업 중 등). 압축된 페이지 이미지는 WAL을 재생할 때 압축이 해제됩니다. 지원되는 방법은 `off`, `on`, `zstd`(PostgreSQL이 `--with-zstd`로 컴파일된 경우), `lz4`(PostgreSQL이 `--with-lz4`로 컴파일된 경우), `pglz`입니다. 값 `on`은 `zstd`, `lz4`, `pglz` 중 사용할 수 있는 첫 번째 것을 선택합니다. 기본값은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    압축을 활성화하면 복구할 수 없는 데이터 손상의 위험을 높이지 않고 WAL의 양을 줄일 수 있지만, WAL 로깅 중의 압축과 WAL 재생 중의 압축 해제에 추가 CPU를 사용합니다.

<a id="GUC-WAL-INIT-ZERO"></a>`wal_init_zero` (`boolean`)
:   `on`(기본값)으로 설정하면 새 WAL 파일을 0으로 채웁니다. 일부 파일 시스템에서는 이렇게 하면 WAL 레코드를 써야 하기 전에 공간이 할당되는 것이 보장됩니다. 하지만 *COW(Copy-On-Write)* 파일 시스템은 이 기법의 이점을 얻지 못할 수 있으므로, 불필요한 작업을 건너뛰는 옵션이 제공됩니다. `off`로 설정하면 파일이 예상 크기를 갖도록 파일을 만들 때 마지막 바이트만 씁니다.

<a id="GUC-WAL-RECYCLE"></a>`wal_recycle` (`boolean`)
:   `on`(기본값)으로 설정하면 WAL 파일의 이름을 바꾸어 재활용하므로 새 파일을 만들 필요가 없습니다. COW 파일 시스템에서는 새로 만드는 것이 더 빠를 수 있으므로, 이 동작을 비활성화하는 옵션이 제공됩니다.

<a id="GUC-WAL-BUFFERS"></a>`wal_buffers` (`integer`)
:   아직 디스크에 쓰지 않은 WAL 데이터에 사용하는 공유 메모리의 양입니다. 기본 설정인 -1은 [shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS)의 1/32(약 3%)에 해당하는 크기를 선택하지만, `64kB`보다 작거나 WAL 세그먼트 하나의 크기(일반적으로 `16MB`)보다 크지 않습니다. 자동 선택이 너무 크거나 작으면 이 값을 수동으로 설정할 수 있지만, `32kB`보다 작은 양수 값은 모두 `32kB`로 취급합니다. 단위 없이 값을 지정하면 WAL 블록, 즉 `XLOG_BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    WAL 버퍼의 내용은 트랜잭션이 커밋될 때마다 디스크에 기록되므로, 지나치게 큰 값이 큰 이점을 줄 가능성은 낮습니다. 하지만 많은 클라이언트가 한꺼번에 커밋하는 바쁜 서버에서는 이 값을 최소 몇 메가바이트로 설정하면 쓰기 성능이 향상될 수 있습니다. 기본 설정인 -1이 선택하는 자동 조정은 대부분의 경우 합리적인 결과를 냅니다.

<a id="GUC-WAL-WRITER-DELAY"></a>`wal_writer_delay` (`integer`)
:   WAL 라이터가 WAL을 얼마나 자주 플러시할지 시간 기준으로 지정합니다. WAL을 플러시한 후 라이터는 비동기적으로 커밋하는 트랜잭션이 더 일찍 깨우지 않는 한 `wal_writer_delay` 동안 대기합니다. 마지막 플러시가 `wal_writer_delay` 이내에 일어났고 그 이후 생성된 WAL이 `wal_writer_flush_after`보다 적으면, WAL은 운영 체제에 쓰기만 하고 디스크로 플러시하지 않습니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 200밀리초(`200ms`)입니다. 일부 시스템에서는 대기 지연의 실질적인 분해능이 10밀리초이므로, `wal_writer_delay`를 10의 배수가 아닌 값으로 설정하면 그다음으로 큰 10의 배수로 설정한 것과 결과가 같을 수 있다는 점에 유의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-WAL-WRITER-FLUSH-AFTER"></a>`wal_writer_flush_after` (`integer`)
:   WAL 라이터가 WAL을 얼마나 자주 플러시할지 양 기준으로 지정합니다. 마지막 플러시가 `wal_writer_delay` 이내에 일어났고 그 이후 생성된 WAL이 `wal_writer_flush_after`보다 적으면, WAL은 운영 체제에 쓰기만 하고 디스크로 플러시하지 않습니다. `wal_writer_flush_after`를 `0`으로 설정하면 WAL 데이터를 항상 즉시 플러시합니다. 단위 없이 값을 지정하면 WAL 블록, 즉 `XLOG_BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 기본값은 `1MB`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-WAL-SKIP-THRESHOLD"></a>`wal_skip_threshold` (`integer`)
:   `wal_level`이 `minimal`이고 트랜잭션이 영구 릴레이션을 생성하거나 다시 쓴 후 커밋할 때, 이 설정은 새 데이터를 영속화하는 방법을 결정합니다. 데이터가 이 설정보다 작으면 WAL 로그에 쓰고, 그렇지 않으면 영향을 받는 파일에 fsync를 사용합니다. 저장소의 특성에 따라, 이런 커밋이 동시 트랜잭션을 느리게 한다면 이 값을 높이거나 낮추는 것이 도움이 될 수 있습니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 2메가바이트(`2MB`)입니다.

<a id="GUC-COMMIT-DELAY"></a>`commit_delay` (`integer`)
:   `commit_delay`를 설정하면 WAL 플러시를 시작하기 전에 시간 지연이 추가됩니다. 시스템 부하가 충분히 높아 주어진 간격 안에 다른 트랜잭션도 커밋할 준비가 된다면, 더 많은 트랜잭션을 한 번의 WAL 플러시로 커밋할 수 있어 그룹 커밋 처리량이 향상될 수 있습니다. 하지만 WAL 플러시마다 최대 `commit_delay`만큼 지연 시간도 늘어납니다. 커밋할 준비가 된 다른 트랜잭션이 없으면 지연은 낭비일 뿐이므로, 플러시를 시작하려고 할 때 다른 활성 트랜잭션이 최소 `commit_siblings`개 있는 경우에만 지연을 수행합니다. 또한 `fsync`가 비활성화되어 있으면 지연을 수행하지 않습니다. 단위 없이 값을 지정하면 마이크로초로 간주합니다. `commit_delay`의 기본값은 0(지연 없음)입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    9.3 이전의 PostgreSQL 릴리스에서는 `commit_delay`가 다르게 동작했고 효과가 훨씬 적었습니다. 모든 WAL 플러시가 아니라 커밋에만 영향을 주었고, WAL 플러시가 더 일찍 완료되어도 구성된 지연 시간 전체를 기다렸습니다. PostgreSQL 9.3부터는 플러시할 준비가 된 첫 번째 프로세스가 구성된 간격 동안 기다리고, 이후의 프로세스는 리더가 플러시 작업을 완료할 때까지만 기다립니다.

<a id="GUC-COMMIT-SIBLINGS"></a>`commit_siblings` (`integer`)
:   `commit_delay` 지연을 수행하기 전에 요구되는, 동시에 열려 있는 트랜잭션의 최소 수입니다. 값이 클수록 지연 간격 동안 최소한 하나의 다른 트랜잭션이 커밋할 준비가 될 가능성이 커집니다. 기본값은 트랜잭션 5개입니다.

## 19.5.2. 체크포인트 {#RUNTIME-CONFIG-WAL-CHECKPOINTS}

<a id="GUC-CHECKPOINT-TIMEOUT"></a>`checkpoint_timeout` (`integer`)
:   자동 WAL 체크포인트 사이의 최대 시간입니다. 단위 없이 값을 지정하면 초로 간주합니다. 유효한 범위는 30초부터 하루까지입니다. 기본값은 5분(`5min`)입니다. 이 매개변수를 늘리면 충돌 복구에 필요한 시간이 늘어날 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-CHECKPOINT-COMPLETION-TARGET"></a>`checkpoint_completion_target` (`floating point`)
:   체크포인트 완료 목표를 체크포인트 사이의 전체 시간에 대한 비율로 지정합니다. 기본값은 0.9이며, 사용 가능한 간격의 거의 전부에 걸쳐 체크포인트를 분산시켜 상당히 일정한 I/O 부하를 제공하면서 체크포인트 완료 오버헤드를 위한 시간도 남겨 둡니다. 이 매개변수를 줄이면 체크포인트가 더 빨리 완료되므로 권장하지 않습니다. 그러면 체크포인트 동안 I/O 비율이 높아지고, 이어서 체크포인트 완료와 다음 예정된 체크포인트 사이에 I/O가 적은 기간이 생깁니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-CHECKPOINT-FLUSH-AFTER"></a>`checkpoint_flush_after` (`integer`)
:   체크포인트를 수행하는 동안 이 양을 초과하여 데이터를 쓸 때마다, OS가 이 쓰기를 기반 저장소로 내보내도록 강제하려고 시도합니다. 이렇게 하면 커널 페이지 캐시의 더티 데이터 양이 제한되어, 체크포인트 끝에서 `fsync`가 실행될 때나 OS가 백그라운드에서 데이터를 더 큰 묶음으로 다시 쓸 때 멈춤이 발생할 가능성이 줄어듭니다. 그 결과 트랜잭션 지연 시간이 크게 줄어드는 경우가 많지만, 특히 워크로드가 [shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS)보다 크고 OS의 페이지 캐시보다 작은 경우처럼 성능이 저하될 수 있는 경우도 있습니다. 일부 플랫폼에서는 이 설정이 효과가 없을 수 있습니다. 단위 없이 값을 지정하면 블록, 즉 `BLCKSZ` 바이트(일반적으로 8kB)로 간주합니다. 유효한 범위는 강제 쓰기를 비활성화하는 `0`부터 `2MB`까지입니다. 기본값은 Linux에서는 `256kB`이고 그 외에서는 `0`입니다. (`BLCKSZ`가 8kB가 아니면 기본값과 최댓값은 그에 비례하여 조정됩니다.) 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-CHECKPOINT-WARNING"></a>`checkpoint_warning` (`integer`)
:   WAL 세그먼트 파일이 채워져 발생한 체크포인트가 이 시간보다 짧은 간격으로 일어나면 서버 로그에 메시지를 씁니다(이는 `max_wal_size`를 높여야 함을 시사합니다). 단위 없이 값을 지정하면 초로 간주합니다. 기본값은 30초(`30s`)입니다. 0은 경고를 비활성화합니다. `checkpoint_timeout`이 `checkpoint_warning`보다 작으면 경고를 생성하지 않습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-MAX-WAL-SIZE"></a>`max_wal_size` (`integer`)
:   자동 체크포인트 사이에 WAL이 커질 수 있는 최대 크기입니다. 이는 소프트 제한이며, 부하가 심하거나, `archive_command` 또는 `archive_library`가 실패하거나, `wal_keep_size` 설정이 높은 것 같은 특수한 상황에서는 WAL 크기가 `max_wal_size`를 초과할 수 있습니다. 단위 없이 값을 지정하면 메가바이트로 간주합니다. 기본값은 1GB입니다. 이 매개변수를 늘리면 충돌 복구에 필요한 시간이 늘어날 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-MIN-WAL-SIZE"></a>`min_wal_size` (`integer`)
:   WAL 디스크 사용량이 이 설정보다 낮게 유지되는 한, 체크포인트에서 오래된 WAL 파일을 제거하지 않고 항상 나중에 사용하도록 재활용합니다. 대규모 배치 작업을 실행할 때처럼 WAL 사용량이 급증하는 경우를 처리하기에 충분한 WAL 공간이 예약되도록 하는 데 사용할 수 있습니다. 단위 없이 값을 지정하면 메가바이트로 간주합니다. 기본값은 80MB입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

## 19.5.3. 아카이빙 {#RUNTIME-CONFIG-WAL-ARCHIVING}

<a id="GUC-ARCHIVE-MODE"></a>`archive_mode` (`enum`)
:   `archive_mode`를 활성화하면, [archive_command](#GUC-ARCHIVE-COMMAND) 또는 [archive_library](#GUC-ARCHIVE-LIBRARY)를 설정하여 완료된 WAL 세그먼트를 아카이브 저장소로 보냅니다. 비활성화하는 `off` 외에 `on`과 `always` 두 가지 모드가 있습니다. 정상적으로 작동하는 동안에는 두 모드 사이에 차이가 없지만, `always`로 설정하면 아카이브 복구나 대기 모드 중에도 WAL 아카이버가 활성화됩니다. `always` 모드에서는 아카이브에서 복원했거나 스트리밍 물리적 복제로 스트리밍된 모든 파일이 (다시) 아카이빙됩니다. 자세한 내용은 [26.2.10절](warm-standby.md#CONTINUOUS-ARCHIVING-IN-STANDBY)을 참고하세요.

    `archive_mode`는 `archive_command` 및 `archive_library`와 별개의 설정이므로, 아카이빙 모드를 벗어나지 않고 `archive_command`와 `archive_library`를 변경할 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. `wal_level`이 `minimal`로 설정되어 있으면 `archive_mode`를 활성화할 수 없습니다.

<a id="GUC-ARCHIVE-COMMAND"></a>`archive_command` (`string`)
:   완료된 WAL 파일 세그먼트를 아카이빙하기 위해 실행할 로컬 셸 명령입니다. 문자열의 `%p`는 아카이빙할 파일의 경로 이름으로 바뀌고, `%f`는 파일 이름만으로 바뀝니다. (경로 이름은 서버의 작업 디렉터리, 즉 클러스터의 데이터 디렉터리를 기준으로 한 상대 경로입니다.) 명령에 실제 `%` 문자를 넣으려면 `%%`를 사용하세요. 명령은 성공한 경우에만 종료 상태 0을 반환하는 것이 중요합니다. 자세한 내용은 [25.3.1절](continuous-archiving.md#BACKUP-ARCHIVING-WAL)을 참고하세요.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 이 매개변수는 서버를 시작할 때 `archive_mode`가 활성화되어 있고 `archive_library`가 빈 문자열로 설정된 경우에만 사용됩니다. `archive_command`와 `archive_library`를 모두 설정하면 오류가 발생합니다. `archive_mode`가 활성화되어 있는 동안 `archive_command`가 빈 문자열(기본값)이면(그리고 `archive_library`가 빈 문자열로 설정되어 있으면), WAL 아카이빙은 일시적으로 비활성화되지만 서버는 곧 명령이 제공될 것으로 예상하고 WAL 세그먼트 파일을 계속 쌓아 둡니다. `archive_command`를 참을 반환하는 것 외에 아무것도 하지 않는 명령, 예를 들어 `/bin/true`(Windows에서는 `REM`)로 설정하면 사실상 아카이빙이 비활성화되지만, 아카이브 복구에 필요한 WAL 파일의 연속도 끊어지므로 특수한 상황에서만 사용해야 합니다.

<a id="GUC-ARCHIVE-LIBRARY"></a>`archive_library` (`string`)
:   완료된 WAL 파일 세그먼트를 아카이빙하는 데 사용할 라이브러리입니다. 빈 문자열(기본값)로 설정하면 셸을 통한 아카이빙이 활성화되어 [archive_command](#GUC-ARCHIVE-COMMAND)를 사용합니다. `archive_command`와 `archive_library`를 모두 설정하면 오류가 발생합니다. 그 외의 경우에는 지정한 공유 라이브러리를 아카이빙에 사용합니다. 이 매개변수가 변경되면 postmaster가 WAL 아카이버 프로세스를 다시 시작합니다. 자세한 내용은 [25.3.1절](continuous-archiving.md#BACKUP-ARCHIVING-WAL)과 [49장](https://www.postgresql.org/docs/19/archive-modules.html)을 참고하세요.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-ARCHIVE-TIMEOUT"></a>`archive_timeout` (`integer`)
:   [archive_command](#GUC-ARCHIVE-COMMAND) 또는 [archive_library](#GUC-ARCHIVE-LIBRARY)는 완료된 WAL 세그먼트에 대해서만 호출됩니다. 따라서 서버가 WAL 트래픽을 거의 생성하지 않거나 그런 한가한 기간이 있다면, 트랜잭션이 완료된 후 아카이브 저장소에 안전하게 기록되기까지 오래 지연될 수 있습니다. 아카이빙되지 않은 데이터가 얼마나 오래될 수 있는지 제한하려면, `archive_timeout`을 설정하여 서버가 주기적으로 새 WAL 세그먼트 파일로 전환하도록 강제할 수 있습니다. 이 매개변수가 0보다 크면, 마지막 세그먼트 파일 전환 이후 이 시간이 경과하고 체크포인트 하나를 포함하여 데이터베이스 활동이 있었던 경우 서버가 새 세그먼트 파일로 전환합니다(데이터베이스 활동이 없으면 체크포인트는 건너뜁니다). 강제 전환으로 일찍 닫힌 아카이빙된 파일도 완전히 채워진 파일과 길이가 같다는 점에 유의하세요. 따라서 `archive_timeout`을 아주 짧게 하는 것은 현명하지 않습니다. 아카이브 저장소가 비대해지기 때문입니다. `archive_timeout`을 1분 정도로 설정하는 것이 보통 합리적입니다. 이보다 더 빨리 주 서버에서 데이터를 복사해 내고 싶다면 아카이빙 대신 스트리밍 물리적 복제를 사용하는 것을 고려해야 합니다. 단위 없이 값을 지정하면 초로 간주합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

## 19.5.4. 복구 {#RUNTIME-CONFIG-WAL-RECOVERY}

이 절에서는 복구 전반에 적용되는 설정을 설명하며, 이 설정들은 충돌 복구, 스트리밍 물리적 복제, 아카이브 기반 복제에 영향을 줍니다.

<a id="GUC-RECOVERY-PREFETCH"></a>`recovery_prefetch` (`enum`)
:   복구 중에 WAL에서 참조되지만 아직 버퍼 풀에 없는 블록을 프리페치하려고 시도할지 지정합니다. 유효한 값은 `off`, `on`, `try`(기본값)입니다. `try` 설정은 운영 체제가 미리 읽기 조언을 지원하는 경우에만 프리페치를 활성화합니다.

    곧 필요할 블록을 프리페치하면 일부 워크로드에서 복구 중 I/O 대기 시간을 줄일 수 있습니다. 프리페치 활동을 제한하는 [wal_decode_buffer_size](#GUC-WAL-DECODE-BUFFER-SIZE)와 [maintenance_io_concurrency](runtime-config-resource.md#GUC-MAINTENANCE-IO-CONCURRENCY) 설정도 참고하세요.

<a id="GUC-WAL-DECODE-BUFFER-SIZE"></a>`wal_decode_buffer_size` (`integer`)
:   프리페치할 블록을 찾기 위해 서버가 WAL에서 얼마나 앞까지 볼 수 있는지에 대한 제한입니다. 단위 없이 값을 지정하면 바이트로 간주합니다. 기본값은 512kB입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.5.5. 아카이브 복구 {#RUNTIME-CONFIG-WAL-ARCHIVE-RECOVERY}

이 절에서는 복구가 진행되는 동안에만 적용되는 설정을 설명합니다. 이후에 수행하려는 복구에 대해서는 다시 설정해야 합니다.

"복구"에는 서버를 대기 서버로 사용하는 것과 대상을 지정한 복구를 실행하는 것이 포함됩니다. 일반적으로 대기 모드는 고가용성과 읽기 확장성을 제공하는 데 사용하고, 대상을 지정한 복구는 데이터 손실에서 복구하는 데 사용합니다.

서버를 대기 모드로 시작하려면 데이터 디렉터리에 `standby.signal` 파일을 만드세요. 서버는 복구에 들어가며, 아카이빙된 WAL의 끝에 도달해도 복구를 중지하지 않고 `primary_conninfo` 설정에 지정된 송신 서버에 연결하거나 `restore_command`로 새 WAL 세그먼트를 가져와 복구를 계속하려고 시도합니다. 이 모드에서는 이 절과 [19.6.3절](runtime-config-replication.md#RUNTIME-CONFIG-REPLICATION-STANDBY)의 매개변수가 중요합니다. [19.5.6절](#RUNTIME-CONFIG-WAL-RECOVERY-TARGET)의 매개변수도 적용되지만 이 모드에서는 일반적으로 유용하지 않습니다.

서버를 대상을 지정한 복구 모드로 시작하려면 데이터 디렉터리에 `recovery.signal` 파일을 만드세요. `standby.signal`과 `recovery.signal` 파일을 모두 만들면 대기 모드가 우선합니다. 대상을 지정한 복구 모드는 아카이빙된 WAL이 완전히 재생되거나 `recovery_target`에 도달하면 끝납니다. 이 모드에서는 이 절과 [19.5.6절](#RUNTIME-CONFIG-WAL-RECOVERY-TARGET)의 매개변수를 모두 사용합니다.

<a id="GUC-RESTORE-COMMAND"></a>`restore_command` (`string`)
:   WAL 파일 시리즈에서 아카이빙된 세그먼트를 가져오기 위해 실행할 로컬 셸 명령입니다. 이 매개변수는 아카이브 복구에는 필수이지만 스트리밍 물리적 복제에는 선택 사항입니다. 문자열의 `%f`는 아카이브에서 가져올 파일의 이름으로 바뀌고, `%p`는 서버에서 복사할 대상 경로 이름으로 바뀝니다. (경로 이름은 현재 작업 디렉터리, 즉 클러스터의 데이터 디렉터리를 기준으로 한 상대 경로입니다.) `%r`은 마지막으로 유효한 재시작 지점이 담긴 파일의 이름으로 바뀝니다. 이는 복원을 다시 시작할 수 있도록 보관해야 하는 가장 오래된 파일이므로, 이 정보를 사용하여 현재 복원에서 다시 시작하는 데 필요한 최소한으로 아카이브를 잘라 낼 수 있습니다. `%r`은 일반적으로 웜 스탠바이 구성에서만 사용합니다([26.2절](warm-standby.md) 참고). 실제 `%` 문자를 넣으려면 `%%`를 쓰세요.

    명령은 성공한 경우에만 종료 상태 0을 반환하는 것이 중요합니다. 이 명령은 아카이브에 없는 파일 이름을 요청*받게 되며*, 그런 요청을 받으면 0이 아닌 값을 반환해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    restore_command = 'cp "/mnt/server/archivedir/%f" "%p"'
    restore_command = 'copy "C:\\server\\archivedir\\%f" "%p"'  # Windows
    ```

    예외적으로, 명령이 시그널(데이터베이스 서버 종료 과정에서 사용하는 SIGTERM은 제외)이나 셸 오류(예: 명령을 찾을 수 없음)로 종료되면 복구가 중단되고 서버가 시작되지 않습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-ARCHIVE-CLEANUP-COMMAND"></a>`archive_cleanup_command` (`string`)
:   이 선택적 매개변수는 모든 재시작 지점에서 실행할 셸 명령을 지정합니다. `archive_cleanup_command`의 목적은 대기 서버에 더 이상 필요하지 않은 오래된 아카이빙된 WAL 파일을 정리하는 메커니즘을 제공하는 것입니다. `%r`은 마지막으로 유효한 재시작 지점이 담긴 파일의 이름으로 바뀝니다. 이는 복원을 다시 시작할 수 있도록 *보관해야* 하는 가장 오래된 파일이므로, `%r`보다 앞선 모든 파일은 안전하게 제거할 수 있습니다. 이 정보를 사용하여 현재 복원에서 다시 시작하는 데 필요한 최소한으로 아카이브를 잘라 낼 수 있습니다. 단일 대기 서버 구성에서는 `archive_cleanup_command`에 [pg_archivecleanup](pgarchivecleanup.md) 모듈을 자주 사용합니다. 예를 들면 다음과 같습니다.

    ```text
    archive_cleanup_command = 'pg_archivecleanup /mnt/server/archivedir "%r"'
    ```

    하지만 여러 대기 서버가 같은 아카이브 디렉터리에서 복원하고 있다면, 어느 서버에도 더 이상 필요하지 않을 때까지 WAL 파일을 삭제하지 않도록 해야 한다는 점에 유의하세요. `archive_cleanup_command`는 일반적으로 웜 스탠바이 구성에서 사용합니다([26.2절](warm-standby.md) 참고). 명령에 실제 `%` 문자를 넣으려면 `%%`를 쓰세요.

    명령이 0이 아닌 종료 상태를 반환하면 경고 로그 메시지를 씁니다. 예외적으로, 명령이 시그널이나 셸 오류(예: 명령을 찾을 수 없음)로 종료되면 치명적인 오류가 발생합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-RECOVERY-END-COMMAND"></a>`recovery_end_command` (`string`)
:   이 매개변수는 복구가 끝날 때 한 번만 실행할 셸 명령을 지정합니다. 이 매개변수는 선택 사항입니다. `recovery_end_command`의 목적은 복제나 복구 후에 정리하는 메커니즘을 제공하는 것입니다. [archive_cleanup_command](#GUC-ARCHIVE-CLEANUP-COMMAND)와 마찬가지로 `%r`은 마지막으로 유효한 재시작 지점이 담긴 파일의 이름으로 바뀝니다.

    명령이 0이 아닌 종료 상태를 반환하면 경고 로그 메시지를 쓰고, 데이터베이스는 그래도 시작을 계속합니다. 예외적으로, 명령이 시그널이나 셸 오류(예: 명령을 찾을 수 없음)로 종료되면 데이터베이스는 시작을 계속하지 않습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

## 19.5.6. 복구 대상 {#RUNTIME-CONFIG-WAL-RECOVERY-TARGET}

기본적으로 복구는 WAL 로그의 끝까지 수행됩니다. 다음 매개변수를 사용하여 더 이른 중지 지점을 지정할 수 있습니다. `recovery_target`, `recovery_target_lsn`, `recovery_target_name`, `recovery_target_time`, `recovery_target_xid` 중 최대 하나만 사용할 수 있으며, 구성 파일에 둘 이상을 지정하면 오류가 발생합니다. 이 매개변수들은 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-RECOVERY-TARGET"></a>`recovery_target = 'immediate'`
:   이 매개변수는 일관된 상태에 도달하는 즉시, 즉 가능한 한 빨리 복구를 끝내도록 지정합니다. 온라인 백업에서 복원할 때 이는 백업이 끝난 지점을 의미합니다.

    기술적으로는 문자열 매개변수이지만, 현재 허용되는 값은 `'immediate'`뿐입니다.

<a id="GUC-RECOVERY-TARGET-NAME"></a>`recovery_target_name` (`string`)
:   이 매개변수는 복구를 진행할 이름 있는 복원 지점(`pg_create_restore_point()`로 생성)을 지정합니다.

<a id="GUC-RECOVERY-TARGET-TIME"></a>`recovery_target_time` (`timestamp`)
:   이 매개변수는 복구를 진행할 타임스탬프를 지정합니다. 정확한 중지 지점은 [recovery_target_inclusive](#GUC-RECOVERY-TARGET-INCLUSIVE)의 영향도 받습니다.

    이 매개변수의 값은 `timestamp with time zone` 데이터 타입이 받아들이는 것과 같은 형식의 타임스탬프입니다. 단, (구성 파일의 앞부분에서 [timezone_abbreviations](runtime-config-client.md#GUC-TIMEZONE-ABBREVIATIONS) 변수를 설정하지 않았다면) 시간대 약어는 사용할 수 없습니다. UTC로부터의 숫자 오프셋을 사용하는 것이 좋으며, `EEST`가 아니라 `Europe/Helsinki`처럼 전체 시간대 이름을 쓸 수도 있습니다.

<a id="GUC-RECOVERY-TARGET-XID"></a>`recovery_target_xid` (`string`)
:   이 매개변수는 복구를 진행할 트랜잭션 ID를 지정합니다. 트랜잭션 ID는 트랜잭션이 시작될 때 순차적으로 할당되지만, 트랜잭션은 다른 숫자 순서로 완료될 수 있다는 점을 염두에 두세요. 복구되는 트랜잭션은 지정한 트랜잭션보다 먼저 커밋된 것(그리고 선택적으로 지정한 트랜잭션 포함)입니다. 정확한 중지 지점은 [recovery_target_inclusive](#GUC-RECOVERY-TARGET-INCLUSIVE)의 영향도 받습니다.

    값은 32비트 트랜잭션 ID로 지정하거나, `pg_current_xact_id()`가 반환하는 값처럼 64비트 트랜잭션 ID(에포크와 32비트 ID로 구성)로 지정할 수 있습니다. 64비트 트랜잭션 ID를 제공하면 32비트 트랜잭션 ID 부분만 복구 대상으로 사용합니다. 예를 들어 값 4294968296(에포크 1)과 8589935592(에포크 2)는 모두 같은 32비트 트랜잭션 ID인 1000을 가리킵니다.

    유효한 트랜잭션 ID(32비트 부분)는 3 이상이어야 합니다.

<a id="GUC-RECOVERY-TARGET-LSN"></a>`recovery_target_lsn` (`pg_lsn`)
:   이 매개변수는 복구를 진행할 미리 쓰기 로그 위치의 LSN을 지정합니다. 정확한 중지 지점은 [recovery_target_inclusive](#GUC-RECOVERY-TARGET-INCLUSIVE)의 영향도 받습니다. 이 매개변수는 시스템 데이터 타입 [`pg_lsn`](datatype-pg-lsn.md)을 사용하여 구문 분석됩니다.

다음 옵션은 복구 대상을 더 자세히 지정하며, 대상에 도달했을 때 일어나는 일에 영향을 줍니다.

<a id="GUC-RECOVERY-TARGET-INCLUSIVE"></a>`recovery_target_inclusive` (`boolean`)
:   지정한 복구 대상 바로 뒤에서 중지할지(`on`), 복구 대상 바로 앞에서 중지할지(`off`) 지정합니다. [recovery_target_lsn](#GUC-RECOVERY-TARGET-LSN), [recovery_target_time](#GUC-RECOVERY-TARGET-TIME), [recovery_target_xid](#GUC-RECOVERY-TARGET-XID)를 지정한 경우에 적용됩니다. 이 설정은 각각 대상 WAL 위치(LSN), 커밋 시각, 트랜잭션 ID와 정확히 일치하는 트랜잭션을 복구에 포함할지 제어합니다. 기본값은 `on`입니다.

<a id="GUC-RECOVERY-TARGET-TIMELINE"></a>`recovery_target_timeline` (`string`)
:   특정 타임라인으로 복구하도록 지정합니다. 값은 숫자 타임라인 ID이거나 특수 값일 수 있습니다. 값 `current`는 베이스 백업을 만들 때의 현재 타임라인과 같은 타임라인을 따라 복구합니다. 값 `latest`는 아카이브에서 찾은 최신 타임라인으로 복구하며, 대기 서버에서 유용합니다. 기본값은 `latest`입니다.

    타임라인 ID를 16진수로 지정하려면(예: WAL 파일 이름이나 이력 파일에서 추출한 경우) 앞에 `0x`를 붙이세요. 예를 들어 WAL 파일 이름이 `00000011000000A10000004F`이면 타임라인 ID는 `0x11`(10진수로 17)입니다.

    보통 이 매개변수는 시점 복구 후에 도달한 상태로 되돌아가야 하는 복잡한 재복구 상황에서만 설정하면 됩니다. 이에 대한 논의는 [25.3.6절](continuous-archiving.md#BACKUP-TIMELINES)을 참고하세요.

<a id="GUC-RECOVERY-TARGET-ACTION"></a>`recovery_target_action` (`enum`)
:   복구 대상에 도달했을 때 서버가 취할 동작을 지정합니다. 기본값은 `pause`이며, 복구가 일시 중지된다는 뜻입니다. `promote`는 복구 프로세스가 끝나고 서버가 연결을 받기 시작한다는 뜻입니다. 마지막으로 `shutdown`은 복구 대상에 도달한 후 서버를 중지합니다.

    `pause` 설정의 의도된 용도는 데이터베이스에 쿼리를 실행하여 이 복구 대상이 가장 바람직한 복구 지점인지 확인할 수 있게 하는 것입니다. 일시 중지된 상태는 `pg_wal_replay_resume()`([표 9.100](functions-admin.md#FUNCTIONS-RECOVERY-CONTROL-TABLE) 참고)을 사용하여 재개할 수 있으며, 그러면 복구가 끝납니다. 이 복구 대상이 원하는 중지 지점이 아니라면 서버를 종료하고, 복구 대상 설정을 더 나중의 대상으로 변경한 다음 다시 시작하여 복구를 계속하세요.

    `shutdown` 설정은 정확히 원하는 재생 지점에서 인스턴스를 준비해 두는 데 유용합니다. 인스턴스는 여전히 WAL 레코드를 더 재생할 수 있습니다(실제로 다음에 시작할 때 마지막 체크포인트 이후의 WAL 레코드를 재생해야 합니다).

    `recovery_target_action`을 `shutdown`으로 설정하면 `recovery.signal`이 제거되지 않으므로, 구성을 변경하거나 `recovery.signal` 파일을 수동으로 제거하지 않는 한 이후에 시작할 때마다 즉시 종료된다는 점에 유의하세요.

    복구 대상이 설정되어 있지 않으면 이 설정은 효과가 없습니다. [hot_standby](runtime-config-replication.md#GUC-HOT-STANDBY)가 활성화되어 있지 않으면 `pause` 설정은 `shutdown`과 똑같이 작동합니다. 승격이 진행되는 동안 복구 대상에 도달하면 `pause` 설정은 `promote`와 똑같이 작동합니다.

    어떤 경우든 복구 대상이 구성되어 있는데 대상에 도달하기 전에 아카이브 복구가 끝나면, 서버는 치명적인 오류와 함께 종료됩니다.

## 19.5.7. WAL 요약 {#RUNTIME-CONFIG-WAL-SUMMARIZATION}

이 설정들은 WAL 요약을 제어합니다. WAL 요약은 [증분 백업](continuous-archiving.md#BACKUP-INCREMENTAL-BACKUP)을 수행하기 위해 활성화해야 하는 기능입니다.

<a id="GUC-SUMMARIZE-WAL"></a>`summarize_wal` (`boolean`)
:   WAL 요약기 프로세스를 활성화합니다. WAL 요약은 주 서버나 대기 서버에서 활성화할 수 있다는 점에 유의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `off`입니다.

    `wal_level`이 `minimal`로 설정되어 있으면 `summarize_wal=on`으로 서버를 시작할 수 없습니다. `wal_level=minimal`인 상태에서 서버가 시작된 후 `summarize_wal=on`을 구성하면, 요약기는 실행되지만 `wal_level=minimal`로 생성된 WAL에 대해서는 요약 파일을 생성하지 않습니다.

<a id="GUC-WAL-SUMMARY-KEEP-TIME"></a>`wal_summary_keep_time` (`integer`)
:   WAL 요약기가 오래된 WAL 요약을 자동으로 제거하기까지의 시간을 구성합니다. 제거할 만큼 오래된 파일인지 결정하는 데 파일 타임스탬프를 사용합니다. 일반적으로 이 값은 어떤 백업과 그 백업에 의존하는 이후의 증분 백업 사이에 지날 수 있는 시간보다 넉넉하게 크게 설정해야 합니다. 이전 백업과 새로 만드는 백업 사이의 WAL 레코드 전체 범위에 대해 WAL 요약이 있어야 하며, 그렇지 않으면 증분 백업이 실패합니다. 이 매개변수를 0으로 설정하면 WAL 요약이 자동으로 삭제되지 않지만, 향후 증분 백업에 필요하지 않다는 것을 아는 파일은 수동으로 제거해도 안전합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단위 없이 값을 지정하면 분으로 간주합니다. 기본값은 10일입니다. `summarize_wal = off`이면 WAL 요약기가 실행되지 않으므로, 이 매개변수의 값과 관계없이 기존 WAL 요약이 제거되지 않습니다.
