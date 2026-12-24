<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포와 환경

배포 보호 규칙, 환경 시크릿, 환경 변수에 대한 정보를 찾아보세요.

## 배포 보호 규칙

배포 보호 규칙은 환경을 참조하는 작업이 진행되기 전에 특정 조건을 통과하도록 요구합니다. 배포 보호 규칙을 사용해 수동 승인을 요구하거나, 작업을 지연시키거나, 환경을 특정 브랜치로 제한할 수 있습니다. 또한 GitHub Apps 기반의 사용자 지정 보호 규칙을 만들고 구현해, GitHub에 구성된 환경을 참조하는 배포를 타사 시스템으로 제어할 수도 있습니다.

타사 시스템은 배포를 환경에 안전하게 롤아웃하기 전에 준비 상태를 평가하는 데 사용하는 관찰 가능성 시스템, 변경 관리 시스템, 코드 품질 시스템 또는 기타 수동 구성일 수 있습니다.

!!! note "Note"

    리포지토리에는 GitHub Apps 기반 배포 보호 규칙을 원하는 수만큼 설치할 수 있습니다. 하지만 한 환경에서 동시에 활성화할 수 있는 배포 보호 규칙은 최대 6개입니다.

### 필수 검토자

필수 검토자를 사용하면 환경을 참조하는 워크플로 작업을 특정 사람이나 팀이 승인하도록 요구할 수 있습니다. 최대 6명의 사용자 또는 팀을 검토자로 나열할 수 있습니다. 검토자는 리포지토리에 대해 최소한 읽기 권한이 있어야 합니다. 작업이 진행되려면 필수 검토자 중 한 명만 작업을 승인하면 됩니다.

보호된 환경에 대한 배포에서 자체 검토를 방지하는 옵션도 있습니다. 이 설정을 활성화하면 배포를 시작한 사용자는 필수 검토자인 경우에도 배포 작업을 승인할 수 없습니다. 이렇게 하면 보호된 환경에 대한 배포를 항상 두 명 이상이 검토하게 됩니다.

필수 검토자가 있는 환경을 참조하는 작업을 검토하는 방법에 대한 자세한 내용은 [배포 검토하기](../../how-tos/deploy/configure-and-manage-deployments/review-deployments.md)를 참고하세요.

!!! note "Note"

    GitHub Free, GitHub Pro 또는 GitHub Team 플랜을 사용하는 경우 필수 검토자는 공개 리포지토리에서만 사용할 수 있습니다.

### 대기 타이머

대기 타이머를 사용하면 작업이 처음 트리거된 후 특정 시간 동안 작업을 지연시킬 수 있습니다. 시간(분)은 1에서 43,200(30일) 사이의 정수여야 합니다. 대기 시간은 청구 가능한 시간에 포함되지 않습니다.

!!! note "Note"

    GitHub Free, GitHub Pro 또는 GitHub Team 플랜을 사용하는 경우 대기 타이머는 공개 리포지토리에서만 사용할 수 있습니다.

### 배포 브랜치 및 태그

배포 브랜치 및 태그를 사용하면 환경에 배포할 수 있는 브랜치와 태그를 제한할 수 있습니다. 환경의 배포 브랜치 및 태그 옵션은 다음과 같습니다.

- **제한 없음:** 환경에 배포할 수 있는 브랜치나 태그에 제한이 없습니다.
- **보호된 브랜치만:** 브랜치 보호 규칙이 활성화된 브랜치만 환경에 배포할 수 있습니다. 리포지토리의 어떤 브랜치에도 브랜치 보호 규칙이 정의되어 있지 않으면 모든 브랜치가 배포할 수 있습니다. 브랜치 보호 규칙에 대한 자세한 내용은 [보호된 브랜치 소개](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)를 참고하세요.

    !!! note "Note"

        보호된 브랜치와 이름이 같은 태그로 트리거된 배포 워크플로 실행과, 보호된 브랜치 이름과 일치하는 브랜치가 있는 포크로 트리거된 배포 워크플로 실행은 환경에 배포할 수 없습니다.

- **선택한 브랜치 및 태그:** 지정한 이름 패턴과 일치하는 브랜치와 태그만 환경에 배포할 수 있습니다.

    배포 브랜치 또는 태그 규칙은 워크플로 실행의 `GITHUB_REF`와 비교됩니다. 각 워크플로 트리거의 `GITHUB_REF` 값은 [워크플로를 트리거하는 이벤트](events-that-trigger-workflows.md)를 참고하세요. `releases/*`를 배포 브랜치 또는 태그 규칙으로 지정하면 이름이 `releases/`로 시작하는 `GITHUB_REF`만 환경에 배포할 수 있습니다. `refs/pull/*/merge`에 대한 브랜치 규칙을 하나 더 추가하면 `pull_request` 이벤트로 트리거된 워크플로도 환경에 배포할 수 있습니다. 와일드카드 문자는 `/`와 일치하지 않습니다. `release/`로 시작하고 추가로 슬래시 하나를 포함하는 브랜치나 태그와 일치시키려면 `release/*/*`를 사용하세요. 배포 브랜치의 구문 옵션에 대한 자세한 내용은 [Ruby `File.fnmatch` 문서](https://ruby-doc.org/core-2.5.1/File.html#method-c-fnmatch)를 참고하세요.

    !!! note "Note"

        이름 패턴은 브랜치나 태그에 대해 개별적으로 구성해야 합니다.

!!! note "Note"

    배포 브랜치 및 태그는 모든 공개 리포지토리에서 사용할 수 있습니다. GitHub Pro 또는 GitHub Team 플랜 사용자의 경우 비공개 리포지토리에서도 배포 브랜치 및 태그를 사용할 수 있습니다.

### 관리자가 구성된 보호 규칙을 우회하도록 허용하기

기본적으로 관리자는 보호 규칙을 우회하고 특정 환경에 배포를 강제할 수 있습니다. 자세한 내용은 [배포 검토하기](../../how-tos/deploy/configure-and-manage-deployments/review-deployments.md#bypassing-deployment-protection-rules)를 참고하세요.

또는 환경에 대한 모든 배포에서 보호 규칙을 우회하지 못하도록 환경을 구성할 수 있습니다.

!!! note "Note"

    관리자가 보호 규칙을 우회하도록 허용하는 기능은 GitHub Free, GitHub Pro, GitHub Team 플랜 사용자의 경우 공개 리포지토리에서만 사용할 수 있습니다.

### 사용자 지정 배포 보호 규칙

!!! note "Note"

    사용자 지정 배포 보호 규칙은 현재 공개 미리 보기이며 변경될 수 있습니다.

자체 사용자 지정 보호 규칙을 활성화해 타사 서비스로 배포를 게이트할 수 있습니다. 예를 들어 Datadog, Honeycomb, ServiceNow 같은 서비스를 사용해 GitHub에 대한 배포의 자동 승인을 제공할 수 있습니다. 자세한 내용은 [사용자 지정 배포 보호 규칙 만들기](../../how-tos/deploy/configure-and-manage-deployments/create-custom-protection-rules.md)를 참고하세요.

사용자 지정 배포 보호 규칙을 만들어 리포지토리에 설치하면 리포지토리의 모든 환경에 대해 사용자 지정 배포 보호 규칙을 활성화할 수 있습니다. 사용자 지정 배포 보호 규칙을 구성하고 활성화하는 방법에 대한 자세한 내용은 [사용자 지정 배포 보호 규칙 구성하기](../../how-tos/deploy/configure-and-manage-deployments/configure-custom-protection-rules.md)를 참고하세요.

!!! note "Note"

    사용자 지정 배포 보호 규칙은 GitHub Free, GitHub Pro, GitHub Team 플랜 사용자의 경우 공개 리포지토리에서만 사용할 수 있습니다.

## 환경 시크릿

환경에 저장된 시크릿은 해당 환경을 참조하는 워크플로 작업에서만 사용할 수 있습니다. 환경에 승인이 필요한 경우 필수 검토자 중 한 명이 승인할 때까지 작업이 환경 시크릿에 액세스할 수 없습니다. 시크릿에 대한 자세한 내용은 [시크릿](../../concepts/security/secrets.md)을 참고하세요.

!!! note "Note"

    - 자체 호스팅 러너에서 실행되는 워크플로는 환경을 사용하더라도 격리된 컨테이너에서 실행되지 않습니다. 환경 시크릿은 리포지토리 및 조직 시크릿과 같은 수준의 보안으로 취급해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../security/secure-use.md#hardening-for-self-hosted-runners)를 참고하세요.
    - GitHub Free를 사용하는 경우 환경 시크릿은 공개 리포지토리에서만 사용할 수 있습니다. 비공개 또는 내부 리포지토리에서 환경 시크릿에 액세스하려면 GitHub Pro, GitHub Team 또는 GitHub Enterprise를 사용해야 합니다. 플랜 전환에 대한 자세한 내용은 [계정 요금제 업그레이드하기](https://docs.github.com/en/billing/how-tos/manage-plan-and-licenses/upgrade-plan)를 참고하세요.

## 환경 변수

환경에 저장된 변수는 해당 환경을 참조하는 워크플로 작업에서만 사용할 수 있습니다. 이러한 변수는 [`vars`](contexts.md#vars-context) 컨텍스트를 사용해서만 액세스할 수 있습니다. 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

!!! note "Note"

    환경 변수는 모든 공개 리포지토리에서 사용할 수 있습니다. GitHub Pro 또는 GitHub Team 플랜 사용자의 경우 비공개 리포지토리에서도 환경 변수를 사용할 수 있습니다.
