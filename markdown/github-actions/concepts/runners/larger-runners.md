<!-- 원문: https://docs.github.com/en/actions/concepts/runners/larger-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 대형 러너

러너 그룹, 동시성 정책, 세분화된 접근 제어를 사용해 GitHub 호스팅 대형 러너로 워크플로를 구성하고 통제합니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    대형 러너는 GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용하는 조직과 엔터프라이즈만 사용할 수 있습니다.

## 대형 러너 소개

대형 러너는 [표준 GitHub 호스팅 러너](../../reference/runners/github-hosted-runners.md#supported-runners-and-hardware-resources)보다 리소스가 많은 관리형 가상 머신입니다. 다음과 같은 고급 기능을 제공합니다.

- 더 많은 RAM, CPU, 디스크 공간
- 고정 IP 주소
- Azure 프라이빗 네트워킹
- 러너를 그룹으로 묶는 기능
- 동시 워크플로를 지원하는 자동 확장
- GPU 기반 러너

이러한 대형 러너는 GitHub가 호스팅하며, 러너 애플리케이션과 기타 도구가 미리 설치되어 있습니다.

## 대형 러너로 할 수 있는 일

모든 대형 러너는 다음 기능을 지원합니다.

- **러너 그룹**: 러너를 정리하고 러너를 사용할 수 있는 리포지토리를 제어합니다.
- **자동 확장**: 워크로드 수요에 따라 러너를 늘리거나 줄입니다.
- **동시성 제어**: 동시에 실행할 수 있는 작업 수를 제한합니다.

다음 기능은 Linux와 Windows 러너에서만 사용할 수 있습니다.

- **고정 IP 주소**: 특정 범위의 고정 IP 주소를 러너에 할당해 방화벽 허용 목록을 구성할 수 있습니다.
- **사용자 지정 이미지**: 사용자 지정 러너 이미지로 종속성을 미리 설치하고 설정 시간을 줄입니다.
- **Azure 프라이빗 네트워킹**: 러너를 Azure 프라이빗 네트워크에 연결합니다.

## 코드 스캐닝 기본 설정용 대형 러너 소개

다음과 같은 경우 코드 스캐닝 기본 설정에 대형 러너를 구성하는 것을 고려하세요.

- 표준 GitHub 호스팅 러너로 실행하는 스캔이 너무 오래 걸립니다.
- 표준 GitHub 호스팅 러너로 실행하는 스캔에서 메모리 또는 디스크 오류가 발생합니다.
- 자체 호스팅 러너를 사용하지 않고 러너 크기, 러너 이미지, 작업 동시성 같은 코드 스캐닝 러너의 측면을 사용자 지정하고 싶습니다.

코드 스캐닝 기본 설정용 대형 러너를 구성하는 방법에 대한 자세한 내용은 [기본 설정용 대형 러너 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/configure-larger-runners)를 참고하세요.

## 청구

!!! note "Note"

    사용 가능한 경우, 대형 러너 비용은 GitHub Team과 GitHub Enterprise Cloud 계정에 포함된 컴퓨팅 사용량에서 차감될 수 있습니다. 포함된 금액을 모두 사용한 뒤에는 분당 요금으로 청구됩니다. 공개 리포지토리에서의 사용량도 분당 요금으로 청구됩니다.

대형 러너는 표준 GitHub 호스팅 러너와 다르게 청구됩니다. 대형 러너에는 워크플로가 실행된 시간만큼만 분당 요금이 청구됩니다. 워크플로가 사용하지 않는 대형 러너를 만들어 두는 데는 비용이 들지 않습니다. 자세한 내용은 [Actions 러너 요금](https://docs.github.com/en/billing/reference/actions-runner-pricing)을 참고하세요.

## 다음 단계

대형 러너 사용을 시작하려면 [대형 러너 관리하기](../../how-tos/manage-runners/larger-runners/manage-larger-runners.md)를 참고하세요.

대형 러너 사용에 대한 레퍼런스 정보는 [대형 러너 레퍼런스](../../reference/runners/larger-runners.md)를 참고하세요.
