<!-- 원문: https://www.postgresql.org/docs/19/archive-modules.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 49장. 아카이브 모듈 {#ARCHIVE-MODULES}

PostgreSQL은 연속 아카이빙([25.3절](continuous-archiving.md) 참고)을 위한 사용자 정의 모듈을 만드는 인프라를 제공합니다. 셸 명령을 통한 아카이빙(즉, [archive_command](runtime-config-wal.md#GUC-ARCHIVE-COMMAND))이 훨씬 간단하지만, 사용자 정의 아카이브 모듈이 훨씬 더 견고하고 성능이 좋은 경우가 많습니다.

사용자 정의 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY)가 구성되면 PostgreSQL은 완료된 WAL 파일을 모듈에 제출하고, 모듈이 그 파일들을 성공적으로 아카이브했다고 알릴 때까지 서버는 이러한 WAL 파일을 재활용하거나 제거하지 않습니다. 각 WAL 파일로 무엇을 할지는 궁극적으로 모듈이 결정하지만, 많은 권장 사항이 [25.3.1절](continuous-archiving.md#BACKUP-ARCHIVING-WAL)에 나열되어 있습니다.

아카이빙 모듈은 최소한 초기화 함수([49.1절](archive-module-init.md) 참고)와 필수 콜백([49.2절](archive-module-callbacks.md) 참고)으로 구성되어야 합니다. 하지만 아카이브 모듈은 훨씬 더 많은 일을 할 수도 있습니다(예: GUC 선언, 백그라운드 워커 등록).

`contrib/basic_archive` 모듈에는 몇 가지 유용한 기법을 보여 주는 작동하는 예제가 들어 있습니다.

**목차**

-   [49.1. 초기화 함수](archive-module-init.md)
-   [49.2. 아카이브 모듈 콜백](archive-module-callbacks.md)
    -   [49.2.1. 시작 콜백](archive-module-callbacks.md#ARCHIVE-MODULE-STARTUP)
    -   [49.2.2. 검사 콜백](archive-module-callbacks.md#ARCHIVE-MODULE-CHECK)
    -   [49.2.3. 아카이브 콜백](archive-module-callbacks.md#ARCHIVE-MODULE-ARCHIVE)
    -   [49.2.4. 종료 콜백](archive-module-callbacks.md#ARCHIVE-MODULE-SHUTDOWN)
