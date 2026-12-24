<!-- 원문: https://www.postgresql.org/docs/19/pgarchivecleanup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_archivecleanup {#PGARCHIVECLEANUP}

pg_archivecleanup: PostgreSQL WAL 아카이브 파일을 정리합니다

## 개요

```text
pg_archivecleanup [option]... archivelocation oldestkeptwalfile
```

## 설명

pg_archivecleanup은 대기 서버로 실행할 때 WAL 파일 아카이브를 정리하는 `archive_cleanup_command`로 사용하도록 설계되었습니다([26.2절](warm-standby.md) 참고). pg_archivecleanup은 WAL 파일 아카이브를 정리하는 독립 실행형 프로그램으로도 사용할 수 있습니다.

대기 서버가 pg_archivecleanup을 사용하도록 구성하려면 `postgresql.conf` 구성 파일에 다음을 넣으세요.

```text
archive_cleanup_command = 'pg_archivecleanup archivelocation "%r"'
```

여기서 `archivelocation`은 WAL 세그먼트 파일을 제거할 디렉터리입니다.

[archive_cleanup_command](runtime-config-wal.md#GUC-ARCHIVE-CLEANUP-COMMAND) 안에서 사용하면 `%r` 인수의 값보다 논리적으로 앞선 모든 WAL 파일이 `archivelocation`에서 제거됩니다. 이렇게 하면 충돌 후 재시작 기능을 유지하면서 보관해야 하는 파일의 수를 최소화할 수 있습니다. 이 매개변수의 사용은 `archivelocation`이 이 특정 대기 서버를 위한 일시적인 스테이징 영역인 경우에 적합하지만, `archivelocation`을 장기적인 WAL 아카이브 영역으로 쓰려는 경우나 여러 대기 서버가 같은 아카이브 위치에서 복구하는 경우에는 적합하지 *않습니다*.

독립 실행형 프로그램으로 사용하면 `oldestkeptwalfile`보다 논리적으로 앞선 모든 WAL 파일이 `archivelocation`에서 제거됩니다. 이 모드에서 `.partial`이나 `.backup` 파일 이름을 지정하면 파일 접두사만 `oldestkeptwalfile`로 사용됩니다. `.backup` 파일 이름을 이렇게 처리하므로, 특정 베이스 백업 이전에 아카이브된 모든 WAL 파일을 오류 없이 제거할 수 있습니다. 예를 들어 다음 예는 WAL 파일 이름 `000000010000003700000010`보다 오래된 모든 파일을 제거합니다.

```text
pg_archivecleanup -d archive 000000010000003700000010.00000020.backup

pg_archivecleanup:  keep WAL file "archive/000000010000003700000010" and later
pg_archivecleanup:  removing file "archive/00000001000000370000000F"
pg_archivecleanup:  removing file "archive/00000001000000370000000E"
```

pg_archivecleanup은 `archivelocation`이 서버를 소유한 사용자가 읽고 쓸 수 있는 디렉터리라고 가정합니다.

## 옵션

pg_archivecleanup은 다음 명령줄 인수를 받습니다.

`-b`
`--clean-backup-history`
:   백업 이력 파일도 제거합니다. 백업 이력 파일에 관한 자세한 내용은 [25.3.2절](continuous-archiving.md#BACKUP-BASE-BACKUP)을 참고하세요.

`-d`
`--debug`
:   많은 디버그 로깅 출력을 `stderr`에 출력합니다.

`-n`
`--dry-run`
:   제거되었을 파일의 이름을 `stdout`에 출력합니다(모의 실행을 수행합니다).

`-V`
`--version`
:   pg_archivecleanup 버전을 출력하고 종료합니다.

`-x extension`
`--strip-extension=extension`
:   파일을 삭제해야 하는지 결정하기 전에 모든 파일 이름에서 제거할 확장자를 제공합니다. 이는 일반적으로 저장 중에 압축되어 압축 프로그램이 확장자를 추가한 아카이브를 정리하는 데 유용합니다. 예를 들면 `-x .gz`와 같습니다.

`-?`
`--help`
:   pg_archivecleanup 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

pg_archivecleanup은 독립 실행형 유틸리티로 사용할 때는 PostgreSQL 8.0 이상에서, 아카이브 정리 명령으로 사용할 때는 PostgreSQL 9.0 이상에서 동작하도록 설계되었습니다.

pg_archivecleanup은 C로 작성되었으며 수정하기 쉬운 소스 코드를 가지고 있고, 필요에 맞게 수정할 수 있도록 특별히 지정된 부분이 있습니다

## 예제

Linux나 유닉스 시스템에서는 다음을 사용할 수 있습니다.

```text
archive_cleanup_command = 'pg_archivecleanup -d /mnt/standby/archive "%r" 2>>cleanup.log'
```

여기서 아카이브 디렉터리는 물리적으로 대기 서버에 있으므로, `archive_command`는 NFS를 통해 접근하지만 파일은 대기 서버의 로컬에 있습니다. 이 명령은 다음을 수행합니다.

-   `cleanup.log`에 디버깅 출력을 생성합니다

-   더 이상 필요하지 않은 파일을 아카이브 디렉터리에서 제거합니다
