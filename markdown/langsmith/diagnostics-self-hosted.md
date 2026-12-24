<!-- 원문: https://docs.langchain.com/langsmith/diagnostics-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 배포 문제 해결

지원팀에 문의하기 전에 셀프 호스팅 LangSmith Agent Server 문제를 해결하기 위한 진단 단계입니다.

이 페이지는 지원팀에 문의하기 전에 셀프 호스팅 [LangSmith Agent Server](agent-server.md)의 문제를 해결하는 데 도움이 되는 진단 단계를 제공합니다. 이 단계를 체계적으로 따라가며 흔한 배포 문제를 파악하고 해결하세요.

!!! info

    진단 단계를 모두 마친 뒤에도 도움이 필요하면, 문의하기 전에 수집할 정보를 이 가이드 끝의 [지원](#support)에서 확인하세요.

## 사전 준비

진단 단계를 시작하기 전에 다음을 갖추었는지 확인하세요.

- Kubernetes 클러스터에 대한 `kubectl` 접근 권한.
- 파드, 디플로이먼트, 서비스 등을 볼 수 있는 적절한 권한.
- [Helm 차트 구성](kubernetes.md#configure-your-helm-charts)에 대한 이해.

## 1단계. 배포 이해하기

무엇이 배포되었는지 확인하고 시스템의 기준 상태를 이해합니다. 이렇게 하면 정상 동작이 어떤 모습인지 알 수 있고 문제가 생겼을 때 정상과 다른 점을 파악할 수 있습니다.

다음 명령을 실행해 배포된 모든 Kubernetes 리소스를 확인합니다.

!!! note

    이 절의 명령을 실행할 때는 올바른 네임스페이스에 있는지 확인하세요. 또는 `-n` 플래그로 네임스페이스를 명시적으로 지정하세요. 예: `kubectl get deployments -n langsmith`.

모든 디플로이먼트를 나열합니다.

```bash
kubectl get deployments
```

모든 파드를 나열합니다.

```bash
kubectl get pods
```

모든 서비스를 나열합니다.

```bash
kubectl get services
```

모든 `lgps` 리소스를 나열합니다([Agent Server](agent-server.md)를 만든 뒤에만 존재합니다).

```bash
kubectl get lgps
```

### 배포된 주요 구성 요소

배포에는 다음과 같은 핵심 구성 요소가 포함됩니다.

- **`langsmith-frontend`**: Agent Server를 만드는 LangSmith 프런트엔드 UI입니다. 이 앱은 `langsmith-host-backend`로 API를 호출합니다. [컨트롤 플레인](control-plane.md)의 일부입니다.
- **`langsmith-host-backend`**: `langsmith-frontend`에서 요청을 받아 배포 요청을 컨트롤 플레인 Postgres 데이터베이스에 저장하는 LangSmith Agent Server [컨트롤 플레인](control-plane.md)입니다.
- **`langsmith-listener`**: LangSmith Agent Server [데이터 플레인](data-plane.md)의 일부입니다. HTTP API로 `langsmith-host-backend`를 폴링해 생성, 업데이트, 삭제할 배포를 확인합니다. 워커 프로세스가 처리할 태스크를 큐에 넣습니다.
- **`langsmith-redis`**: `langsmith-listener`의 태스크 큐 역할을 하는 [Redis](data-plane.md#redis) 인스턴스입니다. 리스너가 여기에 태스크를 넣고 워커가 이 큐에서 태스크를 가져옵니다.
- **`langsmith-operator`**: `lgps` 리소스의 기반이 되는 Kubernetes 리소스를 조정(reconcile)하는 `lgps` Kubernetes 오퍼레이터입니다. 데이터 플레인 인프라의 일부입니다.

!!! note

    구성에 따라 배포에 다른 구성 요소가 더 있을 수 있습니다. 개요는 [LangSmith Agent Server 구성 요소](components.md)를 참고하세요.

## 2단계. 디버그 로깅 활성화하기

문제를 해결할 때는 보통 먼저 디버그 수준 로깅을 활성화해 시스템에서 일어나는 일에 대한 더 자세한 정보를 수집합니다.

### 컨트롤 플레인 또는 데이터 플레인 디플로이먼트

컨트롤 플레인 디플로이먼트(예: `langsmith-host-backend`)나 데이터 플레인 디플로이먼트(예: `langsmith-listener`)에 문제가 있으면 `LOG_LEVEL=DEBUG` 환경 변수를 설정해 Helm 차트를 다시 설치하세요. `values.yaml` 파일에 다음을 추가합니다.

```yaml
extraEnv:
  - name: LOG_LEVEL
    value: DEBUG
```

### Agent Server {#for-agent-server-deployments}

개별 Agent Server에 문제가 있으면 다음과 같이 하세요.

1. [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers** 탭으로 이동합니다.
1. Agent Server 화면에서 **+ New Revision**을 선택합니다.
1. 새 환경 변수 `LOG_LEVEL`을 추가하고 `DEBUG`로 설정합니다.

!!! note

    UI에서도 디버그 로그를 볼 수 있습니다. Agent Server 화면에서 **Server Logs**를 클릭하고 **Log level: Info** 드롭다운에서 **Debug**를 선택하세요.

### 광범위한 문제

문제가 어디에서 시작되는지 확실하지 않으면 모든 곳(컨트롤 플레인, 데이터 플레인, 모든 Agent Server)에서 `DEBUG` 로깅을 활성화하세요.

### 애플리케이션 로그 검토하기

각 파드의 로그를 실시간으로 확인해 기준이 되는 동작을 파악합니다.

```bash
kubectl logs -f <pod_name>
```

그런 다음 아래 로그 줄을 찾아보세요.

- **`langsmith-listener`**: `Reconciling projects...`(10초마다 나타남)
- **`langsmith-operator`**: `Starting reconciliation`(주기적으로 나타남)

정상적인 배포에서는 오류가 보이지 않아야 합니다. 모든 로그가 정상적이고 일상적인 내용이어야 합니다.

### 디버그 로그 해석하기

다음과 같은 문제 징후를 찾아보세요.

- 예외나 스택 트레이스.
- 오류 메시지(`"ERROR"`라는 단어).
- 정상 동작과 다른 비정상적인 패턴.

발견한 오류에 따라 다음과 같이 대응합니다.

- **구성 문제**: 구성 문제가 의심되면 [`helm install`](kubernetes.md)을 실행한 사람에게 문제를 알리세요.
- **사용자 코드 버그**: 사용자 코드(예: LangGraph OSS 그래프 구현)의 버그가 의심되면 [`langgraph.json`](application-structure.md#configuration-file) 파일을 만든 Agent Server 애플리케이션 담당자에게 문제를 알리세요.

## 3단계. 디플로이먼트와 파드 상세 조회하기

Kubernetes 리소스를 상세 조회(describe)하면 애플리케이션 로그에 나타나지 않을 수 있는 오류 이벤트와 상태가 드러납니다. 이러한 오류는 대개 애플리케이션 코드 버그가 아니라 구성이나 인프라 문제로 발생합니다. 리소스를 상세 조회하면 디버깅에 유용한 구성(환경 변수 등)도 볼 수 있습니다.

다음 명령을 실행해 리소스를 상세 조회합니다.

Kubernetes 디플로이먼트를 상세 조회합니다.

```bash
kubectl describe deployment <deployment_name>
```

Kubernetes 파드를 상세 조회합니다.

```bash
kubectl describe pod <pod_name>
```

`lgps` 리소스를 상세 조회합니다(Agent Server를 만든 뒤에만 해당합니다).

```bash
kubectl describe lgps <lgps_name>
```

### 결과 해석하기

출력의 `Events:` 부분을 검토해 모든 것이 정상인지 확인하세요. 자주 나타나는 문제는 다음과 같습니다.

- 활성(liveness) 또는 준비(readiness) 프로브 실패
- 이미지 풀 오류
- 리소스 제약(CPU, 메모리)
- 볼륨 마운트 문제
- 구성 오류

오류 이벤트가 없고 모든 이벤트가 정상 동작을 나타내는지 확인하세요.

## 추가 자료

문제 해결에 대한 자세한 정보는 다음을 참고하세요.

- [문제 해결](https://docs.langchain.com/langsmith/troubleshooting): 흔한 문제의 해결책이 담긴 일반 문제 해결 가이드.
- [셀프 호스팅 개요](self-hosted.md): 시스템 아키텍처와 구성 요소 상호 작용에 대한 자세한 내용.

## 지원 {#support}

이 진단 단계를 따른 뒤에도 도움이 필요하면 다음 정보를 수집해 [기술 지원](https://support.langchain.com/)에 문의하세요.

- [진단 번들](https://support.langchain.com/articles/2087799075-how-to-share-diags)을 수집합니다.
- 문제가 발생했을 때 무엇을 하려고 했는지에 대한 설명.

티켓에 이 정보가 있으면 [지원](https://support.langchain.com/)팀이 문제를 더 빨리 진단하고 해결하는 데 도움이 됩니다.
