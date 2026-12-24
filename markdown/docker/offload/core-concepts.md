<!-- 원문: https://docs.docker.com/offload/core-concepts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 핵심 개념

**구독:** Docker Sandboxes<br>
**요구 사항:** Docker Desktop 4.97 이상

Docker Offload는 자체 Docker 데몬을 실행하는 클라우드 샌드박스에 Docker Desktop을 연결해, 컨테이너를 로컬에서 빌드하거나 실행할 필요를 없애 줍니다.

`docker offload create` 또는 `docker --cloud <command>`를 실행하면 다음과 같이 진행됩니다.

1. Docker Offload가 계정에 클라우드 샌드박스를 프로비저닝합니다.
2. Docker Desktop이 해당 샌드박스의 Docker 데몬으로 가는 보안 터널을 엽니다.
3. Docker 컨텍스트가 `docker-cloud`로 전환되어 Docker 명령이 샌드박스에서 실행됩니다.
4. 빌드와 컨테이너가 클라우드 하드웨어에서 실행되고 출력이 터미널로 스트리밍됩니다.

컨텍스트가 `docker-cloud`인 동안에는 Docker 명령이 더 이상 로컬 데몬에 전달되지 않습니다. 로컬 데몬을 대상으로 명령을 실행하려면 `--context`로 로컬 컨텍스트를 전달하세요. 자세한 내용은 [샌드박스 관리하기](sandboxes.md#work-with-local-and-cloud-containers)를 참고하세요.

## Docker Sandboxes와의 관계

Docker Offload는 [Docker 클라우드 샌드박스](../sandboxes-cli/cloud/index.md)와 같은 클라우드 인프라에서 실행됩니다.

Docker Offload가 만든 샌드박스는 사용자의 계정에 속하며, Docker Sandboxes 웹 콘솔에 `offload-`로 시작하는 이름으로 나타납니다.

## 클라우드 리소스

Docker Offload가 샌드박스를 만들 때 `--cpus`와 `--memory`를 사용해 크기를 선택할 수 있습니다. 사용할 수 있는 크기는 [새 클라우드 샌드박스의 크기 선택하기](sandboxes.md#choose-the-size-of-a-new-cloud-sandbox)를 참고하세요.

기본값은 vCPU 4개와 메모리 8GiB입니다.

## 세션 수명 주기

Docker Offload 샌드박스는 실행 중 상태와 일시 중지 상태 사이를 오갑니다.

- 실행 중: 샌드박스가 연결되어 있고 과금됩니다. 빌드와 컨테이너는 클라우드 하드웨어에서 실행됩니다.
- 일시 중지: 샌드박스가 일시 중단되어 과금되지 않습니다. 컨테이너, 이미지, 볼륨은 보존됩니다.

샌드박스는 `docker offload stop`을 실행하면 일시 중지되며, 일정 기간 활동이 없으면 자동으로 일시 중지됩니다. 기본적으로 이 기간은 5분입니다. Docker Offload가 샌드박스의 활동이 멈춘 것을 알아차리는 데 약간의 시간이 걸리므로, 자동 일시 중지는 타임아웃 시점에 정확히 시작되지 않고 조금 뒤에 시작됩니다. 일시 중지 자체가 완료되는 데는 몇 분이 걸립니다.

샌드박스를 명시적으로 재개하지는 않습니다. 샌드박스나 그 컨테이너 중 하나가 필요한 명령을 실행하면 샌드박스가 재개됩니다. 재개하면 샌드박스의 이전 상태가 그대로 복원됩니다. 실행 중이던 컨테이너가 재개되고, 볼륨과 컨테이너 파일 시스템에 기록된 데이터가 그대로 있으며, 이전 세션의 빌드 로그도 계속 사용할 수 있습니다. 어떤 명령이 샌드박스를 재개하는지, 일시 중지된 동안 무엇을 사용할 수 없는지는 [샌드박스 재개하기](sandboxes.md#resume-a-sandbox)를 참고하세요.

유휴 감지는 샌드박스에 연결된 머신에서 실행되므로, 별도의 두 타이머가 샌드박스를 제어합니다.

- 유휴 타임아웃은 머신이 깨어 있지만 아무것도 실행하지 않을 때 샌드박스를 일시 중지합니다. `--idle-timeout`으로 변경하거나 `--keep-alive`로 끌 수 있습니다.
- TTL(time to live)은 머신이 절전 상태가 되거나 오프라인이 되는 경우처럼 연결된 머신이 없을 때 적용됩니다. 머신이 연결되어 있는 동안 Docker Offload는 TTL을 계속 갱신합니다.

두 가지를 설정하는 방법은 [샌드박스가 일시 중지되는 시점 제어하기](sandboxes.md#control-when-your-cloud-sandbox-pauses)를 참고하세요.

## 여러 머신에서 작업하기

여러 머신에서 같은 샌드박스에 연결할 수 있습니다. 두 번째로 실행한 `docker offload create`는 다른 샌드박스를 만들지 않고 기존 샌드박스에 연결하므로, 두 머신은 같은 샌드박스 ID를 보고합니다.

각 연결은 자체 세션 타이머와 자체 유휴 감지를 유지하므로, 두 머신이 유휴 상태까지 남은 시간을 서로 다르게 보고할 수 있습니다. 자세한 내용은 [여러 머신에서 연결하기](sandboxes.md#connect-from-more-than-one-machine)를 참고하세요.

## Docker Offload v1과의 비교

| | Docker Offload | [Docker Offload v1](v1/index.md) |
| --- | --- | --- |
| 구독 | 개인 개발자가 구매하는 Docker Sandboxes | Teams 또는 Business 구독이 있는 조직이 구매하는 Docker Offload v1 |
| 시작 방법 | `docker --cloud <command>` 또는 `docker offload create` | `docker offload start` 또는 Dashboard 토글 |
| 중지 시 | 샌드박스가 일시 중지되고 상태를 유지함 | 환경이 종료되고 내용이 삭제됨 |
| 여러 머신 | 여러 머신에서 같은 샌드박스에 연결 | 사용자당 한 번에 하나의 세션 |
| 결제 | 샌드박스가 실행된 시간에 따라 측정 | 조직의 구독에 포함되며 공정 사용 정책이 적용됨 |

두 버전 모두 `docker-cloud` Docker 컨텍스트를 사용하므로, 이 이름을 참조하는 스크립트와 도구는 계속 작동합니다.

## 다음 단계

[Docker Offload 빠른 시작](quickstart.md)을 따라 Docker Offload를 직접 사용해 보세요.

일상적으로 사용하는 명령은 [샌드박스 관리하기](sandboxes.md)를 참고하세요.
