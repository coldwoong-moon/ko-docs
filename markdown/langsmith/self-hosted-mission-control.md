<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-mission-control | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Mission Control

Kubernetes의 셀프 호스팅 LangSmith를 설치, 업그레이드, 모니터링하는 클러스터 내부 콘솔인 Mission Control을 설치하고 사용합니다.

Mission Control은 Kubernetes에서 LangSmith를 설치, 모니터링, 구성, 운영하기 위한 클러스터 내부 콘솔입니다. 클러스터 안에서 실행되고 기본적으로 `kubectl port-forward`로 접근하므로 인그레스가 필요하지 않습니다.

설정하려면 두 가지를 선택합니다.

- [모드](#choose-a-mode): Mission Control이 클러스터에서 할 수 있는 일을 결정합니다.
- [설치 방법](#choose-an-install-method): Mission Control을 클러스터에 넣는 방법입니다.

## 모드 선택

Mission Control은 세 가지 모드 중 하나로 실행됩니다.

| 모드 | 하는 일 |
|------|--------------|
| [Install](#install-langsmith-with-the-guided-install)(플러그인의 기본값) | 라이선스 키, 클러스터 검사, 짧은 질문, 배포 순으로 LangSmith 설치를 안내합니다. LangSmith가 정상 상태가 될 때까지 배포를 지켜봅니다. 설치 후에는 라이선스 변경, 업그레이드, 롤백도 처리합니다. |
| [Manage existing LangSmith](#manage-existing-langsmith) | Helm이나 다른 방법으로 이미 설치된 LangSmith를 위한 모드입니다. 상태, 진단, 배포 기록을 읽습니다. [배포 권한을 켜면](#turn-on-deploy-permissions) 업그레이드, 라이선스 키 변경, 구성 변경 배포도 할 수 있습니다. |
| [Observability](#watch-langsmith-in-observability-mode) | Helm으로 설치된 기존 LangSmith를 위한 읽기 전용 콘솔입니다. 상태, 진단, 사전 검사, 알림, 인사이트를 제공합니다. 클러스터에 대한 쓰기 권한이 없습니다. |

모드는 Mission Control을 설치할 때 선택합니다. 플러그인에서는 `--mode install`, `--mode manage`, `--mode observability`를, Helm에서는 `config.mode`를 사용합니다. Helm 경로는 `config.mode`를 비워 두며, 이는 Manage existing LangSmith처럼 동작합니다. 모드는 콘솔의 버튼이 아니라 설치 시점에 설정됩니다. 변경하려면 Mission Control을 다시 설치하세요. [제거](#uninstall-mission-control)한 다음 새 모드로 다시 설치합니다.

## 설치 방법 선택

Mission Control은 `kubectl langsmith` 플러그인이나 Helm으로 설치할 수 있습니다. 모든 방법이 모든 모드를 지원하므로, 조직이 클러스터 변경을 승인하는 방식에 맞는 것을 선택하세요.

| 방법 | 적합한 경우 |
|--------|----------|
| [kubectl 플러그인](#install-with-the-kubectl-plugin) | 대부분의 고객. 명령 하나로 Mission Control을 설치하고 브라우저에서 엽니다. |
| [Helm 빠른 설치](#quick-install) | 검토한 셸 설치 프로그램을 실행할 수 있고 Helm을 선호하는 고객. |
| [Helm 수동 설치](#manual-install) | 설치 스크립트를 허용하지 않거나 각 Kubernetes 명령을 검토해야 하는 조직. |

## kubectl 플러그인으로 설치

`kubectl langsmith` 플러그인은 Mission Control을 클러스터에 설치하고 브라우저에서 엽니다. install 모드에서는 이어서 Mission Control이 LangSmith 설치를 안내하므로 `values.yaml`을 작성하거나 `helm`을 직접 실행하지 않아도 됩니다. 내부에서는 여전히 Helm이 작업을 수행하며, 언제든지 릴리스를 Helm에 넘길 수 있습니다.

### 요구 사항

- Kubernetes 클러스터와 여기에 접근할 수 있는 kubeconfig. Kubernetes 1.24 이상.
- 설치에 필요한 것을 만들 권한. 플러그인이 먼저 확인하고 무엇이 빠졌는지 정확히 알려 줍니다. 빠진 것이 있으면 아무것도 변경하지 않습니다.
- install 모드의 경우 LangSmith 라이선스 키.
- macOS 또는 Linux. Windows에서는 WSL2나 Linux 점프 박스를 사용하세요.
- 클러스터에서 Helm 저장소, Docker Hub(또는 자체 레지스트리), `beacon.langchain.com`으로의 아웃바운드 HTTPS.

### 플러그인 설치

Homebrew로 플러그인을 설치합니다(macOS와 Linux).

```bash
brew tap langchain-ai/tap
brew trust langchain-ai/tap
brew install --cask langchain-ai/tap/langsmith-mission-control
```

최신 버전의 Homebrew는 신뢰하지 않은 tap의 cask를 거부합니다. 이전 버전에는 `brew trust` 명령이 없으므로 그 줄을 건너뛰세요. cask는 `kubectl-langsmith`를 `kubectl`이 찾을 수 있는 Homebrew의 `bin` 디렉터리에 연결합니다. 업그레이드는 `brew upgrade --cask langsmith-mission-control`, 제거는 `brew uninstall --cask langsmith-mission-control`로 합니다.

또는 [릴리스 페이지](https://github.com/langchain-ai/homebrew-tap/releases)에서 시스템에 맞는 아카이브를 내려받아 `PATH`에 압축을 푸세요. `kubectl`은 이름이 `kubectl-langsmith`인 프로그램을 모두 찾습니다. 예를 들어 Apple Silicon Mac에서는 다음과 같습니다(다른 시스템은 `darwin_amd64`, `linux_amd64`, `linux_arm64` 사용).

```bash
curl -fsSL -O https://github.com/langchain-ai/homebrew-tap/releases/download/v2.0.0/kubectl-langsmith_darwin_arm64.tar.gz
tar xzf kubectl-langsmith_darwin_arm64.tar.gz
sudo mv kubectl-langsmith /usr/local/bin/
```

각 릴리스에는 체크섬 파일 `kubectl-langsmith_<version>_checksums.txt`가 포함됩니다. `sha256sum --check --ignore-missing`으로 내려받은 파일을 확인한 다음 플러그인이 동작하는지 확인하세요.

```bash
kubectl langsmith version
```

### Mission Control 설치

```bash
kubectl langsmith install --namespace langsmith
```

이 명령은 사용할 클러스터와 네임스페이스를 보여 주고, 권한을 확인하고, 확인을 요청합니다. 그런 다음 네임스페이스를 만들고, 콘솔 비밀번호를 정하도록 요청하고, Mission Control을 설치하고, 준비될 때까지 기다렸다가 콘솔이 응답하면 브라우저에서 엽니다. 정한 비밀번호를 사용해 `admin`으로 로그인하세요. 확인 단계에서 아니요로 답하면 대신 사용할 네임스페이스를 묻고, 이름을 확인한 뒤 그 네임스페이스로 다시 시작합니다. 취소하려면 이름 없이 Enter를 누르세요.

이 명령이 클러스터와의 연결이므로 콘솔을 사용하는 동안 실행 상태로 두세요. 중지하려면 `Ctrl-C`를 누르고, 나중에 `kubectl langsmith console`로 콘솔을 다시 여세요.

기존 설치에서 `install`을 다시 실행해도 아무것도 바뀌지 않습니다. 콘솔을 열지 묻거나 `kubectl langsmith upgrade`를 안내합니다.

!!! note

    Mission Control은 클러스터 전체 범위의 ClusterRole과 ClusterRoleBinding을 만들므로 클러스터 하나에서 하나만 실행됩니다. 다른 `--namespace`로 `install`을 다시 실행하면 플러그인이 설치된 위치를 알려 주고 아무것도 변경하지 않습니다. 콘솔의 네임스페이스 드롭다운은 모든 네임스페이스의 LangSmith를 보여 줍니다.

### 설치 플래그

| 플래그 | 의미 |
|------|---------|
| `-n`, `--namespace` | Mission Control의 네임스페이스(기본값 `langsmith`). |
| `--langsmith-namespace` | LangSmith의 네임스페이스(기본값: `--namespace`와 동일). |
| `--mode` | `install`(기본값), `manage`(Manage existing LangSmith), `observability`. |
| `--release` | Mission Control의 Helm 릴리스 이름(기본값 `mission-control`). |
| `--registry` | 자체 이미지 레지스트리. Mission Control의 이미지에 사용되고 설치 과정에 미리 채워집니다. |
| `--registry-username`, `--registry-password-stdin` | 해당 레지스트리의 로그인 정보. 비밀번호는 표준 입력에서 읽습니다. |
| `--username`, `--password-stdin` | 콘솔 사용자 이름(기본값 `admin`)과, 콘솔 비밀번호를 묻는 대신 표준 입력에서 읽는 옵션. |
| `--chart-version` | Mission Control 차트 버전(기본값: 이 플러그인과 함께 릴리스된 버전). |
| `--chart-path` | 게시된 차트 대신 로컬 차트 디렉터리에서 설치합니다. |
| `--helm-repo` | Helm 저장소 URL(기본값: LangChain 저장소). |
| `--allow-rbac-escalation` | Mission Control이 자신이 갖지 않은 권한을 부여하는 ClusterRole을 만들 수 있게 합니다. LangSmith Deployments에 필요합니다. 클러스터 범위 배포를 켜는 install 모드에서만 효과가 있습니다. `--mode manage`나 `--mode observability`에서는 아무것도 바꾸지 않습니다. [권한 레퍼런스](#permissions-reference)를 참고하세요. |
| `--port` | 콘솔의 로컬 포트(기본값 `3000`, `0`이면 비어 있는 포트 선택). |
| `--no-open` | 브라우저를 여는 대신 주소를 출력합니다. |
| `--timeout` | Mission Control이 준비될 때까지 기다리는 시간(기본값 5분). |
| `--dry-run` | 일어날 일을 보여 주고 아무것도 변경하지 않습니다. |
| `--upgrade` | 기존 Mission Control 설치를 업데이트합니다. `kubectl langsmith upgrade`와 같습니다. |
| `-y`, `--yes` | 확인을 요청하지 않습니다. |
| `--kubeconfig`, `--context` | 사용할 클러스터. |

## Helm으로 설치

두 Helm 방법은 같은 차트를 설치합니다. 게시된 `values.yaml`은 Mission Control을 기본 모드로 시작하며, 이는 [Manage existing LangSmith](#manage-existing-langsmith)와 같은 콘솔입니다. 배포 권한은 꺼져 있으므로(`config.features.deploy: false`), 콘솔에서 LangSmith를 업그레이드하거나 라이선스 키를 변경하려면 `true`로 설정하세요. 대신 안내형 설치를 사용하려면 `values.yaml`에서 `config.mode: install`을 설정하거나 [kubectl 플러그인](#install-with-the-kubectl-plugin)을 사용하세요.

Helm 경로의 공개 설치 자산은 다음과 같습니다.

- `install-script.sh`: `prereqs`, `namespace`, `secret`, `values`, `install`, `forward` 단계로 나뉜 하나의 설치 프로그램.
- `values.yaml`: 포트 포워딩 전용 설치를 위한 기본 Helm 값.

Mission Control 이미지는 두 Docker Hub 저장소 `langchain/mission-control-backend`와 `langchain/mission-control-frontend`에 게시됩니다. 최신 이미지는 다음과 같이 확인할 수 있습니다.

```bash
docker pull langchain/mission-control-backend:latest
docker pull langchain/mission-control-frontend:latest
```

브라우저 검토용 링크:

- `https://github.com/langchain-ai/helm/blob/main/charts/mission-control/install-script.sh`
- `https://github.com/langchain-ai/helm/blob/main/charts/mission-control/values.yaml`

아래 명령은 `curl`이 파일을 직접 내려받을 수 있도록 GitHub raw URL을 사용합니다. 이 파일을 다른 저장소나 브랜치에서 게시한다면 아래의 raw 기본 URL을 바꾸세요.

```bash
MC_RAW_BASE=https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control
```

### 사전 준비 사항

| 도구 | 최소 버전 | 설치 예시 |
|------|-----------------|-----------------|
| `kubectl` | 1.24+ | `brew install kubectl` |
| `helm` | 3.x | `brew install helm` |
| `curl` | 현재 사용되는 모든 버전 | 보통 미리 설치되어 있음 |

설치 프로그램은 LangSmith가 설치되어 있거나 설치될 Kubernetes 클러스터를 대상으로 실행해야 합니다. 계속하기 전에 활성 컨텍스트를 확인하세요.

```bash
kubectl config current-context
```

설치 프로그램의 ID에는 Mission Control 네임스페이스 리소스와 클러스터 범위 RBAC를 만들 권한이 필요합니다.

```bash
kubectl auth can-i create clusterrole
kubectl auth can-i create clusterrolebinding
kubectl auth can-i create serviceaccount -n langsmith
kubectl auth can-i create deployment -n langsmith
kubectl auth can-i create secret -n langsmith
```

다섯 명령 모두 `yes`를 반환해야 합니다. Mission Control에 부여되는 런타임 권한은 [권한 레퍼런스](#permissions-reference)를 참고하세요.

### 빠른 설치

다음 세 명령을 실행하세요. 처음 두 명령은 스크립트와 값 파일을 내려받으므로, 세 번째 명령이 무언가를 실행하기 전에 둘 다 검토할 수 있습니다.

```bash
curl -fsSLO https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control/install-script.sh && chmod +x install-script.sh
curl -fsSL https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control/values.yaml -o values.yaml
./install-script.sh all -f values.yaml
```

`all` 단계는 다음을 수행합니다.

- 필요한 도구와 RBAC를 확인합니다.
- `langsmith` 네임스페이스를 만듭니다.
- Mission Control 사용자 이름과 비밀번호를 묻습니다.
- 이 자격 증명을 `mission-control-auth` Kubernetes Secret에 저장합니다.
- `values.yaml`이 아직 없으면 작성합니다.
- 로컬 차트 체크아웃에서 실행하지 않는 경우 공개 Helm 차트 저장소에서 설치합니다.
- Helm으로 Mission Control을 설치합니다.

RBAC 검사는 다음을 실행합니다.

```bash
kubectl auth can-i create clusterrole
kubectl auth can-i create clusterrolebinding
kubectl auth can-i create serviceaccount -n langsmith
kubectl auth can-i create deployment -n langsmith
kubectl auth can-i create secret -n langsmith
```

조직이 의도적으로 `kubectl auth can-i`를 차단하지만 Helm 설치는 다른 통제 경로로 승인된다면 다음을 실행하세요.

```bash
./install-script.sh all -f values.yaml --skip-rbac-check
```

#### UI 접근

설치가 끝나면 로컬 포트 포워딩을 시작하세요.

```bash
./install-script.sh forward
```

[http://localhost:3000](http://localhost:3000/)을 열고 입력한 사용자 이름과 비밀번호로 로그인하세요.

#### 설치 전 값 편집

빠른 설치 경로는 설치 프로그램을 실행하기 전에 `values.yaml`도 내려받습니다. 네임스페이스, 리소스, 인그레스, 기능 플래그, 진단 영속성을 변경해야 한다면 세 번째 명령 전에 이 파일을 검토하거나 편집하세요.

흔한 편집은 다음과 같습니다.

| 설정 | 변경하는 경우 |
|---------|-------------------|
| `namespace` | Mission Control을 `langsmith`가 아닌 곳에 설치하는 경우. 스크립트에도 `-n <namespace>`를 전달하세요. |
| `resources` | 네임스페이스에 `ResourceQuota`가 있거나 플랫폼이 특정 요청/제한을 요구하는 경우. |
| `ingress.enabled` 및 `ingress.host` | 포트 포워딩 대신 인그레스 컨트롤러를 통해 Mission Control을 노출하려는 경우. |
| `config.mode` | 사용할 콘솔을 정합니다. 기존 LangSmith를 관리하려면 비워 두거나 `manage`를, 안내형 설치에는 `install`을, 읽기 전용 콘솔에는 `observability`를 설정하세요. `install`과 `manage`에는 `config.auth.enabled: true`가 필요합니다. 빈 값이나 `manage` 모드에서 LangSmith를 업그레이드하거나 라이선스 키를 변경하려면 `config.features.deploy: true`도 설정하세요. |
| `config.features.*` | 특정 쓰기 권한이나 외부 이그레스 기능을 제거해야 하는 경우. |
| `diagnostics.persistence.enabled` | 진단 번들이 파드 재시작과 Helm 업그레이드 이후에도 유지되게 하려는 경우. |
| `backend.podSecurityContext` 및 `frontend.podSecurityContext` | 플랫폼이 컨테이너를 `1001` 같은 특정 비루트 UID로 실행하도록 요구하는 경우. |

사용자 지정 네임스페이스 예시:

```bash
curl -fsSLO https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control/install-script.sh && chmod +x install-script.sh
curl -fsSL https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control/values.yaml -o values.yaml
./install-script.sh all -n mission-control -f values.yaml
```

#### 스크립트 명령 레퍼런스

```bash
./install-script.sh prereqs
./install-script.sh namespace
./install-script.sh secret
./install-script.sh values
./install-script.sh install
./install-script.sh forward
./install-script.sh all
```

유용한 플래그:

```bash
./install-script.sh all -n langsmith -f values.yaml
./install-script.sh all -u admin
printf '%s\n' 'your-password' | ./install-script.sh secret -u admin --password-stdin
./install-script.sh all -f values.yaml --skip-rbac-check
./install-script.sh install --chart-ref langchain/mission-control
./install-script.sh install --chart-path /path/to/mission-control
./install-script.sh forward --port 3001:3000
```

### 수동 설치

설치 스크립트가 허용되지 않을 때 이 경로를 사용하세요. 이 단계는 일반적인 `kubectl`, `helm`, `curl` 명령만 사용합니다.

1. **Helm 저장소를 추가하고 값 파일 가져오기**

    LangChain Helm 저장소를 추가하세요.

    ```bash
    helm repo add langchain https://langchain-ai.github.io/helm
    helm repo update langchain
    ```

    고객용 값 파일을 내려받으세요.

    ```bash
    curl -fsSL https://raw.githubusercontent.com/langchain-ai/helm/main/charts/mission-control/values.yaml -o values.yaml
    ```

    설치하기 전에 `values.yaml`을 검토하세요. 프로덕션에서는 `config.auth.enabled: true`를 유지하세요.

    플랫폼이 비루트 컨테이너를 요구하면 Mission Control을 UID `1001`로 실행할 수 있습니다. 설치하기 전에 `values.yaml`에 다음을 추가하세요.

    ```yaml
    backend:
      podSecurityContext:
        runAsNonRoot: true
        runAsUser: 1001
        runAsGroup: 1001
        fsGroup: 1001
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop:
            - ALL
      extraEnv:
        - name: HOME
          value: /tmp
        - name: HELM_CACHE_HOME
          value: /tmp/.cache/helm
        - name: HELM_CONFIG_HOME
          value: /tmp/.config/helm
        - name: HELM_DATA_HOME
          value: /tmp/.local/share/helm

    frontend:
      podSecurityContext:
        runAsNonRoot: true
        runAsUser: 1001
        runAsGroup: 1001
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop:
            - ALL
    ```

2. **네임스페이스 만들기**

    ```bash
    kubectl create namespace langsmith --dry-run=client -o yaml | kubectl apply -f -
    ```

3. **인증 자격 증명 Secret 만들기**

    자격 증명은 Kubernetes Secret에 저장됩니다. `values.yaml`에는 기록되지 않습니다.

    ```bash
    read -r -p "Username: " MC_USER
    read -r -s -p "Password: " MC_PASS; echo

    kubectl create secret generic mission-control-auth \
      --namespace=langsmith \
      --from-literal=username="$MC_USER" \
      --from-literal=password="$MC_PASS" \
      --dry-run=client -o yaml | kubectl apply -f -
    ```

    이 단계를 건너뛰면 Mission Control이 대신 첫 실행 설정 양식을 표시합니다. Helm은 일회용 설정 토큰을 읽는 명령을 출력합니다. `kubectl get secret mission-control-setup-token -n langsmith -o jsonpath='{.data.token}' | base64 -d && echo`.

    기본적으로 차트는 세션 서명 키를 한 번 생성하고, 업그레이드 간에 유지하며, 모든 백엔드 복제본과 공유합니다. `helm template`이나 Argo CD 같은 일부 GitOps 도구처럼 클러스터 접근 없이 차트를 렌더링하면 렌더링할 때마다 새 키가 만들어져 모두 로그아웃됩니다. 이 경우 같은 Secret에 자체 서명 키를 포함하고 `values.yaml`에서 `config.auth.jwtSecretKey: jwtSecret`을 설정하세요.

    ```bash
    JWT_SECRET="$(openssl rand -base64 32)"

    kubectl create secret generic mission-control-auth \
      --namespace=langsmith \
      --from-literal=username="$MC_USER" \
      --from-literal=password="$MC_PASS" \
      --from-literal=jwtSecret="$JWT_SECRET" \
      --dry-run=client -o yaml | kubectl apply -f -
    ```

4. **Helm으로 설치**

    ```bash
    helm upgrade --install mission-control langchain/mission-control \
      --namespace langsmith \
      --create-namespace \
      --values values.yaml \
      --rollback-on-failure
    ```

    두 워크로드가 준비될 때까지 기다리세요(백엔드는 StatefulSet으로, 프런트엔드는 Deployment로 실행됩니다).

    ```bash
    kubectl rollout status statefulset/mission-control-backend -n langsmith
    kubectl rollout status deployment/mission-control-frontend -n langsmith
    ```

    파드를 직접 살펴볼 수도 있습니다.

    ```bash
    kubectl get pods -n langsmith
    ```

5. **UI 접근**

    ```bash
    kubectl port-forward svc/mission-control-frontend 3000:3000 -n langsmith
    ```

    [http://localhost:3000](http://localhost:3000/)을 열고 3단계의 자격 증명으로 로그인하세요.

## Mission Control 사용

콘솔이 제공하는 기능은 설치할 때 선택한 [모드](#choose-a-mode)에 따라 다릅니다. 아래 섹션은 어떤 설치 방법을 사용했든 적용됩니다.

### 안내형 설치로 LangSmith 설치

install 모드(플러그인 기본값 또는 Helm의 `config.mode: install`)에서는 콘솔이 **Install**에서 열립니다. 진행 상황은 클러스터에 저장되므로 새로 고치거나 브라우저를 닫거나 재시작해도 중단한 지점에서 이어집니다.

1. **모드 선택.** 계속하려면 **Install LangSmith**를 선택하세요. 여기서 observability를 선택해도 콘솔이 전환되지 않습니다. 모드는 Mission Control을 설치할 때 정해지므로, 페이지는 읽기 전용으로 다시 설치하는 방법만 보여 주고([observability 모드](#watch-langsmith-in-observability-mode) 참고) 아무것도 변경하지 않습니다.
2. **라이선스 키.** 키는 Kubernetes Secret에 저장되고 마지막 네 글자만 표시됩니다. 콘솔은 `beacon.langchain.com`에 접근할 수 있는지 확인합니다. 이것이 키가 유효함을 증명하지는 않습니다.
3. **클러스터 검사.** Kubernetes API와 버전, 기본 StorageClass, 충분한 용량(16 vCPU와 64 GB), LangSmith 리소스를 만들 권한, 사용 가능한 LangSmith 네임스페이스, 그리고 선택한 경우 레지스트리를 확인합니다. 이 검사는 진행을 막지 않으며, 필수 요구 사항은 마지막 단계에서 다시 확인합니다. 권장보다 작은 테스트 클러스터처럼 상황을 잘 알고 있다면 **Ignore these warnings and deploy anyway**를 선택하세요. 이 경우 LangSmith가 설치되거나 실행되지 않을 수 있습니다. 노드가 오토스케일링되면 용량 검사에 이를 반영할 수 있습니다. 크기 계산기에 클러스터가 커질 수 있는 최대치(총 vCPU와 메모리)를 입력하세요. 모든 풀에 제한이 설정되어 있으면 Mission Control이 Karpenter NodePool 제한도 읽습니다. 그러면 검사가 통과하고 클러스터의 노드 추가에 의존한다고 표시하므로, 노드가 시작되는 동안 파드는 `Pending`으로 기다립니다.
4. **구성.** 짧은 질문들입니다. 관리자 이메일, 비밀번호, S3, GCS, Azure 중 하나의 Blob Storage 버킷을 반드시 제공해야 합니다. 선택적 기능, 외부 데이터베이스, Single Sign-On, 이미지 레지스트리는 스위치입니다. 나머지는 모두 기본값을 사용하며 LangSmith에 필요한 시크릿은 자동으로 생성됩니다.
5. **검토와 배포.** 요약, 생성된 `values.yaml`(읽기 전용, 시크릿은 숨김), 지정한 서비스에 접근할 수 있는지에 대한 검사가 표시됩니다. 그런 다음 배포하세요. 로그가 실시간으로 스트리밍되며, 콘솔은 LangSmith의 모든 부분이 준비될 때까지 기다립니다.

문제가 생기면 콘솔이 쉬운 말로 설명하고 상황에 맞는 선택지를 제공합니다. 다시 시도하거나, 끝나지 않은 설치를 정리하고 처음부터 시작하거나, 진단을 열 수 있습니다.

!!! note

    안내형 설치는 트레이스를 SmithDB에만 저장하는 LangSmith 0.18 이상을 지원합니다. 시작하기 전에 SmithDB 전용 Postgres 메타스토어(버전 18 이상), SmithDB용 버킷, S3, GCS, Azure 중 하나의 Blob Storage용 버킷을 준비하세요. 안내형 설치는 Blob Storage가 필수이며, 설정하지 않았을 때 LangSmith 차트가 배포하는 RustFS로 대체하지 않습니다. 기존 0.16 또는 0.17 설치를 관리하거나 지켜보려면 대신 [Manage existing LangSmith](#manage-existing-langsmith)나 [observability 모드](#watch-langsmith-in-observability-mode)를 사용하세요.

Helm 값에는 어떤 시크릿도 들어가지 않습니다. Mission Control은 LangSmith 네임스페이스의 Kubernetes Secret에 자격 증명을 기록하고 LangSmith 차트가 거기서 읽습니다. 나중에 자격 증명을 변경하거나 라이선스 키를 교체하면 Mission Control이 Secret을 다시 기록하고 다음 배포나 업그레이드 때 LangSmith의 워크로드를 다시 시작합니다.

### 기존 LangSmith 관리

LangSmith가 이미 설치되어 있다면 Mission Control을 manage 모드로 설치하세요.

```bash
kubectl langsmith install --mode manage --namespace langsmith
```

LangSmith가 있는 네임스페이스에서 실행하세요. Mission Control은 그 네임스페이스에 설치되고 거기서 찾은 LangSmith를 관리합니다. 콘솔이 LangSmith를 업그레이드하고 라이선스 키를 변경할 수 있으므로 로그인이 필요합니다. 안내형 설치는 없으며, 이미 가지고 있는 구성과 값을 그대로 유지합니다.

Helm에서는 `values.yaml`에 `config.mode: manage`를 설정하세요. manage 모드에는 `config.auth.enabled: true`가 필요합니다.

#### 배포 권한 켜기

manage 모드는 업그레이드와 라이선스 변경에 필요한 배포 권한(`config.features.deploy`)을 켜지 않습니다. 이를 켤 때까지 **License & upgrades** 페이지에서 업그레이드나 라이선스 변경은 403 오류로 실패합니다.

Helm에서는 `values.yaml`에 `config.mode: manage`와 함께 `config.features.deploy: true`를 설정하세요. 플러그인으로 설치했다면 Mission Control 릴리스에 설정하세요.

```bash
helm upgrade mission-control mission-control \
  --repo https://langchain-ai.github.io/helm \
  --version 2.0.0 \
  --namespace langsmith \
  --reuse-values \
  --set config.features.deploy=true
```

설치할 때 사용한 릴리스 이름, 네임스페이스, 차트 버전을 사용하세요(`helm list --namespace langsmith`가 차트 버전을 보여 줍니다). `kubectl langsmith upgrade`는 릴리스에 이미 있는 모든 값을 재사용하므로 이 설정을 유지합니다. 이 플래그는 [권한 레퍼런스](#feature-gated-permissions)의 `config.features.deploy`에 나열된 쓰기 권한을 부여합니다.

`config.features.deploy`는 네임스페이스 범위 리소스에 대한 쓰기 권한만 부여합니다. LangSmith Deployments가 설치하는 ClusterRole과 ClusterRoleBinding처럼 LangSmith 릴리스에 클러스터 범위 객체가 포함되어 있으면 Mission Control은 `Rendered chart includes cluster-scoped resources`로 업그레이드를 거부하고, 메시지에 각 객체의 이름을 표시합니다. Mission Control은 항상 `operator.createCRDs: false`를 설정하므로 오퍼레이터의 CRD는 이 검사에 포함되지 않습니다. Deployments가 켜져 있고 CRD가 없으면 Mission Control이 직접 설치하며, 이때 `deployClusterScopedResources`가 필요합니다. CRD가 없으면 오퍼레이터를 시작할 수 없고 로그에 `no matches for apps.langchain.ai/v1alpha1`이 표시됩니다. 두 가지 방법이 있습니다.

- **권장:** 클러스터 관리자가 클러스터 범위 객체를 미리 설치하게 하세요. 오퍼레이터의 CRD(`lgps.apps.langchain.ai`), 오퍼레이터의 RBAC, 거부 메시지에 나온 다른 모든 객체가 해당합니다. 업그레이드가 RBAC를 다시 만들지 않도록 LangSmith 값에 `operator.rbac.create: false`를 설정하세요.
- **옵트인:** `config.features.deployClusterScopedResources: true`를 설정하세요. 오퍼레이터의 ClusterRole에는 `config.features.allowRbacEscalation: true`도 필요합니다. 이 플래그는 ClusterRole에 대한 `escalate`와 `bind`를 부여하여 Mission Control이 자신에게 어떤 권한이든 줄 수 있게 하므로, 이러한 절충을 받아들일 수 있을 때만 사용하세요. `--allow-rbac-escalation` 플러그인 플래그는 manage 모드에서 이를 설정하지 않으므로 Helm으로 설정하세요.

[기능 플래그로 제어되는 권한](#feature-gated-permissions)을 참고하세요.

#### License & upgrades 사용

**License & upgrades** 페이지는 install 모드와 레이아웃이 같으며 탭이 두 개 있습니다.

- **License**는 라이선스 키가 보관된 위치와 관리 주체를 보여 주고, 키는 마지막 네 글자만 표시합니다. 다른 것이 관리하지 않는 곳에서만 키를 변경합니다. 키가 일반 Kubernetes Secret에 있으면 Mission Control이 Secret을 업데이트하고 이를 읽는 LangSmith 워크로드를 다시 시작합니다. Helm 릴리스가 값에서 Secret을 만들면 Mission Control이 키만 변경하여 현재 버전으로 LangSmith를 다시 배포합니다. Argo CD, Flux, External Secrets, Sealed Secrets, Vault 또는 다른 Helm 릴리스가 Secret을 관리하면, 여기서 변경해도 되돌려지므로 키는 읽기 전용으로 표시되고 관리되는 곳에서 변경하는 방법이 함께 표시됩니다.
- **Upgrade**는 버전 목록, 릴리스 노트, 배포 기록, 업그레이드 자체이며 [LangSmith 업그레이드와 라이선스 변경](#upgrade-langsmith-and-change-its-license)에서 설명합니다. 예를 들어 0.16처럼 얼마나 오래된 기존 설치에서도 동작합니다.

!!! note

    Helm 릴리스가 Secret을 만든다면 키를 변경하기 전에 값에 `config.apiKeySalt`가 설정되어 있는지 확인하세요.

    Mission Control로 라이선스 키를 교체하면 LangSmith의 워크로드만 업데이트됩니다. 설치에서 [Agent Server 호스팅](enable-self-hosted-agent-server.md)을 실행한다면, LangSmith가 다시 시작된 뒤 기존 Agent Server마다 새 리비전을 만들어 새 키를 받게 하세요. [교체한 라이선스 키 전파](deploy-with-control-plane.md)를 참고하세요.

### observability 모드로 LangSmith 지켜보기

Helm으로 설치된 기존 LangSmith를 변경하지 않고 지켜보려면 Mission Control을 observability 모드로 설치하세요. LangSmith를 업그레이드하거나 라이선스 키를 변경하는 것도 원한다면 대신 [Manage existing LangSmith](#manage-existing-langsmith)를 사용하세요.

```bash
kubectl langsmith install --mode observability --namespace langsmith
```

Helm에서는 `config.mode: observability`를 설정하세요. observability 모드는 LangSmith 0.13 이상을 지원합니다.

### LangSmith 업그레이드와 라이선스 변경

LangSmith를 설치한 뒤 사이드바의 **License & upgrades** 페이지에서 라이선스 키를 교체하고, LangSmith를 업그레이드하고, 업그레이드가 실패하면 이전에 동작하던 리비전으로 롤백할 수 있습니다. 이 페이지는 install 모드와 manage 모드에 있습니다. manage 모드에서는 업그레이드와 라이선스 변경에 [배포 권한](#turn-on-deploy-permissions)이 필요합니다. observability 모드는 읽기 전용이므로 둘 다 변경할 수 없습니다.

선택한 버전이 설치된 버전보다 릴리스 계열 하나를 넘게 앞서 있으면 Mission Control은 한 번에 한 계열씩 업그레이드합니다. 예를 들어 0.18에서 0.20으로 갈 때는 먼저 최신 0.19 릴리스를 거칩니다. 무엇이든 변경하기 전에 클러스터를 대상으로 첫 단계의 드라이 런을 실행하여 적용될 항목과 거부될 항목을 보여 주며, 드라이 런이 통과한 뒤에만 확인할 수 있습니다. 확인 전에 모든 단계를 보여 주고, 각 단계 후 LangSmith가 정상 상태가 될 때까지 기다린 다음 다음 단계를 시작하며, 첫 문제에서 중지하여 LangSmith를 마지막으로 동작한 버전에 둡니다. 현재 단계가 끝난 뒤 중지할 수 있습니다. Mission Control이 도중에 다시 시작되면 대상 버전을 다시 요청하세요. LangSmith의 현재 위치에서 이어집니다. 업그레이드 전 검사 등으로 LangSmith 자체가 단계를 거부하면 해당 단계의 로그에 메시지가 표시되고 LangSmith는 마지막으로 동작한 버전에 머뭅니다.

### Helm으로 이전

LangSmith가 정상 상태이면 **Helm** 탭에서 릴리스를 Helm에 넘기세요. 그러면 Mission Control은 지켜보기만 하며 배포, 채택, 수정, 저장 컨트롤이 꺼집니다. 시크릿이 없는 값 파일과 실행할 `helm upgrade` 명령을 받습니다. 릴리스는 Mission Control이 기록한 Secret을 계속 읽으므로 일반 `helm upgrade`가 계속 동작합니다.

## Mission Control 업그레이드

Mission Control을 업그레이드하면 LangSmith가 아니라 콘솔이 업데이트됩니다. LangSmith를 업그레이드하려면 [LangSmith 업그레이드와 라이선스 변경](#upgrade-langsmith-and-change-its-license)을 참고하세요. 설치할 때와 같은 방법으로 업그레이드하세요.

### kubectl 플러그인으로 업그레이드

```bash
kubectl langsmith upgrade
```

이 명령은 콘솔의 모드, 네임스페이스, 레지스트리, 로그인, 릴리스의 다른 모든 값을 유지합니다. 새 콘솔을 설치하지 않으며 LangSmith를 건드리지 않습니다. 새 Mission Control이 게시되면 콘솔에도 알림이 표시되지만 스스로 업그레이드하지는 않습니다.

### Helm으로 업그레이드

2.0.0 이전 버전에서 업그레이드하면 세션 서명 키가 이제 차트가 생성하는 무작위 키이므로 모두 한 번 로그아웃됩니다. Argo CD처럼 렌더링할 때 클러스터를 읽지 않는 도구로 배포한다면 자체 `config.auth.jwtSecretKey`를 설정하세요. `"false"`처럼 따옴표로 묶은 문자열로 쓴 스위치는 이제 true로 읽히는 대신 명확한 메시지와 함께 거부됩니다.

최신 공개 값 파일을 내려받고 필요한 로컬 변경을 병합한 다음 실행하세요.

```bash
helm repo update langchain

helm upgrade --install mission-control langchain/mission-control \
  --namespace langsmith \
  --values values.yaml \
  --rollback-on-failure
```

대신 로컬 차트 체크아웃에서 작업하는 경우:

```bash
helm upgrade --install mission-control . \
  --namespace langsmith \
  --values values.yaml \
  --rollback-on-failure
```

빠른 스크립트로 설치하고 로컬에 보관해 둔 경우:

```bash
./install-script.sh install -f values.yaml
```

## Mission Control 제거

Mission Control을 제거하면 콘솔이 제거되고 LangSmith와 그 데이터는 유지됩니다. 설치할 때와 같은 방법으로 제거하세요.

### kubectl 플러그인으로 제거

```bash
kubectl langsmith uninstall --namespace langsmith
```

Mission Control 릴리스와 Mission Control이 자신을 위해 만든 Secret을 제거합니다. LangSmith, 모든 데이터와 볼륨, 네임스페이스는 유지합니다. 목록을 보여 주고 먼저 묻습니다. 다시 설치할 때 중단한 지점에서 이어지도록 Mission Control의 Secret을 남기려면 `--keep-secrets`를 추가하세요. LangSmith도 제거하려면 `helm uninstall langsmith -n <namespace>`를 실행하세요.

### Helm으로 제거

```bash
helm uninstall mission-control -n langsmith
```

Mission Control 릴리스를 제거합니다. 네임스페이스나 관련 없는 LangSmith 리소스는 삭제하지 않습니다.

Mission Control이 소유한 Secret의 선택적 정리:

```bash
kubectl delete secret -n langsmith \
  mission-control-auth \
  mission-control-draft \
  mission-control-deployed \
  mission-control-backup \
  mission-control-history \
  mission-control-alerts-config \
  mission-control-alerts-log \
  mission-control-alerts-key \
  mission-control-setup-token \
  mission-control-values-overrides \
  mission-control-install-state \
  mission-control-license \
  mission-control-install-config \
  --ignore-not-found
```

마지막 세 개는 install 모드에만 있으며 안내형 설치의 진행 상황, 라이선스 키, 답변을 담습니다. Mission Control을 다시 설치해 중단한 지점에서 이어갈 계획이라면 유지하세요.

## 문제 해결

다음 표는 Mission Control을 설치하고 실행할 때 흔히 발생하는 문제와 각각 확인할 사항입니다.

| 증상 | 확인할 사항 |
|---------|---------------|
| `kubectl auth can-i ...`가 `no`를 반환함 | 클러스터 관리자에게 설치 시점 RBAC를 부여하거나 설치를 대신 실행해 달라고 요청하세요. |
| 파드가 `Pending`에 머묾 | `kubectl describe pod -n langsmith <pod>`로 네임스페이스 `ResourceQuota`, 노드 용량, PVC/스토리지 클래스 이벤트를 확인하세요. |
| 이미지 풀 오류 | 클러스터가 차트 버전에 맞는 태그(이미지는 차트의 `appVersion`을 따름)로 `langchain/mission-control-backend`와 `langchain/mission-control-frontend`를 가져올 수 있는지, 자체 레지스트리를 설정했다면 거기서 가져올 수 있는지 확인하세요. |
| 업그레이드 전 파드를 시작할 수 없어 0.18 업그레이드가 `secret "langsmith-rustfs" not found`로 중지됨 | LangSmith 0.18은 Blob Storage를 구성하지 않으면 blob을 번들된 RustFS에 보관하며, 업그레이드 전에 실행되는 검사가 그 스토리지의 자격 증명 Secret을 읽습니다. 차트는 검사 이후에만 Secret을 만들므로 0.17에서 업그레이드할 때는 아직 존재하지 않습니다. LangSmith는 마지막으로 동작한 버전에 머뭅니다. 값에서 Blob Storage를 구성하거나(`config.blobStorage`, 0.18에서 필수), 먼저 `kubectl create secret generic langsmith-rustfs -n <namespace> --from-literal=access_key=langsmith --from-literal=secret_key="$(openssl rand -hex 20)"`로 Secret을 만들고 값에 `rustfs.existingSecretName: langsmith-rustfs`를 설정한 다음 다시 시도하세요. |
| "Cannot reach Mission Control backend" | 백엔드가 시작되기까지 1분 정도 걸릴 수 있습니다. 페이지는 약 90초 동안 재시도한 다음 **Retry**를 제공합니다. 계속되면 `kubectl get pods -n langsmith`와 백엔드 파드의 로그를 확인하세요. |
| LangSmith 업그레이드가 한 단계에서 중지됨 | 해당 단계의 로그를 여세요. LangSmith 자체의 업그레이드 전 검사가 거부한 이유를 출력합니다. LangSmith는 마지막으로 동작한 버전에 머물고 실패한 단계 이후로는 아무것도 시작되지 않았습니다. 로그에 `last_successful_app_version` 스탬프가 없다고 나오면, LangSmith가 실행 중인 버전이 성공적으로 부팅했다는 기록을 남기지 않은 것이며 업그레이드 검사는 다음 릴리스 계열을 허용하기 전에 이 기록이 필요합니다. 새로 설치한 경우에 발생할 수 있습니다. platform-backend 파드를 다시 시작하고(`kubectl rollout restart deploy/<release>-platform-backend -n <namespace>`), 롤아웃을 기다린 다음 다시 시도하세요. |
| 로그인 실패 | `mission-control-auth`가 같은 네임스페이스에 있고 `username`과 `password` 키가 있는지 확인하세요. |
| 브라우저가 연결할 수 없음 | 포트 포워딩 명령이 아직 실행 중이고 다른 로컬 프로세스가 포트 `3000`을 사용하지 않는지 확인하세요. |

## 권한 레퍼런스

Helm 차트는 이름이 `mission-control`인 `ServiceAccount`, `ClusterRole`, `ClusterRoleBinding`을 만듭니다. 대부분의 권한은 읽기 전용입니다. 쓰기 동사는 범위가 좁고 기능 플래그로 제어됩니다.

설치나 업그레이드에는 클러스터 범위 RBAC(`ClusterRole`과 `ClusterRoleBinding`)를 만들 수 있는 권한이 필요하며, 보통 `cluster-admin`이나 이에 준하는 사용자 지정 권한입니다. 가장 넓은 런타임 권한 집합은 `config.features.deploy: true`일 때만 사용됩니다. 이 플래그는 기본적으로 꺼져 있습니다. install 모드는 이를 켭니다. manage 모드와 빈 `config.mode`는 직접 설정하지 않는 한 꺼진 상태로 둡니다.

### 모드별 권한

`config.mode`는 Mission Control의 실행 방식을 정합니다. 비워 두면(Helm의 기본값) `config.features.*`와 `config.strictReadOnly`가 모든 것을 결정합니다. 모드는 버튼이 아니라 차트 설정입니다. Mission Control은 자신의 권한을 넓히거나 좁힐 수 없습니다.

| `config.mode` | 콘솔이 할 수 있는 일 | 권한 |
|---------------|-------------------------|-------------|
| `""`(기본값) | `config.features.*`가 활성화하는 모든 것 | 아래 설명과 같음 |
| `manage` | 기존 LangSmith를 관리합니다. `config.features.deploy: true`이면 업그레이드, 라이선스 키 변경, 배포도 할 수 있습니다. 로그인이 필요합니다 | `""`와 같음: `config.features.deploy`는 설정하지 않는 한 꺼져 있음 |
| `observability` | 읽기 전용. `config.strictReadOnly: true`와 같음 | 읽기 전용 기본 권한만: 어디에도 create, update, patch, delete 동사가 없음 |
| `install` | 안내형 설치를 실행하고 릴리스를 관리합니다. 로그인이 필요합니다 | `features.deploy`, `features.deployClusterScopedResources`, `features.configSave`가 강제로 켜집니다. 네임스페이스 Role은 자체 Secret(`mission-control-install-state`, `-license`, `-install-config`)과 이미지 풀 Secret `langsmith-registry-pull`을 이름으로 업데이트하고 삭제할 수 있게도 합니다 |

`install`은 `strictReadOnly: true`와 함께 사용할 수 없으며, `install`과 `manage`에는 `config.auth.enabled: true`가 필요합니다. 그렇지 않으면 차트가 렌더링을 거부합니다. LangSmith가 Mission Control과 다른 네임스페이스에 있으면 install 모드는 그 네임스페이스에도 같은 네임스페이스 범위 Role과 RoleBinding을 만들어 Mission Control ServiceAccount에 바인딩합니다. 그 네임스페이스는 이미 존재해야 합니다.

manage 모드에서 라이선스 키를 변경하려면 `config.features.deploy: true`가 필요합니다. 이 플래그는 Secret 업데이트와, Deployment와 StatefulSet을 패치해 다시 시작하는 권한을 부여합니다. 다른 도구가 관리하는 Secret에는 권한이 무엇을 허용하든 절대 기록하지 않습니다.

릴리스를 Helm에 넘기면 콘솔에서 배포, 채택, 수정, 저장 기능이 꺼지고, 변경을 수행하는 라우트는 RBAC가 무엇을 허용하든 403을 반환합니다. 읽기는 계속 동작합니다.

### 항상 존재하는 읽기 전용 권한

| 리소스 그룹 | 리소스 | 동사 |
|----------------|-----------|-------|
| 워크로드 | pods, pods/log, deployments, statefulsets, replicasets, daemonsets, jobs, cronjobs | get, list, watch |
| 네트워킹 | services, endpoints, ingresses, ingressclasses | get, list, watch |
| 스토리지 | persistentvolumeclaims, storageclasses | get, list, watch |
| 클러스터 | nodes, namespaces, events, serviceaccounts, resourcequotas | get, list, watch |
| 구성 | configmaps, secrets | get, list |
| 지표 | metrics.k8s.io pods/nodes | get, list, watch |
| RBAC | roles, rolebindings, clusterroles, clusterrolebindings | get, list, watch |
| CRD와 확장 | customresourcedefinitions, leases, scaledobjects, nodepools(Karpenter), httproutes, virtualservices, lgps | get, list, watch |

### 기능 플래그로 제어되는 권한

| 기능 플래그 | 리소스 | 추가 동사 |
|--------------|-----------|-------------|
| `config.features.configSave` | secrets(`mission-control-draft`) | create, update, delete |
| `config.features.alerts` | secrets(`mission-control-alerts-*`) | create, update, delete |
| `config.features.fixIssue` | pods | delete |
| `config.features.allowRbacEscalation`(기본적으로 꺼짐) | clusterroles | escalate, bind(`deploy` 및 `deployClusterScopedResources`와 함께일 때만) |
| `config.features.adopt` | secrets, configmaps, serviceaccounts, deployments, statefulsets | patch |
| `config.auth.enabled` | secrets(`mission-control-auth`, setup-token), 백엔드 statefulset | create, update, delete, patch |
| `config.features.valuesOverride` | secrets(`mission-control-values-overrides`) | create, update, delete |
| `config.features.deploy` | 네임스페이스 범위만: 워크로드, 네트워킹, roles, rolebindings, 사용자 지정 리소스, Helm 릴리스 시크릿 | create, update, patch, delete |
| `config.features.deployClusterScopedResources`(기본적으로 꺼짐, install 모드에서는 켜짐) | namespaces, clusterroles, clusterrolebindings, customresourcedefinitions | create(namespaces); create, update, patch, delete(나머지). `deploy`와 함께일 때만 |

LangSmith Deployments는 pods, services, deployments 등에 대한 쓰기 권한을 부여하는 ClusterRole이 있는 오퍼레이터를 설치합니다. Kubernetes는 해당 권한을 이미 갖고 있거나 `escalate`와 `bind` 동사를 가진 주체만 역할을 만들 수 있게 하므로, 기본적으로 이를 포함하는 배포는 "attempting to grant RBAC permissions not currently held"로 거부됩니다. `kubectl langsmith install --allow-rbac-escalation`(또는 `config.features.allowRbacEscalation: true`)은 Mission Control에 이 두 동사를 부여합니다. 그러면 어떤 ClusterRole이든 만들 수 있고, 이는 자신에게 어떤 권한이든 줄 수 있는 것과 같으므로 받아들일 수 있는 곳에서만 사용하세요. 다른 방법은 권한을 넓힐 필요가 없습니다. 클러스터 관리자가 오퍼레이터의 RBAC를 한 번 설치하고, LangSmith 값에 `operator.rbac.create: false`를 설정하면 됩니다.

해당 쓰기 동사를 제거하려면 `values.yaml`에서 기능 플래그를 `false`로 설정하세요. 모든 기능 플래그를 비활성화하면, `config.auth.enabled: true`일 때의 인증 설정 권한을 제외하고 Mission Control은 사실상 읽기 전용입니다.
