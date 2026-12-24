<!-- 원문: https://docs.github.com/en/actions/concepts/runners/actions-runner-controller | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions Runner Controller

러너를 직접 호스팅하고 GitHub Actions 워크플로에서 작업을 실행하는 환경을 사용자 지정할 수 있습니다.

## Actions Runner Controller 소개

Actions Runner Controller(ARC)는 GitHub Actions용 자체 호스팅 러너를 오케스트레이션하고 확장하는 Kubernetes 오퍼레이터입니다. 자세한 내용은 Kubernetes 문서의 [Operator pattern](https://kubernetes.io/docs/concepts/extend-kubernetes/operator/)을 참고하세요.

ARC를 사용하면 리포지토리, 조직, 엔터프라이즈에서 실행 중인 워크플로 수에 따라 자동으로 확장되는 러너 스케일 세트를 만들 수 있습니다. 제어되는 러너는 임시(ephemeral)이고 컨테이너 기반일 수 있으므로, 새 러너 인스턴스를 빠르고 깔끔하게 늘리거나 줄일 수 있습니다. 자동 확장에 대한 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../reference/runners/self-hosted-runners.md)를 참고하세요.

다음 다이어그램은 ARC의 자동 확장 러너 스케일 세트 모드의 아키텍처를 보여 줍니다.

!!! note "Note"

    다음 다이어그램을 더 크게 보려면 Actions Runner Controller 리포지토리의 [Autoscaling Runner Scale Sets mode](https://github.com/actions/actions-runner-controller/blob/master/docs/gha-runner-scale-set-controller/README.md#how-it-works) 문서를 참고하세요.

![ARC의 자동 확장 러너 ScaleSet 모드를 보여 주는 다이어그램.](../../../../github-actions/img/help/actions/arc-diagram.png.webp)

1. 제공된 Helm 차트로 Actions Runner Controller를 설치하면 지정한 네임스페이스에 컨트롤러 매니저 파드가 배포됩니다. 제공된 Helm 차트나 사용자 지정한 매니페스트 파일을 통해 새 AutoScalingRunnerSet 리소스가 배포됩니다. AutoScalingRunnerSet Controller는 GitHub의 API를 호출해 러너 스케일 세트가 속할 러너 그룹 ID를 가져옵니다.
1. AutoScalingRunnerSet Controller는 Runner ScaleSet Listener 리소스를 만들기 전에 API를 한 번 더 호출해 GitHub Actions 서비스에서 러너 스케일 세트를 가져오거나 만듭니다.
1. AutoScalingListener Controller가 Runner ScaleSet Listener 파드를 배포합니다. 이 파드에서 리스너 애플리케이션은 GitHub Actions Service에 연결해 인증하고 HTTPS 롱 폴 연결을 맺습니다. 리스너는 GitHub Actions Service에서 `Job Available` 메시지를 받을 때까지 유휴 상태로 있습니다.
1. 리포지토리에서 워크플로 실행이 트리거되면, GitHub Actions Service는 `runs-on` 키가 러너 스케일 세트의 이름이나 러너 스케일 세트 또는 자체 호스팅 러너의 레이블과 일치하는 러너 또는 러너 스케일 세트로 개별 작업 실행을 전달합니다.
1. Runner ScaleSet Listener는 `Job Available` 메시지를 받으면 원하는 수까지 확장할 수 있는지 확인합니다. 확장할 수 있으면 Runner ScaleSet Listener가 메시지를 확인 응답합니다.
1. Runner ScaleSet Listener는 Service Account와 그 계정에 바인딩된 Role을 사용해 Kubernetes API로 HTTPS 호출을 보내, 원하는 레플리카 수로 Ephemeral RunnerSet 리소스를 패치합니다.
1. Ephemeral RunnerSet은 새 러너를 만들려고 시도하고, EphemeralRunner Controller는 이 러너들을 등록하기 위한 JIT(Just-in-Time) 구성 토큰을 요청합니다. 컨트롤러는 러너 파드를 만들려고 시도합니다. 파드의 상태가 `failed`이면 컨트롤러가 최대 5번까지 재시도합니다. 24시간이 지나도 작업을 수락하는 러너가 없으면 GitHub Actions Service가 작업의 할당을 해제합니다.
1. 러너 파드가 만들어지면 파드의 러너 애플리케이션은 JIT 구성 토큰을 사용해 GitHub Actions Service에 자신을 등록합니다. 그런 다음 실행에 필요한 작업 세부 정보를 받기 위해 또 다른 HTTPS 롱 폴 연결을 맺습니다.
1. GitHub Actions Service는 러너 등록을 확인하고 작업 실행 세부 정보를 전달합니다.
1. 작업이 실행되는 동안 러너는 로그와 작업 실행 상태를 GitHub Actions Service에 계속 전달합니다.
1. 러너가 작업을 성공적으로 완료하면 EphemeralRunner Controller는 GitHub Actions Service에 러너를 삭제할 수 있는지 확인합니다. 삭제할 수 있으면 Ephemeral RunnerSet이 러너를 삭제합니다.

## Actions Runner Controller 구성 요소

ARC는 여러 리소스로 이루어지며, 그중 일부는 ARC 전용으로 만들어집니다. ARC 배포는 이러한 리소스를 Kubernetes 클러스터에 적용합니다. 적용하면 자체 호스팅 러너의 컨테이너가 들어 있는 파드 모음이 만들어집니다. ARC를 사용하면 GitHub가 이 러너 컨테이너를 자체 호스팅 러너로 취급하고 필요에 따라 작업을 할당할 수 있습니다.

ARC가 배포하는 각 리소스에는 다음으로 구성된 이름이 부여됩니다.

- 설치 이름: Helm 차트를 설치할 때 지정하는 설치 이름입니다.
- 리소스 식별 접미사: 리소스 유형을 식별하는 문자열입니다. 이 값은 구성할 수 없습니다.

!!! note "Note"

    리소스 이름의 길이 제한은 Kubernetes 버전마다 다릅니다. 리소스 이름의 길이 제한은 설치 이름의 길이와 리소스 식별 접미사의 길이를 더해 계산합니다. 리소스 이름이 예약된 길이보다 길면 오류가 발생합니다.

### `gha-runner-scale-set-controller`가 배포하는 리소스

| 템플릿 | 리소스 종류 | 이름 | 예약된 길이 | 설명 | 비고 |
|-------|---------------|------|-----------------|-------------|-------|
| `deployment.yaml` | Deployment | INSTALLATION_NAME-gha-rs-controller | 18  | controller-manager를 실행하는 리소스 | 이 리소스가 만드는 파드에는 ReplicaSet 접미사와 Pod 접미사가 붙습니다. |
| `serviceaccount.yaml` | ServiceAccount | INSTALLATION_NAME-gha-rs-controller | 18 | `values.yaml`의 `serviceAccount.create`가 true로 설정되면 만들어집니다. | 이름은 `values.yaml`에서 사용자 지정할 수 있습니다. |
| `manager_cluster_role.yaml` | ClusterRole | INSTALLATION_NAME-gha-rs-controller | 18 | 컨트롤러 매니저용 ClusterRole | `flags.watchSingleNamespace` 값이 비어 있으면 만들어집니다. |
| `manager_cluster_role_binding.yaml` | ClusterRoleBinding | INSTALLATION_NAME-gha-rs-controller | 18 | 컨트롤러 매니저용 ClusterRoleBinding | `flags.watchSingleNamespace` 값이 비어 있으면 만들어집니다. |
| `manager_single_namespace_controller_role.yaml` | Role | INSTALLATION_NAME-gha-rs-controller-single-namespace | 35 | 컨트롤러 매니저용 Role | `flags.watchSingleNamespace` 값이 설정되면 만들어집니다. |
| `manager_single_namespace_controller_role_binding.yaml` | RoleBinding | INSTALLATION_NAME-gha-rs-controller-single-namespace | 35 | 컨트롤러 매니저용 RoleBinding | `flags.watchSingleNamespace` 값이 설정되면 만들어집니다. |
| `manager_single_namespace_watch_role.yaml` | Role | INSTALLATION_NAME-gha-rs-controller-single-namespace-watch | 41 | 구성된 네임스페이스의 컨트롤러 매니저용 Role | `flags.watchSingleNamespace` 값이 설정되면 만들어집니다. |
| `manager_single_namespace_watch_role_binding.yaml` | RoleBinding | INSTALLATION_NAME-gha-rs-controller-single-namespace-watch | 41 | 구성된 네임스페이스의 컨트롤러 매니저용 RoleBinding | `flags.watchSingleNamespace` 값이 설정되면 만들어집니다. |
| `manager_listener_role.yaml` | Role | INSTALLATION_NAME-gha-rs-controller-listener | 26 | 리스너용 Role | 항상 만들어집니다. |
| `manager_listener_role_binding.yaml `| RoleBinding | INSTALLATION_NAME-gha-rs-controller-listener | 26 | 리스너용 RoleBinding  | 항상 만들어지며, 리스너 역할을 `serviceaccount.yaml`로 만들거나 `values.yaml`로 구성한 서비스 계정에 바인딩합니다. |

### `gha-runner-scale-set`이 배포하는 리소스

| 템플릿 | 리소스 종류 | 이름 | 예약된 길이 | 설명 | 비고 |
|-------|---------------|------|-----------------|-------------|-------|
| `autoscalingrunnerset.yaml` | AutoscalingRunnerSet | INSTALLATION_NAME | 0 | 스케일 세트를 다루는 최상위 리소스 | 이름의 길이는 45자로 제한됩니다. |
| `no_permission_service_account.yaml` | ServiceAccount | INSTALLATION_NAME-gha-rs-no-permission | 21 | 러너 컨테이너에 마운트되는 서비스 계정 | 컨테이너 모드가 "kubernetes"가 아니고 `template.spec.serviceAccountName`이 지정되지 않으면 만들어집니다. |
| `githubsecret.yaml` | Secret | INSTALLATION_NAME-gha-rs-github-secret | 20 | GitHub API에 인증하는 데 필요한 값이 들어 있는 시크릿 | `githubConfigSecret`이 객체이면 만들어집니다. 문자열을 제공하면 이 시크릿은 만들어지지 않습니다. |
| `manager_role.yaml` | Role | INSTALLATION_NAME-gha-rs-manager | 15 | 매니저가 자동 확장 러너 세트의 네임스페이스에 있는 리소스를 조정(reconcile)할 수 있도록 제공되는 Role  | 항상 만들어집니다. |
| `manager_role_binding.yaml` | RoleBinding | INSTALLATION_NAME-gha-rs-manager | 15 | manager_role을 매니저 서비스 계정에 바인딩합니다.  | 항상 만들어집니다. |
| `kube_mode_role.yaml` | Role | INSTALLATION_NAME-gha-rs-kube-mode | 17 | 훅에 필요한 권한을 제공하는 Role  | 컨테이너 모드가 "kubernetes"로 설정되고 `template.spec.serviceAccount`가 제공되지 않으면 만들어집니다. |
| `kube_mode_serviceaccount.yaml` | ServiceAccount | INSTALLATION_NAME-gha-rs-kube-mode | 17 | 러너 파드에 바인딩되는 서비스 계정입니다.  | 컨테이너 모드가 "kubernetes"로 설정되고 `template.spec.serviceAccount`가 제공되지 않으면 만들어집니다. |

### 사용자 지정 리소스 소개

ARC는 여러 사용자 지정 리소스 정의(CRD)로 이루어집니다. 사용자 지정 리소스에 대한 자세한 내용은 Kubernetes 문서의 [Custom Resources](https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/)를 참고하세요. ARC에 사용되는 사용자 지정 리소스 정의의 목록은 다음 API 스키마 정의에서 확인할 수 있습니다.

- [actions.github.com/v1alpha1](https://pkg.go.dev/github.com/actions/actions-runner-controller/apis/actions.github.com/v1alpha1)
- [actions.summerwind.net/v1alpha1](https://pkg.go.dev/github.com/actions/actions-runner-controller/apis/actions.summerwind.net/v1alpha1)

사용자 지정 리소스는 Kubernetes API의 확장이므로 기본 Kubernetes 설치에서는 사용할 수 없습니다. ARC를 사용하려면 이러한 사용자 지정 리소스를 설치해야 합니다. 사용자 지정 리소스를 설치하는 방법에 대한 자세한 내용은 [Actions Runner Controller 시작하기](../../tutorials/use-actions-runner-controller/get-started.md)를 참고하세요.

사용자 지정 리소스를 설치하면 Kubernetes 클러스터에 ARC를 배포할 수 있습니다. ARC 배포에 대한 정보는 [Actions Runner Controller로 러너 스케일 세트 배포하기](../../how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets.md)를 참고하세요.

### 러너 컨테이너 이미지 소개

GitHub는 [최소 러너 컨테이너 이미지](https://github.com/actions/runner/pkgs/container/actions-runner)를 유지 관리합니다. 러너 바이너리가 릴리스될 때마다 새 이미지가 게시됩니다. 가장 최신 이미지에는 러너 바이너리 버전과 `latest`가 태그로 붙습니다.

이 이미지에는 컨테이너 런타임과 러너 바이너리에 필요한 최소한의 패키지만 들어 있습니다. 추가 소프트웨어를 설치하려면 자체 러너 이미지를 만들 수 있습니다. ARC의 러너 이미지를 기본 이미지로 사용하거나, 해당하는 설정 액션을 사용할 수 있습니다. 예를 들어 Java에는 `actions/setup-java`를, Node에는 `actions/setup-node`를 사용합니다.

ARC 러너 이미지의 정의는 [이 Dockerfile](https://github.com/actions/runner/blob/main/images/Dockerfile)에서 확인할 수 있습니다. 현재 기본 이미지를 보려면 러너 이미지 Dockerfile에서 `FROM` 줄을 확인한 다음, [`dotnet/dotnet-docker`](https://github.com/dotnet/dotnet-docker/tree/main/src/runtime-deps) 리포지토리에서 해당 태그를 검색하세요.

예를 들어 러너 이미지 Dockerfile의 `FROM` 줄이 `mcr.microsoft.com/dotnet/runtime-deps:8.0-jammy AS build`이면, 기본 이미지는 [`https://github.com/dotnet/dotnet-docker/blob/main/src/runtime-deps/8.0/jammy/amd64/Dockerfile`](https://github.com/dotnet/dotnet-docker/blob/main/src/runtime-deps/8.0/jammy/amd64/Dockerfile)에서 찾을 수 있습니다.

#### 자체 러너 이미지 만들기

요구 사항에 맞는 자체 러너 이미지를 만들 수 있습니다. 러너 이미지는 다음 조건을 충족해야 합니다.

- 자체 호스팅 러너 애플리케이션을 실행할 수 있는 기본 이미지를 사용합니다. [자체 호스팅 러너 관리하기](../../how-tos/manage-runners/self-hosted-runners/index.md)를 참고하세요.

- [러너 바이너리](https://github.com/actions/runner/releases)는 `/home/runner/` 아래에 두고 `/home/runner/run.sh`로 시작해야 합니다.
- Kubernetes 모드를 사용한다면 [러너 컨테이너 훅](https://github.com/actions/runner-container-hooks/releases)을 `/home/runner/k8s` 아래에 두어야 합니다.

다음 예제 Dockerfile로 자체 러너 이미지를 만들기 시작할 수 있습니다.

```dockerfile
FROM mcr.microsoft.com/dotnet/runtime-deps:6.0 as build

# Replace value with the latest runner release version
# source: https://github.com/actions/runner/releases
# ex: 2.303.0
ARG RUNNER_VERSION=""
ARG RUNNER_ARCH="x64"
# Replace value with the latest runner-container-hooks release version
# source: https://github.com/actions/runner-container-hooks/releases
# ex: 0.3.1
ARG RUNNER_CONTAINER_HOOKS_VERSION=""

ENV DEBIAN_FRONTEND=noninteractive
ENV RUNNER_MANUALLY_TRAP_SIG=1
ENV ACTIONS_RUNNER_PRINT_LOG_TO_STDOUT=1

RUN apt update -y && apt install curl unzip -y

RUN adduser --disabled-password --gecos "" --uid 1001 runner \
    && groupadd docker --gid 123 \
    && usermod -aG sudo runner \
    && usermod -aG docker runner \
    && echo "%sudo ALL=(ALL:ALL) NOPASSWD:ALL" > /etc/sudoers \
    && echo "Defaults env_keep += \"DEBIAN_FRONTEND\"" >> /etc/sudoers

WORKDIR /home/runner

RUN curl -f -L -o runner.tar.gz https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-${RUNNER_ARCH}-${RUNNER_VERSION}.tar.gz \
    && tar xzf ./runner.tar.gz \
    && rm runner.tar.gz

RUN curl -f -L -o runner-container-hooks.zip https://github.com/actions/runner-container-hooks/releases/download/v${RUNNER_CONTAINER_HOOKS_VERSION}/actions-runner-hooks-k8s-${RUNNER_CONTAINER_HOOKS_VERSION}.zip \
    && unzip ./runner-container-hooks.zip -d ./k8s \
    && rm runner-container-hooks.zip

USER runner
```

## ARC 러너 이미지에 설치된 소프트웨어

ARC [러너 이미지](https://github.com/actions/runner/pkgs/container/actions-runner)에는 다음 소프트웨어가 포함되어 있습니다.

- [러너 바이너리](https://github.com/actions/runner)
- [러너 컨테이너 훅](https://github.com/actions/runner-container-hooks)
- Docker(Docker-in-Docker 모드에 필요)

자세한 내용은 Actions 리포지토리의 [ARC의 러너 이미지 Dockerfile](https://github.com/actions/runner/blob/main/images/Dockerfile)을 참고하세요.

## 자산과 릴리스

ARC는 Helm 차트 두 개와 컨테이너 이미지 한 개로 릴리스됩니다. Helm 차트는 Open Container Initiative(OCI) 패키지로만 게시됩니다. ARC는 tarball이나 GitHub Pages를 통한 Helm 리포지토리를 제공하지 않습니다.

ARC의 Helm 차트와 컨테이너 이미지의 최신 릴리스는 GitHub Packages에서 찾을 수 있습니다.

- [`gha-runner-scale-set-controller` Helm 차트](https://github.com/actions/actions-runner-controller/pkgs/container/actions-runner-controller-charts%2Fgha-runner-scale-set-controller)
- [`gha-runner-scale-set` Helm 차트](https://github.com/actions/actions-runner-controller/pkgs/container/actions-runner-controller-charts%2Fgha-runner-scale-set)
- [`gha-runner-scale-set-controller` 컨테이너 이미지](https://github.com/actions/actions-runner-controller/pkgs/container/gha-runner-scale-set-controller)

지원되는 러너 이미지는 별도의 컨테이너 이미지로 릴리스되며, GitHub Packages의 [`actions-runner`](https://github.com/actions/runner/pkgs/container/actions-runner)에서 찾을 수 있습니다.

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

## 다음 단계

ARC가 처음이라면 [Actions Runner Controller 시작하기](../../tutorials/use-actions-runner-controller/get-started.md)를 참고해 기본 기능을 사용해 보세요.

ARC로 워크플로를 실행할 준비가 되면 [워크플로에서 Actions Runner Controller 러너 사용하기](../../how-tos/manage-runners/use-actions-runner-controller/use-arc-in-a-workflow.md)를 참고하세요.

러너 스케일 세트의 설치 이름을 사용하거나, [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일의 `runnerScaleSetName` 필드 값을 정의해 `runs-on` 대상으로 사용할 수 있습니다. 작업을 더 유연하게 라우팅하기 위해 스케일 세트에 여러 레이블을 할당할 수도 있습니다. 러너 스케일 세트의 레이블을 구성하려면 `values.yaml` 파일에서 `scaleSetLabels` 값을 설정합니다. [워크플로에서 자체 호스팅 러너 사용하기](../../how-tos/manage-runners/self-hosted-runners/use-in-a-workflow.md)를 참고하세요.

필요에 따라 러너를 정적으로 또는 동적으로 확장할 수 있습니다. [Actions Runner Controller로 러너 스케일 세트 배포하기](../../how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets.md)를 참고하세요.
