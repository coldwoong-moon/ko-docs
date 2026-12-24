<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/settings-management/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Settings Management

**구독:** Business<br>
**대상:** 관리자

Settings Management를 사용하면 관리자가 최종 사용자 머신 전체에서 Docker Desktop 설정을 구성하고 강제할 수 있습니다. 조직 내에서 일관된 구성을 유지하고 보안을 강화하는 데 도움이 됩니다.

## Settings Management를 사용해야 하는 경우

Settings Management는 다음과 같은 조직을 위해 설계되었습니다.

- Docker Desktop 구성을 중앙에서 제어해야 하는 조직
- 팀 전체에서 Docker Desktop 환경을 표준화하려는 조직
- 규제 환경에서 운영되며 규정 준수 정책을 강제해야 하는 조직

## Settings Management의 작동 방식

관리자는 다음 방법 중 하나로 설정을 정의할 수 있습니다.

- [Docker Home](configure-admin-console.md): Docker Home을 통해 설정 정책을 만들고 할당합니다. 조직 전체의 설정을 관리할 수 있는 웹 기반 인터페이스를 제공합니다.
- [`admin-settings.json` 파일](configure-json-file.md): 사용자의 머신에 구성 파일을 배치하여 설정을 강제합니다. 이 방법은 자동화된 배포와 스크립트를 사용한 설치에 적합합니다.

강제된 설정은 사용자 정의 구성을 재정의하며 개발자가 수정할 수 없습니다.

## 구성 가능한 설정

Settings Management는 다음을 포함한 다양한 Docker Desktop 기능을 지원합니다.

- 프록시 구성
- 네트워크 설정
- 컨테이너 격리 옵션
- 레지스트리 접근 제어
- 리소스 제한
- 보안 정책
- 클라우드 정책

강제할 수 있는 설정의 전체 목록은 [설정 레퍼런스](settings-reference.md)를 참고하세요.

## 정책 우선순위

여러 정책이 있으면 Docker Desktop은 다음 순서로 정책을 적용합니다.

1. 사용자별 정책: 우선순위가 가장 높음
1. 조직 기본 정책: 사용자별 정책이 없을 때 적용됨
1. 로컬 `admin-settings.json` 파일: 우선순위가 가장 낮으며 Docker Home 정책이 이를 재정의함
1. [구성 프로필](../../enforce-sign-in/methods.md#configuration-profiles-method-mac-only): 프록시 설정을 제어하는 데 사용하는 경우

## Settings Management 설정하기

Settings Management 정책은 언제든지 만들 수 있지만, 정책이 적용되려면 먼저 조직에서 도메인을 확인해야 합니다.

1. 조직의 도메인을 [추가하고 확인](../../../../security/provisioning/domain-management.md#add-and-verify-a-domain)했는지 확인합니다.
2. 모든 개발자가 조직으로 인증하도록 [로그인을 강제](../../enforce-sign-in/index.md)합니다.
3. 구성 방법을 선택합니다.

    - [macOS](../../../setup/install/mac-install.md#install-from-the-command-line) 또는 [Windows](../../../setup/install/windows-install.md#install-from-the-command-line)에서 `--admin-settings` 설치 프로그램 플래그를 사용하여 `admin-settings.json`을 자동으로 만듭니다.
    - [`admin-settings.json` 파일](configure-json-file.md)을 직접 만들고 구성합니다.
    - [Docker Home](configure-admin-console.md)에서 설정 정책을 만듭니다.

구성한 후 개발자는 다음과 같은 경우 강제된 설정을 받습니다.

- Docker Desktop을 종료하고 다시 실행한 다음 로그인하는 경우
- Docker Desktop을 처음 실행하고 로그인하는 경우

!!! note "Note"

    Docker Desktop은 설정이 변경된 후 사용자에게 다시 시작하거나 다시 인증하라는 메시지를 자동으로 표시하지 않습니다. 이러한 요구 사항을 개발자에게 직접 안내해야 할 수 있습니다.

## 개발자 경험

설정이 강제되면 다음과 같이 됩니다.

- Docker Desktop에서 설정 옵션이 회색으로 표시되며 Dashboard, CLI 또는 구성 파일을 통해 수정할 수 없습니다.
- Enhanced Container Isolation이 활성화되어 있으면 개발자는 특권 컨테이너나 이와 유사한 방법을 사용하여 Docker Desktop Linux VM 안에서 강제된 설정을 변경할 수 없습니다.

이를 통해 일관된 환경을 보장하면서, 관리자가 어떤 설정을 관리하는지 시각적으로 명확하게 표시합니다.

## 적용된 설정 보기

관리자가 Settings Management 정책을 적용하면 Docker Desktop은 GUI에서 강제된 설정 대부분을 회색으로 표시합니다.

Docker Desktop GUI는 현재 중앙에서 관리되는 모든 설정을 표시하지는 않습니다. 특히 관리자가 Docker Home을 통해 적용한 Enhanced Container Isolation(ECI) 설정이 표시되지 않습니다.

대신 `settings-store.json` 파일을 확인하여 적용된 모든 설정을 볼 수 있습니다.

- Mac: `~/Library/Application Support/Docker/settings-store.json`
- Windows: `%APPDATA%\Docker\settings-store.json`
- Linux: `~/.docker/desktop/settings-store.json`

`settings-store.json` 파일에는 Docker Desktop GUI에 표시되지 않을 수 있는 설정을 포함한 모든 설정이 들어 있습니다.

## 제한 사항

Settings Management에는 다음과 같은 제한 사항이 있습니다.

- 에어갭 환경이나 오프라인 환경에서는 작동하지 않습니다.
- Docker Hub 인증을 제한하는 환경과 호환되지 않습니다.

## 다음 단계

Settings Management를 시작해 보세요.

- [`admin-settings.json` 파일로 Settings Management 구성하기](configure-json-file.md)
- [Docker Home에서 Settings Management 구성하기](configure-admin-console.md)
