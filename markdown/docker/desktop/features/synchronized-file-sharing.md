<!-- 원문: https://docs.docker.com/desktop/features/synchronized-file-sharing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 동기화된 파일 공유(Synchronized file shares)

**구독:** Pro, Team, Business

!!! important "Important"

    MCP Toolkit은 클래식 UI에서만 사용할 수 있습니다.

동기화된 파일 공유는 빠르고 유연한 호스트-VM 간 파일 공유를 제공하는 대체 파일 공유 메커니즘으로, 동기화된 파일 시스템 캐시를 사용하여 바인드 마운트 성능을 향상시킵니다.

## 누구에게 적합한가요?

동기화된 파일 공유는 다음과 같은 개발자에게 이상적입니다.

- 총 용량이 수백 메가바이트 또는 수 기가바이트에 이르는 파일 100,000개 이상의 대규모 저장소나 모노레포를 보유한 경우
- VirtioFS나 gRPC FUSE와 같은 가상 파일 시스템을 사용하고 있으나 코드베이스 규모에 맞게 더 이상 잘 확장되지 않는 경우
- 성능 한계를 자주 겪는 경우
- 여러 컨테이너를 수정할 때 파일 소유권을 걱정하거나 충돌하는 파일 소유권 정보를 해결하는 데 시간을 쓰고 싶지 않은 경우

## 동기화된 파일 공유는 어떻게 작동하나요?

동기화된 파일 공유는 가상 파일 공유와 똑같이 동작하지만, 고성능 저지연 코드 동기화 엔진을 활용하여 Docker Desktop VM 내의 ext4 파일 시스템에 호스트 파일의 동기화된 캐시를 만듭니다. 호스트나 VM의 컨테이너에서 파일 시스템을 변경하면 양방향 동기화를 통해 전파됩니다.

파일 공유 인스턴스를 만든 후에는, 지정된 동기화된 파일 공유 위치 또는 그 하위 디렉터리와 일치하는 호스트 파일 시스템의 위치를 가리키는 바인드 마운트를 사용하는 모든 컨테이너가 Synchronized File Shares 기능을 활용합니다. 이 조건을 충족하지 않는 바인드 마운트는 VirtioFS나 gRPC-FUSE와 같은 일반 가상 파일 시스템의 [바인드 마운트 메커니즘](../../engine/storage/bind-mounts.md)으로 전달됩니다.

!!! note "Note"

    동기화된 파일 공유는 Docker Desktop에서 Kubernetes의 `hostPath` 볼륨에 사용되지 않습니다.

!!! important "Important"

    Windows 컨테이너를 사용할 때는 동기화된 파일 공유를 사용할 수 없습니다.

## 파일 공유 인스턴스 만들기

파일 공유 인스턴스를 만들려면 다음과 같이 합니다.

1. Docker Desktop에 로그인합니다.
2. **Settings**로 이동한 다음 **File sharing**을 선택합니다.
3. **Synchronized file shares** 섹션에서 **Create share**를 선택합니다. 새 UI에서는 먼저 **Manage**를 선택합니다.
4. 공유할 호스트 폴더를 선택합니다. 동기화된 파일 공유가 초기화되고 사용할 수 있게 됩니다.

파일이 Docker Desktop VM으로 복사되므로 파일 공유가 초기화되는 데 몇 초가 걸립니다. 이 시간 동안 상태 표시기에는 **Preparing**이 표시됩니다. Docker Desktop Dashboard의 하단에도 상태 아이콘이 있어 진행 상황을 계속 알려 줍니다.

상태 표시기에 **Watching for filesystem changes**가 표시되면, 명령줄의 `-v`이든 `compose.yml` 파일에 지정한 것이든 모든 표준 바인드 마운트 메커니즘을 통해 VM에서 파일을 사용할 수 있습니다.

!!! note "Note"

    새 서비스를 만들 때 [바인드 마운트 옵션 consistency](../../reference/cli/docker/service/create.md#options-for-bind-mounts)를 `:consistent`로 설정하면 동기화된 파일 공유를 우회합니다.

## 파일 공유 인스턴스 살펴보기

**Synchronized file shares** 섹션에는 모든 파일 공유 인스턴스가 표시되며 각 인스턴스에 대한 다음과 같은 유용한 정보가 제공됩니다.

- 파일 공유 콘텐츠의 원본 위치
- 상태 업데이트
- 각 파일 공유가 사용하는 공간의 크기
- 파일 시스템 항목 수
- 심볼릭 링크 수
- 파일 공유 인스턴스를 사용하는 컨테이너

파일 공유 인스턴스를 선택하면 드롭다운이 펼쳐지며 이 정보가 나타납니다.

## `.syncignore` 사용하기

각 파일 공유의 루트에 `.syncignore` 파일을 두어 파일 공유 인스턴스에서 로컬 파일을 제외할 수 있습니다. 이 파일은 `.dockerignore` 파일과 동일한 구문을 지원하며, 동기화에서 경로를 제외하거나 다시 포함합니다. 파일 공유의 루트가 아닌 다른 위치에 있는 `.syncignore` 파일은 무시됩니다.

`.syncignore` 파일에 추가할 만한 항목의 예는 다음과 같습니다.

- `node_modules`나 `composer` 디렉터리와 같은 대규모 의존성 디렉터리(바인드 마운트를 통해 접근해야 하는 경우 제외)
- `.git` 디렉터리(마찬가지로 필요한 경우 제외)

일반적으로 `.syncignore` 파일을 사용하여 워크플로에 중요하지 않은 항목, 특히 동기화가 느리거나 상당한 저장 공간을 사용하는 항목을 제외하세요.

## 알려진 문제

- `.syncignore`를 변경해도 파일 공유를 다시 만들지 않는 한 즉시 삭제되지는 않습니다. 다시 말해 `.syncignore` 파일의 수정으로 새로 무시되는 파일은 현재 위치에 그대로 남지만 동기화 중에 더 이상 업데이트되지 않습니다.

- 파일 공유 인스턴스는 공유당 약 200만 개의 파일로 제한됩니다. 이 정도 크기의 파일 공유 인스턴스가 있다면, 최상의 성능을 위해 개별 바인드 마운트 위치에 해당하는 여러 공유로 나누어 보세요.

- Linux는 대소문자를 구분하고 macOS/Windows는 대소문자를 보존하기만 하므로 발생하는 대소문자 충돌은 GUI에 **File exists** 문제로 표시됩니다. 이는 무시해도 됩니다. 하지만 계속 발생하면 이슈를 보고할 수 있습니다.

- 동기화된 파일 공유는 일시적인 문제를 선제적으로 보고하므로, 동기화 중에 GUI에 **Conflict** 및 **Problem** 표시기가 가끔 나타날 수 있습니다. 이는 무시해도 됩니다. 하지만 계속 발생하면 이슈를 보고할 수 있습니다.

- Windows에서 WSL2에서 Hyper-V로 전환하는 경우 Docker Desktop을 완전히 다시 시작해야 합니다.

- POSIX 스타일의 Windows 경로는 지원되지 않습니다. Docker Compose에서 [`COMPOSE_CONVERT_WINDOWS_PATHS`](../../compose/how-tos/environment-variables/envvars.md#compose_convert_windows_paths) 환경 변수를 설정하지 마세요.

- 심볼릭 링크를 만들 수 있는 올바른 권한이 없는 상태에서 컨테이너가 파일 공유 인스턴스에 심볼릭 링크를 만들려고 하면 **unable to create symbolic link** 오류 메시지가 표시됩니다. Windows 사용자는 모범 사례와 **Create symbolic links** 보안 정책 설정의 위치를 Microsoft의 [심볼릭 링크 만들기 문서](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/create-symbolic-links)에서 확인하세요. Mac과 Linux 사용자는 폴더에 대한 쓰기 권한이 있는지 확인하세요.
