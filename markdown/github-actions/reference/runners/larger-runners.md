<!-- 원문: https://docs.github.com/en/actions/reference/runners/larger-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 대형 러너 레퍼런스

사양과 사용자 지정 옵션을 포함해 대형 러너에 대한 정보를 찾아보세요.

## 대형 러너의 머신 크기

대형 러너의 여러 사양 중에서 선택할 수 있습니다.

### 일반 대형 러너의 사양

| CPU | 메모리(RAM) | 스토리지(SSD) | 아키텍처 | 운영 체제(OS) |
| --- | ------------- | ------------- | ------------ | --------------------- |
| 5   | 14 GB         | 14 GB         | arm64 (M2)   | macOS                 |
| 12  | 30 GB         | 14 GB         | x64 (Intel)  | macOS                 |
| 2   | 8 GB          | 75 GB         | x64, arm64   | Ubuntu                |
| 4   | 16 GB         | 150 GB        | x64, arm64   | Ubuntu, Windows       |
| 8   | 32 GB         | 300 GB        | x64, arm64   | Ubuntu, Windows       |
| 16  | 64 GB         | 600 GB        | x64, arm64   | Ubuntu, Windows       |
| 32  | 128 GB        | 1200 GB       | x64, arm64   | Ubuntu, Windows       |
| 64  | 208 GB        | 2040 GB       | arm64        | Ubuntu, Windows       |
| 64  | 256 GB        | 2040 GB       | x64          | Ubuntu, Windows       |
| 96 | 384 GB         | 2040 GB       | x64          | Ubuntu, Windows        |

!!! note "Note"

    4-vCPU Windows 러너는 Windows Server 2025 또는 Base Windows 11 Desktop 이미지에서만 작동합니다.

### GPU 대형 러너의 사양

| CPU | GPU | GPU 카드 | 메모리(RAM) | GPU 메모리(VRAM) | 스토리지(SSD) | 운영 체제(OS) |
| --- | --- | -------- | ------------ | ----------------- | ------------- | --------------------- |
| 4   | 1   | Tesla T4 | 28 GB        | 16 GB             | 176 GB        | Ubuntu, Windows       |

## 러너 이미지

대형 러너는 VM(가상 머신)에서 실행되며, GitHub는 VM 생성 프로세스 중에 이 머신에 VHD(가상 하드 디스크)를 설치합니다. 러너에 설치할 다양한 VM 이미지 중에서 선택할 수 있습니다.

**GitHub 소유 이미지:** 이러한 이미지는 GitHub가 유지 관리하며 Linux(x64 및 arm64), Windows(x64 및 arm64), macOS(x64 및 arm64) 러너에서 사용할 수 있습니다. 이러한 이미지에 대한 자세한 정보와 각 러너 운영 체제에 포함된 도구의 전체 목록은 [GitHub Actions Runner Images](https://github.com/actions/runner-images) 리포지토리를 참고하세요.

**파트너 이미지:** 파트너 이미지는 GitHub에서 관리하지 않으며 Azure Marketplace에서 가져옵니다. 파트너 이미지에 대한 자세한 정보를 찾고 문제를 보고할 수 있는 리소스는 아래를 참고하세요.

- [Base Windows 11 desktop image](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/microsoftwindowsdesktop.windows-11?tab=Overview).
- [NVIDIA GPU-Optimized VMI](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/nvidia.ngc_azure_17_11)
- [Data Science Virtual Machine - Windows 2019](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/microsoft-dsvm.dsvm-win-2019?tab=overview).

## 사용 가능한 macOS 대형 러너 및 레이블

macOS 대형 러너에서 다음 머신을 사용할 수 있습니다. macOS 대형 러너를 만들면 러너 이름도 `runs-on`에서 사용할 수 있는 워크플로 레이블로 사용할 수 있습니다.

| 러너 크기 | 아키텍처| 프로세서(CPU)| 메모리(RAM)  | 스토리지(SSD) | 워크플로 레이블                                                                                                                                   |
| ------------| ------------| -------------- | ------------- | ------------- |--------------------------------------------------------------------------------------------------------------------------------------------------|
| Large       | Intel       | 12             | 30 GB         | 14 GB         | <code>macos-latest-large</code>, <code>macos-15-large</code>(최신), <code>macos-26-large</code> |
| XLarge      | arm64 (M2)  | 5(+ GPU 하드웨어 가속 8) | 14 GB         | 14 GB         | <code>macos-latest-xlarge</code>, <code>macos-15-xlarge</code>(최신), <code>macos-26-xlarge</code>, <code>xcode-27-xlarge</code> |

## macOS 대형 러너의 제한 사항

- GitHub에서 제공하는 모든 액션은 arm64 GitHub 호스팅 러너와 호환됩니다. 그러나 커뮤니티 액션은 arm64와 호환되지 않을 수 있으며 런타임에 수동으로 설치해야 합니다.
- Apple의 Virtualization Framework의 제한으로 인해 중첩 가상화가 지원되지 않습니다.
- Azure 프라이빗 네트워킹 및 고정 IP 할당 같은 네트워킹 기능은 현재 macOS 대형 러너에서 사용할 수 없습니다.
- Apple이 이 기능을 지원하지 않으므로 arm64 macOS 러너에는 고정 UUID/UDID가 할당되지 않습니다. 그러나 Intel MacOS 러너에는 고정 UDID가 할당되며, 구체적으로 `4203018E-580F-C1B5-9525-B745CECA79EB`입니다. 빌드를 테스트할 호스트와 같은 호스트에서 빌드하고 서명하는 경우 [개발 프로비저닝 프로필](https://developer.apple.com/help/account/provisioning-profiles/create-a-development-provisioning-profile/)로 서명할 수 있습니다. 고정 UDID가 필요한 경우 Intel 러너를 사용하고 해당 UDID를 Apple Developer 계정에 추가할 수 있습니다.

## 대형 러너 문제 해결하기

대형 러너를 대상으로 하는 작업이 지연되거나 실행되지 않는 경우 몇 가지 요인이 원인일 수 있습니다.

- **동시성 설정:** 최대 동시성 제한에 도달했을 수 있습니다. 더 많은 작업을 병렬로 실행하려면 자동 크기 조정 설정을 더 큰 숫자로 업데이트할 수 있습니다. [대형 러너 관리하기](../../how-tos/manage-runners/larger-runners/manage-larger-runners.md#configuring-autoscaling-for-larger-runners)를 참고하세요.
- **리포지토리 권한:** 대형 러너에 대해 적절한 리포지토리 권한이 활성화되어 있는지 확인하세요. 기본적으로 엔터프라이즈 러너는 리포지토리 수준에서 사용할 수 없으며 조직 관리자가 수동으로 활성화해야 합니다. [대형 러너 관리하기](../../how-tos/manage-runners/larger-runners/manage-larger-runners.md#allowing-repositories-to-access-larger-runners)를 참고하세요.
- **청구 정보:** 대형 러너를 사용하려면 유효한 신용 카드가 등록되어 있어야 합니다. 계정에 신용 카드를 추가한 후 대형 러너의 사용이 활성화되기까지 최대 10분이 걸릴 수 있습니다. [결제 및 청구 정보 관리하기](https://docs.github.com/en/billing/how-tos/set-up-payment/manage-payment-info)를 참고하세요.
- **지출 한도:** GitHub Actions 지출 한도를 0보다 큰 값으로 설정해야 합니다. [종량제 제품 지출을 제어하는 예산 설정하기](https://docs.github.com/en/billing/how-tos/set-up-budgets)를 참고하세요.
- **공정 사용 정책:** GitHub에는 실행 중인 작업 수나 GitHub Actions 전체에서 실행 중인 작업 수 같은 여러 요인에 따라 작업을 제한하기 시작하는 공정 사용 정책이 있습니다.
- **작업 대기열 할당 시간:** 작업 대기열 할당 시간은 작업 요청과 GitHub가 작업을 실행할 VM을 할당하는 시점 사이의 시간을 의미합니다. 정해진 YAML 워크플로 레이블(예: `ubuntu-latest`)을 사용하는 표준 GitHub 호스팅 러너는 항상 "웜" 상태입니다. 대형 러너의 경우 이러한 머신의 풀이 더 작으므로 첫 번째 요청 시 작업을 선택할 웜 VM이 준비되어 있지 않을 수 있습니다. 따라서 GitHub가 새 VM을 만들어야 할 수 있으며, 이로 인해 대기열 할당 시간이 늘어납니다. 러너가 사용되면 5분 이내에 이후 워크플로 실행을 위한 VM이 준비됩니다. 해당 시간 내에 다시 사용되지 않으면 이러한 머신의 일부가 웜 상태로 유지되어 이후 24시간 동안 향후 워크플로 실행의 대기열 할당 시간이 줄어듭니다. 실행하는 작업의 양이 많을수록 웜 풀에 더 많은 VM이 유지됩니다.

## 대형 러너의 네트워킹

기본적으로 대형 러너는 작업을 실행할 때마다 변경되는 동적 IP 주소를 받습니다. 선택적으로 GitHub Enterprise Cloud 고객은 GitHub의 IP 주소 풀에서 고정 IP 주소를 받도록 대형 러너를 구성할 수 있습니다. 자세한 내용은 [GitHub IP 주소 소개](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-githubs-ip-addresses)를 참고하세요.

활성화하면 대형 러너의 인스턴스는 러너에 고유한 특정 범위에서 IP 주소를 받으므로, 해당 범위를 사용해 방화벽 허용 목록을 구성할 수 있습니다. 각 대형 러너는 구성된 최대 동시성까지 자동으로 확장되는 풀이며, 해당 풀의 모든 작업은 같은 고정 IP 주소 범위를 공유합니다. 즉, 더 많은 동시 작업을 실행하기 위해 추가 러너를 만들 필요가 없습니다. 모든 대형 러너에 걸쳐 고정 IP 주소 범위가 있는 대형 러너 풀을 총 10개까지 사용할 수 있습니다. 자세한 내용은 [대형 러너 관리하기](../../how-tos/manage-runners/larger-runners/manage-larger-runners.md)를 참고하세요.

고정 IP 주소 범위가 있는 대형 러너 풀을 10개보다 많이 사용하려면 [GitHub 지원 포털](https://support.github.com)을 통해 문의하세요.

!!! note "Note"

    러너를 90일 넘게 사용하지 않으면 해당 IP 주소 범위가 자동으로 제거되며 복구할 수 없습니다.

## 대형 러너의 통신 요구 사항

대형 러너는 필수 통신 작업을 수행하기 위해 GitHub 소유 엔드포인트에 연결해야 합니다. 또한 러너는 액션 내에서 지정하거나 활용하는 추가 네트워크에 대한 액세스가 필요할 수 있습니다.

구성 내 네트워크 간에 대형 러너의 올바른 통신을 보장하려면 다음 통신이 허용되는지 확인하세요.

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
