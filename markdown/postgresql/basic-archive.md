<!-- 원문: https://www.postgresql.org/docs/19/basic-archive.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.5. basic_archive: 예제 WAL 아카이브 모듈 {#BASIC-ARCHIVE}

`basic_archive`는 아카이브 모듈의 예제입니다. 이 모듈은 완료된 WAL 세그먼트 파일을 지정한 디렉터리에 복사합니다. 특별히 유용하지는 않을 수 있지만 자체 아카이브 모듈을 개발하기 위한 출발점이 될 수 있습니다. 아카이브 모듈에 관한 자세한 정보는 [49장](https://www.postgresql.org/docs/19/archive-modules.html)을 참고하세요.

이 모듈이 작동하려면 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY)를 통해 로드해야 하며 [archive_mode](runtime-config-wal.md#GUC-ARCHIVE-MODE)를 활성화해야 합니다.

## F.5.1. 구성 매개변수 {#BASIC-ARCHIVE-CONFIGURATION-PARAMETERS}

`basic_archive.archive_directory` (`string`)
:   서버가 WAL 세그먼트 파일을 복사해야 하는 디렉터리입니다. 이 디렉터리는 이미 존재해야 합니다. 기본값은 빈 문자열이며, 이는 사실상 WAL 아카이빙을 중단시킵니다. 하지만 [archive_mode](runtime-config-wal.md#GUC-ARCHIVE-MODE)가 활성화되어 있으면 서버는 곧 값이 제공될 것으로 기대하고 WAL 세그먼트 파일을 누적합니다.

이 매개변수들은 `postgresql.conf`에서 설정해야 합니다. 일반적인 사용 예는 다음과 같습니다.

```bash
# postgresql.conf
archive_mode = 'on'
archive_library = 'basic_archive'
basic_archive.archive_directory = '/path/to/archive/directory'
```

## F.5.2. 참고 {#BASIC-ARCHIVE-NOTES}

서버가 크래시되면 아카이브 디렉터리에 접두사가 `archtemp`인 임시 파일이 남을 수 있습니다. 크래시 후 서버를 재시작하기 전에 이런 파일을 삭제하는 것이 좋습니다. 아직 진행 중인 아카이빙과 관련이 없는 한 서버가 실행 중일 때 이런 파일을 제거해도 안전하지만, 그렇게 할 때는 각별히 주의해야 합니다.

## F.5.3. 저자 {#BASIC-ARCHIVE-AUTHOR}

Nathan Bossart
