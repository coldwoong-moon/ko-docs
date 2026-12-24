<!-- 원문: https://www.postgresql.org/docs/19/app-pgrewind.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_rewind {#APP-PGREWIND}

pg_rewind: PostgreSQL 데이터 디렉터리를 그 디렉터리에서 갈라져 나온 다른 데이터 디렉터리와 동기화합니다

## 개요

```text
pg_rewind [option]... {-D | --target-pgdata} datadir {--source-pgdata=datadir | --source-server=connstr}
```

## 설명

pg_rewind는 클러스터의 타임라인이 갈라진 후 PostgreSQL 클러스터를 같은 클러스터의 다른 사본과 동기화하는 도구입니다. 일반적인 시나리오는 장애 조치 후 이전 주 서버를 새 주 서버를 따르는 대기 서버로 다시 온라인 상태로 만드는 것입니다.

되감기에 성공한 후 대상 데이터 디렉터리의 상태는 원본 데이터 디렉터리의 베이스 백업과 비슷합니다. 새 베이스 백업을 만들거나 rsync와 같은 도구를 사용하는 것과 달리, pg_rewind는 클러스터에서 변경되지 않은 릴레이션 블록을 비교하거나 복사할 필요가 없습니다.

-   기존 릴레이션 파일에서는 변경된 블록만 복사됩니다.

-   원본 서버와 대상 서버가 갈라진 지점 이전의 WAL 세그먼트는 복사되지 않습니다. 원본 서버와 대상 서버가 갈라진 후 생성된 WAL 세그먼트는 전체가 복사됩니다.

-   새 릴레이션 파일과 구성 파일을 포함한 다른 모든 파일은 전체가 복사됩니다.

따라서 데이터베이스가 크고 클러스터 사이에 다른 블록이 적은 비율에 불과하면 되감기 작업은 다른 접근 방식보다 훨씬 빠릅니다.

pg_rewind는 원본 클러스터와 대상 클러스터의 타임라인 이력을 검사하여 갈라진 지점을 결정하며, 대상 클러스터의 `pg_wal` 디렉터리에서 갈라진 지점까지 거슬러 올라가는 WAL을 찾을 수 있을 것으로 예상합니다. 갈라진 지점은 대상 타임라인, 원본 타임라인, 또는 둘의 공통 조상에서 찾을 수 있습니다. 갈라진 직후 대상 클러스터가 종료된 일반적인 장애 조치 시나리오에서는 문제가 되지 않지만, 갈라진 후 대상 클러스터가 오랫동안 실행되었으면 오래된 WAL 파일이 더 이상 없을 수 있습니다. 이 경우 WAL 아카이브에서 `pg_wal` 디렉터리로 직접 복사하거나, `-c` 옵션으로 pg_rewind를 실행하여 WAL 아카이브에서 자동으로 가져올 수 있습니다. pg_rewind의 사용은 장애 조치에 국한되지 않습니다. 예를 들어 대기 서버를 승격하여 쓰기 트랜잭션을 몇 개 실행한 다음 되감아 다시 대기 서버로 만들 수 있습니다.

pg_rewind를 실행한 후 데이터 디렉터리가 일관된 상태가 되려면 WAL 재생이 완료되어야 합니다. 대상 서버를 다시 시작하면 아카이브 복구로 들어가, 갈라진 지점 이전의 마지막 체크포인트부터 원본 서버에서 생성된 모든 WAL을 재생합니다. pg_rewind를 실행할 때 WAL 일부를 원본 서버에서 더 이상 사용할 수 없어서 pg_rewind 세션이 복사할 수 없었으면, 대상 서버를 시작할 때 그 WAL을 사용할 수 있게 해야 합니다. 대상 데이터 디렉터리에 `recovery.signal` 파일을 만들고 `postgresql.conf`에 적합한 [restore_command](runtime-config-wal.md#GUC-RESTORE-COMMAND)를 구성하면 됩니다.

pg_rewind를 사용하려면 대상 서버의 `postgresql.conf`에서 [wal_log_hints](runtime-config-wal.md#GUC-WAL-LOG-HINTS) 옵션이 활성화되어 있거나, initdb로 클러스터를 초기화할 때 데이터 체크섬이 활성화되어 있어야 합니다(기본값). [full_page_writes](runtime-config-wal.md#GUC-FULL-PAGE-WRITES)도 `on`으로 설정해야 하지만, 기본적으로 활성화되어 있습니다.

!!! warning "경고: 되감는 동안의 실패"

    처리하는 동안 pg_rewind가 실패하면 대상의 데이터 폴더는 복구할 수 있는 상태가 아닐 가능성이 높습니다. 그런 경우 새 백업을 만드는 것이 좋습니다.

    pg_rewind는 구성 파일을 원본에서 완전히 복사하므로, 특히 대상을 원본의 대기 서버로 다시 도입하는 경우 대상 서버를 다시 시작하기 전에 복구에 사용하는 구성을 수정해야 할 수 있습니다. 되감기 작업이 끝난 후 복구를 구성하지 않고 서버를 다시 시작하면 대상이 다시 주 서버와 갈라질 수 있습니다.

    pg_rewind는 직접 쓸 수 없는 파일을 발견하면 즉시 실패합니다. 예를 들어 원본 서버와 대상 서버가 읽기 전용 SSL 키와 인증서에 같은 파일 매핑을 사용할 때 이런 일이 발생할 수 있습니다. 그러한 파일이 대상 서버에 있으면 pg_rewind를 실행하기 전에 제거하는 것이 좋습니다. 되감기를 수행한 후 그 파일 가운데 일부가 원본에서 복사되었을 수 있으며, 이 경우 복사된 데이터를 제거하고 되감기 전에 사용하던 링크를 복원해야 할 수 있습니다.

## 옵션

pg_rewind는 다음 명령줄 인수를 받습니다.

`-D datadir`
`--target-pgdata=datadir`
:   이 옵션은 원본과 동기화할 대상 데이터 디렉터리를 지정합니다. pg_rewind를 실행하기 전에 대상 서버를 정상적으로 종료해야 합니다

`--source-pgdata=datadir`
:   대상을 동기화할 원본 서버의 데이터 디렉터리에 대한 파일 시스템 경로를 지정합니다. 이 옵션을 사용하려면 원본 서버가 정상적으로 종료되어 있어야 합니다.

`--source-server=connstr`
:   대상을 동기화할 원본 PostgreSQL 서버에 연결하는 libpq 연결 문자열을 지정합니다. 연결은 pg_rewind가 원본 서버에서 사용하는 함수를 실행하기에 충분한 권한이 있는 역할(자세한 내용은 참고 절을 보세요)이나 슈퍼유저 역할을 사용하는 일반(복제가 아닌) 연결이어야 합니다. 이 옵션을 사용하려면 원본 서버가 실행 중이고 연결을 받아들이고 있어야 합니다.

`-R`
`--write-recovery-conf`
:   출력 디렉터리에 `standby.signal`을 만들고 `postgresql.auto.conf`에 연결 설정을 덧붙입니다. dbname은 연결 문자열이나 [환경 변수](https://www.postgresql.org/docs/19/libpq-envars.html)에서 명시적으로 지정한 경우에만 기록됩니다. 이 옵션을 사용하려면 `--source-server`가 필수입니다.

`-n`
`--dry-run`
:   대상 디렉터리를 실제로 수정하는 것을 제외하고 모든 작업을 수행합니다.

`-N`
`--no-sync`
:   기본적으로 `pg_rewind`는 모든 파일이 디스크에 안전하게 기록되기를 기다립니다. 이 옵션을 사용하면 `pg_rewind`가 기다리지 않고 반환하므로 더 빠르지만, 이후에 운영 체제가 충돌하면 데이터 디렉터리가 손상될 수 있습니다. 일반적으로 이 옵션은 테스트에 유용하지만 운영 설치에서는 사용해서는 안 됩니다.

`-P`
`--progress`
:   진행 상황 보고를 활성화합니다. 이를 켜면 원본 클러스터에서 데이터를 복사하는 동안 대략적인 진행 상황 보고가 제공됩니다.

`-c`
`--restore-target-wal`
:   WAL 파일을 `pg_wal` 디렉터리에서 더 이상 사용할 수 없으면, 대상 클러스터 구성에 정의된 `restore_command`를 사용하여 WAL 아카이브에서 가져옵니다.

`--config-file=filename`
:   대상 클러스터에 지정한 주 서버 구성 파일을 사용합니다. 이는 pg_rewind가 이 클러스터의 되감기 작업을 위해 내부적으로 postgres 명령을 사용할 때(`-c/--restore-target-wal` 옵션으로 `restore_command`를 가져올 때와 충돌 복구의 완료를 강제할 때) 영향을 줍니다.

`--debug`
:   주로 pg_rewind를 디버깅하는 개발자에게 유용한 상세 디버깅 출력을 출력합니다.

`--no-ensure-shutdown`
:   pg_rewind를 사용하려면 되감기 전에 대상 서버가 정상적으로 종료되어 있어야 합니다. 기본적으로 대상 서버가 정상적으로 종료되지 않았으면, pg_rewind는 먼저 대상 서버를 단일 사용자 모드로 시작하여 충돌 복구를 완료한 다음 중지합니다. 이 옵션을 전달하면 pg_rewind는 이 과정을 건너뛰고, 서버가 정상적으로 종료되지 않았으면 즉시 오류를 냅니다. 그 경우 사용자가 직접 상황을 처리해야 합니다.

`--sync-method=method`
:   기본값인 `fsync`로 설정하면 `pg_rewind`는 데이터 디렉터리의 모든 파일을 재귀적으로 열고 동기화합니다. 파일을 검색할 때 WAL 디렉터리와 구성된 각 테이블스페이스의 심볼릭 링크를 따라갑니다.

    Linux에서는 `syncfs`를 대신 사용하여, 데이터 디렉터리, WAL 파일, 각 테이블스페이스가 들어 있는 전체 파일 시스템을 동기화하도록 운영 체제에 요청할 수 있습니다. `syncfs`를 사용할 때 알아 두어야 할 주의 사항에 관한 정보는 [recovery_init_sync_method](runtime-config-error-handling.md#GUC-RECOVERY-INIT-SYNC-METHOD)를 참고하세요.

    `--no-sync`를 사용하면 이 옵션은 아무 효과가 없습니다.

`-V`
`--version`
:   버전 정보를 표시한 다음 종료합니다.

`-?`
`--help`
:   도움말을 표시한 다음 종료합니다.

## 환경

`--source-server` 옵션을 사용하면 pg_rewind는 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

온라인 클러스터를 원본으로 사용하여 pg_rewind를 실행할 때, 슈퍼유저 대신 pg_rewind가 원본 클러스터에서 사용하는 함수를 실행하기에 충분한 권한이 있는 역할을 사용할 수 있습니다. 여기서 `rewind_user`라고 이름 붙인 그러한 역할을 만드는 방법은 다음과 같습니다.

```sql
CREATE USER rewind_user LOGIN;
GRANT EXECUTE ON FUNCTION pg_catalog.pg_ls_dir(text, boolean, boolean) TO rewind_user;
GRANT EXECUTE ON FUNCTION pg_catalog.pg_stat_file(text, boolean) TO rewind_user;
GRANT EXECUTE ON FUNCTION pg_catalog.pg_read_binary_file(text) TO rewind_user;
GRANT EXECUTE ON FUNCTION pg_catalog.pg_read_binary_file(text, bigint, bigint, boolean) TO rewind_user;
```

### 동작 방식

기본 아이디어는 모든 파일 시스템 수준의 변경을 원본 클러스터에서 대상 클러스터로 복사하는 것입니다.

1.  원본 클러스터의 타임라인 이력이 대상 클러스터에서 갈라져 나온 지점 이전의 마지막 체크포인트부터 시작하여 대상 클러스터의 WAL 로그를 스캔합니다. 각 WAL 레코드에 대해, 접촉된 각 데이터 블록을 기록합니다. 그러면 원본 클러스터가 갈라져 나온 후 대상 클러스터에서 변경된 모든 데이터 블록의 목록을 얻게 됩니다. 일부 WAL 파일을 더 이상 사용할 수 없으면, 누락된 파일을 WAL 아카이브에서 찾도록 `-c` 옵션으로 pg_rewind를 다시 실행해 보세요.

2.  직접적인 파일 시스템 접근(`--source-pgdata`)이나 SQL(`--source-server`)을 사용하여 변경된 모든 블록을 원본 클러스터에서 대상 클러스터로 복사합니다. 이제 릴레이션 파일은 원본과 대상의 WAL 타임라인이 갈라진 지점 이전에 마지막으로 완료된 체크포인트의 순간에, 갈라진 후 대상에서 변경된 블록의 원본에서의 현재 상태를 더한 것과 동등한 상태가 됩니다.

3.  새 릴레이션 파일, WAL 세그먼트, `pg_xact`, 구성 파일을 포함한 다른 모든 파일을 원본 클러스터에서 대상 클러스터로 복사합니다. 베이스 백업과 비슷하게 `pg_dynshmem/`, `pg_notify/`, `pg_replslot/`, `pg_serial/`, `pg_snapshots/`, `pg_stat_tmp/`, `pg_subtrans/` 디렉터리의 내용은 원본 클러스터에서 복사하는 데이터에서 생략됩니다. `backup_label`, `tablespace_map`, `pg_internal.init`, `postmaster.opts`, `postmaster.pid`, `.DS_Store` 파일과 `pgsql_tmp`로 시작하는 모든 파일이나 디렉터리도 생략됩니다.

4.  장애 조치 시점에 만들어진 체크포인트에서 WAL 재생을 시작하도록 `backup_label` 파일을 만들고, `pg_control` 파일에 최소 일관성 LSN을 구성합니다. 최소 일관성 LSN은 실행 중인 원본에서 되감을 때는 `pg_current_wal_insert_lsn()`의 결과로, 중지된 원본에서 되감을 때는 마지막 체크포인트 LSN으로 정의됩니다.

5.  대상을 시작하면 PostgreSQL이 필요한 모든 WAL을 재생하여 데이터 디렉터리가 일관된 상태가 됩니다.
