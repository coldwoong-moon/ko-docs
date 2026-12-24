<!-- 원문: https://www.postgresql.org/docs/19/basebackup-to-shell.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.4. basebackup_to_shell: 예제 "shell" pg_basebackup 모듈 {#BASEBACKUP-TO-SHELL}

`basebackup_to_shell`은 `shell`이라는 사용자 정의 베이스 백업 대상을 추가합니다. 이를 통해 `pg_basebackup --target=shell`을 실행하거나, 이 모듈이 어떻게 구성되어 있는지에 따라 `pg_basebackup --target=shell:DETAIL_STRING`을 실행하여, 백업 프로세스가 생성하는 각 tar 아카이브에 대해 서버 관리자가 선택한 서버 명령이 실행되게 할 수 있습니다. 명령은 표준 입력을 통해 아카이브의 내용을 받습니다.

이 모듈은 주로 확장 모듈을 통해 새 백업 대상을 만드는 방법의 예제로 만들어졌지만, 일부 시나리오에서는 그 자체로 유용할 수 있습니다. 이 모듈이 작동하려면 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)나 [local_preload_libraries](runtime-config-client.md#GUC-LOCAL-PRELOAD-LIBRARIES)를 통해 로드해야 합니다.

## F.4.1. 구성 매개변수 {#BASEBACKUP-TO-SHELL-CONFIGURATION-PARAMETERS}

`basebackup_to_shell.command` (`string`)
:   백업 프로세스가 생성하는 각 아카이브에 대해 서버가 실행해야 하는 명령입니다. 명령 문자열에 `%f`가 나타나면 아카이브의 이름(예: `base.tar`)으로 바뀝니다. 명령 문자열에 `%d`가 나타나면 사용자가 제공한 대상 세부 정보로 바뀝니다. 명령 문자열에 `%d`를 사용하면 대상 세부 정보가 필요하고, 그렇지 않으면 금지됩니다. 보안상의 이유로 대상 세부 정보에는 영숫자만 들어 있을 수 있습니다. 명령 문자열에 `%%`가 나타나면 하나의 `%`로 바뀝니다. 명령 문자열에서 `%` 뒤에 다른 문자가 오거나 `%`가 문자열 끝에 나타나면 오류가 발생합니다.

`basebackup_to_shell.required_role` (`string`)
:   `shell` 백업 대상을 사용하는 데 필요한 역할입니다. 설정하지 않으면 모든 복제 사용자가 `shell` 백업 대상을 사용할 수 있습니다.

## F.4.2. 저자 {#BASEBACKUP-TO-SHELL-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
