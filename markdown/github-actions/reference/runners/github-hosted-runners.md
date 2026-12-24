<!-- 원문: https://docs.github.com/en/actions/reference/runners/github-hosted-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub 호스팅 러너 레퍼런스

사양과 사용자 지정 옵션을 포함해 GitHub 호스팅 러너에 대한 정보를 찾아보세요.

## 지원되는 러너 및 하드웨어 리소스

공개 및 비공개 리포지토리에서 다양한 GitHub 호스팅 러너를 사용할 수 있습니다.

사용 가능한 러너의 목록은 다음을 참고하세요.

- [**공개** 리포지토리용 표준 러너](#standard-github-hosted-runners-for-public-repositories)
- [**비공개** 리포지토리용 표준 러너](#standard-github-hosted-runners-for-private-repositories)

GitHub 호스팅 Linux 러너는 Android SDK 도구에 대한 하드웨어 가속을 지원하므로 Android 테스트를 훨씬 빠르게 실행하고 더 적은 시간(분)을 소비합니다. Android 하드웨어 가속에 대한 자세한 내용은 Android Developers 문서의 [Configure hardware acceleration for the Android Emulator](https://developer.android.com/studio/run/emulator-acceleration)를 참고하세요.

!!! note "Note"

    `-latest` 러너 이미지는 GitHub가 제공하는 최신 안정 이미지이며, 운영 체제 공급업체가 제공하는 운영 체제의 가장 최신 버전이 아닐 수 있습니다.

!!! warning "Warning"

    베타 이미지와 사용 중단된 이미지는 "있는 그대로(as-is)", "모든 결함을 포함한 상태로(with all faults)", "사용 가능한 대로(as available)" 제공되며, 서비스 수준 계약과 보증에서 제외됩니다. 베타 이미지는 고객 지원 대상이 아닐 수 있습니다.

### 공개 리포지토리용 표준 GitHub 호스팅 러너

공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양으로 실행됩니다. 단일 CPU 러너를 제외하면 각 GitHub 호스팅 러너는 GitHub가 호스팅하는 새 가상 머신(VM)입니다. 단일 CPU 러너는 공유 VM의 컨테이너에서 호스팅됩니다. [GitHub 호스팅 러너 레퍼런스](#single-cpu-runners)를 참고하세요. 공개 리포지토리에서는 표준 GitHub 호스팅 러너를 무료로 무제한 사용할 수 있습니다.

| **가상 머신 / 컨테이너** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

### 비공개 리포지토리용 표준 GitHub 호스팅 러너

비공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양의 가상 머신에서 실행됩니다. 이러한 러너는 GitHub 계정에 포함된 컴퓨팅 사용량에서 차감되며, 그 이후에는 분당 요금으로 청구됩니다. [Actions 러너 요금](https://docs.github.com/en/billing/reference/actions-runner-pricing)을 참고하세요.

| **가상 머신** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

!!! note "Note"

    수요가 많은 기간에는 macOS 러너에서 실행되는 작업이 시작되는 데 더 오래 걸릴 수 있습니다. GitHub는 macOS 사용량을 모니터링하고 시간이 지남에 따라 수요를 충족하도록 용량을 계획합니다.

워크플로 로그에는 작업을 실행하는 데 사용된 러너가 나열됩니다. 자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.

### arm64 macOS 러너의 제한 사항

- GitHub에서 제공하는 모든 액션은 arm64 GitHub 호스팅 러너와 호환됩니다. 그러나 커뮤니티 액션은 arm64와 호환되지 않을 수 있으며 런타임에 수동으로 설치해야 합니다.
- Apple의 Virtualization Framework의 제한으로 인해 중첩 가상화가 지원되지 않습니다.
- Azure 프라이빗 네트워킹 및 고정 IP 할당 같은 네트워킹 기능은 현재 macOS 대형 러너에서 사용할 수 없습니다.
- Apple이 이 기능을 지원하지 않으므로 arm64 macOS 러너에는 고정 UUID/UDID가 할당되지 않습니다. 그러나 Intel MacOS 러너에는 고정 UDID가 할당되며, 구체적으로 `4203018E-580F-C1B5-9525-B745CECA79EB`입니다. 빌드를 테스트할 호스트와 같은 호스트에서 빌드하고 서명하는 경우 [개발 프로비저닝 프로필](https://developer.apple.com/help/account/provisioning-profiles/create-a-development-provisioning-profile/)로 서명할 수 있습니다. 고정 UDID가 필요한 경우 Intel 러너를 사용하고 해당 UDID를 Apple Developer 계정에 추가할 수 있습니다.

### 단일 CPU 러너

단일 CPU GitHub 호스팅 러너는 공개 및 비공개 리포지토리 모두에서 사용할 수 있습니다. 워크플로 레이블 `ubuntu-slim`을 사용해 지정하는 이러한 러너는 가벼운 작업을 실행하기 위한 저비용 옵션을 제공합니다. 이 유형의 러너는 자동화 작업, 이슈 작업, 단기 실행 작업에 최적화되어 있습니다. 일반적인 무거운 CI/CD 빌드에는 적합하지 않습니다.

`ubuntu-slim` 러너는 전체 VM 인스턴스가 아니라 컨테이너 안의 Ubuntu Linux에서 Actions 워크플로를 실행합니다. 작업이 시작되면 GitHub는 해당 작업을 위한 새 컨테이너를 자동으로 프로비저닝합니다. 작업의 모든 단계가 컨테이너에서 실행되므로 해당 작업의 단계는 러너의 파일 시스템을 사용해 정보를 공유할 수 있습니다. 작업이 완료되면 컨테이너는 자동으로 해제됩니다. 각 컨테이너는 하이퍼바이저 수준 2 격리를 제공합니다.

!!! note "Note"

    `ubuntu-slim` 러너의 컨테이너는 비특권 모드로 실행됩니다. 즉, 파일 시스템 마운트, Docker-in-Docker 사용, 저수준 커널 기능 액세스처럼 상승된 권한이 필요한 일부 작업은 지원되지 않습니다.

`ubuntu-slim` 러너 이미지에는 가벼운 작업에 적합한 최소한의 도구 집합이 설치되어 있습니다. `ubuntu-slim` 이미지에 설치된 소프트웨어에 대한 자세한 내용은 `actions/runner-images` 리포지토리의 [README 파일](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)을 참고하세요.

#### 사용 제한

단일 CPU 러너는 다른 GitHub 호스팅 표준 러너와 같은 동시성 모델을 따릅니다. [Actions 제한](../limits.md#job-concurrency-limits-for-github-hosted-runners)을 참고하세요. 러너의 동시성은 플랜에 따라 결정됩니다.

단일 CPU 러너의 작업 타임아웃은 15분입니다. 작업이 이 제한에 도달하면 작업이 종료되고 실패합니다.

### 대형 러너

대형 러너는 GitHub Team 및 GitHub Enterprise Cloud 플랜의 조직과 엔터프라이즈에서 사용할 수 있습니다.

대형 러너는 [표준 GitHub 호스팅 러너](#supported-runners-and-hardware-resources)보다 리소스가 많은 관리형 가상 머신입니다. 다음과 같은 고급 기능을 제공합니다.

- 더 많은 RAM, CPU, 디스크 공간
- 고정 IP 주소
- Azure 프라이빗 네트워킹
- 러너를 그룹으로 묶는 기능
- 동시 워크플로를 지원하는 자동 확장
- GPU 기반 러너

이러한 대형 러너는 GitHub가 호스팅하며, 러너 애플리케이션과 기타 도구가 미리 설치되어 있습니다.

자세한 내용은 [대형 러너 사용하기](../../how-tos/manage-runners/larger-runners/index.md)를 참고하세요.

## 관리자 권한

Linux 및 macOS 가상 머신은 모두 암호 없는 `sudo`를 사용해 실행됩니다. 현재 사용자보다 더 많은 권한이 필요한 명령을 실행하거나 도구를 설치해야 하는 경우 암호를 제공할 필요 없이 `sudo`를 사용할 수 있습니다. 자세한 내용은 [Sudo Manual](https://www.sudo.ws/man/1.8.27/sudo.man.html)을 참고하세요.

Windows 가상 머신은 UAC(사용자 계정 컨트롤)가 비활성화된 상태로 관리자 권한으로 실행되도록 구성됩니다. 자세한 내용은 Windows 문서의 [How User Account Control works](https://docs.microsoft.com/windows/security/identity-protection/user-account-control/how-user-account-control-works)를 참고하세요.

## IP 주소

GitHub 호스팅 러너에 할당될 수 있는 IP 주소 범위의 전체 집합을 가져오려면 `GET /meta` REST API 엔드포인트 응답의 `actions` 키를 사용하세요. 자세한 내용은 [메타데이터용 REST API 엔드포인트](https://docs.github.com/en/rest/meta/meta#get-github-meta-information)를 참고하세요.

이러한 범위는 GitHub Actions 전용이 아닙니다. GitHub 호스팅 러너가 실행되는 클라우드 공급자 리전의 더 넓은 주소 공간을 포괄하며, 관련 없는 서비스와 고객이 사용하는 IP 주소를 포함합니다. macOS 러너는 GitHub 자체 macOS 클라우드에서 호스팅됩니다.

허용 목록을 사용해 GitHub 호스팅 러너에서 내부 리소스에 대한 액세스를 제어하는 경우 이러한 범위를 허용 목록에 추가하지 않는 것이 좋습니다. 전체 집합을 허용 목록에 추가하면 GitHub Actions 러너뿐만 아니라 해당 범위 내의 관련 없는 워크로드에서도 네트워크 액세스가 허용됩니다. 이렇게 하면 액세스가 상당히 넓어지고 허용 목록이 적용하려는 제한이 약화됩니다. 대신 고정 IP 주소 범위가 있는 대형 러너나 자체 호스팅 러너를 사용하는 것이 좋습니다. 자세한 내용은 [대형 러너 사용하기](../../how-tos/manage-runners/larger-runners/index.md) 또는 [자체 호스팅 러너](../../concepts/runners/self-hosted-runners.md)를 참고하세요.

적격 Linux 러너는 멀티클라우드 컴퓨팅 풀을 사용하므로 아웃바운드 IP 주소가 Azure 데이터 센터 범위로 제한되지 않습니다. Microsoft Entra 조건부 액세스 정책을 포함해 Azure 또는 Microsoft 소유 범위만 허용하는 정책은 이러한 러너의 연결이나 인증을 차단할 수 있습니다. 멀티클라우드 적격 여부는 [GitHub 호스팅 러너가 사용하는 클라우드 호스트](../../concepts/runners/github-hosted-runners.md#cloud-hosts-used-by-github-hosted-runners)를 참고하세요.

API가 반환하는 GitHub Actions IP 주소 목록은 일주일에 한 번 업데이트됩니다.

## GitHub 호스팅 러너의 통신 요구 사항

GitHub 호스팅 러너는 필수 통신 작업을 수행하기 위해 GitHub 소유 엔드포인트에 연결해야 합니다. 또한 러너는 액션 내에서 지정하거나 활용하는 추가 네트워크에 대한 액세스가 필요할 수 있습니다.

구성 내 네트워크 간에 GitHub 호스팅 러너의 올바른 통신을 보장하려면 다음 통신이 허용되는지 확인하세요.

!!! note "Note"

    나열된 도메인 중 일부는 `CNAME` 레코드를 사용해 구성됩니다. 일부 방화벽에서는 모든 `CNAME` 레코드에 대한 규칙을 재귀적으로 추가해야 할 수 있습니다. `CNAME` 레코드는 향후 변경될 수 있으며 나열된 도메인만 일정하게 유지됩니다.

**필수 작업에 필요:**

```shell
github.com
api.github.com
*.actions.githubusercontent.com
```

**액션 다운로드에 필요:**

```shell
codeload.github.com
```

**작업 요약, 로그, 워크플로 아티팩트, 캐시의 업로드/다운로드에 필요:**

```shell
results-receiver.actions.githubusercontent.com
*.blob.core.windows.net
```

**러너 버전 업데이트에 필요:**

```shell
objects.githubusercontent.com
objects-origin.githubusercontent.com
github-releases.githubusercontent.com
github-registry-files.githubusercontent.com
```

**OIDC 토큰 검색에 필요:**

```shell
*.actions.githubusercontent.com
```

**GitHub Packages에서 패키지 또는 컨테이너를 다운로드하거나 GitHub Packages에 게시하는 데 필요:**

```shell
*.pkg.github.com
pkg-containers.githubusercontent.com
ghcr.io
```

**Git Large File Storage에 필요**

```shell
github-cloud.githubusercontent.com
github-cloud.s3.amazonaws.com
```

**Dependabot 업데이트 작업에 필요**

```shell
dependabot-actions.githubapp.com
```

**릴리스 자산 다운로드에 필요:**

```shell
release-assets.githubusercontent.com
```

**VNet에 필요:**

```shell
api.snapcraft.io
*.core.windows.net
```

## 파일 시스템

GitHub는 가상 머신의 특정 디렉터리에서 액션과 셸 명령을 실행합니다. 가상 머신의 파일 경로는 고정되어 있지 않습니다. GitHub가 제공하는 환경 변수를 사용해 `home`, `workspace`, `workflow` 디렉터리의 파일 경로를 구성하세요.

| 디렉터리 | 환경 변수 | 설명 |
|-----------|----------------------|-------------|
| `home` | `HOME` | 사용자 관련 데이터가 포함됩니다. 예를 들어 이 디렉터리에는 로그인 시도의 자격 증명이 포함될 수 있습니다. |
| `workspace` | `GITHUB_WORKSPACE` | 액션과 셸 명령이 이 디렉터리에서 실행됩니다. 액션은 이 디렉터리의 내용을 수정할 수 있으며, 이후 액션이 여기에 액세스할 수 있습니다. |
| `workflow/event.json` | `GITHUB_EVENT_PATH` | 워크플로를 트리거한 웹훅 이벤트의 `POST` 페이로드입니다. GitHub는 액션 간에 파일 내용을 격리하기 위해 액션이 실행될 때마다 이를 다시 씁니다. |

GitHub가 각 워크플로에 대해 만드는 환경 변수의 목록은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

### Docker 컨테이너 파일 시스템

Docker 컨테이너에서 실행되는 액션은 `/github` 경로 아래에 고정 디렉터리가 있습니다. 그러나 Docker 컨테이너에서 파일 경로를 구성할 때는 기본 환경 변수를 사용할 것을 강력히 권장합니다.

GitHub는 `/github` 경로 접두사를 예약하고 액션을 위해 세 개의 디렉터리를 만듭니다.

- `/github/home`
- `/github/workspace` - **참고:** GitHub Actions는 기본 Docker 사용자(root)로 실행해야 합니다. Dockerfile에서 `USER` 명령을 설정하지 않았는지 확인하세요. 그러지 않으면 `GITHUB_WORKSPACE`에 액세스할 수 없습니다.
- `/github/workflow`
