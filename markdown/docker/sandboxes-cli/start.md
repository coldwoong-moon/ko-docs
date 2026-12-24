<!-- 원문: https://docs.docker.com/sandboxes-cli/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI로 코딩 에이전트 시작하기

[CLI를 설치](install.md)하고 `sbx login`으로 로그인하세요. 클라우드 샌드박스를 실행하려면 [클라우드 샌드박스 구독](cloud/index.md#prerequisites)이 있는 Docker 계정을 사용하세요. 셸을 실행하려면 [셸 샌드박스](agents/shell.md)를 참고하세요.

## 모델 소스 선택하기

이 예제에서는 Claude Code를 사용합니다. CLI가 선택한 설정으로 샌드박스를 새로 만들도록 사용하지 않은 샌드박스 이름을 선택하세요.

로컬에서 실행할 때는 공유해도 괜찮은 디렉터리를 여세요. 에이전트는 해당 [작업 공간](../sandboxes/workspaces.md)의 파일을 읽고, 편집하고, 삭제할 수 있습니다. 네트워크 정책을 묻는 프롬프트가 나타나면 일반적인 개발 서비스를 허용하도록 [Balanced](../sandboxes/network-access.md#starting-policies)를 선택하세요.

클라우드 예제는 두 요금제 모두에서 [종량제 컴퓨팅](cloud/usage.md#choose-resources-and-platform)을 사용합니다. sbx +에 포함된 샌드박스에서 Docker AI Models를 사용하려면 [웹 콘솔에서 시작](../sandboxes/get-started.md#use-your-included-sandbox)하세요.

### Docker 추론 사용하기

[선불 추론 잔액](../subscription-billing/plans/docker-sandboxes.md#check-your-balance-and-bill)이 있는 Docker 계정으로 로그인하고 샌드박스를 만들 때 `docker/inference`를 추가하세요. 이 키트는 에이전트를 구성하고 모델을 선택합니다.

#### 로컬 샌드박스

```console
$ sbx run --name my-sandbox --kit docker/inference claude
```

#### 클라우드 샌드박스

```console
$ sbx --cloud run --name first-cloud --kit docker/inference claude
```

다른 에이전트를 시작하려면 두 명령 중 하나에서 `claude`를 `codex`, `opencode` 또는 `sbx/hermes-agent`로 바꾸세요.

Docker AI Models 카탈로그의 다른 모델로 전환하려면 에이전트의 모델 선택기를 사용하세요.

### 자신의 제공자 사용하기

지원되는 Claude 구독으로 Claude Code를 로컬에서 사용하려면 샌드박스를 시작하고 에이전트에서 `/login`을 입력하세요.

```console
$ sbx run --name my-sandbox claude
```

Anthropic API 키를 사용하려면 해당 로컬 샌드박스를 시작하기 전에 `sbx secret set anthropic`을 실행하세요. 클라우드 샌드박스의 경우 클라우드 시크릿 저장소에 키를 설정하고 같은 대상으로 시작하세요.

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud run --name first-cloud claude
```

다른 에이전트는 해당 에이전트의 [인증 지침](agents/index.md)을 참고하세요.

## 시작한 후

로컬 샌드박스에서는 [작업 공간과 네트워크 규칙을 살펴보세요](get-started.md#see-what-the-agent-can-touch). 클라우드 샌드박스에서는 [파일을 복사해 넣고](cloud/usage.md#transfer-files) 작업이 끝나면 [샌드박스를 중지](cloud/usage.md#stop-or-remove-a-sandbox)하세요. 연결을 끊어도 샌드박스는 계속 실행되며 컴퓨팅 요금이 계속 부과됩니다.
