<!-- 원문: https://www.postgresql.org/docs/19/archive-module-callbacks.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 49.2. 아카이브 모듈 콜백 {#ARCHIVE-MODULE-CALLBACKS}

아카이브 콜백은 모듈의 실제 아카이빙 동작을 정의합니다. 서버는 각각의 WAL 파일을 처리하기 위해 필요에 따라 이 콜백들을 호출합니다.

## 49.2.1. 시작 콜백 {#ARCHIVE-MODULE-STARTUP}

`startup_cb` 콜백은 모듈이 로드된 직후에 호출됩니다. 이 콜백은 필요한 추가 초기화를 수행하는 데 사용할 수 있습니다. 아카이브 모듈에 상태가 있으면 `state->private_data`를 사용하여 저장할 수 있습니다.

```text
typedef void (*ArchiveStartupCB) (ArchiveModuleState *state);
```

## 49.2.2. 검사 콜백 {#ARCHIVE-MODULE-CHECK}

`check_configured_cb` 콜백은 모듈이 완전히 구성되어 WAL 파일을 받을 준비가 되었는지(예: 구성 매개변수가 유효한 값으로 설정되었는지) 판단하기 위해 호출됩니다. `check_configured_cb`를 정의하지 않으면 서버는 항상 모듈이 구성되어 있다고 가정합니다.

```text
typedef bool (*ArchiveCheckConfiguredCB) (ArchiveModuleState *state);
```

`true`를 반환하면 서버는 `archive_file_cb` 콜백을 호출하여 파일 아카이빙을 진행합니다. `false`를 반환하면 아카이빙이 진행되지 않으며, 아카이버는 서버 로그에 다음 메시지를 내보냅니다.

```text
WARNING:  archive_mode enabled, yet archiving is not configured
```

후자의 경우 서버는 이 함수를 주기적으로 호출하며, 함수가 `true`를 반환할 때만 아카이빙이 진행됩니다.

!!! note "Note"

    `false`를 반환할 때 일반적인 경고 메시지에 추가 정보를 덧붙이면 유용할 수 있습니다. 그렇게 하려면 `false`를 반환하기 전에 `arch_module_check_errdetail` 매크로에 메시지를 제공하세요. `errdetail()`과 마찬가지로 이 매크로는 형식 문자열과 그 뒤에 오는 선택적인 인수 목록을 받습니다. 결과 문자열은 경고 메시지의 `DETAIL` 줄로 출력됩니다.

## 49.2.3. 아카이브 콜백 {#ARCHIVE-MODULE-ARCHIVE}

`archive_file_cb` 콜백은 WAL 파일 하나를 아카이브하기 위해 호출됩니다.

```text
typedef bool (*ArchiveFileCB) (ArchiveModuleState *state, const char *file, const char *path);
```

`true`를 반환하면 서버는 파일이 성공적으로 아카이브된 것처럼 진행하며, 여기에는 원본 WAL 파일을 재활용하거나 제거하는 것이 포함될 수 있습니다. `false`를 반환하거나 오류가 발생하면 서버는 원본 WAL 파일을 유지하고 나중에 아카이빙을 다시 시도합니다. `file`에는 아카이브할 WAL 파일의 파일 이름만 들어 있고, `path`에는 (파일 이름을 포함한) WAL 파일의 전체 경로가 들어 있습니다.

!!! note "Note"

    `archive_file_cb` 콜백은 호출 사이에 재설정되는 수명이 짧은 메모리 컨텍스트에서 호출됩니다. 수명이 더 긴 저장 공간이 필요하면 모듈의 `startup_cb` 콜백에서 메모리 컨텍스트를 만드세요.

## 49.2.4. 종료 콜백 {#ARCHIVE-MODULE-SHUTDOWN}

`shutdown_cb` 콜백은 (예를 들어 오류 후에) 아카이버 프로세스가 종료되거나 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY)의 값이 변경될 때 호출됩니다. `shutdown_cb`를 정의하지 않으면 이러한 상황에서 특별한 동작이 이루어지지 않습니다. 아카이브 모듈에 상태가 있으면, 누수를 피하기 위해 이 콜백에서 해제해야 합니다.

```text
typedef void (*ArchiveShutdownCB) (ArchiveModuleState *state);
```
