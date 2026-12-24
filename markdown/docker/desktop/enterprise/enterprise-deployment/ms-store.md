<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/ms-store/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows의 Microsoft Store에서 Docker Desktop 설치하기

[Microsoft 앱 스토어](https://apps.microsoft.com/detail/xp8cbj40xlbwkx?hl=en-GB&gl=GB)를 통해 Windows용 Docker Desktop을 배포할 수 있습니다.

Microsoft Store 버전의 Docker Desktop은 표준 설치 프로그램과 동일한 기능을 제공하지만, 개발자가 직접 설치하는지 아니면 Intune과 같은 MDM 도구로 설치하는지에 따라 업데이트 동작이 다릅니다. 이에 대해서는 다음 섹션에서 설명합니다.

환경의 요구 사항과 관리 방식에 가장 적합한 설치 방법을 선택하세요.

## 업데이트 동작

### 개발자가 관리하는 설치

Docker Desktop을 직접 설치하는 개발자의 경우:

- Microsoft Store는 대부분의 사용자에 대해 Docker Desktop과 같은 Win32 앱을 자동으로 업데이트하지 않습니다.
- 일부 사용자(약 20%)만 Microsoft Store 페이지에서 업데이트 알림을 받을 수 있습니다.
- 대부분의 사용자는 Store에서 직접 업데이트를 확인하고 적용해야 합니다.

### Intune으로 관리하는 설치

Intune으로 관리하는 환경의 경우:

- Intune은 주기적으로, 보통 하루에 여러 번 업데이트를 확인합니다. 정확한 간격은 Docker가 아니라 Intune이 제어합니다.
- 새 버전이 감지되면 Intune이 `winget` 업그레이드를 트리거합니다.
- 적절한 정책이 구성되어 있으면 사용자 개입 없이 자동으로 업데이트될 수 있습니다.
- 업데이트는 Microsoft Store 자체가 아니라 Intune의 관리 인프라에서 처리합니다.

## WSL 고려 사항

Windows용 Docker Desktop은 WSL과 긴밀하게 통합됩니다. Microsoft Store에서 설치한 Docker Desktop을 업데이트할 때는 다음 사항에 유의하세요.

- 업데이트가 성공적으로 완료되도록 Docker Desktop을 종료하고 더 이상 실행 중이 아닌지 확인합니다.
- 일부 환경에서는 가상 하드 디스크(VHDX) 파일 잠금으로 인해 업데이트가 완료되지 않을 수 있습니다.

## Intune 관리 권장 사항

Intune을 사용하여 Windows용 Docker Desktop을 관리하는 경우:

- Intune 정책이 애플리케이션 업데이트를 처리하도록 구성되어 있는지 확인합니다.
- 업데이트 프로세스는 Store의 직접적인 메커니즘이 아니라 WinGet API를 사용한다는 점에 유의합니다.
- 올바르게 작동하는지 확인하기 위해 통제된 환경에서 업데이트 프로세스를 테스트하는 것을 고려합니다.

## 설치 모드

Docker Desktop 4.85 이상 버전에서는 Microsoft Store에서 새로 설치할 때 기본적으로 사용자별 설치 모드를 사용하므로 관리자 권한이 필요하지 않습니다.

4.97 이상 버전에서는 Microsoft Store를 통한 사용자별 설치에서 WSL 2 외에 Docker VMM 백엔드도 사용할 수 있습니다. 자세한 내용은 [Virtual Machine Manager](../../features/vmm/index.md)를 참고하세요.
