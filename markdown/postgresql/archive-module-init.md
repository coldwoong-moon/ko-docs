<!-- 원문: https://www.postgresql.org/docs/19/archive-module-init.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 49.1. 초기화 함수 {#ARCHIVE-MODULE-INIT}

아카이브 라이브러리는 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY)의 이름을 라이브러리 기본 이름으로 하는 공유 라이브러리를 동적으로 로드하여 로드됩니다. 라이브러리를 찾는 데는 일반적인 라이브러리 검색 경로가 사용됩니다. 필요한 아카이브 모듈 콜백을 제공하고 그 라이브러리가 실제로 아카이브 모듈임을 나타내려면, `_PG_archive_module_init`라는 이름의 함수를 제공해야 합니다. 이 함수의 결과는 `ArchiveModuleCallbacks` 타입 구조체에 대한 포인터여야 하며, 이 구조체에는 코어 코드가 아카이브 모듈을 사용하기 위해 알아야 하는 모든 것이 들어 있습니다. 반환 값의 수명은 서버 수명과 같아야 하며, 이는 일반적으로 전역 범위에서 `static const` 변수로 정의하여 달성합니다.

```text
typedef struct ArchiveModuleCallbacks
{
    ArchiveStartupCB startup_cb;
    ArchiveCheckConfiguredCB check_configured_cb;
    ArchiveFileCB archive_file_cb;
    ArchiveShutdownCB shutdown_cb;
} ArchiveModuleCallbacks;
typedef const ArchiveModuleCallbacks *(*ArchiveModuleInit) (void);
```

`archive_file_cb` 콜백만 필수입니다. 나머지는 선택 사항입니다.
