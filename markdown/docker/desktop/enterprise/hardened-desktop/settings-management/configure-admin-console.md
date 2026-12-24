<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/settings-management/configure-admin-console/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Home에서 Settings Management 구성하기

**구독:** Business<br>
**대상:** 관리자

Docker Home을 사용하여 조직 전체의 Docker Desktop 설정 정책을 만들고 관리하세요. 설정 정책을 사용하면 구성을 표준화하고, 보안 요구 사항을 강제하고, 일관된 Docker Desktop 환경을 유지할 수 있습니다.

## 사전 요구 사항

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- 설치된 [Docker Desktop](https://docs.docker.com/desktop/release-notes/)
- [확인된 도메인](../../../../security/authentication/single-sign-on/connect.md#step-1-add-a-domain)
- 조직의 [로그인 강제](../../enforce-sign-in/index.md)
- Docker Business 구독

!!! important "Important"

    Settings Management 정책은 언제든지 만들 수 있지만, 정책이 적용되려면 먼저 조직에서 도메인을 확인해야 합니다.

## 설정 정책 만들기

새 설정 정책을 만들려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Settings Management**를 선택합니다.
1. **Create a settings policy**를 선택합니다.
1. 이름과 선택적 설명을 입력합니다.

    !!! tip "Tip"

        기존 `admin-settings.json` 파일을 업로드하여 양식을 미리 채울 수 있습니다. Docker Home 정책은 로컬 `admin-settings.json` 파일을 재정의합니다.

1. 정책을 적용할 대상을 선택합니다.

    - 모든 사용자
    - 특정 사용자

        !!! note "Note"

            사용자별 정책은 전역 기본 정책을 재정의합니다. 조직 전체에 적용하기 전에 소규모 그룹에서 정책을 테스트하세요.

1. 상태를 사용하여 각 설정을 구성합니다.

    | Docker Home 상태 | 설명                        | 해당하는 `admin-settings.json` 값   |
    | :------------------ | :--------------------------------- |:---------------------------------- |
    | **User-defined**    | 사용자가 설정을 변경할 수 있음       | 설정 생략                   |
    | **Always enabled**  | 설정이 켜져 있고 잠겨 있음           | `"value": true`, `"locked": true`  |
    | **Enabled**         | 설정이 켜져 있지만 변경할 수 있음   | `"value": true`, `"locked": false` |
    | **Always disabled** | 설정이 꺼져 있고 잠겨 있음          | `"value": false`, `"locked": true` |
    | **Disabled**        | 설정이 꺼져 있지만 변경할 수 있음  | `"value": false`, `"locked": false`|

    !!! tip "Tip"

        구성 가능한 설정, 지원되는 플랫폼, 구성 방법의 전체 목록은 [설정 레퍼런스](settings-reference.md)를 참고하세요.

1. **Create**를 선택하여 정책을 저장합니다.

## 정책 적용하기

설정 정책은 Docker Desktop을 다시 시작하고 사용자가 로그인한 후에 적용됩니다.

신규 설치의 경우:

1. Docker Desktop을 실행합니다.
1. Docker 계정으로 로그인합니다.

기존 설치의 경우:

1. Docker Desktop을 완전히 종료합니다.
1. Docker Desktop을 다시 실행합니다.

!!! important "Important"

    사용자는 Docker Desktop을 완전히 종료하고 다시 열어야 합니다. Docker Desktop 메뉴에서 다시 시작하는 것만으로는 충분하지 않습니다.

Docker Desktop은 시작할 때, 그리고 실행 중에 60분마다 정책 업데이트를 확인합니다.

## 적용된 설정 확인하기

정책을 적용한 후에는 다음과 같이 됩니다.

- Docker Desktop에서 대부분의 설정이 회색으로 표시됩니다.
- 일부 설정, 특히 Enhanced Container Isolation 구성은 GUI에 표시되지 않을 수 있습니다.
- 시스템의 [`settings-store.json` 파일](../../../settings-and-maintenance/settings.md)을 확인하여 적용된 모든 설정을 확인할 수 있습니다.

## 기존 정책 관리하기

Docker Home의 **Desktop Settings Management** 페이지에서 **Actions** 메뉴를 사용하여 다음을 수행할 수 있습니다.

- 기존 설정 정책 편집 또는 삭제
- 설정 정책을 `admin-settings.json` 파일로 내보내기
- 사용자별 정책을 새로운 전역 기본값으로 승격

## 정책 롤백하기

설정 정책을 롤백하려면 다음과 같이 합니다.

- 전체 롤백: 정책 전체를 삭제합니다.
- 부분 롤백: 특정 설정을 **User-defined**로 설정합니다.

설정을 롤백하면 사용자가 해당 설정 구성을 다시 제어할 수 있게 됩니다.
