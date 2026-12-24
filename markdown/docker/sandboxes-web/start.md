<!-- 원문: https://docs.docker.com/sandboxes-web/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹 콘솔에서 코딩 에이전트 시작하기

브라우저에서 클라우드 샌드박스의 코딩 에이전트를 실행할 수 있습니다. [Docker Sandboxes 요금제](signup.md#choose-a-plan)가 있는 개인 Docker 계정으로 로그인하세요. 에이전트 없이 작업하려면 [셸을 시작](guides/sample-project.md#use-a-shell)하세요.

## 에이전트와 모델 제공자 선택하기

[Docker Sandboxes 웹 콘솔](https://sandboxes.docker.com/)에서 **+ New sandbox**를 선택합니다. 실행하려는 에이전트의 [키트](kits.md)를 선택합니다. 키트는 에이전트와 도구를 제공합니다. Docker AI Models를 선택하거나 자체 제공자를 연결합니다.

### Docker AI Models로 시작하기

Claude Code, Codex, Hermes 또는 OpenCode를 선택합니다. 모델 선택기의 **Docker AI Models**에서 모델을 선택하고 **Continue**를 선택합니다.

![Docker AI Models, 사용 가능한 크레딧, 다른 제공자의 API 키 옵션을 보여 주는 모델 선택기.](../../../docker/assets/images/docker-models/model-selection.jpg.webp)

추론 크레딧이 부족하면 시작하기 전에 **Buy more**를 선택하여 [금액을 충전](../subscription-billing/plans/docker-sandboxes.md#add-funds)합니다. 세션 중에 카탈로그의 모델을 전환할 수 있습니다. [제공자를 변경](../sandboxes/models.md#choose-a-model-provider)하려면 다른 샌드박스를 생성하세요.

### 자신의 제공자 사용하기

**Your API key**에서 저장된 키를 선택하거나 제공자 옆의 **Add key**를 선택합니다. [시크릿](secrets.md#configure-a-secret)에서도 키를 관리할 수 있습니다. API 키를 에이전트의 프롬프트와 프로젝트 파일에 넣지 마세요.

## 액세스와 비용 검토하기

시작하기 전에 다음 설정을 확인합니다.

- 키트에 선택된 [자격 증명](secrets.md)을 검토합니다. 에이전트에 필요하지 않은 선택적 자격 증명은 선택을 해제합니다.
- [네트워크 정책](policies.md#select-policies-for-a-sandbox)을 확인합니다. 기본적으로 **Open**은 모든 호스트에 대한 아웃바운드 연결을 허용합니다. 아래의 샘플 프로젝트를 검토하려면 GitHub에 대한 액세스를 허용하세요.
- [컴퓨팅 크기](sandboxes.md#choose-a-compute-size)를 선택합니다. sbx +에서는 **Included**를 선택하여 포함된 샌드박스를 사용합니다. 종량제 크기는 탭을 닫더라도 샌드박스가 실행되는 동안 요금이 발생합니다.
- [타이머](sandboxes.md#choose-a-lifetime)를 확인합니다. 콘솔의 기본값은 1시간입니다. 타임아웃 시 샌드박스를 일시 중지하려면 **Stop**을 선택합니다. [일시 중지된 스냅샷](faq.md#how-long-is-a-paused-sandbox-snapshot-kept)은 7일 동안 사용하지 않으면 만료됩니다.

**Run**을 선택합니다. 샌드박스가 준비되면 에이전트가 터미널에서 열립니다. [샘플 프로젝트를 검토](guides/sample-project.md#give-the-agent-a-task)하거나 [자신의 파일을 가져올](sandboxes.md#source-code-and-files) 수 있습니다.

작업이 끝나면 [샌드박스를 일시 중지하거나 삭제](sandboxes.md#manage-the-lifecycle)하여 종량제 컴퓨팅 요금이 발생하지 않게 하세요.

Docker AI Models를 선택했는데 에이전트가 제공자 키를 요청하면 시작할 때 Docker 카탈로그에서 모델을 선택했는지 확인하세요. 요청이 더 이상 작동하지 않으면 [모델 액세스를 확인](../sandboxes/models.md#if-model-requests-fail)하세요.
