<!-- 원문: https://docs.github.com/en/actions/tutorials/use-actions-runner-controller/troubleshoot | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions Runner Controller 오류 해결하기

Actions Runner Controller 오류를 해결하는 방법을 알아보세요.

## 로깅

컨트롤러, 리스너, 러너를 포함하는 Actions Runner Controller(ARC) 리소스는 표준 출력(`stdout`)에 로그를 씁니다. 이러한 로그를 수집하고 저장하는 로깅 솔루션을 구현하는 것이 좋습니다. 로그를 사용할 수 있으면 사용자나 GitHub 지원팀이 문제를 해결하고 디버그하는 데 도움이 될 수 있습니다. 자세한 내용은 Kubernetes 문서의 [Logging Architecture](https://kubernetes.io/docs/concepts/cluster-administration/logging/)를 참고하세요.

## 리소스 레이블

레이블은 컨트롤러, 리스너, 러너 파드를 포함해 Actions Runner Controller가 만든 리소스에 추가됩니다. 이러한 레이블을 사용해 리소스를 필터링하고 문제 해결에 도움을 받을 수 있습니다.

### 컨트롤러 파드

다음 레이블은 컨트롤러 파드에 적용됩니다.

```yaml
app.kubernetes.io/component=controller-manager
app.kubernetes.io/instance=<controller installation name>
app.kubernetes.io/name=gha-runner-scale-set-controller
app.kubernetes.io/part-of=gha-runner-scale-set-controller
app.kubernetes.io/version=<chart version>
```

### 리스너 파드

다음 레이블은 리스너 파드에 적용됩니다.

```yaml
actions.github.com/enterprise= # Will be populated if githubConfigUrl is an enterprise URL
actions.github.com/organization= # Will be populated if githubConfigUrl is an organization URL
actions.github.com/repository= # Will be populated if githubConfigUrl is a repository URL
actions.github.com/scale-set-name= # Runners scale set name
actions.github.com/scale-set-namespace= # Runners namespace
app.kubernetes.io/component=runner-scale-set-listener
app.kubernetes.io/part-of=gha-runner-scale-set
app.kubernetes.io/version= # Chart version
```

### 러너 파드

다음 레이블은 러너 파드에 적용됩니다.

```yaml
actions-ephemeral-runner= # True | False
actions.github.com/organization= # Will be populated if githubConfigUrl is an organization URL
actions.github.com/scale-set-name= # Runners scale set name
actions.github.com/scale-set-namespace= # Runners namespace
app.kubernetes.io/component=runner
app.kubernetes.io/part-of=gha-runner-scale-set
app.kubernetes.io/version= # Chart version
```

## 컨트롤러 및 러너 세트 리스너의 로그 확인하기

컨트롤러 파드의 로그를 확인하려면 다음 명령을 사용할 수 있습니다.

```bash
kubectl logs -n <CONTROLLER_NAMESPACE> -l app.kubernetes.io/name=gha-runner-scale-set-controller
```

러너 세트 리스너의 로그를 확인하려면 다음 명령을 사용할 수 있습니다.

```bash
kubectl logs -n <CONTROLLER_NAMESPACE> -l auto-scaling-runner-set-namespace=arc-systems -l auto-scaling-runner-set-name=arc-runner-set
```

## `master` 브랜치의 차트 사용하기

`master` 브랜치 대신 최신 릴리스의 차트를 사용하는 것이 좋습니다. `master` 브랜치는 매우 불안정하며, `master` 브랜치의 차트가 특정 시점에 작동한다고 보장할 수 없습니다.

## 리스너 파드 문제 해결하기

컨트롤러 파드는 실행 중이지만 리스너 파드가 실행 중이 아니면 먼저 컨트롤러의 로그를 검사해 오류가 있는지 확인하세요. 오류가 없는데도 러너 세트 리스너 파드가 여전히 실행되지 않으면 컨트롤러 파드가 클러스터의 Kubernetes API 서버에 접근할 수 있는지 확인하세요.

프록시를 구성했거나 [Istio](https://istio.io/)처럼 자동으로 삽입되는 사이드카 프록시를 사용하는 경우 컨트롤러 컨테이너(manager)에서 Kubernetes API 서버로의 트래픽을 허용하도록 구성되어 있는지 확인하세요.

자동 크기 조정 러너 세트를 설치했지만 리스너 파드가 만들어지지 않은 경우 제공한 `githubConfigSecret`이 올바르고 제공한 `githubConfigUrl`이 정확한지 확인하세요. 자세한 내용은 [GitHub API에 ARC 인증하기](../../how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api.md)와 [Actions Runner Controller로 러너 스케일 세트 배포하기](../../how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets.md)를 참고하세요.

## 워크플로 실행이 취소된 후 러너 파드가 다시 만들어짐

워크플로 실행이 취소되면 다음 이벤트가 발생합니다.

- 취소 신호가 러너로 직접 전송됩니다.
- 러너 애플리케이션이 종료되며, 이에 따라 러너 파드도 종료됩니다.
- 다음 폴링 시 리스너가 취소 신호를 수신합니다.

러너가 신호를 수신하는 시점과 리스너가 신호를 수신하는 시점 사이에 약간의 지연이 있을 수 있습니다. 러너 파드가 종료되기 시작하면 리스너는 자신의 상태에 따라 원하는 러너 수에 맞추기 위해 새 러너를 시작하려고 합니다. 그러나 리스너가 취소 신호를 수신하면 러너 수를 줄이도록 동작합니다. 결국 리스너는 원하는 러너 수로 다시 축소합니다. 그동안 추가 러너가 보일 수 있습니다.

## 오류: `Name must have up to n characters`

ARC는 특정 리소스의 생성된 이름을 다른 리소스의 레이블로 사용합니다. 이 요구 사항 때문에 ARC는 리소스 이름을 63자로 제한합니다.

리소스 이름의 일부는 사용자가 정의하므로 ARC는 설치 이름과 네임스페이스에 사용할 수 있는 문자 수를 제한합니다.

```bash
Error: INSTALLATION FAILED: execution error at (gha-runner-scale-set/templates/autoscalingrunnerset.yaml:5:5): Name must have up to 45 characters

Error: INSTALLATION FAILED: execution error at (gha-runner-scale-set/templates/autoscalingrunnerset.yaml:8:5): Namespace must have up to 63 characters
```

## 오류: `Access to the path /home/runner/_work/_tool is denied`

영구 볼륨과 함께 Kubernetes 모드를 사용하는 경우 이 오류가 표시될 수 있습니다. 이 오류는 러너 컨테이너가 루트가 아닌 사용자로 실행되어 마운트된 볼륨과 권한이 일치하지 않는 경우에 발생합니다.

이 문제를 해결하려면 다음 중 하나를 수행하면 됩니다.

- `securityContext.fsGroup`을 지원하는 볼륨 유형을 사용하세요. `hostPath` 볼륨은 이 프로퍼티를 지원하지 않지만 `local` 볼륨과 다른 유형의 볼륨은 지원합니다. 러너의 GID와 일치하도록 러너 파드의 `fsGroup`을 업데이트하세요. 이렇게 하려면 다음을 포함하도록 `gha-runner-scale-set` helm 차트 값을 업데이트하면 됩니다. `VERSION`을 사용하려는 `actions-runner` 컨테이너 이미지의 버전으로 바꾸세요.

    ```yaml
    template:
      spec:
        securityContext:
          fsGroup: 123
        containers:
          - name: runner
            image: ghcr.io/actions/actions-runner:latest
            command: ["/home/runner/run.sh"]
    ```

- 러너 파드의 `securityContext`를 업데이트하는 것이 실행 가능한 해결책이 아닌 경우 다음과 같이 `initContainers`를 사용해 마운트된 볼륨의 소유권을 변경하면 문제를 우회할 수 있습니다.

    ```yaml
    template:
      spec:
        initContainers:
          - name: kube-init
            image: ghcr.io/actions/actions-runner:latest
            command: ["sudo", "chown", "-R", "1001:123", "/home/runner/_work"]
        volumeMounts:
          - name: work
            mountPath: /home/runner/_work
        containers:
          - name: runner
            image: ghcr.io/actions/actions-runner:latest
            command: ["/home/runner/run.sh"]
    ```

## 오류: `failed to get access token for GitHub App auth: 401 Unauthorized`

GitHub App의 액세스 토큰을 얻으려고 할 때 발생하는 `401 Unauthorized` 오류는 NTP(Network Time Protocol) 드리프트의 결과일 수 있습니다. Kubernetes 시스템이 NTP 서버와 정확하게 동기화되고 있으며 시간 차이가 크지 않은지 확인하세요. 시스템 시간이 GitHub의 시간보다 늦는 경우에는 여유가 더 있지만, 환경이 몇 초 이상 앞서 있으면 GitHub App을 사용할 때 401 오류가 발생합니다.

## 러너 그룹 제한

하나의 러너 그룹에는 최대 10,000개의 자체 호스팅 러너가 있을 수 있습니다. 이 한도에 도달하면 새 러너를 추가할 수 없습니다.

## 러너 업데이트

!!! warning "Warning"

    새 주, 부 또는 패치 버전을 사용할 수 있게 된 후 63일 이내에 러너를 업데이트하지 않으면 GitHub Actions 서비스가 해당 러너에 작업을 할당하지 않습니다. 중요한 보안 업데이트가 필요한 경우 러너가 업데이트될 때까지 서비스가 작업을 할당하지 않습니다.

사용 중인 러너 소프트웨어 버전 및/또는 사용자 지정 러너 이미지가 최신 버전인지 확인하세요.

자세한 내용은 [자체 호스팅 러너 레퍼런스](../../reference/runners/self-hosted-runners.md)를 참고하세요.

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
