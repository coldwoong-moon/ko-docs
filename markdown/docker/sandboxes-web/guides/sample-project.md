<!-- 원문: https://docs.docker.com/sandboxes-web/guides/sample-project/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹 콘솔에서 샘플 프로젝트 검토 또는 실행하기

클라우드 샌드박스를 사용하면 컴퓨터에 프로젝트를 설정하지 않고도 코딩 에이전트로 프로젝트를 검토하거나 셸에서 애플리케이션을 빌드하고 실행할 수 있습니다.

두 안내 모두 브라우저에서 완료할 수 있습니다. 끝나면 살펴볼 수 있는 검토 결과나 실행 중인 애플리케이션이 생기며, 샌드박스를 유지할지 선택할 수 있습니다.

## 시작하기 전에

클라우드 샌드박스에 사용하는 개인 Docker 계정으로 로그인하세요. 구독하지 않았다면 [요금제를 선택](../signup.md#choose-a-plan)하세요.

두 워크플로 모두 공개 샘플 프로젝트를 사용하므로 GitHub 토큰이 필요하지 않습니다. 시작하기 전에 컴퓨팅 가격과 타이머를 검토하세요. 파일을 유지하려면 타임아웃 작업으로 **Stop**을 선택하세요. 브라우저를 닫아도 샌드박스는 계속 실행됩니다. 종량제 컴퓨팅의 경우 샌드박스가 중지되거나 제거될 때까지 요금이 계속 발생합니다.

## 워크플로 선택하기

- [코딩 에이전트 사용하기](#use-a-coding-agent): Claude Code가 샘플 프로젝트를 검토하고 결과를 저장하게 합니다. Docker AI Models나 Anthropic API 키를 사용하세요.
- [셸 사용하기](#use-a-shell): 샘플 애플리케이션을 빌드하고 실행한 다음 브라우저에서 미리 봅니다. 모델 제공자 API 키가 필요하지 않습니다.

## 코딩 에이전트 사용하기

Docker AI Models나 Anthropic API 키로 [Claude Code를 시작](../start.md)합니다. 에이전트가 공개 프로젝트를 클론할 수 있도록 GitHub에 대한 액세스를 허용하세요. 사용자 지정 정책을 사용한다면 모델 제공자도 포함하세요.

샌드박스가 준비되면 Claude Code가 실행된 터미널이 열립니다.

### 에이전트에 작업 맡기기

로컬 파일은 클라우드 샌드박스에 마운트되지 않습니다. 에이전트에게 공개 샘플 프로젝트를 클론하고 검토하도록 요청합니다.

```text
Clone https://github.com/docker/welcome-to-docker.git into
/home/agent/workspace/project, then review the application.
Read the source, package.json, and Dockerfile. Don't modify the application
or install dependencies.
Write /home/agent/workspace/review.md with:
- A short explanation of what the application does.
- The commands defined in package.json for running and building it.
- An explanation of how the Dockerfile builds and serves the application.
- One small improvement you'd recommend, with the relevant file path.
Base the review on the files you read. Don't claim to have run the application.
Summarize your findings in your response.
```

에이전트는 대화에서 프로젝트를 요약하고 검토 결과를 `/home/agent/workspace/review.md`에 저장합니다. 같은 세션에서 후속 질문을 하거나 다른 작업을 맡길 수 있습니다.

[작업 보관하기](#keep-your-work)로 계속 진행하세요.

## 셸 사용하기

### 셸 시작하기

Shell 키트는 에이전트 없이 Bash 셸을 시작합니다.

1. [Docker Sandboxes 웹 콘솔](https://sandboxes.docker.com/)을 열고 **+ New sandbox**를 선택합니다.
2. 키트 선택기를 열고 **shell**을 선택합니다.
3. 저장된 시크릿이나 GitHub 토큰이 선택되어 있으면 이 안내에서는 선택을 해제합니다. MCP 도구도 필요하지 않습니다.
4. [네트워크 정책](../policies.md#select-policies-for-a-sandbox)을 확인합니다. 빌드에는 GitHub, Docker Hub, npm에 대한 액세스가 필요합니다. **Balanced** 프리셋을 사용하려면 **Balanced**를 선택하고 **Open**을 선택 해제합니다. **Open**이 필수로 지정되어 있으면 **Policies** 페이지에서 해당 정책의 **Always applied**를 끌 수 있습니다. 그러면 계정 전체에서 이후 시작에 적용되는 기본값이 변경됩니다.
5. 컴퓨팅 가격과 타이머를 검토하고, 타임아웃 작업으로 **Stop**을 선택하고, **Run**을 선택합니다.

샌드박스가 준비되면 Bash 셸이 실행된 터미널이 열립니다.

### 애플리케이션 빌드 및 실행하기

로컬 파일은 클라우드 샌드박스에 마운트되지 않습니다. 브라우저 터미널에서 공개 샘플 프로젝트를 클론합니다.

```console
$ git clone https://github.com/docker/welcome-to-docker.git project
$ cd project
```

Shell 키트에는 Docker Engine이 포함되어 있습니다. 애플리케이션의 컨테이너 이미지를 빌드합니다.

```console
$ docker build -t welcome-to-docker .
```

빌드는 샌드박스 내부에서 애플리케이션의 의존성을 설치하고 애플리케이션을 컴파일합니다. 완료되면 컨테이너를 시작하고 포트를 게시합니다.

```console
$ docker run -d --name welcome-to-docker -p 3000:3000 welcome-to-docker
```

### 애플리케이션 미리 보기

1. 샌드박스의 세부 정보 페이지에서 **Connect**를 선택합니다.
2. **Connect via a Port**에 `3000`을 입력하고 **Open Port**를 선택합니다.
3. 생성된 URL을 브라우저에서 엽니다.

Welcome to Docker 애플리케이션이 표시됩니다. 애플리케이션은 클라우드 샌드박스에서 실행되므로 컴퓨터에 Docker나 Node.js를 설치하지 않고도 사용해 볼 수 있습니다.

생성된 URL은 공개되며 Docker 계정 인증으로 보호되지 않습니다. 민감하지 않은 데이터만 사용하세요. 미리 보기를 마치면 **Connect**에서 포트를 닫은 다음 URL을 새로 고쳐 액세스가 철회되었는지 확인하세요. 별도의 브라우저 세션에서 액세스를 확인하는 방법을 포함한 전체 공유 워크플로는 [애플리케이션 공유하기](share-app.md)를 따르세요.

[작업 보관하기](#keep-your-work)로 계속 진행하세요.

## 작업 보관하기

보고서나 빌드 출력을 컴퓨터에 보관하려면 [CLI로 외부에 복사](../../sandboxes-cli/cloud/usage.md#transfer-files)하세요. 소스 변경 사항은 커밋하여 저장소에 푸시하세요. GitHub에 푸시하려면 [GitHub 자격 증명](../secrets.md#github-credential)이 필요합니다.

## 샌드박스 일시 중지, 계속 실행 또는 삭제하기

**Sandboxes**로 돌아갑니다. 에이전트의 작업이 끝났고 나중에 다시 돌아오려면 샌드박스를 일시 중지하고 상태가 **Paused**인지 확인합니다. 7일 동안 사용하지 않으면 [일시 중지된 스냅샷이 만료](../faq.md#how-long-is-a-paused-sandbox-snapshot-kept)됩니다.

에이전트가 아직 작업 중이거나 애플리케이션을 계속 사용할 수 있게 하려면 실행 상태로 두고 **Time left**를 확인하세요. 결과를 저장한 후에는 샌드박스를 삭제할 수 있습니다. 컨트롤은 [샌드박스 일시 중지, 재개 또는 삭제하기](../sandboxes.md#manage-the-lifecycle)를 참고하세요.

## 다음 단계

자신의 터미널에서 작업을 실행하려면 [클라우드 CLI 안내](../../sandboxes-cli/cloud/index.md#get-started)를 따르세요. 프로그래밍 방식의 워크플로는 [Sandboxes API 빠른 시작](../../sandboxes-api/http-api/get-started.md)을 참고하세요.

목적별 워크플로로 계속 진행하세요.

- 공개 URL로 [애플리케이션을 공유](share-app.md)합니다.
- VS Code나 Cursor로 [원격으로 개발](remote-development.md)합니다.
- [로컬 작업을 클라우드에서 이어서 하고](local-handoff.md) 결과를 가져옵니다.
