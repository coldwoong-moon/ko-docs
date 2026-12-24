<!-- 원문: https://docs.docker.com/offload/v1/core-concepts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 핵심 개념

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

Docker Offload v1은 Docker Desktop, Docker CLI, Docker Compose 등 이미 알고 있는 Docker 도구를 사용하여 클라우드에서 컨테이너를 빌드하고 실행하는 완전 관리형 서비스입니다. 로컬 개발 워크플로를 확장 가능한 클라우드 기반 환경으로 확장하여, 가상 데스크톱 인프라(VDI) 환경이나 중첩 가상화를 지원하지 않는 시스템에서도 개발자가 효율적으로 작업할 수 있게 합니다.

Docker Offload v1은 Docker Desktop을 안전한 전용 클라우드 자원에 연결하여 컨테이너를 로컬에서 빌드하거나 실행할 필요를 없앱니다.

## Docker Offload v1으로 컨테이너 실행하기

Docker Offload v1을 사용하여 컨테이너를 빌드하거나 실행하면 Docker Desktop이 클라우드에서 실행 중인 Docker 데몬으로 안전한 SSH 터널을 만듭니다. 컨테이너는 전적으로 그 원격 환경에서 시작되고 관리됩니다.

진행 과정은 다음과 같습니다.

1. Docker Desktop이 클라우드에 연결하고 컨테이너 생성을 트리거합니다.
2. Docker Offload v1이 필요한 이미지를 빌드하거나 풀하고 클라우드에서 컨테이너를 시작합니다.
3. 컨테이너가 실행되고 사용자가 활동하는 동안 연결이 열린 상태로 유지됩니다.
4. 컨테이너 실행이 멈추면 환경이 종료되고 자동으로 정리됩니다.

이 구성은 컨테이너를 로컬에서 실행할 때의 오버헤드를 없애고, 중첩 가상화를 지원하지 않는 컴퓨터를 포함한 저사양 컴퓨터에서도 빠르고 안정적인 컨테이너를 사용할 수 있게 합니다. 따라서 Docker Offload v1은 가상 데스크톱, 클라우드 호스팅 개발 머신, 구형 하드웨어와 같은 환경을 사용하는 개발자에게 이상적입니다.

원격에서 실행되지만 바인드 마운트와 포트 전달 같은 기능이 계속 작동하므로, Docker Desktop과 CLI에서 로컬과 비슷한 경험을 제공합니다.

## 클라우드 리소스

Docker Offload v1은 vCPU 4개와 메모리 8GiB를 갖춘 클라우드 호스트를 사용합니다. 요구 사항이 다르면 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_offload_about" class="link" rel="noopener">Docker에 문의</a>하여 선택지를 알아보세요.

## 세션 관리와 유휴 상태

Docker Offload v1은 세션 관리와 유휴 상태 정책을 사용하여 모든 사용자가 클라우드 자원을 [공정하게 사용](index.md#fair-use)하도록 합니다.

각 사용자는 한 번에 하나의 Docker Offload v1 세션을 실행할 수 있습니다. Docker Desktop은 **Offload idle** 상태일 때 Docker API의 활동을 기다리며, 필요할 때만 클라우드 환경에 연결합니다. 연결되면 세션은 **Offload running** 상태로 전환되고, Docker가 활동을 감지하는 동안 연결을 유지합니다. 활동에는 모든 Docker API 호출, 실행 중인 컨테이너, 진행 중인 빌드가 포함됩니다.

### 확인 메시지가 표시되는 경우

Docker Offload v1이 실행되는 동안 Docker Desktop은 사용자가 아직 활동 중인지 확인하는 메시지를 Dashboard에 표시합니다. 확인 메시지는 다음 두 가지 경우에 나타납니다.

1. 3분 넘게 활동이 감지되지 않은 경우.
2. 세션이 오랫동안 실행된 경우.

확인 메시지가 나타나면 다음과 같이 할 수 있습니다.

- 아직 활동 중임을 확인하고 세션을 계속하려면 **Ask me again later**를 선택합니다.
- 즉시 유휴 상태로 돌아가려면 **Idle now**를 선택합니다.
- 아무것도 하지 않으면 세션이 자동으로 유휴 상태로 돌아갑니다.

### 세션이 유휴 상태가 되면 일어나는 일

세션이 유휴 상태로 돌아간 후에는 5분의 유예 기간이 있습니다. 이 시간 동안 아무 Docker 명령이나 실행하여 세션을 재개할 수 있습니다.

!!! important "Important"

    활동 없이 유휴 기간이 5분을 초과하면 세션이 종료됩니다. Docker Offload v1 환경은 임시이므로 원격 환경과 그 안의 모든 컨테이너, 이미지, 볼륨이 삭제됩니다. 세션 간에 작업을 유지하려면 세션이 끝나기 전에 [Docker Hub](../../docker-hub/index.md)와 같은 레지스트리에 이미지를 푸시하세요.

### 장시간 세션 확인 메시지

장시간 세션 확인 메시지는 세션 중 3시간마다 나타납니다. 하루 누적 사용량이 8시간을 넘으면 확인 메시지가 1시간마다 나타납니다. 8시간 카운터는 매일 하루가 시작될 때 초기화됩니다.

## 다음 단계

[Docker Offload v1 빠른 시작](quickstart.md)을 따라 Docker Offload v1을 직접 사용해 보세요.
