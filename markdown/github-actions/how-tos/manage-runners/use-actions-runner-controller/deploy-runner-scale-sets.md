<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions Runner Controller로 러너 스케일 세트 배포하기

Actions Runner Controller로 러너 스케일 세트를 배포하고, 고급 구성 옵션을 사용해 필요에 맞게 Actions Runner Controller를 조정하세요.

## 러너 스케일 세트 배포하기

러너 스케일 세트를 배포하려면 ARC가 실행 중이어야 합니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md)를 참고하세요.

ARC의 Helm 차트를 사용하거나 필요한 매니페스트를 배포해 러너 스케일 세트를 배포할 수 있습니다. 특히 ARC를 사용해 본 경험이 없다면 ARC의 Helm 차트를 사용하는 것이 권장됩니다.

!!! note "Note"

    - 보안 모범 사례로, 오퍼레이터 파드가 있는 네임스페이스와 다른 네임스페이스에 러너 파드를 만드세요.
    - 보안 모범 사례로, Kubernetes 시크릿을 만들고 시크릿 참조를 전달하세요. CLI를 통해 시크릿을 일반 텍스트로 전달하면 보안 위험이 발생할 수 있습니다.
    - 프로덕션 워크로드는 격리해서 실행하는 것이 좋습니다. GitHub Actions 워크플로는 임의의 코드를 실행하도록 설계되었으며, 프로덕션 워크로드에 공유 Kubernetes 클러스터를 사용하면 보안 위험이 발생할 수 있습니다.
    - 컨트롤러, 리스너, 임시 러너의 로그를 수집하고 보존하는 방법을 구현했는지 확인하세요.

1. 러너 스케일 세트를 구성하려면 ARC 구성의 값을 사용해 터미널에서 다음 명령을 실행합니다.

    명령을 실행할 때 다음 사항에 유의하세요.

    - `INSTALLATION_NAME` 값을 신중하게 업데이트하세요. 설치 이름을 워크플로에서 [`runs-on`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on)의 값으로 사용할 수 있습니다.
    - `NAMESPACE` 값을 러너 파드를 만들려는 위치로 업데이트하세요.
    - `GITHUB_CONFIG_URL` 값을 리포지토리, 조직 또는 엔터프라이즈의 URL로 설정하세요. 이는 러너가 속할 엔터티입니다.
    - 이 예제 명령은 Helm 차트의 최신 버전을 설치합니다. 특정 버전을 설치하려면 설치하려는 차트의 버전을 지정한 `--version` 인수를 전달하면 됩니다. 릴리스 목록은 [`actions-runner-controller`](https://github.com/actions/actions-runner-controller/pkgs/container/actions-runner-controller-charts%2Fgha-runner-scale-set) 리포지토리에서 찾을 수 있습니다.

    !!! note "Note"

        이 예에서는 초기 설정을 짧게 유지하기 위해 개인용 액세스 토큰을 사용합니다. 리포지토리 또는 조직 수준에서 러너를 등록하는 경우 대신 GitHub App으로 인증하는 것이 좋습니다. 자세한 내용은 [GitHub API에 ARC 인증하기](authenticate-to-the-api.md)를 참고하세요. 엔터프라이즈 수준 러너에는 개인용 액세스 토큰(클래식) 인증이 필요합니다.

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

    추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

1. 설치를 확인하려면 터미널에서 다음 명령을 실행합니다.

    ```bash
    helm list -A
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```bash
    NAME            NAMESPACE       REVISION        UPDATED                                 STATUS          CHART                                       APP VERSION
    arc             arc-systems     1               2023-04-12 11:45:59.152090536 +0000 UTC deployed        gha-runner-scale-set-controller-0.4.0       0.4.0
    arc-runner-set  arc-systems     1               2023-04-12 11:46:13.451041354 +0000 UTC deployed        gha-runner-scale-set-0.4.0                  0.4.0
    ```

1. 관리자 파드를 확인하려면 터미널에서 다음 명령을 실행합니다.

    ```bash
    kubectl get pods -n arc-systems
    ```

    설치에 성공하면 파드에 `Running` 상태가 표시됩니다.

    ```bash
    NAME                                                   READY   STATUS    RESTARTS   AGE
    arc-gha-runner-scale-set-controller-594cdc976f-m7cjs   1/1     Running   0          64s
    arc-runner-set-754b578d-listener                       1/1     Running   0          12s
    ```

설치에 성공하지 못한 경우 문제 해결 정보는 [Actions Runner Controller 오류 해결하기](../../../tutorials/use-actions-runner-controller/troubleshoot.md)를 참고하세요.

## 고급 구성 옵션 사용하기

ARC는 여러 가지 고급 구성 옵션을 제공합니다.

### 러너 스케일 세트 이름 구성하기

!!! note "Note"

    러너 스케일 세트 이름은 해당 세트가 속한 러너 그룹 안에서 고유합니다. 같은 이름으로 여러 러너 스케일 세트를 배포하려면 서로 다른 러너 그룹에 속해야 합니다.

러너 스케일 세트 이름을 구성하려면 `INSTALLATION_NAME`을 정의하거나 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에서 `runnerScaleSetName`의 값을 설정하면 됩니다.

```yaml
## The name of the runner scale set to create, which defaults to the Helm release name
runnerScaleSetName: "my-runners"
```

`helm install` 명령에 `values.yaml` 파일을 전달해야 합니다. 자세한 내용은 [Helm Install](https://helm.sh/docs/helm/helm_install/) 문서를 참고하세요.

### 러너 대상 선택하기

러너 스케일 세트는 리포지토리, 조직 또는 엔터프라이즈 수준에서 배포할 수 있습니다.

러너 스케일 세트를 특정 수준에 배포하려면 `values.yaml` 사본에서 `githubConfigUrl`의 값을 리포지토리, 조직 또는 엔터프라이즈의 URL로 설정하세요.

다음 예는 `octo-org/octo-repo`에 러너를 추가하도록 ARC를 구성하는 방법을 보여 줍니다.

```yaml
githubConfigUrl: "https://github.com/octo-ent/octo-org/octo-repo"
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 인증에 GitHub App 사용하기

엔터프라이즈 수준 러너를 사용하지 않는 경우 GitHub App을 사용해 GitHub API에 인증할 수 있습니다. 자세한 내용은 [GitHub API에 ARC 인증하기](authenticate-to-the-api.md)를 참고하세요.

!!! note "Note"

    디스크의 파일에 개인 키를 일반 텍스트로 노출하는 것과 관련된 보안 위험을 고려해, 대신 Kubernetes 시크릿을 만들고 참조를 전달하는 것이 좋습니다.

Kubernetes 시크릿을 만들거나 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일에 값을 지정할 수 있습니다.

#### 옵션 1: Kubernetes 시크릿 만들기(권장)

GitHub App을 만든 후 Kubernetes 시크릿을 만들고 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에서 해당 시크릿에 대한 참조를 전달합니다.

!!! note "Note"

    `gha-runner-scale-set` 차트가 설치된 것과 같은 네임스페이스에 시크릿을 만듭니다. 이 예에서는 빠른 시작 문서와 일치하도록 네임스페이스가 `arc-runners`입니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md#configuring-a-runner-scale-set)를 참고하세요.

```bash
kubectl create secret generic pre-defined-secret \
  --namespace=arc-runners \
  --from-literal=github_app_id=123456 \
  --from-literal=github_app_installation_id=654321 \
  --from-file=github_app_private_key=private-key.pem
```

[`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 사본에서 시크릿 이름을 참조로 전달합니다.

```yaml
githubConfigSecret: pre-defined-secret
```

#### 옵션 2: `values.yaml` 파일에 값 지정하기

또는 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에서 `app_id`, `installation_id`, `private_key`의 값을 지정할 수 있습니다.

```yaml
## githubConfigSecret is the Kubernetes secret to use when authenticating with GitHub API.
## You can choose to use a GitHub App or a personal access token (classic)
githubConfigSecret:
  ## GitHub Apps Configuration
  ## IDs must be strings, use quotes
  github_app_id: "123456"
  github_app_installation_id: "654321"
  github_app_private_key: |
    -----BEGIN RSA PRIVATE KEY-----
    ...
    HkVN9...
    ...
    -----END RSA PRIVATE KEY-----
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 러너 그룹으로 액세스 관리하기

러너 그룹을 사용해 러너 스케일 세트에 액세스할 수 있는 조직이나 리포지토리를 제어할 수 있습니다. 러너 그룹에 대한 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](../self-hosted-runners/manage-access.md)를 참고하세요.

러너 스케일 세트를 러너 그룹에 추가하려면 러너 그룹이 이미 만들어져 있어야 합니다. 그런 다음 `values.yaml` 파일 사본에서 `runnerGroup` 속성을 설정합니다. 다음 예는 러너 스케일 세트를 Octo-Group 러너 그룹에 추가합니다.

```yaml
runnerGroup: "Octo-Group"
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 아웃바운드 프록시 구성하기

컨트롤러와 러너의 HTTP 트래픽이 아웃바운드 프록시를 거치도록 강제하려면 Helm 차트에서 다음 속성을 설정합니다.

```yaml
proxy:
  http:
    url: http://proxy.com:1234
    credentialSecretRef: proxy-auth # a Kubernetes secret with `username` and `password` keys
  https:
    url: http://proxy.com:1234
    credentialSecretRef: proxy-auth # a Kubernetes secret with `username` and `password` keys
  noProxy:
    - example.com
    - example.org
```

ARC는 익명 프록시나 인증된 프록시의 사용을 지원합니다. 인증된 프록시를 사용하는 경우 Kubernetes 시크릿을 참조하도록 `credentialSecretRef` 값을 설정해야 합니다. 다음 명령으로 프록시 자격 증명이 있는 시크릿을 만들 수 있습니다.

!!! note "Note"

    `gha-runner-scale-set` 차트가 설치된 것과 같은 네임스페이스에 시크릿을 만듭니다. 이 예에서는 빠른 시작 문서와 일치하도록 네임스페이스가 `arc-runners`입니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md#configuring-a-runner-scale-set)를 참고하세요.

```bash
  kubectl create secret generic proxy-auth \
    --namespace=arc-runners \
    --from-literal=username=proxyUsername \
    --from-literal=password=proxyPassword \
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 최대 및 최소 러너 수 설정하기

`maxRunners`와 `minRunners` 속성은 ARC 설정을 사용자 지정할 수 있는 다양한 옵션을 제공합니다.

!!! note "Note"

    ARC는 예약된 최대 및 최소 구성을 지원하지 않습니다. cron 작업이나 다른 예약 솔루션을 사용해 일정에 따라 구성을 업데이트할 수 있습니다.

#### 예: 러너 수 제한 없음

`maxRunners`와 `minRunners` 속성을 모두 주석 처리하면 ARC는 러너 스케일 세트에 할당된 작업 수까지 확장되고, 활성 작업이 없으면 0으로 축소됩니다.

```yaml
## maxRunners is the max number of runners the auto scaling runner set will scale up to.
# maxRunners: 0

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
# minRunners: 0
```

#### 예: 최소 러너 수

`minRunners` 속성을 임의의 숫자로 설정할 수 있으며, ARC는 러너 스케일 세트에 할당된 작업을 받을 수 있는 러너가 항상 지정된 수만큼 활성화되어 사용 가능하도록 합니다.

```yaml
## maxRunners is the max number of runners the auto scaling runner set will scale up to.
# maxRunners: 0

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
minRunners: 20
```

#### 예: 최대 및 최소 러너 수 설정

이 구성에서 Actions Runner Controller는 최대 `30`개의 러너까지 확장되고 작업이 완료되면 `20`개의 러너로 축소됩니다.

!!! note "Note"

    `maxRunners`가 주석 처리되지 않은 한 `minRunners`의 값은 `maxRunners`의 값을 초과할 수 없습니다.

```yaml
## maxRunners is the max number of runners the auto scaling runner set will scale up to.
maxRunners: 30

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
minRunners: 20
```

#### 예: 작업 대기열 비우기

특정 상황에서는 문제를 해결하거나 클러스터의 유지 관리를 수행하기 위해 작업 대기열을 비우고 싶을 수 있습니다. 두 속성을 모두 `0`으로 설정하면 Actions Runner Controller는 새 작업이 사용 가능해져 할당되어도 새 러너 파드를 만들지 않습니다.

```yaml
## maxRunners is the max number of runners the auto scaling runner set will scale up to.
maxRunners: 0

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
minRunners: 0
```

### 사용자 지정 TLS 인증서

!!! note "Note"

    `Debian` 배포판을 기반으로 하지 않는 사용자 지정 러너 이미지를 사용하는 경우 다음 안내는 작동하지 않습니다.

일부 환경에는 사용자 지정 인증 기관(CA)에서 서명한 TLS 인증서가 필요합니다. 사용자 지정 인증 기관 인증서는 컨트롤러나 러너 컨테이너에 번들로 포함되어 있지 않으므로 각각의 신뢰 저장소에 주입해야 합니다.

```yaml
githubServerTLS:
  certificateFrom:
    configMapKeyRef:
      name: config-map-name
      key: ca.crt
  runnerMountPath: /usr/local/share/ca-certificates/
```

이렇게 할 때 PEM(Privacy Enhanced Mail) 형식을 사용하고 인증서의 확장자가 `.crt`인지 확인하세요. 그 밖의 것은 모두 무시됩니다.

컨트롤러는 다음 작업을 실행합니다.

- `certificateFrom`에 지정된 인증서가 포함된 `github-server-tls-cert` 볼륨을 만듭니다.
- 해당 볼륨을 `runnerMountPath/<certificate name>` 경로에 마운트합니다.
- `NODE_EXTRA_CA_CERTS` 환경 변수를 같은 경로로 설정합니다.
- `RUNNER_UPDATE_CA_CERTS` 환경 변수를 `1`로 설정합니다(버전 `2.303.0`부터 이 설정은 러너가 호스트에서 인증서를 다시 로드하도록 지시합니다).

ARC는 러너 파드 템플릿에 설정된 값을 준수하며 덮어쓰지 않습니다.

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 비공개 컨테이너 레지스트리 사용하기

!!! warning "Warning"

    이 Actions Runner Controller 사용자 지정 옵션은 GitHub 지원팀이 지원할 수 있는 범위를 벗어날 수 있으며 잘못 구성하면 예기치 않은 동작이 발생할 수 있습니다.

    GitHub 지원팀이 지원할 수 있는 항목에 대한 자세한 내용은 [Actions Runner Controller 지원](../../../concepts/runners/support-for-arc.md)을 참고하세요.

비공개 컨테이너 레지스트리를 사용하려면 컨트롤러 이미지와 러너 이미지를 비공개 컨테이너 레지스트리에 복사하면 됩니다. 그런 다음 해당 이미지에 대한 링크를 구성하고 `imagePullPolicy`와 `imagePullSecrets` 값을 설정합니다.

#### 컨트롤러 이미지 구성하기

[`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml) 파일 사본을 업데이트하고 `image` 속성을 다음과 같이 설정할 수 있습니다.

```yaml
image:
  repository: "custom-registry.io/gha-runner-scale-set-controller"
  pullPolicy: IfNotPresent
  # Overrides the image tag whose default is the chart appVersion.
  tag: "0.4.0"

imagePullSecrets:
  - name: <registry-secret-name>
```

리스너 컨테이너는 컨트롤러에 정의된 `imagePullPolicy`를 상속합니다.

#### 러너 이미지 구성하기

[`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본을 업데이트하고 `template.spec` 속성을 설정해 특정 사용 사례에 맞게 러너 파드를 구성할 수 있습니다.

!!! note "Note"

    러너 컨테이너의 이름은 `runner`여야 합니다. 그렇지 않으면 GitHub에 연결되도록 제대로 구성되지 않습니다.

다음은 샘플 구성입니다.

```yaml
template:
  spec:
    containers:
      - name: runner
        image: "custom-registry.io/actions-runner:latest"
        imagePullPolicy: Always
        command: ["/home/runner/run.sh"]
    imagePullSecrets:
      - name: <registry-secret-name>
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 러너 파드의 파드 사양 업데이트하기

!!! warning "Warning"

    이 Actions Runner Controller 사용자 지정 옵션은 GitHub 지원팀이 지원할 수 있는 범위를 벗어날 수 있으며 잘못 구성하면 예기치 않은 동작이 발생할 수 있습니다.

    GitHub 지원팀이 지원할 수 있는 항목에 대한 자세한 내용은 [Actions Runner Controller 지원](../../../concepts/runners/support-for-arc.md)을 참고하세요.

러너 파드의 PodSpec을 완전히 사용자 지정할 수 있으며 컨트롤러는 지정한 구성을 적용합니다. 다음은 예제 파드 사양입니다.

```yaml
template:
  spec:
    containers:
      - name: runner
        image: ghcr.io/actions/actions-runner:latest
        command: ["/home/runner/run.sh"]
        resources:
          limits:
            cpu: 500m
            memory: 512Mi
        securityContext:
          readOnlyRootFilesystem: true
          allowPrivilegeEscalation: false
          capabilities:
            add:
              - NET_ADMIN
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### 리스너 파드의 파드 사양 업데이트하기

!!! warning "Warning"

    이 Actions Runner Controller 사용자 지정 옵션은 GitHub 지원팀이 지원할 수 있는 범위를 벗어날 수 있으며 잘못 구성하면 예기치 않은 동작이 발생할 수 있습니다.

    GitHub 지원팀이 지원할 수 있는 항목에 대한 자세한 내용은 [Actions Runner Controller 지원](../../../concepts/runners/support-for-arc.md)을 참고하세요.

리스너 파드의 PodSpec을 사용자 지정할 수 있으며 컨트롤러는 지정한 구성을 적용합니다. 다음은 예제 파드 사양입니다.

!!! note "Note"

    리스너 컨테이너의 `listenerTemplate.spec.containers.name` 값을 변경하지 않는 것이 중요합니다. 변경하면 지정한 구성이 새 사이드카 컨테이너에 적용됩니다.

```yaml
listenerTemplate:
  spec:
    containers:
    # If you change the name of the container, the configuration will not be applied to the listener,
    # and it will be treated as a sidecar container.
    - name: listener
      securityContext:
        runAsUser: 1000
      resources:
        limits:
          cpu: "1"
          memory: 1Gi
        requests:
          cpu: "1"
          memory: 1Gi
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

## 컨테이너에 Docker-in-Docker 또는 Kubernetes 모드 사용하기

!!! warning "Warning"

    이 Actions Runner Controller 사용자 지정 옵션은 GitHub 지원팀이 지원할 수 있는 범위를 벗어날 수 있으며 잘못 구성하면 예기치 않은 동작이 발생할 수 있습니다.

    GitHub 지원팀이 지원할 수 있는 항목에 대한 자세한 내용은 [Actions Runner Controller 지원](../../../concepts/runners/support-for-arc.md)을 참고하세요.

컨테이너 작업 및 서비스나 컨테이너 액션을 사용하는 경우 `containerMode` 값을 `dind` 또는 `kubernetes`로 설정해야 합니다. 사용자 지정 컨테이너 모드를 사용하려면 `containerMode`를 주석 처리하거나 제거하고 원하는 구성을 `template` 섹션에 추가하세요. [컨테이너 모드 사용자 지정하기](#customizing-container-modes)를 참고하세요.

- 컨테이너 작업과 서비스에 대한 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md)를 참고하세요.
- 컨테이너 액션에 대한 자세한 내용은 [Docker 컨테이너 액션 만들기](../../../tutorials/use-containerized-services/create-a-docker-container-action.md)를 참고하세요.

### Docker-in-Docker 모드 사용하기

!!! note "Note"

    Docker-in-Docker 컨테이너에는 특권 모드가 필요합니다. 자세한 내용은 Kubernetes 문서의 [파드 또는 컨테이너의 보안 컨텍스트 구성](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/)을 참고하세요.

    기본적으로 `dind` 컨테이너는 Docker 데몬을 root로 실행하는 `docker:dind` 이미지를 사용합니다. [알려진 제한 사항](https://docs.docker.com/engine/security/rootless/#known-limitations)을 알고 있고 `--privileged` 모드로 파드를 실행한다면 이 이미지를 `docker:dind-rootless`로 바꿀 수 있습니다. Docker-in-Docker 구성을 사용자 지정하는 방법을 알아보려면 [컨테이너 모드 사용자 지정하기](#customizing-container-modes)를 참고하세요.

Docker-in-Docker 모드는 Docker 컨테이너 안에서 Docker를 실행할 수 있게 하는 구성입니다. 이 구성에서 ARC는 만들어지는 각 러너 파드에 대해 다음 컨테이너를 만듭니다.

- `init` 컨테이너
- `runner` 컨테이너
- `dind` 컨테이너

Docker-in-Docker 모드를 활성화하려면 다음과 같이 `containerMode.type`을 `dind`로 설정합니다.

```yaml
containerMode:
  type: "dind"
```

`template.spec`은 다음 기본 구성으로 업데이트됩니다.

Kubernetes `>= v1.29` 버전에서는 docker 데몬을 실행하는 데 사이드카 컨테이너가 사용됩니다.

```yaml
template:
  spec:
    initContainers:
      - name: init-dind-externals
        image: ghcr.io/actions/actions-runner:latest
        command: ["cp", "-r", "/home/runner/externals/.", "/home/runner/tmpDir/"]
        volumeMounts:
          - name: dind-externals
            mountPath: /home/runner/tmpDir
      - name: dind
        image: docker:dind
        args:
          - dockerd
          - --host=unix:///var/run/docker.sock
          - --group=$(DOCKER_GROUP_GID)
        env:
          - name: DOCKER_GROUP_GID
            value: "123"
        securityContext:
          privileged: true
        restartPolicy: Always
        startupProbe:
          exec:
            command:
              - docker
              - info
          initialDelaySeconds: 0
          failureThreshold: 24
          periodSeconds: 5
        volumeMounts:
          - name: work
            mountPath: /home/runner/_work
          - name: dind-sock
            mountPath: /var/run
          - name: dind-externals
            mountPath: /home/runner/externals
    containers:
      - name: runner
        image: ghcr.io/actions/actions-runner:latest
        command: ["/home/runner/run.sh"]
        env:
          - name: DOCKER_HOST
            value: unix:///var/run/docker.sock
          - name: RUNNER_WAIT_FOR_DOCKER_IN_SECONDS
            value: "120"
        volumeMounts:
          - name: work
            mountPath: /home/runner/_work
          - name: dind-sock
            mountPath: /var/run
    volumes:
      - name: work
        emptyDir: {}
      - name: dind-sock
        emptyDir: {}
      - name: dind-externals
        emptyDir: {}
```

Kubernetes `< v1.29` 버전에서는 다음 구성이 적용됩니다.

```yaml
template:
  spec:
    initContainers:
      - name: init-dind-externals
        image: ghcr.io/actions/actions-runner:latest
        command:
          ["cp", "-r", "/home/runner/externals/.", "/home/runner/tmpDir/"]
        volumeMounts:
          - name: dind-externals
            mountPath: /home/runner/tmpDir
    containers:
      - name: runner
        image: ghcr.io/actions/actions-runner:latest
        command: ["/home/runner/run.sh"]
        env:
          - name: DOCKER_HOST
            value: unix:///var/run/docker.sock
        volumeMounts:
          - name: work
            mountPath: /home/runner/_work
          - name: dind-sock
            mountPath: /var/run
      - name: dind
        image: docker:dind
        args:
          - dockerd
          - --host=unix:///var/run/docker.sock
          - --group=$(DOCKER_GROUP_GID)
        env:
          - name: DOCKER_GROUP_GID
            value: "123"
        securityContext:
          privileged: true
        volumeMounts:
          - name: work
            mountPath: /home/runner/_work
          - name: dind-sock
            mountPath: /var/run
          - name: dind-externals
            mountPath: /home/runner/externals
    volumes:
      - name: work
        emptyDir: {}
      - name: dind-sock
        emptyDir: {}
      - name: dind-externals
        emptyDir: {}
```

`template.spec`의 값은 자동으로 주입되며 재정의할 수 없습니다. 이 설정을 사용자 지정하려면 `containerMode.type`의 설정을 해제한 다음 이 구성을 복사해 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에 직접 적용해야 합니다.

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

### Kubernetes 모드 사용하기

Kubernetes 모드에서 ARC는 러너 컨테이너 훅을 사용해 서비스, 컨테이너 작업 또는 액션을 실행할 새 파드를 같은 네임스페이스에 만듭니다.

#### 사전 요구 사항

Kubernetes 모드는 러너 파드와 컨테이너 작업 파드 간에 작업 데이터를 공유하는 두 가지 방식을 지원합니다. 동시 쓰기 액세스가 필요한 상황에서 여전히 권장되는 옵션인 영구 볼륨을 사용하거나, 컨테이너 수명 주기 훅을 사용해 RWX 볼륨에 의존하지 않고 파드 간에 작업 파일 시스템을 복원하고 내보낼 수 있습니다. 수명 주기 훅 방식은 로컬 스토리지를 활용해 이식성과 성능을 개선하며 공유 스토리지가 없는 클러스터에 이상적입니다.

#### 영구 볼륨으로 Kubernetes 모드 구성하기

Kubernetes 모드를 사용하려면 러너 파드가 클레임할 수 있는 영구 볼륨을 만들고, 필요에 따라 이러한 볼륨을 자동으로 프로비저닝하는 솔루션을 사용해야 합니다. 테스트에는 [OpenEBS](https://github.com/openebs/openebs) 같은 솔루션을 사용할 수 있습니다.

Kubernetes 모드를 활성화하려면 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일에서 `containerMode.type`을 `kubernetes`로 설정합니다.

```yaml
containerMode:
  type: "kubernetes"
  kubernetesModeWorkVolumeClaim:
    accessModes: ["ReadWriteOnce"]
    storageClassName: "dynamic-blob-storage"
    resources:
      requests:
        storage: 1Gi
```

추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

#### 컨테이너 수명 주기 훅으로 Kubernetes 모드 구성하기

컨테이너 수명 주기 훅을 사용해 Kubernetes 모드를 활성화하려면 `values.yaml` 파일에서 `containerMode.type`을 `kubernetes-novolume`으로 설정합니다.

```yaml
containerMode:
  type: "kubernetes-novolume"
```

#### Kubernetes 모드 문제 해결하기

Kubernetes 모드가 활성화되면 컨테이너 작업으로 구성되지 않은 워크플로는 다음과 비슷한 오류와 함께 실패합니다.

```bash
Jobs without a job container are forbidden on this runner, please add a 'container:' to your job or contact your self-hosted runner administrator.
```

작업 컨테이너가 없는 작업이 실행되도록 허용하려면 러너 컨테이너에서 `ACTIONS_RUNNER_REQUIRE_JOB_CONTAINER`를 `false`로 설정하세요. 이렇게 하면 러너가 이 확인을 비활성화합니다.

!!! warning "Warning"

    `kubernetes` 또는 `kubernetes-novolume` 모드에서 컨테이너 없이 작업이 실행되도록 허용하면 러너 파드에 파드를 만들고 시크릿에 액세스하는 기능을 포함해 Kubernetes API 서버에 대한 상승된 권한이 부여될 수 있습니다. 이 기본값을 변경하기 전에 잠재적인 보안 영향을 신중하게 검토하는 것이 좋습니다.

```yaml
  template:
    spec:
      containers:
        - name: runner
          image: ghcr.io/actions/actions-runner:latest
          command: ["/home/runner/run.sh"]
          env:
            - name: ACTIONS_RUNNER_REQUIRE_JOB_CONTAINER
              value: "false"
```

### 컨테이너 모드 사용자 지정하기

[`gha-runner-scale-set` helm 차트](https://github.com/actions/actions-runner-controller/blob/5347e2c2c80fbc45be7390eab117e861d30776d1/charts/gha-runner-scale-set/values.yaml#L77)의 `values.yaml` 파일에서 `containerMode`를 설정할 때 다음 값 중 하나를 사용할 수 있습니다.

- `dind` 또는
- `kubernetes`

`containerMode`에 설정한 값에 따라 `gha-runner-scale-set` helm 차트의 `values.yaml` 파일에 있는 `template` 섹션에 구성이 자동으로 주입됩니다.

- [`dind` 구성](https://github.com/actions/actions-runner-controller/blob/5347e2c2c80fbc45be7390eab117e861d30776d1/charts/gha-runner-scale-set/values.yaml#L110)을 참고하세요.
- [`kubernetes` 구성](https://github.com/actions/actions-runner-controller/blob/5347e2c2c80fbc45be7390eab117e861d30776d1/charts/gha-runner-scale-set/values.yaml#L160)을 참고하세요.

사양을 사용자 지정하려면 `containerMode`를 주석 처리하거나 제거하고 원하는 구성을 `template` 섹션에 추가하세요.

#### 예: `dind-rootless` 실행하기

`dind-rootless`를 실행하기로 결정하기 전에 [알려진 제한 사항](https://docs.docker.com/engine/security/rootless/#known-limitations)을 알고 있는지 확인하세요.

!!! warning "Warning"

    Ubuntu 24.04 이상을 실행하는 Kubernetes 노드에서는 비특권 사용자 네임스페이스에 대한 제한 때문에 RootlessKit이 `dind` 컨테이너에서 Docker 데몬을 시작하지 못할 수 있습니다. 이 구성을 사용하기 전에 Docker 문서의 [Troubleshooting](https://docs.docker.com/engine/security/rootless/troubleshoot/#distribution-specific-hint)을 참고하고 클러스터 관리자와 함께 Ubuntu 관련 안내를 검토하세요.

Kubernetes >= v1.29 버전에서는 docker 데몬을 실행하는 데 사이드카 컨테이너가 사용됩니다.

```yaml
## githubConfigUrl is the GitHub url for where you want to configure runners
## ex: https://github.com/myorg/myrepo or https://github.com/myorg
githubConfigUrl: "https://github.com/actions/actions-runner-controller"

## githubConfigSecret is the k8s secrets to use when auth with GitHub API.
## You can choose to use GitHub App or a PAT token
githubConfigSecret: my-super-safe-secret

## maxRunners is the max number of runners the autoscaling runner set will scale up to.
maxRunners: 5

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
minRunners: 0

runnerGroup: "my-custom-runner-group"

## name of the runner scale set to create. Defaults to the helm release name
runnerScaleSetName: "my-awesome-scale-set"

## template is the PodSpec for each runner Pod
## For reference: https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/pod-v1/#PodSpec
template:
  spec:
    initContainers:
    - name: init-dind-externals
      image: ghcr.io/actions/actions-runner:latest
      command: ["cp", "-r", "/home/runner/externals/.", "/home/runner/tmpDir/"]
      volumeMounts:
        - name: dind-externals
          mountPath: /home/runner/tmpDir
    - name: init-dind-rootless
      image: docker:dind-rootless
      command:
        - sh
        - -c
        - |
          set -x
          cp -a /etc/. /dind-etc/
          echo 'runner:x:1001:1001:runner:/home/runner:/bin/ash' >> /dind-etc/passwd
          echo 'runner:x:1001:' >> /dind-etc/group
          echo 'runner:100000:65536' >> /dind-etc/subgid
          echo 'runner:100000:65536' >> /dind-etc/subuid
          chmod 755 /dind-etc;
          chmod u=rwx,g=rx+s,o=rx /dind-home
          chown 1001:1001 /dind-home
      securityContext:
        runAsUser: 0
      volumeMounts:
        - mountPath: /dind-etc
          name: dind-etc
        - mountPath: /dind-home
          name: dind-home
    - name: dind
      image: docker:dind-rootless
      args:
        - dockerd
        - --host=unix:///run/user/1001/docker.sock
      securityContext:
        privileged: true
        runAsUser: 1001
        runAsGroup: 1001
      restartPolicy: Always
      startupProbe:
        exec:
          command:
            - docker
            - info
        initialDelaySeconds: 0
        failureThreshold: 24
        periodSeconds: 5
      volumeMounts:
        - name: work
          mountPath: /home/runner/_work
        - name: dind-sock
          mountPath: /run/user/1001
        - name: dind-externals
          mountPath: /home/runner/externals
        - name: dind-etc
          mountPath: /etc
        - name: dind-home
          mountPath: /home/runner
    containers:
    - name: runner
      image: ghcr.io/actions/actions-runner:latest
      command: ["/home/runner/run.sh"]
      env:
        - name: DOCKER_HOST
          value: unix:///run/user/1001/docker.sock
      securityContext:
        privileged: true
        runAsUser: 1001
        runAsGroup: 1001
      volumeMounts:
        - name: work
          mountPath: /home/runner/_work
        - name: dind-sock
          mountPath: /run/user/1001
    volumes:
    - name: work
      emptyDir: {}
    - name: dind-externals
      emptyDir: {}
    - name: dind-sock
      emptyDir: {}
    - name: dind-etc
      emptyDir: {}
    - name: dind-home
      emptyDir: {}
```

Kubernetes `< v1.29` 버전에서는 다음 구성이 적용됩니다.

```yaml
## githubConfigUrl is the GitHub url for where you want to configure runners
## ex: https://github.com/myorg/myrepo or https://github.com/myorg
githubConfigUrl: "https://github.com/actions/actions-runner-controller"

## githubConfigSecret is the k8s secrets to use when auth with GitHub API.
## You can choose to use GitHub App or a PAT token
githubConfigSecret: my-super-safe-secret

## maxRunners is the max number of runners the autoscaling runner set will scale up to.
maxRunners: 5

## minRunners is the min number of idle runners. The target number of runners created will be
## calculated as a sum of minRunners and the number of jobs assigned to the scale set.
minRunners: 0

runnerGroup: "my-custom-runner-group"

## name of the runner scale set to create. Defaults to the helm release name
runnerScaleSetName: "my-awesome-scale-set"

## template is the PodSpec for each runner Pod
## For reference: https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/pod-v1/#PodSpec
template:
  spec:
    initContainers:
    - name: init-dind-externals
      image: ghcr.io/actions/actions-runner:latest
      command: ["cp", "-r", "/home/runner/externals/.", "/home/runner/tmpDir/"]
      volumeMounts:
        - name: dind-externals
          mountPath: /home/runner/tmpDir
    - name: init-dind-rootless
      image: docker:dind-rootless
      command:
        - sh
        - -c
        - |
          set -x
          cp -a /etc/. /dind-etc/
          echo 'runner:x:1001:1001:runner:/home/runner:/bin/ash' >> /dind-etc/passwd
          echo 'runner:x:1001:' >> /dind-etc/group
          echo 'runner:100000:65536' >> /dind-etc/subgid
          echo 'runner:100000:65536' >> /dind-etc/subuid
          chmod 755 /dind-etc;
          chmod u=rwx,g=rx+s,o=rx /dind-home
          chown 1001:1001 /dind-home
      securityContext:
        runAsUser: 0
      volumeMounts:
        - mountPath: /dind-etc
          name: dind-etc
        - mountPath: /dind-home
          name: dind-home
    containers:
    - name: runner
      image: ghcr.io/actions/actions-runner:latest
      command: ["/home/runner/run.sh"]
      env:
        - name: DOCKER_HOST
          value: unix:///run/user/1001/docker.sock
      securityContext:
        privileged: true
        runAsUser: 1001
        runAsGroup: 1001
      volumeMounts:
        - name: work
          mountPath: /home/runner/_work
        - name: dind-sock
          mountPath: /run/user/1001
    - name: dind
      image: docker:dind-rootless
      args:
        - dockerd
        - --host=unix:///run/user/1001/docker.sock
      securityContext:
        privileged: true
        runAsUser: 1001
        runAsGroup: 1001
      volumeMounts:
        - name: work
          mountPath: /home/runner/_work
        - name: dind-sock
          mountPath: /run/user/1001
        - name: dind-externals
          mountPath: /home/runner/externals
        - name: dind-etc
          mountPath: /etc
        - name: dind-home
          mountPath: /home/runner
    volumes:
    - name: work
      emptyDir: {}
    - name: dind-externals
      emptyDir: {}
    - name: dind-sock
      emptyDir: {}
    - name: dind-etc
      emptyDir: {}
    - name: dind-home
      emptyDir: {}
```

#### runner-container-hooks 이해하기

러너는 컨테이너 작업, 서비스 컨테이너 또는 Docker 액션을 사용하는 워크플로 실행을 감지하면 runner-container-hooks를 호출해 새 파드를 만듭니다. 러너는 runner-container-hooks에 의존해 Kubernetes API를 호출하고 러너 파드와 같은 네임스페이스에 새 파드를 만듭니다. 새로 만들어진 이 파드는 컨테이너 작업, 서비스 컨테이너 또는 Docker 액션을 실행하는 데 사용됩니다. 자세한 내용은 [`runner-container-hooks`](https://github.com/actions/runner-container-hooks) 리포지토리를 참고하세요.

#### 훅 확장 구성하기

ARC 버전 0.4.0부터 runner-container-hooks는 훅 확장을 지원합니다. 이를 사용해 runner-container-hooks가 만드는 파드를 구성할 수 있습니다. 예를 들어 훅 확장을 사용해 파드에 보안 컨텍스트를 설정할 수 있습니다. 훅 확장을 사용하면 runner-container-hooks가 만드는 파드의 [PodSpec](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.26/#podspec-v1-core)을 업데이트하는 데 사용되는 YAML 파일을 지정할 수 있습니다.

훅 확장을 구성하는 옵션은 두 가지입니다.

- **사용자 지정 러너 이미지**에 저장합니다. 사용자 지정 러너 이미지의 어느 위치에든 PodSpec을 YAML 파일로 저장할 수 있습니다. 자세한 내용은 [Actions Runner Controller](../../../concepts/runners/actions-runner-controller.md#creating-your-own-runner-image)를 참고하세요.
- **ConfigMap**에 저장합니다. PodSpec으로 컨피그맵을 만들고 해당 컨피그맵을 러너 컨테이너에 마운트할 수 있습니다. 자세한 내용은 Kubernetes 문서의 [ConfigMaps](https://kubernetes.io/docs/concepts/configuration/configmap/)를 참고하세요.

!!! note "Note"

    두 옵션 모두 러너 컨테이너 사양의 `ACTIONS_RUNNER_CONTAINER_HOOK_TEMPLATE` 환경 변수가 러너 컨테이너에 마운트된 YAML 파일의 경로를 가리키도록 설정해야 합니다.

##### 예: 컨피그맵을 사용해 securityContext 설정하기

러너 파드와 같은 네임스페이스에 컨피그맵을 만듭니다. 예를 들면 다음과 같습니다.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: hook-extension
  namespace: arc-runners
data:
  content: |
    metadata:
      annotations:
        example: "extension"
    spec:
      containers:
        - name: "$job" # Target the job container
          securityContext:
            runAsUser: 1000
```

- `.metadata.labels`와 `metadata.annotations` 필드는 키가 예약되어 있지 않은 한 그대로 추가됩니다. `.metadata.name`과 `metadata.namespace` 필드는 재정의할 수 없습니다.
- 대부분의 PodSpec 필드는 지정된 템플릿에서 적용되며 Helm 차트 `values.yaml` 파일에서 전달된 값을 재정의합니다.
- 추가 볼륨을 지정하면 러너가 지정한 기본 볼륨에 추가됩니다.
- `spec.containers`는 할당된 이름을 기준으로 병합됩니다.

    - 컨테이너의 이름이 `$job`인 경우:

        - `spec.containers.name`과 `spec.containers.image` 필드는 무시됩니다.
        - `spec.containers.env`, `spec.containers.volumeMounts`, `spec.containers.ports` 필드는 훅이 만든 기본 컨테이너 사양에 추가됩니다.
        - 나머지 필드는 제공된 대로 적용됩니다.

    - 컨테이너의 이름이 `$job`이 아니면 필드가 그대로 파드 정의에 추가됩니다.

## 메트릭 활성화하기

!!! note "Note"

    ARC의 메트릭은 버전 gha-runner-scale-set-0.5.0부터 사용할 수 있습니다.

ARC는 러너, 작업, 워크플로를 실행하는 데 소요된 시간에 대한 메트릭을 내보낼 수 있습니다. 메트릭은 혼잡 파악, ARC 배포의 상태 모니터링, 사용 추세 시각화, 리소스 소비 최적화 등 다양한 사용 사례에 활용할 수 있습니다. 메트릭은 controller-manager와 리스너 파드가 Prometheus 형식으로 내보냅니다. 자세한 내용은 Prometheus 문서의 [Exposition formats](https://prometheus.io/docs/instrumenting/exposition_formats/)를 참고하세요.

ARC의 메트릭을 활성화하려면 `gha-runner-scale-set-controller` 차트의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml) 파일에서 `metrics` 속성을 구성합니다.

다음은 예제 구성입니다.

```yaml
metrics:
  controllerManagerAddr: ":8080"
  listenerAddr: ":8080"
  listenerEndpoint: "/metrics"
```

!!! note "Note"

    `metrics:` 객체가 제공되지 않거나 주석 처리되어 있으면 `--metrics-addr`, `--listener-metrics-addr`, `--listener-metrics-endpoint` 플래그가 빈 값으로 controller-manager와 리스너 파드에 적용됩니다. 그러면 ARC의 메트릭이 비활성화됩니다.

이러한 속성을 구성하면 controller-manager와 리스너 파드는 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml) 파일에 지정한 포트에 바인딩된 listenerEndpoint를 통해 메트릭을 내보냅니다. 위의 예에서 엔드포인트는 `/metrics`이고 포트는 `:8080`입니다. 이 엔드포인트를 사용해 controller-manager와 리스너 파드에서 메트릭을 스크랩할 수 있습니다.

메트릭을 끄려면 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml) 파일에서 `metrics:` 객체와 그 속성을 제거하거나 주석 처리해 업데이트하세요.

### ARC에서 사용 가능한 메트릭

다음 표는 controller-manager와 리스너 파드가 내보내는 메트릭을 보여 줍니다.

!!! note "Note"

    controller-manager가 내보내는 메트릭은 컨트롤러 런타임과 관련되며 GitHub의 소유가 아닙니다.

| 소유자 | 메트릭 | 유형 | 설명 |
| ------------------ | --------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| controller-manager | gha_controller_pending_ephemeral_runners | gauge | 대기 중 상태인 임시 러너의 수 |
| controller-manager | gha_controller_running_ephemeral_runners | gauge | 실행 중 상태인 임시 러너의 수 |
| controller-manager | gha_controller_failed_ephemeral_runners | gauge | 실패 상태인 임시 러너의 수 |
| controller-manager | gha_controller_running_listeners | gauge | 실행 중 상태인 리스너의 수 |
| listener | gha_assigned_jobs | gauge | 러너 스케일 세트에 할당된 작업의 수 |
| listener | gha_running_jobs | gauge | 실행 중이거나 실행 대기 중인 작업의 수 |
| listener | gha_registered_runners | gauge | 러너 스케일 세트가 등록한 러너의 수 |
| listener | gha_busy_runners | gauge | 현재 작업을 실행 중인 등록된 러너의 수 |
| listener | gha_min_runners | gauge | 러너 스케일 세트에 구성된 최소 러너 수 |
| listener | gha_max_runners | gauge | 러너 스케일 세트에 구성된 최대 러너 수 |
| listener | gha_desired_runners | gauge | 러너 스케일 세트가 원하는 러너의 수(확장/축소 목표) |
| listener | gha_idle_runners | gauge | 작업을 실행하지 않는 등록된 러너의 수 |
| listener | gha_started_jobs_total | counter | 리스너가 준비된 이후 시작된 작업의 총수 [1] |
| listener | gha_completed_jobs_total | counter | 리스너가 준비된 이후 완료된 작업의 총수 [1] |
| listener | gha_job_startup_duration_seconds | histogram | 러너 스케일 세트가 소유한 러너에서 워크플로 작업이 시작되기를 기다리는 데 소요된 시간(초) |
| listener | gha_job_execution_duration_seconds | histogram | 러너 스케일 세트가 워크플로 작업을 실행하는 데 소요된 시간(초) |

\[1]: 리스너 메트릭 중 counter 유형인 것은 리스너 파드가 다시 시작되면 초기화됩니다.

## ARC 업그레이드하기

Helm으로 CRD를 업그레이드하거나 삭제하는 것은 지원되지 않으므로 Helm을 사용해 ARC를 업그레이드할 수 없습니다. 자세한 내용은 Helm 문서의 [Custom Resource Definitions](https://helm.sh/docs/chart_best_practices/custom_resource_definitions/#some-caveats-and-explanations)를 참고하세요. ARC를 새 버전으로 업그레이드하려면 다음 단계를 완료해야 합니다.

1. `gha-runner-scale-set`의 모든 설치를 제거합니다.
1. 리소스가 정리될 때까지 기다립니다.
1. ARC를 제거합니다.
1. 현재 설치된 버전과 업그레이드할 버전 사이에 CRD가 변경되었다면 `actions.github.com` API 그룹과 연결된 모든 CRD를 제거합니다.
1. ARC를 다시 설치합니다.

자세한 내용은 [러너 스케일 세트 배포하기](#deploying-a-runner-scale-set)를 참고하세요.

ARC를 업그레이드하고 싶지만 가동 중지 시간이 걱정된다면, 러너를 항상 사용할 수 있도록 ARC를 고가용성 구성으로 배포할 수 있습니다. 자세한 내용은 [고가용성 및 자동 장애 조치](#high-availability-and-automatic-failover)를 참고하세요.

!!! note "Note"

    [커뮤니티 지원 버전의 ARC](https://github.com/actions/actions-runner-controller/discussions/2775)에서 GitHub 지원 버전으로 전환하는 것은 상당한 아키텍처 변경입니다. GitHub 지원 버전은 ARC의 많은 구성 요소를 재설계한 것입니다. 사소한 소프트웨어 업그레이드가 아닙니다. 따라서 먼저 프로덕션 환경과 일치하는 스테이징 환경에서 새 버전을 테스트하는 것이 좋습니다. 이렇게 하면 프로덕션에 배포하기 전에 설정의 안정성과 신뢰성을 보장할 수 있습니다.

### 카나리 이미지 배포하기

controller-manager 컨테이너 이미지의 카나리 릴리스를 사용해 기능이 릴리스되기 전에 테스트할 수 있습니다. 카나리 이미지는 `canary-SHORT_SHA` 태그 형식으로 게시됩니다. 자세한 내용은 Container registry의 [`gha-runner-scale-set-controller`](https://github.com/actions/actions-runner-controller/pkgs/container/gha-runner-scale-set-controller)를 참고하세요.

!!! note "Note"

    - 로컬 파일 시스템의 Helm 차트를 사용해야 합니다.
    - 릴리스된 Helm 차트는 사용할 수 없습니다.

1. [gha-runner-scale-set-controller `values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set-controller/values.yaml) 파일의 `tag`를 `canary-SHORT_SHA`로 업데이트합니다.
1. `gha-runner-scale-set`의 [`Chart.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/Chart.yaml) 파일에서 `appVersion` 필드를 `canary-SHORT_SHA`로 업데이트합니다.
1. 업데이트된 Helm 차트와 `values.yaml` 파일을 사용해 ARC를 다시 설치합니다.

## 고가용성 및 자동 장애 조치

ARC는 고가용성(액티브-액티브) 구성으로 배포할 수 있습니다. 서로 다른 지역에 별개의 Kubernetes 클러스터 두 개가 배포되어 있으면 두 클러스터에 모두 ARC를 배포하고 같은 `runnerScaleSetName`을 사용하도록 러너 스케일 세트를 구성할 수 있습니다. 이렇게 하려면 각 러너 스케일 세트를 별개의 러너 그룹에 할당해야 합니다. 예를 들어 한 러너 스케일 세트가 `runner-group-A`에 속하고 다른 러너 스케일 세트가 `runner-group-B`에 속한다면 이름이 모두 `arc-runner-set`인 두 러너 스케일 세트를 사용할 수 있습니다. 러너 스케일 세트를 러너 그룹에 할당하는 방법에 대한 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](../self-hosted-runners/manage-access.md)를 참고하세요.

두 러너 스케일 세트가 모두 온라인이면 할당된 작업은 임의로 분배됩니다(할당 경합). 작업 할당 알고리즘은 구성할 수 없습니다. 클러스터 중 하나가 중단되면 다른 클러스터의 러너 스케일 세트가 개입이나 구성 변경 없이 정상적으로 작업을 계속 가져옵니다.

## 여러 조직에서 ARC 사용하기

Actions Runner Controller를 한 번 설치하면 하나 이상의 러너 스케일 세트를 구성할 수 있습니다. 이러한 러너 스케일 세트는 리포지토리, 조직 또는 엔터프라이즈에 등록할 수 있습니다. 러너 그룹을 사용해 이러한 러너 스케일 세트의 권한 경계를 제어할 수도 있습니다.

모범 사례로 각 조직에 대해 고유한 네임스페이스를 만드세요. 각 러너 그룹이나 각 러너 스케일 세트에 대해 네임스페이스를 만들 수도 있습니다. 각 네임스페이스에 필요한 만큼 러너 스케일 세트를 설치할 수 있습니다. 이렇게 하면 가장 높은 수준의 격리를 제공하고 보안을 개선할 수 있습니다. 인증에 GitHub App을 사용하고 각 러너 스케일 세트에 대해 세분화된 권한을 정의할 수 있습니다.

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
