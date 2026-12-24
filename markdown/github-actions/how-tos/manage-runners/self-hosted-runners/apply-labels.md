<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/apply-labels | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너에 레이블 사용하기

레이블을 사용해 특성에 따라 자체 호스팅 러너를 정리할 수 있습니다.

레이블을 사용해 작업을 특정 유형의 자체 호스팅 러너로 라우팅하는 방법에 대한 자세한 내용은 [워크플로에서 자체 호스팅 러너 사용하기](use-in-a-workflow.md)를 참고하세요. 특정 그룹의 러너로 작업을 라우팅할 수도 있습니다. 자세한 내용은 [작업의 러너 선택하기](../../write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job.md#choosing-runners-in-a-group)를 참고하세요.

자체 호스팅 러너는 GitHub의 리포지토리, 조직 또는 엔터프라이즈 계정 설정에 있을 수 있습니다. 자체 호스팅 러너를 관리하려면 자체 호스팅 러너가 추가된 위치에 따라 다음 권한이 있어야 합니다.

- **사용자 리포지토리:** 리포지토리 소유자여야 합니다.
- **조직:** 조직 소유자여야 합니다.
- **조직 리포지토리:** 조직 소유자이거나 리포지토리에 대한 관리자 액세스 권한이 있어야 합니다.

## 사용자 지정 레이블 만들기

리포지토리 및 조직 수준에서 러너의 사용자 지정 레이블을 만들 수 있습니다.

- [리포지토리 러너의 사용자 지정 레이블 만들기](#creating-a-custom-label-for-a-repository-runner)
- [조직 러너의 사용자 지정 레이블 만들기](#creating-a-custom-label-for-an-organization-runner)

!!! note "Note"

    레이블은 대소문자를 구분하지 않습니다.

### 리포지토리 러너의 사용자 지정 레이블 만들기

1. 자체 호스팅 러너 그룹이 등록된 리포지토리의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 구성하려는 러너의 이름을 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. "Find or create a label" 필드에 새 레이블의 이름을 입력하고 **Create new label**을 클릭합니다. 사용자 지정 레이블이 만들어지고 자체 호스팅 러너에 할당됩니다. 사용자 지정 레이블은 자체 호스팅 러너에서 제거할 수 있지만 현재 수동으로 삭제할 수는 없습니다. 러너에 할당되지 않은 미사용 레이블은 24시간 이내에 자동으로 삭제됩니다.

### 조직 러너의 사용자 지정 레이블 만들기

1. 자체 호스팅 러너 그룹이 등록된 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. 러너 목록에서 구성하려는 러너의 이름을 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. "Find or create a label" 필드에 새 레이블의 이름을 입력하고 **Create new label**을 클릭합니다. 사용자 지정 레이블이 만들어지고 자체 호스팅 러너에 할당됩니다. 사용자 지정 레이블은 자체 호스팅 러너에서 제거할 수 있지만 현재 수동으로 삭제할 수는 없습니다. 러너에 할당되지 않은 미사용 레이블은 24시간 이내에 자동으로 삭제됩니다.

## 자체 호스팅 러너에 레이블 할당하기

리포지토리 및 조직 수준에서 자체 호스팅 러너에 레이블을 할당할 수 있습니다.

- [리포지토리 러너에 레이블 할당하기](#assigning-a-label-to-a-repository-runner)
- [조직 러너에 레이블 할당하기](#assigning-a-label-to-an-organization-runner)

### 리포지토리 러너에 레이블 할당하기

1. 자체 호스팅 러너 그룹이 등록된 리포지토리의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. 자체 호스팅 러너에 레이블을 할당하려면 "Find or create a label" 필드에서 레이블을 클릭합니다.

### 조직 러너에 레이블 할당하기

1. 자체 호스팅 러너 그룹이 등록된 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. 자체 호스팅 러너에 레이블을 할당하려면 "Find or create a label" 필드에서 레이블을 클릭합니다.

## 자체 호스팅 러너에서 사용자 지정 레이블 제거하기

리포지토리 및 조직 수준에서 자체 호스팅 러너의 사용자 지정 레이블을 제거할 수 있습니다.

- [리포지토리 러너에서 사용자 지정 레이블 제거하기](#removing-a-custom-label-from-a-repository-runner)
- [조직 러너에서 사용자 지정 레이블 제거하기](#removing-a-custom-label-from-an-organization-runner)

### 리포지토리 러너에서 사용자 지정 레이블 제거하기

1. 자체 호스팅 러너 그룹이 등록된 리포지토리의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. "Find or create a label" 필드에서 할당된 레이블은 ![체크 아이콘](../../../../../github-actions/img/octicon-check.svg){width="16"} 아이콘으로 표시됩니다. 표시된 레이블을 클릭하면 자체 호스팅 러너에서 할당이 해제됩니다.

### 조직 러너에서 사용자 지정 레이블 제거하기

1. 자체 호스팅 러너 그룹이 등록된 조직의 기본 페이지로 이동합니다.
1. **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. "Labels" 섹션에서 ![톱니바퀴 아이콘](../../../../../github-actions/img/octicon-gear.svg){width="16"}을 클릭합니다.
1. "Find or create a label" 필드에서 할당된 레이블은 ![체크 아이콘](../../../../../github-actions/img/octicon-check.svg){width="16"} 아이콘으로 표시됩니다. 표시된 레이블을 클릭하면 자체 호스팅 러너에서 할당이 해제됩니다.

## 프로그래밍 방식으로 레이블 할당하기

러너를 만든 후나 초기 구성 중에 프로그래밍 방식으로 자체 호스팅 러너에 레이블을 할당할 수 있습니다.

- 기존 자체 호스팅 러너에 프로그래밍 방식으로 레이블을 할당하려면 REST API를 사용해야 합니다. 자세한 내용은 [자체 호스팅 러너용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/self-hosted-runners)를 참고하세요.
- 초기 러너 구성 중에 자체 호스팅 러너에 프로그래밍 방식으로 레이블을 할당하려면 `labels` 매개변수를 사용해 `config` 스크립트에 레이블 이름을 전달하면 됩니다.

    !!! note "Note"

        `config` 스크립트를 사용해 기존 자체 호스팅 러너에 레이블을 할당할 수는 없습니다.

    예를 들어 다음 명령은 새 자체 호스팅 러너를 구성할 때 `gpu`라는 레이블을 할당합니다.

    ```shell
    ./config.sh --url <REPOSITORY_URL> --token <REGISTRATION_TOKEN> --labels gpu
    ```

    레이블이 아직 없으면 만들어집니다. 이 방식을 사용해 `x64`나 `linux` 같은 기본 레이블을 러너에 할당할 수도 있습니다. 구성 스크립트를 사용해 기본 레이블을 할당하면 GitHub Actions는 이를 주어진 그대로 받아들이며 러너가 실제로 해당 운영 체제나 아키텍처를 사용하는지 확인하지 않습니다.

    쉼표로 구분해 여러 레이블을 할당할 수 있습니다. 예를 들면 다음과 같습니다.

    ```shell
    ./config.sh --url <REPOSITORY_URL> --token <REGISTRATION_TOKEN> --labels gpu,x64,linux
    ```

    !!! note "Note"

        기존 러너를 교체하면 모든 사용자 지정 레이블을 다시 할당해야 합니다.
