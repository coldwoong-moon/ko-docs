<!-- 원문: https://docs.github.com/en/actions/tutorials/use-actions-runner-controller/get-started | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions Runner Controller 시작하기

이 튜토리얼에서는 Actions Runner Controller의 기본 사항을 사용해 봅니다.

## 사전 요구 사항

ARC를 사용하려면 다음이 있는지 확인하세요.

- Kubernetes 클러스터

    - 관리형 클라우드 환경에서는 AKS를 사용할 수 있습니다. 자세한 내용은 Azure 문서의 [Azure Kubernetes Service](https://azure.microsoft.com/en-us/products/kubernetes-service)를 참고하세요.
    - 로컬 설정에서는 minikube 또는 kind를 사용할 수 있습니다. 자세한 내용은 minikube 문서의 [minikube start](https://minikube.sigs.k8s.io/docs/start/)와 kind 문서의 [kind](https://kind.sigs.k8s.io/)를 참고하세요.

- Helm 3

    - 자세한 내용은 Helm 문서의 [Installing Helm](https://helm.sh/docs/intro/install/)을 참고하세요.

- ARC를 배포하는 데 필수는 아니지만, 프로덕션 워크플로에 ARC를 배포하기 전에 컨트롤러, 리스너, 임시 러너의 로그를 수집하고 보존하는 방법을 구현하는 것이 좋습니다.

## Actions Runner Controller 설치하기

1. 클러스터에 오퍼레이터와 CRD(사용자 지정 리소스 정의)를 설치하려면 다음을 수행합니다.

    1. Helm 차트에서 `NAMESPACE` 값을 오퍼레이터 파드를 만들려는 위치로 업데이트합니다. 이 네임스페이스는 Kubernetes API 서버에 대한 접근을 허용해야 합니다.
    1. Helm 차트를 설치합니다.

    다음 예는 최신 버전의 차트를 설치합니다. 특정 버전을 설치하려면 설치하려는 차트의 버전과 함께 `--version` 인수를 전달하면 됩니다. 릴리스 목록은 [GitHub Container Registry](https://github.com/actions/actions-runner-controller/pkgs/container/actions-runner-controller-charts%2Fgha-runner-scale-set-controller)에서 찾을 수 있습니다.

    ```bash
    NAMESPACE="arc-systems"
    helm install arc \
        --namespace "${NAMESPACE}" \
        --create-namespace \
        oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set-controller
    ```

    추가 Helm 구성 옵션은 ARC 문서의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml)을 참고하세요.

1. ARC가 GitHub에 인증할 수 있게 하려면 러너 스케일 세트에 대한 인증 방법을 선택합니다. 리포지토리 또는 조직 수준에서 러너를 등록하는 경우 GitHub App으로 인증하는 것이 좋습니다. 엔터프라이즈 수준에서 등록된 러너 스케일 세트에는 개인용 액세스 토큰(클래식) 인증이 필요합니다. 자세한 내용은 [GitHub API에 ARC 인증하기](../../how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api.md)를 참고하세요.

## 러너 스케일 세트 구성하기

1. 러너 스케일 세트를 구성하려면 ARC 구성의 값을 사용해 터미널에서 다음 명령을 실행합니다.

    명령을 실행할 때 다음 사항에 유의하세요.

    - `INSTALLATION_NAME` 값을 신중하게 업데이트하세요. 설치 이름은 워크플로에서 `runs-on`의 값으로 사용됩니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on)을 참고하세요.
    - `NAMESPACE` 값을 러너 파드를 만들려는 위치로 업데이트하세요.
    - `GITHUB_CONFIG_URL`을 리포지토리, 조직 또는 엔터프라이즈의 URL로 설정하세요. 이는 러너가 속하게 될 엔터티입니다.
    - 이 예에서는 초기 설정을 간단하게 하기 위해 개인용 액세스 토큰(클래식)을 사용합니다. 리포지토리 또는 조직 러너 스케일 세트의 경우 프로덕션 환경에서는 가능하면 GitHub App을 사용하세요.

    - 리포지토리 및 조직 러너의 경우 `GITHUB_PAT`를 `repo` 및 `admin:org` 스코프가 있는 GitHub 개인용 액세스 토큰(클래식)으로 설정하세요.

    - 이 예제 명령은 최신 버전의 Helm 차트를 설치합니다. 특정 버전을 설치하려면 설치하려는 차트의 버전과 함께 `--version` 인수를 전달하면 됩니다. 릴리스 목록은 [GitHub Container Registry](https://github.com/actions/actions-runner-controller/pkgs/container/actions-runner-controller-charts%2Fgha-runner-scale-set)에서 찾을 수 있습니다.

        !!! note "Note"

            - 보안 모범 사례로, 오퍼레이터 파드가 포함된 네임스페이스와 다른 네임스페이스에 러너 파드를 만드세요.
            - 보안 모범 사례로, Kubernetes 시크릿을 만들고 시크릿 참조를 전달하세요. CLI를 통해 시크릿을 일반 텍스트로 전달하면 보안 위험이 발생할 수 있습니다. 자세한 내용은 [Actions Runner Controller로 러너 스케일 세트 배포하기](../../how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets.md)를 참고하세요.

        ```bash
        INSTALLATION_NAME="arc-runner-set"
        NAMESPACE="arc-runners"
        GITHUB_CONFIG_URL="https://github.com/<your_enterprise/org/repo>"
        GITHUB_PAT="<PAT>"
        helm install "${INSTALLATION_NAME}" \
            --namespace "${NAMESPACE}" \
            --create-namespace \
            --set githubConfigUrl="${GITHUB_CONFIG_URL}" \
            --set githubConfigSecret.github_token="${GITHUB_PAT}" \
            oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set
        ```

        추가 Helm 구성 옵션은 ARC 문서의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

1. 터미널에서 다음 명령을 실행해 설치를 확인합니다.

    ```bash
    helm list -A
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```bash
    NAME            NAMESPACE       REVISION        UPDATED                                 STATUS          CHART                                       APP VERSION
    arc             arc-systems     1               2023-04-12 11:45:59.152090536 +0000 UTC deployed        gha-runner-scale-set-controller-0.4.0       0.4.0
    arc-runner-set  arc-runners     1               2023-04-12 11:46:13.451041354 +0000 UTC deployed        gha-runner-scale-set-0.4.0                  0.4.0
    ```

1. 관리자 파드를 확인하려면 터미널에서 다음 명령을 실행합니다.

    ```bash
    kubectl get pods -n arc-systems
    ```

    모든 항목이 성공적으로 설치되었으면 파드의 상태가 **Running**으로 표시됩니다.

    ```bash
    NAME                                                   READY   STATUS    RESTARTS   AGE
    arc-gha-runner-scale-set-controller-594cdc976f-m7cjs   1/1     Running   0          64s
    arc-runner-set-754b578d-listener                       1/1     Running   0          12s
    ```

설치에 성공하지 못한 경우 문제 해결 정보는 [Actions Runner Controller 오류 해결하기](troubleshoot.md)를 참고하세요.

## 러너 스케일 세트 사용하기

이제 러너 스케일 세트의 러너를 사용하는 간단한 테스트 워크플로를 만들고 실행합니다.

1. 리포지토리에 다음 예와 비슷한 워크플로를 만듭니다. `runs-on` 값은 자동 크기 조정 러너 세트를 설치할 때 사용한 Helm 설치 이름과 일치해야 합니다.

    리포지토리에 워크플로를 추가하는 방법에 대한 자세한 내용은 [GitHub Actions 빠른 시작](../../get-started/quickstart.md#creating-your-first-workflow)을 참고하세요.

    ```yaml
    name: Actions Runner Controller Demo
    on:
      workflow_dispatch:

    jobs:
      Explore-GitHub-Actions:
        # You need to use the INSTALLATION_NAME from the previous step
        runs-on: arc-runner-set
        steps:
        - run: echo "🎉 This job uses runner scale set runners!"
    ```

1. 리포지토리에 워크플로를 추가한 후 워크플로를 수동으로 트리거합니다. 자세한 내용은 [워크플로 수동 실행하기](../../how-tos/manage-workflow-runs/manually-run-a-workflow.md)를 참고하세요.

1. 워크플로가 실행되는 동안 러너 파드가 만들어지는 것을 보려면 터미널에서 다음 명령을 실행합니다.

    ```bash
    kubectl get pods -n arc-runners -w
    ```

    성공적인 출력은 다음과 비슷합니다.

    ```bash
    NAMESPACE     NAME                                                  READY   STATUS    RESTARTS      AGE
    arc-runners   arc-runner-set-rmrgw-runner-p9p5n                     1/1     Running   0             21s
    ```

## 다음 단계

Actions Runner Controller를 사용하면 GitHub Actions 러너를 효율적으로 관리할 수 있습니다. 시작할 준비가 되셨나요? 다음은 ARC의 다음 단계를 진행하는 데 도움이 되는 리소스입니다.

- 자세한 인증 정보는 [GitHub API에 ARC 인증하기](../../how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api.md)를 참고하세요.
- 워크플로에서 ARC 러너를 사용하는 데 도움이 필요하면 [워크플로에서 Actions Runner Controller 러너 사용하기](../../how-tos/manage-runners/use-actions-runner-controller/use-arc-in-a-workflow.md)를 참고하세요.
- 배포 정보는 [Actions Runner Controller로 러너 스케일 세트 배포하기](../../how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets.md)를 참고하세요.

## 법적 고지

일부 내용은 Apache-2.0 라이선스에 따라 https://github.com/actions/actions-runner-controller/ 에서 가져와 수정했습니다.

```text
Copyright 2019 Moto Ishizawa

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
