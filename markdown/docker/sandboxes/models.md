<!-- 원문: https://docs.docker.com/sandboxes/models/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델과 추론

Claude Code 같은 코딩 에이전트는 샌드박스에서 명령을 실행하고 파일을 편집합니다. 다음에 무엇을 할지 결정하기 위해 에이전트는 모델에 요청을 보냅니다. 응답을 생성하는 과정을 *추론(inference)*이라고 합니다.

같은 에이전트를 여러 모델과 함께 사용할 수 있습니다. 예를 들어 Claude Code는 Anthropic에 연결할 수도 있고 Docker AI Models의 오픈 웨이트 모델을 사용할 수도 있습니다. Docker AI Models를 사용하면 샌드박스가 컴퓨터에서 실행되더라도 모델은 원격에서 실행됩니다.

## 모델 제공업체 선택하기

[Docker 카탈로그](#available-models)의 모델로 Claude Code, Codex, Hermes, OpenCode를 실행하려면 Docker AI Models를 사용하세요. 로컬 샌드박스와 클라우드 샌드박스는 같은 선불 추론 잔액을 사용합니다. [두 요금제](../sandboxes-web/signup.md#choose-a-plan) 모두에서 [금액을 충전](../subscription-billing/plans/docker-sandboxes.md#add-funds)할 수 있습니다. sbx +에서는 결제가 완료되면 월별 제공 금액이 이 잔액에 추가됩니다.

기존 계정으로 특정 제공업체의 모델을 사용하려면 자신의 제공업체를 연결하세요. 추론 요금은 해당 제공업체가 청구합니다. API 키를 사용한다면 해당 제공업체의 [서비스 시크릿으로 저장](credentials/index.md#service-secrets)하세요. 예를 들어 Claude Code는 로컬 샌드박스와 클라우드 샌드박스 모두에서 Anthropic API 키를 사용할 수 있습니다. 일부 에이전트는 로컬에서 Claude 구독으로 Claude Code에 로그인하는 것처럼 구독 로그인도 지원합니다.

제공업체는 [CLI](../sandboxes-cli/start.md)나 [웹 콘솔](../sandboxes-web/start.md)에서 샌드박스를 만들 때 선택합니다. Docker AI Models로 시작하면 세션 중에 카탈로그 모델 사이를 전환할 수 있습니다. 자신의 제공업체로 전환하려면 해당 제공업체로 샌드박스를 만드세요.

로컬 샌드박스의 경우 CLI는 실험적 `--model` 옵션을 통해 일부 에이전트에서 [로컬 모델과 사용자 지정 엔드포인트](../sandboxes-cli/configuration/models.md)도 지원합니다.

## 추론 게이트웨이의 작동 방식

Docker AI Models를 사용하면 에이전트는 모델 요청을 Docker의 추론 게이트웨이로 보냅니다. 게이트웨이는 각 요청을 선택한 모델로 라우팅하고 응답을 에이전트에 반환합니다.

[샌드박스 프록시](credentials/injection.md)는 게이트웨이로 보내는 요청을 Docker 계정으로 인증합니다. Docker 자격 증명은 샌드박스 밖에 머무릅니다.

## 사용할 수 있는 모델

샌드박스를 시작하기 전에 [웹 콘솔의 모델 선택기](../sandboxes-web/start.md#launch-with-docker-ai-models)에서 Docker AI Models 카탈로그를 둘러볼 수 있습니다. 실행 중인 샌드박스에서는 에이전트의 모델 선택기를 열어 사용할 수 있는 모델을 확인하세요. 예를 들어 OpenCode에서는 `/models`를 입력합니다.

## 모델 요청이 실패하는 경우

샌드박스를 만들 때 어떤 모델 제공업체를 선택했는지 확인하세요.

- Docker AI Models를 사용한다면 현재 사용 중인 Docker 계정의 [추론 잔액을 확인](../subscription-billing/plans/docker-sandboxes.md#check-your-balance-and-bill)하세요. 잔액이 소진되면 모델 요청이 중단됩니다. 두 요금제 모두에서 [금액을 충전](../subscription-billing/plans/docker-sandboxes.md#add-funds)할 수 있습니다.
- 자신의 제공업체를 사용한다면 해당 제공업체의 자격 증명을 확인하세요. API 키를 사용한다면 샌드박스를 시작한 환경과 인터페이스의 [시크릿 저장소](credentials/storage.md)에 저장했는지 확인하세요. 구독을 사용한다면 에이전트의 로그인 안내를 확인하세요.

Docker AI Models를 사용하려 했는데 에이전트가 제공업체 키를 요구하면 [CLI 시작 옵션](../sandboxes-cli/troubleshooting.md#agent-authentication-failure)이나 [웹 콘솔에서 선택한 모델](../sandboxes-web/start.md#launch-with-docker-ai-models)을 확인하세요.
