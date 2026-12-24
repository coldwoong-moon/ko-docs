<!-- 원문: https://docs.docker.com/offload/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload 사용량

**구독:** Docker Sandboxes<br>
**요구 사항:** Docker Desktop 4.97 이상

Docker Offload는 Docker Sandboxes 구독의 일부로, 클라우드 샌드박스가 실행된 시간에 대해 과금됩니다. 구독과 결제 정보는 [가입 및 결제](../sandboxes-web/signup.md)를 참고하세요.

## 과금 대상

과금은 샌드박스 생성이 완료되면 시작되고 샌드박스가 일시 중지되기 시작하면 중지됩니다. `docker offload stop`을 실행한 경우든 일정 기간 활동이 없어 샌드박스가 스스로 일시 중지된 경우든 마찬가지입니다.

샌드박스가 일시 중지된 동안에는 과금되지 않습니다. 일시 중지된 샌드박스는 컨테이너, 이미지, 볼륨을 유지하므로, 유휴 시간에 대한 비용을 지불하지 않고 세션 사이에 워크로드를 그대로 둘 수 있습니다.

기본적으로 샌드박스는 5분 동안 활동이 없으면 일시 중지됩니다. 이 기간은 `--idle-timeout`으로 변경할 수 있습니다.

!!! warning "Warning"

    `--keep-alive`는 유휴 감지를 끄므로 `docker offload stop`을 실행할 때까지 샌드박스가 계속 실행되고 과금도 계속됩니다. 다만 머신의 절전 상태가 샌드박스의 TTL을 넘기면 일시 중지되며, 24시간이 지나도 일시 중지됩니다. 자세한 내용은 [샌드박스가 일시 중지되는 시점 제어하기](sandboxes.md#control-when-your-cloud-sandbox-pauses)를 참고하세요.

일부 워크로드는 사용을 멈춘 후에도 샌드박스를 깨어 있게 하므로 과금이 계속됩니다. 호스트 네트워크에서 실행되는 컨테이너가 그렇고, 실행 중인 컨테이너가 많은 경우도 그렇습니다. 무엇이 샌드박스를 깨어 있게 하는지 보려면 `docker offload status`를 실행하고, 작업이 끝나면 `docker offload stop`을 실행하세요.

## 사용량 모니터링하기

실행 중인 샌드박스와 시간당 가격을 보려면 [Docker Sandboxes 웹 콘솔](https://sandboxes.docker.com/)을 여세요.

### 콘솔에서 샌드박스 찾기

Docker Offload가 만든 샌드박스는 콘솔의 사용자 계정 아래에 `offload-`로 시작하는 이름으로 나타납니다. 이 접두사를 사용해 다른 방법으로 시작한 샌드박스와 구분하세요.

사용량에는 크기, vCPU, 메모리 등 샌드박스의 세부 정보가 표시됩니다. Docker Offload가 샌드박스를 만들었다는 사실은 표시되지 않으므로, 이름 접두사로 식별해야 합니다.

## 사용량 줄이기

샌드박스가 실행된 시간에 대해 과금되므로, 지출을 줄이는 주요 방법은 사용하지 않을 때 샌드박스를 중지하고 빌드를 더 빠르게 만드는 것입니다. 빌드와 전송 최적화는 [Docker Offload 사용 최적화하기](optimize.md)를 참고하세요.
