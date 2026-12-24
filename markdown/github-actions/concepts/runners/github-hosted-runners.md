<!-- 원문: https://docs.github.com/en/actions/concepts/runners/github-hosted-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub 호스팅 러너

GitHub는 워크플로를 실행할 호스팅된 가상 머신을 제공합니다. 가상 머신에는 GitHub Actions가 사용할 수 있는 도구, 패키지, 설정 환경이 들어 있습니다.

## GitHub 호스팅 러너 개요

러너는 GitHub Actions 워크플로의 작업을 실행하는 머신입니다. 예를 들어 러너는 리포지토리를 로컬에 복제하고, 테스트 소프트웨어를 설치한 다음, 코드를 평가하는 명령을 실행할 수 있습니다.

GitHub는 작업을 실행하는 데 사용할 수 있는 러너를 제공하며, [러너를 직접 호스팅](self-hosted-runners.md)할 수도 있습니다. 단일 CPU 러너를 제외하면 각 GitHub 호스팅 러너는 GitHub가 호스팅하는 새 가상 머신(VM)입니다. 단일 CPU 러너는 공유 VM의 컨테이너에서 호스팅됩니다. [GitHub 호스팅 러너 레퍼런스](../../reference/runners/github-hosted-runners.md#single-cpu-runners)를 참고하세요.

각 러너에는 러너 애플리케이션과 기타 도구가 미리 설치되어 있습니다. GitHub 호스팅 러너는 Ubuntu Linux, Windows, macOS 운영 체제로 제공됩니다. GitHub 호스팅 러너를 사용하면 머신 유지 관리와 업그레이드가 자동으로 처리됩니다.

표준 GitHub 호스팅 러너 옵션 중 하나를 선택하거나, GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용한다면 코어가 더 많은 러너나 GPU 프로세서로 구동되는 러너를 프로비저닝할 수 있습니다. 이러한 머신을 "대형 러너(larger runner)"라고 합니다. 자세한 내용은 [대형 러너](larger-runners.md)를 참고하세요.

대형 러너는 미리 구성된 자체 VM 이미지를 만들고 관리할 수 있는 사용자 지정 이미지도 지원합니다. 자세한 내용은 [사용자 지정 이미지](#custom-images)를 참고하세요.

GitHub 호스팅 러너를 사용하려면 업로드와 다운로드 속도가 초당 70킬로비트 이상인 네트워크 연결이 필요합니다.

## 러너 이미지

GitHub는 표준 호스팅 러너용 VM 이미지 세트를 자체적으로 유지 관리합니다. 이미지 목록과 이미지에 포함된 도구는 [`actions/runner-images`](https://github.com/actions/runner-images) 리포지토리에서 관리합니다.

### GitHub 소유 이미지에 미리 설치된 소프트웨어

GitHub 소유 이미지에 포함된 소프트웨어 도구는 매주 업데이트됩니다. 업데이트 과정은 며칠이 걸리며, `main` 브랜치에 있는 미리 설치된 소프트웨어 목록은 전체 배포가 끝난 뒤에 업데이트됩니다.

워크플로 로그에는 정확히 그 러너에 미리 설치된 도구의 링크가 들어 있습니다. 워크플로 로그에서 이 정보를 찾으려면 `Set up job` 섹션을 펼칩니다. 그 섹션 아래에서 `Runner Image` 섹션을 펼칩니다. `Included Software` 다음의 링크에 워크플로를 실행한 러너에 미리 설치된 도구가 설명되어 있습니다.

자세한 내용은 [워크플로 실행 기록 보기](../../how-tos/monitor-workflows/view-workflow-run-history.md)를 참고하세요.

GitHub 호스팅 러너에는 위 참조에 나열된 패키지 외에 운영 체제의 기본 내장 도구도 포함되어 있습니다. 예를 들어 Ubuntu와 macOS 러너에는 `grep`, `find`, `which` 등의 기본 도구가 포함됩니다.

Windows와 Ubuntu 러너 이미지의 빌드마다 소프트웨어 자재 명세서(SBOM)를 볼 수도 있습니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#reviewing-the-supply-chain-for-github-hosted-runners)를 참고하세요.

러너에 설치된 소프트웨어와 상호 작용할 때는 액션을 사용하는 것을 권장합니다. 이 방식에는 다음과 같은 장점이 있습니다.

- 대개 액션은 버전 선택, 인수 전달, 매개변수 같은 더 유연한 기능을 제공합니다.
- 소프트웨어 업데이트와 관계없이 워크플로에서 사용하는 도구 버전이 그대로 유지됩니다.

요청하고 싶은 도구가 있으면 [actions/runner-images](https://github.com/actions/runner-images)에 이슈를 열어 주세요. 이 리포지토리에는 러너의 모든 주요 소프트웨어 업데이트에 대한 공지도 있습니다.

!!! note "Note"

    - GitHub 호스팅 러너에 추가 소프트웨어를 설치할 수도 있습니다. [GitHub 호스팅 러너 사용자 지정하기](../../how-tos/manage-runners/github-hosted-runners/customize-runners.md)를 참고하세요.
    - 러너에서 중첩 가상화를 사용하는 것은 기술적으로 가능하지만 공식적으로 지원되지 않습니다. 중첩 VM의 사용은 실험적이며 사용자의 책임하에 이루어집니다. 안정성, 성능, 호환성에 대해 어떤 보장도 제공하지 않습니다.

### 사용자 지정 이미지

사용자 지정 이미지를 사용하면 GitHub가 제공하는 기본 이미지에서 시작해 워크플로 요구에 맞게 사용자 지정한 자체 VM 이미지를 빌드할 수 있습니다. 사용자 지정 이미지로 할 수 있는 일은 다음과 같습니다.

- 기존 워크플로 YAML 구문으로 사용자 지정 VM 이미지를 빌드합니다.
- 워크플로가 시작되기 전에 승인된 도구, 보안 패치, 종속성으로 환경을 미리 구성합니다.
- 모든 빌드에 걸쳐 일관되고 검증된 기본 환경을 만듭니다.

사용자 지정 이미지에는 리포지토리 코드, 컨테이너 이미지, 바이너리, 인증서, 기타 종속성을 포함할 수 있어 워크플로 전체에서 일관된 빌드 환경을 만들 수 있습니다. 이를 통해 공급망을 통제할 수 있습니다. 설정 시간을 줄이고, 빌드 성능을 개선하며, 이미지의 공격 표면을 줄여 보안을 강화하는 데도 도움이 됩니다. 관리자는 정책을 적용해 이미지 버전, 보존, 사용 기간을 관리함으로써 조직의 보안 및 규정 준수 요구 사항을 충족할 수도 있습니다.

사용자 지정 이미지는 대형 러너에서만 사용할 수 있습니다. 사용자 지정 이미지를 사용하는 작업에는 해당 러너와 같은 분당 요금이 청구됩니다. 사용자 지정 이미지의 스토리지는 GitHub Actions 스토리지로 측정되고 청구됩니다. 자세한 내용은 [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions#custom-image-storage)를 참고하세요.

사용자 지정 이미지를 시작하려면 [사용자 지정 이미지 사용하기](../../how-tos/manage-runners/larger-runners/use-custom-images.md)를 참고하세요.

## GitHub 호스팅 러너가 사용하는 클라우드 호스트

GitHub Actions는 조건에 맞는 Linux 작업의 러너 가용성을 높이기 위해 멀티 클라우드 컴퓨팅 풀을 사용합니다. 이러한 작업은 Amazon Web Services(AWS)나 Microsoft Azure에서 실행될 수 있습니다.

멀티 클라우드 컴퓨팅은 표준 2코어 및 4코어 Linux 러너와, 특수 구성이 없는 호환되는 2코어 및 4코어 대형 러너에 사용됩니다. Windows 러너나, 프라이빗 네트워킹 또는 기타 특수 구성을 사용하는 러너에는 적용되지 않습니다. 작업은 사용 가능한 클라우드 공급자에 자동으로 스케줄링됩니다.

!!! note "Note"

    멀티 클라우드 컴퓨팅이 도입되기 전에 GitHub 호스팅 Linux 러너를 사용했더라도 기존 러너 레이블과 워크플로 구문은 바뀌지 않습니다.

GitHub Free, GitHub Pro, GitHub Team의 조건에 맞는 러너는 자동으로 멀티 클라우드 컴퓨팅을 사용합니다. GitHub Enterprise Cloud를 사용하는 엔터프라이즈는 사용을 선택할 수 있습니다. [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/enterprise-cloud@latest/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise#enabling-multi-cloud-compute)를 참고하세요.

워크플로가 네트워크 허용 목록이나 Azure SDK 자격 증명에 의존한다면, 다른 클라우드 공급자에서 실행될 때 연결 또는 인증이 실패할 수 있습니다. [IP 주소 요구 사항](../../reference/runners/github-hosted-runners.md#ip-addresses)과 [Azure SDK 인증 문제 해결](../../how-tos/troubleshoot-workflows.md#azure-sdk-authentication-failures)을 검토하세요.

GitHub는 Windows 러너와 멀티 클라우드 컴퓨팅을 사용하지 않는 Linux 러너를 Azure의 가상 머신에서 호스팅합니다. Azure 가상 머신에서는 인바운드 ICMP 패킷이 차단되므로 ping이나 traceroute 명령이 동작하지 않을 수 있습니다. GitHub는 macOS 러너를 Azure 데이터 센터에서 호스팅합니다.

## 워크플로 연속성

GitHub Actions 서비스를 일시적으로 사용할 수 없을 때, 트리거된 후 30분 안에 대기열에 들어가지 못한 워크플로 실행은 폐기됩니다. 예를 들어 워크플로가 트리거되었는데 GitHub Actions 서비스를 31분 이상 사용할 수 없으면 그 워크플로 실행은 처리되지 않습니다.

또한 워크플로 실행이 대기열에 성공적으로 들어갔더라도 45분 안에 GitHub 호스팅 러너가 처리하지 않으면, 대기열에 있던 워크플로 실행은 폐기됩니다.

## `/etc/hosts` 파일

GitHub 호스팅 러너는 여러 암호화폐 채굴 풀과 악성 사이트에 대한 네트워크 접근을 차단하는 `/etc/hosts` 파일과 함께 프로비저닝됩니다. MiningMadness.com이나 cpu-pool.com 같은 호스트는 심각한 보안 위험이 되지 않도록 localhost로 다시 라우팅됩니다.
