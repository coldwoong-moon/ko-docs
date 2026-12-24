<!-- 원문: https://docs.langchain.com/langsmith/control-plane | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 컨트롤 플레인

*컨트롤 플레인*(control plane)은 배포를 관리하는 LangSmith의 부분입니다. 사용자가 [Agent Server](agent-server.md)를 만들고 업데이트하는 컨트롤 플레인 UI와, UI를 지원하고 프로그램 방식의 접근을 제공하는 컨트롤 플레인 API로 이루어집니다.

컨트롤 플레인을 통해 업데이트하면 그 업데이트는 컨트롤 플레인 상태에 저장됩니다. [데이터 플레인](data-plane.md) 리스너는 컨트롤 플레인 API를 호출해 이런 업데이트를 폴링합니다. 컨트롤 플레인은 데이터 플레인에 직접 연결하지 않습니다.

## 컨트롤 플레인 UI

컨트롤 플레인 UI에서 다음 작업을 할 수 있습니다.

* 진행 중인 배포의 목록 보기.
* 개별 배포의 세부 정보 보기.
* 새 배포 만들기.
* 배포 업데이트하기.
* 배포의 환경 변수 업데이트하기.
* 배포의 빌드 로그와 서버 로그 보기.
* CPU와 메모리 사용량 같은 배포 지표 보기.
* 배포 삭제하기.

컨트롤 플레인 UI는 [LangSmith](https://smith.langchain.com)에 내장되어 있습니다.

## 컨트롤 플레인 API

이 절에서는 컨트롤 플레인 API의 데이터 모델을 설명합니다. 이 API는 배포를 만들고, 업데이트하고, 삭제하는 데 사용됩니다. 자세한 내용은 [컨트롤 플레인 API 레퍼런스](https://docs.langchain.com/langsmith/api-ref-control-plane)를 참고하세요.

### 통합

통합(integration)은 `git` 저장소 제공자(예: GitHub)를 추상화한 것입니다. `git` 저장소에 연결하고 그로부터 배포하는 데 필요한 모든 메타데이터가 들어 있습니다.

### 배포

배포(deployment)는 Agent Server의 인스턴스입니다. 하나의 배포에 여러 리비전이 있을 수 있습니다.

### 리비전

리비전(revision)은 배포의 한 반복 버전입니다. 새 배포를 만들면 최초 리비전이 자동으로 만들어집니다. 배포의 코드 변경을 배포하거나 비밀을 업데이트하려면 새 리비전을 만들어야 합니다.

### 리스너

리스너(listener)는 [리스너 애플리케이션](data-plane.md#listener-application)의 인스턴스입니다. 리스너에는 애플리케이션에 관한 메타데이터(예: 버전)와 배포할 수 있는 컴퓨팅 인프라에 관한 메타데이터(예: Kubernetes 네임스페이스)가 들어 있습니다.

## 컨트롤 플레인 기능

이 절에서는 컨트롤 플레인의 여러 기능을 설명합니다. Cloud 배포 유형이나 셀프 호스팅 리소스 사용자 지정 같은 플랫폼별 동작은 [Cloud 플랫폼 기능](cloud-platform-features.md) 또는 [셀프 호스팅에 배포하기](https://docs.langchain.com/langsmith/deploy-to-self-hosted-overview)를 참고하세요.

### 비동기 배포

배포와 리비전의 인프라는 비동기로 프로비저닝되고 배포됩니다. 제출한 직후에 배포되지 않습니다. 현재 배포에는 최대 몇 분이 걸릴 수 있습니다.

* 새 배포를 만들면 그 배포를 위한 새 데이터베이스가 만들어집니다. 데이터베이스 만들기는 한 번만 수행되는 단계입니다. 이 단계 때문에 배포의 최초 리비전은 배포 시간이 더 깁니다.
* 배포의 후속 리비전을 만들 때는 데이터베이스 만들기 단계가 없습니다. 후속 리비전의 배포 시간은 최초 리비전에 비해 훨씬 짧습니다.
* 각 리비전의 배포 과정에는 빌드 단계가 있으며, 최대 몇 분이 걸릴 수 있습니다.

컨트롤 플레인과 [데이터 플레인](data-plane.md) 리스너 애플리케이션이 협력해 비동기 배포를 수행합니다.

### 모니터링

배포가 준비되면 컨트롤 플레인은 배포를 모니터링하고 다음과 같은 여러 지표를 기록합니다.

* 배포의 CPU와 메모리 사용량.
* 컨테이너 재시작 횟수.
* 레플리카 수([오토스케일링](data-plane.md#autoscaling)에 따라 증가).
* [PostgreSQL](data-plane.md#postgresql)의 CPU, 메모리, 디스크 사용량.
* [Agent Server 큐](agent-server.md#task-queue)의 대기 중/활성 실행 수.
* [Agent Server API](agent-server.md)의 성공 응답 수, 오류 응답 수, 지연 시간.

이 지표들은 컨트롤 플레인 UI에 차트로 표시됩니다.

### LangSmith 통합

각 배포는 트레이스를 [에이전트 환경](agent-environments.md)으로 보냅니다. [에이전트 환경에 배포](https://docs.langchain.com/langsmith/deploy-to-agent-environment)하지 않으면 LangSmith가 배포 이름에서 파생된 ID로 배포용 에이전트를 만듭니다. 배포를 만들 때 `LANGCHAIN_TRACING`과 `LANGSMITH_API_KEY`/`LANGCHAIN_API_KEY` 환경 변수는 지정할 필요가 없습니다. 컨트롤 플레인이 자동으로 설정합니다.

배포를 삭제해도 그 에이전트 환경과 트레이스는 삭제되지 않습니다.
