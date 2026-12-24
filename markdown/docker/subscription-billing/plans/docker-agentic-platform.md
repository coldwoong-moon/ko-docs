<!-- 원문: https://docs.docker.com/subscription-billing/plans/docker-agentic-platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Agentic Platform 요금제

[Docker Agentic Platform](https://sandboxes.docker.com/)은 격리된 샌드박스에서 에이전트와 도구 워크로드를 실행하기 위한 종량제 요금제입니다. [Docker Offload](../../offload/index.md) 접근 권한도 포함됩니다. 정기 구독료 없이 누적된 사용량에 대해서만 지불합니다.

처음 구독한다면 Docker Sandboxes 웹 콘솔에서 [Docker Sandboxes 요금제](docker-sandboxes.md)를 선택하세요. Docker Agentic Platform 요금제를 사용 중이고 Docker Sandboxes 요금제로 전환하려면 웹 콘솔에서 [Docker Sandboxes 요금제를 추가](docker-sandboxes.md#add-a-docker-sandboxes-plan)하세요. 그러면 Docker Agentic Platform 요금제가 취소되고 Docker Sandboxes 요금제로 자동 이전됩니다.

!!! note "Note"

    Docker는 Docker Sandboxes 요금제나 Docker Agentic Platform 요금제 중 하나로만 요금을 청구하며, 둘 다로 청구하지는 않습니다. 어느 요금제를 구독하든 [Docker Sandboxes 웹 콘솔](../../sandboxes-web/index.md)에서 샌드박스에 접근할 수 있습니다.

## 사용법

Docker Agentic Platform에서는 추론에 자신의 API 키를 가져와 사용할 수 있습니다. 해당 비용은 추론 제공업체가 처리합니다. 구독은 조직에 속해 있더라도 개인 Docker 계정에 연결됩니다.

구독하면 청구서에 측정된 종량제 컴퓨팅 사용량이 반영됩니다. Docker는 샌드박스 실행 시간과 설정할 때 선택한 vCPU 및 메모리 구성을 기준으로 컴퓨팅 사용량을 초 단위로 측정합니다. 샌드박스 구성에 따라 비용이 달라질 수 있습니다.

Docker Home에서 Docker Agentic Platform 사용량을 추적하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인한 다음 계정을 선택합니다.
1. **Billing**으로 이동하여 Overview 페이지를 연 다음 **Active subscriptions**로 이동합니다.
1. **Docker Agentic Platform** 옆의 **Manage**를 선택합니다.
1. 현재 결제 기간의 예상 총액과 사용량을 확인합니다.

웹 콘솔의 [Usage & billing](https://sandboxes.docker.com/usage) 페이지에서 사용량과 가격을 추적할 수 있습니다.

## 결제 주기

Docker Agentic Platform은 구독한 날짜에 맞추어 매월 청구됩니다. 청구서에는 이전 기간에 누적된 컴퓨팅 사용량이 반영됩니다. 예를 들면 다음과 같습니다.

- 9월 10일에 구독했다면 10월 10일에 청구됩니다.
- 10월 10일자 청구서에는 9월 10일부터 10월 9일까지 누적된 사용량이 반영됩니다.
- 청구서가 표시되기까지 청구일로부터 최대 24시간이 걸릴 수 있습니다.

크레딧은 결제 기간이 끝날 때 비용에 적용됩니다.

## 요금제 취소하기

Docker Agentic Platform을 취소하면 다음 요금제 기간이 시작될 때 구독 갱신이 비활성화됩니다. Docker는 요금제 기간이 끝날 때 사용량에 대한 요금을 청구합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active subscriptions**에서 **Docker Agentic Platform** 옆의 **Manage**를 선택합니다.
1. **Cancel subscription**을 선택합니다.
1. 사용량을 검토한 다음 **Cancel subscription**을 선택하여 확정합니다.

## 갱신 다시 활성화하기

취소한 뒤에도 현재 기간이 끝나기 전에는 언제든지 갱신을 다시 활성화할 수 있습니다. 그러면 갱신일이 지난 뒤에도 구독이 계속됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active subscriptions**에서 **Docker Agentic Platform** 옆의 **Manage**를 선택합니다.
1. **Re-enable renewal**을 선택합니다.

## 다음 단계

- Docker Sandboxes 요금제를 선택하려면 [Docker Sandboxes 요금제](docker-sandboxes.md)를 참고하세요.
- Docker Sandboxes에 관해 알아보려면 [Docker Sandboxes 매뉴얼](../../sandboxes/index.md)을 참고하세요.
- 명령줄에서 샌드박스를 실행하려면 [sbx CLI 매뉴얼](../../sandboxes-cli/index.md)을 참고하세요.
- Docker Sandboxes 웹 콘솔을 사용하려면 [웹 콘솔 매뉴얼](../../sandboxes-web/index.md)을 참고하세요.
